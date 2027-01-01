package zw.co.rnbdancehalllovers.app.ui.components

import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalDensity
import android.app.Activity
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import kotlinx.coroutines.delay
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.R
import zw.co.rnbdancehalllovers.app.data.Content
import zw.co.rnbdancehalllovers.app.data.Event
import zw.co.rnbdancehalllovers.app.data.Product
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

@Composable
fun Logo(height: Dp = 42.dp) {
    Image(painterResource(R.drawable.logo), contentDescription = "RnB Dancehall Lovers", contentScale = ContentScale.Fit, modifier = Modifier.height(height))
}

/* Each word in the next brand colour: Old is the new vibe. */
fun brandWords(s: String) = androidx.compose.ui.text.buildAnnotatedString {
    val five = listOf(0xFFFFE95F, 0xFFFF5C7E, 0xFFA8FF60, 0xFFFF9A2E, 0xFF5CC8FF)
    var n = 0
    Regex("\\S+|\\s+").findAll(s).forEach { m ->
        if (m.value.isBlank()) append(m.value)
        else { pushStyle(androidx.compose.ui.text.SpanStyle(color = Color(five[n++ % 5]))); append(m.value); pop() }
    }
}

@Composable
fun LimeButton(text: String, icon: ImageVector?, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick, modifier = modifier.height(46.dp), shape = RoundedCornerShape(23.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Rdl.Lime, contentColor = Rdl.Ink),
        contentPadding = PaddingValues(horizontal = 22.dp),
    ) {
        if (icon != null) { Icon(icon, null, Modifier.size(18.dp)); Spacer(Modifier.size(8.dp)) }
        Text(text, style = MaterialTheme.typography.labelLarge)
    }
}

/* White, with a soft shadow like every round button in the web app. On a dark page it is see-through black. */
@Composable
fun CircleButton(icon: ImageVector, label: String, onClick: () -> Unit, dark: Boolean = false) {
    Box(
        Modifier.size(44.dp).then(if (dark) Modifier else Modifier.shadow(4.dp, CircleShape)).clip(CircleShape)
            .background(if (dark) Color(0x99000000) else Color.White).clickable(onClickLabel = label, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, label, tint = if (dark) Color.White else Rdl.Ink, modifier = Modifier.size(20.dp)) }
}

/* The top of every screen: the logo on the left, round buttons (or the page title) on the right. */
@Composable
fun TopBar(right: @Composable () -> Unit = {}) {
    Row(Modifier.statusBarsPadding().padding(16.dp, 12.dp).fillMaxWidth().height(46.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Logo(46.dp)
        Spacer(Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) { right() }
    }
}

/* The photo of our nights behind each picture header, the same ones as in the web app. */
object Hero { const val HOME = 55; const val FEED = 36; const val MUSIC = 24; const val TICKETS = 48; const val MERCH = 463 }

/* On a light screen the page does not slide through behind the clock. */
object ClockStrip { var on by mutableStateOf(false) }

/* The clock at the top of the phone: black on light screens, white over pictures. */
@Composable
fun Clock(dark: Boolean) {
    val view = LocalView.current
    LaunchedEffect(dark) { ClockStrip.on = dark; (view.context as? Activity)?.window?.let { WindowCompat.getInsetsController(it, view).isAppearanceLightStatusBars = dark } }
}

/* The picture header of Home, Feed, Tickets and Merch: a night's photo, white words
   and a row of buttons, with the light page curving over its foot. It must be the first item of [list]. */
@Composable
fun HeroTop(list: LazyListState, photo: Int, title: String, line: String, right: @Composable () -> Unit, buttons: @Composable RowScope.() -> Unit) {
    val gone by remember(list) { derivedStateOf { list.firstVisibleItemIndex > 0 } }
    Clock(dark = gone)
    // what follows sits up on the light curve, so there is no gap under it
    Box(Modifier.layout { m, c -> val p = m.measure(c); layout(p.width, p.height - 22.dp.roundToPx()) { p.place(0, 0) } }.fillMaxWidth().background(Rdl.Ink)) {
        Photo(photo, Modifier.matchParentSize(), small = false, tint = Rdl.Ink)
        Box(Modifier.matchParentSize().background(Brush.verticalGradient(0f to Color(0x8C0A0A0F), .45f to Color(0x660A0A0F), 1f to Color(0xB30A0A0F))))
        Column {
            TopBar(right)
            Text(title, color = Color.White, style = MaterialTheme.typography.displaySmall, lineHeight = 35.sp, modifier = Modifier.padding(16.dp, 8.dp, 16.dp, 0.dp))
            Text(line, color = Color.White, style = MaterialTheme.typography.bodyLarge, lineHeight = 21.sp, minLines = 2, modifier = Modifier.padding(16.dp, 8.dp, 16.dp, 0.dp))
            Row(Modifier.padding(top = 18.dp, bottom = 48.dp).fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), content = buttons)
        }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(30.dp).clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp)).background(Rdl.Page))
    }
}

/* A button in a picture header: pink when it is the main one or the chosen one, white otherwise. Without [word] only the icon shows. */
@Composable
fun HeroButton(icon: ImageVector, label: String, on: Boolean, modifier: Modifier = Modifier, word: Boolean = true, onClick: () -> Unit) {
    // two buttons share one row, so their words grow only a little when someone uses large text
    val grow = (LocalDensity.current.fontScale / 1.15f).coerceAtLeast(1f)
    Row(modifier.height(46.dp).clip(CircleShape).background(if (on) Rdl.Six[1] else Color.White).clickable(onClickLabel = label, onClick = onClick).padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
        Icon(icon, if (word) null else label, Modifier.size(if (word) 18.dp else 22.dp))
        if (word) { Spacer(Modifier.width(8.dp)); Text(label, style = MaterialTheme.typography.labelLarge, fontSize = MaterialTheme.typography.labelLarge.fontSize / grow, maxLines = 1) }
    }
}

/* The one lime circle at the end of the row. */
@Composable
fun HeroGo(icon: ImageVector, label: String, onClick: () -> Unit) {
    Box(Modifier.size(46.dp).clip(CircleShape).background(Rdl.Lime).clickable(onClickLabel = label, onClick = onClick), contentAlignment = Alignment.Center) { Icon(icon, label, Modifier.size(20.dp)) }
}

/* The heading of a block, and [sub], the line under it that says what the block is for. */
@Composable
fun SectionTitle(text: String, icon: ImageVector, modifier: Modifier = Modifier, sub: String? = null, onAll: (() -> Unit)? = null) {
    Row(modifier.padding(top = 18.dp, bottom = if (sub != null) 10.dp else 6.dp).fillMaxWidth().heightIn(min = 44.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(icon, null, tint = Rdl.Ink, modifier = Modifier.size(20.dp)); Spacer(Modifier.width(8.dp))
                Text(text, style = MaterialTheme.typography.titleLarge)
            }
            if (sub != null) Text(sub, style = MaterialTheme.typography.bodyMedium, fontSize = 13.5.sp, color = Rdl.Ink, modifier = Modifier.padding(top = 2.dp))
        }
        if (onAll != null) Text("View all", style = MaterialTheme.typography.labelLarge, fontSize = 14.sp, textDecoration = TextDecoration.Underline,
            modifier = Modifier.clickable(onClickLabel = "View all, $text", onClick = onAll).padding(start = 12.dp, top = 12.dp, bottom = 12.dp))
    }
}

@Composable
fun SearchBar(value: String, hint: String, onChange: (String) -> Unit, modifier: Modifier = Modifier, fill: Color = Color.White) {
    val focus = LocalFocusManager.current
    Row(modifier.fillMaxWidth().height(52.dp).clip(CircleShape).background(fill).padding(start = 16.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(Ic.Search, null, Modifier.size(18.dp)); Spacer(Modifier.width(10.dp))
        Box(Modifier.weight(1f)) {
            if (value.isEmpty()) Text(hint, style = MaterialTheme.typography.bodyLarge, fontSize = 16.sp, color = Rdl.Mute, maxLines = 1)
            BasicTextField(value, onChange, Modifier.fillMaxWidth().semantics { contentDescription = hint }, singleLine = true, textStyle = MaterialTheme.typography.bodyLarge.copy(fontSize = 16.sp),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search), keyboardActions = KeyboardActions(onSearch = { focus.clearFocus() }))
        }
        Box(Modifier.size(36.dp).clip(CircleShape).background(Rdl.Lime).clickable(onClickLabel = "Search") { focus.clearFocus() }, contentAlignment = Alignment.Center) { Icon(Ic.Go, "Search", Modifier.size(16.dp)) }
    }
}

/* One floating picture in the row of highlights. */
class Pic(val photo: Int?, val icon: ImageVector, val tag: String, val title: String, val line: String, val button: String, val onClick: () -> Unit)

/* A row of the night's own photos that moves on by itself, waits while it is being touched, and opens what it shows. */
@Composable
fun PictureBanners(pics: List<Pic>) {
    if (pics.isEmpty()) return
    val pager = rememberPagerState { pics.size }
    LaunchedEffect(pager, pics.size) {
        while (pics.size > 1) { delay(4800); if (!pager.isScrollInProgress) pager.animateScrollToPage((pager.currentPage + 1) % pics.size) }
    }
    Column(Modifier.padding(top = 4.dp, bottom = 12.dp)) {
        HorizontalPager(pager, contentPadding = PaddingValues(horizontal = 16.dp), pageSpacing = 10.dp) { i ->
            val p = pics.getOrNull(i) ?: return@HorizontalPager
            Box(Modifier.fillMaxWidth().height(176.dp).clip(RoundedCornerShape(26.dp)).clickable(onClickLabel = p.button, onClick = p.onClick)) {
                Photo(p.photo, Modifier.fillMaxSize(), small = false)
                Box(Modifier.fillMaxSize().background(Brush.horizontalGradient(0f to Color(0xCC000000), .62f to Color(0x55000000), 1f to Color(0x11000000))))
                Row(Modifier.padding(18.dp, 16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(p.icon, null, tint = Color.White, modifier = Modifier.size(15.dp)); Spacer(Modifier.width(6.dp))
                    Text(p.tag, color = Color.White, style = MaterialTheme.typography.labelMedium)
                }
                Column(Modifier.padding(start = 18.dp, top = 42.dp, end = 64.dp)) {
                    Text(p.title, color = Color.White, style = MaterialTheme.typography.titleLarge, fontSize = 23.sp, lineHeight = 25.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(p.line, color = Color.White, style = MaterialTheme.typography.bodyMedium, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 3.dp))
                }
                Row(Modifier.align(Alignment.BottomStart).padding(18.dp, 15.dp).height(36.dp).clip(CircleShape).background(Color.White).padding(horizontal = 15.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(p.button, style = MaterialTheme.typography.labelLarge, fontSize = 13.5.sp); Spacer(Modifier.width(6.dp)); Icon(Ic.Go, null, Modifier.size(15.dp))
                }
            }
        }
        if (pics.size > 1) Row(Modifier.align(Alignment.CenterHorizontally).padding(top = 9.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            repeat(pics.size) { i -> Box(Modifier.size(if (i == pager.currentPage) 20.dp else 6.dp, 6.dp).clip(CircleShape).background(if (i == pager.currentPage) Color.Black else Color(0xFFC4C4C9))) }
        }
    }
}

/* A night's first few pictures are often its posters, so the crowd photos after them are used. */
fun crowd(e: Event): List<Int> = if (e.photos.size > 8) e.photos.drop(5) else e.photos
fun Content.nightPic(n: Int): Int? = past.filter { it.photos.size > 8 }.flatMap { crowd(it).take(14) }.let { if (it.isEmpty()) next?.cover else it[n * 11 % it.size] }

@Composable
fun Empty(icon: ImageVector, title: String, body: String, modifier: Modifier = Modifier) {
    Column(modifier.fillMaxWidth().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(72.dp).clip(CircleShape).background(Color.White), contentAlignment = Alignment.Center) { Icon(icon, null, Modifier.size(28.dp)) }
        Spacer(Modifier.height(14.dp))
        Text(title, style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(4.dp))
        Text(body, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
    }
}

/* New in and the like on a piece of merch. A like here is the same one as on its post in the feed. */
@Composable
fun BoxScope.ProductMarks(vm: AppViewModel, p: Product, isNew: Boolean) {
    val social by vm.social.state.collectAsState()
    val key = "m${p.id}"
    val liked = key in social.liked
    val likes = social.likes[key] ?: 0
    if (isNew) Text("New in", style = MaterialTheme.typography.labelLarge, fontSize = 12.sp, modifier = Modifier.align(Alignment.TopStart).padding(8.dp).clip(CircleShape).background(Rdl.Lime).padding(horizontal = 11.dp, vertical = 5.dp))
    Row(Modifier.align(Alignment.TopEnd).padding(5.dp).height(44.dp).widthIn(min = 44.dp).clip(CircleShape).background(Color.White).clickable { vm.like(key) }.padding(horizontal = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
        Icon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, if (liked) "Unlike ${p.name}" else "Like ${p.name}", tint = if (liked) Rdl.Heart else Rdl.Ink, modifier = Modifier.size(21.dp))
        if (likes > 0) Text("$likes", style = MaterialTheme.typography.labelLarge, fontSize = 13.sp, modifier = Modifier.padding(start = 5.dp))
    }
}
/* The last three pieces added to the shop are marked New in. */
fun Content.isNew(p: Product) = products.map { it.id }.sortedDescending().take(3).contains(p.id)
