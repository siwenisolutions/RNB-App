package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Directions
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.data.timeLabel
import zw.co.rnbdancehalllovers.app.ui.components.Banner
import zw.co.rnbdancehalllovers.app.ui.components.Chip
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.components.Empty
import zw.co.rnbdancehalllovers.app.ui.components.LimeButton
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
                detail = if (mine) "Tickets bought on Megaticket are sent to your email and phone." else next?.let { "${it.name}\n${it.start.dayLabel()} · ${it.venue}" } ?: "New dates are on the way.",
                action = if (!mine && next != null) "Get tickets" else null,
                actionIcon = Icons.Outlined.ConfirmationNumber,
                onAction = { next?.let { nav.navigate("event/${it.id}") } },
                background = { Slideshow(listOf(48, 55, 42, 472, 30), Modifier.fillMaxSize()) },
                trailing = { CircleButton(Icons.Outlined.ConfirmationNumber, if (mine) "Buy tickets" else "My tickets", { mine = !mine }) },
            )
        }
        item {
            Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                listOf(false to "Buy", true to "My tickets").forEach { (m, l) ->
                    Text(l, style = MaterialTheme.typography.titleMedium, color = if (mine == m) Rdl.Ink else Rdl.Mute, modifier = Modifier.clickable { mine = m })
                }
            }
        }
        if (mine) {
            item { Empty(Icons.Outlined.ConfirmationNumber, "No tickets here yet", "Tickets are sold on Megaticket. Your ticket and QR code arrive by email and SMS from Megaticket.", Modifier.padding(top = 20.dp)) }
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
                    if (e.onSale && !e.soldOut) {
                        LimeButton("Pay now", Icons.Outlined.ConfirmationNumber, { Links.open(ctx, e.ticketUrl) },
                            Modifier.fillMaxWidth().padding(horizontal = 20.dp))
                    }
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
    Box(Modifier.fillMaxSize().background(Color.White)) {
        LazyColumn(contentPadding = PaddingValues(bottom = 130.dp)) {
            item {
                Box(Modifier.fillMaxWidth().height(420.dp)) {
                    Photo(e.flyers.firstOrNull() ?: e.cover, Modifier.fillMaxSize(), small = false)
                    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0x660A0A0F), Color.Transparent, Color(0x990A0A0F)))))
                    Row(Modifier.windowInsetsPadding(WindowInsets.statusBars).padding(16.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        CircleButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", { nav.popBackStack() })
                        CircleButton(Icons.Outlined.Share, "Share", { Links.share(ctx, "${e.name}, ${e.start.dayLabel()} at ${e.venue}. https://rnbdancehalllovers.co.zw/events/${e.id}") })
                    }
                }
            }
            item {
                Column(Modifier.padding(20.dp)) {
                    Text(e.name, style = MaterialTheme.typography.displaySmall, fontSize = MaterialTheme.typography.headlineSmall.fontSize * 1.3f)
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Tag(e.start.dayLabel(), Rdl.Pink); Tag(e.start.timeLabel(), Rdl.Soft)
                        if (e.past) Tag("Past event", Rdl.Soft)
                    }
                    Spacer(Modifier.height(10.dp))
                    Text("${e.venue}, ${e.city}", style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute)
                    if (e.tiers.isNotEmpty() && !e.past) {
                        Spacer(Modifier.height(20.dp))
                        Text("Tickets", style = MaterialTheme.typography.titleLarge)
                        e.tiers.forEach { t ->
                            Row(Modifier.padding(top = 10.dp).fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(Rdl.Soft).padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                                Column(Modifier.weight(1f)) {
                                    Text(t.name, style = MaterialTheme.typography.titleMedium)
                                    t.note?.takeIf { it.isNotBlank() }?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute) }
                                }
                                Text(if (t.soldOut) "Sold out" else t.price?.let { "${t.currency ?: "USD"} ${"%.2f".format(it).removeSuffix(".00")}" } ?: "",
                                    style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold, color = if (t.soldOut) Rdl.Mute else Rdl.Ink)
                            }
                        }
                    }
                    if (e.about.isNotBlank()) {
                        Spacer(Modifier.height(20.dp)); Text("About", style = MaterialTheme.typography.titleLarge); Spacer(Modifier.height(6.dp))
                        Text(e.about.trim(), style = MaterialTheme.typography.bodyLarge)
                    }
                    if (e.photos.isNotEmpty()) {
                        Spacer(Modifier.height(20.dp)); Text("Photos (${e.photoCount})", style = MaterialTheme.typography.titleLarge); Spacer(Modifier.height(10.dp))
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(e.photos.take(30)) { pid -> Photo(pid, Modifier.size(120.dp, 150.dp).clip(RoundedCornerShape(18.dp))) }
                        }
                    }
                }
            }
        }
        Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().fillMaxWidth().background(Color.White).padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.size(52.dp).clip(CircleShape).background(Rdl.Soft).clickable(onClickLabel = "Directions") { Links.maps(ctx, e.lat, e.lng, "${e.venue}, ${e.city}") }, contentAlignment = Alignment.Center) {
                Icon(Icons.Outlined.Directions, "Directions")
            }
            when {
                e.onSale -> LimeButton(if (e.soldOut) "See on Megaticket" else "Get tickets", Icons.Outlined.ConfirmationNumber, { Links.open(ctx, e.ticketUrl) }, Modifier.weight(1f).height(52.dp))
                e.past -> LimeButton("See all photos", null, { nav.navigate("official") }, Modifier.weight(1f).height(52.dp))
                else -> LimeButton("Tickets not on sale yet", null, {}, Modifier.weight(1f).height(52.dp))
            }
        }
    }
}

@Composable
private fun Tag(text: String, bg: Color) {
    Box(Modifier.clip(RoundedCornerShape(14.dp)).background(bg).padding(horizontal = 12.dp, vertical = 6.dp)) { Text(text, style = MaterialTheme.typography.labelMedium) }
}
