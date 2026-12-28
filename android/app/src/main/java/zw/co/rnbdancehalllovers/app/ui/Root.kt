package zw.co.rnbdancehalllovers.app.ui

import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Map
import androidx.compose.material.icons.outlined.Article
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.ShoppingBag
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.OpenedLink
import zw.co.rnbdancehalllovers.app.ui.components.SeasonLayer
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

private data class Tab(val route: String, val label: String, val icon: ImageVector, val color: Color)

private val TABS = listOf(
    Tab("home", "Home", Icons.Outlined.Home, Rdl.Pink),
    Tab("tickets", "Tickets", Icons.Outlined.ConfirmationNumber, Rdl.Yellow),
    Tab("map", "Map", Icons.Outlined.Map, Rdl.Blue),
    Tab("feed", "Feed", Icons.Outlined.Article, Rdl.Lime),
    Tab("merch", "Merch", Icons.Outlined.ShoppingBag, Rdl.Mint),
    Tab("profile", "Profile", Icons.Outlined.Person, Color(0xFFFFA24C)),
)

@Composable
fun RdlRoot(vm: AppViewModel, link: OpenedLink?) {
    val prefs by vm.prefs.collectAsState()
    var started by rememberSaveable { mutableStateOf(false) }
    val content by vm.content.collectAsState()
    val askLogin by vm.askLogin.collectAsState()
    val message by vm.message.collectAsState()
    val p = prefs ?: return
    Box(Modifier.fillMaxSize()) {
        when {
            !started -> StartScreen { started = true }
            !p.onboarded -> Onboarding { s, c, w -> vm.finishOnboarding(s, c, w) }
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
    LaunchedEffect(link) { link?.let { openLink(nav, it.url) } }

    Box(Modifier.fillMaxSize().background(Rdl.Soft)) {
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
            composable("official") { OfficialScreen(vm, nav) }
            composable("event/{id}", listOf(navArgument("id") { type = NavType.IntType })) { EventScreen(vm, nav, it.arguments?.getInt("id") ?: 0) }
            composable("product/{id}", listOf(navArgument("id") { type = NavType.IntType })) { ProductScreen(vm, nav, it.arguments?.getInt("id") ?: 0) }
            composable("post/{id}") { PostScreen(vm, nav, it.arguments?.getString("id").orEmpty()) }
        }
        if (TABS.any { it.route == route }) BottomBar(route) { r ->
            if (r != route) nav.navigate(r) { popUpTo("home") { saveState = true }; launchSingleTop = true; restoreState = true }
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

@Composable
private fun androidx.compose.foundation.layout.BoxScope.BottomBar(route: String, onTab: (String) -> Unit) {
    /* Same bar as the web app: six even slots on a white pill, with one colour block that
       slides to the tab you are on. Widths are flexible so nothing is cut off on small phones. */
    val index = TABS.indexOfFirst { it.route == route }.coerceAtLeast(0)
    val slide = remember { Animatable(index.toFloat()) }
    LaunchedEffect(index) { slide.animateTo(index.toFloat(), spring(dampingRatio = 0.85f, stiffness = 350f)) }
    val off = Color(0xFF8E8E93)
    Row(
        Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(horizontal = 14.dp, vertical = 10.dp)
            .fillMaxWidth().height(68.dp).shadow(18.dp, RoundedCornerShape(34.dp)).clip(RoundedCornerShape(34.dp)).background(Color.White).padding(6.dp),
    ) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val item = maxWidth / TABS.size
            Box(
                Modifier.align(Alignment.CenterStart).offset(x = item * slide.value + (item - 56.dp) / 2).size(56.dp)
                    .clip(CircleShape).background(TABS[index].color),
            )
            Row(Modifier.fillMaxSize()) {
                TABS.forEach { t ->
                    val on = t.route == route
                    Column(
                        Modifier.weight(1f).fillMaxHeight().clickable(onClickLabel = t.label) { onTab(t.route) },
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center,
                    ) {
                        Icon(t.icon, t.label, tint = if (on) Rdl.Ink else off, modifier = Modifier.size(22.dp))
                        Text(t.label, fontSize = 10.sp, style = MaterialTheme.typography.labelMedium, color = if (on) Rdl.Ink else off)
                    }
                }
            }
        }
    }
}
