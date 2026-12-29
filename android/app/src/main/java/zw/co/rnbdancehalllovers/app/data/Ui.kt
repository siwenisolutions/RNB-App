package zw.co.rnbdancehalllovers.app.data

import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/* What the screens show, built from the website's data. */

data class Event(
    val id: Int,
    val name: String,
    val venue: String,
    val city: String,
    val country: String,
    val start: Instant?,
    val past: Boolean,
    val about: String,
    val ticketUrl: String,
    val tablesUrl: String,
    val flyers: List<Int>,
    val photos: List<Int>,
    val photoCount: Int,
    val tiers: List<ApiTier>,
    val lat: Double,
    val lng: Double,
    val reserve: Boolean = false,
    val stallFromCents: Int? = null,
) {
    /* banners and cards use a real photo first and fall back to the flyer */
    val cover: Int? get() = photos.firstOrNull() ?: flyers.firstOrNull()
    val onSale: Boolean get() = !past && ticketUrl.isNotBlank()
    val soldOut: Boolean get() = tiers.isNotEmpty() && tiers.all { it.soldOut }
}

data class Post(
    val id: String,
    val eventId: Int?,
    val photos: List<Int>,
    val caption: String,
    val place: String,
    val time: Instant?,
    /* set on people's posts (Social.kt); the official account's have none */
    val author: ApiAuthor? = null,
    val video: Int? = null,
    val mine: Boolean = false,
    val noComments: Boolean = false,
)

data class Product(
    val id: Int,
    val name: String,
    val description: String,
    val priceCents: Int?,
    val kind: String,
    val inStock: Boolean,
    val sizes: List<String>,
    val photos: List<Int>,
)

fun money(t: ApiTier): String = t.amount?.let { (if ((t.currency ?: "USD") == "USD") "$" else "${t.currency} ") + "%.2f".format(Locale.UK, it).removeSuffix(".00") } ?: ""
/* The line under a night: from its cheapest ticket, sold out, or on sale. */
val Event.priceLine: String get() = when {
    soldOut -> "Sold out"
    else -> tiers.filter { !it.soldOut && (it.amount ?: 0.0) > 0 }.minByOrNull { it.amount!! }?.let { "from ${money(it)}" } ?: if (onSale) "On sale" else "Details"
}
val Product.priceLine: String get() = if (!inStock) "Sold out" else priceCents?.let { "$" + "%.2f".format(Locale.UK, it / 100.0).removeSuffix(".00") } ?: "Ask for the price"

object Media {
    const val ORIGIN = "https://rnbdancehalllovers.co.zw"
    /* the website keeps a 1600 px copy and a 640 px copy of every photo; lists use the small one */
    fun photo(id: Int, small: Boolean = true) = "$ORIGIN/media/$id.webp" + if (small) "?size=thumb" else ""
}

private val HARARE: ZoneId = ZoneId.of("Africa/Harare")
fun Instant?.dayLabel(): String = this?.let { DateTimeFormatter.ofPattern("EEE d MMM", Locale.UK).format(it.atZone(HARARE)) } ?: ""
fun Instant?.timeLabel(): String = this?.let { DateTimeFormatter.ofPattern("h:mm a", Locale.UK).format(it.atZone(HARARE)) } ?: ""
fun Instant?.agoLabel(now: Instant = Instant.now()): String {
    if (this == null) return ""
    val m = (now.epochSecond - epochSecond) / 60
    return when {
        m < 1 -> "Just now"
        m < 60 -> "$m minute${if (m == 1L) "" else "s"} ago"
        m < 1440 -> (m / 60).let { "$it hour${if (it == 1L) "" else "s"} ago" }
        m < 2880 -> "Yesterday"
        m < 10080 -> "${m / 1440} days ago"
        m < 43200 -> (m / 10080).let { "$it week${if (it == 1L) "" else "s"} ago" }
        else -> DateTimeFormatter.ofPattern("d MMMM", Locale.UK).format(atZone(HARARE))
    }
}
