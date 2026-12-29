import AVFoundation
import Observation

/* 30-second previews from Deezer's public catalogue, the same playlists as the web app (songs.js there).
   Full songs play in Spotify. Preview links stop working after a quarter of an hour, so an older one is asked for again. */
private struct DzArtist: Decodable { var id: Int?; var name: String?; var pictureMedium: String? }
private struct DzAlbum: Decodable { var id: Int?; var title: String?; var coverMedium: String? }
private struct DzTrack: Decodable { var id: Int; var title: String?; var titleShort: String?; var preview: String?; var artist: DzArtist?; var album: DzAlbum? }
private struct DzList: Decodable { var data: [DzTrack] }

struct Song: Identifiable, Hashable {
    let id: Int
    let title, artist: String
    let artistID: Int
    let face: URL?
    let album: String
    let albumID: Int
    let art: URL?
    let preview: URL
    let at: Date
    var bigArt: URL? { art.flatMap { URL(string: $0.absoluteString.replacingOccurrences(of: "250x250", with: "500x500")) } }
    var spotify: URL? { "\(artist) \(title)".addingPercentEncoding(withAllowedCharacters: .alphanumerics).flatMap { URL(string: "https://open.spotify.com/search/\($0)") } }
}

struct Shelf: Identifiable {
    let id: String      // the Deezer playlist
    let dancehall: Bool
    let name, line: String
    var key: String { "playlist/\(id)/tracks" }
}
/* A list someone opened: a playlist, an album or everything by an artist. */
struct SongList: Identifiable { let id, title, line: String; let art: URL? }

let shelves = [
    Shelf(id: "2021225582", dancehall: false, name: "Fresh R&B", line: "New songs every week"),
    Shelf(id: "3120984686", dancehall: true, name: "Dancehall", line: "The biggest riddims"),
    Shelf(id: "1999466402", dancehall: false, name: "R&B hits", line: "What everyone plays"),
    Shelf(id: "5752833402", dancehall: true, name: "Zim dancehall", line: "From right here"),
    Shelf(id: "1699545511", dancehall: false, name: "R&B rewind", line: "The ones you know by heart"),
    Shelf(id: "2021626162", dancehall: false, name: "2000s R&B", line: "Early 2000s"),
    Shelf(id: "10560864442", dancehall: true, name: "Bashment", line: "For the dance floor"),
    Shelf(id: "15102274843", dancehall: false, name: "90s R&B", line: "Old school"),
    Shelf(id: "4975764148", dancehall: false, name: "Slow jams", line: "Late at night"),
    Shelf(id: "1503415633", dancehall: true, name: "Reggae hits", line: "Easy and warm"),
    Shelf(id: "888509571", dancehall: false, name: "R&B club jams", line: "Turn it up"),
    Shelf(id: "3196481502", dancehall: false, name: "Chill R&B", line: "Take it slow"),
    Shelf(id: "2042023484", dancehall: true, name: "New reggae", line: "Just out"),
    Shelf(id: "1314725125", dancehall: false, name: "R&B essentials", line: "Start here"),
    Shelf(id: "1786922822", dancehall: false, name: "R&B new gen", line: "The next names"),
    Shelf(id: "2448918882", dancehall: true, name: "Reggae essentials", line: "The classics"),
    Shelf(id: "2221494902", dancehall: true, name: "80s reggae", line: "Lovers rock and roots"),
]
private let chosen: [(String, String, Bool)] = [
    ("Brent Faiyaz", "Dead Man Walking", false),
    ("SZA", "Kill Bill", false),
    ("Summer Walker", "Playing Games", false),
    ("Usher", "Yeah", false),
    ("Beyonce", "Love On Top", false),
    ("Daniel Caesar", "Best Part", false),
    ("Chris Brown", "Under The Influence", false),
    ("Sean Paul", "Temperature", true),
    ("Koffee", "Toast", true),
    ("Shaggy", "Boombastic", true),
    ("Spice", "So Mi Like It", true),
    ("Beenie Man", "Who Am I", true),
]

@MainActor
@Observable
final class Music {
    var lists: [String: [Song]] = [:]
    var failed: Set<String> = []
    var picks: [(song: Song, dancehall: Bool)] = []
    private(set) var song: Song?
    private(set) var playing = false
    private(set) var loading = false
    /* which cover of the fan is in front, the kind of music chosen, and the list that is open */
    var fan = 0
    var kind = "all"
    var open: SongList?
    @ObservationIgnored var say: (String) -> Void = { _ in }
    @ObservationIgnored private var queue: [Song] = []
    @ObservationIgnored private var skipped = 0
    @ObservationIgnored private var busy: Set<String> = []
    @ObservationIgnored private var player: AVPlayer?
    @ObservationIgnored private var watch: [NSObjectProtocol] = []
    @ObservationIgnored private let decoder: JSONDecoder = { let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase; return d }()

    var mine: [Shelf] { shelves.filter { kind == "all" || (kind == "dancehall") == $0.dancehall } }
    var fanSongs: [Song] { Array((mine.first.flatMap { lists[$0.key] } ?? []).prefix(15)) }
    var albums: [Song] { once(\.albumID) { $0.art != nil } }
    var artists: [Song] { once(\.artistID) { $0.face != nil } }
    private func once(_ id: KeyPath<Song, Int>, _ good: (Song) -> Bool) -> [Song] {
        var seen: Set<Int> = [0]
        return mine.flatMap { lists[$0.key] ?? [] }.filter { good($0) && seen.insert($0[keyPath: id]).inserted }
    }

    /* Only the music service's own secure addresses are ever opened. */
    private func safe(_ s: String?) -> URL? {
        guard let s, let u = URL(string: s), u.scheme == "https", let h = u.host(), h.hasSuffix(".dzcdn.net") else { return nil }
        return u
    }
    private func get<T: Decodable>(_ path: String, _ type: T.Type) async -> T? {
        guard let u = URL(string: "https://api.deezer.com/\(path)"), let (d, _) = try? await URLSession.shared.data(from: u) else { return nil }
        return try? decoder.decode(type, from: d)
    }
    private func make(_ t: DzTrack, _ from: Song? = nil) -> Song? {
        guard let p = safe(t.preview) else { return nil }
        return Song(id: t.id, title: t.titleShort ?? t.title ?? "", artist: t.artist?.name ?? "", artistID: t.artist?.id ?? 0, face: safe(t.artist?.pictureMedium),
                    album: from?.album ?? t.album?.title ?? "", albumID: from?.albumID ?? t.album?.id ?? 0, art: from?.art ?? safe(t.album?.coverMedium), preview: p, at: .now)
    }

    /* An album's songs come without its name and cover, so they are taken from the song it was found through. */
    func load(_ key: String, from: Song? = nil) {
        guard lists[key] == nil, busy.insert(key).inserted else { return }
        Task {
            let found = (await get("\(key)?limit=\(key.hasPrefix("playlist") ? 40 : 50)", DzList.self)?.data ?? []).compactMap { make($0, from) }
            if found.isEmpty { failed.insert(key) } else { failed.remove(key); lists[key] = found }
            busy.remove(key)
        }
    }
    func start() {
        shelves.prefix(6).forEach { load($0.key) }
        guard picks.isEmpty, busy.insert("picks").inserted else { return }
        Task {
            var out: [(song: Song, dancehall: Bool)] = []
            for (a, t, d) in chosen {
                let q = "artist:\"\(a)\" track:\"\(t)\"".addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? ""
                if let hit = await get("search?limit=1&q=\(q)", DzList.self)?.data.first, let s = make(hit) { out.append((s, d)) }
            }
            picks = out
            busy.remove("picks")
        }
    }
    func retry() { failed = []; start() }
    func show(_ s: Shelf) { load(s.key); open = SongList(id: s.key, title: s.name, line: s.line, art: lists[s.key]?.first?.bigArt) }
    func showAlbum(_ a: Song) { let k = "album/\(a.albumID)/tracks"; load(k, from: a); open = SongList(id: k, title: a.album, line: a.artist, art: a.bigArt) }
    func showArtist(_ a: Song) { let k = "artist/\(a.artistID)/top"; load(k); open = SongList(id: k, title: a.artist, line: "Artist", art: a.face) }

    func play(_ s: Song, from: [Song]) {
        if song?.id == s.id, let player, !loading {
            if playing { player.pause(); playing = false } else { player.play(); playing = true }
            return
        }
        queue = from; song = s; loading = true; playing = false; player?.pause()
        if let n = fanSongs.firstIndex(where: { $0.id == s.id }) { fan = n }
        Task {
            var url: URL? = s.preview
            if Date.now.timeIntervalSince(s.at) > 600 { url = safe(await get("track/\(s.id)", DzTrack.self)?.preview) }
            guard song?.id == s.id else { return }
            guard let url else { broken(); return }
            begin(url)
        }
    }
    private func begin(_ url: URL) {
        // people chose to hear this, so it plays even with the phone on silent
        try? AVAudioSession.sharedInstance().setCategory(.playback)
        try? AVAudioSession.sharedInstance().setActive(true)
        watch.forEach { NotificationCenter.default.removeObserver($0) }
        let item = AVPlayerItem(url: url), p = AVPlayer(playerItem: item)
        watch = [
            NotificationCenter.default.addObserver(forName: AVPlayerItem.didPlayToEndTimeNotification, object: item, queue: .main) { [weak self] _ in Task { @MainActor in self?.step(1) } },
            NotificationCenter.default.addObserver(forName: AVPlayerItem.failedToPlayToEndTimeNotification, object: item, queue: .main) { [weak self] _ in Task { @MainActor in self?.broken() } },
        ]
        player = p; p.play(); playing = true
        Task {
            for _ in 0..<40 {   // up to ten seconds to be ready
                guard player === p else { return }
                if item.status == .readyToPlay { loading = false; skipped = 0; return }
                if item.status == .failed { break }
                try? await Task.sleep(for: .milliseconds(250))
            }
            if player === p { broken() }
        }
    }
    private func broken() {
        loading = false; playing = false; player?.pause(); player = nil; skipped += 1
        if skipped < 4, queue.count > 1 { say("This preview will not play. Skipping."); step(1) } else { say("The music will not play. Check your connection.") }
    }
    func step(_ by: Int) {
        guard !queue.isEmpty else { return }
        let at = queue.firstIndex { $0.id == song?.id } ?? 0
        let next = queue[(at + by + queue.count) % queue.count]
        if next.id == song?.id { player?.seek(to: .zero); player?.play(); return }
        play(next, from: queue)
    }
    func pause() { player?.pause(); playing = false }
    func stop() { pause(); player = nil; song = nil; loading = false }
}
