import SwiftUI

/* Seasonal themes. The date in Zimbabwe picks the season, with the same dates and colours as
   season.js on the web. It only decorates: it never changes the layout or takes a tap. */
struct SeasonLook { let hi: String; let colors: [UInt32]; let shape: String; let hang: String }

enum Season {
    static let looks: [String: SeasonLook] = [
        "newyear": .init(hi: "Happy New Year", colors: [0x1B1F4B, 0xFFD34D, 0xFF5C7E, 0x5FE3C0], shape: "bits", hang: "star"),
        "christmas": .init(hi: "Merry Christmas", colors: [0xB3122A, 0x0B6B3A, 0xFFD34D, 0xFFFFFF], shape: "snow", hang: "bulb"),
        "valentines": .init(hi: "Happy Valentine’s Day", colors: [0xD81E5B, 0xFF8FAE, 0xFF5C7E, 0xFFD1DE], shape: "heart", hang: "heart"),
        "easter": .init(hi: "Happy Easter", colors: [0x6A4BC4, 0xFFD86B, 0x7FD8BE, 0xFF9FB6], shape: "egg", hang: "egg"),
        "independence": .init(hi: "Happy Independence Day", colors: [0x1A7A3A, 0xFFD200, 0xD40000, 0x141210], shape: "bits", hang: "flag"),
        "halloween": .init(hi: "Happy Halloween", colors: [0xC9540A, 0x3B1D52, 0xFF9A2E, 0x141210], shape: "leaf", hang: "bulb"),
    ]

    /* Easter Sunday as month and day. */
    static func easter(_ y: Int) -> (m: Int, d: Int) {
        let a = y % 19, b = y / 100, c = y % 100, d = b / 4, e = b % 4, g = (8 * b + 13) / 25
        let h = (19 * a + b - d - g + 15) % 30, i = c / 4, k = c % 4
        let l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451, n = h + l - 7 * m + 114
        return (n / 31, n % 31 + 1)
    }

    static func today(_ now: Date = Date()) -> String {
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "Africa/Harare") ?? .current
        let p = cal.dateComponents([.year, .month, .day], from: now), y = p.year ?? 2026, md = (p.month ?? 1) * 100 + (p.day ?? 1)
        let e = easter(y)
        let sunday = cal.date(from: DateComponents(year: y, month: e.m, day: e.d)) ?? now
        let away = cal.dateComponents([.day], from: sunday, to: cal.startOfDay(for: now)).day ?? 99
        if md >= 1228 || md <= 103 { return "newyear" }
        if md >= 1201 { return "christmas" }
        if (207...214).contains(md) { return "valentines" }
        if (-3...1).contains(away) { return "easter" }
        if (415...418).contains(md) { return "independence" }
        if (1025...1031).contains(md) { return "halloween" }
        return ""
    }

    static func tint(_ hex: UInt32) -> Color {
        Color(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
    }

    /* One small shape on a 24 by 24 square. */
    static func path(_ kind: String) -> Path {
        func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x, y: y) }
        var p = Path()
        switch kind {
        case "snow": p.addEllipse(in: CGRect(x: 4, y: 4, width: 16, height: 16))
        case "bits": p.addRoundedRect(in: CGRect(x: 7, y: 4, width: 10, height: 16), cornerSize: CGSize(width: 2, height: 2))
        case "egg": p.addEllipse(in: CGRect(x: 4, y: 2, width: 16, height: 20))
        case "flag": p.move(to: at(3, 2)); p.addLine(to: at(21, 2)); p.addLine(to: at(12, 22)); p.closeSubpath()
        case "heart":
            p.move(to: at(12, 21)); p.addCurve(to: at(2, 8), control1: at(5, 15), control2: at(2, 12)); p.addCurve(to: at(12, 6), control1: at(2, 2), control2: at(10, 1))
            p.addCurve(to: at(22, 8), control1: at(14, 1), control2: at(22, 2)); p.addCurve(to: at(12, 21), control1: at(22, 12), control2: at(19, 15)); p.closeSubpath()
        case "star":
            for i in 0..<10 {
                let r: Double = i % 2 == 0 ? 11 : 5, t = Double.pi * Double(i) / 5 - Double.pi / 2
                let q = CGPoint(x: 12 + r * cos(t), y: 12 + r * sin(t))
                if i == 0 { p.move(to: q) } else { p.addLine(to: q) }
            }
            p.closeSubpath()
        case "leaf": p.move(to: at(12, 2)); p.addCurve(to: at(12, 22), control1: at(19, 7), control2: at(20, 15)); p.addCurve(to: at(12, 2), control1: at(4, 15), control2: at(5, 7)); p.closeSubpath()
        default:
            p.addRect(CGRect(x: 9.5, y: 1, width: 5, height: 4)); p.move(to: at(12, 4)); p.addCurve(to: at(18, 15), control1: at(16, 7), control2: at(18, 11))
            p.addCurve(to: at(6, 15), control1: at(18, 23), control2: at(6, 23)); p.addCurve(to: at(12, 4), control1: at(6, 11), control2: at(8, 7)); p.closeSubpath()
        }
        return p
    }
}

/* mode: "auto" follows the date, "off" shows nothing, or one season by name. */
struct SeasonLayer: View {
    var mode: String = "auto"
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var start = Date()
    @State private var falling = true
    @State private var greeting = false

    private var look: SeasonLook? { Season.looks[mode.isEmpty || mode == "auto" ? Season.today() : mode] }

    var body: some View {
        if let look {
            ZStack(alignment: .top) {
                garland(look).frame(height: 18)
                if falling && !still { fall(look).ignoresSafeArea() }
                if greeting {
                    HStack(spacing: 8) {
                        Season.path(look.hang).fill(Season.tint(look.colors[1])).frame(width: 24, height: 24).scaleEffect(0.75)
                        Text(look.hi).font(.system(size: 15, weight: .bold)).foregroundStyle(.white)
                    }
                    .padding(.horizontal, 16).padding(.vertical, 8)
                    .background(Capsule().fill(Season.tint(look.colors[0])))
                    .padding(.top, 14)
                    .transition(.move(edge: .top).combined(with: .opacity))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
            .task {
                try? await Task.sleep(for: .seconds(0.6)); withAnimation(.snappy) { greeting = true }
                try? await Task.sleep(for: .seconds(4)); withAnimation(.snappy) { greeting = false }
                try? await Task.sleep(for: .seconds(14)); falling = false
            }
        }
    }

    private func garland(_ look: SeasonLook) -> some View {
        Canvas { ctx, size in
            var line = Path(); line.move(to: CGPoint(x: 0, y: 1)); var x: CGFloat = 0
            while x < size.width { line.addQuadCurve(to: CGPoint(x: x + 160, y: 1), control: CGPoint(x: x + 80, y: 12)); x += 160 }
            ctx.stroke(line, with: .color(Color(white: 0.54)), lineWidth: 1)
            var i = 0
            while CGFloat(i) * 40 < size.width {
                draw(&ctx, look.hang, Season.tint(look.colors[i % 4]), CGPoint(x: CGFloat(i) * 40 + 10, y: i % 3 == 0 ? 3 : 5), 12, 0); i += 1
            }
        }
    }

    private func fall(_ look: SeasonLook) -> some View {
        TimelineView(.animation) { clock in
            Canvas { ctx, size in
                let time = clock.date.timeIntervalSince(start)
                for i in 0..<26 {
                    let t = (time - Double(i) * 0.35) / Double(6 + i * 13 % 6)
                    if t <= 0 || t >= 1 { continue }
                    let side = CGFloat(8 + i * 7 % 11), fade = t < 0.08 ? t / 0.08 : t > 0.85 ? (1 - t) / 0.15 : 1
                    let c: Color = look.shape == "snow" ? .white : Season.tint(look.colors[i % 4])
                    let x = size.width * CGFloat((i * 37 + 3) % 100) / 100 + CGFloat((i * 53) % 90 - 45) * CGFloat(t)
                    draw(&ctx, look.shape, c.opacity(0.9 * fade), CGPoint(x: x, y: size.height * 1.05 * CGFloat(t) - side), side, (i % 2 == 0 ? -300 : 340) * t)
                }
            }
        }
    }

    private func draw(_ ctx: inout GraphicsContext, _ kind: String, _ c: Color, _ at: CGPoint, _ side: CGFloat, _ turn: Double) {
        var one = ctx
        one.translateBy(x: at.x + side / 2, y: at.y + side / 2); one.rotate(by: .degrees(turn)); one.scaleBy(x: side / 24, y: side / 24); one.translateBy(x: -12, y: -12)
        let p = Season.path(kind); one.fill(p, with: .color(c))
        if kind == "snow" { one.stroke(p, with: .color(Season.tint(0xBCD4EA)), lineWidth: 2) }
    }
}
