package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Chat
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.ShoppingBag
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import zw.co.rnbdancehalllovers.app.AppViewModel
import zw.co.rnbdancehalllovers.app.data.Media
import zw.co.rnbdancehalllovers.app.data.Product
import zw.co.rnbdancehalllovers.app.ui.components.Banner
import zw.co.rnbdancehalllovers.app.ui.components.Chip
import zw.co.rnbdancehalllovers.app.ui.components.Facts
import zw.co.rnbdancehalllovers.app.ui.components.LimeButton
import zw.co.rnbdancehalllovers.app.ui.components.ProductSheet
import zw.co.rnbdancehalllovers.app.ui.components.SidePhotos
import zw.co.rnbdancehalllovers.app.ui.components.TopPill
import zw.co.rnbdancehalllovers.app.ui.components.plain
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.Slideshow
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

private fun price(p: Product) = p.priceCents?.let { "$" + "%.2f".format(it / 100.0).removeSuffix(".00") } ?: "Ask for the price"

@Composable
fun MerchScreen(vm: AppViewModel, nav: NavController) {
    val c by vm.content.collectAsState()
    val ctx = LocalContext.current
    var kind by rememberSaveable { mutableStateOf("all") }
    val kinds = c.products.map { it.kind }.distinct()
    val priced = c.products.mapNotNull { it.priceCents }
    val list = c.products.filter { kind == "all" || it.kind == kind }
    LazyVerticalGrid(GridCells.Fixed(2), Modifier.fillMaxSize().background(Rdl.Soft), contentPadding = PaddingValues(bottom = 120.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item(span = { GridItemSpan(2) }) {
            Banner(
                section = "Merch",
                title = "Official\nmerch",
                detail = "${c.products.size} pieces in the official collection\n" +
                    kinds.joinToString(", ").replaceFirstChar { it.uppercase() } + " · " + (priced.minOrNull()?.let { "From $" + it / 100 } ?: "Ask us for prices"),
                action = "Shop now", actionIcon = Icons.Outlined.ShoppingBag,
                onAction = { Links.open(ctx, "${Media.ORIGIN}/shop") },
                background = { Slideshow(listOf(463, 24, 36, 485, 55), Modifier.fillMaxSize()) },
            )
        }
        item(span = { GridItemSpan(2) }) {
            LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("all") + kinds) { k -> Chip(k.replaceFirstChar { it.uppercase() }, kind == k, Rdl.Purple) { kind = k } }
            }
        }
        items(list, key = { it.id }) { p ->
            Box(Modifier.padding(horizontal = 6.dp).aspectRatio(0.72f).clip(RoundedCornerShape(26.dp)).clickable { nav.navigate("product/${p.id}") }) {
                Photo(p.photos.firstOrNull(), Modifier.fillMaxSize())
                Box(Modifier.fillMaxSize().background(androidx.compose.ui.graphics.Brush.verticalGradient(0.45f to Color.Transparent, 1f to Color(0xE60A0A0F))))
                Box(Modifier.padding(12.dp).clip(RoundedCornerShape(14.dp)).background(Rdl.Lime).padding(horizontal = 11.dp, vertical = 5.dp)) { Text(p.kind.replaceFirstChar { it.uppercase() }, style = MaterialTheme.typography.labelMedium) }
                Row(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.Bottom) {
                    Column(Modifier.weight(1f)) {
                        Text(p.name, color = Color.White, style = MaterialTheme.typography.titleMedium, maxLines = 3, overflow = TextOverflow.Ellipsis)
                        Text(if (p.inStock) price(p) else "Sold out", color = Color.White.copy(alpha = .85f), style = MaterialTheme.typography.labelMedium)
                    }
                    Box(Modifier.size(38.dp).clip(RoundedCornerShape(19.dp)).background(Color.White), contentAlignment = Alignment.Center) { Icon(Icons.Outlined.Add, "Open ${p.name}", Modifier.size(20.dp)) }
                }
            }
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
                LimeButton("Checkout · ${price(p)}", Icons.Outlined.Lock, { Links.open(ctx, "${Media.ORIGIN}/shop?item=${p.id}") }, Modifier.weight(1f).height(52.dp))
            } else LimeButton("Ask on WhatsApp", Icons.Outlined.Chat, { ask() }, Modifier.weight(1f).height(52.dp))
        }
    }) {
        TopPill("Delivery within 14 days", Icons.Outlined.ShoppingBag)
        SidePhotos(p.photos)
        Text(p.name, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 16.dp))
        if (p.description.isNotBlank()) Text(plain(p.description), style = MaterialTheme.typography.bodyLarge, color = Rdl.Mute, modifier = Modifier.padding(top = 8.dp))
        Facts(listOf(Icons.Outlined.Check to "Official merch", Icons.Outlined.Place to "Delivered to you", Icons.Outlined.Refresh to "7-day returns", Icons.Outlined.Lock to "Safe card payment"))
        Text(price(p), style = MaterialTheme.typography.headlineSmall)
        if (!p.inStock) Text("Sold out", style = MaterialTheme.typography.labelLarge, color = Rdl.Pink)
        if (p.sizes.isNotEmpty()) {
            Text("Size", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 14.dp, bottom = 8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(p.sizes) { s -> Box(Modifier.clip(RoundedCornerShape(22.dp)).background(if (size == s) Rdl.Lime else Rdl.Soft).clickable { size = s }.padding(horizontal = 18.dp, vertical = 11.dp)) { Text(s, style = MaterialTheme.typography.labelLarge) } }
            }
        }
    }
}
