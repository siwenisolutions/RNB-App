import Foundation
import Observation
import Security
import UIKit

/* Likes, comments and people's posts. One copy in the website's database (/api/app), the same one the
   web app and the Android app show. The account is the website's own; only its token is kept, in the Keychain. */

struct Author: Codable, Hashable {
    var id: Int
    var name: String?
    var handle: String?
    var photo: String?
    var official: Bool?
    /* nobody can pass as the official account */
    var shown: String {
        let n = name ?? "Member", l = n.lowercased()
        return n.isEmpty || (official != true && l.contains("dancehall") && l.contains("lovers")) ? "Member \(id)" : n
    }
}

struct ApiFile: Codable, Hashable { var id: Int; var mime: String?; var video: Bool { (mime ?? "").hasPrefix("video/") } }

struct ApiPost: Codable, Hashable {
    var key: String
    var kind: String?
    var caption: String?
    var place: String?
    var eventId: Int?
    var productId: Int?
    var noComments: Bool?
    var inFeed: Bool?
    var at: String?
    var author: Author
    var media: [ApiFile]?
    var mine: Bool?
    /* the colour behind a story that is only words */
    var look: Int?
}

struct StoryGroup: Identifiable, Hashable { let id, name: String; let mine: Bool; let frames: [StoryFrame] }
struct StoryFrame: Hashable { let key: String; let photo, video: Int?; let text: String; let look: Int?; let time: Date?; let eventId: Int?; var mine = false; var byMember = false }

struct Comment: Codable, Identifiable, Hashable {
    var id: Int
    var text: String?
    var at: String?
    var author: Author
    var likes: Int?
    var liked: Bool?
    var mine: Bool?
}

private struct SocialFeed: Decodable { var me: Int?; var posts: [ApiPost]?; var stories: [ApiPost]?; var liked: [String]?; var likes: [String: Int]?; var comments: [String: Int]? }
private struct CommentList: Decodable { var comments: [Comment]? }
private struct Login: Decodable { struct Account: Decodable { var name: String?; var email: String? }; var token: String?; var account: Account? }
private struct Problem: Decodable { var error: String?; var code: String? }

/* What a new post is made of. */
enum Picked { case photo(UIImage), video(Data, String) }

@MainActor
@Observable
final class Social {
    private(set) var token = Keychain.read()
    private(set) var name = UserDefaults.standard.string(forKey: "account_name") ?? ""
    private(set) var email = UserDefaults.standard.string(forKey: "account_email") ?? ""
    private(set) var posts: [ApiPost] = []
    private(set) var stories: [ApiPost] = []
    /* stories already looked at */
    private(set) var seenStories = Set(UserDefaults.standard.stringArray(forKey: "stories") ?? [])
    private(set) var likes: [String: Int] = [:]
    private(set) var comments: [String: Int] = [:]
    private(set) var liked: Set<String> = []
    /* posts you reported, and by12 for a person you blocked */
    private(set) var hidden = Set(UserDefaults.standard.stringArray(forKey: "hidden") ?? [])
    /* the login sheet, and the short message at the top of the screen */
    var askLogin = false
    var message: String?

    var signedIn: Bool { !token.isEmpty }

    @ObservationIgnored private let session: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 60
        c.tlsMinimumSupportedProtocolVersion = .TLSv12
        return URLSession(configuration: c)
    }()
    @ObservationIgnored private let decoder: JSONDecoder = { let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase; return d }()

    private func call(_ method: String, _ path: String, json: [String: Any]? = nil, form: (Data, String)? = nil) async -> (code: Int, data: Data) {
        var r = URLRequest(url: URL(string: "\(Media.origin)/api/app\(path)")!)
        r.httpMethod = method
        if signedIn { r.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
        if let json { r.setValue("application/json", forHTTPHeaderField: "Content-Type"); r.httpBody = try? JSONSerialization.data(withJSONObject: json) }
        if let form { r.setValue(form.1, forHTTPHeaderField: "Content-Type"); r.httpBody = form.0; r.timeoutInterval = 300 }
        guard let (d, res) = try? await session.data(for: r), let h = res as? HTTPURLResponse else { return (0, Data()) }
        if h.statusCode == 401, signedIn { forget() }
        return (h.statusCode, d)
    }
    private func read<T: Decodable>(_ type: T.Type, _ d: Data) -> T? { try? decoder.decode(type, from: d) }
    private func problem(_ r: (code: Int, data: Data)) -> String? {
        if (200..<300).contains(r.code) { return nil }
        if r.code == 0 { return "You are offline. Please try again." }
        return read(Problem.self, r.data)?.error ?? "That did not work. Please try again."
    }

    func load() async {
        let r = await call("GET", "/feed")
        guard r.code == 200, let f = read(SocialFeed.self, r.data) else { return }
        if f.me == nil, signedIn { forget() }
        posts = f.posts ?? []; stories = f.stories ?? []; likes = f.likes ?? [:]; comments = f.comments ?? [:]; liked = Set(f.liked ?? [])
    }

    func say(_ text: String) {
        message = text
        Task { try? await Task.sleep(for: .seconds(3.5)); if message == text { message = nil } }
    }
    /* Opens the login when nobody is logged in. True means "stop here". */
    func needsLogin() -> Bool { if !signedIn { askLogin = true }; return !signedIn }

    /* Each of these gives back what went wrong, or nil when it worked. */
    /* `wantsCode` turns true when the password was right and the account also asks for a two-step code. */
    private(set) var wantsCode = false
    func signIn(name new: String?, email: String, password: String, code: String = "", sendCode: Bool = false) async -> String? {
        let mail = email.trimmingCharacters(in: .whitespaces)
        var j: [String: Any] = ["email": mail, "password": password, "code": code.trimmingCharacters(in: .whitespaces), "send_code": sendCode]
        if let new { j["name"] = new.trimmingCharacters(in: .whitespaces) }
        let r = await call("POST", new == nil ? "/login" : "/register", json: j)
        wantsCode = r.code == 401 && read(Problem.self, r.data)?.code == "need_2fa"
        if let p = problem(r) { return p }
        guard let l = read(Login.self, r.data), let t = l.token, !t.isEmpty else { return "That did not work. Please try again." }
        Keychain.write(t); token = t; name = l.account?.name ?? ""; self.email = l.account?.email ?? mail
        UserDefaults.standard.set(name, forKey: "account_name"); UserDefaults.standard.set(self.email, forKey: "account_email")
        await load()
        return nil
    }
    func forget() {
        Keychain.write(""); token = ""; name = ""; email = ""; liked = []
        posts = posts.map { var p = $0; p.mine = false; return p }; stories = stories.map { var p = $0; p.mine = false; return p }
        UserDefaults.standard.removeObject(forKey: "account_name"); UserDefaults.standard.removeObject(forKey: "account_email")
    }
    func deleteAccount(password: String) async -> String? {
        if let p = problem(await call("POST", "/delete-account", json: ["password": password])) { return p }
        forget(); await load(); return nil
    }

    func like(_ key: String) {
        if needsLogin() { return }
        let on = !liked.contains(key)
        func put(_ v: Bool, _ by: Int) { if v { liked.insert(key) } else { liked.remove(key) }; likes[key] = max(0, (likes[key] ?? 0) + by) }
        put(on, on ? 1 : -1)
        Task { if let p = problem(await call("POST", "/likes", json: ["post": key, "on": on])) { put(!on, on ? -1 : 1); say(p) } }
    }

    func comments(of key: String) async -> [Comment]? {
        let r = await call("GET", "/comments?post=\(key)")
        guard r.code == 200, let l = read(CommentList.self, r.data)?.comments else { return nil }
        comments[key] = l.count
        return l
    }
    func comment(_ key: String, _ text: String) async -> String? { problem(await call("POST", "/comments", json: ["post": key, "text": text])) }
    func likeComment(_ id: Int, _ on: Bool) async -> String? { problem(await call("POST", "/comments/\(id)/like", json: ["on": on])) }
    func deleteComment(_ id: Int) async -> String? { problem(await call("DELETE", "/comments/\(id)")) }
    func reportComment(_ id: Int) async -> String? { problem(await call("POST", "/reports", json: ["comment": id, "reason": "Other"])) }
    func reportPost(_ key: String, _ reason: String) async -> String? { problem(await call("POST", "/reports", json: ["post": key, "reason": reason])) }
    func deletePost(_ key: String) async -> String? {
        if let p = problem(await call("DELETE", "/posts/\(key.dropFirst())")) { return p }
        posts.removeAll { $0.key == key }; stories.removeAll { $0.key == key }; return nil
    }
    func sawStory(_ key: String) {
        if seenStories.contains(key) { return }
        if seenStories.count > 300 { seenStories = [] }
        seenStories.insert(key); UserDefaults.standard.set(Array(seenStories), forKey: "stories")
    }
    func hide(_ id: String) { hidden.insert(id); UserDefaults.standard.set(Array(hidden), forKey: "hidden") }

    func share(_ files: [Picked], caption: String, place: String, kind: String = "post", look: Int? = nil) async -> String? {
        let edge = "rdl-\(UUID().uuidString)"
        var d = Data()
        func part(_ name: String, file: String? = nil, type: String? = nil, _ body: Data) {
            d.append(Data("--\(edge)\r\nContent-Disposition: form-data; name=\"\(name)\"\(file.map { "; filename=\"\($0)\"" } ?? "")\r\n\(type.map { "Content-Type: \($0)\r\n" } ?? "")\r\n".utf8))
            d.append(body); d.append(Data("\r\n".utf8))
        }
        part("caption", Data(caption.trimmingCharacters(in: .whitespacesAndNewlines).utf8))
        part("place", Data(place.trimmingCharacters(in: .whitespacesAndNewlines).utf8))
        part("kind", Data(kind.utf8))
        if let look { part("look", Data("\(look)".utf8)) }
        for f in files {
            switch f {
            case .photo(let i):
                guard let big = Self.jpeg(i, 1600), let small = Self.jpeg(i, 480) else { return "That photo could not be read. Please choose another one." }
                part("files", file: "photo.jpg", type: "image/jpeg", big); part("files_thumb", file: "thumb.jpg", type: "image/jpeg", small)
            case .video(let v, let type):
                if v.count > 30 * 1024 * 1024 { return "Videos can be up to 30 MB. Please choose a shorter one." }
                part("files", file: "video.mp4", type: type, v); part("files_thumb", file: "none.jpg", type: "image/jpeg", Data())
            }
        }
        d.append(Data("--\(edge)--\r\n".utf8))
        if let p = problem(await call("POST", "/posts", form: (d, "multipart/form-data; boundary=\(edge)"))) { return p }
        await load(); return nil
    }
    private static func jpeg(_ i: UIImage, _ side: CGFloat) -> Data? {
        let s = min(1, side / max(i.size.width, i.size.height)), size = CGSize(width: max(1, i.size.width * s), height: max(1, i.size.height * s))
        let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = true
        return UIGraphicsImageRenderer(size: size, format: f).jpegData(withCompressionQuality: 0.85) { _ in i.draw(in: CGRect(origin: .zero, size: size)) }
    }
}

extension AppModel {
    func shown(_ p: ApiPost) -> Post {
        let event = all.first { $0.id == p.eventId }, files = p.media ?? []
        let stand = event?.flyers.first ?? event?.cover ?? products.first { $0.id == p.productId }?.photos.first
        return Post(id: p.key, eventId: event?.id, photos: files.isEmpty ? [stand].compactMap { $0 } : files.filter { !$0.video }.map(\.id), caption: p.caption ?? "", place: p.place ?? "",
                    time: Fmt.parse(p.at), author: p.author, video: files.first { $0.video }?.id, mine: p.mine ?? false, noComments: p.noComments ?? false)
    }
    private func seen(_ p: ApiPost) -> Bool { !social.hidden.contains(p.key) && !social.hidden.contains("by\(p.author.id)") }
    /* Everyone's posts and the official ones together, newest first. */
    var feed: [Post] {
        (social.posts.filter { $0.inFeed != false && seen($0) }.map(shown) + posts).sorted { ($0.time ?? .distantPast) > ($1.time ?? .distantPast) }
    }
    /* Stories from the last 24 hours, one group a person: yours, the official ones, then the newest. */
    var storyGroups: [StoryGroup] {
        let fresh = social.stories.filter { p in seen(p) && (Fmt.parse(p.at).map { $0 > Date().addingTimeInterval(-86400) } ?? false) }
        let people = Dictionary(grouping: fresh) { $0.author.id }.values.map { l in
            StoryGroup(id: "by\(l[0].author.id)", name: l[0].mine == true ? "Your story" : l[0].author.shown, mine: l[0].mine ?? false,
                       frames: l.map { p in StoryFrame(key: p.key, photo: p.media?.first { !$0.video }?.id, video: p.media?.first { $0.video }?.id, text: p.caption ?? "", look: p.look, time: Fmt.parse(p.at), eventId: p.eventId, mine: p.mine ?? false, byMember: true) }
                           .sorted { ($0.time ?? .distantPast) < ($1.time ?? .distantPast) })
        }
        let next = upcoming.flatMap { e in e.flyers.prefix(2).map { StoryFrame(key: "f\(e.id)", photo: $0, video: nil, text: "\(e.name) · \(Fmt.day(e.start))", look: nil, time: nil, eventId: e.id) } }
        let nights = next + past.prefix(3).flatMap { e in e.photos.prefix(3).map { StoryFrame(key: "p\(e.id)-0", photo: $0, video: nil, text: e.name, look: nil, time: e.start, eventId: nil) } }
        let official = nights.isEmpty ? [] : [StoryGroup(id: "official", name: "RnB Dancehall Lovers", mine: false, frames: nights)]
        return people.filter { $0.mine } + official + people.filter { !$0.mine }.sorted { ($0.frames.last?.time ?? .distantPast) > ($1.frames.last?.time ?? .distantPast) }
    }
    var peoplesReels: [Post] { social.posts.filter { $0.kind == "reel" && seen($0) }.map(shown).filter { $0.video != nil } }
}

private enum Keychain {
    private static let q: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "zw.co.rnbdancehalllovers.app", kSecAttrAccount as String: "token"]
    static func read() -> String {
        var out: AnyObject?
        SecItemCopyMatching(q.merging([kSecReturnData as String: true]) { $1 } as CFDictionary, &out)
        return (out as? Data).flatMap { String(data: $0, encoding: .utf8) } ?? ""
    }
    static func write(_ s: String) {
        SecItemDelete(q as CFDictionary)
        if !s.isEmpty { SecItemAdd(q.merging([kSecValueData as String: Data(s.utf8), kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]) { $1 } as CFDictionary, nil) }
    }
}
