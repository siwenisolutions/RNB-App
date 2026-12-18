package zw.co.rnbdancehalllovers.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import zw.co.rnbdancehalllovers.app.ui.RdlRoot
import zw.co.rnbdancehalllovers.app.ui.theme.RdlTheme

class MainActivity : ComponentActivity() {
    private val vm: AppViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        super.onCreate(savedInstanceState)
        // keep the system splash until we know whether to show onboarding
        splash.setKeepOnScreenCondition { vm.prefs.value == null }
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT))
        val link = intent?.data?.toString()
        setContent { RdlTheme { RdlRoot(vm, link) } }
    }
}
