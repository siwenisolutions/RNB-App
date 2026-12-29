package zw.co.rnbdancehalllovers.app.ui.screens

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.MyLocation
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.navigation.NavController
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.openTab
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl

private const val STYLE = "https://tiles.openfreemap.org/styles/liberty"

/* Every upcoming night on a map (OpenFreeMap, no API key). Venues are shown at their city centre
   because the website does not store venue coordinates yet. */
@Composable
fun MapScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    val owner = LocalLifecycleOwner.current
    var moved by remember { mutableIntStateOf(0) }
    var q by rememberSaveable { mutableStateOf("") }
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
        events.firstOrNull()?.let { m.moveCamera(CameraUpdateFactory.newCameraPosition(CameraPosition.Builder().target(LatLng(it.lat, it.lng)).zoom(5.5).build())) }
    }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (ok) myLocation(ctx)?.let { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(it, 10.0)) } }

    Box(Modifier.fillMaxSize()) {
        AndroidView(factory = { view.apply { getMapAsync { m -> m.setStyle(STYLE); m.addOnCameraMoveListener { moved++ }; m.addOnCameraIdleListener { moved++ }; map = m } } }, modifier = Modifier.fillMaxSize())
        // each night is a round photo that stays on its place while the map moves
        map?.let { m ->
            events.forEach { e ->
                Photo(e.cover, Modifier.offset { moved; val at = m.projection.toScreenLocation(LatLng(e.lat, e.lng)); IntOffset(at.x.toInt() - 23.dp.roundToPx(), at.y.toInt() - 23.dp.roundToPx()) }.size(46.dp).border(3.dp, Color.White, CircleShape).clip(CircleShape)
                    .clickable(onClickLabel = e.name) { nav.navigate("event/${e.id}") })
            }
        }
        TopBar {
            CircleButton(Icons.Outlined.MyLocation, "Near me", {
                if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED)
                    myLocation(ctx)?.let { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(it, 10.0)) }
                else ask.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
            })
            CircleButton(Ic.Ticket, "All tickets", { nav.openTab("tickets") })
        }
        Column(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(16.dp, 0.dp, 16.dp, 90.dp).fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(Color.White).padding(12.dp, 0.dp, 12.dp, 12.dp)) {
            SectionTitle("Find a night", Ic.Map, sub = "Tap a pin, or search a venue or city")
            SearchBar(q, "Where to?", { q = it }, fill = Rdl.Page)
            val found = events.filter { q.isBlank() || "${it.name} ${it.venue} ${it.city}".contains(q.trim(), ignoreCase = true) }
            if (found.isEmpty()) Text("No event matches that. Try a city or a venue.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, modifier = Modifier.padding(8.dp, 14.dp))
            LazyColumn(Modifier.heightIn(max = 168.dp)) {
                items(found, key = { it.id }) { e ->
                    Row(Modifier.fillMaxWidth().clickable { map?.animateCamera(CameraUpdateFactory.newLatLngZoom(LatLng(e.lat, e.lng), 12.0)); nav.navigate("event/${e.id}") }.padding(top = 12.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        Photo(e.flyers.firstOrNull() ?: e.cover, Modifier.size(56.dp).clip(RoundedCornerShape(14.dp)))
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(e.name, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text("${e.start.dayLabel()} · ${e.venue}, ${e.city}", style = MaterialTheme.typography.bodyMedium, fontSize = 13.sp, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        Icon(Ic.Go, null, Modifier.size(18.dp))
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
