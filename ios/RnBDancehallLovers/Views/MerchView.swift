import SwiftUI

struct MerchView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var kind = "all"
    @State private var web: WebLink?

    var body: some View {
        let kinds = Array(Set(model.products.map(\.kind))).sorted()
        let list = model.products.filter { kind == "all" || $0.kind == kind }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                HeroTop(photo: Hero.merch, name: "Merch", title: "Official merch", line: "Wear the night.\n\(model.products.count) pieces from R&B Dancehall Lovers.") {
                    CircleButton(icon: "bag", label: "Open the shop") { web = WebLink(url: URL(string: "\(Media.origin)/shop")!) }
                } buttons: {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(["all"] + kinds, id: \.self) { k in HeroButton(icon: k == "all" ? "square.grid.2x2" : "bag", label: k.capitalized, on: kind == k, wide: false) { kind = k } }
                        }
                        .padding(.trailing, 16)
                    }
                    .padding(.trailing, -16)
                }
                if !model.products.isEmpty { SectionTitle(title: "Featured", icon: "bolt", tint: Rdl.hot, sub: "A closer look at the newest pieces") }
                PictureBanners(pics: banners)
                if !list.isEmpty { SectionTitle(title: kind == "all" ? "All pieces" : kind.capitalized, icon: "bag", tint: Rdl.sky, sub: "Tap a piece for photos, sizes and price") }
                if model.products.isEmpty { Note(text: "Nothing here yet.") }
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 12, alignment: .top), GridItem(.flexible(), spacing: 12, alignment: .top)], spacing: 12) {
                    ForEach(list) { p in Button { path.append(Route.product(p.id)) } label: { ProductCard(product: p) }.accessibilityLabel(p.name).overlay(alignment: .top) { ProductMarks(product: p).padding(10) } }
                }
                .padding(.horizontal, 16)
            }
            .padding(.bottom, 130)
        }
        .background(Rdl.page)
        .refreshable { await model.refresh() }
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
    }

    private var banners: [Pic] {
        model.products.filter { !$0.photos.isEmpty }.prefix(5).map { p in
            Pic(photo: p.photos.first, icon: "bag", tag: p.kind.capitalized, title: p.name, line: p.inStock ? p.priceText : "Sold out", button: "Have a look") { path.append(Route.product(p.id)) }
        }
    }
}

struct ProductCard: View {
    let product: Product
    var body: some View {
        let p = product
        VStack(alignment: .leading, spacing: 3) {
            Color.clear.aspectRatio(1, contentMode: .fit).overlay { Photo(id: p.photos.first) }.clipShape(RoundedRectangle(cornerRadius: 14)).padding(.bottom, 6)
            Text(p.name).font(.rdl(15, .bold)).lineLimit(2, reservesSpace: true).multilineTextAlignment(.leading)
            Text(p.inStock ? p.priceText : "Sold out").font(.rdl(13.5)).foregroundStyle(p.priceCents != nil && p.inStock ? Rdl.ink : Rdl.mute)
            Text(!p.inStock ? "Sold out" : p.priceCents != nil ? "Buy" : "Enquire").font(.rdl(14.5, .bold))
                .frame(maxWidth: .infinity, minHeight: 44).background(Capsule().fill(p.inStock ? Rdl.lime : Rdl.line)).padding(.top, 6)
        }
        .foregroundStyle(Rdl.ink).padding(10).background(RoundedRectangle(cornerRadius: 22).fill(.white))
    }
}

struct ProductView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    let id: Int
    @State private var size: String?
    @State private var web: WebLink?

    var body: some View {
        if let p = model.products.first(where: { $0.id == id }) {
            let canBuy = p.priceCents != nil && p.inStock
            ProductSheet(behind: p.photos.first) {
                EmptyView()
            } bar: {
                if canBuy {
                    Button { ask(p) } label: {
                        Image(systemName: "bubble.left").foregroundStyle(Rdl.ink).frame(width: 52, height: 52).background(Circle().fill(Rdl.soft))
                    }
                    .accessibilityLabel("Ask on WhatsApp")
                    LimeButton(title: "Checkout · \(p.priceText)", icon: "lock", full: true) { web = WebLink(url: URL(string: "\(Media.origin)/shop?item=\(p.id)")!) }
                } else {
                    LimeButton(title: "Ask on WhatsApp", icon: "bubble.left", full: true) { ask(p) }
                }
            } content: {
                SidePhotos(photos: p.photos)
                Text(p.name).font(.rdl(25, .heavy)).padding(.top, 16)
                if !p.description.isEmpty { Text(plain(p.description)).font(.rdl(15)).foregroundStyle(Rdl.mute).padding(.top, 8) }
                Facts(items: [("checkmark", "Official merch"), ("mappin", "Delivered in 14 days"), ("arrow.clockwise", "7-day returns"), ("lock", "Safe card payment")])
                Text(p.inStock ? p.priceText : "Sold out").font(.rdl(28, .heavy))
                if !p.sizes.isEmpty {
                    Text("Size").font(.rdl(16, .bold)).padding(.top, 14).padding(.bottom, 8)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(p.sizes, id: \.self) { s in
                                Button(s) { size = s }.font(.rdl(15, .bold)).foregroundStyle(Rdl.ink).padding(.horizontal, 18).padding(.vertical, 11)
                                    .background(Capsule().fill((size ?? p.sizes.first) == s ? Rdl.yellow : Rdl.soft))
                            }
                        }
                    }
                }
            }
            .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
        } else {
            ProgressView()
        }
    }

    private func ask(_ p: Product) {
        let msg = "Hi! I would like the \(p.name)" + ((size ?? p.sizes.first).map { " in size \($0)" } ?? "") + "."
        openURL(URL(string: "https://wa.me/263771674200?text=" + (msg.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""))!)
    }
}
