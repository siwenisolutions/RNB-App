package zw.co.rnbdancehalllovers.app.ui

import zw.co.rnbdancehalllovers.app.ui.components.ClockStrip
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.windowInsetsTopHeight
import androidx.compose.foundation.layout.fillMaxWidth
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.OpenedLink
import zw.co.rnbdancehalllovers.app.ui.components.Clock
import zw.co.rnbdancehalllovers.app.ui.components.Ic
import zw.co.rnbdancehalllovers.app.ui.components.SeasonLayer
import zw.co.rnbdancehalllovers.app.ui.screens.AlbumsScreen
import zw.co.rnbdancehalllovers.app.ui.screens.EventScreen
import zw.co.rnbdancehalllovers.app.ui.screens.FeedScreen
import zw.co.rnbdancehalllovers.app.ui.screens.HomeScreen
import zw.co.rnbdancehalllovers.app.ui.screens.LoginSheet
import zw.co.rnbdancehalllovers.app.ui.screens.MapScreen
import zw.co.rnbdancehalllovers.app.ui.screens.MerchScreen
import zw.co.rnbdancehalllovers.app.ui.screens.NewPostScreen
import zw.co.rnbdancehalllovers.app.ui.screens.NewStoryScreen
import zw.co.rnbdancehalllovers.app.ui.screens.OfficialScreen
import zw.co.rnbdancehalllovers.app.ui.screens.Onboarding
import zw.co.rnbdancehalllovers.app.ui.screens.PostScreen
import zw.co.rnbdancehalllovers.app.ui.screens.ProductScreen
import zw.co.rnbdancehalllovers.app.ui.screens.ProfileScreen
import zw.co.rnbdancehalllovers.app.ui.screens.StartScreen
import zw.co.rnbdancehalllovers.app.ui.screens.StoryScreen
import zw.co.rnbdancehalllovers.app.ui.screens.TicketsScreen
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.ui.theme.Welcome

private class Tab(val route: String, val label: String, val icon: ImageVector)

private val TABS = listOf(
    Tab("home", "Home", Ic.Home), Tab("map", "Map", Ic.Map), Tab("feed", "Feed", Ic.Reels),
    Tab("tickets", "Tickets", Ic.Ticket), Tab("merch", "Merch", Ic.Bag), Tab("profile", "Profile", Ic.User),
)

/* Opens one of the six main screens, keeping where each was left. */
fun NavController.openTab(route: String) = navigate(route) { popUpTo("home") { saveState = true }; launchSingleTop = true; restoreState = true }

@Composable
fun RdlRoot(vm: AppViewModel, link: OpenedLink?) {
    val prefs by vm.prefs.collectAsState()
    var started by rememberSaveable { mutableStateOf(false) }
    val content by vm.content.collectAsState()
    val askLogin by vm.askLogin.collectAsState()
    val message by vm.message.collectAsState()
    val p = prefs ?: return
    if (!started || !p.onboarded) Clock(dark = false)
    Box(Modifier.fillMaxSize()) {
        when {
            !started -> Welcome { StartScreen { started = true } }
            !p.onboarded -> Welcome { Onboarding { s, c, w -> vm.finishOnboarding(s, c, w) } }
            else -> Main(vm, link)
        }
        SeasonLayer(content.site.season)
        if (askLogin) LoginSheet(vm)
        AnimatedVisibility(message != null, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(16.dp, 8.dp), slideInVertically { -it * 2 }, slideOutVertically { -it * 2 }) {
            var last by remember { mutableStateOf("") }
            message?.let { last = it }
            Text(last, style = MaterialTheme.typography.labelLarge, modifier = Modifier.shadow(12.dp, RoundedCornerShape(24.dp)).clip(RoundedCornerShape(24.dp)).background(Color.White).padding(horizontal = 20.dp, vertical = 14.dp))
        }
    }
}

@Composable
private fun Main(vm: AppViewModel, link: OpenedLink?) {
    val nav = rememberNavController()
    val entry by nav.currentBackStackEntryAsState()
    val route = entry?.destination?.route ?: "home"
    // Home, Feed, Tickets and Merch set the clock themselves, from their picture header
    if (route !in listOf("home", "feed", "tickets", "merch")) Clock(dark = !(route.startsWith("event/") || route.startsWith("product/") || route.startsWith("story/")))
    LaunchedEffect(link) { link?.let { openLink(nav, it.url) } }

    Box(Modifier.fillMaxSize().background(Rdl.Page)) {
        NavHost(nav, startDestination = "home", modifier = Modifier.fillMaxSize()) {
            composable("home") { HomeScreen(vm, nav) }
            composable("tickets") { TicketsScreen(vm, nav) }
            composable("map") { MapScreen(vm, nav) }
            composable("feed") { FeedScreen(vm, nav) }
            composable("merch") { MerchScreen(vm, nav) }
            composable("profile") { ProfileScreen(vm, nav) }
            composable("newpost") { NewPostScreen(vm, nav) }
            composable("newstory") { NewStoryScreen(vm, nav) }
            composable("story/{id}") { StoryScreen(vm, nav, it.arguments?.getString("id").orEmpty()) }
            composable("albums") { AlbumsScreen(vm, nav) }
            composable("official") { OfficialScreen(vm, nav) }
            composable("event/{id}", listOf(navArgument("id") { type = NavType.IntType })) { EventScreen(vm, nav, it.arguments?.getInt("id") ?: 0) }
            composable("product/{id}", listOf(navArgument("id") { type = NavType.IntType })) { ProductScreen(vm, nav, it.arguments?.getInt("id") ?: 0) }
            composable("post/{id}") { PostScreen(vm, nav, it.arguments?.getString("id").orEmpty()) }
        }
        if (ClockStrip.on && route != "map" && TABS.any { it.route == route }) Box(Modifier.align(Alignment.TopCenter).fillMaxWidth().windowInsetsTopHeight(WindowInsets.statusBars).background(Rdl.Page))
        if (TABS.any { it.route == route }) BottomBar(route) { r ->
            if (r != route) nav.openTab(r)
        }
    }
}

private fun openLink(nav: NavHostController, url: String) {
    val u = Uri.parse(url)
    val parts = u.pathSegments
    when {
        parts.size >= 2 && parts[0] == "events" -> parts[1].toIntOrNull()?.let { nav.navigate("event/$it") }
        parts.firstOrNull() == "shop" -> u.getQueryParameter("item")?.toIntOrNull()?.let { nav.navigate("product/$it") } ?: nav.navigate("merch")
    }
}

/* The web app's bar: a white pill of icons with one lime circle that slides to the screen you are on. */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.BottomBar(route: String, onTab: (String) -> Unit) {
    val index = TABS.indexOfFirst { it.route == route }.coerceAtLeast(0)
    val slide = remember { Animatable(index.toFloat()) }
    LaunchedEffect(index) { slide.animateTo(index.toFloat(), spring(dampingRatio = 0.85f, stiffness = 350f)) }
    Box(
        Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 14.dp)
            .shadow(14.dp, CircleShape).clip(CircleShape).background(Color.White).padding(7.dp),
    ) {
        Box(Modifier.offset(x = 52.dp * slide.value).size(46.dp).clip(CircleShape).background(Rdl.Lime))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            TABS.forEach { t ->
                Box(Modifier.size(46.dp).clip(CircleShape).selectable(t.route == route, role = Role.Tab) { onTab(t.route) }, contentAlignment = Alignment.Center) {
                    Icon(t.icon, t.label, tint = Rdl.Ink, modifier = Modifier.size(22.dp))
                }
            }
        }
    }
}
