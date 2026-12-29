package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import coil.compose.AsyncImage
import zw.co.rnbdancehalllovers.app.data.ApiVendor
import zw.co.rnbdancehalllovers.app.data.Content
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.cash
import zw.co.rnbdancehalllovers.app.data.dayLabel
import zw.co.rnbdancehalllovers.app.data.priceLine
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

/* Vendors on the Merch and Tickets pages: the stalls and business accounts our team approved.
   Anyone can apply for a stall from here. */
@Composable
fun VendorsSection(c: Content, nav: NavController, tickets: Boolean) {
    val ctx = LocalContext.current
    var every by rememberSaveable { mutableStateOf(false) }
    var open by remember { mutableStateOf<ApiVendor?>(null) }
    val all = c.vendors.filter { if (tickets) it.tickets else it.merch }
    val stall = if (tickets) c.upcoming.filter { it.stallFromCents != null }.minByOrNull { it.stallFromCents!! } else null
    Column {
        SectionTitle("Vendors", Ic.Store, sub = if (tickets) "Food, drinks and stalls at our nights" else "Businesses that sell with us")
        Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            (if (every) all else all.take(5)).forEach { v -> VendorRow({ VendorPic(v, 48.dp) }, v.name, v.line) { open = v } }
            if (all.size > 5) Text(if (every) "Show less" else "View all", style = MaterialTheme.typography.labelLarge, modifier = Modifier.clip(CircleShape).clickable { every = !every }.padding(horizontal = 12.dp, vertical = 14.dp))
            Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f).padding(end = 12.dp)) {
                    Text(if (stall != null) "Trade at ${stall.name}" else "Sell at our nights", style = MaterialTheme.typography.titleMedium)
                    Text(if (stall != null) "Stalls from ${cash(stall.stallFromCents!!)}" else "Tell us about your business. Our team looks at every application.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
                }
                LimeButton(if (stall != null) "Book a stall" else "Apply", null, { Links.open(ctx, if (stall != null) "${Media.ORIGIN}/events/${stall.id}?vendors=1" else "${Media.ORIGIN}/vendor#apply") })
            }
        }
    }
    open?.let { v -> VendorSheet(v, c, nav) { open = null } }
}

@Composable
private fun VendorPic(v: ApiVendor, size: Dp) = Box(Modifier.size(size).clip(CircleShape).background(Rdl.Blank), contentAlignment = Alignment.Center) {
    Text(v.name.take(1).uppercase(), style = MaterialTheme.typography.titleMedium)
    if (v.photo.startsWith("/api/app/people/")) AsyncImage(Media.ORIGIN + v.photo, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
}

@Composable
private fun VendorRow(pic: @Composable () -> Unit, title: String, line: String, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).clickable(onClickLabel = "Open $title", onClick = onClick).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
        pic(); Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
            if (line.isNotBlank()) Text(line, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Icon(Ic.Go, null, Modifier.size(18.dp))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun VendorSheet(v: ApiVendor, c: Content, nav: NavController, onClose: () -> Unit) {
    val nights = c.upcoming.filter { it.id in v.eventIds }
    val pieces = c.products.filter { it.id in v.productIds }
    ModalBottomSheet(onClose, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = Rdl.Page) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(16.dp, 0.dp, 16.dp, 30.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                VendorPic(v, 64.dp); Spacer(Modifier.width(14.dp))
                Column { Text(v.name, style = MaterialTheme.typography.titleLarge); Text(v.line, style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute) }
            }
            if (v.about.isNotBlank()) Text(v.about, style = MaterialTheme.typography.bodyLarge)
            if (nights.isNotEmpty()) Part("Find them at")
            nights.forEach { e -> VendorRow({ Photo(e.cover, Modifier.size(48.dp).clip(RoundedCornerShape(14.dp))) }, e.name, "${e.start.dayLabel()} · ${e.venue}") { onClose(); nav.navigate("event/${e.id}") } }
            if (pieces.isNotEmpty()) Part("In our shop")
            pieces.forEach { p -> VendorRow({ Photo(p.photos.firstOrNull(), Modifier.size(48.dp).clip(RoundedCornerShape(14.dp))) }, p.name, p.priceLine) { onClose(); nav.navigate("product/${p.id}") } }
            if (v.items.isNotEmpty()) {
                Part("What they sell")
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).padding(horizontal = 16.dp, vertical = 6.dp)) {
                    v.items.forEach { i ->
                        Row(Modifier.fillMaxWidth().padding(vertical = 10.dp)) {
                            Text(i.name, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
                            Text(i.price, style = MaterialTheme.typography.titleMedium)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Part(text: String) = Text(text, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 6.dp))
