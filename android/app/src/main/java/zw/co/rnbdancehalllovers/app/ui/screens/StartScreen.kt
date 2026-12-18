package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import zw.co.rnbdancehalllovers.app.ui.components.Logo
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

private val COLUMNS = listOf(listOf(24, 463, 36), listOf(55, 485, 42), listOf(48, 496, 30))

/* Start screen: event photos drifting behind, the logo with "Old is the new vibe" under it. */
@Composable
fun StartScreen(onDone: () -> Unit) {
    val fill = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        fill.animateTo(1f, tween(3000, easing = FastOutSlowInEasing))
        delay(150)
        onDone()
    }
    val drift = rememberInfiniteTransition(label = "drift")
    val up by drift.animateFloat(0f, 1f, infiniteRepeatable(tween(16000, easing = LinearEasing), RepeatMode.Restart), label = "up")
    val tileH = (LocalConfiguration.current.screenWidthDp / 3f * 4f / 3f).dp + 12.dp

    Box(Modifier.fillMaxSize().background(Rdl.Ink).clickable(onClickLabel = "Skip", onClick = onDone)) {
        Row(
            Modifier.requiredSize(LocalConfiguration.current.screenWidthDp.dp * 1.35f, LocalConfiguration.current.screenHeightDp.dp * 1.3f)
                .align(Alignment.Center).rotate(-9f),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            COLUMNS.forEachIndexed { c, ids ->
                val dir = if (c == 1) -1f else 1f
                Column(
                    Modifier.weight(1f).fillMaxHeight().graphicsLayer { translationY = (if (dir > 0) -up else up - 1f) * tileH.toPx() * 3 },
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    (ids + ids + ids).forEach { Photo(it, Modifier.fillMaxWidth().aspectRatio(0.75f).clip(RoundedCornerShape(22.dp))) }
                }
            }
        }
        Box(Modifier.fillMaxSize().background(Brush.radialGradient(listOf(Color(0x9E0A0A0F), Color(0xE60A0A0F), Rdl.Ink), radius = 1400f)))
        Column(Modifier.align(Alignment.Center).padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Logo(150.dp)
            Spacer(Modifier.height(18.dp))
            Text(
                buildAnnotatedString {
                    append("OLD IS THE ")
                    withStyle(SpanStyle(color = Rdl.Purple)) { append("NEW VIBE") }
                },
                color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, style = MaterialTheme.typography.displaySmall,
            )
            Spacer(Modifier.height(10.dp))
            Text("90S & 00S R&B · DANCEHALL · OLD SCHOOL", color = Color.White.copy(alpha = .62f), style = MaterialTheme.typography.labelSmall)
        }
        Box(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 40.dp).width(120.dp).height(4.dp).clip(RoundedCornerShape(2.dp)).background(Color.White.copy(alpha = .16f))) {
            Box(Modifier.fillMaxHeight().fillMaxWidth(fill.value).background(Brush.horizontalGradient(listOf(Rdl.Pink, Rdl.Yellow, Rdl.Mint, Rdl.Blue, Rdl.Purple))))
        }
    }
}
