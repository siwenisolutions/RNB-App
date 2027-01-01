package zw.co.rnbdancehalllovers.app

import android.Manifest
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.FileProvider
import org.json.JSONArray
import zw.co.rnbdancehalllovers.app.util.Push
import java.io.File

/* What this app is allowed to do, and how it opens, saves and notifies. */
object Phone {
    const val ORIGIN = "https://app.rnbdancehalllovers.co.zw"
    /* The same rule as public/_headers: the games kept in the app may load nothing from outside. */
    const val GAMES = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'self'"
    const val CAMERA = false
    const val NEWS = true
    val PLACE = arrayOf(Manifest.permission.ACCESS_COARSE_LOCATION)
    private val OWN_APP = Regex("(^|\\.)(wa\\.me|whatsapp\\.com|play\\.google\\.com|maps\\.app\\.goo\\.gl|maps\\.google\\.com)$")

    /* Other websites open in the in-app browser. Calls, messages, WhatsApp, maps and the Play Store open their own app. */
    fun openOutside(a: Activity, u: Uri) {
        val s = u.scheme?.lowercase(); val host = u.host.orEmpty()
        if (s in listOf("tel", "mailto", "sms", "geo", "market") || s == "https" && (OWN_APP.containsMatchIn(host) || host.endsWith("google.com") && u.path.orEmpty().startsWith("/maps"))) {
            try { a.startActivity(Intent(Intent.ACTION_VIEW, u)); return } catch (_: ActivityNotFoundException) { if (s != "https") return }
        }
        if (s != "https" && s != "http") return
        val tab = CustomTabsIntent.Builder().setShowTitle(true).setDefaultColorSchemeParams(CustomTabColorSchemeParams.Builder().setToolbarColor(0xFFFFFFFF.toInt()).build()).build()
        /* Our own links also open this app, so the browser is named: without it the app would only open itself. */
        CustomTabsClient.getPackageName(a, null)?.let { tab.intent.setPackage(it) }
        try { tab.launchUrl(a, u) } catch (_: ActivityNotFoundException) {}
    }

    /* Saves a file the web app made (a ticket, a receipt) and says where it went. */
    fun save(a: Activity, name: String, type: String, data: String): String {
        val clean = name.replace(Regex("[\\\\/:*?\"<>|]"), " ").trim().ifEmpty { "File" }; val bytes = Base64.decode(data, Base64.DEFAULT)
        if (Build.VERSION.SDK_INT >= 29) {
            val at = a.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, ContentValues().apply { put(MediaStore.Downloads.DISPLAY_NAME, clean); put(MediaStore.Downloads.MIME_TYPE, type); put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS) }) ?: return "Could not save the file"
            a.contentResolver.openOutputStream(at)?.use { it.write(bytes) } ?: return "Could not save the file"
            return "Saved to Downloads"
        }
        val f = File(a.cacheDir, "saved").apply { mkdirs() }.resolve(clean); f.writeBytes(bytes)
        val u = FileProvider.getUriForFile(a, "${a.packageName}.files", f)
        a.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null))
        return "Choose where to keep it"
    }

    private fun kept(c: Context) = c.getSharedPreferences("phone", Context.MODE_PRIVATE)
    fun newsState(c: Context) = if (kept(c).getBoolean("news", false) && Push.allowed(c)) "granted" else "default"
    fun askNews(a: Activity, ask: (String, (Boolean) -> Unit) -> Unit, done: () -> Unit) {
        val on = { kept(a).edit().putBoolean("news", true).apply(); Push.join("news", true); done() }
        if (Push.allowed(a)) { on(); return }
        ask(Manifest.permission.POST_NOTIFICATIONS) { ok -> if (ok) on() else { if (!a.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) && kept(a).getBoolean("asked", false)) a.startActivity(Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, a.packageName)); kept(a).edit().putBoolean("asked", true).apply(); done() } }
    }
    fun notice(c: Context, title: String, text: String) = Push.show(c, title, text, "")
    /* Joins the reminder group of every event someone here holds a ticket for, and leaves the others. */
    fun reminders(c: Context, ids: JSONArray) {
        val now = (0 until ids.length()).map { ids.getString(it) }.filter { it.all(Char::isDigit) }.toSet(); val before = kept(c).getStringSet("reminders", emptySet()).orEmpty()
        if (now == before) return
        (now - before).forEach { Push.join("event-$it", true) }; (before - now).forEach { Push.join("event-$it", false) }
        kept(c).edit().putStringSet("reminders", now).apply()
    }
}
