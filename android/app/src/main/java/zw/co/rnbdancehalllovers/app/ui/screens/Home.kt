package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.AutoAwesome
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Event
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.data.priceLine
import zw.co.rnbdancehalllovers.app.data.timeLabel
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.openTab
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val refreshing by vm.refreshing.collectAsState()
    val ctx = LocalContext.current
    var q by rememberSaveable { mutableStateOf("") }
    /* A search also looks through past nights, so it still finds something between events. */
    val found = (if (q.isBlank()) c.upcoming else c.upcoming + c.past).filter { q.isBlank() || "${it.name} ${it.venue} ${it.city}".contains(q.trim(), ignoreCase = true) }
    val list = rememberLazyListState()
    val feed = { view: String -> vm.feedView.value = view; nav.openTab("feed") }
    PullToRefreshBox(isRefreshing = refreshing, onRefresh = { vm.refresh() }) {
        LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = PaddingValues(bottom = 130.dp)) {
            item {
                val e = c.next
                HeroTop(list, Hero.HOME, (e?.city?.let { "$it? " } ?: "") + "Say less.", e?.let { "${it.name}\n${it.start.dayLabel()} · ${it.venue}" } ?: "New dates are on the way.",
                    right = { CircleButton(Ic.User, "My profile", { nav.openTab("profile") }) }) {
                    HeroButton(Ic.Ticket, if (e != null) "Get tickets" else "See tickets", true, Modifier.weight(1f)) { if (e != null) nav.navigate("event/${e.id}") else nav.openTab("tickets") }
                    HeroButton(Ic.Camera, "See photos", false, Modifier.weight(1f)) { feed("posts") }
                    HeroGo(Ic.Pin, "Map") { nav.openTab("map") }
                }
            }
            item { SectionTitle("Search", Ic.Search, sub = "Look up an event, a venue or a city") }
            item { SearchBar(q, "Search events and venues", { q = it }, Modifier.padding(horizontal = 16.dp)) }
            item { SectionTitle("Find your night", Icons.Outlined.AutoAwesome, sub = "Jump straight to a section") }
            item {
                val shortcuts = listOf(
                    Triple("Tickets", Ic.Ticket) { nav.openTab("tickets") }, Triple("Reels", Ic.Reels) { feed("reels") }, Triple("Music", Ic.Music) { feed("music") },
                    Triple("Merch", Ic.Bag) { nav.openTab("merch") }, Triple("Photos", Ic.Camera) { nav.navigate("official") }, Triple("Map", Ic.Map) { nav.openTab("map") },
                )
                LazyRow(Modifier.padding(bottom = 8.dp), contentPadding = PaddingValues(horizontal = 10.dp)) {
                    itemsIndexed(shortcuts) { i, (label, icon, go) ->
                        Column(Modifier.width(80.dp).clickable(onClickLabel = label, onClick = go), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(Modifier.size(56.dp).clip(CircleShape).background(Rdl.Six[i]), contentAlignment = Alignment.Center) { Icon(icon, null, Modifier.size(22.dp)) }
                            Text(label, style = MaterialTheme.typography.labelMedium, fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
                        }
                    }
                }
            }
            item { SectionTitle("Right now", Icons.Outlined.Bolt, sub = "The latest from us, swipe for more") }
            item {
                val night = c.past.firstOrNull { it.photos.size >= 4 }
                PictureBanners(listOfNotNull(
                    c.next?.let { e -> Pic(c.nightPic(1), Ic.Ticket, "Next night", e.name, "${e.start.dayLabel()} · ${e.venue}", "Get tickets") { nav.navigate("event/${e.id}") } },
                    night?.let { e -> Pic(crowd(e).getOrNull(2) ?: e.cover, Ic.Camera, "Photos are up", e.name, "${e.photoCount} photos from the night", "See photos") { nav.navigate("event/${e.id}") } },
                    Pic(c.nightPic(4), Ic.Music, "Music", "Get in the mood", "R&B and dancehall playlists", "Press play") { feed("music") },
                ))
            }
            item { SectionTitle("What’s on", Ic.Ticket, sub = "Nights you can get tickets for") { nav.openTab("tickets") } }
            item {
                when {
                    q.isBlank() && c.upcoming.isEmpty() -> Note("New dates are on the way. Follow us so you hear first.")
                    found.isEmpty() -> Note("No event matches that. Try a city or a venue.")
                    found.size == 1 -> EventCard(found[0], Modifier.padding(horizontal = 16.dp).fillMaxWidth(), big = true) { nav.navigate("event/${found[0].id}") }
                    else -> Rail { items(found, key = { "u${it.id}" }) { e -> EventCard(e, Modifier.width(228.dp)) { nav.navigate("event/${e.id}") } } }
                }
            }
            if (c.products.isNotEmpty()) {
                item { SectionTitle("Official merch", Ic.Bag, sub = "Jerseys, caps and more, made by us") { nav.openTab("merch") } }
                item { Rail { items(c.products, key = { "m${it.id}" }) { p -> Box { Small(p.photos.firstOrNull(), p.name, p.priceLine) { nav.navigate("product/${p.id}") }; ProductMarks(vm, p, c.isNew(p)) } } } }
            }
            val nights = c.past.filter { it.photos.size >= 4 }
            if (nights.isNotEmpty()) {
                item { SectionTitle("Past nights", Ic.Camera, sub = "Photos from the nights you missed") { nav.navigate("official") } }
                item { Rail { items(nights, key = { "p${it.id}" }) { e -> NightCard(e) { nav.navigate("event/${e.id}") } } } }
            }
            item { SectionTitle("Playlists", Ic.Music, sub = "R&B and dancehall to play at home") { feed("music") } }
            item { Rail { items(PLAYLISTS, key = { it.id }) { p -> Small(p.photo, p.name, p.about) { Links.external(ctx, p.link) } } } }
        }
    }
}

@Composable
internal fun Note(text: String) = Text(text, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(16.dp, 12.dp))

@Composable
private fun Rail(content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit) =
    LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), content = content)

/* A square picture with a name and one line under it. */
@Composable
private fun Small(photo: Int?, name: String, line: String, onClick: () -> Unit) {
    Column(Modifier.width(150.dp).clickable(onClick = onClick)) {
        Photo(photo, Modifier.size(150.dp).clip(RoundedCornerShape(20.dp)))
        Text(name, style = MaterialTheme.typography.labelLarge, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 8.dp))
        Text(line, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

/* Four photos from one night in a white frame. */
@Composable
private fun NightCard(e: Event, onClick: () -> Unit) {
    Column(Modifier.width(150.dp).clickable(onClick = onClick)) {
        Column(Modifier.size(150.dp).clip(RoundedCornerShape(20.dp)).background(Color.White).padding(5.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            crowd(e).take(4).chunked(2).forEach { two ->
                Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(3.dp)) { two.forEach { Photo(it, Modifier.weight(1f).fillMaxHeight().clip(RoundedCornerShape(13.dp))) } }
            }
        }
        Text(e.name, style = MaterialTheme.typography.labelLarge, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 8.dp))
    }
}

/* A night as a tall poster: when at the top, name, place and price at the bottom. */
@Composable
fun EventCard(e: Event, modifier: Modifier = Modifier, big: Boolean = false, onClick: () -> Unit) {
    Box(modifier.aspectRatio(if (big) .82f else .68f).clip(RoundedCornerShape(26.dp)).clickable(onClick = onClick)) {
        Photo(e.flyers.firstOrNull() ?: e.cover, Modifier.fillMaxSize(), small = !big)
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(.3f to Color.Transparent, .7f to Color(0xB8000000), 1f to Color(0xE6000000))))
        Text("${e.start.dayLabel()} · ${e.start.timeLabel()}", style = MaterialTheme.typography.labelMedium, fontSize = 12.sp,
            modifier = Modifier.padding(12.dp).clip(CircleShape).background(Color.White).padding(horizontal = 12.dp, vertical = 6.dp))
        Column(Modifier.align(Alignment.BottomStart).padding(16.dp)) {
            Text(e.name, color = Color.White, style = MaterialTheme.typography.titleLarge, fontSize = if (big) 28.sp else 20.sp, lineHeight = if (big) 31.sp else 23.sp, maxLines = 3, overflow = TextOverflow.Ellipsis)
            Text("${e.venue}, ${e.city}", color = Color.White, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 5.dp))
            Text(e.priceLine, color = Color.White, style = MaterialTheme.typography.labelLarge, fontSize = 14.sp, modifier = Modifier.padding(top = 4.dp))
        }
    }
}
