import Foundation
import Observation

/* Live data from the website, with the last good copy kept on the phone for offline use.
   Everything here is public. People's own posts, likes and comments are in Social.swift. */
@MainActor
@Observable
final class AppModel {
    var site = SiteInfo()
    var upcoming: [Event] = []
    var past: [Event] = []
    var posts: [Post] = []
    var products: [Product] = []
    var vendors: [ApiVendor] = []
    var reels: [ApiReel] = []
    var refreshing = false
    var offline = false
    /* which part of the feed is open: posts, reels or music */
    var feedView = "posts"
    /* a picture header is behind the phone's clock, and the screen it belongs to is showing */
    var pictureUp = false
    var pictureScreen = false
    let social = Social()
    let music = Music()

    // choices kept on this phone only
    var onboarded: Bool { didSet { defaults.set(onboarded, forKey: "onboarded") } }
    var sound: String { didSet { defaults.set(sound, forKey: "sound") } }
    var city: String { didSet { defaults.set(city, forKey: "city") } }
    var saved: Set<String> { didSet { defaults.set(Array(saved), forKey: "saved") } }
    var following: Bool { didSet { defaults.set(following, forKey: "following") } }

    var all: [Event] { upcoming + past }
    var next: Event? { upcoming.first }
    var allPhotos: [(post: Post, id: Int)] { posts.flatMap { p in p.photos.map { (p, $0) } } }

    @ObservationIgnored private let defaults = UserDefaults.standard
    @ObservationIgnored private let session: URLSession = {
        let c = URLSessionConfiguration.default
        c.timeoutIntervalForRequest = 15
        c.tlsMinimumSupportedProtocolVersion = .TLSv12
        return URLSession(configuration: c)
    }()
    @ObservationIgnored private let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
    @ObservationIgnored private let decoder: JSONDecoder = { let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase; return d }()

    init() {
        onboarded = defaults.bool(forKey: "onboarded")
        sound = defaults.string(forKey: "sound") ?? "all"
        city = defaults.string(forKey: "city") ?? ""
        saved = Set(defaults.stringArray(forKey: "saved") ?? [])
        following = defaults.bool(forKey: "following")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        if let d = try? Data(contentsOf: dir.appending(path: "feed.json")), let feed = try? decoder.decode(AppFeed.self, from: d) {
            let photos = (try? Data(contentsOf: dir.appending(path: "photos.json"))).flatMap { try? decoder.decode(AllPhotos.self, from: $0) }
            apply(feed, photos ?? AllPhotos())
        }
    }

    func refresh() async {
        refreshing = true
        defer { refreshing = false }
        async let people: Void = social.load()
        await loadSite()
        await people
    }

    private func loadSite() async {
        guard let (feedData, _) = try? await session.data(from: URL(string: "\(Media.origin)/api/app")!),
              let feed = try? decoder.decode(AppFeed.self, from: feedData) else { offline = true; return }
        offline = false
        try? feedData.write(to: dir.appending(path: "feed.json"), options: .atomic)
        var photos = AllPhotos()
        if let (pd, _) = try? await session.data(from: URL(string: "\(Media.origin)/api/app/photos")!), let p = try? decoder.decode(AllPhotos.self, from: pd) {
            photos = p
            try? pd.write(to: dir.appending(path: "photos.json"), options: .atomic)
        } else if let d = try? Data(contentsOf: dir.appending(path: "photos.json")), let p = try? decoder.decode(AllPhotos.self, from: d) {
            photos = p
        }
        apply(feed, photos)
    }

    private func apply(_ feed: AppFeed, _ photos: AllPhotos) {
        let now = Date()
        let raw = feed.events ?? []
        let events: [Event] = raw.map { e in
            let start = Fmt.parse(e.startsAt)
            let end = Fmt.parse(e.endsAt) ?? start?.addingTimeInterval(8 * 3600)
            let place = Places.of(venue: e.venue, title: e.title)
            let flyers = e.flyerIds ?? []
            let fromSite = (e.photoIds ?? []).filter { !flyers.contains($0) }
            let every = photos.events?[String(e.id)]?.filter { !flyers.contains($0) }
            return Event(id: e.id, name: Fmt.clean(e.title), venue: place.venue, city: place.city, country: place.country,
                         about: e.description ?? "", ticketUrl: e.buyUrl, start: start, past: end.map { $0 < now } ?? false,
                         flyers: flyers, photos: (every?.count ?? 0) >= fromSite.count ? (every ?? fromSite) : fromSite,
                         photoCount: e.photoCount ?? fromSite.count, tiers: e.allTiers, reserve: e.reserve ?? false, stallFromCents: e.stallFromCents, lat: place.lat, lng: place.lng)
        }.sorted { ($0.start ?? .distantPast) < ($1.start ?? .distantPast) }
        site = feed.site ?? SiteInfo()
        reels = (feed.reels ?? []).filter(\.ok)
        vendors = (feed.vendors ?? []).filter { !$0.key.isEmpty && !$0.name.isEmpty }
        upcoming = events.filter { !$0.past }
        past = Array(events.filter { $0.past }.reversed())
        posts = buildPosts(events, raw: raw, gallery: photos.gallery ?? (feed.gallery ?? []).map(\.id))
        products = (feed.products ?? []).map { p in
            Product(id: p.id, name: Fmt.clean(p.name), description: p.description ?? "", kind: p.category ?? "accessories",
                    priceCents: (p.priceCents ?? 0) > 0 ? p.priceCents : nil, inStock: p.inStock ?? true,
                    sizes: p.sizes?.values ?? [], photos: p.photoIds ?? [])
        }
    }

    /* The official account: a post for each night's flyers, then every photo in posts of 15. */
    private func buildPosts(_ events: [Event], raw: [ApiEvent], gallery: [Int]) -> [Post] {
        var out: [Post] = []
        for e in events {
            let r = raw.first { $0.id == e.id }
            let place = "\(e.venue), \(e.city)"
            if !e.flyers.isEmpty {
                out.append(Post(id: "f\(e.id)", eventId: e.id, photos: Array(e.flyers.prefix(15)),
                                caption: "\(e.name)\n\(place) · \(Fmt.day(e.start)), \(Fmt.time(e.start))\n" + (e.past ? "Thank you to everyone who came." : "Tickets are in the app and on our website.") + " #rnb #dancehall",
                                place: e.city, time: Fmt.parse(r?.flyersAt) ?? e.start))
            }
            let chunks = stride(from: 0, to: e.photos.count, by: 15).map { Array(e.photos[$0..<min($0 + 15, e.photos.count)]) }
            var base = Fmt.parse(r?.photosAt) ?? e.start
            if e.past, let s = e.start, let b = base, b < s { base = s }
            for (n, sl) in chunks.enumerated() {
                out.append(Post(id: "p\(e.id)-\(n)", eventId: e.id, photos: sl,
                                caption: e.name + (chunks.count > 1 ? " (\(n + 1) of \(chunks.count))" : "") + "\n\(place) · \(Fmt.day(e.start))\n" + (e.past ? "Photos from the night." : "Sneak peek.") + " #rnb #dancehall #oldisthenewvibe",
                                place: e.city, time: base?.addingTimeInterval(TimeInterval(-60 * n))))
            }
        }
        for (n, start) in stride(from: 0, to: gallery.count, by: 15).enumerated() {
            out.append(Post(id: "g\(n)", eventId: nil, photos: Array(gallery[start..<min(start + 15, gallery.count)]),
                            caption: "More from our nights. Old is the new vibe. #rnb #dancehall", place: "Zimbabwe", time: nil))
        }
        return out.sorted { ($0.time ?? .distantPast) > ($1.time ?? .distantPast) }
    }

    func toggleSaved(_ id: String) { if saved.contains(id) { saved.remove(id) } else { saved.insert(id) } }
}
