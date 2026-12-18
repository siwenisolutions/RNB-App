import SwiftUI

/* Four slides, then three quick questions on top of a photo from our nights. */
struct OnboardingView: View {
    @Environment(AppModel.self) private var model
    @State private var page = 0
    @State private var step = 0
    @State private var sound = "all"
    @State private var city = ""
    @State private var wants: Set<String> = []

    private let slides: [(Color, String, String, Bool)] = [
        (Rdl.lime, "Your night out, sorted.", "Find R&B and dancehall nights, see the line-up and get tickets in a few taps.", false),
        (Color(hex: 0x1B1030), "Tickets, tables and early access.", "Tickets are sold on Megaticket and open right inside the app.", true),
        (Rdl.pink, "Find the night near you.", "See every event on the map and get directions in one tap.", false),
        (Rdl.blue, "Photos, music and merch.", "Every photo from our nights, the playlists and the official merch.", false),
    ]

    var body: some View {
        TabView(selection: $page) {
            ForEach(0..<slides.count, id: \.self) { i in slide(i).tag(i) }
            questions.tag(slides.count)
        }
        .tabViewStyle(.page(indexDisplayMode: .always))
        .ignoresSafeArea()
        .animation(.easeInOut, value: page)
    }

    private func slide(_ i: Int) -> some View {
        let (bg, title, text, dark) = slides[i]
        let fg: Color = dark ? .white : Rdl.ink
        return ZStack(alignment: .bottomLeading) {
            bg.ignoresSafeArea()
            Group {
                switch i {
                case 0:
                    ZStack {
                        Photo(id: 42).frame(width: 150, height: 196).clipShape(RoundedRectangle(cornerRadius: 26)).rotationEffect(.degrees(-8)).offset(x: -90, y: -40)
                        Photo(id: 55).frame(width: 160, height: 206).clipShape(RoundedRectangle(cornerRadius: 26)).rotationEffect(.degrees(7)).offset(x: 90, y: -60)
                        Photo(id: 48).frame(width: 190, height: 132).clipShape(RoundedRectangle(cornerRadius: 26)).rotationEffect(.degrees(-3)).offset(y: 110)
                        Image("Logo").resizable().scaledToFit().frame(height: 110).offset(y: 20)
                    }
                    .frame(maxHeight: .infinity, alignment: .top).padding(.top, 150)
                case 1:
                    ZStack { Slideshow(ids: [24, 36, 485, 463, 472], seconds: 3); LinearGradient(colors: [.clear, Rdl.ink.opacity(0.92)], startPoint: .top, endPoint: .bottom) }.ignoresSafeArea()
                case 2:
                    Photo(id: 36).frame(height: 330).clipShape(RoundedRectangle(cornerRadius: 32)).padding(.horizontal, 24).frame(maxHeight: .infinity, alignment: .top).padding(.top, 110)
                default:
                    ZStack {
                        Photo(id: 30).frame(width: 160, height: 200).clipShape(RoundedRectangle(cornerRadius: 26)).rotationEffect(.degrees(-7)).offset(x: -80)
                        Photo(id: 496).frame(width: 150, height: 190).clipShape(RoundedRectangle(cornerRadius: 26)).rotationEffect(.degrees(8)).offset(x: 80, y: 40)
                    }
                    .frame(maxHeight: .infinity, alignment: .top).padding(.top, 140)
                }
            }
            VStack(alignment: .leading, spacing: 12) {
                Text(title).font(.rdl(40, .heavy)).foregroundStyle(fg)
                Text(text).font(.rdl(16, .medium)).foregroundStyle(fg.opacity(0.78))
                Button { page = i + 1 } label: {
                    Text(i == 0 ? "Get started" : "Next").font(.rdl(16, .bold)).foregroundStyle(i == 0 ? .white : Rdl.ink)
                        .frame(maxWidth: .infinity, minHeight: 56).background(Capsule().fill(i == 0 ? Rdl.purple : Rdl.lime))
                }
                .padding(.top, 12)
            }
            .padding(.horizontal, 24).padding(.bottom, 70)
            VStack { HStack { Spacer(); Button("Skip") { page = slides.count }.font(.rdl(15, .bold)).foregroundStyle(fg) }; Spacer() }.padding(.top, 60).padding(.horizontal, 20)
        }
    }

    private var questions: some View {
        let q = [("Your sound", "What do you play on repeat?", "Pick your sound"),
                 ("Your city", "Where do you go out?", "Pick your city"),
                 ("Your plans", "What are you here for?", "Pick all that fit")][step]
        return ZStack(alignment: .topLeading) {
            Photo(id: [36, 485, 24][step], small: false).ignoresSafeArea()
            LinearGradient(colors: [Rdl.ink.opacity(0.55), Rdl.ink.opacity(0.82)], startPoint: .top, endPoint: .bottom).ignoresSafeArea()
            VStack(alignment: .leading, spacing: 16) {
                Button { if step > 0 { step -= 1 } else { page = slides.count - 1 } } label: {
                    Image(systemName: "chevron.left").foregroundStyle(.white).frame(width: 48, height: 48).background(Circle().fill(.white.opacity(0.14)))
                }
                .accessibilityLabel("Back")
                Text(q.0).font(.rdl(13, .heavy)).foregroundStyle(Rdl.ink).padding(.horizontal, 14).padding(.vertical, 7).background(Capsule().fill(Rdl.lime)).padding(.top, 30)
                Text(q.1).font(.rdl(42, .heavy)).foregroundStyle(.white)
                Spacer()
                VStack(alignment: .leading, spacing: 10) {
                    HStack { Text(q.2).font(.rdl(19, .bold)); Spacer(); Text("\(step + 1)/3").font(.rdl(13, .bold)).foregroundStyle(Rdl.mute) }
                    switch step {
                    case 0:
                        option("R&B", Color(hex: 0xFFD84A), Rdl.ink, sound == "rnb") { sound = "rnb"; step = 1 }
                        option("Dancehall", Rdl.ink, .white, sound == "dancehall") { sound = "dancehall"; step = 1 }
                        option("Both", Color(hex: 0xF2F2F6), Rdl.ink, sound == "all") { sound = "all"; step = 1 }
                    case 1:
                        option("Bulawayo", Rdl.pink, Rdl.ink, city == "Bulawayo") { city = "Bulawayo"; step = 2 }
                        option("Harare", Rdl.blue, Rdl.ink, city == "Harare") { city = "Harare"; step = 2 }
                        option("Johannesburg", Color(hex: 0xAAFF5F), Rdl.ink, city == "Johannesburg") { city = "Johannesburg"; step = 2 }
                        option("Somewhere else", Color(hex: 0xF2F2F6), Rdl.ink, city == "Other") { city = "Other"; step = 2 }
                    default:
                        ForEach([("tickets", "Tickets and events"), ("photos", "Photos"), ("music", "Music and playlists"), ("merch", "Merch")], id: \.0) { item in
                            let (k, l) = item
                            option(l, wants.contains(k) ? Rdl.lime : Color(hex: 0xF2F2F6), Rdl.ink, wants.contains(k)) {
                                if wants.contains(k) { wants.remove(k) } else { wants.insert(k) }
                            }
                        }
                        Button {
                            model.sound = sound; model.city = city
                            withAnimation { model.onboarded = true }
                        } label: {
                            Text("Finish").font(.rdl(16, .bold)).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 56).background(Capsule().fill(Rdl.purple))
                        }
                    }
                }
                .padding(20)
                .background(RoundedRectangle(cornerRadius: 34).fill(.white))
                .padding(.bottom, 40)
            }
            .padding(.horizontal, 24).padding(.top, 60)
        }
    }

    private func option(_ title: String, _ bg: Color, _ fg: Color, _ on: Bool, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 8) { Text(title).font(.rdl(16, .bold)); if on { Image(systemName: "checkmark") } }
                .foregroundStyle(fg).frame(maxWidth: .infinity, minHeight: 54).background(Capsule().fill(bg))
        }
    }
}
