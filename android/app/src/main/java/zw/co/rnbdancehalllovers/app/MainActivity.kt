package zw.co.rnbdancehalllovers.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import java.io.File

/* The whole app: the web app's own screens, kept inside the app (see WebFiles), and around them the parts only a
   phone can do: the back button, location, camera, files, sharing, saving, notifications and opening other apps. */
class MainActivity : ComponentActivity() {
    private lateinit var root: FrameLayout
    private lateinit var web: WebView
    private var ready = false
    private var link: Uri? = null
    private var top = 0
    private var bottom = 0
    private var video: View? = null
    private var files: ValueCallback<Array<Uri>>? = null
    private var photo: Uri? = null
    private var afterAsk: ((Boolean) -> Unit)? = null

    private val pick = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val d = r.data
        val got = when {
            r.resultCode != RESULT_OK -> null
            d?.clipData != null -> Array(d.clipData!!.itemCount) { d.clipData!!.getItemAt(it).uri }
            d?.data != null -> arrayOf(d.data!!)
            else -> photo?.let { arrayOf(it) }
        }
        files?.onReceiveValue(got); files = null; photo = null
    }
    private val ask = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r -> afterAsk?.invoke(r.values.any { it }); afterAsk = null }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        super.onCreate(savedInstanceState)
        splash.setKeepOnScreenCondition { !ready }
        enableEdgeToEdge(SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { false }, SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { false })
        /* The page is drawn behind the phone's buttons too, without a grey strip over it. */
        if (Build.VERSION.SDK_INT >= 29) window.isNavigationBarContrastEnforced = false
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        root = FrameLayout(this); setContentView(root)
        link = intent?.data
        ViewCompat.setOnApplyWindowInsetsListener(root) { _, i ->
            val bars = i.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val keys = i.getInsets(WindowInsetsCompat.Type.ime()).bottom
            val px = resources.displayMetrics.density
            top = (bars.top / px).toInt(); bottom = if (keys > 0) 0 else (bars.bottom / px).toInt()
            root.setPadding(bars.left, 0, bars.right, keys)
            if (::web.isInitialized) js("window.__phone&&__phone.edges($top,$bottom)") else open()
            WindowInsetsCompat.CONSUMED
        }
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (video != null) { web.webChromeClient?.onHideCustomView(); return }
                if (!::web.isInitialized) { finish(); return }
                web.evaluateJavascript("!!(window.__phone&&__phone.back())") { if (it != "true") moveTaskToBack(true) }
            }
        })
    }

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); link = intent.data; follow() }
    /* Rests only when the app is really left. Resting under one of the phone's own questions left the map blank. */
    override fun onStart() { super.onStart(); if (::web.isInitialized) { web.onResume(); news() } }
    override fun onStop() { if (::web.isInitialized) web.onPause(); super.onStop() }
    override fun onDestroy() { if (::web.isInitialized) { root.removeAllViews(); web.destroy() }; super.onDestroy() }

    private fun js(code: String) = web.evaluateJavascript(code, null)
    private fun has(p: String) = ContextCompat.checkSelfPermission(this, p) == PackageManager.PERMISSION_GRANTED
    private fun need(vararg p: String, then: (Boolean) -> Unit) { if (p.any { has(it) }) then(true) else { afterAsk = then; ask.launch(arrayOf(*p)) } }
    /* A link that opened the app goes to the same page here, once the web app is up. */
    private fun follow() { val u = link ?: return; if (!ready) return; link = null; js("window.__phoneLink&&__phoneLink(${JSONObject.quote(u.toString())})") }
    private fun news() { if (Phone.NEWS && ready) js("window.__phone&&__phone.news&&__phone.news('${Phone.newsState(this)}')") }

    @SuppressLint("SetJavaScriptEnabled")
    private fun open() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT) || !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) { tooOld(); return }
        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true; domStorageEnabled = true; mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false; allowContentAccess = false; setSupportMultipleWindows(true); javaScriptCanOpenWindowsAutomatically = true
            textZoom = 100.coerceAtLeast((resources.configuration.fontScale * 100).toInt().coerceAtMost(130))
        }
        web.overScrollMode = View.OVER_SCROLL_NEVER
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true)
        web.webViewClient = Client(); web.webChromeClient = Chrome()
        val here = setOf(Phone.ORIGIN)
        WebViewCompat.addWebMessageListener(web, "phoneApp", here) { _, m, from, main, _ -> if (main && from.toString() == Phone.ORIGIN) m.data?.let { runCatching { hear(JSONObject(it)) } } }
        val start = JSONObject().put("top", top).put("bottom", bottom).apply { if (Phone.NEWS) put("news", Phone.newsState(this@MainActivity)) }
        WebViewCompat.addDocumentStartJavaScript(web, "window.__phoneStart=$start;" + listOf("phone.js", "app.js").joinToString(";") { assets.open("phone/$it").bufferedReader().readText() }, here)
        root.addView(web, FrameLayout.LayoutParams(-1, -1))
        web.loadUrl(Phone.ORIGIN + "/")
    }

    /* Android draws the screens with its own browser part, which the Play Store keeps up to date. A phone that never updated it is told how. */
    private fun tooOld() {
        if (ready) return
        ready = true
        AlertDialog.Builder(this).setTitle("One update needed").setMessage("Please update Android System WebView in the Play Store, then open the app again.").setCancelable(false)
            .setPositiveButton("Update") { _, _ -> Phone.openOutside(this, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview")); finish() }.show()
    }

    /* What the web app asks the phone to do (phone.js). */
    private fun hear(m: JSONObject) {
        when (m.getString("a")) {
            "ready" -> { ready = true; js("window.__phone&&__phone.edges($top,$bottom)"); follow() }
            "clock" -> WindowCompat.getInsetsController(window, root).apply { isAppearanceLightStatusBars = !m.getBoolean("dark"); isAppearanceLightNavigationBars = !m.getBoolean("foot") }
            "share" -> startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, m.getString("t")), null))
            "open" -> Phone.openOutside(this, Uri.parse(m.getString("u")))
            "save" -> js("__phone.say(${JSONObject.quote(Phone.save(this, m.getString("n"), m.getString("t"), m.getString("d")))})")
            "news" -> Phone.askNews(this, { p, then -> need(p) { then(it) } }) { news() }
            "notice" -> Phone.notice(this, m.getString("t"), m.optString("d"))
            "tickets" -> Phone.reminders(this, m.getJSONArray("ids"))
        }
    }

    private inner class Client : WebViewClient() {
        override fun shouldInterceptRequest(view: WebView, r: WebResourceRequest): WebResourceResponse? = WebFiles.find(assets, r)
        override fun shouldOverrideUrlLoading(view: WebView, r: WebResourceRequest): Boolean {
            if (!r.isForMainFrame && r.url.scheme in listOf("https", "about", "blob", "data")) return false
            if ("${r.url.scheme}://${r.url.host}" == Phone.ORIGIN) return false
            /* A frame (a game, an advert) may not open other apps by itself. */
            if (r.isForMainFrame || r.hasGesture()) Phone.openOutside(this@MainActivity, r.url)
            return true
        }
        override fun onPageFinished(view: WebView, url: String) { ready = true }
        /* The phone took the memory back: start the page again instead of closing the app. */
        override fun onRenderProcessGone(view: WebView, d: RenderProcessGoneDetail): Boolean { root.removeView(view); view.destroy(); ready = false; open(); return true }
    }

    private inner class Chrome : WebChromeClient() {
        override fun onConsoleMessage(m: ConsoleMessage): Boolean = !BuildConfig.DEBUG
        /* Links that want a new window: find out where they go, then open it in the in-app browser. */
        override fun onCreateWindow(view: WebView, dialog: Boolean, gesture: Boolean, result: android.os.Message): Boolean {
            if (!gesture) return false
            val t = WebView(this@MainActivity)
            t.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean { Phone.openOutside(this@MainActivity, r.url); v.post { v.destroy() }; return true }
            }
            (result.obj as WebView.WebViewTransport).webView = t; result.sendToTarget(); return true
        }
        override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
            files?.onReceiveValue(null); files = callback
            val kinds = p.acceptTypes.flatMap { it.split(',') }.map { it.trim() }.filter { it.isNotEmpty() }
            val camera = { film: Boolean ->
                val f = File(cacheDir, "camera").apply { mkdirs() }.resolve(if (film) "video.mp4" else "photo-${System.currentTimeMillis()}.jpg")
                photo = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)
                Intent(if (film) MediaStore.ACTION_VIDEO_CAPTURE else MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val go = { i: Intent -> runCatching { pick.launch(i) }.onFailure { files?.onReceiveValue(null); files = null; photo = null } }
            if (p.isCaptureEnabled) { if (Phone.CAMERA) need(Manifest.permission.CAMERA) { ok -> if (ok) go(camera(kinds.any { it.startsWith("video") })) else { files?.onReceiveValue(null); files = null } } else go(camera(kinds.any { it.startsWith("video") })); return true }
            val types = kinds.filter { '/' in it }
            go(Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(if (types.size == 1 && kinds.size == 1) types[0] else "*/*").apply {
                if (types.size > 1 && types.size == kinds.size) putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
                putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
            })
            return true
        }
        override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
            if (origin.trimEnd('/') != Phone.ORIGIN) { callback.invoke(origin, false, false); return }
            need(*Phone.PLACE) { callback.invoke(origin, it, false) }
        }
        override fun onPermissionRequest(r: PermissionRequest) {
            val want = r.resources.mapNotNull { when (it) { PermissionRequest.RESOURCE_VIDEO_CAPTURE -> it to Manifest.permission.CAMERA; PermissionRequest.RESOURCE_AUDIO_CAPTURE -> it to Manifest.permission.RECORD_AUDIO; else -> null } }
            if (!Phone.CAMERA || r.origin.toString().trimEnd('/') != Phone.ORIGIN || want.isEmpty()) { r.deny(); return }
            val done = { val ok = want.filter { has(it.second) }.map { it.first }; if (ok.size == want.size) r.grant(ok.toTypedArray()) else r.deny() }
            if (want.all { has(it.second) }) done() else { afterAsk = { done() }; ask.launch(want.map { it.second }.toTypedArray()) }
        }
        override fun onShowCustomView(v: View, c: CustomViewCallback) { video = v; root.addView(v, ViewGroup.LayoutParams(-1, -1)); web.visibility = View.GONE }
        override fun onHideCustomView() { video?.let { root.removeView(it) }; video = null; web.visibility = View.VISIBLE }
    }
}
