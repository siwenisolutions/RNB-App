import SwiftUI
#if !DEBUG
import Sentry
#endif

@main
struct RnBApp: App {
    @State private var model = AppModel()
    @State private var started = false
    @State private var link: URL?

    init() {
        #if !DEBUG
        // A crash or freeze is sent to Sentry (project rnb-iphone) from released apps only. No names, emails, taps,
        // screens or web addresses. The address below can only send, so it is not a secret.
        SentrySDK.start { o in
            o.dsn = "https://f6110292f165fbf33411a79d38495c11@o4512679584137216.ingest.de.sentry.io/4512679589118032"
            o.environment = "production"
            o.sendDefaultPii = false
            o.enableAutoSessionTracking = false
            o.enableNetworkBreadcrumbs = false
            o.enableCaptureFailedRequests = false
            o.enableSwizzling = false
        }
        #endif
        // room for photos on disk and in memory, so scrolling back never downloads them again
        URLCache.shared = URLCache(memoryCapacity: 40 * 1024 * 1024, diskCapacity: 300 * 1024 * 1024)
    }

    var body: some Scene {
        WindowGroup {
            Group {
                if !started { StartView { withAnimation(.easeOut(duration: 0.45)) { started = true } }.environment(\.blank, Rdl.ink) }
                else if !model.onboarded { OnboardingView().environment(\.blank, Rdl.ink) }
                else { MainTabs(link: $link) }
            }
            .overlay { SeasonLayer(mode: model.site.season ?? "auto") }
            .overlay(alignment: .top) {
                if let m = model.social.message {
                    Text(m).font(.rdl(15, .bold)).foregroundStyle(Rdl.ink).padding(.horizontal, 20).padding(.vertical, 14)
                        .background(Capsule().fill(.white).shadow(color: .black.opacity(0.16), radius: 12, y: 4)).padding(.horizontal, 16).padding(.top, 8)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }
            }
            .animation(.spring(duration: 0.4), value: model.social.message)
            .sheet(isPresented: Binding(get: { model.social.askLogin }, set: { model.social.askLogin = $0 })) { LoginSheet().environment(model).lightSheet() }
            .environment(model)
            .task {
                #if DEBUG
                // The test machine opens a screen by name to take its picture. Not in the released app.
                if UserDefaults.standard.string(forKey: "screen") != nil { started = true }
                #endif
                await model.refresh()
            }
            .onOpenURL { link = $0 }
            // everything is drawn light; dark only turns the phone's clock white over a picture
            .environment(\.colorScheme, .light)
            .preferredColorScheme(model.pictureScreen && model.pictureUp && !model.social.askLogin ? .dark : .light)
        }
    }
}

enum Tab: Hashable { case home, tickets, map, feed, merch, profile }

enum Route: Hashable { case event(Int), product(Int), post(String), official, albums, newPost, newStory }

struct MainTabs: View {
    @Environment(AppModel.self) private var model
    @Binding var link: URL?
    @State private var tab: Tab = .home
    @State private var path = NavigationPath()
    @State private var clock: CGFloat = 54

    var body: some View {
        NavigationStack(path: $path) {
            ZStack(alignment: .bottom) {
                Group {
                    switch tab {
                    case .home: HomeView(path: $path, tab: $tab)
                    case .tickets: TicketsView(path: $path, tab: $tab)
                    case .map: MapScreen(path: $path, tab: $tab)
                    case .feed: FeedView(path: $path)
                    case .merch: MerchView(path: $path)
                    case .profile: ProfileView(path: $path)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(Rdl.ink)
                TabBar(tab: $tab)
            }
            // on a light screen the page does not slide through behind the clock
            .overlay(alignment: .top) { if tab == .profile || (tab != .map && !model.pictureUp) { Rdl.page.frame(maxWidth: .infinity).frame(height: clock) } }
            .ignoresSafeArea(edges: .top)
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: Route.self) { r in
                Group {
                    switch r {
                    case .event(let id): EventView(id: id)
                    case .product(let id): ProductView(id: id)
                    case .post(let id): PostView(id: id, path: $path)
                    case .albums: AlbumsView()
                    case .official: OfficialView(path: $path)
                    case .newPost: NewPostView()
                    case .newStory: NewStoryView()
                    }
                }
                .toolbar(.hidden, for: .navigationBar)
            }
        }
        .overlay(alignment: .leading) { if !path.isEmpty { EdgeBack { path.removeLast() } } }
        .background { GeometryReader { g in Color.clear.onChange(of: g.safeAreaInsets.top, initial: true) { _, top in if top > 0 { clock = top } } } }
        #if DEBUG
        .task {
            let all: [String: Tab] = ["home": .home, "tickets": .tickets, "map": .map, "feed": .feed, "merch": .merch, "profile": .profile]
            guard let s = UserDefaults.standard.string(forKey: "screen") else { return }
            if let t = all[s] { tab = t; return }
            if s == "login" { tab = .feed; model.social.askLogin = true; return }
            if s == "music" { model.feedView = "music"; tab = .feed; return }
            if s == "albums" { tab = .feed; path.append(Route.albums); return }
            if s == "newstory" { tab = .feed; path.append(Route.newStory); return }
            if s == "newpost" { tab = .feed; path.append(Route.newPost); return }
            while model.upcoming.isEmpty { try? await Task.sleep(for: .seconds(1)) }
            if s == "official" { path.append(Route.official) }
            if s == "event", let e = model.next { path.append(Route.event(e.id)) }
            if s == "product", let p = model.products.first { path.append(Route.product(p.id)) }
        }
        #endif
        .onChange(of: path.isEmpty && (tab == .home || tab == .feed || tab == .tickets || tab == .merch), initial: true) { _, on in model.pictureScreen = on }
        .onChange(of: link) { _, url in
            guard let url else { return }
            let parts = url.pathComponents.filter { $0 != "/" }
            if parts.count >= 2, parts[0] == "events", let id = Int(parts[1]) { path.append(Route.event(id)) }
            else if parts.first == "shop" {
                let item = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "item" }?.value.flatMap(Int.init)
                if let item { path.append(Route.product(item)) } else { tab = .merch }
            }
            link = nil
        }
    }
}

/* The web app's bar: a white pill of icons with one lime circle that slides to the screen you are on. */
struct TabBar: View {
    @Binding var tab: Tab
    @Namespace private var slide
    private let items: [(Tab, String, String)] = [
        (.home, "Home", "house"), (.map, "Map", "map"), (.feed, "Feed", "play.circle"),
        (.tickets, "Tickets", "ticket"), (.merch, "Merch", "bag"), (.profile, "Profile", "person"),
    ]
    var body: some View {
        HStack(spacing: 6) {
            ForEach(items, id: \.0) { item in
                Button { withAnimation(.spring(duration: 0.35)) { tab = item.0 } } label: {
                    Image(systemName: item.2).font(.system(size: 20, weight: .medium)).foregroundStyle(Rdl.ink).frame(width: 46, height: 46)
                        .background { if tab == item.0 { Circle().fill(Rdl.lime).matchedGeometryEffect(id: "on", in: slide) } }
                        .contentShape(Circle())
                }
                .accessibilityLabel(item.1)
                .accessibilityAddTraits(tab == item.0 ? .isSelected : [])
            }
        }
        .padding(7)
        .background(Capsule().fill(.white).shadow(color: .black.opacity(0.14), radius: 16, y: 6))
        .padding(.bottom, 6)
    }
}

/* Swiping from the left edge goes back, as everywhere else on an iPhone. Hiding the phone's own bar turns that off. */
struct EdgeBack: View {
    let back: () -> Void
    var body: some View {
        Color.clear.frame(width: 18).frame(maxHeight: .infinity).contentShape(Rectangle())
            .gesture(DragGesture(minimumDistance: 12).onEnded { d in if d.translation.width > 70, d.translation.width > abs(d.translation.height) { back() } })
            .accessibilityHidden(true)
    }
}
