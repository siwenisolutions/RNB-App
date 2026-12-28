import SwiftUI
import AVFoundation
import SafariServices

enum Rdl {
    static let ink = Color(hex: 0x0A0A0F), soft = Color(hex: 0xF4F4F8), lime = Color(hex: 0xB6F54B), pink = Color(hex: 0xFF5C7E)
    static let yellow = Color(hex: 0xFFE95F), mint = Color(hex: 0x5FE3C0), blue = Color(hex: 0x4FA8FF), purple = Color(hex: 0xC11FD6)
    static let mute = Color(hex: 0x737373), heart = Color(hex: 0xFF3040)
}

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
    var body: some View {
        Rectangle().fill(Rdl.ink).overlay {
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

/* The website's header video and people's videos: looping, muted unless asked. */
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

/* Banner used at the top of Home, Tickets, Merch and Profile. */
struct Banner<Background: View, Trailing: View>: View {
    let section, title, detail: String
    var action: String?
    var icon = "ticket"
    var onAction: () -> Void = {}
    var colours = false
    @ViewBuilder var background: Background
    @ViewBuilder var trailing: Trailing

    var body: some View {
        ZStack(alignment: .topLeading) {
            background.frame(height: 372).clipped()
            LinearGradient(colors: [Rdl.ink.opacity(0.4), Rdl.ink.opacity(0.55)], startPoint: .top, endPoint: .bottom)
            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 10) {
                    Image("Logo").resizable().scaledToFit().frame(height: 40)
                    Text(section).font(.rdl(17, .bold)).foregroundStyle(.white).padding(.bottom, 4).overlay(alignment: .bottom) { Rectangle().fill(Rdl.lime).frame(height: 3) }
                    Spacer()
                    trailing
                }
                (colours ? brandWords(title) : Text(title).foregroundStyle(.white)).font(.rdl(34, .heavy)).padding(.top, 14).lineSpacing(-4)
                Text(detail).font(.rdl(14, .medium)).foregroundStyle(.white).padding(.top, 6).frame(maxWidth: 300, alignment: .leading)
                if let action { LimeButton(title: action, icon: icon, action: onAction).padding(.top, 14) }
            }
            .padding(.horizontal, 20)
            .padding(.top, 62)
            VStack { Spacer(); UnevenRoundedRectangle(topLeadingRadius: 30, topTrailingRadius: 30).fill(Rdl.soft).frame(height: 30) }
        }
        .frame(height: 372)
    }
}

extension Banner where Trailing == EmptyView {
    init(section: String, title: String, detail: String, action: String? = nil, icon: String = "ticket", onAction: @escaping () -> Void = {}, colours: Bool = false, @ViewBuilder background: () -> Background) {
        self.init(section: section, title: title, detail: detail, action: action, icon: icon, onAction: onAction, colours: colours, background: background, trailing: { EmptyView() })
    }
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

struct CircleButton: View {
    let icon: String
    let label: String
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(Rdl.ink)
                .frame(width: 44, height: 44).background(Circle().fill(.white))
        }
        .accessibilityLabel(label)
    }
}

struct ChipView: View {
    let title: String
    let on: Bool
    var color = Rdl.pink
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Text(title).font(.rdl(15, .bold)).foregroundStyle(on && color == Rdl.purple ? .white : Rdl.ink)
                .padding(.horizontal, 18).padding(.vertical, 11)
                .background(Capsule().fill(on ? color : .white))
        }
    }
}

struct SectionTitle: View {
    let title: String
    var body: some View { Text(title).font(.rdl(20, .bold)).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 20) }
}
