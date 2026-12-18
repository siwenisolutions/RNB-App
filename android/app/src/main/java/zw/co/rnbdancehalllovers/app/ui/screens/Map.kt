package zw.co.rnbdancehalllovers.app.ui.screens

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.MyLocation
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.navigation.NavController
import org.maplibre.android.MapLibre
import org.maplibre.android.annotations.MarkerOptions
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

private const val STYLE = "https://tiles.openfreemap.org/styles/liberty"

/* Every upcoming night on a map (OpenFreeMap, no API key). Venues are shown at their city centre
   because the website does not store venue coordinates yet. */
@Composable
fun MapScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    val owner = LocalLifecycleOwner.current
    var map by remember { mutableStateOf<MapLibreMap?>(null) }
    val view = remember { MapLibre.getInstance(ctx); MapView(ctx).apply { onCreate(null) } }
    DisposableEffect(owner) {
        val obs = LifecycleEventObserver { _, e ->
            when (e) {
                Lifecycle.Event.ON_START -> view.onStart()
                Lifecycle.Event.ON_RESUME -> view.onResume()
                Lifecycle.Event.ON_PAUSE -> view.onPause()
                Lifecycle.Event.ON_STOP -> view.onStop()
                else -> Unit
            }
        }
        owner.lifecycle.addObserver(obs)
        onDispose { owner.lifecycle.removeObserver(obs); view.onDestroy() }
    }
    val events = c.upcoming.ifEmpty { c.past.take(5) }
    LaunchedEffect(map, events) {
        val m = map ?: return@LaunchedEffect
        m.clear()
        events.forEach { e -> m.addMarker(MarkerOptions().position(LatLng(e.lat, e.lng)).title(e.name).snippet("${e.start.dayLabel()} · ${e.venue}")) }
        events.firstOrNull()?.let { m.moveCamera(CameraUpdateFactory.newCameraPosition(CameraPosition.Builder().target(LatLng(it.lat, it.lng)).zoom(5.5).build())) }
    }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (ok) myLocation(ctx)?.let { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(it, 10.0)) } }

    Box(Modifier.fillMaxSize()) {
        AndroidView(factory = { view.apply { getMapAsync { m -> m.setStyle(STYLE); map = m } } }, modifier = Modifier.fillMaxSize())
        Row(Modifier.statusBarsPadding().padding(16.dp).align(Alignment.TopEnd)) {
            CircleButton(Icons.Outlined.MyLocation, "Near me", {
                if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED)
                    myLocation(ctx)?.let { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(it, 10.0)) }
                else ask.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
            })
        }
        LazyRow(
            Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 96.dp),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            items(events, key = { it.id }) { e ->
                Row(Modifier.width(290.dp).clip(RoundedCornerShape(24.dp)).background(androidx.compose.ui.graphics.Color.White)
                    .clickable { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(LatLng(e.lat, e.lng), 12.0)); nav.navigate("event/${e.id}") }.padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Photo(e.cover, Modifier.size(64.dp).clip(RoundedCornerShape(16.dp)))
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text(e.name, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${e.start.dayLabel()} · ${e.venue}, ${e.city}", style = MaterialTheme.typography.labelMedium, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}

@SuppressLint("MissingPermission")
private fun myLocation(ctx: Context): LatLng? {
    val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    val l = runCatching { lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER) ?: lm.getLastKnownLocation(LocationManager.GPS_PROVIDER) }.getOrNull()
    return l?.let { LatLng(it.latitude, it.longitude) }
}
