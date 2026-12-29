package zw.co.rnbdancehalllovers.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Flag
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import coil.compose.AsyncImage
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.StoryFrame
import zw.co.rnbdancehalllovers.app.data.StoryGroup
import zw.co.rnbdancehalllovers.app.data.agoLabel
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.components.Ic
import zw.co.rnbdancehalllovers.app.ui.components.Logo
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.VideoBanner
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

/* Stories: a photo, a video or a few words that everyone can see for 24 hours. The same ones as in the web app. */

/* The colours behind a story that is only words, in the same order as the web app and the iPhone app. */
private val LOOKS = listOf(
    listOf(Color(0xFFC11FD6), Color(0xFFFF5C7E)), listOf(Color(0xFF4FA8FF), Color(0xFF5FE3C0)),
    listOf(Color(0xFF0A0A0F), Color(0xFF3A2A55)), listOf(Color(0xFFFFE95F), Color(0xFFFF5C7E)),
)
private fun look(i: Int) = Brush.verticalGradient(LOOKS[i.coerceAtLeast(0) % LOOKS.size])
private const val SECONDS = 5
private val BIG @Composable get() = MaterialTheme.typography.displaySmall.copy(fontSize = 30.sp, lineHeight = 34.sp)

/* The row of circles above the feed. Yours is always first. */
@Composable
fun StoryRow(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val social by vm.social.state.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val groups = remember(c, social.stories, prefs?.hidden) { social.storyGroups(c, prefs?.hidden.orEmpty()) }
    fun open(id: String) = nav.navigate("story/$id")
    val mine = groups.firstOrNull { it.mine }
    fun add() { if (!vm.needsLogin()) nav.navigate("newstory") }
    LazyRow(contentPadding = PaddingValues(16.dp, 4.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        item(key = "you") {
            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(72.dp)) {
                Box {
                    Ring("Your story", mine?.frames.orEmpty(), seen = mine?.frames?.lastOrNull()?.key in prefs?.stories.orEmpty()) { if (mine != null) open(mine.id) else add() }
                    Box(Modifier.align(Alignment.BottomEnd).size(26.dp).clip(CircleShape).background(Rdl.Lime).border(2.dp, Color.White, CircleShape).clickable { add() }, contentAlignment = Alignment.Center) {
                        Icon(Ic.Plus, "Add to your story", modifier = Modifier.size(16.dp))
                    }
                }
                Text("Your story", style = MaterialTheme.typography.labelMedium, maxLines = 1, modifier = Modifier.padding(top = 6.dp))
            }
        }
        itemsIndexed(groups.filter { !it.mine }, key = { _, g -> g.id }) { _, g ->
            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(72.dp)) {
                Ring(g.name, g.frames, seen = g.frames.last().key in prefs?.stories.orEmpty()) { open(g.id) }
                Text(g.name, style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 6.dp))
            }
        }
    }
}

/* One person's stories, full screen; it goes on to the next person by itself. */
@Composable
fun StoryScreen(vm: AppViewModel, nav: NavController, start: String) {
    val c by vm.content.collectAsState()
    val social by vm.social.state.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val groups = remember(c, social.stories, prefs?.hidden) { social.storyGroups(c, prefs?.hidden.orEmpty()) }
    var id by rememberSaveable { mutableStateOf(start) }
    val at = groups.indexOfFirst { it.id == id }
    val close = { nav.popBackStack("feed", false); Unit }
    if (at < 0) { LaunchedEffect(Unit) { close() }; return }
    StoryViewer(vm, nav, groups[at], onNext = { groups.getOrNull(at + 1)?.let { id = it.id } ?: close() }, onBack = { groups.getOrNull(at - 1)?.let { id = it.id } }, onClose = close)
}

@Composable
private fun Ring(name: String, frames: List<StoryFrame>, seen: Boolean, onClick: () -> Unit) {
    val f = frames.lastOrNull()
    val edge = if (f == null || seen) SolidColor(Rdl.Blank) else Brush.sweepGradient(listOf(1, 3, 0, 4, 2, 5, 1).map { Rdl.Six[it] })
    Box(Modifier.size(68.dp).border(3.dp, edge, CircleShape).padding(6.dp).clip(CircleShape).background(if (f == null) SolidColor(Color.White) else look(f.look ?: 0)).semantics { contentDescription = "$name, story" }.clickable(onClick = onClick), contentAlignment = Alignment.Center) {
        if (f?.photo != null) Photo(f.photo, Modifier.fillMaxSize()) else if (f?.video != null) Icon(Icons.Outlined.PlayArrow, null, tint = Color.White) else if (f == null) Logo(56.dp)
    }
}

@Composable
private fun StoryViewer(vm: AppViewModel, nav: NavController, group: StoryGroup, onNext: () -> Unit, onBack: () -> Unit, onClose: () -> Unit) {
    val scope = rememberCoroutineScope()
    val social by vm.social.state.collectAsState()
    val c by vm.content.collectAsState()
    val frames = group.frames
    var i by remember(group.id) { mutableIntStateOf(0) }
    var sheet by remember { mutableStateOf("") }
    val f = frames.getOrNull(i) ?: frames.lastOrNull() ?: return onClose()
    var bar by remember(group.id, i) { mutableFloatStateOf(0f) }
    fun step(on: Int) { if (i + on in frames.indices) i += on else if (on > 0) onNext() else onBack() }
    LaunchedEffect(f.key) { vm.sawStory(f.key) }
    LaunchedEffect(group.id, i, sheet) {
        if (sheet.isNotEmpty()) return@LaunchedEffect // the bar waits while something is open
        // counted by hand: phones with animations switched off would skip straight through
        while (bar < 1f) { delay(50); bar += .05f / SECONDS }
        step(1)
    }
    Box(Modifier.fillMaxSize().background(if (f.photo == null && f.video == null) look(f.look ?: 0) else Brush.verticalGradient(listOf(Color.Black, Color.Black)))) {
        if (f.video != null) androidx.compose.runtime.key(f.key) { VideoBanner("${Media.ORIGIN}/media/${f.video}", Modifier.fillMaxSize(), sound = true) }
        else if (f.photo != null) Photo(f.photo, Modifier.fillMaxSize(), small = false)
        else Text(f.text, color = Color.White, style = BIG, textAlign = TextAlign.Center, modifier = Modifier.align(Alignment.Center).padding(32.dp))
        Box(Modifier.fillMaxSize().pointerInput(group.id, i) { detectTapGestures { at -> step(if (at.x < size.width / 3) -1 else 1) } })
        // keeps the white words readable on a bright photo
        if (f.photo != null || f.video != null) Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0f to Color(0xA6000000), .2f to Color.Transparent, .65f to Color.Transparent, 1f to Color(0xD9000000))))
        Column(Modifier.statusBarsPadding().padding(12.dp, 10.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                frames.forEachIndexed { n, _ ->
                    Box(Modifier.weight(1f).height(3.dp).clip(CircleShape).background(Color.White.copy(alpha = .35f))) {
                        Box(Modifier.fillMaxHeight().fillMaxWidth(if (n < i) 1f else if (n == i) bar.coerceAtMost(1f) else 0f).background(Color.White))
                    }
                }
            }
            Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(group.name, color = Color.White, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f, fill = false))
                Text("  " + f.time.agoLabel(), color = Color.White.copy(alpha = .8f), style = MaterialTheme.typography.labelMedium, maxLines = 1)
                Spacer(Modifier.weight(1f))
                if (f.mine) WhiteIcon(Icons.Outlined.DeleteOutline, "Delete this story") { sheet = "delete" }
                else if (f.byMember) WhiteIcon(Icons.Outlined.Flag, "Report this story") { sheet = "report" }
                WhiteIcon(Icons.Outlined.Close, "Close story", onClick = onClose)
            }
        }
        Column(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(16.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if ((f.photo != null || f.video != null) && f.text.isNotEmpty()) Text(f.text, color = Color.White, style = MaterialTheme.typography.titleLarge, maxLines = 3, overflow = TextOverflow.Ellipsis)
            Row(verticalAlignment = Alignment.CenterVertically) {
                c.upcoming.firstOrNull { it.id == f.eventId }?.let { e ->
                    Row(Modifier.clip(CircleShape).background(Rdl.Lime).clickable { onClose(); nav.navigate("event/${e.id}") }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.ConfirmationNumber, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Get tickets", style = MaterialTheme.typography.labelLarge)
                    }
                }
                Spacer(Modifier.weight(1f))
                val liked = f.key in social.liked
                WhiteIcon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, if (liked) "Unlike" else "Like", if (liked) Rdl.Heart else Color.White) { vm.like(f.key) }
                WhiteIcon(Icons.Outlined.ChatBubbleOutline, "Comments") { sheet = "comments" }
                (social.comments[f.key] ?: 0).takeIf { it > 0 }?.let { Text("$it", color = Color.White, style = MaterialTheme.typography.labelLarge) }
            }
        }
        when (sheet) {
            "comments" -> CommentsSheet(vm, f.key, f.mine) { sheet = "" }
            "delete" -> Sheet("Delete this story?", { sheet = "" }) {
                BigButton("Delete", Color(0xFFD70015)) { scope.launch { vm.say(vm.social.deletePost(f.key) ?: "Story deleted"); onClose() } }
            }
            "report" -> Sheet("Report this story?", { sheet = "" }) {
                Text("Our team will look at it.", style = MaterialTheme.typography.bodyMedium)
                BigButton("Report", Color(0xFFD70015)) {
                    if (vm.needsLogin()) sheet = "" else scope.launch { val e = vm.social.reportPost(f.key, "Other"); if (e == null) vm.hide(f.key); vm.say(e ?: "Thanks. Our team will look at it."); onClose() }
                }
            }
        }
    }
}

@Composable
private fun WhiteIcon(icon: ImageVector, label: String, tint: Color = Color.White, onClick: () -> Unit) =
    Icon(icon, label, tint = tint, modifier = Modifier.clip(CircleShape).clickable(onClick = onClick).padding(11.dp).size(26.dp))

@Composable
fun NewStoryScreen(vm: AppViewModel, nav: NavController) {
    val scope = rememberCoroutineScope()
    val ctx = LocalContext.current
    var file by rememberSaveable { mutableStateOf<Uri?>(null) }
    var text by rememberSaveable { mutableStateOf("") }
    var colour by rememberSaveable { mutableIntStateOf(0) }
    var busy by remember { mutableStateOf(false) }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { if (it != null) file = it }
    val choose = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }
    Column(Modifier.fillMaxSize().background(Color.White).statusBarsPadding().imePadding().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Ic.Back, "Back", { nav.popBackStack() })
            Spacer(Modifier.width(8.dp)); Text("New story", style = MaterialTheme.typography.titleLarge)
        }
        Box(Modifier.fillMaxWidth().height(380.dp).clip(RoundedCornerShape(32.dp)).background(look(colour)), contentAlignment = Alignment.Center) {
            val u = file
            if (u != null) {
                if (ctx.contentResolver.getType(u).orEmpty().startsWith("video/")) Icon(Icons.Outlined.PlayArrow, "Video", tint = Color.White, modifier = Modifier.size(64.dp))
                else AsyncImage(u, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            }
            Text(text.ifEmpty { if (u == null) "Your words show here" else "" }, color = Color.White, style = BIG, textAlign = TextAlign.Center, maxLines = 6, overflow = TextOverflow.Ellipsis,
                modifier = Modifier.align(if (u == null) Alignment.Center else Alignment.BottomStart).padding(24.dp))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
            LinkText(if (file == null) "Add a photo or video" else "Choose again") { choose() }
            if (file != null) LinkText("Only words") { file = null }
        }
        if (file == null) Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            LOOKS.indices.forEach { n -> Box(Modifier.size(44.dp).clip(CircleShape).background(look(n)).border(if (n == colour) 3.dp else 0.dp, if (n == colour) Rdl.Ink else Color.Transparent, CircleShape).clickable(onClickLabel = "Colour ${n + 1}") { colour = n }) }
        }
        Field(text, "Type something", { text = it.take(120) }, lines = 2)
        Text("Everyone can see it for 24 hours.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
        BigButton(if (busy) "Sharing..." else "Share to your story", Rdl.Lime) {
            if (busy || vm.needsLogin()) return@BigButton
            if (file == null && text.isBlank()) { vm.say("Add a photo, or type something first."); return@BigButton }
            busy = true
            scope.launch { val e = vm.social.share(listOfNotNull(file), text, "", kind = "story", look = if (file == null) colour else null); busy = false; vm.say(e ?: "Added to your story"); if (e == null) nav.popBackStack() }
        }
    }
}

@Composable
internal fun LinkText(text: String, onClick: () -> Unit) = Text(text, textDecoration = TextDecoration.Underline, style = MaterialTheme.typography.labelLarge, modifier = Modifier.clickable(onClick = onClick).padding(vertical = 14.dp))
