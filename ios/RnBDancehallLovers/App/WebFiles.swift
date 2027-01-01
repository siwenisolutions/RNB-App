import CryptoKit
import Foundation

/* The web app's files are packed into the app when it is built (the folder "public"). An iPhone page cannot be given
   its files one by one under a web address, so they are put into one page here: the same code, in the same order. */
enum WebFiles {
    private static func text(_ path: String) -> String? {
        guard !path.contains(".."), let root = Bundle.main.resourceURL else { return nil }
        return try? String(contentsOf: root.appendingPathComponent("public").appendingPathComponent(path), encoding: .utf8)
    }
    private static func data(_ path: String) -> Data? {
        guard let root = Bundle.main.resourceURL else { return nil }
        return try? Data(contentsOf: root.appendingPathComponent("public").appendingPathComponent(path))
    }
    private static func bare(_ path: String) -> String { String(path.split(separator: "?").first ?? "") }

    static func bridge(_ name: String) -> String {
        guard let root = Bundle.main.resourceURL else { return "" }
        return (try? String(contentsOf: root.appendingPathComponent("phone").appendingPathComponent(name), encoding: .utf8)) ?? ""
    }

    /* The whole page. Each script is named in the page's own safety rule by its fingerprint, so nothing else may run. */
    static let page: String = {
        guard let index = text("index.html") else { return "" }
        var prints: [String] = [], out = "", at = index.startIndex
        let tag = try! NSRegularExpression(pattern: #"<script[^>]*\ssrc="([^":]+)"[^>]*></script>|<link[^>]*rel="stylesheet"[^>]*href="([^":]+)"[^>]*>"#)
        for m in tag.matches(in: index, range: NSRange(index.startIndex..., in: index)) {
            let whole = Range(m.range, in: index)!
            out += index[at..<whole.lowerBound]; at = whole.upperBound
            if let r = Range(m.range(at: 1), in: index), let code = text(bare(String(index[r]))) {
                let safe = code.replacingOccurrences(of: "</script", with: "<\\/script", options: .caseInsensitive).replacingOccurrences(of: "<!--", with: "<\\!--").replacingOccurrences(of: "\r\n", with: "\n")
                prints.append("'sha256-" + Data(SHA256.hash(data: Data(safe.utf8))).base64EncodedString() + "'")
                out += "<script>" + safe + "</script>"
            } else if let r = Range(m.range(at: 2), in: index), let css = text(bare(String(index[r]))) {
                let late = index[whole].contains("data-late") ? " media=\"print\" data-late" : ""
                out += "<style\(late)>" + css + "</style>"
            } else { out += index[whole] }
        }
        out += index[at...]
        /* Scripts the page asks for later come from inside the app too, so "blob:" is allowed for them. */
        return out.replacingOccurrences(of: "script-src 'self'", with: "script-src 'self' blob: " + prints.joined(separator: " "))
    }()

    /* Files the page asks for later: the map, the logo and icons. */
    static let later: String = {
        var all: [String: [String]] = [:]
        guard let root = Bundle.main.resourceURL?.appendingPathComponent("public"), let walk = FileManager.default.enumerator(atPath: root.path) else { return "{}" }
        let kinds = ["png": "image/png", "webp": "image/webp", "svg": "image/svg+xml"]
        for case let p as String in walk {
            let end = (p as NSString).pathExtension
            if p.hasPrefix("vendor/"), ["js", "css"].contains(end), let d = data(p) { all["/" + p] = [end == "js" ? "text/javascript" : "text/css", d.base64EncodedString()] }
            else if !p.hasPrefix("games/"), let k = kinds[end], let d = data(p) { all["/" + p] = [k, d.base64EncodedString()] }
        }
        return (try? JSONSerialization.data(withJSONObject: all)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
    }()
}
