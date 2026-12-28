package zw.co.rnbdancehalllovers.app.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonObjectBuilder
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.ByteArrayOutputStream
import java.time.OffsetDateTime
import java.util.concurrent.TimeUnit
import kotlin.math.max

/* Likes, comments and people's posts. One copy in the website's database (/api/app), the same one the
   web app and the iPhone app show. The account is the website's own; only its token is kept on the phone. */

@Serializable
data class ApiAuthor(val id: Int = 0, val name: String = "Member", val handle: String = "", val photo: String = "", val official: Boolean = false) {
    /* nobody can pass as the official account */
    val shown: String get() = if (!official && name.contains("dancehall", true) && name.contains("lovers", true)) "Member $id" else name
}

@Serializable
data class ApiFile(val id: Int, val mime: String = "") { val video: Boolean get() = mime.startsWith("video/") }

@Serializable
data class ApiPost(
    val key: String, val id: Int, val kind: String = "post", val caption: String = "", val place: String = "",
    @SerialName("event_id") val eventId: Int? = null, @SerialName("product_id") val productId: Int? = null,
    @SerialName("no_comments") val noComments: Boolean = false, @SerialName("in_feed") val inFeed: Boolean = true,
    val at: String? = null, val author: ApiAuthor = ApiAuthor(), val media: List<ApiFile> = emptyList(), val mine: Boolean = false,
    /* the colour behind a story that is only words */
    val look: Int? = null,
)

@Serializable
data class SocialFeed(
    val me: Int? = null, val posts: List<ApiPost> = emptyList(), val stories: List<ApiPost> = emptyList(), val likes: Map<String, Int> = emptyMap(),
    val comments: Map<String, Int> = emptyMap(), val liked: List<String> = emptyList(),
)

@Serializable
data class Comment(val id: Int, val text: String = "", val at: String? = null, val author: ApiAuthor = ApiAuthor(), val likes: Int = 0, val liked: Boolean = false, val mine: Boolean = false)

@Serializable private data class Comments(val comments: List<Comment> = emptyList())
@Serializable private data class Account(val name: String? = null, val email: String? = null)
@Serializable private class Orders(val orders: List<Order> = emptyList())
@Serializable private class Order(val kind: String = "", val status: String = "", @SerialName("event_id") val eventId: Int? = null)
@Serializable private data class Login(val token: String = "", val account: Account = Account())

data class SocialState(
    val token: String = "", val name: String = "", val email: String = "",
    val posts: List<ApiPost> = emptyList(), val stories: List<ApiPost> = emptyList(), val likes: Map<String, Int> = emptyMap(),
    val comments: Map<String, Int> = emptyMap(), val liked: Set<String> = emptySet(),
) {
    val signedIn: Boolean get() = token.isNotEmpty()

    /* Everyone's posts and the official ones together, newest first. */
    fun feed(c: Content, hidden: Set<String>): List<Post> =
        (posts.filter { it.inFeed && it.key !in hidden && "by${it.author.id}" !in hidden }.map { it.shown(c) } + c.posts)
            .sortedByDescending { it.time ?: java.time.Instant.EPOCH }

    /* Stories from the last 24 hours, one group a person: yours, the official ones, then the newest. */
    fun storyGroups(c: Content, hidden: Set<String>, now: java.time.Instant = java.time.Instant.now()): List<StoryGroup> {
        val fresh = stories.filter { p -> parseTime(p.at)?.isAfter(now.minusSeconds(86400)) == true && p.key !in hidden && "by${p.author.id}" !in hidden }
        val people = fresh.groupBy { it.author.id }.map { (id, l) ->
            StoryGroup("by$id", if (l[0].mine) "Your story" else l[0].author.shown, l[0].mine, l.sortedBy { it.id }.map { p ->
                StoryFrame(p.key, p.media.firstOrNull { !it.video }?.id, p.media.firstOrNull { it.video }?.id, p.caption, p.look, parseTime(p.at), p.eventId, p.mine, true)
            })
        }
        val nights = c.upcoming.flatMap { e -> e.flyers.take(2).map { StoryFrame("f${e.id}", it, null, "${e.name} · ${e.start.dayLabel()}", null, null, e.id) } } +
            c.past.take(3).flatMap { e -> e.photos.take(3).map { StoryFrame("p${e.id}-0", it, null, e.name, null, e.start, null) } }
        val official = if (nights.isEmpty()) emptyList() else listOf(StoryGroup("official", "RnB Dancehall Lovers", false, nights))
        return people.filter { it.mine } + official + people.filter { !it.mine }.sortedByDescending { it.frames.last().time }
    }
}

data class StoryGroup(val id: String, val name: String, val mine: Boolean, val frames: List<StoryFrame>)
data class StoryFrame(val key: String, val photo: Int?, val video: Int?, val text: String, val look: Int?, val time: java.time.Instant?, val eventId: Int?, val mine: Boolean = false, val byMember: Boolean = false)

fun parseTime(s: String?): java.time.Instant? = s?.let { runCatching { OffsetDateTime.parse(it).toInstant() }.getOrNull() }

fun ApiPost.shown(c: Content): Post {
    val event = c.all.firstOrNull { it.id == eventId }
    val own = media.filterNot { it.video }.map { it.id }
    val stand = event?.flyers?.firstOrNull() ?: event?.cover ?: c.products.firstOrNull { it.id == productId }?.photos?.firstOrNull()
    return Post(key, event?.id, own.ifEmpty { if (media.isEmpty()) listOfNotNull(stand) else emptyList() }, caption, place, parseTime(at),
        author = author, video = media.firstOrNull { it.video }?.id, mine = mine, noComments = noComments)
}

class Social(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true; coerceInputValues = true; explicitNulls = false }
    private val http = OkHttpClient.Builder().connectTimeout(10, TimeUnit.SECONDS).readTimeout(60, TimeUnit.SECONDS).writeTimeout(300, TimeUnit.SECONDS).build()
    private val kept = context.getSharedPreferences("account", Context.MODE_PRIVATE)
    private val _state = MutableStateFlow(SocialState(kept.getString("token", "").orEmpty(), kept.getString("name", "").orEmpty(), kept.getString("email", "").orEmpty()))
    val state: StateFlow<SocialState> = _state

    private class Reply(val code: Int, val text: String) { val ok get() = code in 200..299 }

    private suspend fun call(method: String, path: String, body: RequestBody? = null): Reply = withContext(Dispatchers.IO) {
        runCatching {
            val b = Request.Builder().url("${Media.ORIGIN}/api/app$path").header("Accept", "application/json")
            _state.value.token.takeIf { it.isNotEmpty() }?.let { b.header("Authorization", "Bearer $it") }
            http.newCall(b.method(method, body ?: if (method == "GET" || method == "DELETE") null else ByteArray(0).toRequestBody()).build())
                .execute().use { Reply(it.code, it.body?.string().orEmpty()) }
        }.getOrElse { Reply(0, "") }.also { if (it.code == 401 && _state.value.signedIn) forget() }
    }
    private fun body(make: JsonObjectBuilder.() -> Unit) = buildJsonObject(make).toString().toRequestBody("application/json".toMediaType())
    private fun problem(r: Reply): String? = when {
        r.ok -> null
        r.code == 0 -> "You are offline. Please try again."
        else -> runCatching { json.decodeFromString<JsonObject>(r.text)["error"]?.jsonPrimitive?.contentOrNull }.getOrNull() ?: "That did not work. Please try again."
    }

    suspend fun load() {
        val r = call("GET", "/feed")
        val f = if (r.ok) runCatching { json.decodeFromString<SocialFeed>(r.text) }.getOrNull() else null
        f ?: return
        if (f.me == null && _state.value.signedIn) forget()
        _state.update { it.copy(posts = f.posts, stories = f.stories, likes = f.likes, comments = f.comments, liked = f.liked.toSet()) }
    }

    /* Each of these gives back what went wrong, or null when it worked. */
    /* `wantsCode` turns true when the password was right and the account also asks for a two-step code. */
    var wantsCode = false; private set
    suspend fun signIn(name: String?, email: String, password: String, code: String = "", sendCode: Boolean = false): String? {
        val r = call("POST", if (name == null) "/login" else "/register", body { put("email", email.trim()); put("password", password); if (name != null) put("name", name.trim()); put("code", code.trim()); put("send_code", sendCode) })
        wantsCode = !r.ok && runCatching { json.decodeFromString<JsonObject>(r.text)["code"]?.jsonPrimitive?.contentOrNull }.getOrNull() == "need_2fa"
        problem(r)?.let { return it }
        val l = runCatching { json.decodeFromString<Login>(r.text) }.getOrNull()?.takeIf { it.token.isNotEmpty() } ?: return "That did not work. Please try again."
        val n = l.account.name.orEmpty(); val e = l.account.email ?: email.trim()
        kept.edit().putString("token", l.token).putString("name", n).putString("email", e).apply()
        _state.update { it.copy(token = l.token, name = n, email = e) }
        load(); return null
    }
    fun forget() {
        kept.edit().clear().apply()
        _state.update { it.copy(token = "", name = "", email = "", liked = emptySet(), posts = it.posts.map { p -> p.copy(mine = false) }, stories = it.stories.map { p -> p.copy(mine = false) }) }
    }
    suspend fun deleteAccount(password: String): String? = problem(call("POST", "/delete-account", body { put("password", password) })).also { if (it == null) { forget(); load() } }

    /* The events this person holds a paid ticket for, or null when that could not be asked. */
    suspend fun ticketEvents(): Set<String>? {
        if (!_state.value.signedIn) return emptySet()
        val r = call("GET", "/orders"); if (!r.ok) return null
        return runCatching { json.decodeFromString<Orders>(r.text).orders.filter { it.kind == "ticket" && it.status in setOf("paid", "sent", "delivered") }.mapNotNull { it.eventId?.toString() }.toSet() }.getOrNull()
    }

    suspend fun like(key: String): String? {
        val on = key !in _state.value.liked
        fun put(v: Boolean, by: Int) = _state.update { s -> s.copy(liked = if (v) s.liked + key else s.liked - key, likes = s.likes + (key to max(0, (s.likes[key] ?: 0) + by))) }
        put(on, if (on) 1 else -1)
        return problem(call("POST", "/likes", body { put("post", key); put("on", on) })).also { if (it != null) put(!on, if (on) -1 else 1) }
    }

    suspend fun comments(key: String): List<Comment>? {
        val r = call("GET", "/comments?post=$key")
        return if (r.ok) runCatching { json.decodeFromString<Comments>(r.text).comments }.getOrNull()?.also { l -> _state.update { it.copy(comments = it.comments + (key to l.size)) } } else null
    }
    suspend fun comment(key: String, text: String) = problem(call("POST", "/comments", body { put("post", key); put("text", text) }))
    suspend fun likeComment(id: Int, on: Boolean) = problem(call("POST", "/comments/$id/like", body { put("on", on) }))
    suspend fun deleteComment(id: Int) = problem(call("DELETE", "/comments/$id"))
    suspend fun reportComment(id: Int) = problem(call("POST", "/reports", body { put("comment", id); put("reason", "Other") }))
    suspend fun reportPost(key: String, reason: String) = problem(call("POST", "/reports", body { put("post", key); put("reason", reason) }))
    suspend fun deletePost(key: String) = problem(call("DELETE", "/posts/${key.drop(1)}")).also { if (it == null) _state.update { s -> s.copy(posts = s.posts.filter { p -> p.key != key }, stories = s.stories.filter { p -> p.key != key }) } }

    suspend fun share(files: List<Uri>, caption: String, place: String, kind: String = "post", look: Int? = null): String? {
        val form = withContext(Dispatchers.IO) {
            runCatching {
                val f = MultipartBody.Builder().setType(MultipartBody.FORM).addFormDataPart("caption", caption.trim()).addFormDataPart("place", place.trim()).addFormDataPart("kind", kind)
                if (look != null) f.addFormDataPart("look", "$look")
                val jpeg = "image/jpeg".toMediaType()
                for (u in files) {
                    val type = context.contentResolver.getType(u).orEmpty()
                    if (type.startsWith("video/")) {
                        val size = context.contentResolver.openAssetFileDescriptor(u, "r")?.use { it.length } ?: 0
                        if (size > 30L * 1024 * 1024) return@withContext null to "Videos can be up to 30 MB. Please choose a shorter one."
                        val bytes = context.contentResolver.openInputStream(u)!!.use { it.readBytes() }
                        f.addFormDataPart("files", "video.mp4", bytes.toRequestBody(type.toMediaType())).addFormDataPart("files_thumb", "none.jpg", ByteArray(0).toRequestBody(jpeg))
                    } else {
                        val b = photo(u)
                        f.addFormDataPart("files", "photo.jpg", jpegOf(b, 1600).toRequestBody(jpeg)).addFormDataPart("files_thumb", "thumb.jpg", jpegOf(b, 480).toRequestBody(jpeg))
                    }
                }
                f.build() to null
            }.getOrElse { null to "That photo could not be read. Please choose another one." }
        }
        val b = form.first ?: return form.second
        return problem(call("POST", "/posts", b)).also { if (it == null) load() }
    }

    private fun photo(u: Uri): Bitmap {
        val cr = context.contentResolver
        if (Build.VERSION.SDK_INT >= 28) return ImageDecoder.decodeBitmap(ImageDecoder.createSource(cr, u)) { d, info, _ ->
            d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            d.setTargetSampleSize(max(1, max(info.size.width, info.size.height) / 2048))
        }
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        cr.openInputStream(u)!!.use { BitmapFactory.decodeStream(it, null, o) }
        val b = cr.openInputStream(u)!!.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = max(1, max(o.outWidth, o.outHeight) / 2048) })!! }
        val turn = when (cr.openInputStream(u)!!.use { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1) }) { 3 -> 180f; 6 -> 90f; 8 -> 270f; else -> 0f }
        return if (turn == 0f) b else Bitmap.createBitmap(b, 0, 0, b.width, b.height, Matrix().apply { postRotate(turn) }, true)
    }
    private fun jpegOf(b: Bitmap, side: Int): ByteArray {
        val s = minOf(1f, side.toFloat() / max(b.width, b.height))
        val small = if (s < 1f) Bitmap.createScaledBitmap(b, max(1, (b.width * s).toInt()), max(1, (b.height * s).toInt()), true) else b
        return ByteArrayOutputStream().also { small.compress(Bitmap.CompressFormat.JPEG, 85, it) }.toByteArray()
    }
}
