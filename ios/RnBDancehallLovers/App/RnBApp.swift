import UIKit
#if !DEBUG
import Sentry
#endif

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        #if !DEBUG
        // A crash or freeze is sent to Sentry (project rnb-iphone) from released apps only. No names, emails, taps,
        // screens or web addresses. The address below can only send, so it is not a secret.
        SentrySDK.start { o in
            o.dsn = "https://f6110292f165fbf33411a79d38495c11@o4512679584137216.ingest.de.sentry.io/4512679589118032"
            o.environment = "production"
            o.sendDefaultPii = false
            o.enableAutoSessionTracking = false
            o.enableNetworkBreadcrumbs = false
            o.enableCaptureFailedRequests = false
            o.enableSwizzling = false
        }
        #endif
        return true
    }
}
