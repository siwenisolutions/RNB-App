import SwiftUI
import AVFoundation
import SafariServices

enum Rdl {
    static let ink = Color(hex: 0x0A0A0F), soft = Color(hex: 0xF4F4F8), lime = Color(hex: 0xB6F54B), pink = Color(hex: 0xFF5C7E)
    static let yellow = Color(hex: 0xFFE95F), mint = Color(hex: 0x5FE3C0), blue = Color(hex: 0x4FA8FF), purple = Color(hex: 0xC11FD6)
    static let mute = Color(hex: 0x737373), heart = Color(hex: 0xFF3040), green = Color(hex: 0x12B866)
    /* The web app's bright look: the page, hairlines, empty pictures, and the six round shortcuts in order. */
    static let page = Color(hex: 0xF2F2F2), line = Color(hex: 0xE5E5E5), blank = Color(hex: 0xD9D9DE)
    static let six = [yellow, Color(hex: 0xFF7FA8), Color(hex: 0x5CC8FF), Color(hex: 0xFFA63D), mint, Color(hex: 0xC4A1FF)]
}

/* What shows where a photo is still loading. The start screen and onboarding keep their black. */
private struct BlankKey: EnvironmentKey { static let defaultValue = Rdl.blank }
extension EnvironmentValues { var blank: Color { get { self[BlankKey.self] } set { self[BlankKey.self] = newValue } } }

extension Color {
    init(hex: UInt32) { self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255) }
}

extension Font {
    /* DM Sans when it is installed with the app (see NATIVE.md), the system font otherwise */
    static func rdl(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        UIFont(name: "DMSans-Regular", size: size) != nil ? .custom("DM Sans", size: size).weight(weight) : .system(size: size, weight: weight)
    }
}

/* A website photo, cropped to fill. AsyncImage uses the shared URLCache set up at launch. */
struct Photo: View {
    let id: Int?
    var small = true
    @Environment(\.blank) private var blank
    var body: some View {
        Rectangle().fill(blank).overlay {
            if let id {
                AsyncImage(url: Media.photo(id, small: small), transaction: Transaction(animation: .easeOut(duration: 0.3))) { phase in
                    if let img = phase.image { img.resizable().scaledToFill() } else { Color.clear }
                }
            }
        }
        .clipped()
    }
}

/* Slow cross-fading slideshow of real event photos. */
struct Slideshow: View {
    let ids: [Int]
    var seconds: Double = 5
    @State private var i = 0
    var body: some View {
        ZStack { ForEach(Array(ids.enumerated()), id: \.offset) { n, id in Photo(id: id).opacity(n == i ? 1 : 0) } }
            .animation(.easeInOut(duration: 1), value: i)
            .task {
                guard ids.count > 1 else { return }
                while !Task.isCancelled {
                    try? await Task.sleep(for: .seconds(seconds))
                    i = (i + 1) % ids.count
                }
            }
    }
}

/* People's videos: looping, muted unless asked. */
struct VideoBanner: UIViewRepresentable {
    let url: URL
    var sound = false
    final class PlayerView: UIView {
        override class var layerClass: AnyClass { AVPlayerLayer.self }
        var looper: AVPlayerLooper?
        let player = AVQueuePlayer()
    }
    func makeUIView(context: Context) -> PlayerView {
        let v = PlayerView()
        v.backgroundColor = UIColor(Rdl.ink)
        (v.layer as? AVPlayerLayer)?.videoGravity = .resizeAspectFill
        (v.layer as? AVPlayerLayer)?.player = v.player
        v.player.isMuted = !sound
        v.player.preventsDisplaySleepDuringVideoPlayback = false
        v.looper = AVPlayerLooper(player: v.player, templateItem: AVPlayerItem(url: url))
        try? AVAudioSession.sharedInstance().setCategory(.ambient)   // never interrupts the person's music
        v.player.play()
        return v
    }
    func updateUIView(_ uiView: PlayerView, context: Context) {}
    static func dismantleUIView(_ uiView: PlayerView, coordinator: ()) { uiView.player.pause() }
}

/* Our ticket page and the shop open in Safari inside the app, so payments run on their real checkout pages. */
struct SafariView: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController {
        let c = SFSafariViewController(url: url)
        c.preferredBarTintColor = UIColor(Rdl.ink)
        c.preferredControlTintColor = .white
        return c
    }
    func updateUIViewController(_ vc: SFSafariViewController, context: Context) {}
}

struct WebLink: Identifiable { let url: URL; var id: String { url.absoluteString } }

/* Each word in the next brand colour: Old is the new vibe. */
func brandWords(_ s: String) -> Text {
    let five: [UInt32] = [0xFFE95F, 0xFF5C7E, 0xA8FF60, 0xFF9A2E, 0x5CC8FF]
    var out = Text(""), n = 0
    for (i, line) in s.components(separatedBy: "\n").enumerated() {
        if i > 0 { out = out + Text("\n") }
        for (j, w) in line.split(separator: " ").enumerated() {
            out = out + Text((j > 0 ? " " : "") + w).foregroundStyle(Color(hex: five[n % 5])); n += 1
        }
    }
    return out
}

struct LimeButton: View {
    let title: String
    var icon: String?
    var full = false
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                if let icon { Image(systemName: icon) }
                Text(title).font(.rdl(15, .bold))
            }
            .foregroundStyle(Rdl.ink)
            .padding(.horizontal, 22)
            .frame(maxWidth: full ? .infinity : nil, minHeight: 48)
            .background(Capsule().fill(Rdl.lime))
        }
    }
}

/* White, with a soft shadow like every round button in the web app. On a dark page it is see-through black. */
struct RoundIcon: View {
    let icon: String
    var dark = false
    var body: some View {
        Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(dark ? .white : Rdl.ink)
            .frame(width: 44, height: 44)
            .background(Circle().fill(dark ? Color.black.opacity(0.6) : .white).shadow(color: .black.opacity(dark ? 0 : 0.13), radius: 5, y: 2))
    }
}

struct CircleButton: View {
    let icon: String
    let label: String
    var dark = false
    let action: () -> Void
    var body: some View { Button(action: action) { RoundIcon(icon: icon, dark: dark) }.accessibilityLabel(label) }
}

/* The top of every screen: the logo on the left, round buttons (or the page title) on the right. */
struct TopBar<Trailing: View>: View {
    @ViewBuilder var trailing: Trailing
    var body: some View {
        HStack(spacing: 8) {
            Image("Logo").resizable().scaledToFit().frame(height: 46).accessibilityLabel("RnB Dancehall Lovers")
            Spacer()
            trailing
        }
        .frame(height: 46).padding(.horizontal, 16).padding(.top, 72).padding(.bottom, 12)
    }
}

/* The photo of our nights behind each picture header, the same ones as in the web app. */
enum Hero { static let home = 55, feed = 36, music = 24, tickets = 48, merch = 463 }

/* The picture header of Home, Feed, Tickets and Merch: a night's photo, the underlined name, white words
   and a row of buttons, with the light page curving over its foot. */
struct HeroTop<Trailing: View, Buttons: View>: View {
    @Environment(AppModel.self) private var model
    let photo: Int
    let title, line: String
    @ViewBuilder var trailing: Trailing
    @ViewBuilder var buttons: Buttons
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 8) {
                Image("Logo").resizable().scaledToFit().frame(height: 46).accessibilityLabel("RnB Dancehall Lovers")
                Spacer()
                trailing
            }
            .frame(height: 46).padding(.top, 72).padding(.horizontal, 16)
            Text(title).font(.rdl(32, .heavy)).kerning(-0.9).padding(.top, 20).padding(.horizontal, 16).accessibilityAddTraits(.isHeader)
            Text(line).font(.rdl(15, .medium)).lineSpacing(2).lineLimit(2, reservesSpace: true).padding(.top, 8).padding(.horizontal, 16)
            HStack(spacing: 8) { buttons }.padding(.horizontal, 16).padding(.top, 18).padding(.bottom, 48)
        }
        .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading)
        .background {
            Photo(id: photo, small: false).environment(\.blank, Rdl.ink)
                .overlay { LinearGradient(stops: [.init(color: Rdl.ink.opacity(0.55), location: 0), .init(color: Rdl.ink.opacity(0.4), location: 0.45), .init(color: Rdl.ink.opacity(0.7), location: 1)], startPoint: .top, endPoint: .bottom) }
        }
        .overlay(alignment: .bottom) { UnevenRoundedRectangle(topLeadingRadius: 30, topTrailingRadius: 30).fill(Rdl.page).frame(height: 30) }
        .clipped()
        .padding(.bottom, -22)   // what follows sits up on the light curve, so there is no gap under it
        // the phone's clock is white while the picture is behind it
        .background { GeometryReader { g in Color.clear.onChange(of: g.frame(in: .global).maxY > 90, initial: true) { _, up in model.pictureUp = up } } }
    }
}

/* A button in a picture header: pink when it is the main one or the chosen one, white otherwise. */
struct HeroButton: View {
    let icon, label: String
    let on: Bool
    var word = true
    var wide = true
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Image(systemName: icon).font(.system(size: word ? 15 : 19, weight: .semibold))
                if word { Text(label).font(.rdl(15, .bold)).lineLimit(1).minimumScaleFactor(0.85) }
            }
            .foregroundStyle(Rdl.ink).padding(.horizontal, 14).frame(maxWidth: wide ? .infinity : nil).frame(height: 46).background(Capsule().fill(on ? Rdl.six[1] : .white))
        }
        .accessibilityLabel(label)
    }
}

/* The one lime circle at the end of the row. */
struct HeroGo: View {
    let icon, label: String
    let action: () -> Void
    var body: some View {
        Button(action: action) { Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(Rdl.ink).frame(width: 46, height: 46).background(Circle().fill(Rdl.lime)) }.accessibilityLabel(label)
    }
}

/* The heading of a block, and sub, the line under it that says what the block is for. */
struct SectionTitle: View {
    let title, icon: String
    var sub: String?
    var onAll: (() -> Void)?
    var body: some View {
        HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 3) {
                HStack(spacing: 8) {
                    Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(Rdl.ink)
                    Text(title).font(.rdl(22, .heavy)).kerning(-0.4).accessibilityAddTraits(.isHeader)
                }
                if let sub { Text(sub).font(.rdl(13.5)).foregroundStyle(Rdl.ink) }
            }
            Spacer(minLength: 0)
            if let onAll {
                Button(action: onAll) { Text("View all").font(.rdl(14, .bold)).underline().foregroundStyle(Rdl.ink).fixedSize().frame(minHeight: 44) }
                    .accessibilityLabel("View all, \(title)")
            }
        }
        .frame(minHeight: 44).padding(.horizontal, 16).padding(.top, 18).padding(.bottom, sub == nil ? 6 : 10)
    }
}

struct Note: View {
    let text: String
    var body: some View { Text(text).font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.horizontal, 16).padding(.vertical, 12) }
}

struct SearchBar: View {
    @Binding var text: String
    let hint: String
    var fill = Color.white
    @FocusState private var typing: Bool
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").font(.system(size: 17, weight: .medium)).foregroundStyle(Rdl.ink)
            TextField(hint, text: $text).font(.rdl(16)).autocorrectionDisabled().submitLabel(.search).focused($typing)
            Button { typing = false } label: {
                Image(systemName: "arrow.right").font(.system(size: 14, weight: .bold)).foregroundStyle(Rdl.ink).frame(width: 36, height: 36).background(Circle().fill(Rdl.lime))
            }
            .accessibilityLabel("Search")
        }
        .padding(.leading, 16).padding(.trailing, 8).frame(height: 52).background(Capsule().fill(fill))
    }
}

/* One floating picture in the row of highlights. */
struct Pic: Identifiable {
    let photo: Int?
    let icon, tag, title, line, button: String
    let action: () -> Void
    var id: String { tag + title }
}

/* A row of the night's own photos that moves on by itself, and opens what it shows. */
struct PictureBanners: View {
    let pics: [Pic]
    @State private var at = 0
    var body: some View {
        if !pics.isEmpty {
            VStack(spacing: 9) {
                TabView(selection: $at) {
                    ForEach(Array(pics.enumerated()), id: \.offset) { n, p in card(p).padding(.horizontal, 16).tag(n) }
                }
                .tabViewStyle(.page(indexDisplayMode: .never)).frame(height: 176)
                if pics.count > 1 {
                    HStack(spacing: 6) {
                        ForEach(pics.indices, id: \.self) { n in Capsule().fill(n == at ? Color.black : Color(hex: 0xC4C4C9)).frame(width: n == at ? 20 : 6, height: 6) }
                    }
                    .animation(.easeOut(duration: 0.25), value: at).accessibilityHidden(true)
                }
            }
            .padding(.top, 4).padding(.bottom, 12)
            // starts again on every change of picture, so a swipe always gets its full time
            .task(id: "\(at) \(pics.count)") {
                guard pics.count > 1, (try? await Task.sleep(for: .seconds(4.8))) != nil else { return }
                withAnimation { at = (at + 1) % pics.count }
            }
        }
    }
    private func card(_ p: Pic) -> some View {
        Button(action: p.action) {
            ZStack(alignment: .topLeading) {
                Photo(id: p.photo, small: false)
                LinearGradient(stops: [.init(color: .black.opacity(0.8), location: 0), .init(color: .black.opacity(0.33), location: 0.62), .init(color: .black.opacity(0.07), location: 1)], startPoint: .leading, endPoint: .trailing)
                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 6) { Image(systemName: p.icon).font(.system(size: 13, weight: .semibold)); Text(p.tag).font(.rdl(13, .semibold)) }.padding(.bottom, 4)
                    Text(p.title).font(.rdl(23, .heavy)).kerning(-0.4).lineLimit(2).minimumScaleFactor(0.85).multilineTextAlignment(.leading)
                    Text(p.line).font(.rdl(13.5)).lineLimit(1)
                    Spacer(minLength: 0)
                    HStack(spacing: 6) { Text(p.button).font(.rdl(13.5, .bold)); Image(systemName: "arrow.right").font(.system(size: 12, weight: .bold)) }
                        .foregroundStyle(Rdl.ink).padding(.horizontal, 15).frame(height: 36).background(Capsule().fill(.white))
                }
                .foregroundStyle(.white).padding(.leading, 18).padding(.trailing, 60).padding(.vertical, 15)
            }
            .frame(height: 176).clipShape(RoundedRectangle(cornerRadius: 26))
        }
        .accessibilityElement(children: .combine)
    }
}

/* A square picture with a name and one line under it. */
struct SmallCard: View {
    let photo: Int?
    let name, line: String
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Photo(id: photo).frame(width: 150, height: 150).clipShape(RoundedRectangle(cornerRadius: 20)).padding(.bottom, 7)
            Text(name).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).lineLimit(1)
            Text(line).font(.rdl(13)).foregroundStyle(Rdl.mute).lineLimit(1)
        }
        .frame(width: 150, alignment: .leading)
    }
}

/* A row of cards that scrolls sideways. */
struct Rail<Content: View>: View {
    @ViewBuilder var content: Content
    var body: some View { ScrollView(.horizontal, showsIndicators: false) { HStack(alignment: .top, spacing: 12) { content }.padding(.horizontal, 16) } }
}

extension Event {
    /* a night's first few pictures are often its posters, so the crowd photos after them are used */
    var crowd: [Int] { photos.count > 8 ? Array(photos.dropFirst(5)) : photos }
    /* from its cheapest ticket, sold out, or on sale */
    var priceLine: String {
        if soldOut { return "Sold out" }
        let open = tiers.filter { $0.soldOut != true && ($0.amount ?? 0) > 0 }
        if let low = open.min(by: { ($0.amount ?? 0) < ($1.amount ?? 0) }) { return "from \(low.money)" }
        return onSale ? "On sale" : "Details"
    }
}
extension ApiTier {
    var money: String {
        guard let a = amount else { return "" }
        let sign = (currency ?? "USD") == "USD" ? "$" : "\(currency ?? "") "
        return sign + (a == a.rounded() ? String(Int(a)) : String(format: "%.2f", a))
    }
}
extension AppModel {
    func nightPic(_ n: Int) -> Int? {
        let all = past.filter { $0.photos.count > 8 }.flatMap { Array($0.crowd.prefix(14)) }
        return all.isEmpty ? next?.cover : all[n * 11 % all.count]
    }
}

extension View {
    /* a pop-up stays light even while the clock behind it is white */
    func lightSheet() -> some View { environment(\.colorScheme, .light).presentationBackground(.white) }
}

/* New in and the like on a piece of merch. A like here is the same one as on its post in the feed. */
struct ProductMarks: View {
    @Environment(AppModel.self) private var model
    let product: Product
    var body: some View {
        let key = "m\(product.id)", liked = model.social.liked.contains(key), likes = model.social.likes[key] ?? 0
        HStack(alignment: .top) {
            if model.isNew(product) { Text("New in").font(.rdl(12, .heavy)).foregroundStyle(Rdl.ink).padding(.horizontal, 11).frame(height: 26).background(Capsule().fill(Rdl.lime)).padding(3) }
            Spacer(minLength: 0)
            Button { model.social.like(key) } label: {
                HStack(spacing: 5) {
                    Image(systemName: liked ? "heart.fill" : "heart").font(.system(size: 18, weight: .medium)).foregroundStyle(liked ? Rdl.heart : Rdl.ink)
                    if likes > 0 { Text("\(likes)").font(.rdl(13, .bold)).foregroundStyle(Rdl.ink) }
                }
                .padding(.horizontal, 11).frame(minWidth: 44, minHeight: 44).background(Capsule().fill(.white)).contentShape(Capsule())
            }
            .buttonStyle(.plain).accessibilityLabel("\(liked ? "Unlike" : "Like") \(product.name)")
        }
        .padding(5)
    }
}
extension AppModel {
    /* the last three pieces added to the shop */
    func isNew(_ p: Product) -> Bool { products.map(\.id).sorted(by: >).prefix(3).contains(p.id) }
}

extension View {
    /* The test machine opens a page at its foot to take its picture. Not in the released app. */
    @ViewBuilder func startsAtFootInTests() -> some View {
        #if DEBUG
        if UserDefaults.standard.bool(forKey: "foot") { defaultScrollAnchor(.bottom) } else { self }
        #else
        self
        #endif
    }
}

/* Our social accounts, each with the company's own logo. The addresses are set in the CRM. */
struct SocialRow: View {
    @Environment(\.openURL) private var openURL
    let site: SiteInfo
    var body: some View {
        let all: [(String, UInt32, String?)] = [("Instagram", 0xE4405F, site.instagramUrl), ("TikTok", 0x000000, site.tiktokUrl), ("WhatsApp", 0x25D366, site.whatsappUrl), ("Facebook", 0x0866FF, site.facebookUrl)]
        let list = all.filter { $0.2?.hasPrefix("https://") == true }
        if !list.isEmpty {
            HStack(spacing: 8) {
                ForEach(list, id: \.0) { name, color, link in
                    Button { if let u = link.flatMap({ URL(string: $0) }) { openURL(u) } } label: {
                        Image("Brand\(name)").renderingMode(.template).resizable().scaledToFit().frame(width: 21, height: 21).foregroundStyle(Color(hex: color)).frame(width: 46, height: 46).background(Circle().fill(.white))
                    }
                    .accessibilityLabel(name)
                }
            }
            .padding(.top, 2)
        }
    }
}
