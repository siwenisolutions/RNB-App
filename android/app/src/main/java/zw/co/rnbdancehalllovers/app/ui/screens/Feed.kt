package zw.co.rnbdancehalllovers.app.ui.screens

import android.annotation.SuppressLint
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import zw.co.rnbdancehalllovers.app.data.shown
import zw.co.rnbdancehalllovers.app.data.Media
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Send
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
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
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.navigation.NavController
import coil.compose.AsyncImage
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Post
import zw.co.rnbdancehalllovers.app.data.agoLabel
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.openTab
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

/* Used only until the client has added five links of their own in the CRM. YouTube Shorts from R&B and dancehall nights. Each one is checked to allow playing inside other apps. */
private val REELS = listOf(
    "AW4gc954eG4" to "Jamaica party vibes, the whole yard moving",
    "Q7b7St3owO0" to "SWV had the whole room singing Weak",
    "fhqnelGtb2k" to "Sunset dancehall party",
    "meAYmjpC4qw" to "Slim of 112 and a crowd that knows every word",
    "4F5q3f3HIhI" to "Spice live, dancehall royalty",
    "yJvlokYxFXQ" to "View from an R&B night out",
    "-MpTSrN6F-0" to "He took over the dance floor",
    "0m7gj1H4-v4" to "Take a Bow, everybody singing",
    "Spy0a0A7D4U" to "Alkaline lights up the place",
)

/* The page that plays one reel. TikTok's and Instagram's own buttons sit outside the frame. */
internal fun reelPage(key: String): String {
    val id = key.drop(3)
    val frame = { src: String, css: String -> "<iframe id='f' style='position:fixed;left:0;width:100%;border:0;$css' src='$src' allow='autoplay; encrypted-media; picture-in-picture' allowfullscreen></iframe>" }
    val body = when (key.take(2)) {
        "tt" -> frame("https://www.tiktok.com/player/v1/$id?autoplay=1&loop=1&controls=0&description=0&music_info=0&rel=0", "top:-190px;height:calc(100% + 380px)") +
            "<script>addEventListener('message',function(e){if(e.origin!=='https://www.tiktok.com'||!e.data||e.data.type!=='onPlayerReady')return;['unMute','play'].forEach(function(t){document.getElementById('f').contentWindow.postMessage({type:t,'x-tiktok-player':true},'https://www.tiktok.com')})})</script>"
        "ig" -> "<div style='position:fixed;left:0;right:0;top:44%;transform:translateY(-50%);aspect-ratio:4/5;overflow:hidden'><iframe scrolling='no' style='position:absolute;left:0;top:-54px;width:100%;height:calc(100% + 320px);border:0' src='https://www.instagram.com/p/$id/embed/' allow='autoplay; encrypted-media'></iframe></div>"
        else -> frame("https://www.youtube-nocookie.com/embed/$id?autoplay=1&playsinline=1&loop=1&playlist=$id&modestbranding=1&rel=0", "top:0;height:100%")
    }
    return "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body style='margin:0;background:#000;overflow:hidden'>$body</body></html>"
}

internal class Playlist(val id: String, val name: String, val about: String, val photo: Int) { val link get() = "https://open.spotify.com/playlist/$id" }
internal val PLAYLISTS = listOf(
    Playlist("37i9dQZF1DX4SBhb3fqCJd", "RNB X", "Where R&B lives", 24),
    Playlist("37i9dQZF1DX2UgsUIg75Vg", "Chilled R&B", "Slow, smooth R&B", 463),
    Playlist("37i9dQZF1DXan38dNVDdl4", "Dancehall Official", "Dancehall and bashment", 485),
    Playlist("37i9dQZF1DX7GUbRHVEX42", "Irie", "Reggae and island vibes", 36),
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FeedScreen(vm: AppViewModel, nav: NavController) {
    val view by vm.feedView.collectAsState()
    val refreshing by vm.refreshing.collectAsState()
    if (view == "reels") {
        Clock(dark = false)
        Column(Modifier.fillMaxSize().background(Color.Black)) {
            TopBar { CircleButton(Ic.Plus, "New post", { if (!vm.needsLogin()) nav.navigate("newpost") }, dark = true) }
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { Parts(vm, view) }
            Reels(vm, nav)
        }
    } else PullToRefreshBox(isRefreshing = refreshing, onRefresh = { vm.refresh() }) { if (view == "music") Music(vm, nav) else Posts(vm, nav) }
}

/* Posts, reels and music as icons; the one you are in is pink. */
@Composable
private fun RowScope.Parts(vm: AppViewModel, view: String) {
    listOf(Triple("posts", "Posts", Ic.Grid), Triple("reels", "Reels", Ic.Reels), Triple("music", "Music", Ic.Music)).forEach { (k, l, icon) ->
        HeroButton(icon, l, view == k, Modifier.weight(1f), word = false) { vm.feedView.value = k }
    }
}

@Composable
private fun FeedTop(vm: AppViewModel, nav: NavController, list: LazyListState, view: String) {
    val music = view == "music"
    HeroTop(list, if (music) Hero.MUSIC else Hero.FEED, "Feed", if (music) "Get in the mood" else "Relive the night",
        if (music) "R&B, dancehall and old school,\nall in one place." else "Photos, reels and stories\nfrom our nights.",
        right = { CircleButton(Ic.Plus, "New post", { if (!vm.needsLogin()) nav.navigate("newpost") }); CircleButton(Ic.User, "My profile", { nav.openTab("profile") }) }) {
        Parts(vm, view)
        HeroGo(Ic.Camera, "All photos") { nav.navigate("official") }
    }
}

@Composable
private fun Posts(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val social by vm.social.state.collectAsState()
    val posts = remember(c, social.posts, prefs?.hidden) { social.feed(c, prefs?.hidden.orEmpty()) }
    val list = rememberLazyListState()
    LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = PaddingValues(bottom = 130.dp)) {
        item(key = "top") { FeedTop(vm, nav, list, "posts") }
        item(key = "stories") { StoryRow(vm, nav) }
        item(key = "banners") {
            PictureBanners(listOfNotNull(
                Pic(c.nightPic(3), Ic.Camera, "Were you there?", "Share your photos and reels", "Everyone in the feed can see them", "Post yours") { if (!vm.needsLogin()) nav.navigate("newpost") },
                c.next?.let { e -> Pic(c.nightPic(5), Ic.Ticket, "Next night", e.name, "${e.start.dayLabel()} · ${e.venue}", "Get tickets") { nav.navigate("event/${e.id}") } },
            ))
        }
        items(posts, key = { it.id }) { p -> PostCard(p, vm, nav) }
    }
}

/* Instagram-style post: header, photos (swipe), plain icon row, caption, time. */
@Composable
fun PostCard(p: Post, vm: AppViewModel, nav: NavController) {
    val ctx = LocalContext.current
    val c by vm.content.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val social by vm.social.state.collectAsState()
    val liked = p.id in social.liked
    val likes = social.likes[p.id] ?: 0
    val said = social.comments[p.id] ?: 0
    val saved = prefs?.saved?.contains(p.id) == true
    val upcoming = c.upcoming.any { it.id == p.eventId }
    val name = p.author?.shown ?: "RnB Dancehall Lovers"
    var sheet by remember { mutableStateOf("") }
    if (sheet == "comments") CommentsSheet(vm, p.id, p.mine) { sheet = "" }
    if (sheet == "options") PostOptions(vm, p) { sheet = "" }
    var open by remember { mutableStateOf(false) }
    val pager = rememberPagerState { p.photos.size }
    Column(Modifier.padding(16.dp, 12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f).clickable(enabled = p.author == null) { nav.navigate("official") }, verticalAlignment = Alignment.CenterVertically) {
                if (p.author != null) PersonPhoto(p.author, 44.dp)
                else Logo(44.dp)
                Spacer(Modifier.width(10.dp))
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(name, style = MaterialTheme.typography.titleMedium)
                        if (p.author == null) { Spacer(Modifier.width(4.dp)); Icon(Icons.Filled.Verified, "Official", tint = Rdl.Blue, modifier = Modifier.size(16.dp)) }
                    }
                    if (p.place.isNotEmpty()) Text(p.place, style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                }
            }
            if (p.author != null) Icon(Icons.Outlined.MoreHoriz, "More options", Modifier.clickable { sheet = "options" }.padding(10.dp).size(24.dp))
            else if (prefs?.following != true) Box(Modifier.height(44.dp).clip(CircleShape).background(Rdl.Lime).clickable { vm.setFollowing(true) }.padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                Text("Follow", style = MaterialTheme.typography.labelLarge, fontSize = 14.sp)
            }
        }
        Spacer(Modifier.height(12.dp))
        if (p.photos.isNotEmpty() || p.video != null) Box(Modifier.fillMaxWidth().aspectRatio(0.95f).clip(RoundedCornerShape(26.dp)).background(Rdl.Blank)) {
            // pages that are not on screen are not drawn, so a 15-photo post only keeps a couple in memory
            if (p.video != null && p.photos.isEmpty()) VideoBanner("${Media.ORIGIN}/media/${p.video}", Modifier.fillMaxSize()) else HorizontalPager(pager, Modifier.fillMaxSize(), beyondViewportPageCount = 1) { i -> Photo(p.photos[i], Modifier.fillMaxSize()) }
            if (p.photos.size > 1) {
                Box(Modifier.align(Alignment.TopEnd).padding(14.dp).clip(RoundedCornerShape(14.dp)).background(Color(0xB30A0A0F)).padding(horizontal = 10.dp, vertical = 4.dp)) {
                    Text("${pager.currentPage + 1}/${p.photos.size}", color = Color.White, style = MaterialTheme.typography.labelMedium)
                }
                Row(Modifier.align(Alignment.BottomCenter).padding(14.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    repeat(minOf(p.photos.size, 10)) { i ->
                        val on = i == minOf(pager.currentPage, 9)
                        Box(Modifier.size(if (on) 16.dp else 6.dp, 6.dp).clip(CircleShape).background(if (on) Color.White else Color.White.copy(alpha = .7f)))
                    }
                }
            }
        }
        Row(Modifier.padding(top = 10.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, if (liked) "Unlike" else "Like",
                tint = if (liked) Rdl.Heart else Rdl.Ink, modifier = Modifier.size(28.dp).clickable { vm.like(p.id) })
            if (likes > 0) Text("$likes", style = MaterialTheme.typography.labelLarge)
            if (!p.noComments) {
                Icon(Icons.Outlined.ChatBubbleOutline, "Comments", modifier = Modifier.size(26.dp).clickable { sheet = "comments" })
                if (said > 0) Text("$said", style = MaterialTheme.typography.labelLarge)
            }
            Icon(Icons.AutoMirrored.Outlined.Send, "Share", modifier = Modifier.size(26.dp).clickable {
                Links.share(ctx, p.caption.lineSequence().first() + " · https://rnbdancehalllovers.co.zw/gallery")
            })
            if (p.eventId != null) Row(Modifier.clip(CircleShape).background(Rdl.Lime).clickable { nav.navigate("event/${p.eventId}") }.padding(horizontal = 13.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.ConfirmationNumber, null, Modifier.size(16.dp)); Spacer(Modifier.width(6.dp))
                Text(if (upcoming) "Get tickets" else "See event", style = MaterialTheme.typography.labelLarge)
            }
            Spacer(Modifier.weight(1f))
            Icon(if (saved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder, if (saved) "Unsave" else "Save", modifier = Modifier.size(28.dp).clickable { vm.toggleSaved(p.id) })
        }
        Text(
            buildAnnotatedString {
                withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append("$name ") }
                append(p.caption.replace('\n', ' '))
            },
            style = MaterialTheme.typography.bodyLarge, maxLines = if (open) Int.MAX_VALUE else 2, overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(top = 8.dp).clickable { open = !open },
        )
        Text(p.time.agoLabel(), style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, modifier = Modifier.padding(top = 6.dp))
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun Reels(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val social by vm.social.state.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val people = social.posts.filter { it.kind == "reel" && it.media.isNotEmpty() && it.key !in prefs?.hidden.orEmpty() && "by${it.author.id}" !in prefs?.hidden.orEmpty() }.map { it.shown(c) }
    val own = people.map { it.id to "${it.author?.shown}  ${it.caption}" } + c.reels.map { it.key to it.text }
    val list = if (c.reels.size < 5) own + REELS.map { "yt:${it.first}" to it.second } else own
    var sheet by remember { mutableStateOf("") }
    val next = c.upcoming.firstOrNull { it.onSale && !it.soldOut }
    val pager = rememberPagerState { list.size }
    VerticalPager(pager, Modifier.fillMaxSize(), beyondViewportPageCount = 0) { i ->
        val (key, cap) = list.getOrNull(i) ?: return@VerticalPager
        val member = people.firstOrNull { it.id == key }
        val post = key.replaceFirst(':', '-')
        val liked = post in social.liked
        if (sheet == key) CommentsSheet(vm, post, member?.mine == true) { sheet = "" }
        if (sheet == "o$key" && member != null) PostOptions(vm, member) { sheet = "" }
        Box(Modifier.fillMaxSize().background(Color.Black)) {
            if (member != null) { if (i == pager.currentPage) VideoBanner("${Media.ORIGIN}/media/${member.video}", Modifier.fillMaxSize(), sound = true) }
            else if (i == pager.currentPage) {
                // only the reel on screen loads a player
                androidx.compose.runtime.key(key) { AndroidView(factory = { ctx ->
                    WebView(ctx).apply {
                        settings.javaScriptEnabled = true
                        settings.mediaPlaybackRequiresUserGesture = false
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        webChromeClient = WebChromeClient()
                        webViewClient = object : WebViewClient() {
                            // links out of the player open in the browser, never inside this view
                            override fun shouldOverrideUrlLoading(view: WebView, request: android.webkit.WebResourceRequest): Boolean {
                                Links.external(ctx, request.url.toString()); return true
                            }
                        }
                        setBackgroundColor(android.graphics.Color.BLACK)
                        val home = if (key.startsWith("yt:")) "https://www.youtube-nocookie.com" else "https://rnbdancehalllovers.co.zw"
                        loadDataWithBaseURL(home, reelPage(key), "text/html", "utf-8", null)
                    }
                }, onRelease = { it.destroy() }, modifier = Modifier.fillMaxSize()) }
            } else {
                if (key.startsWith("yt:")) AsyncImage("https://i.ytimg.com/vi/${key.drop(3)}/hq2.jpg", null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                Icon(Icons.Outlined.PlayArrow, null, tint = Color.White, modifier = Modifier.align(Alignment.Center).size(64.dp))
            }
            Column(Modifier.align(Alignment.CenterEnd).padding(end = 14.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, if (liked) "Unlike" else "Like", tint = if (liked) Rdl.Heart else Color.White, modifier = Modifier.clickable { vm.like(post) }.padding(8.dp).size(30.dp))
                Text("${social.likes[post] ?: 0}", color = Color.White, style = MaterialTheme.typography.labelLarge)
                if (member?.noComments != true) {
                    Icon(Icons.Outlined.ChatBubbleOutline, "Comments", tint = Color.White, modifier = Modifier.clickable { sheet = key }.padding(8.dp).size(28.dp))
                    Text("${social.comments[post] ?: 0}", color = Color.White, style = MaterialTheme.typography.labelLarge)
                }
                if (member != null) Icon(Icons.Outlined.MoreHoriz, "More options", tint = Color.White, modifier = Modifier.clickable { sheet = "o$key" }.padding(8.dp).size(28.dp))
            }
            Row(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(20.dp, 0.dp, 20.dp, 120.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(cap, color = Color.White, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                if (next != null) Row(Modifier.clip(CircleShape).background(Rdl.Lime).clickable { nav.navigate("event/${next.id}") }.padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.ConfirmationNumber, null, Modifier.size(16.dp)); Spacer(Modifier.width(6.dp)); Text("Tickets", style = MaterialTheme.typography.labelLarge)
                }
            }
        }
    }
}

@Composable
private fun Music(vm: AppViewModel, nav: NavController) {
    val ctx = LocalContext.current
    val list = rememberLazyListState()
    LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = PaddingValues(bottom = 130.dp)) {
        item { FeedTop(vm, nav, list, "music") }
        items(PLAYLISTS.chunked(2)) { two ->
            Row(Modifier.padding(16.dp, 0.dp, 16.dp, 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                two.forEach { pl ->
                    Column(Modifier.weight(1f).clickable(onClickLabel = "Play on Spotify") { Links.external(ctx, pl.link) }) {
                        Box(Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(20.dp))) {
                            Photo(pl.photo, Modifier.fillMaxSize(), small = false)
                            Box(Modifier.align(Alignment.BottomEnd).padding(10.dp).size(44.dp).clip(CircleShape).background(Rdl.Lime), contentAlignment = Alignment.Center) { Icon(Icons.Outlined.PlayArrow, null) }
                        }
                        Text(pl.name, style = MaterialTheme.typography.titleMedium, fontSize = 15.sp, modifier = Modifier.padding(top = 8.dp))
                        Text(pl.about, style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute)
                    }
                }
            }
        }
    }
}

/* The official account: every photo the website has, in a three-column grid. */
@Composable
fun OfficialScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val prefs by vm.prefs.collectAsState()
    val photos = c.allPhotos
    LazyVerticalGrid(GridCells.Fixed(3), Modifier.fillMaxSize().background(Rdl.Page), contentPadding = PaddingValues(bottom = 40.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
        item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(3) }) {
            Column(Modifier.statusBarsPadding().padding(16.dp)) {
                CircleButton(Ic.Back, "Back", { nav.popBackStack() })
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Logo(86.dp)
                    Row(Modifier.weight(1f), horizontalArrangement = Arrangement.SpaceEvenly) {
                        Stat("${c.posts.size}", "posts"); Stat("${photos.size}", "photos"); Stat("${c.all.size}", "events")
                    }
                }
                Spacer(Modifier.height(10.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("RnB Dancehall Lovers", style = MaterialTheme.typography.titleMedium)
                    Spacer(Modifier.width(4.dp)); Icon(Icons.Filled.Verified, "Official", tint = Rdl.Blue, modifier = Modifier.size(16.dp))
                }
                Text("Music · Live events", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                Text((c.site.heroText ?: "Old is the new vibe.").replace(Regex("\\s+"), " ").trim(), style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 4.dp))
                Spacer(Modifier.height(12.dp))
                val following = prefs?.following == true
                Box(Modifier.fillMaxWidth().height(48.dp).clip(CircleShape).background(if (following) Color.White else Rdl.Lime).clickable { vm.setFollowing(!following) }, contentAlignment = Alignment.Center) {
                    Text(if (following) "Following" else "Follow", style = MaterialTheme.typography.labelLarge)
                }
            }
        }
        items(photos, key = { "${it.first.id}-${it.second}" }) { (post, id) ->
            Photo(id, Modifier.aspectRatio(1f).clickable { nav.navigate("post/${post.id}") })
        }
    }
}

@Composable
fun PostScreen(vm: AppViewModel, nav: NavController, id: String) {
    val c by vm.content.collectAsState()
    val social by vm.social.state.collectAsState()
    val p = social.feed(c, emptySet()).firstOrNull { it.id == id } ?: return
    Column(Modifier.fillMaxSize().background(Rdl.Page).statusBarsPadding().verticalScroll(rememberScrollState())) {
        Row(Modifier.padding(16.dp)) { CircleButton(Ic.Back, "Back", { nav.popBackStack() }) }
        PostCard(p, vm, nav)
    }
}

@Composable
fun Stat(n: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(n, style = MaterialTheme.typography.titleLarge)
        Text(label, style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
    }
}
