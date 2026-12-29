import SwiftUI
import WebKit

/* Used only until the client has added five links of their own in the CRM. YouTube Shorts from R&B and dancehall nights. Each one is checked to allow playing inside other apps. */
private let reels: [(String, String)] = [
    ("AW4gc954eG4", "Jamaica party vibes, the whole yard moving"), ("Q7b7St3owO0", "SWV had the whole room singing Weak"),
    ("fhqnelGtb2k", "Sunset dancehall party"), ("meAYmjpC4qw", "Slim of 112 and a crowd that knows every word"),
    ("4F5q3f3HIhI", "Spice live, dancehall royalty"), ("yJvlokYxFXQ", "View from an R&B night out"),
    ("-MpTSrN6F-0", "He took over the dance floor"), ("0m7gj1H4-v4", "Take a Bow, everybody singing"),
    ("Spy0a0A7D4U", "Alkaline lights up the place"),
]
struct Playlist {
    let id, name, about: String
    let photo: Int
    var link: URL { URL(string: "https://open.spotify.com/playlist/\(id)")! }
}
let playlists = [
    Playlist(id: "37i9dQZF1DX4SBhb3fqCJd", name: "RNB X", about: "Where R&B lives", photo: 24), Playlist(id: "37i9dQZF1DX2UgsUIg75Vg", name: "Chilled R&B", about: "Slow, smooth R&B", photo: 463),
    Playlist(id: "37i9dQZF1DXan38dNVDdl4", name: "Dancehall Official", about: "Dancehall and bashment", photo: 485), Playlist(id: "37i9dQZF1DX7GUbRHVEX42", name: "Irie", about: "Reggae and island vibes", photo: 36),
]

struct FeedView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath

    var body: some View {
        switch model.feedView {
        case "reels":
            VStack(spacing: 0) {
                TopBar { CircleButton(icon: "plus", label: "New post", dark: true) { newPost() } }
                HStack(spacing: 8) { parts }.padding(.horizontal, 16).padding(.bottom, 10)
                ReelsView(path: $path)
            }
            .background(.black)
            .onAppear { model.pictureUp = true }
        case "music":
            ScrollView { VStack(spacing: 0) { top(music: true); MusicView() }.padding(.bottom, 130) }.background(Rdl.page)
        default:
            ScrollView {
                VStack(spacing: 0) {
                    top(music: false)
                    LazyVStack(spacing: 0) {
                        StoryRow(path: $path)
                        PictureBanners(pics: banners)
                        ForEach(model.feed) { p in PostCard(post: p, path: $path) }
                    }
                }
                .padding(.bottom, 130)
            }
            .background(Rdl.page)
            .refreshable { await model.refresh() }
        }
    }

    private func top(music: Bool) -> some View {
        HeroTop(photo: music ? Hero.music : Hero.feed, name: "Feed", title: music ? "Get in the mood" : "Relive the night",
                line: music ? "R&B, dancehall and old school,\nall in one place." : "Photos, reels and stories\nfrom our nights.") {
            CircleButton(icon: "plus", label: "New post") { newPost() }
        } buttons: {
            parts
            HeroGo(icon: "camera", label: "All photos") { path.append(Route.official) }
        }
    }

    /* posts, reels and music as icons; the one you are in is pink */
    @ViewBuilder private var parts: some View {
        part("posts", "Posts", "square.grid.2x2")
        part("reels", "Reels", "play.circle")
        part("music", "Music", "music.note")
    }
    private func part(_ key: String, _ title: String, _ icon: String) -> some View {
        HeroButton(icon: icon, label: title, on: model.feedView == key, word: false) { model.feedView = key }
    }

    private func newPost() { if !model.social.needsLogin() { path.append(Route.newPost) } }

    private var banners: [Pic] {
        var out = [Pic(photo: model.nightPic(3), icon: "camera", tag: "Were you there?", title: "Share your photos and reels", line: "Everyone in the feed can see them", button: "Post yours") { newPost() }]
        if let e = model.next {
            out.append(Pic(photo: model.nightPic(5), icon: "ticket", tag: "Next night", title: e.name, line: "\(Fmt.day(e.start)) · \(e.venue)", button: "Get tickets") { path.append(Route.event(e.id)) })
        }
        return out
    }
}

/* Instagram-style post: header, photos (swipe), plain icon row, caption, time. */
struct PostCard: View {
    @Environment(AppModel.self) private var model
    let post: Post
    @Binding var path: NavigationPath
    @State private var page = 0
    @State private var open = false
    @State private var talking = false

    var body: some View {
        let liked = model.social.liked.contains(post.id), likes = model.social.likes[post.id] ?? 0, said = model.social.comments[post.id] ?? 0
        let name = post.author?.shown ?? "RnB Dancehall Lovers"
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Button { if post.author == nil { path.append(Route.official) } } label: {
                    HStack(spacing: 10) {
                        if let a = post.author { PersonPhoto(author: a) }
                        else { Image("Logo").resizable().scaledToFit().frame(width: 44, height: 44) }
                        VStack(alignment: .leading, spacing: 1) {
                            HStack(spacing: 4) { Text(name).font(.rdl(16, .bold)); if post.author == nil { Image(systemName: "checkmark.seal.fill").foregroundStyle(Rdl.blue).font(.system(size: 13)) } }
                            if !post.place.isEmpty { Text(post.place).font(.rdl(13)).foregroundStyle(Rdl.mute) }
                        }
                    }
                    .foregroundStyle(Rdl.ink)
                }
                Spacer()
                if post.author != nil { PostOptions(post: post) }
                else if !model.following {
                    Button("Follow") { model.following = true }.font(.rdl(14, .bold)).foregroundStyle(Rdl.ink)
                        .padding(.horizontal, 18).frame(height: 44).background(Capsule().fill(Rdl.lime))
                }
            }
            if let v = post.video, post.photos.isEmpty {
                VideoBanner(url: URL(string: "\(Media.origin)/media/\(v)")!).aspectRatio(0.95, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 26))
            } else if !post.photos.isEmpty { ZStack(alignment: .topTrailing) {
                TabView(selection: $page) {
                    ForEach(Array(post.photos.enumerated()), id: \.offset) { n, id in Photo(id: id).tag(n) }
                }
                .tabViewStyle(.page(indexDisplayMode: post.photos.count > 1 ? .automatic : .never))
                if post.photos.count > 1 {
                    Text("\(page + 1)/\(post.photos.count)").font(.rdl(13, .semibold)).foregroundStyle(.white)
                        .padding(.horizontal, 10).padding(.vertical, 4).background(Capsule().fill(Rdl.ink.opacity(0.7))).padding(14)
                }
            }
            .aspectRatio(0.95, contentMode: .fit)
            .clipShape(RoundedRectangle(cornerRadius: 26)) }
            HStack(spacing: 14) {
                Button { model.social.like(post.id) } label: {
                    HStack(spacing: 6) { Image(systemName: liked ? "heart.fill" : "heart").font(.system(size: 24)); if likes > 0 { Text("\(likes)").font(.rdl(14, .bold)) } }
                        .foregroundStyle(liked ? Rdl.heart : Rdl.ink)
                }
                .accessibilityLabel(liked ? "Unlike" : "Like")
                if !post.noComments {
                    Button { talking = true } label: {
                        HStack(spacing: 6) { Image(systemName: "bubble.right").font(.system(size: 22)); if said > 0 { Text("\(said)").font(.rdl(14, .bold)) } }.foregroundStyle(Rdl.ink)
                    }
                    .accessibilityLabel("Comments")
                }
                ShareLink(item: URL(string: "\(Media.origin)/gallery")!, message: Text(post.caption.components(separatedBy: "\n").first ?? "")) {
                    Image(systemName: "paperplane").font(.system(size: 22)).foregroundStyle(Rdl.ink)
                }
                .accessibilityLabel("Share")
                if let ev = post.eventId {
                    Button { path.append(Route.event(ev)) } label: {
                        HStack(spacing: 6) { Image(systemName: "ticket").font(.system(size: 14, weight: .semibold)); Text(model.upcoming.contains { $0.id == ev } ? "Get tickets" : "See event").font(.rdl(14, .bold)).lineLimit(1).fixedSize() }
                            .foregroundStyle(Rdl.ink).padding(.horizontal, 13).padding(.vertical, 8).background(Capsule().fill(Rdl.lime))
                    }
                }
                Spacer()
                Button { model.toggleSaved(post.id) } label: {
                    Image(systemName: model.saved.contains(post.id) ? "bookmark.fill" : "bookmark").font(.system(size: 22)).foregroundStyle(Rdl.ink)
                }
                .accessibilityLabel(model.saved.contains(post.id) ? "Unsave" : "Save")
            }
            .padding(.horizontal, 4)
            (Text(name + " ").bold() + Text(post.caption.replacingOccurrences(of: "\n", with: " ")))
                .font(.rdl(15)).lineLimit(open ? nil : 2).onTapGesture { open.toggle() }.padding(.horizontal, 4)
            Text(Fmt.ago(post.time)).font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 4)
        }
        .padding(.horizontal, 16).padding(.vertical, 12)
        .sheet(isPresented: $talking) { CommentsSheet(post: post.id, mine: post.mine).environment(model).lightSheet() }
    }
}

/* One reel at a time: only the reel on screen loads a player. */
struct ReelsView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var current: String?
    @State private var talking: ReelKey?
    private var list: [(String, String)] {
        let own = model.peoplesReels.map { ($0.id, "\($0.author?.shown ?? "")  \($0.caption)") } + model.reels.map { ($0.key ?? "", $0.text ?? "") }
        return model.reels.count < 5 ? own + reels.map { ("yt:" + $0.0, $0.1) } : own
    }
    var body: some View {
        let next = model.upcoming.first { $0.onSale && !$0.soldOut }
        ScrollView(.vertical) {
            LazyVStack(spacing: 0) {
                ForEach(list, id: \.0) { item in
                    ZStack(alignment: .bottomLeading) {
                        let member = model.peoplesReels.first { $0.id == item.0 }
                        if let v = member?.video {
                            if (current ?? list.first?.0) == item.0 { VideoBanner(url: URL(string: "\(Media.origin)/media/\(v)")!, sound: true) } else { Color.black }
                        } else if (current ?? list.first?.0) == item.0 { ReelPlayer(key: item.0) }
                        else {
                            if item.0.hasPrefix("yt:") {
                                AsyncImage(url: URL(string: "https://i.ytimg.com/vi/\(item.0.dropFirst(3))/hq2.jpg")) { $0.resizable().scaledToFill() } placeholder: { Color.black }
                            } else { Color.black }
                            Image(systemName: "play.fill").font(.system(size: 54)).foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity)
                        }
                        ReelButtons(id: item.0.replacingOccurrences(of: ":", with: "-"), member: member) { talking = ReelKey(id: $0) }
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .trailing).padding(.trailing, 10)
                        HStack(spacing: 12) {
                            Text(item.1).font(.rdl(16, .bold)).foregroundStyle(.white).lineLimit(2)
                            Spacer()
                            if let next {
                                Button { path.append(Route.event(next.id)) } label: {
                                    HStack(spacing: 6) { Image(systemName: "ticket").font(.system(size: 14, weight: .semibold)); Text("Tickets").font(.rdl(14, .bold)) }
                                        .foregroundStyle(Rdl.ink).padding(.horizontal, 14).padding(.vertical, 10).background(Capsule().fill(Rdl.lime))
                                }
                            }
                        }
                        .padding(.horizontal, 20).padding(.bottom, 120)
                    }
                    .containerRelativeFrame([.horizontal, .vertical])
                    .clipped()
                    .id(item.0)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.paging)
        .scrollPosition(id: $current)
        .background(.black)
        .sheet(item: $talking) { k in CommentsSheet(post: k.id, mine: model.peoplesReels.first { $0.id == k.id }?.mine ?? false).environment(model).lightSheet() }
    }
}
struct ReelKey: Identifiable { let id: String }

/* Like, comments and options down the side of a reel. */
struct ReelButtons: View {
    @Environment(AppModel.self) private var model
    let id: String
    let member: Post?
    let onComments: (String) -> Void
    var body: some View {
        let liked = model.social.liked.contains(id)
        VStack(spacing: 16) {
            Button { model.social.like(id) } label: {
                VStack(spacing: 4) { Image(systemName: liked ? "heart.fill" : "heart").font(.system(size: 27)).foregroundStyle(liked ? Rdl.heart : .white); Text("\(model.social.likes[id] ?? 0)").font(.rdl(14, .bold)).foregroundStyle(.white) }.frame(width: 48)
            }
            .accessibilityLabel(liked ? "Unlike" : "Like")
            if member?.noComments != true {
                Button { onComments(id) } label: {
                    VStack(spacing: 4) { Image(systemName: "bubble.right").font(.system(size: 25)); Text("\(model.social.comments[id] ?? 0)").font(.rdl(14, .bold)) }.foregroundStyle(.white).frame(width: 48)
                }
                .accessibilityLabel("Comments")
            }
            if let member { PostOptions(post: member, color: .white) }
        }
    }
}

/* Plays one reel. TikTok's and Instagram's own buttons sit outside the frame. */
struct ReelPlayer: UIViewRepresentable {
    let key: String
    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        let w = WKWebView(frame: .zero, configuration: c)
        w.isOpaque = false; w.backgroundColor = .black; w.scrollView.isScrollEnabled = false
        w.uiDelegate = context.coordinator
        w.loadHTMLString(Self.page(key), baseURL: URL(string: key.hasPrefix("yt:") ? "https://www.youtube-nocookie.com" : "https://rnbdancehalllovers.co.zw"))
        return w
    }
    func makeCoordinator() -> Links { Links() }
    /* links inside a player, such as Watch on Instagram, open in that app or the browser */
    final class Links: NSObject, WKUIDelegate {
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if let u = navigationAction.request.url, u.scheme == "https" { UIApplication.shared.open(u) }
            return nil
        }
    }
    static func page(_ key: String) -> String {
        let id = String(key.dropFirst(3))
        func frame(_ src: String, _ css: String) -> String {
            "<iframe id='f' style='position:fixed;left:0;width:100%;border:0;\(css)' src='\(src)' allow='autoplay; encrypted-media' allowfullscreen></iframe>"
        }
        let body: String
        switch key.prefix(2) {
        case "tt":
            body = frame("https://www.tiktok.com/player/v1/\(id)?autoplay=1&loop=1&controls=0&description=0&music_info=0&rel=0", "top:-190px;height:calc(100% + 380px)")
                + "<script>addEventListener('message',function(e){if(e.origin!=='https://www.tiktok.com'||!e.data||e.data.type!=='onPlayerReady')return;['unMute','play'].forEach(function(t){document.getElementById('f').contentWindow.postMessage({type:t,'x-tiktok-player':true},'https://www.tiktok.com')})})</script>"
        case "ig": body = "<div style='position:fixed;left:0;right:0;top:44%;transform:translateY(-50%);aspect-ratio:4/5;overflow:hidden'><iframe scrolling='no' style='position:absolute;left:0;top:-54px;width:100%;height:calc(100% + 320px);border:0' src='https://www.instagram.com/p/\(id)/embed/' allow='autoplay; encrypted-media'></iframe></div>"
        default: body = frame("https://www.youtube-nocookie.com/embed/\(id)?autoplay=1&playsinline=1&loop=1&playlist=\(id)&modestbranding=1&rel=0", "top:0;height:100%")
        }
        return "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body style='margin:0;background:#000;overflow:hidden'>\(body)</body></html>"
    }
    func updateUIView(_ w: WKWebView, context: Context) {}
    static func dismantleUIView(_ w: WKWebView, coordinator: Links) { w.loadHTMLString("", baseURL: nil) }
}

struct MusicView: View {
    @Environment(\.openURL) private var openURL
    var body: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 16) {
            ForEach(playlists, id: \.id) { pl in
                Button { openURL(pl.link) } label: {
                    VStack(alignment: .leading, spacing: 1) {
                        Color.clear.aspectRatio(1, contentMode: .fit).overlay { Photo(id: pl.photo, small: false) }
                            .overlay(alignment: .bottomTrailing) { Image(systemName: "play.fill").font(.system(size: 16)).frame(width: 44, height: 44).background(Circle().fill(Rdl.lime)).padding(10) }
                            .clipShape(RoundedRectangle(cornerRadius: 20)).padding(.bottom, 7)
                        Text(pl.name).font(.rdl(15, .bold)).lineLimit(1)
                        Text(pl.about).font(.rdl(13)).foregroundStyle(Rdl.mute).lineLimit(1)
                    }
                    .foregroundStyle(Rdl.ink)
                }
                .accessibilityHint("Plays on Spotify")
            }
        }
        .padding(.horizontal, 16)
    }
}

/* The official account: every photo the website has, in a three-column grid. */
struct OfficialView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @Binding var path: NavigationPath

    var body: some View {
        let photos = model.allPhotos
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                CircleButton(icon: "chevron.left", label: "Back") { dismiss() }
                HStack {
                    Image("Logo").resizable().scaledToFit().frame(width: 86, height: 86)
                    Spacer()
                    stat("\(model.posts.count)", "posts"); Spacer(); stat("\(photos.count)", "photos"); Spacer(); stat("\(model.all.count)", "events")
                    Spacer()
                }
                HStack(spacing: 4) { Text("RnB Dancehall Lovers").font(.rdl(16, .bold)); Image(systemName: "checkmark.seal.fill").foregroundStyle(Rdl.blue) }
                Text("Music · Live events").font(.rdl(13)).foregroundStyle(Rdl.mute)
                Text((model.site.heroText ?? "Old is the new vibe.").replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)).font(.rdl(14))
                Button { model.following.toggle() } label: {
                    Text(model.following ? "Following" : "Follow").font(.rdl(15, .bold)).foregroundStyle(Rdl.ink)
                        .frame(maxWidth: .infinity, minHeight: 48).background(Capsule().fill(model.following ? .white : Rdl.lime))
                }
            }
            .padding(16).padding(.top, 56)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 3), spacing: 2) {
                ForEach(Array(photos.enumerated()), id: \.offset) { _, item in
                    Photo(id: item.id).aspectRatio(1, contentMode: .fill).frame(minWidth: 0).clipped()
                        .onTapGesture { path.append(Route.post(item.post.id)) }
                }
            }
            .padding(.bottom, 40)
        }
        .ignoresSafeArea(edges: .top)
        .background(Rdl.page)
    }

    private func stat(_ n: String, _ l: String) -> some View {
        VStack { Text(n).font(.rdl(20, .bold)); Text(l).font(.rdl(13)).foregroundStyle(Rdl.mute) }
    }
}

struct PostView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    let id: String
    @Binding var path: NavigationPath
    var body: some View {
        ScrollView {
            VStack(alignment: .leading) {
                CircleButton(icon: "chevron.left", label: "Back") { dismiss() }.padding(.horizontal, 16).padding(.top, 72)
                if let p = model.feed.first(where: { $0.id == id }) { PostCard(post: p, path: $path) }
            }
        }
        .ignoresSafeArea(edges: .top)
        .background(Rdl.page)
    }
}
