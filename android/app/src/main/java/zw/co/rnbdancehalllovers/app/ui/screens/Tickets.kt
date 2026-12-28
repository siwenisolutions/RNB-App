package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Directions
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.Share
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
import zw.co.rnbdancehalllovers.app.data.timeLabel
import zw.co.rnbdancehalllovers.app.ui.components.Banner
import zw.co.rnbdancehalllovers.app.ui.components.Chip
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.components.Empty
import zw.co.rnbdancehalllovers.app.ui.components.Facts
import zw.co.rnbdancehalllovers.app.ui.components.LimeButton
import zw.co.rnbdancehalllovers.app.ui.components.ProductSheet
import zw.co.rnbdancehalllovers.app.ui.components.SidePhotos
import zw.co.rnbdancehalllovers.app.ui.components.TopPill
import zw.co.rnbdancehalllovers.app.ui.components.plain
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.Slideshow
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

@Composable
fun TicketsScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    var mine by rememberSaveable { mutableStateOf(false) }
    var country by rememberSaveable { mutableStateOf("all") }
    val next = c.next
    val list = c.upcoming.filter { country == "all" || it.country == country }
    LazyColumn(Modifier.fillMaxSize().background(Rdl.Soft), contentPadding = PaddingValues(bottom = 120.dp)) {
        item {
            Banner(
                section = "Tickets",
                title = if (mine) "Your\ntickets" else "Your next\nnight out",
                detail = if (mine) "Your QR ticket is sent to you after you pay." else next?.let { "${it.name}\n${it.start.dayLabel()} · ${it.venue}" } ?: "New dates are on the way.",
                action = if (!mine && next != null) "Get tickets" else null,
                actionIcon = Icons.Outlined.ConfirmationNumber,
                onAction = { next?.let { nav.navigate("event/${it.id}") } },
                background = { Slideshow(listOf(48, 55, 42, 472, 30), Modifier.fillMaxSize()) },
                trailing = { CircleButton(Icons.Outlined.ConfirmationNumber, if (mine) "Tickets on sale" else "My tickets", { mine = !mine }) },
            )
        }
        item {
            Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                listOf(false to "Tickets", true to "My tickets").forEach { (m, l) ->
                    Text(l, style = MaterialTheme.typography.titleMedium, color = if (mine == m) Rdl.Ink else Rdl.Mute, modifier = Modifier.clickable { mine = m })
                }
            }
        }
        if (mine) {
            item { Empty(Icons.Outlined.ConfirmationNumber, "No tickets here yet", "Tickets are sold on our website, which opens inside the app. Your ticket and QR code are sent to you after checkout.", Modifier.padding(top = 20.dp)) }
        } else {
            item {
                LazyRow(contentPadding = PaddingValues(20.dp, 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(listOf("all" to "All", "ZW" to "Zimbabwe", "ZA" to "South Africa", "GB" to "UK")) { (k, l) ->
                        Chip(l, country == k, Rdl.Pink) { country = k }
                    }
                }
            }
            item { Text("${list.size} upcoming event${if (list.size == 1) "" else "s"}", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, modifier = Modifier.padding(horizontal = 22.dp)) }
            items(list, key = { it.id }) { e ->
                Column {
                    EventCard(e) { nav.navigate("event/${e.id}") }
                }
            }
        }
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
        corner = { CircleButton(Icons.Outlined.Share, "Share", { Links.share(ctx, "${e.name}, ${e.start.dayLabel()} at ${e.venue}. https://rnbdancehalllovers.co.zw/events/${e.id}") }) },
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
        TopPill(if (e.past) "Past event" else "${e.start.dayLabel()} · ${e.start.timeLabel()}", Icons.Outlined.ConfirmationNumber)
        SidePhotos(e.flyers + e.photos)
        Text(e.name, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 16.dp))
        if (e.about.isNotBlank()) {
            var more by rememberSaveable { mutableStateOf(false) }
            Text(plain(e.about), style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute, maxLines = if (more) Int.MAX_VALUE else 4, overflow = TextOverflow.Ellipsis,
                modifier = Modifier.padding(top = 8.dp).clickable { more = !more })
        }
        Facts(listOf(Icons.Outlined.Place to e.venue, Icons.Outlined.CalendarMonth to e.start.dayLabel(), Icons.Outlined.Schedule to e.start.timeLabel(), Icons.Outlined.ConfirmationNumber to "QR code entry"))
        if (e.tiers.isNotEmpty() && !e.past) {
            fun money(t: zw.co.rnbdancehalllovers.app.data.ApiTier) = t.amount?.let { (if ((t.currency ?: "USD") == "USD") "$" else "${t.currency} ") + "%.2f".format(it).removeSuffix(".00") } ?: ""
            e.tiers.filter { !it.soldOut && it.amount != null }.minByOrNull { it.amount!! }?.let { Text("From ${money(it)}", style = MaterialTheme.typography.headlineSmall) }
            Text("Tickets", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 14.dp))
            e.tiers.forEach { t ->
                Row(Modifier.padding(top = 8.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Rdl.Soft).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(t.name, style = MaterialTheme.typography.titleMedium)
                        t.note?.takeIf { it.isNotBlank() }?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute) }
                    }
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
