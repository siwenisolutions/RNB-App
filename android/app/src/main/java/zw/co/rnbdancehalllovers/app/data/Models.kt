package zw.co.rnbdancehalllovers.app.data

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

/* Shapes of https://rnbdancehalllovers.co.zw/api/app and /api/app/photos. Every field is optional so a
   change on the website never crashes the app. */

@Serializable
data class AppFeed(
    val site: SiteInfo = SiteInfo(),
    val events: List<ApiEvent> = emptyList(),
    val gallery: List<GalleryItem> = emptyList(),
    val products: List<ApiProduct> = emptyList(),
    /* TikTok, Instagram and YouTube links the client adds in the CRM: tt:id, ig:id or yt:id */
    val reels: List<ApiReel> = emptyList(),
    val vendors: List<ApiVendor> = emptyList(),
    @SerialName("generated_at") val generatedAt: String? = null,
)

@Serializable
data class SiteInfo(
    /* Chosen in the CRM: auto, off, or one season. */
    val season: String = "auto",
    val name: String? = null,
    val url: String? = null,
    @SerialName("hero_text") val heroText: String? = null,
    @SerialName("about_text") val aboutText: String? = null,
    val phone: String? = null,
    val email: String? = null,
    @SerialName("contact_email") val contactEmail: String? = null,
    val address: String? = null,
    @SerialName("instagram_url") val instagramUrl: String? = null,
    @SerialName("whatsapp_url") val whatsappUrl: String? = null,
    @SerialName("facebook_url") val facebookUrl: String? = null,
    @SerialName("tiktok_url") val tiktokUrl: String? = null,
)

@Serializable
data class ApiEvent(
    val id: Int,
    val title: String = "",
    val venue: String? = null,
    @SerialName("starts_at") val startsAt: String? = null,
    @SerialName("ends_at") val endsAt: String? = null,
    val upcoming: Boolean? = null,
    val description: String? = null,
    @SerialName("ticket_url") val ticketUrl: String? = null,
    @SerialName("tables_url") val tablesUrl: String? = null,
    @SerialName("flyer_ids") val flyerIds: List<Int> = emptyList(),
    @SerialName("photo_ids") val photoIds: List<Int> = emptyList(),
    @SerialName("photo_count") val photoCount: Int = 0,
    @SerialName("photos_at") val photosAt: String? = null,
    @SerialName("flyers_at") val flyersAt: String? = null,
    val tiers: List<ApiTier> = emptyList(),
    /* tickets sold on our own website; "tiers" is the older shape */
    @SerialName("own_tiers") val ownTiers: List<ApiTier> = emptyList(),
    val reserve: Boolean = false,
    /* the cheapest vendor package on sale for this night */
    @SerialName("stall_from_cents") val stallFromCents: Int? = null,
) {
    val onOurSite: Boolean get() = ownTiers.isNotEmpty()
    val allTiers: List<ApiTier> get() = ownTiers.ifEmpty { tiers }
    /* our own ticket page when we sell the tickets ourselves, otherwise the link the website gives */
    val buyUrl: String get() = if (onOurSite) "${Media.ORIGIN}/events/$id" else ticketUrl.orEmpty()
}

@Serializable
data class ApiTier(
    val name: String = "",
    val price: Double? = null,
    @SerialName("price_cents") val priceCents: Int? = null,
    val currency: String? = null,
    @SerialName("sold_out") val soldOut: Boolean = false,
    val note: String? = null,
) {
    val amount: Double? get() = price ?: priceCents?.let { it / 100.0 }
}

@Serializable
data class ApiReel(val key: String = "", val text: String = "") {
    val ok: Boolean get() = Regex("(tt:\\d{8,}|ig:[\\w-]{5,}|yt:[\\w-]{11})").matches(key)
}

/* A stall or business account our team approved. The website says which pages it belongs on. */
@Serializable
data class ApiVendor(
    val key: String = "", val name: String = "", val kind: String = "", val city: String = "", val about: String = "", val photo: String = "",
    @SerialName("event_ids") val eventIds: List<Int> = emptyList(),
    @SerialName("product_ids") val productIds: List<Int> = emptyList(),
    val items: List<ApiVendorItem> = emptyList(),
    val merch: Boolean = false, val tickets: Boolean = false,
) {
    val line: String get() = listOf(kind, city).filter { it.isNotBlank() }.joinToString(" · ")
}

@Serializable
data class ApiVendorItem(val name: String = "", @SerialName("price_cents") val priceCents: Int = 0) {
    val price: String get() = if (priceCents > 0) cash(priceCents) else ""
}

fun cash(cents: Int): String = "$" + "%.2f".format(java.util.Locale.UK, cents / 100.0).removeSuffix(".00")

@Serializable
data class GalleryItem(val id: Int, val at: String? = null)

@Serializable
data class ApiProduct(
    val id: Int,
    val name: String = "",
    val description: String? = null,
    @SerialName("price_cents") val priceCents: Int? = null,
    val category: String? = null,
    @SerialName("in_stock") val inStock: Boolean = true,
    /* a list on the live site, a plain string in older copies */
    val sizes: JsonElement? = null,
    @SerialName("photo_ids") val photoIds: List<Int> = emptyList(),
)

@Serializable
data class AllPhotos(
    val events: Map<String, List<Int>> = emptyMap(),
    val gallery: List<Int> = emptyList(),
)
