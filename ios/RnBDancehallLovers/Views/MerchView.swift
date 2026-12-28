import SwiftUI

struct MerchView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var kind = "all"
    @State private var web: WebLink?

    var body: some View {
        let kinds = Array(Set(model.products.map(\.kind))).sorted()
        let priced = model.products.compactMap(\.priceCents)
        let list = model.products.filter { kind == "all" || $0.kind == kind }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Banner(section: "Merch", title: "Official\nmerch",
                       detail: "\(model.products.count) pieces in the official collection\n" + kinds.joined(separator: ", ").capitalized + " · " + (priced.min().map { "From $\($0 / 100)" } ?? "Ask us for prices"),
                       action: "Shop now", icon: "bag", onAction: { web = WebLink(url: URL(string: "\(Media.origin)/shop")!) }) {
                    Slideshow(ids: [463, 24, 36, 485, 55])
                }
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(["all"] + kinds, id: \.self) { k in ChipView(title: k.capitalized, on: kind == k, color: Rdl.purple) { kind = k } }
                    }
                    .padding(.horizontal, 20).padding(.bottom, 14)
                }
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                    ForEach(list) { p in
                        Button { path.append(Route.product(p.id)) } label: {
                            Color.clear.aspectRatio(0.72, contentMode: .fit).overlay { Photo(id: p.photos.first) }
                                .overlay { LinearGradient(colors: [.clear, Rdl.ink.opacity(0.9)], startPoint: .center, endPoint: .bottom) }
                                .overlay(alignment: .topLeading) { Text(p.kind.capitalized).font(.rdl(13, .semibold)).foregroundStyle(Rdl.ink).padding(.horizontal, 11).padding(.vertical, 5).background(Capsule().fill(Rdl.lime)).padding(12) }
                                .overlay(alignment: .bottom) {
                                    HStack(alignment: .bottom, spacing: 8) {
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(p.name).font(.rdl(16, .bold)).lineLimit(3).multilineTextAlignment(.leading)
                                            Text(p.inStock ? p.priceText : "Sold out").font(.rdl(13, .semibold)).opacity(0.85)
                                        }
                                        .foregroundStyle(.white)
                                        Spacer(minLength: 0)
                                        Image(systemName: "plus").font(.system(size: 15, weight: .bold)).foregroundStyle(Rdl.ink).frame(width: 38, height: 38).background(Circle().fill(.white))
                                    }
                                    .padding(14)
                                }
                                .clipShape(RoundedRectangle(cornerRadius: 26))
                        }
                        .accessibilityLabel(p.name)
                    }
                }
                .padding(.horizontal, 16)
            }
            .padding(.bottom, 120)
        }
        .background(Rdl.soft)
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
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
                TopPill(text: "Delivery within 14 days", icon: "bag")
                SidePhotos(photos: p.photos)
                Text(p.name).font(.rdl(25, .heavy)).padding(.top, 16)
                if !p.description.isEmpty { Text(plain(p.description)).font(.rdl(15)).foregroundStyle(Rdl.mute).padding(.top, 8) }
                Facts(items: [("checkmark", "Official merch"), ("mappin", "Delivered to you"), ("arrow.clockwise", "7-day returns"), ("lock", "Safe card payment")])
                Text(p.priceText).font(.rdl(28, .heavy))
                if !p.inStock { Text("Sold out").font(.rdl(14, .bold)).foregroundStyle(Rdl.pink) }
                if !p.sizes.isEmpty {
                    Text("Size").font(.rdl(16, .bold)).padding(.top, 14).padding(.bottom, 8)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(p.sizes, id: \.self) { s in
                                Button(s) { size = s }.font(.rdl(15, .bold)).foregroundStyle(Rdl.ink).padding(.horizontal, 18).padding(.vertical, 11)
                                    .background(Capsule().fill((size ?? p.sizes.first) == s ? Rdl.lime : Rdl.soft))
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
