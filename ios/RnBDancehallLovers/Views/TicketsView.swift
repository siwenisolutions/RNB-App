import SwiftUI

struct TicketsView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var mine = false
    @State private var country = "all"
    @State private var web: WebLink?

    var body: some View {
        let next = model.next
        let list = model.upcoming.filter { country == "all" || $0.country == country }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Banner(section: "Tickets", title: mine ? "Your\ntickets" : "Your next\nnight out",
                       detail: mine ? "Tickets bought on Megaticket are sent to your email and phone." : next.map { "\($0.name)\n\(Fmt.day($0.start)) · \($0.venue)" } ?? "New dates are on the way.",
                       action: (!mine && next != nil) ? "Get tickets" : nil, icon: "ticket",
                       onAction: { if let next { path.append(Route.event(next.id)) } },
                       background: { Slideshow(ids: [48, 55, 42, 472, 30]) },
                       trailing: { CircleButton(icon: "ticket", label: mine ? "Buy tickets" : "My tickets") { mine.toggle() } })
                HStack(spacing: 20) {
                    ForEach([false, true], id: \.self) { m in
                        Button(m ? "My tickets" : "Buy") { mine = m }.font(.rdl(16, .bold)).foregroundStyle(mine == m ? Rdl.ink : Rdl.mute)
                    }
                }
                .padding(.horizontal, 20)
                if mine {
                    VStack(spacing: 10) {
                        Image(systemName: "ticket").font(.system(size: 28)).frame(width: 72, height: 72).background(Circle().fill(.white))
                        Text("No tickets here yet").font(.rdl(16, .bold))
                        Text("Tickets are sold on Megaticket. Your ticket and QR code arrive by email and SMS from Megaticket.")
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
                        VStack(spacing: 0) {
                            EventCard(event: e).onTapGesture { path.append(Route.event(e.id)) }
                            if e.onSale && !e.soldOut {
                                LimeButton(title: "Pay now", icon: "ticket", full: true) {
                                    if let u = URL(string: e.ticketUrl) { web = WebLink(url: u) }
                                }
                                .padding(.horizontal, 20).padding(.bottom, 8)
                            }
                        }
                    }
                }
            }
            .padding(.bottom, 120)
        }
        .background(Rdl.soft)
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
    }
}

struct EventView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    let id: Int
    @State private var web: WebLink?

    var body: some View {
        if let e = model.all.first(where: { $0.id == id }) {
            ZStack(alignment: .bottom) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 0) {
                        ZStack(alignment: .top) {
                            Photo(id: e.flyers.first ?? e.cover, small: false).frame(height: 420)
                            HStack {
                                CircleButton(icon: "chevron.left", label: "Back") { dismiss() }
                                Spacer()
                                ShareLink(item: URL(string: "\(Media.origin)/events/\(e.id)")!, message: Text("\(e.name), \(Fmt.day(e.start)) at \(e.venue)")) {
                                    Image(systemName: "square.and.arrow.up").foregroundStyle(Rdl.ink).frame(width: 44, height: 44).background(Circle().fill(.white))
                                }
                                .accessibilityLabel("Share")
                            }
                            .padding(.horizontal, 16).padding(.top, 60)
                        }
                        VStack(alignment: .leading, spacing: 10) {
                            Text(e.name).font(.rdl(30, .heavy))
                            HStack(spacing: 8) {
                                tag(Fmt.day(e.start), Rdl.pink); tag(Fmt.time(e.start), Rdl.soft)
                                if e.past { tag("Past event", Rdl.soft) }
                            }
                            Text("\(e.venue), \(e.city)").font(.rdl(15)).foregroundStyle(Rdl.mute)
                            if !e.tiers.isEmpty && !e.past {
                                Text("Tickets").font(.rdl(20, .bold)).padding(.top, 10)
                                ForEach(e.tiers, id: \.self) { t in
                                    HStack {
                                        VStack(alignment: .leading) {
                                            Text(t.name ?? "").font(.rdl(16, .bold))
                                            if let n = t.note, !n.isEmpty { Text(n).font(.rdl(14)).foregroundStyle(Rdl.mute) }
                                        }
                                        Spacer()
                                        Text(t.soldOut == true ? "Sold out" : t.price.map { "\(t.currency ?? "USD") \($0 == $0.rounded() ? String(Int($0)) : String(format: "%.2f", $0))" } ?? "")
                                            .font(.rdl(16, .heavy)).foregroundStyle(t.soldOut == true ? Rdl.mute : Rdl.ink)
                                    }
                                    .padding(16).background(RoundedRectangle(cornerRadius: 20).fill(Rdl.soft))
                                }
                            }
                            if !e.about.isEmpty {
                                Text("About").font(.rdl(20, .bold)).padding(.top, 10)
                                Text(e.about.trimmingCharacters(in: .whitespacesAndNewlines)).font(.rdl(15))
                            }
                            if !e.photos.isEmpty {
                                Text("Photos (\(e.photoCount))").font(.rdl(20, .bold)).padding(.top, 10)
                                ScrollView(.horizontal, showsIndicators: false) {
                                    LazyHStack(spacing: 8) { ForEach(e.photos.prefix(30), id: \.self) { Photo(id: $0).frame(width: 120, height: 150).clipShape(RoundedRectangle(cornerRadius: 18)) } }
                                }
                            }
                        }
                        .padding(20)
                    }
                    .padding(.bottom, 120)
                }
                HStack(spacing: 10) {
                    Button { openURL(URL(string: "https://maps.apple.com/?daddr=\(e.lat),\(e.lng)&q=\(e.venue.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")")!) } label: {
                        Image(systemName: "arrow.triangle.turn.up.right.diamond").foregroundStyle(Rdl.ink).frame(width: 52, height: 52).background(Circle().fill(Rdl.soft))
                    }
                    .accessibilityLabel("Directions")
                    if e.onSale {
                        LimeButton(title: e.soldOut ? "See on Megaticket" : "Get tickets", icon: "ticket", full: true) { if let u = URL(string: e.ticketUrl) { web = WebLink(url: u) } }
                    } else {
                        LimeButton(title: e.past ? "Photos from the night" : "Tickets not on sale yet", icon: nil, full: true) {}
                            .disabled(true).opacity(e.past ? 1 : 0.6)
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

    private func tag(_ s: String, _ c: Color) -> some View {
        Text(s).font(.rdl(13, .semibold)).padding(.horizontal, 12).padding(.vertical, 6).background(Capsule().fill(c))
    }
}
