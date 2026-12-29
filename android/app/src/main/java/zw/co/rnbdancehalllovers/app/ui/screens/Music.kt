package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.filled.SkipPrevious
import androidx.compose.material.icons.outlined.Album
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.SwapVert
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.navigation.NavController
import coil.compose.AsyncImage
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.roundToInt
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Music
import zw.co.rnbdancehalllovers.app.data.SHELVES
import zw.co.rnbdancehalllovers.app.data.Shelf
import zw.co.rnbdancehalllovers.app.data.Song
import zw.co.rnbdancehalllovers.app.data.SongList
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

/* The music page: featured playlists, a fan of covers to flick through, round cards for the big playlists,
   numbered picks, artists, a wall of albums, then a row for each other playlist. Music.kt in data finds and plays the songs. */
@Composable
internal fun MusicPage(vm: AppViewModel, nav: NavController) {
    val m = vm.music
    val ctx = LocalContext.current
    val list = rememberLazyListState()
    LaunchedEffect(m.kind) { m.start() }
    DisposableEffect(Unit) { onDispose { m.pause() } }
    val shelves = m.shelves
    val fresh = shelves.first()
    val hot = shelves.drop(1).take(5)
    Box(Modifier.fillMaxSize()) {
        LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = PaddingValues(bottom = if (m.song != null) 200.dp else 130.dp)) {
            item { FeedTop(vm, nav, list, "music") }
            item {
                Row(Modifier.padding(16.dp, 14.dp, 16.dp, 0.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("all" to "All", "rnb" to "R&B", "dancehall" to "Dancehall").forEach { (k, l) -> Tag(l, m.kind == k) { m.kind = k; m.fan = 0 } }
                }
            }
            item { SectionTitle("Made for our nights", Icons.Outlined.AutoAwesome, Rdl.Sky, sub = "Playlists that play in full on Spotify") }
            item { Side(16.dp) { items(PLAYLISTS.filter { m.kind == "all" || (m.kind == "dancehall") == it.dancehall }, key = { it.id }) { p -> Featured(p) { Links.external(ctx, p.link) } } } }
            if (m.failed[fresh.key] == true) item {
                Column(Modifier.padding(16.dp, 26.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).padding(18.dp)) {
                    Text("Songs could not load", style = MaterialTheme.typography.titleMedium)
                    Text("Check your connection and try again.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(top = 4.dp, bottom = 14.dp))
                    LimeButton("Try again", Ic.Music, { m.retry() })
                }
            }
            item { SectionTitle(fresh.name, Ic.Music, Rdl.Green, sub = fresh.line + ", swipe the covers") { m.open = fresh.list(m) } }
            item { Fan(m) }
            item { SectionTitle("Hot today", Icons.Outlined.Bolt, Rdl.Hot, sub = "Big playlists, kept fresh by music editors") }
            item { Side { itemsIndexed(hot, key = { _, s -> s.key }) { i, s -> Round(m, s, Rdl.Six[(i + 1) % 6]) } } }
            val picks = m.picks.filter { m.kind == "all" || (m.kind == "dancehall") == it.second }.map { it.first }
            if (picks.isNotEmpty()) {
                item { SectionTitle("Our picks", Icons.Outlined.FavoriteBorder, Rdl.Hot, sub = "The songs we never leave out") }
                item { Side { itemsIndexed(picks, key = { _, s -> s.id }) { i, s -> Pick(m, s, i + 1, picks) } } }
            }
            val artists = m.artists
            if (artists.isNotEmpty()) {
                item { SectionTitle("Popular artists", Ic.User, Rdl.Sky, sub = "Tap a face for all their songs") }
                item { Side { items(artists.take(24), key = { it.artistId }) { a ->
                    Column(Modifier.width(120.dp).clickable(onClickLabel = "Songs by ${a.artist}") { m.open = SongList("artist/${a.artistId}/top", a.artist, "Artist", a.face); m.load("artist/${a.artistId}/top") }, horizontalAlignment = Alignment.CenterHorizontally) {
                        Art(a.face, Modifier.size(120.dp).clip(CircleShape)); Name(a.artist, 14)
                    }
                } } }
            }
            val albums = m.albums
            if (albums.size > 5) {
                item { SectionTitle("Albums", Icons.Outlined.Album, Rdl.Violet, sub = "Tap a cover to hear what is on it") { nav.navigate("albums") } }
                items(albums.take(9).chunked(3)) { three ->
                    Row(Modifier.padding(16.dp, 0.dp, 16.dp, 5.dp), horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        three.forEach { a -> Art(a.art, Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(6.dp)).clickable(onClickLabel = "${a.album} by ${a.artist}") { m.openAlbum(a) }) }
                    }
                }
            }
            items(shelves.drop(6), key = { it.key }) { s ->
                LaunchedEffect(s.key) { m.load(s.key) }
                val songs = m.lists[s.key]
                if (m.failed[s.key] != true) Column {
                    SectionTitle(s.name, Ic.Music, Rdl.Green, sub = s.line) { m.open = s.list(m) }
                    if (songs == null) Box(Modifier.height(196.dp))
                    else Side { items(songs.take(14), key = { it.id }) { t ->
                        Column(Modifier.width(150.dp).clickable(onClickLabel = "Play ${t.title}") { m.play(t, songs) }) {
                            Box { Art(t.art, Modifier.size(150.dp).clip(RoundedCornerShape(20.dp))); if (m.song?.id == t.id) PlayDot(m, Modifier.align(Alignment.BottomEnd).padding(8.dp), 38.dp) }
                            Name(t.title, 14); Text(t.artist, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    } }
                }
            }
            item { Text("Songs are 30-second previews from Deezer. Full songs play in Spotify.", style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, modifier = Modifier.padding(16.dp, 24.dp)) }
        }
        NowPlaying(m, Modifier.align(Alignment.BottomCenter).padding(bottom = 88.dp))
    }
    SongSheet(m)
}

private fun Shelf.list(m: Music) = SongList(key, name, line, m.lists[key]?.firstOrNull()?.bigArt.orEmpty()).also { m.load(key) }
private fun Music.openAlbum(a: Song) { val k = "album/${a.albumId}/tracks"; open = SongList(k, a.album, a.artist, a.bigArt); load(k, a) }

@Composable
private fun Side(gap: Dp = 12.dp, content: LazyListScope.() -> Unit) = LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(gap), content = content)

@Composable
private fun Art(url: String, modifier: Modifier) = Box(modifier.background(Rdl.Blank)) { if (url.isNotEmpty()) AsyncImage(url, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }

@Composable
private fun Name(text: String, size: Int, align: TextAlign = TextAlign.Start) = Text(text, style = MaterialTheme.typography.labelLarge, fontSize = size.sp, textAlign = align, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 8.dp))

@Composable
private fun PlayDot(m: Music, modifier: Modifier = Modifier, size: Dp = 46.dp, on: Boolean = m.playing) =
    Box(modifier.size(size).clip(CircleShape).background(Rdl.Lime), contentAlignment = Alignment.Center) { Icon(if (on) Icons.Filled.Pause else Icons.Filled.PlayArrow, null, Modifier.size(size / 2)) }

/* A tag in a row of tags. The chosen one is yellow with a black edge. */
@Composable
private fun Tag(text: String, on: Boolean, onClick: () -> Unit) {
    Box(Modifier.height(44.dp).clip(CircleShape).background(if (on) Rdl.Yellow else Color.White).border(1.dp, if (on) Color.Black else Rdl.Line, CircleShape).clickable(onClick = onClick).padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
        Text(text, style = MaterialTheme.typography.labelLarge, fontSize = 14.sp)
    }
}

/* A playlist of ours: its words above a wide photo of our nights. */
@Composable
private fun Featured(p: Playlist, onClick: () -> Unit) {
    Column(Modifier.width(292.dp).clickable(onClickLabel = "Open ${p.name} on Spotify", onClick = onClick)) {
        Text("OUR PLAYLIST", style = MaterialTheme.typography.labelMedium, fontSize = 12.sp, color = Rdl.Mute)
        Text(p.name, style = MaterialTheme.typography.titleLarge, fontSize = 20.sp)
        Text(if (p.dancehall) "Dancehall" else "R&B", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
        Box(Modifier.padding(top = 10.dp).fillMaxWidth().height(160.dp).clip(RoundedCornerShape(26.dp))) {
            Photo(p.photo, Modifier.fillMaxSize(), small = false)
            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(.4f to Color(0x1A0A0A0F), 1f to Color(0xBF0A0A0F))))
            Text(p.about, color = Color.White, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.align(Alignment.BottomStart).padding(start = 16.dp, end = 84.dp, bottom = 16.dp))
            Box(Modifier.align(Alignment.BottomEnd).padding(14.dp).size(46.dp).clip(CircleShape).background(Rdl.Lime), contentAlignment = Alignment.Center) { Icon(Icons.Filled.PlayArrow, null) }
        }
    }
}

/* Covers spread like cards in a hand. Tap or swipe to bring one to the front; the front one plays. */
@Composable
private fun Fan(m: Music) {
    val songs = m.fanSongs
    val n = songs.size
    val ctx = LocalContext.current
    fun to(i: Int) { val l = m.fanSongs; if (l.isEmpty()) return; val at = Math.floorMod(i, l.size); val was = m.playing && l.any { it.id == m.song?.id }; m.fan = at; if (was) m.play(l[at], l) }
    val at = if (n == 0) 0 else m.fan % n
    val front = songs.getOrNull(at)
    val on = front != null && m.playing && m.song?.id == front.id
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth().height(262.dp).clipToBounds().pointerInput(Unit) {
            var x = 0f
            detectHorizontalDragGestures(onDragStart = { x = 0f }, onDragEnd = { if (abs(x) > 30.dp.toPx()) to(m.fan - (if (x > 0) 1 else -1) * max(1, (abs(x) / 90.dp.toPx()).roundToInt())) }) { _, by -> x += by }
        }, contentAlignment = Alignment.TopCenter) {
            if (n == 0) Box(Modifier.padding(top = 14.dp).size(204.dp).clip(RoundedCornerShape(30.dp)).background(Rdl.Blank))
            songs.forEachIndexed { i, s ->
                val o = if (n > 6) Math.floorMod(i - at + n / 2, n) - n / 2 else i - at
                if (abs(o) <= 3) key(s.id) {
                    val v by animateFloatAsState(o.toFloat(), label = "cover")
                    Art(s.bigArt, Modifier.padding(top = 14.dp).zIndex(10f - abs(o)).graphicsLayer {
                        translationX = v * 46.dp.toPx(); translationY = abs(v) * 13.dp.toPx(); rotationZ = v * 5; val z = 1 - abs(v) * .115f; scaleX = z; scaleY = z
                    }.size(204.dp).clip(RoundedCornerShape(30.dp)).border(2.5.dp, Rdl.Page, RoundedCornerShape(30.dp)).clickable(onClickLabel = "${s.title} by ${s.artist}") { if (o == 0) m.play(s, m.fanSongs) else to(i) })
                }
            }
        }
        Text(front?.artist ?: "Loading songs", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, maxLines = 1)
        Text(front?.title.orEmpty(), style = MaterialTheme.typography.titleLarge, fontSize = 21.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(24.dp, 3.dp))
        Text(front?.let { "${it.album} · ${at + 1} of $n" }.orEmpty(), style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = 24.dp))
        Row(Modifier.padding(top = 14.dp).clip(CircleShape).background(Color.White).padding(5.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Control(Icons.Filled.SkipPrevious, "Previous song") { to(m.fan - 1) }
            Control(if (on) Icons.Filled.Pause else Icons.Filled.PlayArrow, if (on) "Pause" else "Play", Rdl.Lime) { front?.let { m.play(it, m.fanSongs) } }
            Control(Icons.Filled.SkipNext, "Next song") { to(m.fan + 1) }
        }
        if (front != null) Row(Modifier.height(48.dp).clickable { Links.external(ctx, front.spotify) }.padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.AutoMirrored.Outlined.OpenInNew, null, Modifier.size(15.dp)); Spacer(Modifier.width(7.dp)); Text("Full song on Spotify", style = MaterialTheme.typography.labelLarge, fontSize = 13.5.sp)
        }
    }
}

@Composable
private fun Control(icon: ImageVector, label: String, color: Color = Color.Transparent, onClick: () -> Unit) =
    Box(Modifier.size(48.dp).clip(CircleShape).background(color).clickable(onClickLabel = label, onClick = onClick), contentAlignment = Alignment.Center) { Icon(icon, label, Modifier.size(26.dp)) }

/* A big playlist as a round cover with the faces of the people on it. */
@Composable
private fun Round(m: Music, s: Shelf, ring: Color) {
    val songs = m.lists[s.key].orEmpty()
    val faces = songs.filter { it.face.isNotEmpty() }.distinctBy { it.artistId }.drop(1).take(3)
    LaunchedEffect(s.key) { m.load(s.key) }
    if (m.failed[s.key] == true) return
    Column(Modifier.width(196.dp).clip(RoundedCornerShape(30.dp)).background(Color.White).clickable(onClickLabel = "Open ${s.name}") { m.open = s.list(m) }.padding(12.dp, 18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(172.dp, 136.dp)) {
            Art(songs.firstOrNull()?.art.orEmpty(), Modifier.align(Alignment.TopCenter).size(124.dp).clip(CircleShape).border(7.dp, ring, CircleShape))
            faces.forEachIndexed { i, f ->
                val (x, y, z) = listOf(Triple(114, 0, 46), Triple(136, 48, 34), Triple(8, 20, 40))[i]
                Art(f.face, Modifier.offset(x.dp, y.dp).size(z.dp).clip(CircleShape).border(2.5.dp, Color.White, CircleShape))
            }
            Row(Modifier.align(Alignment.BottomCenter).height(28.dp).clip(CircleShape).background(Rdl.Lime).padding(horizontal = 11.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.PlayArrow, null, Modifier.size(15.dp)); Spacer(Modifier.width(3.dp)); Text("Play", style = MaterialTheme.typography.labelLarge, fontSize = 12.5.sp)
            }
        }
        Text(if (s.dancehall) "Dancehall playlist" else "R&B playlist", style = MaterialTheme.typography.bodyMedium, fontSize = 12.sp, color = Rdl.Mute, modifier = Modifier.padding(top = 10.dp))
        Text(s.name, style = MaterialTheme.typography.titleLarge, fontSize = 18.sp, maxLines = 1)
        Text(s.line, style = MaterialTheme.typography.bodyMedium, fontSize = 12.5.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun Pick(m: Music, s: Song, number: Int, all: List<Song>) {
    Box(Modifier.size(168.dp, 210.dp).clip(RoundedCornerShape(26.dp)).clickable(onClickLabel = "Play ${s.title} by ${s.artist}") { m.play(s, all) }) {
        Art(s.bigArt, Modifier.fillMaxSize())
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0f to Color(0x800A0A0F), .38f to Color.Transparent, 1f to Color(0xD90A0A0F))))
        Text("$number", color = Color.White, style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(15.dp, 8.dp))
        PlayDot(m, Modifier.align(Alignment.TopEnd).padding(12.dp), on = m.playing && m.song?.id == s.id)
        Column(Modifier.align(Alignment.BottomStart).padding(15.dp, 14.dp)) {
            Text(s.title, color = Color.White, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(s.artist, color = Color.White, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}

/* What is playing, just above the bottom bar. */
@Composable
private fun NowPlaying(m: Music, modifier: Modifier) {
    val s = m.song ?: return
    Row(modifier.navigationBarsPadding().padding(horizontal = 14.dp).fillMaxWidth().height(62.dp).clip(RoundedCornerShape(20.dp)).background(Rdl.Yellow).padding(9.dp, 0.dp, 4.dp, 0.dp), verticalAlignment = Alignment.CenterVertically) {
        Art(s.art, Modifier.size(44.dp).clip(RoundedCornerShape(12.dp))); Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text(s.title, style = MaterialTheme.typography.labelLarge, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(if (m.loading) "Loading" else s.artist, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Control(if (m.playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, if (m.playing) "Pause" else "Play") { m.play(s, listOf(s)) }
        Control(Icons.Filled.SkipNext, "Next song") { m.step(1) }
        Control(Icons.Outlined.Close, "Stop the music") { m.stop() }
    }
}

/* Every song in a playlist or an album, or by an artist. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SongSheet(m: Music) {
    val o = m.open ?: return
    val songs = m.lists[o.key]
    ModalBottomSheet({ m.open = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = Color.White) {
        LazyColumn(Modifier.fillMaxHeight(.88f), contentPadding = PaddingValues(16.dp, 0.dp, 16.dp, 30.dp)) {
            item {
                Row(Modifier.padding(bottom = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Art(o.art.ifEmpty { songs?.firstOrNull()?.bigArt.orEmpty() }, Modifier.size(104.dp).clip(RoundedCornerShape(20.dp))); Spacer(Modifier.width(14.dp))
                    Column {
                        Text(o.title, style = MaterialTheme.typography.titleLarge, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        Text(o.line, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                        if (songs != null) Text("${songs.size} songs", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                    }
                }
                if (songs != null) LimeButton("Play", Icons.Filled.PlayArrow, { m.play(songs.first(), songs) }, Modifier.fillMaxWidth().padding(bottom = 8.dp))
                else Note(if (m.failed[o.key] == true) "These songs could not load. Check your connection." else "Loading songs")
            }
            items(songs.orEmpty(), key = { it.id }) { s ->
                val on = m.song?.id == s.id
                Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).clickable(onClickLabel = "Play ${s.title}") { m.play(s, songs.orEmpty()) }, verticalAlignment = Alignment.CenterVertically) {
                    Art(s.art, Modifier.size(50.dp).clip(RoundedCornerShape(10.dp))); Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(s.title, style = MaterialTheme.typography.titleMedium, fontWeight = if (on) FontWeight.ExtraBold else FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(s.artist, style = MaterialTheme.typography.bodyMedium, fontSize = 13.5.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Icon(if (on && m.playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, null, Modifier.size(24.dp))
                }
            }
        }
    }
}

/* The wall of albums and playlists: search, A to Z, and two sizes of cover. */
@Composable
fun AlbumsScreen(vm: AppViewModel, nav: NavController) {
    val m = vm.music
    var lists by rememberSaveable { mutableStateOf(false) }
    var sorted by rememberSaveable { mutableStateOf(false) }
    var big by rememberSaveable { mutableStateOf(false) }
    var q by rememberSaveable { mutableStateOf("") }
    LaunchedEffect(Unit) { SHELVES.forEach { m.load(it.key) } }
    DisposableEffect(Unit) { onDispose { m.pause() } }
    fun has(vararg words: String) = q.isBlank() || words.any { it.contains(q.trim(), ignoreCase = true) }
    /* a cover, its name, the line under it, and what a tap does */
    class Cell(val id: String, val art: String, val name: String, val line: String, val go: () -> Unit)
    val cells = (if (lists) m.shelves.filter { has(it.name, it.line) }.map { s -> Cell(s.key, m.lists[s.key]?.firstOrNull()?.art.orEmpty(), s.name, s.line) { m.open = s.list(m) } }
        else m.albums.filter { has(it.album, it.artist) }.map { a -> Cell("a${a.albumId}", a.art, a.album, a.artist) { m.openAlbum(a) } }).let { l -> if (sorted) l.sortedBy { it.name.lowercase() } else l }
    val across = if (big) 2 else 3
    Box(Modifier.fillMaxSize().background(Rdl.Page)) {
        LazyVerticalGrid(GridCells.Fixed(across), Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp, 0.dp, 16.dp, 110.dp), horizontalArrangement = Arrangement.spacedBy(if (big) 12.dp else 5.dp), verticalArrangement = Arrangement.spacedBy(if (big) 14.dp else 5.dp)) {
            item(span = { GridItemSpan(across) }) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Row(Modifier.statusBarsPadding().padding(vertical = 12.dp).fillMaxWidth()) { CircleButton(Ic.Back, "Back", { nav.popBackStack() }) }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Toggle(Icons.Outlined.SwapVert, if (sorted) "Stop sorting A to Z" else "Sort A to Z", sorted) { sorted = !sorted }
                        Row(Modifier.clip(CircleShape).background(Rdl.Line).padding(4.dp)) {
                            listOf(false to "Albums", true to "Playlists").forEach { (k, l) ->
                                Box(Modifier.height(44.dp).clip(CircleShape).background(if (lists == k) Color.White else Color.Transparent).clickable { lists = k }.padding(horizontal = 20.dp), contentAlignment = Alignment.Center) { Text(l, style = MaterialTheme.typography.labelLarge) }
                            }
                        }
                        Toggle(Ic.Grid, if (big) "Smaller covers" else "Bigger covers with names", big) { big = !big }
                    }
                    SearchBar(q, "Search", { q = it }, Modifier.padding(top = 14.dp).widthIn(max = 280.dp))
                    Text("${cells.size} ${if (lists) "playlists" else "albums"}${if (sorted) ", A to Z" else ""}", style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, modifier = Modifier.padding(vertical = 10.dp))
                }
            }
            items(cells.size, key = { cells[it].id }) { i ->
                val c = cells[i]
                Column(Modifier.clickable(onClickLabel = c.name, onClick = c.go)) {
                    Art(c.art, Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(if (big) 18.dp else 6.dp)))
                    if (big || lists) Name(c.name, if (big) 15 else 13)
                    if (big) Text(c.line, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
        }
        NowPlaying(m, Modifier.align(Alignment.BottomCenter).padding(bottom = 12.dp))
    }
    SongSheet(m)
}

@Composable
private fun Toggle(icon: ImageVector, label: String, on: Boolean, onClick: () -> Unit) =
    Box(Modifier.size(48.dp).clip(CircleShape).background(if (on) Rdl.Yellow else Color.White).clickable(onClickLabel = label, onClick = onClick), contentAlignment = Alignment.Center) { Icon(icon, label, Modifier.size(20.dp)) }
