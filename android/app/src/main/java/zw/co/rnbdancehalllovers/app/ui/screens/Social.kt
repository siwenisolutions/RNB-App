package zw.co.rnbdancehalllovers.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.Send
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.AddPhotoAlternate
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import coil.compose.AsyncImage
import kotlinx.coroutines.launch
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.ApiAuthor
import zw.co.rnbdancehalllovers.app.data.Comment
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.Post
import zw.co.rnbdancehalllovers.app.data.agoLabel
import zw.co.rnbdancehalllovers.app.data.parseTime
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

/* Pieces for people's posts: their photo, the login, comments, options and a new post. */

@Composable
fun PersonPhoto(a: ApiAuthor, size: Dp) {
    val tint = listOf(Rdl.Pink, Rdl.Blue, Rdl.Mint, Rdl.Yellow)[a.id % 4]
    Box(Modifier.size(size).clip(CircleShape).background(tint), contentAlignment = Alignment.Center) {
        Text(a.shown.take(1).uppercase(), style = MaterialTheme.typography.titleMedium)
        if (a.photo.isNotEmpty()) AsyncImage(Media.ORIGIN + a.photo, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
    }
}

@Composable
internal fun Field(value: String, label: String, onChange: (String) -> Unit, modifier: Modifier = Modifier.fillMaxWidth(), secret: Boolean = false, type: KeyboardType = KeyboardType.Text, lines: Int = 1) {
    TextField(value, onChange, modifier, placeholder = { Text(label, color = Rdl.Mute) }, singleLine = lines == 1, minLines = lines, shape = RoundedCornerShape(if (lines == 1) 27.dp else 22.dp),
        visualTransformation = if (secret) PasswordVisualTransformation() else VisualTransformation.None, keyboardOptions = KeyboardOptions(keyboardType = type),
        colors = TextFieldDefaults.colors(focusedContainerColor = Rdl.Soft, unfocusedContainerColor = Rdl.Soft, focusedIndicatorColor = Color.Transparent, unfocusedIndicatorColor = Color.Transparent))
}

@Composable
internal fun BigButton(text: String, color: Color = Rdl.Ink, onClick: () -> Unit) {
    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(27.dp)).background(color).clickable(onClick = onClick).padding(17.dp), contentAlignment = Alignment.Center) {
        Text(text, color = if (color == Rdl.Lime) Rdl.Ink else Color.White, style = MaterialTheme.typography.labelLarge)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun Sheet(title: String, onClose: () -> Unit, content: @Composable () -> Unit) {
    ModalBottomSheet(onDismissRequest = onClose, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = Color.White) {
        Column(Modifier.padding(horizontal = 20.dp).padding(bottom = 20.dp).navigationBarsPadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            content()
        }
    }
}

/* The website's own account: the same email and password. */
@Composable
fun LoginSheet(vm: AppViewModel) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var code by remember { mutableStateOf("") }
    var wantsCode by remember { mutableStateOf(false) }
    var oldEnough by remember { mutableStateOf(false) }
    var new by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var pass by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var wrong by remember { mutableStateOf<String?>(null) }
    fun go(sendCode: Boolean = false) {
        if (busy) return
        if ((new && name.isBlank()) || email.isBlank() || pass.isEmpty()) { wrong = "Please fill in every box."; return }
        if (new && !oldEnough) { wrong = "Please confirm that you are 16 or older."; return }
        busy = true
        scope.launch {
            wrong = vm.social.signIn(if (new) name else null, email, pass, code, sendCode); busy = false
            wantsCode = vm.social.wantsCode; code = ""
            if (wrong == null) { vm.askLogin.value = false; vm.say("You are logged in") }
        }
    }
    @Composable fun link(text: String, act: () -> Unit) = Text(text, color = Rdl.Purple, style = MaterialTheme.typography.labelLarge, modifier = Modifier.clickable(onClick = act).padding(vertical = 14.dp))
    Sheet(if (new) "Create your account" else "Log in", { vm.askLogin.value = false }) {
        wrong?.let { Text(it, color = Rdl.Heart, style = MaterialTheme.typography.bodyMedium) }
        if (new) Field(name, "Your name", { name = it.take(40) })
        Field(email, "Email", { email = it }, type = KeyboardType.Email)
        Field(pass, "Password", { pass = it }, secret = true, type = KeyboardType.Password)
        if (!new && wantsCode) {
            Field(code, "Code from your authenticator app", { code = it.take(12) })
            link("Email me a code instead") { go(sendCode = true) }
        }
        if (new) Row(Modifier.clickable { oldEnough = !oldEnough }, verticalAlignment = Alignment.CenterVertically) {
            Checkbox(oldEnough, { oldEnough = it }, colors = CheckboxDefaults.colors(checkedColor = Rdl.Purple))
            Text("I am 16 or older. If you are under 16, make your account on our website so a parent can agree.", style = MaterialTheme.typography.bodyMedium)
        }
        BigButton(if (busy) "Please wait..." else if (new) "Create account" else "Log in") { go() }
        if (!new) link("Forgot password?") { Links.open(context, "${Media.ORIGIN}/account?forgot=1") }
        link(if (new) "I already have an account" else "Create an account") { new = !new; wrong = null; wantsCode = false }
    }
}

@Composable
fun CommentsSheet(vm: AppViewModel, p: String, mine: Boolean, onClose: () -> Unit) {
    val scope = rememberCoroutineScope()
    val s by vm.social.state.collectAsState()
    val prefs by vm.prefs.collectAsState()
    var list by remember { mutableStateOf<List<Comment>?>(null) }
    var text by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    suspend fun load() { list = vm.social.comments(p) ?: list ?: emptyList() }
    LaunchedEffect(p, s.token) { load() }
    fun act(done: String? = null, what: suspend () -> String?) {
        if (!vm.needsLogin()) scope.launch { val e = what(); if (e != null) vm.say(e) else { load(); if (done != null) vm.say(done) } }
    }
    Sheet("Comments", onClose) {
        val shown = list?.filter { "by${it.author.id}" !in prefs?.hidden.orEmpty() }
        if (shown == null) Text("Loading comments...", color = Rdl.Mute) else if (shown.isEmpty()) Text("No comments yet. Start the conversation.", color = Rdl.Mute, style = MaterialTheme.typography.bodyMedium)
        else LazyColumn(Modifier.heightIn(max = 380.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            items(shown, key = { it.id }) { c ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PersonPhoto(c.author, 36.dp)
                    Column(Modifier.weight(1f)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(c.author.shown, style = MaterialTheme.typography.labelLarge)
                            Text(parseTime(c.at).agoLabel(), style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                        }
                        Text(c.text, style = MaterialTheme.typography.bodyMedium)
                        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                            val small = @Composable { t: String, f: () -> Unit -> Text(t, style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, modifier = Modifier.clickable(onClick = f).padding(vertical = 8.dp)) }
                            small("Reply") { text = "@" + c.author.handle.ifEmpty { c.author.shown.lowercase().replace(' ', '.') } + " " }
                            if (c.mine || mine) small("Delete") { act("Comment deleted") { vm.social.deleteComment(c.id) } }
                            if (!c.mine) small("Report") { act("Thanks for letting us know") { vm.social.reportComment(c.id) } }
                        }
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.clickable { act { vm.social.likeComment(c.id, !c.liked) } }.padding(8.dp)) {
                        Icon(if (c.liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, if (c.liked) "Unlike comment" else "Like comment", tint = if (c.liked) Rdl.Heart else Rdl.Mute, modifier = Modifier.size(18.dp))
                        if (c.likes > 0) Text("${c.likes}", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                    }
                }
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Field(text, if (s.signedIn) "Add a comment" else "Log in to comment", { text = it.take(300) }, Modifier.weight(1f))
            Box(Modifier.size(52.dp).clip(CircleShape).background(Rdl.Lime).clickable {
                if (text.isNotBlank() && !busy && !vm.needsLogin()) {
                    busy = true
                    scope.launch { val e = vm.social.comment(p, text.trim()); busy = false; if (e != null) vm.say(e) else { text = ""; load() } }
                }
            }, contentAlignment = Alignment.Center) { Icon(Icons.AutoMirrored.Outlined.Send, "Post comment", Modifier.size(22.dp)) }
        }
    }
}

private val REASONS = listOf("Spam", "Nudity or sexual content", "Hate speech or symbols", "Violence or dangerous organizations", "Scam or fraud", "False information", "I just do not like it")

@Composable
fun PostOptions(vm: AppViewModel, p: Post, onClose: () -> Unit) {
    val scope = rememberCoroutineScope()
    var step by remember { mutableStateOf("") }
    val a = p.author ?: return
    val row = @Composable { t: String, red: Boolean, f: () -> Unit ->
        Text(t, style = MaterialTheme.typography.bodyLarge, color = if (red) Rdl.Heart else Rdl.Ink, modifier = Modifier.fillMaxWidth().clickable(onClick = f).padding(vertical = 14.dp))
    }
    Sheet(when (step) { "report" -> "Why are you reporting this post?"; "delete" -> "Delete this post?"; else -> if (p.mine) "Your post" else a.shown }, onClose) {
        Column {
            when {
                step == "report" -> REASONS.forEach { r -> row(r, false) {
                    if (vm.needsLogin()) onClose() else scope.launch { val e = vm.social.reportPost(p.id, r); if (e == null) vm.hide(p.id); vm.say(e ?: "Thanks. Our team will look at it."); onClose() }
                } }
                step == "delete" -> { row("Delete", true) { scope.launch { vm.say(vm.social.deletePost(p.id) ?: "Post deleted"); onClose() } }; row("Keep it", false, onClose) }
                p.mine -> row("Delete", true) { step = "delete" }
                else -> { row("Report", true) { step = "report" }; row("Block ${a.shown}", true) { vm.hide("by${a.id}"); vm.say("You will not see ${a.shown} again"); onClose() } }
            }
        }
    }
}

@Composable
fun DeleteAccountSheet(vm: AppViewModel, onClose: () -> Unit) {
    val scope = rememberCoroutineScope()
    var pass by remember { mutableStateOf("") }
    var wrong by remember { mutableStateOf<String?>(null) }
    Sheet("Delete my account", onClose) {
        Text("Your account, posts, comments and likes are removed for good. Tickets you already bought still work.", style = MaterialTheme.typography.bodyMedium)
        wrong?.let { Text(it, color = Rdl.Heart, style = MaterialTheme.typography.bodyMedium) }
        Field(pass, "Your password", { pass = it }, secret = true, type = KeyboardType.Password)
        BigButton("Delete my account", Color(0xFFD70015)) {
            if (pass.isNotEmpty()) scope.launch { wrong = vm.social.deleteAccount(pass); if (wrong == null) { vm.say("Your account is deleted"); onClose() } }
        }
    }
}

@Composable
fun NewPostScreen(vm: AppViewModel, nav: NavController) {
    val scope = rememberCoroutineScope()
    val ctx = LocalContext.current
    var files by rememberSaveable { mutableStateOf<List<Uri>>(emptyList()) }
    var caption by rememberSaveable { mutableStateOf("") }
    var place by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { if (it.isNotEmpty()) files = it }
    val choose = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }
    Column(Modifier.fillMaxSize().background(Color.White).statusBarsPadding().imePadding().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", { nav.popBackStack() })
            Spacer(Modifier.width(8.dp)); Text("New post", style = MaterialTheme.typography.titleLarge)
        }
        if (files.isEmpty()) Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(32.dp)).background(Rdl.Soft).clickable(onClick = choose).padding(vertical = 90.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(Icons.Outlined.AddPhotoAlternate, null, Modifier.size(34.dp))
            Text("Choose photos or videos", style = MaterialTheme.typography.titleMedium)
            Text("Up to 10, from your library", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
        } else {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(files) { u ->
                    Box(Modifier.size(200.dp, 240.dp).clip(RoundedCornerShape(24.dp)).background(Rdl.Ink), contentAlignment = Alignment.Center) {
                        if (ctx.contentResolver.getType(u).orEmpty().startsWith("video/")) Icon(Icons.Outlined.PlayArrow, "Video", tint = Color.White, modifier = Modifier.size(54.dp))
                        else AsyncImage(u, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    }
                }
            }
            Text("Choose again", color = Rdl.Purple, style = MaterialTheme.typography.labelLarge, modifier = Modifier.clickable(onClick = choose).padding(vertical = 8.dp))
        }
        Field(caption, "Write a caption...", { caption = it.take(2200) }, lines = 4)
        Field(place, "Add location", { place = it.take(60) })
        BigButton(if (busy) "Sharing..." else "Share", Rdl.Lime) {
            if (busy || vm.needsLogin()) return@BigButton
            if (files.isEmpty()) { vm.say("Choose a photo or video first."); return@BigButton }
            busy = true
            scope.launch { val e = vm.social.share(files, caption, place); busy = false; vm.say(e ?: "Post shared"); if (e == null) nav.popBackStack() }
        }
    }
}
