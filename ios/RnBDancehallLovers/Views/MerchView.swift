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
                       detail: "\(model.products.count) pieces in the official collection\n" + kinds.joined(separator: ", ").capitalized + " · " + (priced.min().map { "From $\($0 / 100)" } ?? "Prices coming soon"),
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
                        let pay = p.priceCents != nil && p.inStock
                        VStack(alignment: .leading, spacing: 2) {
                            Button { path.append(Route.product(p.id)) } label: {
                                VStack(alignment: .leading, spacing: 2) {
                                    Photo(id: p.photos.first).aspectRatio(0.82, contentMode: .fit)
                                    Text(p.name).font(.rdl(16, .bold)).lineLimit(2).padding(.horizontal, 12).padding(.top, 8)
                                    Text(p.priceText).font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 12).padding(.bottom, pay ? 8 : 12)
                                }
                                .foregroundStyle(Rdl.ink)
                            }
                            if pay {
                                LimeButton(title: "Pay now", icon: "bag", full: true) {
                                    web = WebLink(url: URL(string: "\(Media.origin)/shop?item=\(p.id)")!)
                                }
                                .padding(.horizontal, 12).padding(.bottom, 12)
                            }
                        }
                        .background(.white).clipShape(RoundedRectangle(cornerRadius: 26))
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
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    let id: Int
    @State private var size: String?
    @State private var web: WebLink?

    var body: some View {
        if let p = model.products.first(where: { $0.id == id }) {
            ZStack(alignment: .bottom) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 0) {
                        ZStack(alignment: .topLeading) {
                            TabView {
                                ForEach(p.photos, id: \.self) { Photo(id: $0, small: false) }
                            }
                            .tabViewStyle(.page)
                            .aspectRatio(0.9, contentMode: .fit)
                            CircleButton(icon: "chevron.left", label: "Back") { dismiss() }.padding(.horizontal, 16).padding(.top, 60)
                        }
                        VStack(alignment: .leading, spacing: 8) {
                            Text(p.name).font(.rdl(22, .heavy))
                            Text(p.priceText).font(.rdl(20, .bold)).foregroundStyle(p.priceCents == nil ? Rdl.mute : Rdl.ink)
                            if !p.inStock { Text("Out of stock").font(.rdl(13, .semibold)).foregroundStyle(Rdl.pink) }
                            if !p.sizes.isEmpty {
                                Text("Size").font(.rdl(16, .bold)).padding(.top, 8)
                                HStack(spacing: 8) { ForEach(p.sizes, id: \.self) { s in ChipView(title: s, on: (size ?? p.sizes.first) == s, color: Rdl.lime) { size = s } } }
                            }
                            if !p.description.isEmpty { Text(p.description).font(.rdl(15)).padding(.top, 8) }
                            Text("Orders and payments go through the official RnB Dancehall Lovers shop.").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.top, 8)
                        }
                        .padding(20)
                    }
                    .padding(.bottom, 120)
                }
                HStack(spacing: 10) {
                    Button {
                        let msg = "Hi! I would like the \(p.name)" + ((size ?? p.sizes.first).map { " in size \($0)" } ?? "") + "."
                        openURL(URL(string: "https://wa.me/263771674200?text=" + (msg.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""))!)
                    } label: {
                        Image(systemName: "bubble.left").foregroundStyle(Rdl.ink).frame(width: 52, height: 52).background(Circle().fill(Rdl.soft))
                    }
                    .accessibilityLabel("Ask on WhatsApp")
                    LimeButton(title: p.priceCents != nil && p.inStock ? "Buy on the official shop" : "See it on the official shop", icon: "bag", full: true) {
                        web = WebLink(url: URL(string: "\(Media.origin)/shop?item=\(p.id)")!)
                    }
                }
                .padding(16).background(.white)
            }
            .ignoresSafeArea(edges: .top)
            .background(.white)
            .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
        } else {
            ProgressView()
        }
    }
}
