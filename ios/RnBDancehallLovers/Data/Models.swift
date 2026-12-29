import Foundation

/* Shapes of https://rnbdancehalllovers.co.zw/api/app and /api/app/photos.
   Every field is optional so a change on the website never crashes the app. */

struct AppFeed: Codable {
    var site: SiteInfo?
    var events: [ApiEvent]?
    var gallery: [GalleryItem]?
    var products: [ApiProduct]?
    /* TikTok, Instagram and YouTube links the client adds in the CRM: tt:id, ig:id or yt:id */
    var reels: [ApiReel]?
    var vendors: [ApiVendor]?
}

/* A stall or business account our team approved. The website says which pages it belongs on. */
struct ApiVendor: Codable, Hashable, Identifiable {
    var key: String
    var name: String
    var kind, city, about, photo: String?
    var eventIds, productIds: [Int]?
    var items: [ApiVendorItem]?
    var merch, tickets: Bool?
    var id: String { key }
    var line: String { [kind, city].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · ") }
}

struct ApiVendorItem: Codable, Hashable {
    var name: String?
    var priceCents: Int?
}

func cash(_ cents: Int) -> String { cents % 100 == 0 ? "$\(cents / 100)" : String(format: "$%.2f", Double(cents) / 100) }

struct ApiReel: Codable, Hashable {
    var key: String?
    var text: String?
    var ok: Bool { (key ?? "").range(of: "^(tt:[0-9]{8,}|ig:[A-Za-z0-9_-]{5,}|yt:[A-Za-z0-9_-]{11})$", options: .regularExpression) != nil }
}

struct SiteInfo: Codable {
    /* Chosen in the CRM: auto, off, or one season. */
    var season: String?
    var heroText: String?
    var aboutText: String?
    var phone: String?
    var email: String?
    var contactEmail: String?
    var address: String?
    var instagramUrl: String?
    var whatsappUrl: String?
    var facebookUrl: String?
    var tiktokUrl: String?
}

struct ApiEvent: Codable {
    var id: Int
    var title: String?
    var venue: String?
    var startsAt: String?
    var endsAt: String?
    var description: String?
    var ticketUrl: String?
    var tablesUrl: String?
    var flyerIds: [Int]?
    var photoIds: [Int]?
    var photoCount: Int?
    var photosAt: String?
    var flyersAt: String?
    var tiers: [ApiTier]?
    /* tickets sold on our own website; "tiers" is the older shape */
    var ownTiers: [ApiTier]?
    /* no codes left to sell: buyers reserve on the event page */
    var reserve: Bool?
    /* the cheapest vendor package on sale for this night */
    var stallFromCents: Int?
    var allTiers: [ApiTier] { (ownTiers ?? []).isEmpty ? (tiers ?? []) : ownTiers! }
    /* our own ticket page when we sell the tickets ourselves, otherwise the link the website gives */
    var buyUrl: String { (ownTiers ?? []).isEmpty ? (ticketUrl ?? "") : "\(Media.origin)/events/\(id)" }
}

struct ApiTier: Codable, Hashable {
    var name: String?
    var price: Double?
    var priceCents: Int?
    var amount: Double? { price ?? priceCents.map { Double($0) / 100 } }
    var currency: String?
    var soldOut: Bool?
    var note: String?
}

struct GalleryItem: Codable { var id: Int; var at: String? }

struct ApiProduct: Codable {
    var id: Int
    var name: String?
    var description: String?
    var priceCents: Int?
    var category: String?
    var inStock: Bool?
    var sizes: Sizes?
    var photoIds: [Int]?
}

/* "sizes" is a list on the live site and a plain string in older copies. */
struct Sizes: Codable {
    var values: [String]
    init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if let list = try? c.decode([String].self) { values = list }
        else if let s = try? c.decode(String.self) {
            values = s.split(whereSeparator: { $0 == "\n" || $0 == "," }).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        } else { values = [] }
    }
    func encode(to encoder: Encoder) throws { var c = encoder.singleValueContainer(); try c.encode(values) }
}

struct AllPhotos: Codable {
    var events: [String: [Int]]?
    var gallery: [Int]?
}

// What the screens show.

struct Event: Identifiable, Hashable {
    let id: Int
    let name, venue, city, country, about, ticketUrl: String
    let start: Date?
    let past: Bool
    let flyers, photos: [Int]
    let photoCount: Int
    let tiers: [ApiTier]
    var reserve = false
    var stallFromCents: Int?
    let lat, lng: Double
    var cover: Int? { photos.first ?? flyers.first }
    var onSale: Bool { !past && !ticketUrl.isEmpty }
    var soldOut: Bool { !tiers.isEmpty && tiers.allSatisfy { $0.soldOut == true } }
}

struct Post: Identifiable, Hashable {
    let id: String
    let eventId: Int?
    let photos: [Int]
    let caption: String
    let place: String
    let time: Date?
    /* set on people's posts (Social.swift); the official account's have none */
    var author: Author?
    var video: Int?
    var mine = false
    var noComments = false
}

struct Product: Identifiable, Hashable {
    let id: Int
    let name, description, kind: String
    let priceCents: Int?
    let inStock: Bool
    let sizes: [String]
    let photos: [Int]
    var priceText: String {
        guard let p = priceCents else { return "Ask for the price" }
        let v = Double(p) / 100
        return v == v.rounded() ? "$\(Int(v))" : String(format: "$%.2f", v)
    }
}

enum Media {
    static let origin = "https://rnbdancehalllovers.co.zw"
    /* the website keeps a 1600 px copy and a 640 px copy of every photo; lists use the small one */
    static func photo(_ id: Int, small: Bool = true) -> URL { URL(string: "\(origin)/media/\(id).webp" + (small ? "?size=thumb" : ""))! }
}
