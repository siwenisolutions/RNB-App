package zw.co.rnbdancehalllovers.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import zw.co.rnbdancehalllovers.app.ui.RdlRoot
import zw.co.rnbdancehalllovers.app.ui.theme.RdlTheme

class MainActivity : ComponentActivity() {
    private val vm: AppViewModel by viewModels()
    /** The link that opened the app. A new object each time, so the same link works twice. */
    private var link by mutableStateOf<OpenedLink?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        super.onCreate(savedInstanceState)
        // keep the system splash until we know whether to show onboarding
        splash.setKeepOnScreenCondition { vm.prefs.value == null }
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT))
        if (savedInstanceState == null) link = intent?.data?.let { OpenedLink(it.toString()) }
        setContent { RdlTheme { RdlRoot(vm, link) } }
    }

    /** A link tapped while the app is already open arrives here. */
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        intent.data?.let { link = OpenedLink(it.toString()) }
    }
}

class OpenedLink(val url: String)
