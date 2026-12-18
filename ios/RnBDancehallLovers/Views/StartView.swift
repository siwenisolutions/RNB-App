import SwiftUI

/* Start screen: event photos drifting behind, the logo with "Old is the new vibe" under it. */
struct StartView: View {
    let onDone: () -> Void
    @State private var drift = false
    @State private var fill = false
    @State private var show = false
    private let columns = [[24, 463, 36], [55, 485, 42], [48, 496, 30]]

    var body: some View {
        GeometryReader { geo in
            let tile = (geo.size.width * 1.35 - 24) / 3 * 4 / 3 + 12
            ZStack {
                Rdl.ink.ignoresSafeArea()
                HStack(spacing: 12) {
                    ForEach(0..<3, id: \.self) { c in
                        VStack(spacing: 12) {
                            ForEach(0..<9, id: \.self) { n in
                                Photo(id: columns[c][n % 3]).aspectRatio(0.75, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 22))
                            }
                        }
                        .offset(y: c == 1 ? (drift ? 0 : -tile * 3) : (drift ? -tile * 3 : 0))
                    }
                }
                .frame(width: geo.size.width * 1.35)
                .rotationEffect(.degrees(-9))
                .frame(width: geo.size.width, height: geo.size.height)
                RadialGradient(colors: [Rdl.ink.opacity(0.62), Rdl.ink.opacity(0.9), Rdl.ink], center: .center, startRadius: 0, endRadius: geo.size.height * 0.75)
                    .ignoresSafeArea()
                VStack(spacing: 0) {
                    Image("Logo").resizable().scaledToFit().frame(height: 150)
                    (Text("OLD IS THE ").foregroundStyle(.white) + Text("NEW VIBE").foregroundStyle(Rdl.purple))
                        .font(.rdl(30, .heavy)).padding(.top, 18).opacity(show ? 1 : 0)
                    Text("90S & 00S R&B · DANCEHALL · OLD SCHOOL").font(.rdl(12, .bold)).kerning(1.8)
                        .foregroundStyle(.white.opacity(0.62)).padding(.top, 10).opacity(show ? 1 : 0)
                }
                .padding(24)
                VStack {
                    Spacer()
                    Capsule().fill(.white.opacity(0.16)).frame(width: 120, height: 4)
                        .overlay(alignment: .leading) {
                            Capsule().fill(LinearGradient(colors: [Rdl.pink, Rdl.yellow, Rdl.mint, Rdl.blue, Rdl.purple], startPoint: .leading, endPoint: .trailing))
                                .frame(width: fill ? 120 : 0, height: 4)
                        }
                        .padding(.bottom, 48)
                }
            }
        }
        .contentShape(Rectangle())
        .onTapGesture(perform: onDone)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("RnB Dancehall Lovers. Old is the new vibe.")
        .onAppear {
            withAnimation(.linear(duration: 16).repeatForever(autoreverses: false)) { drift = true }
            withAnimation(.easeOut(duration: 0.7).delay(0.9)) { show = true }
            withAnimation(.easeInOut(duration: 3)) { fill = true }
        }
        .task { try? await Task.sleep(for: .seconds(3.15)); onDone() }
    }
}
