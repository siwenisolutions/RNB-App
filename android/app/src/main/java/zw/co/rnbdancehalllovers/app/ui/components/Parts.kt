package zw.co.rnbdancehalllovers.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import zw.co.rnbdancehalllovers.app.R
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

/* The photo/video banner used at the top of Home, Tickets, Merch and Profile: logo and section name,
   a big title, a line of detail and one main action, with a rounded edge into the page. */
@Composable
fun Banner(
    section: String,
    title: String,
    detail: String,
    action: String?,
    actionIcon: ImageVector?,
    onAction: () -> Unit,
    background: @Composable BoxScope.() -> Unit,
    trailing: @Composable () -> Unit = {},
    pageColor: Color = Rdl.Soft,
    colours: Boolean = false,
) {
    Box(Modifier.fillMaxWidth().height(330.dp)) {
        background()
        Box(Modifier.matchParentSize().background(Shade))
        Column(Modifier.windowInsetsPadding(WindowInsets.statusBars).padding(horizontal = 20.dp, vertical = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Logo(40.dp)
                Spacer(Modifier.size(10.dp))
                Box(Modifier.weight(1f)) {
                    Column(Modifier.width(androidx.compose.foundation.layout.IntrinsicSize.Max)) {
                        Text(section, color = Color.White, style = MaterialTheme.typography.titleMedium, fontSize = 17.sp)
                        Box(Modifier.padding(top = 2.dp).fillMaxWidth().height(3.dp).background(Rdl.Lime))
                    }
                }
                trailing()
            }
            Spacer(Modifier.height(14.dp))
            Text(if (colours) brandWords(title) else androidx.compose.ui.text.AnnotatedString(title), color = Color.White, style = MaterialTheme.typography.displaySmall)
            Spacer(Modifier.height(6.dp))
            Text(detail, color = Color.White, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium, modifier = Modifier.widthIn(max = 300.dp))
            Spacer(Modifier.height(14.dp))
            if (action != null) LimeButton(action, actionIcon, onAction)
        }
        Box(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(30.dp)
                .clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp)).background(pageColor),
        )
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

@Composable
fun CircleButton(icon: ImageVector, label: String, onClick: () -> Unit, badge: Int = 0) {
    Box {
        Box(
            Modifier.size(44.dp).clip(CircleShape).background(Color.White).clickable(onClickLabel = label, onClick = onClick),
            contentAlignment = Alignment.Center,
        ) { Icon(icon, label, tint = Rdl.Ink, modifier = Modifier.size(22.dp)) }
        if (badge > 0) Box(
            Modifier.align(Alignment.TopEnd).size(20.dp).clip(CircleShape).background(Rdl.Ink),
            contentAlignment = Alignment.Center,
        ) { Text("$badge", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold) }
    }
}

@Composable
fun Chip(text: String, on: Boolean, color: Color, onClick: () -> Unit) {
    Box(
        Modifier.clip(RoundedCornerShape(22.dp))
            .background(if (on) color else Color.White)
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 11.dp),
    ) { Text(text, style = MaterialTheme.typography.labelLarge, color = if (on && color == Rdl.Purple) Color.White else Rdl.Ink) }
}

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier, end: @Composable () -> Unit = {}) {
    Row(modifier.fillMaxWidth().padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
        Text(text, style = MaterialTheme.typography.titleLarge)
        end()
    }
}

@Composable
fun Empty(icon: ImageVector, title: String, body: String, modifier: Modifier = Modifier) {
    Column(modifier.fillMaxWidth().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(72.dp).clip(CircleShape).background(Color.White), contentAlignment = Alignment.Center) { Icon(icon, null, Modifier.size(30.dp)) }
        Spacer(Modifier.height(14.dp))
        Text(title, style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(4.dp))
        Text(body, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
    }
}

@Composable
fun Card(modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    Box(modifier.clip(RoundedCornerShape(28.dp)).background(Rdl.Ink), content = content)
}

@Composable
fun FullBleed(content: @Composable BoxScope.() -> Unit) = Box(Modifier.fillMaxSize(), content = content)
