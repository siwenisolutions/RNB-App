import SwiftUI

struct TicketsView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var mine = false
    @State private var country = "all"

    var body: some View {
        let next = model.next
        let list = model.upcoming.filter { country == "all" || $0.country == country }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Banner(section: "Tickets", title: mine ? "Your\ntickets" : "Your next\nnight out",
                       detail: mine ? "Your QR ticket is sent to you after checkout." : next.map { "\($0.name)\n\(Fmt.day($0.start)) · \($0.venue)" } ?? "New dates are on the way.",
                       action: (!mine && next != nil) ? "Get tickets" : nil, icon: "ticket",
                       onAction: { if let next { path.append(Route.event(next.id)) } },
                       background: { Slideshow(ids: [48, 55, 42, 472, 30]) },
                       trailing: { CircleButton(icon: "ticket", label: mine ? "Tickets on sale" : "My tickets") { mine.toggle() } })
                HStack(spacing: 20) {
                    ForEach([false, true], id: \.self) { m in
                        Button(m ? "My tickets" : "Tickets") { mine = m }.font(.rdl(16, .bold)).foregroundStyle(mine == m ? Rdl.ink : Rdl.mute)
                    }
                }
                .padding(.horizontal, 20)
                if mine {
                    VStack(spacing: 10) {
                        Image(systemName: "ticket").font(.system(size: 28)).frame(width: 72, height: 72).background(Circle().fill(.white))
                        Text("No tickets here yet").font(.rdl(16, .bold))
                        Text("Tickets are sold on our website, which opens inside the app. Your ticket and QR code are sent to you after checkout.")
                            .font(.rdl(14)).foregroundStyle(Rdl.mute).multilineTextAlignment(.center)
                    }
                    .frame(maxWidth: .infinity).padding(32)
                } else {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach([("all", "All"), ("ZW", "Zimbabwe"), ("ZA", "South Africa"), ("GB", "UK")], id: \.0) { item in
                                ChipView(title: item.1, on: country == item.0) { country = item.0 }
                            }
                        }
                        .padding(.horizontal, 20).padding(.vertical, 14)
                    }
                    Text("\(list.count) upcoming event\(list.count == 1 ? "" : "s")").font(.rdl(13, .semibold)).foregroundStyle(Rdl.mute).padding(.horizontal, 22)
                    ForEach(list) { e in
                        EventCard(event: e).onTapGesture { path.append(Route.event(e.id)) }
                    }
                }
            }
            .padding(.bottom, 120)
        }
        .background(Rdl.soft)
    }
}

struct EventView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    let id: Int
    @State private var web: WebLink?
    @State private var more = false

    var body: some View {
        if let e = model.all.first(where: { $0.id == id }) {
            ProductSheet(behind: e.cover) {
                ShareLink(item: URL(string: "\(Media.origin)/events/\(e.id)")!, message: Text("\(e.name), \(Fmt.day(e.start)) at \(e.venue)")) {
                    Image(systemName: "square.and.arrow.up").foregroundStyle(Rdl.ink).frame(width: 44, height: 44).background(Circle().fill(.white))
                }
                .accessibilityLabel("Share")
            } bar: {
                Button { openURL(URL(string: "https://maps.apple.com/?daddr=\(e.lat),\(e.lng)&q=\(e.venue.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")")!) } label: {
                    Image(systemName: "arrow.triangle.turn.up.right.diamond").foregroundStyle(Rdl.ink).frame(width: 52, height: 52).background(Circle().fill(Rdl.soft))
                }
                .accessibilityLabel("Directions")
                if e.onSale {
                    LimeButton(title: e.soldOut ? "Sold out" : e.reserve ? "Reserve my ticket" : "Checkout", icon: e.soldOut ? "ticket" : "lock", full: true) { if let u = URL(string: e.ticketUrl) { web = WebLink(url: u) } }
                } else {
                    LimeButton(title: e.past ? "Photos from the night" : "Tickets not on sale yet", icon: nil, full: true) {}
                        .disabled(true).opacity(e.past ? 1 : 0.6)
                }
            } content: {
                TopPill(text: e.past ? "Past event" : "\(Fmt.day(e.start)) · \(Fmt.time(e.start))", icon: "ticket")
                SidePhotos(photos: e.flyers + e.photos)
                Text(e.name).font(.rdl(25, .heavy)).padding(.top, 16)
                if !e.about.isEmpty {
                    Text(plain(e.about)).font(.rdl(15)).foregroundStyle(Rdl.mute).lineLimit(more ? nil : 4).padding(.top, 8).onTapGesture { more.toggle() }
                }
                Facts(items: [("mappin", e.venue), ("calendar", Fmt.day(e.start)), ("clock", Fmt.time(e.start)), ("ticket", "QR code entry")])
                if !e.tiers.isEmpty && !e.past { tiers(e) }
                if !e.photos.isEmpty {
                    Text("Photos (\(e.photoCount))").font(.rdl(17, .bold)).padding(.top, 20).padding(.bottom, 10)
                    ScrollView(.horizontal, showsIndicators: false) {
                        LazyHStack(spacing: 8) { ForEach(e.photos.prefix(30), id: \.self) { Photo(id: $0).frame(width: 120, height: 150).clipShape(RoundedRectangle(cornerRadius: 18)) } }
                    }
                }
            }
            .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
        } else {
            ProgressView()
        }
    }

    private func money(_ t: ApiTier) -> String {
        guard let a = t.amount else { return "" }
        let sign = (t.currency ?? "USD") == "USD" ? "$" : "\(t.currency ?? "") "
        return sign + (a == a.rounded() ? String(Int(a)) : String(format: "%.2f", a))
    }

    @ViewBuilder private func tiers(_ e: Event) -> some View {
        if let low = e.tiers.filter({ $0.soldOut != true && $0.amount != nil }).min(by: { $0.amount! < $1.amount! }) {
            Text("From \(money(low))").font(.rdl(28, .heavy))
        }
        Text("Tickets").font(.rdl(16, .bold)).padding(.top, 14)
        ForEach(e.tiers, id: \.self) { t in
            HStack {
                VStack(alignment: .leading) {
                    Text(t.name ?? "").font(.rdl(16, .bold))
                    if let n = t.note, !n.isEmpty { Text(n).font(.rdl(14)).foregroundStyle(Rdl.mute) }
                }
                Spacer()
                Text(t.soldOut == true ? "Sold out" : money(t)).font(.rdl(16, .heavy)).foregroundStyle(t.soldOut == true ? Rdl.mute : Rdl.ink)
            }
            .padding(14).background(RoundedRectangle(cornerRadius: 18).fill(Rdl.soft)).padding(.top, 8)
        }
    }
}
