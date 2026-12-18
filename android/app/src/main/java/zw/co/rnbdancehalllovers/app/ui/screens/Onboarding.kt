package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import zw.co.rnbdancehalllovers.app.ui.components.Logo
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.Slideshow
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

private data class Slide(val bg: Color, val title: String, val body: String, val dark: Boolean)

private val SLIDES = listOf(
    Slide(Rdl.Lime, "Your night out, sorted.", "Find R&B and dancehall nights, see the line-up and get tickets in a few taps.", false),
    Slide(Color(0xFF1B1030), "Tickets, tables and early access.", "Tickets are sold on Megaticket and open right inside the app.", true),
    Slide(Rdl.Pink, "Find the night near you.", "See every event on the map and get directions in one tap.", false),
    Slide(Rdl.Blue, "Photos, music and merch.", "Every photo from our nights, the playlists and the official merch.", false),
)

/* Four slides, then three quick questions on top of a photo from our nights. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun Onboarding(onFinish: (sound: String, city: String, wants: Set<String>) -> Unit) {
    val pager = rememberPagerState { SLIDES.size + 1 }
    val scope = rememberCoroutineScope()
    var sound by remember { mutableStateOf("all") }
    var city by remember { mutableStateOf("") }
    var wants by remember { mutableStateOf(setOf<String>()) }
    var step by remember { mutableIntStateOf(0) }
    val go = { p: Int -> scope.launch { pager.animateScrollToPage(p) }; Unit }

    Box(Modifier.fillMaxSize().background(Rdl.Ink)) {
        HorizontalPager(pager, Modifier.fillMaxSize(), userScrollEnabled = pager.currentPage < SLIDES.size) { page ->
            if (page < SLIDES.size) {
                val s = SLIDES[page]
                val fg = if (s.dark) Color.White else Rdl.Ink
                Box(Modifier.fillMaxSize().background(s.bg)) {
                    when (page) {
                        0 -> Box(Modifier.fillMaxWidth().height(380.dp).statusBarsPadding().padding(top = 40.dp)) {
                            Photo(42, Modifier.offset(16.dp, 36.dp).size(150.dp, 196.dp).rotate(-8f).clip(RoundedCornerShape(26.dp)))
                            Photo(55, Modifier.align(Alignment.TopEnd).offset((-16).dp, 6.dp).size(160.dp, 206.dp).rotate(7f).clip(RoundedCornerShape(26.dp)))
                            Photo(48, Modifier.offset(78.dp, 196.dp).size(190.dp, 132.dp).rotate(-3f).clip(RoundedCornerShape(26.dp)))
                            Box(Modifier.align(Alignment.Center).offset(y = 20.dp)) { Logo(110.dp) }
                        }
                        1 -> Box(Modifier.fillMaxSize()) {
                            Slideshow(listOf(24, 36, 485, 463, 472), Modifier.fillMaxSize(), seconds = 3)
                            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0x1A0A0A0F), Color(0xEB0A0A0F)))))
                        }
                        2 -> Box(Modifier.fillMaxWidth().height(380.dp).statusBarsPadding().padding(24.dp, 60.dp, 24.dp, 0.dp).clip(RoundedCornerShape(32.dp))) {
                            Photo(36, Modifier.fillMaxSize())
                        }
                        else -> Box(Modifier.fillMaxWidth().height(380.dp).statusBarsPadding().padding(top = 50.dp)) {
                            Photo(30, Modifier.offset(22.dp, 20.dp).size(160.dp, 200.dp).rotate(-7f).clip(RoundedCornerShape(26.dp)))
                            Photo(496, Modifier.align(Alignment.TopEnd).offset((-22).dp, 50.dp).size(150.dp, 190.dp).rotate(8f).clip(RoundedCornerShape(26.dp)))
                        }
                    }
                    Column(Modifier.align(Alignment.BottomStart).navigationBarsPadding().padding(24.dp, 0.dp, 24.dp, 70.dp)) {
                        Text(s.title, style = MaterialTheme.typography.displaySmall, color = fg, fontSize = 40.sp, lineHeight = 42.sp)
                        Spacer(Modifier.height(12.dp))
                        Text(s.body, style = MaterialTheme.typography.bodyLarge, color = fg.copy(alpha = .78f))
                        Spacer(Modifier.height(24.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            if (page > 0) RoundIcon(Icons.AutoMirrored.Filled.ArrowBack, "Back", fg) { go(page - 1) }
                            Pill(if (page == 0) "Get started" else "Next", if (page == 0) Rdl.Purple else Rdl.Lime, if (page == 0) Color.White else Rdl.Ink, Modifier.weight(1f)) { go(page + 1) }
                        }
                    }
                    Text("Skip", color = fg, style = MaterialTheme.typography.labelLarge,
                        modifier = Modifier.align(Alignment.TopEnd).statusBarsPadding().padding(18.dp).clickable { go(SLIDES.size) })
                }
            } else {
                Questions(step, sound, city, wants,
                    onBack = { if (step > 0) step-- else go(SLIDES.size - 1) },
                    onSound = { sound = it; step = 1 },
                    onCity = { city = it; step = 2 },
                    onWant = { wants = if (it in wants) wants - it else wants + it },
                    onDone = { onFinish(sound, city, wants) })
            }
        }
        Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 26.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            repeat(SLIDES.size + 1) { i ->
                Box(Modifier.size(if (i == pager.currentPage) 22.dp else 7.dp, 7.dp).clip(CircleShape).background(Color.White.copy(alpha = if (i == pager.currentPage) 1f else .5f)))
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Questions(
    step: Int, sound: String, city: String, wants: Set<String>,
    onBack: () -> Unit, onSound: (String) -> Unit, onCity: (String) -> Unit, onWant: (String) -> Unit, onDone: () -> Unit,
) {
    val q = listOf(
        Triple("Your sound", "What do you play on repeat?", "Pick your sound"),
        Triple("Your city", "Where do you go out?", "Pick your city"),
        Triple("Your plans", "What are you here for?", "Pick all that fit"),
    )[step]
    Box(Modifier.fillMaxSize()) {
        Photo(listOf(36, 485, 24)[step], Modifier.fillMaxSize(), small = false)
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0x8C0A0A0F), Color(0xD10A0A0F)))))
        Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().padding(24.dp)) {
            RoundIcon(Icons.AutoMirrored.Filled.ArrowBack, "Back", Color.White, onBack)
            Spacer(Modifier.height(40.dp))
            Box(Modifier.clip(RoundedCornerShape(16.dp)).background(Rdl.Lime).padding(horizontal = 14.dp, vertical = 7.dp)) {
                Text(q.first, style = MaterialTheme.typography.labelMedium, color = Rdl.Ink)
            }
            Spacer(Modifier.height(16.dp))
            Text(q.second, style = MaterialTheme.typography.displaySmall, color = Color.White, fontSize = 42.sp, lineHeight = 44.sp)
            Spacer(Modifier.weight(1f))
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(34.dp)).background(Color.White).padding(20.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(q.third, style = MaterialTheme.typography.titleLarge)
                    Text("${step + 1}/3", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                }
                Spacer(Modifier.height(14.dp))
                when (step) {
                    0 -> listOf(Triple("rnb", "R&B", Color(0xFFFFD84A)), Triple("dancehall", "Dancehall", Rdl.Ink), Triple("all", "Both", Color(0xFFF2F2F6)))
                        .forEach { (v, l, c) -> Option(l, c, if (c == Rdl.Ink) Color.White else Rdl.Ink, v == sound) { onSound(v) } }
                    1 -> listOf(Triple("Bulawayo", "Bulawayo", Rdl.Pink), Triple("Harare", "Harare", Rdl.Blue), Triple("Johannesburg", "Johannesburg", Color(0xFFAAFF5F)), Triple("Other", "Somewhere else", Color(0xFFF2F2F6)))
                        .forEach { (v, l, c) -> Option(l, c, Rdl.Ink, v == city) { onCity(v) } }
                    else -> {
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("tickets" to "Tickets and events", "photos" to "Photos", "music" to "Music and playlists", "merch" to "Merch").forEach { (v, l) ->
                                Box(Modifier.clip(RoundedCornerShape(24.dp)).background(if (v in wants) Rdl.Lime else Color(0xFFF2F2F6)).clickable { onWant(v) }.padding(horizontal = 18.dp, vertical = 13.dp)) {
                                    Text(l, style = MaterialTheme.typography.labelLarge)
                                }
                            }
                        }
                        Spacer(Modifier.height(16.dp))
                        Pill("Finish", Rdl.Purple, Color.White, Modifier.fillMaxWidth(), onDone)
                    }
                }
            }
            Spacer(Modifier.height(30.dp))
        }
    }
}

@Composable
private fun Option(text: String, bg: Color, fg: Color, on: Boolean, onClick: () -> Unit) {
    Box(
        Modifier.fillMaxWidth().padding(vertical = 5.dp).clip(RoundedCornerShape(28.dp)).background(bg).clickable(onClick = onClick).padding(vertical = 16.dp),
        contentAlignment = Alignment.Center,
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(text, style = MaterialTheme.typography.labelLarge, color = fg, textAlign = TextAlign.Center)
            if (on) { Spacer(Modifier.width(8.dp)); Icon(androidx.compose.material.icons.Icons.Filled.Check, null, tint = fg, modifier = Modifier.size(18.dp)) }
        }
    }
}

@Composable
fun Pill(text: String, bg: Color, fg: Color, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(modifier.height(56.dp).clip(RoundedCornerShape(28.dp)).background(bg).clickable(onClick = onClick), contentAlignment = Alignment.Center) {
        Text(text, style = MaterialTheme.typography.labelLarge, color = fg, fontSize = 16.sp)
    }
}

@Composable
fun RoundIcon(icon: androidx.compose.ui.graphics.vector.ImageVector, label: String, tint: Color, onClick: () -> Unit) {
    Box(Modifier.size(56.dp).clip(CircleShape).background(tint.copy(alpha = .14f)).clickable(onClickLabel = label, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, label, tint = tint)
    }
}
