package zw.co.rnbdancehalllovers.app.ui.screens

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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Event
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.data.timeLabel
import zw.co.rnbdancehalllovers.app.ui.components.Banner
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.SectionTitle
import zw.co.rnbdancehalllovers.app.ui.components.VideoBanner
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val refreshing by vm.refreshing.collectAsState()
    val next = c.next
    var q by rememberSaveable { mutableStateOf("") }
    val found = c.upcoming.filter { q.isBlank() || "${it.name} ${it.venue} ${it.city}".contains(q.trim(), ignoreCase = true) }
    PullToRefreshBox(isRefreshing = refreshing, onRefresh = { vm.refresh() }) {
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 120.dp)) {
            item {
                Banner(
                    section = "Home",
                    title = "Old is the\nnew vibe", colours = true,
                    detail = next?.let { "Up next: ${it.name}\n${it.start.dayLabel()} · ${it.venue}" } ?: "90s and 00s R&B, dancehall and old school classics.",
                    action = if (next != null) "Get tickets" else "See events",
                    actionIcon = Icons.Outlined.ConfirmationNumber,
                    onAction = { if (next != null) nav.navigate("event/${next.id}") else nav.navigate("tickets") },
                    background = { VideoBanner(Media.HEADER_VIDEO, Modifier.fillMaxSize()) },
                )
            }
            item {
                SectionTitle("Explore events", Modifier.padding(top = 8.dp)) {
                    Row(Modifier.clip(RoundedCornerShape(16.dp)).clickable { nav.navigate("map") }.padding(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.Place, null, Modifier.size(17.dp), tint = Rdl.Mute); Spacer(Modifier.width(4.dp)); Text("Map", style = MaterialTheme.typography.labelLarge, color = Rdl.Mute)
                    }
                }
            }
            item {
                Row(Modifier.padding(20.dp, 10.dp, 20.dp, 6.dp).fillMaxWidth().height(50.dp).clip(RoundedCornerShape(25.dp)).background(Color.White).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Search, null, Modifier.size(20.dp), tint = Rdl.Mute); Spacer(Modifier.width(10.dp))
                    Box(Modifier.weight(1f)) {
                        if (q.isEmpty()) Text("Search events", style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute)
                        BasicTextField(q, { q = it }, Modifier.fillMaxWidth(), singleLine = true, textStyle = MaterialTheme.typography.bodyLarge)
                    }
                }
            }
            if (c.upcoming.isNotEmpty() && found.isEmpty()) item { Text("No event matches that. Try a city or a venue.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(20.dp)) }
            if (c.upcoming.isEmpty()) item {
                Text("New dates are on the way. Follow us so you hear first.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(20.dp))
            }
            items(found, key = { "u${it.id}" }) { e -> EventCard(e) { nav.navigate("event/${e.id}") } }
            if (c.past.isNotEmpty()) {
                item { SectionTitle("Recent nights", Modifier.padding(top = 22.dp, bottom = 12.dp)) }
                item {
                    LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(c.past, key = { "p${it.id}" }) { e ->
                            Box(Modifier.width(220.dp).height(270.dp).clip(RoundedCornerShape(26.dp)).clickable { nav.navigate("event/${e.id}") }) {
                                Photo(e.photos.firstOrNull() ?: e.cover, Modifier.fillMaxSize())
                                Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC0A0A0F)))))
                                Column(Modifier.align(Alignment.BottomStart).padding(16.dp)) {
                                    Text(e.name, color = Color.White, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                    Text("${e.start.dayLabel()} · ${e.photoCount} photos", color = Color.White.copy(alpha = .8f), style = MaterialTheme.typography.labelMedium)
                                }
                            }
                        }
                    }
                }
            }
            c.site.aboutText?.takeIf { it.isNotBlank() }?.let { about ->
                item { SectionTitle("About us", Modifier.padding(top = 22.dp)) }
                item { Text(about.trim(), style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(20.dp, 8.dp)) }
            }
        }
    }
}

@Composable
fun EventCard(e: Event, onClick: () -> Unit) {
    Box(Modifier.padding(20.dp, 8.dp).fillMaxWidth().height(230.dp).clip(RoundedCornerShape(30.dp)).clickable(onClick = onClick)) {
        Photo(e.cover, Modifier.fillMaxSize())
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xD90A0A0F)))))
        Row(Modifier.padding(12.dp).clip(RoundedCornerShape(14.dp)).background(Color.White).padding(horizontal = 10.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Outlined.Place, null, Modifier.size(14.dp)); Spacer(Modifier.width(4.dp))
            Text("${e.country} · ${e.city}", style = MaterialTheme.typography.labelMedium)
        }
        Column(Modifier.align(Alignment.BottomStart).padding(18.dp)) {
            Text(e.name, color = Color.White, style = MaterialTheme.typography.titleLarge, maxLines = 2, overflow = TextOverflow.Ellipsis)
            Spacer(Modifier.height(4.dp))
            Text("${e.start.dayLabel()} · ${e.start.timeLabel()} · ${e.venue}" + if (e.soldOut) " · Sold out" else "",
                color = Color.White.copy(alpha = .85f), style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}
