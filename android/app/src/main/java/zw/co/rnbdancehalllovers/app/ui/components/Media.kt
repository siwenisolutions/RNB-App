package zw.co.rnbdancehalllovers.app.ui.components

import androidx.annotation.OptIn
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import kotlinx.coroutines.delay
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

/* A website photo, cropped to fill. Small (640 px) copies everywhere except full-screen views. */
@Composable
fun Photo(id: Int?, modifier: Modifier = Modifier, small: Boolean = true, tint: Color = Rdl.Ink) {
    Box(modifier.background(tint)) {
        if (id != null) AsyncImage(
            model = Media.photo(id, small), contentDescription = null,
            contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize(),
        )
    }
}

/* Slow cross-fading slideshow of real event photos, 5 seconds each. */
@Composable
fun Slideshow(ids: List<Int>, modifier: Modifier = Modifier, seconds: Long = 5) {
    var i by remember(ids) { mutableIntStateOf(0) }
    LaunchedEffect(ids) { while (ids.size > 1) { delay(seconds * 1000); i = (i + 1) % ids.size } }
    Crossfade(targetState = ids.getOrNull(i), animationSpec = tween(1000), modifier = modifier, label = "slides") { id ->
        Photo(id, Modifier.fillMaxSize())
    }
}

/* The website's header video and people's videos: looping, paused while the app is in the background. */
@OptIn(UnstableApi::class)
@Composable
fun VideoBanner(url: String, modifier: Modifier = Modifier, sound: Boolean = false) {
    val context = LocalContext.current
    val owner = LocalLifecycleOwner.current
    val player = remember {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(url))
            volume = if (sound) 1f else 0f
            repeatMode = Player.REPEAT_MODE_ONE
            playWhenReady = true
            prepare()
        }
    }
    DisposableEffect(owner) {
        val obs = LifecycleEventObserver { _, e ->
            when (e) {
                Lifecycle.Event.ON_STOP -> player.pause()
                Lifecycle.Event.ON_START -> player.play()
                else -> Unit
            }
        }
        owner.lifecycle.addObserver(obs)
        onDispose { owner.lifecycle.removeObserver(obs); player.release() }
    }
    Box(modifier.clipToBounds().background(Color(0xFF2B2B33))) {
        AndroidView(factory = {
            (android.view.LayoutInflater.from(it).inflate(zw.co.rnbdancehalllovers.app.R.layout.banner_player, null) as PlayerView).apply {
                setShutterBackgroundColor(android.graphics.Color.TRANSPARENT)
                this.player = player
            }
        }, modifier = Modifier.fillMaxSize())
    }
}

val Shade = Brush.verticalGradient(listOf(Color(0x660A0A0F), Color(0x8C0A0A0F)))
