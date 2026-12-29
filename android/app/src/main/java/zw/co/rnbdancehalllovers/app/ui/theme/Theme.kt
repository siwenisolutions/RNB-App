package zw.co.rnbdancehalllovers.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.googlefonts.Font
import androidx.compose.ui.text.googlefonts.GoogleFont
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import zw.co.rnbdancehalllovers.app.R

object Rdl {
    val Ink = Color(0xFF0A0A0F)
    val Soft = Color(0xFFF4F4F8)
    val Lime = Color(0xFFB6F54B)
    val Pink = Color(0xFFFF5C7E)
    val Yellow = Color(0xFFFFE95F)
    val Mint = Color(0xFF5FE3C0)
    val Blue = Color(0xFF4FA8FF)
    val Purple = Color(0xFFC11FD6)
    val Mute = Color(0xFF737373)
    val Heart = Color(0xFFFF3040)
    /* The web app's bright look: the page, hairlines, empty pictures, and the six round shortcuts in order. */
    val Page = Color(0xFFF2F2F2)
    val Line = Color(0xFFE5E5E5)
    val Blank = Color(0xFFD9D9DE)
    val Six = listOf(Yellow, Color(0xFFFF7FA8), Color(0xFF5CC8FF), Color(0xFFFFA63D), Mint, Color(0xFFC4A1FF))
    /* Only the small icon beside a heading carries one of these. */
    val Hot = Color(0xFFFF3D77)
    val Green = Color(0xFF12B866)
    val Sky = Color(0xFF1E9BFF)
    val Violet = Color(0xFF9B4DFF)
}

/* DM Sans, from Google Fonts, for the start screen and onboarding only (falls back to the phone's font offline).
   Everything else uses the phone's own font, like the web app. */
private val provider = GoogleFont.Provider(
    providerAuthority = "com.google.android.gms.fonts",
    providerPackage = "com.google.android.gms",
    certificates = R.array.com_google_android_gms_fonts_certs,
)
private val dm = GoogleFont("DM Sans")
val DmSans = FontFamily(
    Font(dm, provider, FontWeight.Normal), Font(dm, provider, FontWeight.Medium),
    Font(dm, provider, FontWeight.Bold), Font(dm, provider, FontWeight.ExtraBold),
)

private fun typeIn(font: FontFamily) = TextStyle(fontFamily = font, color = Rdl.Ink).let { base -> Typography(
    displaySmall = base.copy(fontWeight = FontWeight.ExtraBold, fontSize = 34.sp, lineHeight = 36.sp, letterSpacing = (-0.6).sp),
    headlineSmall = base.copy(fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, letterSpacing = (-0.4).sp),
    titleLarge = base.copy(fontWeight = FontWeight.Bold, fontSize = 20.sp, letterSpacing = (-0.3).sp),
    titleMedium = base.copy(fontWeight = FontWeight.Bold, fontSize = 16.sp),
    bodyLarge = base.copy(fontSize = 15.sp, lineHeight = 20.sp),
    bodyMedium = base.copy(fontSize = 14.sp, lineHeight = 19.sp),
    labelLarge = base.copy(fontWeight = FontWeight.Bold, fontSize = 15.sp),
    labelMedium = base.copy(fontWeight = FontWeight.SemiBold, fontSize = 13.sp),
    labelSmall = base.copy(fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.2.sp),
) }
private val welcome = typeIn(DmSans)
private val type = typeIn(FontFamily.Default).let { it.copy(
    displaySmall = it.displaySmall.copy(fontSize = 32.sp, letterSpacing = (-0.9).sp),
    titleLarge = it.titleLarge.copy(fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, letterSpacing = (-0.4).sp),
) }

/* The start screen and onboarding keep the look they have always had. */
@Composable
fun Welcome(content: @Composable () -> Unit) = CompositionLocalProvider(LocalBlank provides Rdl.Ink) { MaterialTheme(typography = welcome, content = content) }
/* What shows where a photo is still loading. */
val LocalBlank = staticCompositionLocalOf { Rdl.Blank }

@Composable
fun RdlTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Rdl.Ink, onPrimary = Color.White, secondary = Rdl.Lime, onSecondary = Rdl.Ink,
            background = Rdl.Page, onBackground = Rdl.Ink, surface = Color.White, onSurface = Rdl.Ink,
        ),
        typography = type,
        shapes = Shapes(small = RoundedCornerShape(14.dp), medium = RoundedCornerShape(22.dp), large = RoundedCornerShape(32.dp)),
        content = content,
    )
}
