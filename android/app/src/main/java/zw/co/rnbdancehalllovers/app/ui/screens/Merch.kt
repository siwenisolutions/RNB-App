package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Chat
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.Product
import zw.co.rnbdancehalllovers.app.data.priceLine
import zw.co.rnbdancehalllovers.app.ui.components.*
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

@Composable
fun MerchScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    var kind by rememberSaveable { mutableStateOf("all") }
    val kinds = c.products.map { it.kind }.distinct()
    val list = c.products.filter { kind == "all" || it.kind == kind }
    val scroll = rememberLazyListState()
    LazyColumn(Modifier.fillMaxSize(), state = scroll, contentPadding = PaddingValues(bottom = 130.dp)) {
        item {
            HeroTop(scroll, Hero.MERCH, "Merch", "Official merch", "Wear the night.\n${c.products.size} pieces from R&B Dancehall Lovers.",
                right = { CircleButton(Ic.Bag, "Open the shop", { Links.open(ctx, "${Media.ORIGIN}/shop") }) }) {
                LazyRow(Modifier.weight(1f).layout { m, c -> val more = 16.dp.roundToPx(); val p = m.measure(c.copy(minWidth = c.maxWidth + more, maxWidth = c.maxWidth + more)); layout(c.maxWidth, p.height) { p.place(0, 0) } }, contentPadding = PaddingValues(end = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(listOf("all") + kinds) { k -> HeroButton(if (k == "all") Ic.Grid else Ic.Bag, k.replaceFirstChar { it.uppercase() }, kind == k) { kind = k } }
                }
            }
        }
        if (c.products.isNotEmpty()) item { SectionTitle("Featured", Icons.Outlined.Bolt, Rdl.Hot, sub = "A closer look at the newest pieces") }
        item {
            PictureBanners(c.products.filter { it.photos.isNotEmpty() }.take(5).map { p ->
                Pic(p.photos.first(), Ic.Bag, p.kind.replaceFirstChar { it.uppercase() }, p.name, p.priceLine, "Have a look") { nav.navigate("product/${p.id}") }
            })
        }
        if (c.products.isEmpty()) item { Note("Nothing here yet.") }
        if (list.isNotEmpty()) item { SectionTitle(if (kind == "all") "All pieces" else kind.replaceFirstChar { it.uppercase() }, Ic.Bag, Rdl.Sky, sub = "Tap a piece for photos, sizes and price") }
        items(list.chunked(2), key = { it[0].id }) { two ->
            Row(Modifier.padding(16.dp, 0.dp, 16.dp, 12.dp).height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                two.forEach { p -> ProductCard(vm, p, c.isNew(p), Modifier.weight(1f)) { nav.navigate("product/${p.id}") } }
                if (two.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun ProductCard(vm: AppViewModel, p: Product, isNew: Boolean, modifier: Modifier, onClick: () -> Unit) {
    Column(modifier.fillMaxHeight().clip(RoundedCornerShape(22.dp)).background(Color.White).clickable(onClickLabel = "Open ${p.name}", onClick = onClick).padding(10.dp)) {
        Box { Photo(p.photos.firstOrNull(), Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(14.dp))); ProductMarks(vm, p, isNew) }
        Text(p.name, style = MaterialTheme.typography.titleMedium, fontSize = 15.sp, lineHeight = 19.sp, maxLines = 3, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 9.dp))
        Text(p.priceLine, style = MaterialTheme.typography.bodyMedium, fontSize = 13.5.sp, color = if (p.priceCents != null && p.inStock) Rdl.Ink else Rdl.Mute, modifier = Modifier.padding(top = 3.dp, bottom = 8.dp))
        Spacer(Modifier.weight(1f))
        Box(Modifier.fillMaxWidth().height(44.dp).clip(CircleShape).background(if (p.inStock) Rdl.Lime else Rdl.Line), contentAlignment = Alignment.Center) {
            Text(if (!p.inStock) "Sold out" else if (p.priceCents != null) "Buy" else "Enquire", style = MaterialTheme.typography.labelLarge, fontSize = 14.5.sp)
        }
    }
}

@Composable
fun ProductScreen(vm: AppViewModel, nav: NavController, id: Int) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    val p = c.products.firstOrNull { it.id == id } ?: return
    var size by rememberSaveable { mutableStateOf(p.sizes.firstOrNull()) }
    val canBuy = p.priceCents != null && p.inStock
    ProductSheet(p.photos.firstOrNull(), { nav.popBackStack() }, bar = {
        Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().background(Color.White).navigationBarsPadding().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            val ask = { Links.whatsapp(ctx, "Hi! I would like the ${p.name}" + (size?.let { " in size $it" } ?: "") + ".") }
            if (canBuy) {
                Box(Modifier.size(52.dp).clip(RoundedCornerShape(26.dp)).background(Rdl.Soft).clickable(onClickLabel = "Ask on WhatsApp") { ask() }, contentAlignment = Alignment.Center) { Icon(Icons.Outlined.Chat, "Ask on WhatsApp") }
                LimeButton("Checkout · ${p.priceLine}", Icons.Outlined.Lock, { Links.open(ctx, "${Media.ORIGIN}/shop?item=${p.id}") }, Modifier.weight(1f).height(52.dp))
            } else LimeButton("Ask on WhatsApp", Icons.Outlined.Chat, { ask() }, Modifier.weight(1f).height(52.dp))
        }
    }) {
        SidePhotos(p.photos)
        Text(p.name, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 16.dp))
        if (p.description.isNotBlank()) Text(plain(p.description), style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute, modifier = Modifier.padding(top = 8.dp))
        Facts(listOf(Icons.Outlined.Check to "Official merch", Icons.Outlined.Place to "Delivered in 14 days", Icons.Outlined.Refresh to "7-day returns", Icons.Outlined.Lock to "Safe card payment"))
        Text(p.priceLine, style = MaterialTheme.typography.headlineSmall)
        if (p.sizes.isNotEmpty()) {
            Text("Size", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 14.dp, bottom = 8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(p.sizes) { s -> Box(Modifier.clip(RoundedCornerShape(22.dp)).background(if (size == s) Rdl.Yellow else Rdl.Soft).clickable { size = s }.padding(horizontal = 18.dp, vertical = 11.dp)) { Text(s, style = MaterialTheme.typography.labelLarge) } }
            }
        }
    }
}
