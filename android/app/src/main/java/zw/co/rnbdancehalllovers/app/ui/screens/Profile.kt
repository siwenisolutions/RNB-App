package zw.co.rnbdancehalllovers.app.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.BuildConfig
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.ui.components.*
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
    val s = c.site
    val pages = listOf("Terms of use" to "${Media.ORIGIN}/terms", "Privacy and cookies" to "${Media.ORIGIN}/privacy", "Tickets, returns and refunds" to "${Media.ORIGIN}/returns")
    val reach = listOfNotNull(
        s.instagramUrl?.let { "Instagram" to it }, s.tiktokUrl?.let { "TikTok" to it }, s.facebookUrl?.let { "Facebook" to it },
        s.whatsappUrl?.let { "WhatsApp channel" to it }, (s.email ?: s.contactEmail)?.let { "Email $it" to "mailto:$it" },
        s.phone?.let { "Call $it" to "tel:" + it.replace(" ", "") },
    )
    val links = @Composable { list: List<Pair<String, String>> ->
        Group { list.forEachIndexed { i, (label, url) -> Line(label, first = i == 0, out = true) { if (url.startsWith("https")) Links.open(ctx, url) else Links.external(ctx, url) } } }
    }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 130.dp)) {
        item { TopBar { CircleButton(Ic.Plus, "New post", { if (!vm.needsLogin()) nav.navigate("newpost") }) } }
        item {
            Row(Modifier.padding(horizontal = 16.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(84.dp).clip(CircleShape).background(Rdl.Yellow), contentAlignment = Alignment.Center) {
                    if (social.signedIn) Text(social.name.take(1).uppercase(), style = MaterialTheme.typography.displaySmall) else Icon(Ic.User, null, Modifier.size(34.dp))
                }
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Text(if (social.signedIn) social.name else "Your profile", style = MaterialTheme.typography.titleLarge, fontSize = 24.sp, lineHeight = 28.sp)
                    Text(sound + (prefs?.city?.takeIf { it.isNotBlank() && it != "Other" }?.let { " · $it" } ?: ""), style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                    Text("${saved.size} saved post${if (saved.size == 1) "" else "s"}", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                }
            }
        }
        if (!social.signedIn) item { Box(Modifier.padding(16.dp, 16.dp, 16.dp, 0.dp)) { LimeButton("Log in or create an account", Ic.UserPlus, { vm.askLogin.value = true }, Modifier.fillMaxWidth()) } }
        item { SectionTitle("Account", Ic.User, Rdl.Sky) }
        item {
            Group {
                Line("Tickets and payments", first = true, out = true) { Links.open(ctx, "${Media.ORIGIN}/account?view=payments") }
                if (Push.on) {
                    val on = prefs?.news == true && Push.allowed(ctx)
                    Line("Event news on this phone", if (on) "On. Tap to switch off" else "Off. Tap to hear about new events first") {
                        if (on) vm.setNews(false) else if (Push.allowed(ctx)) vm.setNews(true) else ask.launch(Manifest.permission.POST_NOTIFICATIONS)
                    }
                }
                if (social.signedIn) {
                    Line("Log out", social.email) { vm.social.forget(); vm.say("Logged out") }
                    Line("Delete my account", red = true) { deleting = true }
                }
            }
        }
        item { SectionTitle("Saved", Ic.Grid, Rdl.Violet) }
        if (saved.isEmpty()) item { Note("Tap the bookmark on any post to keep it here.") }
        else item {
            LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                items(saved, key = { it.id }) { p -> Photo(p.photos.firstOrNull(), Modifier.size(110.dp, 140.dp).clip(RoundedCornerShape(18.dp)).clickable { nav.navigate("post/${p.id}") }) }
            }
        }
        item { SectionTitle("About us", Ic.Music, Rdl.Green) }
        item {
            Group {
                Row(Modifier.fillMaxWidth().clickable { nav.navigate("official") }.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Logo(56.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text("RnB Dancehall Lovers", style = MaterialTheme.typography.titleMedium)
                        Text("${c.allPhotos.size} photos · ${c.all.size} events", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                    }
                    Box(Modifier.height(44.dp).clip(CircleShape).background(if (prefs?.following == true) Rdl.Page else Rdl.Lime).clickable { vm.setFollowing(prefs?.following != true) }.padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                        Text(if (prefs?.following == true) "Following" else "Follow", style = MaterialTheme.typography.labelLarge, fontSize = 14.sp)
                    }
                }
                s.aboutText?.takeIf { it.isNotBlank() }?.let { Text(plain(it), style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(16.dp, 0.dp, 16.dp, 16.dp)) }
            }
        }
        if (reach.isNotEmpty()) { item { SectionTitle("Contact", Ic.Pin, Rdl.Hot) }; item { links(reach) } }
        item { SectionTitle("Terms and privacy", Ic.Lock, Rdl.Sky) }
        item { links(pages) }
        item { Text("Version ${BuildConfig.VERSION_NAME}" + (s.address?.let { " · $it" } ?: ""), style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, modifier = Modifier.padding(16.dp, 20.dp)) }
    }
}

/* Rows of one kind in one white box, with a hairline between them. */
@Composable
private fun Group(rows: @Composable ColumnScope.() -> Unit) = Column(Modifier.padding(horizontal = 16.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White), content = rows)

@Composable
private fun Line(text: String, sub: String = "", first: Boolean = false, out: Boolean = false, red: Boolean = false, onClick: () -> Unit) {
    if (!first) HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = Rdl.Line)
    Row(Modifier.fillMaxWidth().clickable(onClick = onClick).heightIn(min = 54.dp).padding(16.dp, 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(text, style = MaterialTheme.typography.bodyLarge, fontSize = 16.sp, color = if (red) Rdl.Heart else Rdl.Ink)
            if (sub.isNotEmpty()) Text(sub, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute)
        }
        if (out) Icon(Icons.AutoMirrored.Outlined.OpenInNew, null, Modifier.size(18.dp), tint = Rdl.Mute)
    }
}
