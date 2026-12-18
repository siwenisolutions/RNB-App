import SwiftUI
import WebKit

/* YouTube Shorts from R&B and dancehall nights. Each one is checked to allow playing inside other apps. */
private let reels: [(String, String)] = [
    ("AW4gc954eG4", "Jamaica party vibes, the whole yard moving"), ("Q7b7St3owO0", "SWV had the whole room singing Weak"),
    ("fhqnelGtb2k", "Sunset dancehall party"), ("meAYmjpC4qw", "Slim of 112 and a crowd that knows every word"),
    ("4F5q3f3HIhI", "Spice live, dancehall royalty"), ("yJvlokYxFXQ", "View from an R&B night out"),
    ("-MpTSrN6F-0", "He took over the dance floor"), ("0m7gj1H4-v4", "Take a Bow, everybody singing"),
    ("Spy0a0A7D4U", "Alkaline lights up the place"),
]
private let playlists: [(id: String, name: String, about: String, photo: Int)] = [
    ("37i9dQZF1DX4SBhb3fqCJd", "RNB X", "Where R&B lives", 24), ("37i9dQZF1DX2UgsUIg75Vg", "Chilled R&B", "Slow, smooth R&B", 463),
    ("37i9dQZF1DXan38dNVDdl4", "Dancehall Official", "Dancehall and bashment", 485), ("37i9dQZF1DX7GUbRHVEX42", "Irie", "Reggae and island vibes", 36),
]

struct FeedView: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var view = "posts"

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                Image("Logo").resizable().scaledToFit().frame(height: 38)
                ForEach([("posts", "Posts"), ("reels", "Reels"), ("music", "Music")], id: \.0) { item in
                    Button(item.1) { view = item.0 }.font(.rdl(15, .bold)).foregroundStyle(Rdl.ink)
                        .padding(.horizontal, 16).padding(.vertical, 9).background(Capsule().fill(view == item.0 ? Rdl.pink : Rdl.soft))
                }
                Spacer()
            }
            .padding(.horizontal, 16).padding(.top, 60).padding(.bottom, 10)
            switch view {
            case "reels": ReelsView()
            case "music": MusicView()
            default:
                ScrollView {
                    LazyVStack(spacing: 0) {
                        ForEach(model.posts) { p in PostCard(post: p, path: $path) }
                    }
                    .padding(.bottom, 120)
                }
                .refreshable { await model.refresh() }
            }
        }
        .background(view == "reels" ? Color.black : Color.white)
    }
}

/* Instagram-style post: header, photos (swipe), plain icon row, caption, time. */
struct PostCard: View {
    @Environment(AppModel.self) private var model
    let post: Post
    @Binding var path: NavigationPath
    @State private var page = 0
    @State private var open = false

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Button { path.append(Route.official) } label: {
                    HStack(spacing: 10) {
                        Image("Logo").resizable().scaledToFit().padding(7).frame(width: 44, height: 44).background(Circle().fill(Rdl.ink))
                        VStack(alignment: .leading, spacing: 1) {
                            HStack(spacing: 4) { Text("RnB Dancehall Lovers").font(.rdl(16, .bold)); Image(systemName: "checkmark.seal.fill").foregroundStyle(Rdl.blue).font(.system(size: 13)) }
                            Text(post.place).font(.rdl(13)).foregroundStyle(Rdl.mute)
                        }
                    }
                    .foregroundStyle(Rdl.ink)
                }
                Spacer()
                if !model.following {
                    Button("Follow") { model.following = true }.font(.rdl(15, .bold)).foregroundStyle(.white)
                        .padding(.horizontal, 16).padding(.vertical, 8).background(Capsule().fill(Rdl.blue))
                }
            }
            ZStack(alignment: .topTrailing) {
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
            .clipShape(RoundedRectangle(cornerRadius: 32))
            HStack(spacing: 18) {
                Button { model.toggleLiked(post.id) } label: {
                    Image(systemName: model.liked.contains(post.id) ? "heart.fill" : "heart").font(.system(size: 24))
                        .foregroundStyle(model.liked.contains(post.id) ? Rdl.heart : Rdl.ink)
                }
                .accessibilityLabel(model.liked.contains(post.id) ? "Unlike" : "Like")
                ShareLink(item: URL(string: "\(Media.origin)/gallery")!, message: Text(post.caption.components(separatedBy: "\n").first ?? "")) {
                    Image(systemName: "paperplane").font(.system(size: 22)).foregroundStyle(Rdl.ink)
                }
                .accessibilityLabel("Share")
                if let ev = post.eventId { Button("See event") { path.append(Route.event(ev)) }.font(.rdl(15, .bold)).foregroundStyle(Rdl.purple) }
                Spacer()
                Button { model.toggleSaved(post.id) } label: {
                    Image(systemName: model.saved.contains(post.id) ? "bookmark.fill" : "bookmark").font(.system(size: 22)).foregroundStyle(Rdl.ink)
                }
                .accessibilityLabel(model.saved.contains(post.id) ? "Unsave" : "Save")
            }
            .padding(.horizontal, 4)
            (Text("RnB Dancehall Lovers ").bold() + Text(post.caption.replacingOccurrences(of: "\n", with: " ")))
                .font(.rdl(15)).lineLimit(open ? nil : 2).onTapGesture { open.toggle() }.padding(.horizontal, 4)
            Text(Fmt.ago(post.time)).font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 4)
        }
        .padding(.horizontal, 16).padding(.vertical, 12)
    }
}

/* One reel at a time: only the reel on screen loads a player. */
struct ReelsView: View {
    @State private var current: String? = reels.first?.0
    var body: some View {
        ScrollView(.vertical) {
            LazyVStack(spacing: 0) {
                ForEach(reels, id: \.0) { item in
                    ZStack(alignment: .bottomLeading) {
                        if current == item.0 { YouTubePlayer(id: item.0) }
                        else {
                            AsyncImage(url: URL(string: "https://i.ytimg.com/vi/\(item.0)/hq2.jpg")) { $0.resizable().scaledToFill() } placeholder: { Color.black }
                            Image(systemName: "play.fill").font(.system(size: 54)).foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity)
                        }
                        Text(item.1).font(.rdl(16, .bold)).foregroundStyle(.white).padding(.horizontal, 20).padding(.bottom, 120)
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
    }
}

struct YouTubePlayer: UIViewRepresentable {
    let id: String
    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        let w = WKWebView(frame: .zero, configuration: c)
        w.isOpaque = false; w.backgroundColor = .black; w.scrollView.isScrollEnabled = false
        let html = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body style='margin:0;background:#000'><iframe style='position:fixed;inset:0;width:100%;height:100%;border:0' src='https://www.youtube-nocookie.com/embed/\(id)?autoplay=1&playsinline=1&loop=1&playlist=\(id)&modestbranding=1&rel=0' allow='autoplay; encrypted-media' allowfullscreen></iframe></body></html>"
        w.loadHTMLString(html, baseURL: URL(string: "https://www.youtube-nocookie.com"))
        return w
    }
    func updateUIView(_ w: WKWebView, context: Context) {}
    static func dismantleUIView(_ w: WKWebView, coordinator: ()) { w.loadHTMLString("", baseURL: nil) }
}

struct MusicView: View {
    @Environment(\.openURL) private var openURL
    var body: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                ForEach(playlists, id: \.id) { pl in
                    Button { openURL(URL(string: "https://open.spotify.com/playlist/\(pl.id)")!) } label: {
                        VStack(alignment: .leading, spacing: 2) {
                            Photo(id: pl.photo).aspectRatio(1, contentMode: .fit)
                                .overlay(alignment: .bottomTrailing) { Image(systemName: "music.note").foregroundStyle(.white).padding(10) }
                            Text(pl.name).font(.rdl(16, .bold)).padding(.horizontal, 12).padding(.top, 8)
                            Text(pl.about).font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 12).padding(.bottom, 12)
                        }
                        .foregroundStyle(Rdl.ink)
                        .background(Rdl.soft).clipShape(RoundedRectangle(cornerRadius: 24))
                    }
                }
            }
            .padding(16).padding(.bottom, 120)
        }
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
                    Image("Logo").resizable().scaledToFit().padding(14).frame(width: 86, height: 86).background(Circle().fill(Rdl.ink))
                    Spacer()
                    stat("\(model.posts.count)", "posts"); Spacer(); stat("\(photos.count)", "photos"); Spacer(); stat("\(model.all.count)", "events")
                    Spacer()
                }
                HStack(spacing: 4) { Text("RnB Dancehall Lovers").font(.rdl(16, .bold)); Image(systemName: "checkmark.seal.fill").foregroundStyle(Rdl.blue) }
                Text("Music · Live events").font(.rdl(13)).foregroundStyle(Rdl.mute)
                Text((model.site.heroText ?? "Old is the new vibe.").replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)).font(.rdl(14))
                Button { model.following.toggle() } label: {
                    Text(model.following ? "Following" : "Follow").font(.rdl(15, .bold)).foregroundStyle(model.following ? Rdl.ink : .white)
                        .frame(maxWidth: .infinity, minHeight: 44).background(RoundedRectangle(cornerRadius: 14).fill(model.following ? Rdl.soft : Rdl.purple))
                }
            }
            .padding(16).padding(.top, 50)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 3), spacing: 2) {
                ForEach(Array(photos.enumerated()), id: \.offset) { _, item in
                    Photo(id: item.id).aspectRatio(1, contentMode: .fill).frame(minWidth: 0).clipped()
                        .onTapGesture { path.append(Route.post(item.post.id)) }
                }
            }
            .padding(.bottom, 40)
        }
        .ignoresSafeArea(edges: .top)
        .background(.white)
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
                CircleButton(icon: "chevron.left", label: "Back") { dismiss() }.padding(.horizontal, 16).padding(.top, 60)
                if let p = model.posts.first(where: { $0.id == id }) { PostCard(post: p, path: $path) }
            }
        }
        .ignoresSafeArea(edges: .top)
        .background(.white)
    }
}
