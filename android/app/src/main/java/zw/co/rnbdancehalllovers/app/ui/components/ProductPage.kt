package zw.co.rnbdancehalllovers.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

private val emoji = Regex("[\\x{1F000}-\\x{1FAFF}\\x{2600}-\\x{27BF}\\x{2B00}-\\x{2BFF}\\x{200D}\\x{FE0F}]")
/* Text typed on the website, without emojis. */
fun plain(s: String) = s.replace(emoji, "").lines().joinToString("\n") { it.trim() }.trim()

/* The ticket and merch pop-up: a white rounded sheet over a dark picture, with the button fixed at the bottom. */
@Composable
fun ProductSheet(behind: Int?, onBack: () -> Unit, corner: @Composable () -> Unit = {}, bar: @Composable BoxScope.() -> Unit, content: @Composable ColumnScope.() -> Unit) {
    Box(Modifier.fillMaxSize().background(Rdl.Ink)) {
        Photo(behind, Modifier.fillMaxWidth().height(220.dp))
        Box(Modifier.fillMaxWidth().height(220.dp).background(Color(0x990A0A0F)))
        Column(Modifier.statusBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(16.dp, 8.dp, 16.dp, 12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                CircleButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", onBack); corner()
            }
            Column(Modifier.fillMaxSize().clip(RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)).background(Color.White).verticalScroll(rememberScrollState()).padding(20.dp, 10.dp, 20.dp, 130.dp)) {
                Box(Modifier.align(Alignment.CenterHorizontally).size(38.dp, 5.dp).clip(CircleShape).background(Color(0xFFD5D5DB)))
                Spacer(Modifier.height(12.dp))
                content()
            }
        }
        bar()
    }
}

@Composable
fun TopPill(text: String, icon: ImageVector) {
    Row(Modifier.fillMaxWidth().clip(CircleShape).background(Rdl.Ink).padding(12.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = Color.White, modifier = Modifier.size(18.dp)); Spacer(Modifier.width(8.dp))
        Text(text, color = Color.White, style = MaterialTheme.typography.labelLarge)
    }
}

/* One big photo with up to four small ones beside it. */
@Composable
fun SidePhotos(photos: List<Int>) {
    val list = photos.distinct().take(4)
    var on by rememberSaveable { mutableIntStateOf(0) }
    Row(Modifier.padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Photo(list.getOrNull(on), Modifier.weight(1f).aspectRatio(0.94f).clip(RoundedCornerShape(26.dp)), small = false, tint = Rdl.Soft)
        if (list.size > 1) Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            list.forEachIndexed { n, id ->
                Photo(id, Modifier.size(62.dp).clip(RoundedCornerShape(16.dp)).border(2.dp, if (n == on) Rdl.Ink else Color(0xFFE6E6EB), RoundedCornerShape(16.dp)).clickable(onClickLabel = "Photo ${n + 1}") { on = n })
            }
        }
    }
}

@Composable
fun Facts(items: List<Pair<ImageVector, String>>) {
    Row(Modifier.fillMaxWidth().padding(vertical = 18.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { (icon, label) ->
            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(icon, null, Modifier.size(22.dp)); Spacer(Modifier.height(6.dp))
                Text(label, style = MaterialTheme.typography.labelSmall, textAlign = TextAlign.Center)
            }
        }
    }
}
