import SwiftUI

/* The ticket and merch pop-up: a white rounded sheet over a dark picture, with the button fixed at the bottom. */
struct ProductSheet<Corner: View, Bar: View, Content: View>: View {
    @Environment(\.dismiss) private var dismiss
    let behind: Int?
    @ViewBuilder var corner: Corner
    @ViewBuilder var bar: Bar
    @ViewBuilder var content: Content
    var body: some View {
        VStack(spacing: 12) {
            HStack {
                CircleButton(icon: "chevron.left", label: "Back") { dismiss() }
                Spacer()
                corner
            }
            .padding(.horizontal, 16).padding(.top, 60)
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    Capsule().fill(Color(hex: 0xD5D5DB)).frame(width: 38, height: 5).frame(maxWidth: .infinity).padding(.bottom, 12)
                    content
                }
                .padding(.horizontal, 20).padding(.top, 10).padding(.bottom, 20)
            }
            .safeAreaInset(edge: .bottom) { HStack(spacing: 10) { bar }.padding(16).background(.white) }
            .background(.white)
            .clipShape(UnevenRoundedRectangle(topLeadingRadius: 28, topTrailingRadius: 28))
        }
        .background(alignment: .top) {
            ZStack(alignment: .top) {
                Rdl.ink
                Photo(id: behind).frame(height: 220).clipped().overlay(Rdl.ink.opacity(0.6))
            }
        }
        .ignoresSafeArea(edges: .top)
        .background(.white)
    }
}

struct TopPill: View {
    let text: String
    let icon: String
    var body: some View {
        HStack(spacing: 8) { Image(systemName: icon).font(.system(size: 15, weight: .semibold)); Text(text).font(.rdl(14, .bold)) }
            .foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 42).background(Capsule().fill(Rdl.ink))
    }
}

/* One big photo with up to four small ones beside it. */
struct SidePhotos: View {
    let list: [Int]
    @State private var on = 0
    init(photos: [Int]) {
        var seen = Set<Int>()
        list = Array(photos.filter { seen.insert($0).inserted }.prefix(4))
    }
    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Photo(id: list.indices.contains(on) ? list[on] : nil, small: false).aspectRatio(0.94, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 26))
            if list.count > 1 {
                VStack(spacing: 10) {
                    ForEach(Array(list.enumerated()), id: \.offset) { n, id in
                        Button { on = n } label: {
                            Photo(id: id).frame(width: 62, height: 62).clipShape(RoundedRectangle(cornerRadius: 16))
                                .overlay(RoundedRectangle(cornerRadius: 16).stroke(n == on ? Rdl.ink : Color(hex: 0xE6E6EB), lineWidth: 2))
                        }
                        .accessibilityLabel("Photo \(n + 1)")
                    }
                }
            }
        }
        .padding(.top, 14)
    }
}

struct Facts: View {
    let items: [(String, String)]
    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            ForEach(items, id: \.1) { item in
                VStack(spacing: 6) { Image(systemName: item.0).font(.system(size: 19)).frame(height: 24); Text(item.1).font(.rdl(12)).multilineTextAlignment(.center) }
                    .foregroundStyle(Rdl.ink).frame(maxWidth: .infinity)
            }
        }
        .padding(.vertical, 18)
    }
}

/* Text typed on the website, without emojis. */
func plain(_ s: String) -> String {
    String(s.unicodeScalars.filter { !($0.properties.isEmojiPresentation || $0.value == 0xFE0F || $0.value == 0x200D || ($0.properties.isEmoji && $0.value > 0x238C)) }.map(Character.init))
        .components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespaces) }.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
}
