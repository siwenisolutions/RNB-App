import Foundation

enum Fmt {
    static let harare = TimeZone(identifier: "Africa/Harare")!
    private static func f(_ pattern: String) -> DateFormatter {
        let d = DateFormatter(); d.locale = Locale(identifier: "en_GB"); d.timeZone = harare; d.dateFormat = pattern; return d
    }
    private static let day = f("EEE d MMM"), time = f("h:mm a"), long = f("d MMMM")
    private static let iso: ISO8601DateFormatter = { let f = ISO8601DateFormatter(); f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]; return f }()
    private static let isoPlain = ISO8601DateFormatter()

    static func parse(_ s: String?) -> Date? { guard let s else { return nil }; return iso.date(from: s) ?? isoPlain.date(from: s) }
    static func day(_ d: Date?) -> String { d.map { day.string(from: $0) } ?? "" }
    static func time(_ d: Date?) -> String { d.map { time.string(from: $0) } ?? "" }
    static func ago(_ d: Date?) -> String {
        guard let d else { return "" }
        let m = Int(Date().timeIntervalSince(d) / 60)
        switch m {
        case ..<1: return "Just now"
        case ..<60: return "\(m) minute\(m == 1 ? "" : "s") ago"
        case ..<1440: let h = m / 60; return "\(h) hour\(h == 1 ? "" : "s") ago"
        case ..<2880: return "Yesterday"
        case ..<10080: return "\(m / 1440) days ago"
        case ..<43200: let w = m / 10080; return "\(w) week\(w == 1 ? "" : "s") ago"
        default: return long.string(from: d)
        }
    }

    /* "TIGER’S MILK" -> "Tiger’s Milk"; mixed-case titles stay as they are */
    static func clean(_ s: String?) -> String {
        var t = (s ?? "").replacingOccurrences(of: "[*_`]+", with: " ", options: .regularExpression)
            .replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
            .trimmingCharacters(in: CharacterSet(charactersIn: " -,–—"))
        if t == t.uppercased() { t = t.lowercased().split(separator: " ").map { $0.prefix(1).uppercased() + $0.dropFirst() }.joined(separator: " ") }
        return t
    }
}

struct Place { let venue, city, country: String; let lat, lng: Double }

enum Places {
    /* city centres: the website has no venue coordinates yet */
    static let cities: [(key: String, name: String, cc: String, lat: Double, lng: Double)] = [
        ("harare", "Harare", "ZW", -17.8292, 31.0522), ("bulawayo", "Bulawayo", "ZW", -20.1325, 28.6265),
        ("sandton", "Sandton", "ZA", -26.1076, 28.0567), ("johannesburg", "Johannesburg", "ZA", -26.2041, 28.0473),
        ("cape town", "Cape Town", "ZA", -33.9249, 18.4241), ("durban", "Durban", "ZA", -29.8587, 31.0218),
        ("pretoria", "Pretoria", "ZA", -25.7479, 28.1881), ("london", "London", "GB", 51.5072, -0.1276),
        ("manchester", "Manchester", "GB", 53.4808, -2.2426),
    ]

    static func of(venue: String?, title: String?) -> Place {
        func hit(_ s: String?) -> (key: String, name: String, cc: String, lat: Double, lng: Double)? {
            guard let s else { return nil }
            return cities.first { s.range(of: "\\b\($0.key)\\b", options: [.regularExpression, .caseInsensitive]) != nil }
        }
        let c = hit(venue) ?? hit(title)
        let parts = (venue ?? "").split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        let isCity: (String) -> Bool = { x in cities.contains { $0.key == x.lowercased() || $0.name.lowercased() == x.lowercased() } }
        var v = Fmt.clean(parts.filter { !isCity($0) }.joined(separator: ", "))
        if v.isEmpty { v = Fmt.clean(title) }
        var city = parts.filter(isCity).map { Fmt.clean($0) }.joined(separator: ", ")
        if city.isEmpty { city = c?.name ?? "Zimbabwe" }
        let base = c ?? cities[0]
        return Place(venue: v, city: city, country: c?.cc ?? "ZW", lat: base.lat, lng: base.lng)
    }
}
