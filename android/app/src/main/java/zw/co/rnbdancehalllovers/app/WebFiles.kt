package zw.co.rnbdancehalllovers.app

import android.content.res.AssetManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException

/* The web app's files are packed into the app when it is built, and given to the page under the web app's own address.
   Anything that is not in the app (photos, prices, tickets) comes from the internet as usual. */
object WebFiles {
    private val TYPES = mapOf("html" to "text/html", "js" to "text/javascript", "css" to "text/css", "json" to "application/json", "webmanifest" to "application/manifest+json",
        "png" to "image/png", "jpg" to "image/jpeg", "webp" to "image/webp", "svg" to "image/svg+xml", "txt" to "text/plain", "md" to "text/plain", "woff" to "font/woff", "woff2" to "font/woff2", "ttf" to "font/ttf")

    fun find(assets: AssetManager, r: WebResourceRequest): WebResourceResponse? {
        if ("${r.url.scheme}://${r.url.host}" != Phone.ORIGIN || r.method != "GET") return null
        val path = r.url.path.orEmpty().trimStart('/').let { if (it.isEmpty() || it.endsWith("/")) it + "index.html" else it }
        if (".." in path || path.startsWith("phone/")) return null
        val type = TYPES[path.substringAfterLast('.', "")] ?: return null
        val bytes = try { assets.open(path).use { it.readBytes() } } catch (_: IOException) { return null }
        val text = type.startsWith("text/")
        /* Older phones do not tell a page how tall the clock and the buttons are, so the page reads what the app measured. */
        val body = if (text && !path.startsWith("vendor/")) bytes.decodeToString().replace("env(safe-area-inset-top", "var(--sat").replace("env(safe-area-inset-bottom", "var(--sab").toByteArray() else bytes
        val head = mutableMapOf("Cache-Control" to "no-cache")
        if (path.startsWith("games/")) head["Content-Security-Policy"] = Phone.GAMES
        return WebResourceResponse(type, if (text) "utf-8" else null, 200, "OK", head, ByteArrayInputStream(body))
    }
}
