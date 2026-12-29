import SwiftUI
import PhotosUI

/* Stories: a photo, a video or a few words that everyone can see for 24 hours. The same ones as in the web app. */

/* The colours behind a story that is only words, in the same order as the web app and the Android app. */
private let looks: [[Color]] = [
    [Rdl.purple, Rdl.pink], [Rdl.blue, Rdl.mint], [Rdl.ink, Color(hex: 0x3A2A55)], [Rdl.yellow, Rdl.pink],
]
private func look(_ i: Int?) -> LinearGradient { LinearGradient(colors: looks[max(0, i ?? 0) % looks.count], startPoint: .top, endPoint: .bottom) }

/* The row of circles above the feed. Yours is always first. */
struct StoryRow: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @State private var open: StoryGroup?
    var body: some View {
        let groups = model.storyGroups, mine = groups.first { $0.mine }
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(alignment: .top, spacing: 12) {
                VStack(spacing: 6) {
                    ZStack(alignment: .bottomTrailing) {
                        Button { if let mine { open = mine } else { add() } } label: { ring(mine) }.accessibilityLabel("Your story")
                        Button { add() } label: {
                            Image(systemName: "plus").font(.system(size: 12, weight: .bold)).foregroundStyle(Rdl.ink).frame(width: 26, height: 26)
                                .background(Circle().fill(Rdl.lime)).overlay(Circle().stroke(.white, lineWidth: 2))
                        }
                        .accessibilityLabel("Add to your story")
                    }
                    Text("Your story").font(.rdl(13)).lineLimit(1)
                }
                .frame(width: 72)
                ForEach(groups.filter { !$0.mine }) { g in
                    Button { open = g } label: { VStack(spacing: 6) { ring(g); Text(g.name).font(.rdl(13)).lineLimit(1) }.frame(width: 72) }
                }
            }
            .foregroundStyle(Rdl.ink).padding(.horizontal, 16).padding(.vertical, 4)
        }
        .fullScreenCover(item: $open) { g in StoryViewer(start: g.id) { id in path.append(Route.event(id)) } }
    }
    private func add() { if !model.social.needsLogin() { path.append(Route.newStory) } }
    private func ring(_ g: StoryGroup?) -> some View {
        let f = g?.frames.last
        return Circle().fill(f == nil ? AnyShapeStyle(Color.white) : AnyShapeStyle(look(f?.look))).overlay {
            if let id = f?.photo { Photo(id: id) } else if f?.video != nil { Image(systemName: "play.fill").foregroundStyle(.white) }
            else if f == nil { Image("Logo").resizable().scaledToFill() }
        }
        .clipShape(Circle()).padding(6)
        .overlay(Circle().strokeBorder(f == nil || model.social.seenStories.contains(f!.key) ? AnyShapeStyle(Rdl.blank) : AnyShapeStyle(AngularGradient(colors: [1, 3, 0, 4, 2, 5, 1].map { Rdl.six[$0] }, center: .center)), lineWidth: 3))
        .frame(width: 68, height: 68)
    }
}

struct StoryViewer: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    let start: String
    let onEvent: (Int) -> Void
    @State private var who: String?
    @State private var i = 0
    @State private var bar = 0.0
    @State private var talking = false
    @State private var deleting = false
    @State private var reporting = false
    private let seconds = 5.0

    private var groups: [StoryGroup] { model.storyGroups }
    private var at: Int? { groups.firstIndex { $0.id == (who ?? start) } }
    private var waiting: Bool { talking || deleting || reporting }

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            if let at, let f = groups[at].frames.indices.contains(i) ? groups[at].frames[i] : groups[at].frames.last { page(groups[at], f) }
        }
        .foregroundStyle(.white)
        /* the bar waits while something is open */
        .task(id: "\(who ?? start) \(i) \(waiting)") {
            if waiting { return }
            if at == nil { dismiss(); return }
            while bar < 1 {
                try? await Task.sleep(for: .milliseconds(50))
                if Task.isCancelled { return }
                bar += 0.05 / seconds
            }
            step(1)
        }
    }

    private func step(_ by: Int) {
        guard let at else { dismiss(); return }
        bar = 0
        if groups[at].frames.indices.contains(i + by) { i += by }
        else if groups.indices.contains(at + by) { who = groups[at + by].id; i = 0 }
        else if by > 0 { dismiss() }
    }
    /* the login opens over the feed, so the story steps aside first */
    private func stopped() -> Bool {
        if model.social.signedIn { return false }
        dismiss(); Task { try? await Task.sleep(for: .seconds(0.6)); model.social.askLogin = true }
        return true
    }
    private func icon(_ name: String, _ label: String, _ color: Color = .white, _ f: @escaping () -> Void) -> some View {
        Button(action: f) { Image(systemName: name).font(.system(size: 21, weight: .semibold)).foregroundStyle(color).frame(width: 44, height: 44) }.accessibilityLabel(label)
    }

    @ViewBuilder private func page(_ g: StoryGroup, _ f: StoryFrame) -> some View {
        let liked = model.social.liked.contains(f.key), said = model.social.comments[f.key] ?? 0
        ZStack {
            if let v = f.video { VideoBanner(url: URL(string: "\(Media.origin)/media/\(v)")!, sound: true).id(f.key).ignoresSafeArea() }
            else if let id = f.photo { Color.clear.overlay { Photo(id: id, small: false) }.clipped().ignoresSafeArea() }
            else { look(f.look).ignoresSafeArea(); Text(f.text).font(.rdl(30, .heavy)).multilineTextAlignment(.center).padding(32) }
            // keeps the white words readable on a bright photo
            if f.photo != nil || f.video != nil {
                LinearGradient(stops: [.init(color: .black.opacity(0.65), location: 0), .init(color: .clear, location: 0.2), .init(color: .clear, location: 0.65), .init(color: .black.opacity(0.85), location: 1)], startPoint: .top, endPoint: .bottom)
                    .ignoresSafeArea().allowsHitTesting(false)
            }
            HStack(spacing: 0) {
                Color.clear.contentShape(Rectangle()).frame(maxWidth: 130).onTapGesture { step(-1) }.accessibilityLabel("Back").accessibilityAddTraits(.isButton)
                Color.clear.contentShape(Rectangle()).onTapGesture { step(1) }.accessibilityLabel("Next").accessibilityAddTraits(.isButton)
            }
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 4) {
                    ForEach(g.frames.indices, id: \.self) { n in
                        GeometryReader { box in
                            Capsule().fill(.white.opacity(0.35))
                            Capsule().fill(.white).frame(width: box.size.width * (n < i ? 1 : n == i ? min(1, bar) : 0))
                        }
                        .frame(height: 3)
                    }
                }
                HStack(spacing: 8) {
                    Text(g.name).font(.rdl(16, .bold)).lineLimit(1)
                    Text(Fmt.ago(f.time)).font(.rdl(13)).opacity(0.8).lineLimit(1)
                    Spacer()
                    if f.mine { icon("trash", "Delete this story") { deleting = true } }
                    else if f.byMember { icon("flag", "Report this story") { if !stopped() { reporting = true } } }
                    icon("xmark", "Close story") { dismiss() }
                }
                Spacer()
                if f.photo != nil || f.video != nil, !f.text.isEmpty { Text(f.text).font(.rdl(22, .bold)).lineLimit(3).padding(.bottom, 6) }
                HStack(spacing: 6) {
                    if let id = f.eventId, model.upcoming.contains(where: { $0.id == id }) { LimeButton(title: "Get tickets", icon: "ticket") { dismiss(); onEvent(id) } }
                    Spacer()
                    icon(liked ? "heart.fill" : "heart", liked ? "Unlike" : "Like", liked ? Rdl.heart : .white) { if !stopped() { model.social.like(f.key) } }
                    icon("bubble.right", "Comments") { if !stopped() { talking = true } }
                    if said > 0 { Text("\(said)").font(.rdl(14, .bold)) }
                }
            }
            .padding(.horizontal, 14).padding(.vertical, 10)
        }
        .onAppear { model.social.sawStory(f.key) }
        .onChange(of: f.key) { _, k in model.social.sawStory(k) }
        .sheet(isPresented: $talking) { CommentsSheet(post: f.key, mine: f.mine).lightSheet() }
        .confirmationDialog("Delete this story?", isPresented: $deleting, titleVisibility: .visible) {
            Button("Delete", role: .destructive) { Task { model.social.say(await model.social.deletePost(f.key) ?? "Story deleted"); dismiss() } }
        }
        .confirmationDialog("Report this story? Our team will look at it.", isPresented: $reporting, titleVisibility: .visible) {
            Button("Report", role: .destructive) {
                Task { let e = await model.social.reportPost(f.key, "Other"); if e == nil { model.social.hide(f.key) }; model.social.say(e ?? "Thanks. Our team will look at it."); dismiss() }
            }
        }
    }
}

struct NewStoryView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State private var item: PhotosPickerItem?
    @State private var file: Picked?
    @State private var text = ""
    @State private var colour = 0
    @State private var busy = false
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 8) { CircleButton(icon: "chevron.left", label: "Back") { dismiss() }; Text("New story").font(.rdl(22, .bold)) }
                Rectangle().fill(look(colour)).frame(height: 380).overlay {
                    if case .photo(let im)? = file { Image(uiImage: im).resizable().scaledToFill() }
                    else if file != nil { Rdl.ink; Image(systemName: "play.fill").font(.system(size: 54)).foregroundStyle(.white) }
                }
                .overlay(alignment: file == nil ? .center : .bottomLeading) {
                    Text(text.isEmpty && file == nil ? "Your words show here" : text).font(.rdl(28, .heavy)).foregroundStyle(.white).multilineTextAlignment(file == nil ? .center : .leading).lineLimit(6).padding(24)
                }
                .clipShape(RoundedRectangle(cornerRadius: 32))
                HStack(spacing: 18) {
                    PhotosPicker(selection: $item, matching: .any(of: [.images, .videos])) { Text(file == nil ? "Add a photo or video" : "Choose again").frame(minHeight: 44) }
                    if file != nil { Button { file = nil; item = nil } label: { Text("Only words").frame(minHeight: 44) } }
                }
                .font(.rdl(15, .bold)).underline().foregroundStyle(Rdl.ink)
                if file == nil {
                    HStack(spacing: 12) {
                        ForEach(looks.indices, id: \.self) { n in
                            Button { colour = n } label: { Circle().fill(look(n)).overlay(Circle().strokeBorder(n == colour ? Rdl.ink : .clear, lineWidth: 3)).frame(width: 44, height: 44) }.accessibilityLabel("Colour \(n + 1)")
                        }
                    }
                }
                TextField("Type something", text: $text, axis: .vertical).lineLimit(2...4).modifier(Box(radius: 22))
                    .onChange(of: text) { _, t in if t.count > 120 { text = String(t.prefix(120)) } }
                Text("Everyone can see it for 24 hours.").font(.rdl(14)).foregroundStyle(Rdl.mute)
                BigButton(title: busy ? "Sharing..." : "Share to your story") {
                    if busy { return }
                    if file == nil && text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { model.social.say("Add a photo, or type something first."); return }
                    busy = true
                    Task { let e = await model.social.share([file].compactMap { $0 }, caption: text, place: "", kind: "story", look: file == nil ? colour : nil); busy = false; model.social.say(e ?? "Added to your story"); if e == nil { dismiss() } }
                }
            }
            .padding(16).padding(.top, 72)
        }
        .foregroundStyle(Rdl.ink).background(.white).ignoresSafeArea(edges: .top)
        .onChange(of: item) { _, i in Task { if let i, let f = await Picked.from(i) { file = f } } }
    }
}
