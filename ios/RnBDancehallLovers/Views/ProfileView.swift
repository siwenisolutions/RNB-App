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
                Banner(section: "Profile", title: "Your\nprofile",
                       detail: "\(sound)\(cityLine)\n\(saved.count) saved post\(saved.count == 1 ? "" : "s")",
                       action: "See all photos", icon: "photo.on.rectangle", onAction: { path.append(Route.official) }) {
                    Slideshow(ids: [36, 463, 485, 24, 496])
                }
                Button { path.append(Route.official) } label: {
                    HStack(spacing: 12) {
                        Image("Logo").resizable().scaledToFit().padding(9).frame(width: 56, height: 56).background(Circle().fill(Rdl.ink))
                        VStack(alignment: .leading, spacing: 2) {
                            Text("RnB Dancehall Lovers").font(.rdl(16, .bold))
                            Text("\(model.allPhotos.count) photos · \(model.all.count) events").font(.rdl(13)).foregroundStyle(Rdl.mute)
                        }
                        Spacer()
                        Text(model.following ? "Following" : "Follow").font(.rdl(15, .bold)).foregroundStyle(Rdl.purple)
                    }
                    .foregroundStyle(Rdl.ink).padding(14).background(RoundedRectangle(cornerRadius: 26).fill(.white))
                }
                .padding(.horizontal, 20)
                Button { web = URL(string: "\(Media.origin)/account?view=payments").map { WebLink(url: $0) } } label: {
                    HStack(spacing: 12) { Image(systemName: "wallet.pass"); Text("Tickets and payments").font(.rdl(15)); Spacer(); Image(systemName: "arrow.up.right").foregroundStyle(Rdl.mute) }
                        .foregroundStyle(Rdl.ink).padding(16).background(RoundedRectangle(cornerRadius: 18).fill(.white))
                }
                .padding(.horizontal, 20).padding(.top, 8)
                SectionTitle(title: "Account").padding(.top, 18).padding(.bottom, 6)
                if model.social.signedIn {
                    accountRow("Log out", [model.social.name, model.social.email].filter { !$0.isEmpty }.joined(separator: " · ")) { model.social.forget(); model.social.say("Logged out") }
                    accountRow("Delete my account", "", Rdl.heart) { deleting = true }
                } else { accountRow("Log in or create an account", "To like, comment and share posts") { model.social.askLogin = true } }
                SectionTitle(title: "Saved").padding(.top, 18).padding(.bottom, 10)
                if saved.isEmpty {
                    Text("Tap the bookmark on any post to keep it here.").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.horizontal, 20)
                } else {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(saved) { p in Photo(id: p.photos.first).frame(width: 110, height: 140).clipShape(RoundedRectangle(cornerRadius: 18)).onTapGesture { path.append(Route.post(p.id)) } }
                        }
                        .padding(.horizontal, 20)
                    }
                }
                SectionTitle(title: "Contact").padding(.top, 22).padding(.bottom, 6)
                ForEach(links, id: \.0) { item in
                    Button {
                        guard let u = URL(string: item.1) else { return }
                        if u.scheme == "https" { web = WebLink(url: u) } else { openURL(u) }
                    } label: {
                        HStack { Text(item.0).font(.rdl(15)); Spacer(); Image(systemName: "arrow.up.right").foregroundStyle(Rdl.mute) }
                            .foregroundStyle(Rdl.ink).padding(16).background(RoundedRectangle(cornerRadius: 18).fill(.white))
                    }
                    .padding(.horizontal, 20).padding(.vertical, 4)
                }
                Text("Version \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")" + (model.site.address.map { " · \($0)" } ?? ""))
                    .font(.rdl(13)).foregroundStyle(Rdl.mute).padding(20)
            }
            .padding(.bottom, 120)
        }
        .background(Rdl.soft)
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
        .sheet(isPresented: $deleting) { DeleteAccountSheet().environment(model) }
    }

    private func accountRow(_ title: String, _ sub: String, _ color: Color = Rdl.ink, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 2) { Text(title).font(.rdl(15)).foregroundStyle(color); if !sub.isEmpty { Text(sub).font(.rdl(13)).foregroundStyle(Rdl.mute) } }
                .frame(maxWidth: .infinity, alignment: .leading).padding(16).background(RoundedRectangle(cornerRadius: 18).fill(.white))
        }
        .padding(.horizontal, 20).padding(.vertical, 4)
    }

    private var links: [(String, String)] {
        let s = model.site
        var out: [(String, String)] = []
        if let u = s.instagramUrl { out.append(("Instagram", u)) }
        if let u = s.tiktokUrl { out.append(("TikTok", u)) }
        if let u = s.facebookUrl { out.append(("Facebook", u)) }
        if let u = s.whatsappUrl { out.append(("WhatsApp channel", u)) }
        if let e = s.email ?? s.contactEmail { out.append(("Email \(e)", "mailto:\(e)")) }
        if let p = s.phone { out.append(("Call \(p)", "tel:" + p.replacingOccurrences(of: " ", with: ""))) }
        out += [("Terms of use", "\(Media.origin)/terms"), ("Privacy and cookies", "\(Media.origin)/privacy"), ("Tickets, returns and refunds", "\(Media.origin)/returns")]
        return out
    }
}
