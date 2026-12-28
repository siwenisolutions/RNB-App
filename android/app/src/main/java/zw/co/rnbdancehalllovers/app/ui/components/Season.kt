package zw.co.rnbdancehalllovers.app.ui.components

import android.provider.Settings
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.util.Calendar
import java.util.TimeZone
import kotlin.math.cos
import kotlin.math.sin

/* Seasonal themes. The date in Zimbabwe picks the season, with the same dates and colours as
   season.js on the web. It only decorates: it never changes the layout or takes a tap. */
class SeasonLook(val hi: String, val colors: List<Color>, val shape: String, val hang: String)

object Season {
    val looks = mapOf(
        "newyear" to SeasonLook("Happy New Year", listOf(Color(0xFF1B1F4B), Color(0xFFFFD34D), Color(0xFFFF5C7E), Color(0xFF5FE3C0)), "bits", "star"),
        "christmas" to SeasonLook("Merry Christmas", listOf(Color(0xFFB3122A), Color(0xFF0B6B3A), Color(0xFFFFD34D), Color(0xFFFFFFFF)), "snow", "bulb"),
        "valentines" to SeasonLook("Happy Valentine’s Day", listOf(Color(0xFFD81E5B), Color(0xFFFF8FAE), Color(0xFFFF5C7E), Color(0xFFFFD1DE)), "heart", "heart"),
        "easter" to SeasonLook("Happy Easter", listOf(Color(0xFF6A4BC4), Color(0xFFFFD86B), Color(0xFF7FD8BE), Color(0xFFFF9FB6)), "egg", "egg"),
        "independence" to SeasonLook("Happy Independence Day", listOf(Color(0xFF1A7A3A), Color(0xFFFFD200), Color(0xFFD40000), Color(0xFF141210)), "bits", "flag"),
        "halloween" to SeasonLook("Happy Halloween", listOf(Color(0xFFC9540A), Color(0xFF3B1D52), Color(0xFFFF9A2E), Color(0xFF141210)), "leaf", "bulb"),
    )

    /* Easter Sunday as month * 100 + day. */
    fun easter(y: Int): Int {
        val a = y % 19; val b = y / 100; val c = y % 100; val d = b / 4; val e = b % 4; val g = (8 * b + 13) / 25
        val h = (19 * a + b - d - g + 15) % 30; val i = c / 4; val k = c % 4; val l = (32 + 2 * e + 2 * i - h - k) % 7
        val m = (a + 11 * h + 22 * l) / 451; val n = h + l - 7 * m + 114
        return n / 31 * 100 + n % 31 + 1
    }

    fun today(now: Long = System.currentTimeMillis()): String {
        val zone = TimeZone.getTimeZone("Africa/Harare")
        val c = Calendar.getInstance(zone).apply { timeInMillis = now }
        val y = c.get(Calendar.YEAR); val md = (c.get(Calendar.MONTH) + 1) * 100 + c.get(Calendar.DAY_OF_MONTH)
        val day = c.get(Calendar.DAY_OF_YEAR); val e = easter(y)
        val east = Calendar.getInstance(zone).apply { set(y, e / 100 - 1, e % 100) }.get(Calendar.DAY_OF_YEAR)
        return when {
            md >= 1228 || md <= 103 -> "newyear"
            md >= 1201 -> "christmas"
            md in 207..214 -> "valentines"
            day in east - 3..east + 1 -> "easter"
            md in 415..418 -> "independence"
            md in 1025..1031 -> "halloween"
            else -> ""
        }
    }
}

/* One small shape on a 24 by 24 square. */
private fun DrawScope.shape(kind: String, c: Color) {
    val p = Path()
    when (kind) {
        "snow" -> { drawCircle(c, 8f, Offset(12f, 12f)); drawCircle(Color(0xFFBCD4EA), 8f, Offset(12f, 12f), style = Stroke(2f)); return }
        "bits" -> p.addRect(Rect(7f, 4f, 17f, 20f))
        "egg" -> p.addOval(Rect(4f, 2f, 20f, 22f))
        "flag" -> { p.moveTo(3f, 2f); p.lineTo(21f, 2f); p.lineTo(12f, 22f); p.close() }
        "heart" -> { p.moveTo(12f, 21f); p.cubicTo(5f, 15f, 2f, 12f, 2f, 8f); p.cubicTo(2f, 2f, 10f, 1f, 12f, 6f); p.cubicTo(14f, 1f, 22f, 2f, 22f, 8f); p.cubicTo(22f, 12f, 19f, 15f, 12f, 21f); p.close() }
        "star" -> { for (i in 0 until 10) { val r = if (i % 2 == 0) 11f else 5f; val t = Math.PI * i / 5 - Math.PI / 2; val x = 12f + r * cos(t).toFloat(); val y = 12f + r * sin(t).toFloat(); if (i == 0) p.moveTo(x, y) else p.lineTo(x, y) }; p.close() }
        "leaf" -> { p.moveTo(12f, 2f); p.cubicTo(19f, 7f, 20f, 15f, 12f, 22f); p.cubicTo(4f, 15f, 5f, 7f, 12f, 2f); p.close() }
        else -> { drawRect(Color(0xFF444444), Offset(9.5f, 1f), androidx.compose.ui.geometry.Size(5f, 4f)); p.moveTo(12f, 4f); p.cubicTo(16f, 7f, 18f, 11f, 18f, 15f); p.cubicTo(18f, 23f, 6f, 23f, 6f, 15f); p.cubicTo(6f, 11f, 8f, 7f, 12f, 4f); p.close() }
    }
    drawPath(p, c)
}

private fun DrawScope.put(kind: String, c: Color, at: Offset, side: Float, turn: Float = 0f) =
    translate(at.x, at.y) { rotate(turn, Offset(side / 2, side / 2)) { scale(side / 24f, side / 24f, Offset.Zero) { shape(kind, c) } } }

/* mode: "auto" follows the date, "off" shows nothing, or one season by name. */
@Composable
fun BoxScope.SeasonLayer(mode: String = "auto") {
    val name = when (mode) { "", "auto" -> remember { Season.today() }; "off" -> ""; else -> mode }
    val look = Season.looks[name] ?: return
    val context = LocalContext.current
    val still = remember { Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f }
    var greeted by rememberSaveable { mutableStateOf(false) }
    var time by remember { mutableFloatStateOf(0f) }
    var falling by remember { mutableStateOf(!greeted) }
    LaunchedEffect(name) {
        if (!falling) return@LaunchedEffect
        val from = withFrameNanos { it }
        while (time < 18f) time = (withFrameNanos { it } - from) / 1e9f
        falling = false; greeted = true
    }
    Canvas(Modifier.align(Alignment.TopCenter).windowInsetsPadding(WindowInsets.statusBars).fillMaxWidth().height(18.dp)) {
        val step = 40.dp.toPx(); val dip = 6.dp.toPx(); val line = Path().apply { moveTo(0f, 1f); var x = 0f; while (x < size.width) { quadraticTo(x + step * 2, dip * 2, x + step * 4, 1f); x += step * 4 } }
        drawPath(line, Color(0xFF8A8A8A), style = Stroke(1.dp.toPx()))
        var i = 0
        while (i * step < size.width) { put(look.hang, look.colors[i % 4], Offset(i * step + 10.dp.toPx(), (if (i % 3 == 0) 3 else 5).dp.toPx()), 12.dp.toPx()); i++ }
    }
    if (falling && !still) Canvas(Modifier.fillMaxSize()) {
        for (i in 0 until 26) {
            val t = (time - i * .35f) / (6 + i * 13 % 6); if (t <= 0f || t >= 1f) continue
            val side = (8 + i * 7 % 11).dp.toPx(); val fade = if (t < .08f) t / .08f else if (t > .85f) (1 - t) / .15f else 1f
            val c = look.colors[i % 4].let { if (it == Color.White && look.shape != "snow") look.colors[1] else if (look.shape == "snow") Color.White else it }
            put(look.shape, c.copy(alpha = .9f * fade), Offset(size.width * ((i * 37 + 3) % 100) / 100f + ((i * 53) % 90 - 45).dp.toPx() * t, size.height * 1.05f * t - side), side, (if (i % 2 == 0) -300 else 340) * t)
        }
    }
    if (falling && time in .6f..5f) Row(
        Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 14.dp).clip(RoundedCornerShape(99.dp)).background(look.colors[0]).padding(horizontal = 18.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Canvas(Modifier.size(18.dp)) { put(look.hang, look.colors[1], Offset.Zero, 18.dp.toPx()) }
        Spacer(Modifier.width(8.dp))
        Text(look.hi, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
    }
}
