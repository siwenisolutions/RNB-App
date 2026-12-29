package zw.co.rnbdancehalllovers.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import okhttp3.Cache
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.time.Instant
import java.time.OffsetDateTime
import java.util.concurrent.TimeUnit

data class Content(
    val reels: List<ApiReel> = emptyList(),
    val site: SiteInfo = SiteInfo(),
    val upcoming: List<Event> = emptyList(),
    val past: List<Event> = emptyList(),
    val posts: List<Post> = emptyList(),
    val products: List<Product> = emptyList(),
    val vendors: List<ApiVendor> = emptyList(),
    val loadedFromNetwork: Boolean = false,
) {
    val all: List<Event> get() = upcoming + past
    val next: Event? get() = upcoming.firstOrNull()
    val allPhotos: List<Pair<Post, Int>> get() = posts.flatMap { p -> p.photos.map { p to it } }
}

/* Live data from the website, with the last good copy kept on the phone for offline use.
   Everything here is public data. People's own posts, likes and comments are in Social.kt. */
class Repository(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true; isLenient = true; coerceInputValues = true; explicitNulls = false }
    private val http = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .cache(Cache(File(context.cacheDir, "http"), 20L * 1024 * 1024))
        .build()
    private val feedFile = File(context.filesDir, "feed.json")
    private val photosFile = File(context.filesDir, "photos.json")

    private val _content = MutableStateFlow(Content())
    val content: StateFlow<Content> = _content

    suspend fun loadCached() = withContext(Dispatchers.IO) {
        val feed = runCatching { json.decodeFromString<AppFeed>(feedFile.readText()) }.getOrNull() ?: return@withContext
        val photos = runCatching { json.decodeFromString<AllPhotos>(photosFile.readText()) }.getOrNull() ?: AllPhotos()
        _content.value = build(feed, photos, fromNetwork = false)
    }

    /* Returns false when the phone is offline or the website is down; the cached copy stays on screen. */
    suspend fun refresh(): Boolean = withContext(Dispatchers.IO) {
        val feedText = get("${Media.ORIGIN}/api/app") ?: return@withContext false
        val feed = runCatching { json.decodeFromString<AppFeed>(feedText) }.getOrNull() ?: return@withContext false
        val photosText = get("${Media.ORIGIN}/api/app/photos")
        val photos = photosText?.let { runCatching { json.decodeFromString<AllPhotos>(it) }.getOrNull() }
        runCatching { feedFile.writeText(feedText) }
        if (photos != null && photosText != null) runCatching { photosFile.writeText(photosText) }
        val keep = photos ?: runCatching { json.decodeFromString<AllPhotos>(photosFile.readText()) }.getOrNull() ?: AllPhotos()
        _content.value = build(feed, keep, fromNetwork = true)
        true
    }

    private fun get(url: String): String? = runCatching {
        http.newCall(Request.Builder().url(url).header("Accept", "application/json").build()).execute().use { r ->
            if (r.isSuccessful) r.body?.string() else null
        }
    }.getOrNull()

    private fun build(feed: AppFeed, photos: AllPhotos, fromNetwork: Boolean): Content {
        val now = Instant.now()
        val events = feed.events.map { e ->
            val start = parse(e.startsAt)
            val end = parse(e.endsAt) ?: start?.plusSeconds(8 * 3600)
            val place = Places.of(e.venue, e.title)
            val flyers = e.flyerIds.toSet()
            val all = photos.events[e.id.toString()]?.filterNot { it in flyers }
            Event(
                id = e.id, name = Text.clean(e.title), venue = place.venue, city = place.city, country = place.country,
                start = start, past = end?.isBefore(now) ?: false, about = e.description.orEmpty(),
                ticketUrl = e.buyUrl, tablesUrl = e.tablesUrl.orEmpty(),
                flyers = e.flyerIds, photos = if (all != null && all.size >= e.photoIds.size) all else e.photoIds.filterNot { it in flyers },
                photoCount = e.photoCount, tiers = e.allTiers, lat = place.lat, lng = place.lng, reserve = e.reserve, stallFromCents = e.stallFromCents,
            )
        }.sortedBy { it.start }
        val upcoming = events.filter { !it.past }
        val past = events.filter { it.past }.reversed()
        return Content(
            site = feed.site,
            reels = feed.reels.filter { it.ok },
            vendors = feed.vendors.filter { it.key.isNotEmpty() && it.name.isNotEmpty() },
            upcoming = upcoming,
            past = past,
            posts = buildPosts(events, photos.gallery.ifEmpty { feed.gallery.map { it.id } }, feed.events),
            products = feed.products.map { p ->
                Product(
                    id = p.id, name = Text.clean(p.name), description = p.description.orEmpty(), priceCents = p.priceCents?.takeIf { it > 0 },
                    kind = p.category ?: "accessories", inStock = p.inStock, sizes = sizesOf(p), photos = p.photoIds,
                )
            },
            loadedFromNetwork = fromNetwork,
        )
    }

    /* The official account: one post for each night's flyers, then every photo in posts of 15. */
    private fun buildPosts(events: List<Event>, gallery: List<Int>, raw: List<ApiEvent>): List<Post> {
        val out = mutableListOf<Post>()
        for (e in events) {
            val r = raw.first { it.id == e.id }
            val place = "${e.venue}, ${e.city}"
            if (e.flyers.isNotEmpty()) {
                out += Post("f${e.id}", e.id, e.flyers.take(15),
                    "${e.name}\n$place · ${e.start.dayLabel()}, ${e.start.timeLabel()}\n" +
                        (if (e.past) "Thank you to everyone who came." else "Tickets are in the app and on our website.") + " #rnb #dancehall",
                    e.city, parse(r.flyersAt) ?: e.start)
            }
            val chunks = e.photos.chunked(15)
            val base = (parse(r.photosAt) ?: e.start)?.let { t -> if (e.past && e.start != null && t.isBefore(e.start)) e.start else t }
            chunks.forEachIndexed { n, sl ->
                out += Post("p${e.id}-$n", e.id, sl,
                    e.name + (if (chunks.size > 1) " (${n + 1} of ${chunks.size})" else "") +
                        "\n$place · ${e.start.dayLabel()}\n" + (if (e.past) "Photos from the night." else "Sneak peek.") + " #rnb #dancehall #oldisthenewvibe",
                    e.city, base?.minusSeconds(60L * n))
            }
        }
        gallery.chunked(15).forEachIndexed { n, sl ->
            out += Post("g$n", null, sl, "More from our nights. Old is the new vibe. #rnb #dancehall", "Zimbabwe", null)
        }
        return out.sortedByDescending { it.time ?: Instant.EPOCH }
    }

    private fun sizesOf(p: ApiProduct): List<String> = when (val s = p.sizes) {
        is JsonArray -> s.mapNotNull { (it as? JsonPrimitive)?.contentOrNull?.trim()?.takeIf(String::isNotEmpty) }
        is JsonPrimitive -> s.contentOrNull.orEmpty().split('\n', ',').map { it.trim() }.filter { it.isNotEmpty() }
        else -> emptyList()
    }

    private fun parse(s: String?): Instant? = s?.let { runCatching { OffsetDateTime.parse(it).toInstant() }.getOrNull() }
}

object Text {
    /* "TIGER’S MILK" -> "Tiger’s Milk"; titles already in mixed case are left alone */
    fun clean(s: String?): String {
        val t = (s ?: "").replace(Regex("[*_`]+"), " ").replace(Regex("\\s+"), " ").trim().trim('-', ',', '–', '—').trim()
        if (t != t.uppercase()) return t
        return t.lowercase().split(' ').joinToString(" ") { w -> w.replaceFirstChar { it.titlecase() } }
    }
}

data class Place(val venue: String, val city: String, val country: String, val lat: Double, val lng: Double)

object Places {
    /* city centres: the website has no venue coordinates */
    private val CITIES = listOf(
        listOf("harare", "Harare", "ZW", -17.8292, 31.0522), listOf("bulawayo", "Bulawayo", "ZW", -20.1325, 28.6265),
        listOf("sandton", "Sandton", "ZA", -26.1076, 28.0567), listOf("johannesburg", "Johannesburg", "ZA", -26.2041, 28.0473),
        listOf("cape town", "Cape Town", "ZA", -33.9249, 18.4241), listOf("durban", "Durban", "ZA", -29.8587, 31.0218),
        listOf("pretoria", "Pretoria", "ZA", -25.7479, 28.1881), listOf("london", "London", "GB", 51.5072, -0.1276),
        listOf("manchester", "Manchester", "GB", 53.4808, -2.2426),
    )

    fun of(venue: String?, title: String?): Place {
        fun hit(s: String?) = CITIES.firstOrNull { c -> s != null && Regex("\\b${c[0]}\\b", RegexOption.IGNORE_CASE).containsMatchIn(s) }
        val c = hit(venue) ?: hit(title)
        val parts = (venue ?: "").split(',').map { it.trim() }.filter { it.isNotEmpty() }
        val isCity = { x: String -> CITIES.any { (it[0] as String) == x.lowercase() || (it[1] as String).equals(x, true) } }
        val v = Text.clean(parts.filterNot(isCity).joinToString(", ")).ifEmpty { Text.clean(title) }
        val city = parts.filter(isCity).joinToString(", ") { Text.clean(it) }.ifEmpty { (c?.get(1) as String?) ?: "Zimbabwe" }
        val base = c ?: CITIES[0]
        return Place(v, city, (c?.get(2) as String?) ?: "ZW", base[3] as Double, base[4] as Double)
    }
}
