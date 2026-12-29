import SwiftUI

struct ProfileView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    @Binding var path: NavigationPath
    @State private var web: WebLink?
    @State private var deleting = false

    var body: some View {
        let saved = model.feed.filter { model.saved.contains($0.id) }
        let sound = ["rnb": "R&B", "dancehall": "Dancehall"][model.sound] ?? "R&B and dancehall"
        let cityLine = (model.city.isEmpty || model.city == "Other") ? "" : " · \(model.city)"
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                TopBar { CircleButton(icon: "plus", label: "New post") { if !model.social.needsLogin() { path.append(Route.newPost) } } }
                HStack(spacing: 14) {
                    Circle().fill(Rdl.yellow).frame(width: 84, height: 84).overlay {
                        if model.social.signedIn { Text(model.social.name.prefix(1).uppercased()).font(.rdl(32, .heavy)) } else { Image(systemName: "person").font(.system(size: 30, weight: .medium)) }
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text(model.social.signedIn ? model.social.name : "Your profile").font(.rdl(24, .heavy)).kerning(-0.4)
                        Text("\(sound)\(cityLine)").font(.rdl(14)).foregroundStyle(Rdl.mute)
                        Text("\(saved.count) saved post\(saved.count == 1 ? "" : "s")").font(.rdl(14)).foregroundStyle(Rdl.mute)
                    }
                }
                .padding(.horizontal, 16)
                if !model.social.signedIn { LimeButton(title: "Log in or create an account", icon: "person.badge.plus", full: true) { model.social.askLogin = true }.padding(.horizontal, 16).padding(.top, 16) }
                SectionTitle(title: "Account", icon: "person", tint: Rdl.sky)
                account
                SectionTitle(title: "Saved", icon: "square.grid.2x2", tint: Rdl.violet)
                if saved.isEmpty { Note(text: "Tap the bookmark on any post to keep it here.") }
                else {
                    Rail { ForEach(saved) { p in Button { path.append(Route.post(p.id)) } label: { Photo(id: p.photos.first).frame(width: 110, height: 140).clipShape(RoundedRectangle(cornerRadius: 18)) }.accessibilityLabel("Saved post") } }
                }
                SectionTitle(title: "About us", icon: "music.note", tint: Rdl.green)
                about
                if !reach.isEmpty { SectionTitle(title: "Contact", icon: "mappin.and.ellipse", tint: Rdl.hot); linkRows(reach) }
                SectionTitle(title: "Terms and privacy", icon: "lock", tint: Rdl.sky)
                linkRows([("Terms of use", "\(Media.origin)/terms"), ("Privacy and cookies", "\(Media.origin)/privacy"), ("Tickets, returns and refunds", "\(Media.origin)/returns")])
                Text("Version \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")" + (model.site.address.map { " · \($0)" } ?? ""))
                    .font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 16).padding(.vertical, 20)
            }
            .padding(.bottom, 130)
        }
        .background(Rdl.page)
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
        .sheet(isPresented: $deleting) { DeleteAccountSheet().environment(model) }
    }

    /* Rows of one kind sit in one white box, with a hairline between them. */
    private func group<C: View>(@ViewBuilder _ rows: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 0, content: rows).background(.white).clipShape(RoundedRectangle(cornerRadius: 22)).padding(.horizontal, 16)
    }
    private func line(_ title: String, _ sub: String = "", first: Bool = false, out: Bool = false, color: Color = Rdl.ink, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(.rdl(16)).foregroundStyle(color).multilineTextAlignment(.leading)
                    if !sub.isEmpty { Text(sub).font(.rdl(13)).foregroundStyle(Rdl.mute) }
                }
                Spacer()
                if out { Image(systemName: "arrow.up.right").font(.system(size: 14, weight: .medium)).foregroundStyle(Rdl.mute) }
            }
            .padding(.horizontal, 16).padding(.vertical, 8).frame(minHeight: 54).contentShape(Rectangle())
            .overlay(alignment: .top) { if !first { Rectangle().fill(Rdl.line).frame(height: 1).padding(.horizontal, 16) } }
        }
    }
    private func linkRows(_ list: [(String, String)]) -> some View {
        group {
            ForEach(Array(list.enumerated()), id: \.offset) { n, item in
                line(item.0, first: n == 0, out: true) {
                    guard let u = URL(string: item.1) else { return }
                    if u.scheme == "https" { web = WebLink(url: u) } else { openURL(u) }
                }
            }
        }
    }

    private var account: some View {
        group {
            line("Tickets and payments", first: true, out: true) { web = URL(string: "\(Media.origin)/account?view=payments").map { WebLink(url: $0) } }
            if model.social.signedIn {
                line("Log out", model.social.email) { model.social.forget(); model.social.say("Logged out") }
                line("Delete my account", color: Rdl.heart) { deleting = true }
            }
        }
    }

    private var about: some View {
        group {
            HStack(spacing: 12) {
                Button { path.append(Route.official) } label: {
                    HStack(spacing: 12) {
                        Image("Logo").resizable().scaledToFit().frame(width: 56, height: 56)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("RnB Dancehall Lovers").font(.rdl(16, .bold)).foregroundStyle(Rdl.ink)
                            Text("\(model.allPhotos.count) photos · \(model.all.count) events").font(.rdl(13)).foregroundStyle(Rdl.mute)
                        }
                        .multilineTextAlignment(.leading)
                    }
                }
                Spacer(minLength: 0)
                Button { model.following.toggle() } label: {
                    Text(model.following ? "Following" : "Follow").font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).fixedSize().padding(.horizontal, 18).frame(height: 44)
                        .background(Capsule().fill(model.following ? Rdl.page : Rdl.lime))
                }
            }
            .padding(14)
            if let text = model.site.aboutText, !text.isEmpty { Text(plain(text)).font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.horizontal, 16).padding(.bottom, 16) }
        }
    }

    private var reach: [(String, String)] {
        let s = model.site
        var out: [(String, String)] = []
        if let u = s.instagramUrl { out.append(("Instagram", u)) }
        if let u = s.tiktokUrl { out.append(("TikTok", u)) }
        if let u = s.facebookUrl { out.append(("Facebook", u)) }
        if let u = s.whatsappUrl { out.append(("WhatsApp channel", u)) }
        if let e = s.email ?? s.contactEmail { out.append(("Email \(e)", "mailto:\(e)")) }
        if let p = s.phone { out.append(("Call \(p)", "tel:" + p.replacingOccurrences(of: " ", with: ""))) }
        return out
    }
}
