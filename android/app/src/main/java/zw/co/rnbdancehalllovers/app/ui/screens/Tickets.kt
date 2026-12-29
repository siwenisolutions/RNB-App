package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Directions
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.data.money
import zw.co.rnbdancehalllovers.app.data.timeLabel
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.openTab
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

@Composable
fun TicketsScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    var mine by rememberSaveable { mutableStateOf(false) }
    val list = c.upcoming
    val scroll = rememberLazyListState()
    LazyColumn(Modifier.fillMaxSize(), state = scroll, contentPadding = PaddingValues(bottom = 130.dp)) {
        item {
            val e = c.next
            HeroTop(scroll, Hero.TICKETS, if (mine) "Your tickets" else "Your next night out",
                if (mine) "Your QR code is sent to you\nafter checkout." else e?.let { "${it.name}\n${it.start.dayLabel()} · ${it.venue}" } ?: "New dates are on the way.",
                right = { CircleButton(Ic.User, "My profile", { nav.openTab("profile") }) }) {
                HeroButton(Ic.Ticket, "What’s on", !mine, Modifier.weight(1f)) { mine = false }
                HeroButton(Ic.User, "My tickets", mine, Modifier.weight(1f)) { mine = true }
                HeroGo(Ic.Pin, "Map") { nav.openTab("map") }
            }
        }
        if (!mine && list.isNotEmpty()) item { SectionTitle("On sale now", Ic.Ticket, sub = "Tap a night for the details and prices") }
        when {
            mine -> item { Empty(Ic.Ticket, "No tickets here yet", "Tickets are sold on our website, which opens inside the app. Your ticket and QR code are sent to you after checkout.", Modifier.padding(top = 20.dp)) }
            list.isEmpty() -> item { Note("No tickets are on sale right now.") }
            list.size == 1 -> item { EventCard(list[0], Modifier.padding(horizontal = 16.dp).fillMaxWidth(), big = true) { nav.navigate("event/${list[0].id}") } }
            else -> items(list.chunked(2), key = { it[0].id }) { two ->
                Row(Modifier.padding(16.dp, 0.dp, 16.dp, 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    two.forEach { e -> EventCard(e, Modifier.weight(1f)) { nav.navigate("event/${e.id}") } }
                    if (two.size == 1) Spacer(Modifier.weight(1f))
                }
            }
        }
        if (!mine) item { VendorsSection(c, nav, tickets = true) }
    }
}

@Composable
fun EventScreen(vm: AppViewModel, nav: NavController, id: Int) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    val e = c.all.firstOrNull { it.id == id } ?: run {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Text("Loading…") }; return
    }
    ProductSheet(e.cover, { nav.popBackStack() },
        corner = { CircleButton(Ic.Share, "Share", { Links.share(ctx, "${e.name}, ${e.start.dayLabel()} at ${e.venue}. https://rnbdancehalllovers.co.zw/events/${e.id}") }) },
        bar = {
            Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().background(Color.White).navigationBarsPadding().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(52.dp).clip(CircleShape).background(Rdl.Soft).clickable(onClickLabel = "Directions") { Links.maps(ctx, e.lat, e.lng, "${e.venue}, ${e.city}") }, contentAlignment = Alignment.Center) {
                    Icon(Icons.Outlined.Directions, "Directions")
                }
                when {
                    e.onSale -> LimeButton(if (e.soldOut) "Sold out" else if (e.reserve) "Reserve my ticket" else "Checkout", if (e.soldOut) Icons.Outlined.ConfirmationNumber else Icons.Outlined.Lock, { Links.open(ctx, e.ticketUrl) }, Modifier.weight(1f).height(52.dp))
                    e.past -> LimeButton("See all photos", null, { nav.navigate("official") }, Modifier.weight(1f).height(52.dp))
                    else -> LimeButton("Tickets not on sale yet", null, {}, Modifier.weight(1f).height(52.dp))
                }
            }
        }) {
        SidePhotos(e.flyers + e.photos)
        Text(e.name, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 16.dp))
        if (e.about.isNotBlank()) {
            var more by rememberSaveable { mutableStateOf(false) }
            Text(plain(e.about), style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute, maxLines = if (more) Int.MAX_VALUE else 4, overflow = TextOverflow.Ellipsis,
                modifier = Modifier.padding(top = 8.dp).clickable { more = !more })
        }
        Facts(listOf(Icons.Outlined.Place to e.venue, Icons.Outlined.CalendarMonth to e.start.dayLabel(), Icons.Outlined.Schedule to e.start.timeLabel(), Icons.Outlined.ConfirmationNumber to "QR code entry"))
        if (e.tiers.isNotEmpty() && !e.past) {
            e.tiers.filter { !it.soldOut && it.amount != null }.minByOrNull { it.amount!! }?.let { Text("From ${money(it)}", style = MaterialTheme.typography.headlineSmall) }
            Text("Tickets", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 14.dp))
            e.tiers.forEach { t ->
                Row(Modifier.padding(top = 8.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Rdl.Soft).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(t.name, style = MaterialTheme.typography.titleMedium)
                        t.note?.takeIf { it.isNotBlank() }?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute) }
                    }
                    Spacer(Modifier.width(12.dp))
                    Text(if (t.soldOut) "Sold out" else money(t), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold, color = if (t.soldOut) Rdl.Mute else Rdl.Ink)
                }
            }
        }
        if (e.photos.isNotEmpty()) {
            Text("Photos (${e.photoCount})", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 20.dp, bottom = 10.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(e.photos.take(30)) { pid -> Photo(pid, Modifier.size(120.dp, 150.dp).clip(RoundedCornerShape(18.dp))) }
            }
        }
    }
}
