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

object Media {
    const val ORIGIN = "https://rnbdancehalllovers.co.zw"
    /* the website keeps a 1600 px copy and a 640 px copy of every photo; lists use the small one */
    fun photo(id: Int, small: Boolean = true) = "$ORIGIN/media/$id.webp" + if (small) "?size=thumb" else ""
    const val HEADER_VIDEO = "$ORIGIN/media/501"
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
