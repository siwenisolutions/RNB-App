import SwiftUI

struct HomeView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @Binding var tab: Tab
    @State private var q = ""

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                let next = model.next
                Banner(section: "Home", title: "Old is the\nnew vibe",
                       detail: next.map { "Up next: \($0.name)\n\(Fmt.day($0.start)) · \($0.venue)" } ?? "90s and 00s R&B, dancehall and old school classics.",
                       action: next == nil ? "See events" : "Get tickets", icon: "ticket",
                       onAction: { if let next { path.append(Route.event(next.id)) } else { tab = .tickets } }, colours: true) {
                    VideoBanner(url: Media.headerVideo)
                }
                HStack {
                    Text("Explore events").font(.rdl(20, .bold))
                    Spacer()
                    Button { tab = .map } label: { Label("Map", systemImage: "mappin").font(.rdl(15, .semibold)).foregroundStyle(Rdl.mute) }
                }
                .padding(.horizontal, 20).padding(.top, 6)
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass").foregroundStyle(Rdl.mute)
                    TextField("Search events", text: $q).font(.rdl(16)).autocorrectionDisabled()
                }
                .padding(.horizontal, 16).frame(height: 50).background(Capsule().fill(.white)).padding(.horizontal, 20).padding(.top, 12).padding(.bottom, 6)
                let found = model.upcoming.filter { q.isEmpty || "\($0.name) \($0.venue) \($0.city)".localizedCaseInsensitiveContains(q) }
                if !model.upcoming.isEmpty && found.isEmpty { Text("No event matches that. Try a city or a venue.").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(20) }
                if model.upcoming.isEmpty {
                    Text("New dates are on the way. Follow us so you hear first.").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(20)
                }
                ForEach(found) { e in EventCard(event: e).onTapGesture { path.append(Route.event(e.id)) } }
                if !model.past.isEmpty {
                    SectionTitle(title: "Recent nights").padding(.top, 22).padding(.bottom, 12)
                    ScrollView(.horizontal, showsIndicators: false) {
                        LazyHStack(spacing: 12) {
                            ForEach(model.past) { e in
                                ZStack(alignment: .bottomLeading) {
                                    Photo(id: e.photos.first ?? e.cover)
                                    LinearGradient(colors: [.clear, Rdl.ink.opacity(0.8)], startPoint: .center, endPoint: .bottom)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(e.name).font(.rdl(16, .bold)).lineLimit(2)
                                        Text("\(Fmt.day(e.start)) · \(e.photoCount) photos").font(.rdl(13, .semibold)).opacity(0.85)
                                    }
                                    .foregroundStyle(.white).padding(16)
                                }
                                .frame(width: 220, height: 270).clipShape(RoundedRectangle(cornerRadius: 26))
                                .onTapGesture { path.append(Route.event(e.id)) }
                            }
                        }
                        .padding(.horizontal, 20)
                    }
                }
                if let about = model.site.aboutText, !about.isEmpty {
                    SectionTitle(title: "About us").padding(.top, 22)
                    Text(about.trimmingCharacters(in: .whitespacesAndNewlines)).font(.rdl(14)).padding(.horizontal, 20).padding(.vertical, 8)
                }
            }
            .padding(.bottom, 120)
        }
        .background(Rdl.soft)
        .refreshable { await model.refresh() }
    }
}

struct EventCard: View {
    let event: Event
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            Photo(id: event.cover)
            LinearGradient(colors: [.clear, Rdl.ink.opacity(0.85)], startPoint: .center, endPoint: .bottom)
            VStack(alignment: .leading, spacing: 4) {
                Label("\(event.country) · \(event.city)", systemImage: "mappin").font(.rdl(13, .semibold)).foregroundStyle(Rdl.ink)
                    .padding(.horizontal, 10).padding(.vertical, 5).background(Capsule().fill(.white))
                Spacer()
                Text(event.name).font(.rdl(20, .bold)).lineLimit(2)
                Text("\(Fmt.day(event.start)) · \(Fmt.time(event.start)) · \(event.venue)" + (event.soldOut ? " · Sold out" : ""))
                    .font(.rdl(13, .semibold)).opacity(0.85).lineLimit(1)
            }
            .foregroundStyle(.white).padding(16)
        }
        .frame(height: 230).clipShape(RoundedRectangle(cornerRadius: 30))
        .padding(.horizontal, 20).padding(.vertical, 8)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
    }
}
