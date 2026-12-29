import SwiftUI

struct TicketsView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @Binding var tab: Tab
    @State private var mine = false

    var body: some View {
        let list = model.upcoming
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                let e = model.next
                HeroTop(photo: Hero.tickets, title: mine ? "Your tickets" : "Your next night out",
                        line: mine ? "Your QR code is sent to you\nafter checkout." : e.map { "\($0.name)\n\(Fmt.day($0.start)) · \($0.venue)" } ?? "New dates are on the way.") {
                    CircleButton(icon: "person", label: "My profile") { tab = .profile }
                } buttons: {
                    HeroButton(icon: "ticket", label: "What’s on", on: !mine) { mine = false }
                    HeroButton(icon: "person", label: "My tickets", on: mine) { mine = true }
                    HeroGo(icon: "map", label: "Map") { tab = .map }
                }
                if !mine, !list.isEmpty { SectionTitle(title: "On sale now", icon: "ticket", sub: "Tap a night for the details and prices") }
                if mine {
                    VStack(spacing: 10) {
                        Image(systemName: "ticket").font(.system(size: 26)).frame(width: 72, height: 72).background(Circle().fill(.white))
                        Text("No tickets here yet").font(.rdl(16, .bold))
                        Text("Tickets are sold on our website, which opens inside the app. Your ticket and QR code are sent to you after checkout.")
                            .font(.rdl(14)).foregroundStyle(Rdl.mute).multilineTextAlignment(.center)
                    }
                    .frame(maxWidth: .infinity).padding(32)
                } else if list.isEmpty { Note(text: "No tickets are on sale right now.") }
                else if list.count == 1 { EventCard(event: list[0], big: true) { path.append(Route.event(list[0].id)) }.padding(.horizontal, 16) }
                else {
                    LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                        ForEach(list) { e in EventCard(event: e) { path.append(Route.event(e.id)) } }
                    }
                    .padding(.horizontal, 16)
                }
                if !mine { VendorsSection(path: $path, tickets: true) }
            }
            .padding(.bottom, 130)
        }
        .startsAtFootInTests()
        .background(Rdl.page)
        .refreshable { await model.refresh() }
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
                    RoundIcon(icon: "square.and.arrow.up")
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

    @ViewBuilder private func tiers(_ e: Event) -> some View {
        if let low = e.tiers.filter({ $0.soldOut != true && $0.amount != nil }).min(by: { $0.amount! < $1.amount! }) {
            Text("From \(low.money)").font(.rdl(28, .heavy))
        }
        Text("Tickets").font(.rdl(16, .bold)).padding(.top, 14)
        ForEach(e.tiers, id: \.self) { t in
            HStack {
                VStack(alignment: .leading) {
                    Text(t.name ?? "").font(.rdl(16, .bold))
                    if let n = t.note, !n.isEmpty { Text(n).font(.rdl(14)).foregroundStyle(Rdl.mute) }
                }
                Spacer()
                Text(t.soldOut == true ? "Sold out" : t.money).font(.rdl(16, .heavy)).foregroundStyle(t.soldOut == true ? Rdl.mute : Rdl.ink)
            }
            .padding(14).background(RoundedRectangle(cornerRadius: 18).fill(Rdl.soft)).padding(.top, 8)
        }
    }
}
