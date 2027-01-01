package zw.co.rnbdancehalllovers.app

import android.app.Application
import io.sentry.android.core.SentryAndroid
import zw.co.rnbdancehalllovers.app.util.Push

class RdlApp : Application() {
    override fun onCreate() {
        super.onCreate()
        reportCrashes()
        Push.start(this)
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
}
