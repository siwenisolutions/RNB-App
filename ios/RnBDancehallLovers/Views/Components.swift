import SwiftUI
import AVFoundation
import SafariServices

enum Rdl {
    static let ink = Color(hex: 0x0A0A0F), soft = Color(hex: 0xF4F4F8), lime = Color(hex: 0xB6F54B), pink = Color(hex: 0xFF5C7E)
    static let yellow = Color(hex: 0xFFE95F), mint = Color(hex: 0x5FE3C0), blue = Color(hex: 0x4FA8FF), purple = Color(hex: 0xC11FD6)
    static let mute = Color(hex: 0x737373), heart = Color(hex: 0xFF3040)
    /* The web app's bright look: the page, hairlines, empty pictures, and the six round shortcuts in order. */
    static let page = Color(hex: 0xF2F2F2), line = Color(hex: 0xE5E5E5), blank = Color(hex: 0xD9D9DE)
    static let six = [yellow, Color(hex: 0xFF7FA8), Color(hex: 0x5CC8FF), Color(hex: 0xFFA63D), mint, Color(hex: 0xC4A1FF)]
    /* Only the small icon beside a heading carries one of these. */
    static let hot = Color(hex: 0xFF3D77), green = Color(hex: 0x12B866), sky = Color(hex: 0x1E9BFF), violet = Color(hex: 0x9B4DFF)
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
        .frame(height: 46).padding(.horizontal, 16).padding(.top, 58).padding(.bottom, 12)
    }
}

struct BigTitle: View {
    let title: String
    var body: some View { Text(title).font(.rdl(32, .heavy)).kerning(-0.9).padding(.horizontal, 16).padding(.bottom, 14) }
}

/* A tag in a row of tags. The chosen one is yellow with a black edge. */
struct Tag: View {
    let title: String
    let on: Bool
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Text(title).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).lineLimit(1).padding(.horizontal, 16).frame(height: 44)
                .background(Capsule().fill(on ? Rdl.yellow : .white)).overlay(Capsule().strokeBorder(on ? Color.black : Rdl.line, lineWidth: 1))
        }
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

struct SectionTitle: View {
    let title, icon: String
    let tint: Color
    var onAll: (() -> Void)?
    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(tint)
            Text(title).font(.rdl(22, .heavy)).kerning(-0.4).accessibilityAddTraits(.isHeader)
            Spacer()
            if let onAll {
                Button(action: onAll) { Text("View all").font(.rdl(14, .bold)).underline().foregroundStyle(Rdl.ink).frame(minHeight: 44) }
                    .accessibilityLabel("View all, \(title)")
            }
        }
        .frame(minHeight: 44).padding(.horizontal, 16).padding(.top, 18).padding(.bottom, 6)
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
