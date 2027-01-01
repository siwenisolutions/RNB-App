import SwiftUI

struct HomeView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    @Binding var path: NavigationPath
    @Binding var tab: Tab
    @State private var q = ""

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                let e = model.next
                HeroTop(photo: Hero.home, title: (e.map { "\($0.city)? " } ?? "") + "Say less.", line: e.map { "\($0.name)\n\(Fmt.day($0.start)) · \($0.venue)" } ?? "New dates are on the way.") {
                    CircleButton(icon: "person", label: "My profile") { tab = .profile }
                } buttons: {
                    HeroButton(icon: "ticket", label: e == nil ? "See tickets" : "Get tickets", on: true) { if let e { path.append(Route.event(e.id)) } else { tab = .tickets } }
                    HeroButton(icon: "camera", label: "See photos", on: false) { feed("posts") }
                    HeroGo(icon: "map", label: "Map") { tab = .map }
                }
                SectionTitle(title: "Search", icon: "magnifyingglass", sub: "Look up an event, a venue or a city")
                SearchBar(text: $q, hint: "Search events and venues").padding(.horizontal, 16)
                SectionTitle(title: "Find your night", icon: "sparkles", sub: "Jump straight to a section")
                shortcuts
                SectionTitle(title: "Right now", icon: "bolt", sub: "The latest from us, swipe for more")
                PictureBanners(pics: banners)
                SectionTitle(title: "What’s on", icon: "ticket", sub: "Nights you can get tickets for") { tab = .tickets }
                events
                more
            }
            .padding(.bottom, 130)
        }
        .background(Rdl.page)
        .refreshable { await model.refresh() }
    }

    private func feed(_ view: String) { model.feedView = view; tab = .feed }

    private var shortcuts: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 0) {
                shortcut(0, "Tickets", "ticket") { tab = .tickets }
                shortcut(1, "Reels", "play.circle") { feed("reels") }
                shortcut(2, "Music", "music.note") { feed("music") }
                shortcut(3, "Merch", "bag") { tab = .merch }
                shortcut(4, "Photos", "camera") { path.append(Route.official) }
                shortcut(5, "Map", "map") { tab = .map }
            }
            .padding(.horizontal, 10)
        }
        .padding(.bottom, 8)
    }
    private func shortcut(_ n: Int, _ title: String, _ icon: String, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 6) {
                Image(systemName: icon).font(.system(size: 20, weight: .medium)).frame(width: 56, height: 56).background(Circle().fill(Rdl.six[n]))
                Text(title).font(.rdl(12, .semibold))
            }
            .foregroundStyle(Rdl.ink).frame(width: 80)
        }
    }

    private var banners: [Pic] {
        var out: [Pic] = []
        if let e = model.next {
            out.append(Pic(photo: model.nightPic(1), icon: "ticket", tag: "Next night", title: e.name, line: "\(Fmt.day(e.start)) · \(e.venue)", button: "Get tickets") { path.append(Route.event(e.id)) })
        }
        if let e = model.past.first(where: { $0.photos.count >= 4 }) {
            out.append(Pic(photo: e.crowd.dropFirst(2).first ?? e.cover, icon: "camera", tag: "Photos are up", title: e.name, line: "\(e.photoCount) photos from the night", button: "See photos") { path.append(Route.event(e.id)) })
        }
        out.append(Pic(photo: model.nightPic(4), icon: "music.note", tag: "Music", title: "Get in the mood", line: "R&B and dancehall playlists", button: "Press play") { feed("music") })
        return out
    }

    @ViewBuilder private var events: some View {
        /* A search also looks through past nights, so it still finds something between events. */
        let found = (q.isEmpty ? model.upcoming : model.upcoming + model.past).filter { q.isEmpty || "\($0.name) \($0.venue) \($0.city)".localizedCaseInsensitiveContains(q) }
        if q.isEmpty && model.upcoming.isEmpty { Note(text: "New dates are on the way. Follow us so you hear first.") }
        else if found.isEmpty { Note(text: "No event matches that. Try a city or a venue.") }
        else if found.count == 1 { EventCard(event: found[0], big: true) { path.append(Route.event(found[0].id)) }.padding(.horizontal, 16) }
        else { Rail { ForEach(found) { e in EventCard(event: e) { path.append(Route.event(e.id)) }.frame(width: 228) } } }
    }

    @ViewBuilder private var more: some View {
        if !model.products.isEmpty {
            SectionTitle(title: "Official merch", icon: "bag", sub: "Jerseys, caps and more, made by us") { tab = .merch }
            Rail { ForEach(model.products) { p in Button { path.append(Route.product(p.id)) } label: { SmallCard(photo: p.photos.first, name: p.name, line: p.inStock ? p.priceText : "Sold out") }.overlay(alignment: .top) { ProductMarks(product: p) } } }
        }
        let nights = model.past.filter { $0.photos.count >= 4 }
        if !nights.isEmpty {
            SectionTitle(title: "Past nights", icon: "camera", sub: "Photos from the nights you missed") { path.append(Route.official) }
            Rail { ForEach(nights) { e in Button { path.append(Route.event(e.id)) } label: { NightCard(event: e) } } }
        }
        SectionTitle(title: "Playlists", icon: "music.note", sub: "R&B and dancehall to play at home") { feed("music") }
        Rail { ForEach(playlists, id: \.id) { p in Button { openURL(p.link) } label: { SmallCard(photo: p.photo, name: p.name, line: p.about) } } }
    }
}

/* Four photos from one night in a white frame. */
struct NightCard: View {
    let event: Event
    var body: some View {
        let four = Array(event.crowd.prefix(4))
        VStack(alignment: .leading, spacing: 8) {
            Grid(horizontalSpacing: 3, verticalSpacing: 3) {
                ForEach([0, 2], id: \.self) { row in
                    GridRow { ForEach([row, row + 1], id: \.self) { n in Photo(id: four.indices.contains(n) ? four[n] : nil).clipShape(RoundedRectangle(cornerRadius: 13)) } }
                }
            }
            .padding(5).frame(width: 150, height: 150).background(RoundedRectangle(cornerRadius: 20).fill(.white))
            Text(event.name).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).lineLimit(1)
        }
        .frame(width: 150)
    }
}

/* A night as a tall poster: when at the top, name, place and price at the bottom. */
struct EventCard: View {
    let event: Event
    var big = false
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Color.clear.aspectRatio(big ? 0.82 : 0.68, contentMode: .fit)
                .overlay { Photo(id: event.flyers.first ?? event.cover, small: !big) }
                .overlay { LinearGradient(stops: [.init(color: .clear, location: 0.3), .init(color: .black.opacity(0.72), location: 0.7), .init(color: .black.opacity(0.9), location: 1)], startPoint: .top, endPoint: .bottom) }
                .overlay(alignment: .topLeading) {
                    Text("\(Fmt.day(event.start)) · \(Fmt.time(event.start))").font(.rdl(12, .semibold)).foregroundStyle(Rdl.ink)
                        .padding(.horizontal, 12).padding(.vertical, 6).background(Capsule().fill(.white)).padding(12)
                }
                .overlay(alignment: .bottomLeading) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(event.name).font(.rdl(big ? 28 : 20, .heavy)).kerning(-0.4).lineLimit(3)
                        Text("\(event.venue), \(event.city)").font(.rdl(13)).lineLimit(1)
                        Text(event.priceLine).font(.rdl(14, .bold))
                    }
                    .multilineTextAlignment(.leading).foregroundStyle(.white).padding(16)
                }
                .clipShape(RoundedRectangle(cornerRadius: 26))
        }
        .accessibilityElement(children: .combine).accessibilityAddTraits(.isButton)
    }
}
