import SwiftUI
import PhotosUI
import UniformTypeIdentifiers

/* Pieces for people's posts: their photo, the login, comments, options and a new post. */

struct PersonPhoto: View {
    let author: Author
    var size: CGFloat = 44
    var body: some View {
        Circle().fill([Rdl.pink, Rdl.blue, Rdl.mint, Rdl.yellow][author.id % 4]).frame(width: size, height: size)
            .overlay { Text(author.shown.prefix(1).uppercased()).font(.rdl(size / 2.6, .bold)).foregroundStyle(Rdl.ink) }
            .overlay {
                if let p = author.photo, !p.isEmpty { AsyncImage(url: URL(string: Media.origin + p)) { $0.resizable().scaledToFill() } placeholder: { Color.clear }.frame(width: size, height: size).clipShape(Circle()) }
            }
    }
}

struct Box: ViewModifier {
    var radius: CGFloat = 27
    func body(content: Content) -> some View { content.font(.rdl(16)).padding(.horizontal, 18).padding(.vertical, 15).background(RoundedRectangle(cornerRadius: radius).fill(Rdl.soft)) }
}

struct BigButton: View {
    let title: String
    var color = Rdl.ink
    let action: () -> Void
    var body: some View {
        Button(action: action) { Text(title).font(.rdl(16, .bold)).foregroundStyle(color == Rdl.lime ? Rdl.ink : .white).frame(maxWidth: .infinity, minHeight: 52).background(Capsule().fill(color)) }
    }
}

/* The website's own account: the same email and password. */
struct LoginSheet: View {
    @Environment(AppModel.self) private var model
    @State private var web: WebLink?
    @State private var code = ""
    @State private var wantsCode = false
    @State private var oldEnough = false
    @State private var new = false
    @State private var name = ""
    @State private var email = ""
    @State private var pass = ""
    @State private var busy = false
    @State private var wrong: String?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(new ? "Create your account" : "Log in").font(.rdl(22, .bold))
                if let wrong { Text(wrong).font(.rdl(14)).foregroundStyle(Rdl.heart) }
                if new { TextField("Your name", text: $name).textContentType(.name).modifier(Box()) }
                TextField("Email", text: $email).textContentType(.username).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled().modifier(Box())
                SecureField("Password", text: $pass).textContentType(new ? .newPassword : .password).modifier(Box())
                if !new && wantsCode {
                    TextField("Code from your authenticator app", text: $code).textContentType(.oneTimeCode).textInputAutocapitalization(.never).autocorrectionDisabled().modifier(Box())
                    link("Email me a code instead") { go(sendCode: true) }
                }
                if new {
                    Toggle(isOn: $oldEnough) { Text("I am 16 or older. If you are under 16, make your account on our website so a parent can agree.").font(.rdl(14)) }.tint(Rdl.purple)
                }
                BigButton(title: busy ? "Please wait..." : new ? "Create account" : "Log in") { go() }
                if !new { link("Forgot password?") { web = URL(string: Media.origin + "/account?forgot=1").map { WebLink(url: $0) } } }
                link(new ? "I already have an account" : "Create an account") { new.toggle(); wrong = nil; wantsCode = false }
            }
            .padding(20).padding(.top, 10)
        }
        .foregroundStyle(Rdl.ink).presentationDetents([.medium, .large]).presentationDragIndicator(.visible)
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
    }
    private func link(_ title: String, _ act: @escaping () -> Void) -> some View {
        Button(title, action: act).font(.rdl(15, .bold)).foregroundStyle(Rdl.purple).frame(minHeight: 44)
    }
    private func go(sendCode: Bool = false) {
        if busy { return }
        if (new && name.isEmpty) || email.isEmpty || pass.isEmpty { wrong = "Please fill in every box."; return }
        if new && !oldEnough { wrong = "Please confirm that you are 16 or older."; return }
        busy = true
        Task {
            wrong = await model.social.signIn(name: new ? name : nil, email: email, password: pass, code: code, sendCode: sendCode); busy = false
            wantsCode = model.social.wantsCode; code = ""
            if wrong == nil { model.social.askLogin = false; model.social.say("You are logged in") }
        }
    }
}

struct CommentsSheet: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    let post: String
    let mine: Bool
    @State private var list: [Comment]?
    @State private var text = ""
    @State private var busy = false
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Comments").font(.rdl(22, .bold))
            let shown = list?.filter { !model.social.hidden.contains("by\($0.author.id)") }
            ScrollView {
                if let shown {
                    if shown.isEmpty { Text("No comments yet. Start the conversation.").font(.rdl(14)).foregroundStyle(Rdl.mute).frame(maxWidth: .infinity, alignment: .leading) }
                    LazyVStack(alignment: .leading, spacing: 14) { ForEach(shown) { row($0) } }
                } else { Text("Loading comments...").font(.rdl(14)).foregroundStyle(Rdl.mute).frame(maxWidth: .infinity, alignment: .leading) }
            }
            HStack(spacing: 8) {
                TextField(model.social.signedIn ? "Add a comment" : "Log in to comment", text: $text).modifier(Box())
                    .onChange(of: text) { _, t in if t.count > 300 { text = String(t.prefix(300)) } }
                Button { send() } label: { Image(systemName: "paperplane.fill").font(.system(size: 20)).foregroundStyle(Rdl.ink).frame(width: 52, height: 52).background(Circle().fill(Rdl.lime)) }
                    .accessibilityLabel("Post comment")
            }
        }
        .padding(20).padding(.top, 10).foregroundStyle(Rdl.ink)
        .presentationDetents([.medium, .large]).presentationDragIndicator(.visible)
        .task { await load() }
    }
    private func load() async { list = await model.social.comments(of: post) ?? list ?? [] }
    /* the login opens over the feed, so this sheet steps aside first */
    private func stopped() -> Bool {
        if model.social.signedIn { return false }
        dismiss(); Task { try? await Task.sleep(for: .seconds(0.6)); model.social.askLogin = true }
        return true
    }
    private func act(_ done: String? = nil, _ what: @escaping () async -> String?) {
        if stopped() { return }
        Task { if let e = await what() { model.social.say(e) } else { await load(); if let done { model.social.say(done) } } }
    }
    private func send() {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.isEmpty || busy || stopped() { return }
        busy = true
        Task { let e = await model.social.comment(post, t); busy = false; if let e { model.social.say(e) } else { text = ""; await load() } }
    }
    private func small(_ t: String, _ f: @escaping () -> Void) -> some View { Button(t, action: f).font(.rdl(13, .semibold)).foregroundStyle(Rdl.mute).frame(minHeight: 34) }
    private func row(_ c: Comment) -> some View {
        HStack(alignment: .top, spacing: 10) {
            PersonPhoto(author: c.author, size: 36)
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 6) { Text(c.author.shown).font(.rdl(14, .bold)); Text(Fmt.ago(Fmt.parse(c.at))).font(.rdl(12)).foregroundStyle(Rdl.mute) }
                Text(c.text ?? "").font(.rdl(14))
                HStack(spacing: 16) {
                    small("Reply") { text = "@" + ((c.author.handle ?? "").isEmpty ? c.author.shown.lowercased().replacingOccurrences(of: " ", with: ".") : c.author.handle!) + " " }
                    if c.mine == true || mine { small("Delete") { act("Comment deleted") { await model.social.deleteComment(c.id) } } }
                    if c.mine != true { small("Report") { act("Thanks for letting us know") { await model.social.reportComment(c.id) } } }
                }
            }
            Spacer()
            Button { act { await model.social.likeComment(c.id, c.liked != true) } } label: {
                VStack(spacing: 2) {
                    Image(systemName: c.liked == true ? "heart.fill" : "heart").font(.system(size: 16)).foregroundStyle(c.liked == true ? Rdl.heart : Rdl.mute)
                    if (c.likes ?? 0) > 0 { Text("\(c.likes ?? 0)").font(.rdl(12)).foregroundStyle(Rdl.mute) }
                }
                .frame(width: 44, height: 44)
            }
            .accessibilityLabel(c.liked == true ? "Unlike comment" : "Like comment")
        }
    }
}

private let reasons = ["Spam", "Nudity or sexual content", "Hate speech or symbols", "Violence or dangerous organizations", "Scam or fraud", "False information", "I just do not like it"]

/* The three dots on somebody's post: report and block, or delete when it is yours. */
struct PostOptions: View {
    @Environment(AppModel.self) private var model
    let post: Post
    var color = Rdl.ink
    @State private var open = false
    @State private var reporting = false
    var body: some View {
        if let a = post.author {
            Button { open = true } label: { Image(systemName: "ellipsis").font(.system(size: 20, weight: .bold)).foregroundStyle(color).frame(width: 44, height: 44) }
                .accessibilityLabel("More options")
                .confirmationDialog(post.mine ? "Your post" : a.shown, isPresented: $open, titleVisibility: .visible) {
                    if post.mine { Button("Delete", role: .destructive) { Task { model.social.say(await model.social.deletePost(post.id) ?? "Post deleted") } } }
                    else {
                        Button("Report", role: .destructive) { if !model.social.needsLogin() { reporting = true } }
                        Button("Block \(a.shown)", role: .destructive) { model.social.hide("by\(a.id)"); model.social.say("You will not see \(a.shown) again") }
                    }
                }
                .confirmationDialog("Why are you reporting this post?", isPresented: $reporting, titleVisibility: .visible) {
                    ForEach(reasons, id: \.self) { r in
                        Button(r) { Task { let e = await model.social.reportPost(post.id, r); if e == nil { model.social.hide(post.id) }; model.social.say(e ?? "Thanks. Our team will look at it.") } }
                    }
                }
        }
    }
}

struct DeleteAccountSheet: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State private var pass = ""
    @State private var wrong: String?
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Delete my account").font(.rdl(22, .bold))
            Text("Your account, posts, comments and likes are removed for good. Tickets you already bought still work.").font(.rdl(14))
            if let wrong { Text(wrong).font(.rdl(14)).foregroundStyle(Rdl.heart) }
            SecureField("Your password", text: $pass).textContentType(.password).modifier(Box())
            BigButton(title: "Delete my account", color: Color(hex: 0xD70015)) {
                if pass.isEmpty { return }
                Task { wrong = await model.social.deleteAccount(password: pass); if wrong == nil { model.social.say("Your account is deleted"); dismiss() } }
            }
            Spacer()
        }
        .padding(20).padding(.top, 10).foregroundStyle(Rdl.ink).presentationDetents([.medium]).presentationDragIndicator(.visible)
    }
}

extension Picked {
    static func from(_ i: PhotosPickerItem) async -> Picked? {
        guard let d = try? await i.loadTransferable(type: Data.self) else { return nil }
        if let t = i.supportedContentTypes.first(where: { $0.conforms(to: .movie) }) { return .video(d, t.preferredMIMEType ?? "video/mp4") }
        return UIImage(data: d).map { .photo($0) }
    }
}

struct NewPostView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State private var picked: [PhotosPickerItem] = []
    @State private var files: [Picked] = []
    @State private var caption = ""
    @State private var place = ""
    @State private var busy = false
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 8) { CircleButton(icon: "chevron.left", label: "Back") { dismiss() }; Text("New post").font(.rdl(22, .bold)) }
                PhotosPicker(selection: $picked, maxSelectionCount: 10, matching: .any(of: [.images, .videos])) {
                    if files.isEmpty {
                        VStack(spacing: 8) {
                            Image(systemName: "photo.badge.plus").font(.system(size: 34))
                            Text("Choose photos or videos").font(.rdl(17, .bold))
                            Text("Up to 10, from your library").font(.rdl(14)).foregroundStyle(Rdl.mute)
                        }
                        .foregroundStyle(Rdl.ink).frame(maxWidth: .infinity, minHeight: 260).background(RoundedRectangle(cornerRadius: 32).fill(Rdl.soft))
                    } else { Text("Choose again").font(.rdl(15, .bold)).foregroundStyle(Rdl.purple).frame(minHeight: 44) }
                }
                if !files.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(Array(files.enumerated()), id: \.offset) { _, f in
                                Rectangle().fill(Rdl.ink).frame(width: 200, height: 240).overlay {
                                    if case .photo(let i) = f { Image(uiImage: i).resizable().scaledToFill() } else { Image(systemName: "play.fill").font(.system(size: 44)).foregroundStyle(.white) }
                                }
                                .clipShape(RoundedRectangle(cornerRadius: 24))
                            }
                        }
                    }
                }
                TextField("Write a caption...", text: $caption, axis: .vertical).lineLimit(4...10).modifier(Box(radius: 22))
                TextField("Add location", text: $place).modifier(Box())
                BigButton(title: busy ? "Sharing..." : "Share", color: Rdl.lime) {
                    if busy { return }
                    if files.isEmpty { model.social.say("Choose a photo or video first."); return }
                    busy = true
                    Task { let e = await model.social.share(files, caption: String(caption.prefix(2200)), place: String(place.prefix(60))); busy = false; model.social.say(e ?? "Post shared"); if e == nil { dismiss() } }
                }
            }
            .padding(16).padding(.top, 50)
        }
        .foregroundStyle(Rdl.ink).background(.white).ignoresSafeArea(edges: .top)
        .onChange(of: picked) { _, items in
            Task {
                var out: [Picked] = []
                for i in items { if let f = await Picked.from(i) { out.append(f) } }
                files = out
            }
        }
    }
}
