package zw.co.rnbdancehalllovers.app.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.PhotoLibrary
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.BuildConfig
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.ui.components.Banner
import zw.co.rnbdancehalllovers.app.ui.components.Logo
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.SectionTitle
import zw.co.rnbdancehalllovers.app.ui.components.Slideshow
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links
import zw.co.rnbdancehalllovers.app.util.Push

@Composable
fun ProfileScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val ctx = LocalContext.current
    val social by vm.social.state.collectAsState()
    var deleting by remember { mutableStateOf(false) }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (ok) vm.setNews(true) else vm.say("Allow notifications for this app in your phone's settings first.") }
    if (deleting) DeleteAccountSheet(vm) { deleting = false }
    val saved = social.feed(c, emptySet()).filter { prefs?.saved?.contains(it.id) == true }
    val sound = when (prefs?.sound) { "rnb" -> "R&B"; "dancehall" -> "Dancehall"; else -> "R&B and dancehall" }
    LazyColumn(Modifier.fillMaxSize().background(Rdl.Soft), contentPadding = PaddingValues(bottom = 120.dp)) {
        item {
            Banner(
                section = "Profile", title = "Your\nprofile",
                detail = "$sound" + (prefs?.city?.takeIf { it.isNotBlank() && it != "Other" }?.let { " · $it" } ?: "") + "\n${saved.size} saved post${if (saved.size == 1) "" else "s"}",
                action = "See all photos", actionIcon = Icons.Outlined.PhotoLibrary, onAction = { nav.navigate("official") },
                background = { Slideshow(listOf(36, 463, 485, 24, 496), Modifier.fillMaxSize()) },
            )
        }
        item {
            Row(Modifier.padding(20.dp, 4.dp).fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(Color.White).clickable { nav.navigate("official") }.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(56.dp).clip(CircleShape).background(Rdl.Ink), contentAlignment = Alignment.Center) { Logo(40.dp) }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("RnB Dancehall Lovers", style = MaterialTheme.typography.titleMedium)
                    Text("${c.allPhotos.size} photos · ${c.all.size} events", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                }
                Text(if (prefs?.following == true) "Following" else "Follow", style = MaterialTheme.typography.labelLarge, color = Rdl.Purple)
            }
        }
        item {
            Row(Modifier.padding(20.dp, 4.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Color.White)
                .clickable { Links.open(ctx, "${Media.ORIGIN}/account?view=payments") }.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.AccountBalanceWallet, null, Modifier.size(20.dp), tint = Rdl.Ink)
                Spacer(Modifier.width(12.dp))
                Text("Tickets and payments", style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
                Icon(Icons.AutoMirrored.Outlined.OpenInNew, null, Modifier.size(18.dp), tint = Rdl.Mute)
            }
        }
        item { SectionTitle("Account", Modifier.padding(top = 16.dp, bottom = 6.dp)) }
        item {
            val row = @Composable { t: String, sub: String, color: Color, f: () -> Unit ->
                Column(Modifier.padding(20.dp, 4.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Color.White).clickable(onClick = f).padding(16.dp)) {
                    Text(t, style = MaterialTheme.typography.bodyLarge, color = color)
                    if (sub.isNotEmpty()) Text(sub, style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                }
            }
            if (Push.on) {
                val on = prefs?.news == true && Push.allowed(ctx)
                row("Event news on this phone", if (on) "On. Tap to switch off" else "Off. Tap to hear about new events first", Rdl.Ink) {
                    if (on) vm.setNews(false) else if (Push.allowed(ctx)) vm.setNews(true) else ask.launch(Manifest.permission.POST_NOTIFICATIONS)
                }
            }
            if (!social.signedIn) row("Log in or create an account", "To like, comment and share posts", Rdl.Ink) { vm.askLogin.value = true }
            else {
                row("Log out", listOf(social.name, social.email).filter { it.isNotEmpty() }.joinToString(" · "), Rdl.Ink) { vm.social.forget(); vm.say("Logged out") }
                row("Delete my account", "", Rdl.Heart) { deleting = true }
            }
        }
        item { SectionTitle("Saved", Modifier.padding(top = 16.dp, bottom = 10.dp)) }
        if (saved.isEmpty()) item {
            Text("Tap the bookmark on any post to keep it here.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(horizontal = 20.dp))
        } else item {
            LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(saved, key = { it.id }) { p -> Photo(p.photos.firstOrNull(), Modifier.size(110.dp, 140.dp).clip(RoundedCornerShape(18.dp)).clickable { nav.navigate("post/${p.id}") }) }
            }
        }
        item { SectionTitle("Contact", Modifier.padding(top = 22.dp, bottom = 6.dp)) }
        val s = c.site
        val rows = listOfNotNull(
            s.instagramUrl?.let { "Instagram" to it }, s.tiktokUrl?.let { "TikTok" to it }, s.facebookUrl?.let { "Facebook" to it },
            s.whatsappUrl?.let { "WhatsApp channel" to it }, (s.email ?: s.contactEmail)?.let { "Email $it" to "mailto:$it" },
            s.phone?.let { "Call $it" to "tel:" + it.replace(" ", "") },
            "Terms of use" to "${Media.ORIGIN}/terms", "Privacy and cookies" to "${Media.ORIGIN}/privacy", "Tickets, returns and refunds" to "${Media.ORIGIN}/returns",
        )
        items(rows) { (label, url) ->
            Row(Modifier.padding(20.dp, 4.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Color.White)
                .clickable { if (url.startsWith("https")) Links.open(ctx, url) else Links.external(ctx, url) }.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Text(label, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
                Icon(Icons.AutoMirrored.Outlined.OpenInNew, null, Modifier.size(18.dp), tint = Rdl.Mute)
            }
        }
        item {
            Text("Version ${BuildConfig.VERSION_NAME}" + (s.address?.let { " · $it" } ?: ""), style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, modifier = Modifier.padding(20.dp))
        }
    }
}
