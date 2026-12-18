package zw.co.rnbdancehalllovers.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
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
    val Accents = listOf(Pink, Blue, Mint, Yellow, Lime, Purple)
}

/* DM Sans, the app's one font, from Google Fonts (falls back to the system font offline). */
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

private val base = TextStyle(fontFamily = DmSans, color = Rdl.Ink)
private val type = Typography(
    displaySmall = base.copy(fontWeight = FontWeight.ExtraBold, fontSize = 34.sp, lineHeight = 36.sp, letterSpacing = (-0.6).sp),
    headlineSmall = base.copy(fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, letterSpacing = (-0.4).sp),
    titleLarge = base.copy(fontWeight = FontWeight.Bold, fontSize = 20.sp, letterSpacing = (-0.3).sp),
    titleMedium = base.copy(fontWeight = FontWeight.Bold, fontSize = 16.sp),
    bodyLarge = base.copy(fontSize = 15.sp, lineHeight = 20.sp),
    bodyMedium = base.copy(fontSize = 14.sp, lineHeight = 19.sp),
    labelLarge = base.copy(fontWeight = FontWeight.Bold, fontSize = 15.sp),
    labelMedium = base.copy(fontWeight = FontWeight.SemiBold, fontSize = 13.sp),
    labelSmall = base.copy(fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.2.sp),
)

@Composable
fun RdlTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Rdl.Purple, onPrimary = Color.White, secondary = Rdl.Lime, onSecondary = Rdl.Ink,
            background = Rdl.Soft, onBackground = Rdl.Ink, surface = Color.White, onSurface = Rdl.Ink,
        ),
        typography = type,
        shapes = Shapes(small = RoundedCornerShape(14.dp), medium = RoundedCornerShape(22.dp), large = RoundedCornerShape(32.dp)),
        content = content,
    )
}
