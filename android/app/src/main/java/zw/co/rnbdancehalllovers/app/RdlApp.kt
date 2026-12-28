package zw.co.rnbdancehalllovers.app

import android.app.Application
import coil.ImageLoader
import coil.ImageLoaderFactory
import coil.disk.DiskCache
import coil.memory.MemoryCache
import io.sentry.android.core.SentryAndroid
import zw.co.rnbdancehalllovers.app.data.Prefs
import zw.co.rnbdancehalllovers.app.data.Repository
import zw.co.rnbdancehalllovers.app.data.Social
import zw.co.rnbdancehalllovers.app.util.Push

class RdlApp : Application(), ImageLoaderFactory {
    lateinit var repo: Repository
        private set
    lateinit var prefs: Prefs
        private set
    lateinit var social: Social
        private set

    override fun onCreate() {
        super.onCreate()
        reportCrashes()
        Push.start(this)
        repo = Repository(this)
        prefs = Prefs(this)
        social = Social(this)
    }

    /* A crash or freeze is sent to Sentry (project rnb-android) from released apps only. No names, emails, taps,
       screens or web addresses. The address below can only send, so it is not a secret. */
    private fun reportCrashes() {
        if (BuildConfig.DEBUG) return
        SentryAndroid.init(this) { o ->
            o.dsn = "https://98c6ce597bc3f7a44e4d97ffab8281ce@o4512679584137216.ingest.de.sentry.io/4512679589052496"
            o.environment = "production"
            o.isSendDefaultPii = false
            o.isEnableUserInteractionBreadcrumbs = false
            o.isEnableAutoSessionTracking = false
        }
    }

    /* Photos are capped in memory (20% of the app's share) so long feeds never run the phone out of memory. */
    override fun newImageLoader(): ImageLoader = ImageLoader.Builder(this)
        .memoryCache { MemoryCache.Builder(this).maxSizePercent(0.20).build() }
        .diskCache { DiskCache.Builder().directory(cacheDir.resolve("images")).maxSizeBytes(150L * 1024 * 1024).build() }
        .crossfade(true)
        .respectCacheHeaders(false)
        .build()
}
