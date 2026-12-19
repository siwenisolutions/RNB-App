package zw.co.rnbdancehalllovers.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.outlined.Chat
import androidx.compose.material.icons.outlined.ShoppingBag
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
import zw.co.rnbdancehalllovers.app.ui.components.CircleButton
import zw.co.rnbdancehalllovers.app.ui.components.LimeButton
import zw.co.rnbdancehalllovers.app.ui.components.Photo
import zw.co.rnbdancehalllovers.app.ui.components.Slideshow
import zw.co.rnbdancehalllovers.app.ui.theme.Rdl
import zw.co.rnbdancehalllovers.app.util.Links

private fun price(p: Product) = p.priceCents?.let { "$" + "%.2f".format(it / 100.0).removeSuffix(".00") } ?: "Price coming soon"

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
                    kinds.joinToString(", ").replaceFirstChar { it.uppercase() } + " · " + (priced.minOrNull()?.let { "From $" + it / 100 } ?: "Prices coming soon"),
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
            Column(Modifier.padding(horizontal = 6.dp).clip(RoundedCornerShape(26.dp)).background(Color.White)) {
                Column(Modifier.clickable { nav.navigate("product/${p.id}") }) {
                    Photo(p.photos.firstOrNull(), Modifier.fillMaxWidth().aspectRatio(0.82f))
                    Column(Modifier.padding(12.dp)) {
                        Text(p.name, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        Text(price(p), style = MaterialTheme.typography.labelMedium, color = Rdl.Mute)
                    }
                }
                if (p.priceCents != null && p.inStock) {
                    LimeButton("Pay now", Icons.Outlined.ShoppingBag, { Links.open(ctx, "${Media.ORIGIN}/shop?item=${p.id}") },
                        Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 12.dp))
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
    val pager = rememberPagerState { p.photos.size.coerceAtLeast(1) }
    Box(Modifier.fillMaxSize().background(Color.White)) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(bottom = 120.dp)) {
            Box(Modifier.fillMaxWidth().aspectRatio(0.9f)) {
                HorizontalPager(pager, Modifier.fillMaxSize()) { i -> Photo(p.photos.getOrNull(i), Modifier.fillMaxSize(), small = false, tint = Rdl.Soft) }
                Row(Modifier.statusBarsPadding().padding(16.dp)) { CircleButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", { nav.popBackStack() }) }
            }
            Column(Modifier.padding(20.dp)) {
                Text(p.name, style = MaterialTheme.typography.headlineSmall)
                Spacer(Modifier.height(6.dp))
                Text(price(p), style = MaterialTheme.typography.titleLarge, color = if (p.priceCents != null) Rdl.Ink else Rdl.Mute)
                if (!p.inStock) Text("Out of stock", style = MaterialTheme.typography.labelMedium, color = Rdl.Pink)
                if (p.sizes.isNotEmpty()) {
                    Spacer(Modifier.height(16.dp)); Text("Size", style = MaterialTheme.typography.titleMedium); Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { p.sizes.forEach { s -> Chip(s, size == s, Rdl.Lime) { size = s } } }
                }
                if (p.description.isNotBlank()) { Spacer(Modifier.height(16.dp)); Text(p.description, style = MaterialTheme.typography.bodyLarge) }
                Spacer(Modifier.height(16.dp))
                Text("Orders and payments go through the official RnB Dancehall Lovers shop.", style = MaterialTheme.typography.bodyMedium, color = Rdl.Mute)
            }
        }
        Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().fillMaxWidth().background(Color.White).padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.size(52.dp).clip(RoundedCornerShape(26.dp)).background(Rdl.Soft).clickable(onClickLabel = "Ask on WhatsApp") {
                Links.whatsapp(ctx, "Hi! I would like the ${p.name}" + (size?.let { " in size $it" } ?: "") + ".")
            }, contentAlignment = Alignment.Center) { androidx.compose.material3.Icon(Icons.Outlined.Chat, "Ask on WhatsApp") }
            LimeButton(if (p.priceCents != null && p.inStock) "Buy on the official shop" else "See it on the official shop", Icons.Outlined.ShoppingBag,
                { Links.open(ctx, "${Media.ORIGIN}/shop?item=${p.id}") }, Modifier.weight(1f).height(52.dp))
        }
    }
}
