import SwiftUI

/* The music page: featured playlists, a fan of covers to flick through, round cards for the big playlists,
   numbered picks, artists, a wall of albums, then a row for each other playlist. Music.swift finds and plays the songs. */
struct MusicView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    @Binding var path: NavigationPath

    var body: some View {
        let m = model.music
        LazyVStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 8) { tag("all", "All"); tag("rnb", "R&B"); tag("dancehall", "Dancehall") }.padding(.horizontal, 16).padding(.top, 14)
            SectionTitle(title: "Made for our nights", icon: "sparkles", tint: Rdl.sky, sub: "Playlists that play in full on Spotify")
            Rail { ForEach(playlists.filter { m.kind == "all" || (m.kind == "dancehall") == $0.dancehall }, id: \.id) { p in Button { openURL(p.link) } label: { FeaturedCard(list: p) } } }
            fresh
            SectionTitle(title: "Hot today", icon: "bolt", tint: Rdl.hot, sub: "Big playlists, kept fresh by music editors")
            Rail { ForEach(Array(m.mine.dropFirst().prefix(5).enumerated()), id: \.element.id) { n, s in RoundCard(shelf: s, ring: Rdl.six[(n + 1) % 6]) } }
            people
            wall
            ForEach(Array(m.mine.dropFirst(6))) { s in ShelfRow(shelf: s) }
            Text("Songs are 30-second previews from Deezer. Full songs play in Spotify.").font(.rdl(13)).foregroundStyle(Rdl.mute).padding(.horizontal, 16).padding(.vertical, 24)
        }
        .padding(.bottom, m.song == nil ? 0 : 70)
        .task { m.say = { model.social.say($0) }; m.start() }
        .onDisappear { m.pause() }
    }

    private func tag(_ key: String, _ title: String) -> some View {
        let m = model.music, on = m.kind == key
        return Button { m.kind = key; m.fan = 0; m.start() } label: {
            Text(title).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).padding(.horizontal, 16).frame(height: 44)
                .background(Capsule().fill(on ? Rdl.yellow : .white)).overlay(Capsule().strokeBorder(on ? Color.black : Rdl.line, lineWidth: 1))
        }
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    @ViewBuilder private var fresh: some View {
        let m = model.music
        if let first = m.mine.first {
            if m.failed.contains(first.key) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Songs could not load").font(.rdl(16, .bold))
                    Text("Check your connection and try again.").font(.rdl(14)).foregroundStyle(Rdl.mute)
                    LimeButton(title: "Try again", icon: "arrow.clockwise") { m.retry() }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(18).background(RoundedRectangle(cornerRadius: 22).fill(.white)).padding(16)
            }
            SectionTitle(title: first.name, icon: "music.note", tint: Rdl.green, sub: first.line + ", swipe the covers") { m.show(first) }
            CoverFan()
        }
    }

    @ViewBuilder private var people: some View {
        let m = model.music
        let picks = m.picks.filter { m.kind == "all" || (m.kind == "dancehall") == $0.dancehall }.map(\.song)
        if !picks.isEmpty {
            SectionTitle(title: "Our picks", icon: "heart", tint: Rdl.hot, sub: "The songs we never leave out")
            Rail { ForEach(Array(picks.enumerated()), id: \.element.id) { n, s in Button { m.play(s, from: picks) } label: { PickCard(song: s, number: n + 1) } } }
        }
        let artists = Array(m.artists.prefix(24))
        if !artists.isEmpty {
            SectionTitle(title: "Popular artists", icon: "person", tint: Rdl.sky, sub: "Tap a face for all their songs")
            Rail {
                ForEach(artists, id: \.artistID) { a in
                    Button { m.showArtist(a) } label: {
                        VStack(spacing: 8) { Art(url: a.face).frame(width: 120, height: 120).clipShape(Circle()); Text(a.artist).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).lineLimit(1) }.frame(width: 120)
                    }
                }
            }
        }
    }

    @ViewBuilder private var wall: some View {
        let m = model.music, albums = Array(m.albums.prefix(9))
        if albums.count > 5 {
            SectionTitle(title: "Albums", icon: "opticaldisc", tint: Rdl.violet, sub: "Tap a cover to hear what is on it") { path.append(Route.albums) }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 5), count: 3), spacing: 5) {
                ForEach(albums, id: \.albumID) { a in
                    Button { m.showAlbum(a) } label: { Color.clear.aspectRatio(1, contentMode: .fit).overlay { Art(url: a.art) }.clipShape(RoundedRectangle(cornerRadius: 6)) }.accessibilityLabel("\(a.album) by \(a.artist)")
                }
            }
            .padding(.horizontal, 16)
        }
    }
}

/* A cover or a face from the music service. */
struct Art: View {
    let url: URL?
    var body: some View {
        Rectangle().fill(Rdl.blank).overlay { AsyncImage(url: url) { $0.resizable().scaledToFill() } placeholder: { Color.clear } }.clipped()
    }
}

/* A playlist of ours: its words above a wide photo of our nights. */
private struct FeaturedCard: View {
    let list: Playlist
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text("OUR PLAYLIST").font(.rdl(12, .semibold)).foregroundStyle(Rdl.mute)
            Text(list.name).font(.rdl(20, .heavy)).kerning(-0.4)
            Text(list.dancehall ? "Dancehall" : "R&B").font(.rdl(14)).foregroundStyle(Rdl.mute)
            Photo(id: list.photo, small: false).frame(width: 292, height: 160)
                .overlay { LinearGradient(colors: [.black.opacity(0.1), .black.opacity(0.75)], startPoint: .center, endPoint: .bottom) }
                .overlay(alignment: .bottomLeading) { Text(list.about).font(.rdl(13.5)).foregroundStyle(.white).padding(16) }
                .overlay(alignment: .bottomTrailing) { Image(systemName: "play.fill").font(.system(size: 17)).frame(width: 46, height: 46).background(Circle().fill(Rdl.lime)).padding(14) }
                .clipShape(RoundedRectangle(cornerRadius: 26)).padding(.top, 9)
        }
        .foregroundStyle(Rdl.ink).multilineTextAlignment(.leading)
    }
}

/* Covers spread like cards in a hand. Tap or swipe to bring one to the front; the front one plays. */
private struct CoverFan: View {
    @Environment(AppModel.self) private var model
    @Environment(\.openURL) private var openURL
    var body: some View {
        let m = model.music, songs = m.fanSongs, n = songs.count, at = n == 0 ? 0 : m.fan % n
        let front = songs.indices.contains(at) ? songs[at] : nil
        let on = front != nil && m.playing && m.song?.id == front?.id
        VStack(spacing: 3) {
            ZStack {
                if songs.isEmpty { RoundedRectangle(cornerRadius: 30).fill(Rdl.blank).frame(width: 204, height: 204) }
                ForEach(Array(songs.enumerated()), id: \.element.id) { i, s in cover(s, i, offset(i, at, n)) }
            }
            .frame(maxWidth: .infinity).frame(height: 250).clipped().contentShape(Rectangle())
            .gesture(DragGesture(minimumDistance: 20).onEnded { g in
                let x = g.translation.width
                guard abs(x) > 30, abs(x) > abs(g.translation.height) else { return }
                to(m.fan - (x > 0 ? 1 : -1) * max(1, Int((abs(x) / 90).rounded())))
            })
            Text(front?.artist ?? "Loading songs").font(.rdl(14)).foregroundStyle(Rdl.mute)
            Text(front?.title ?? " ").font(.rdl(21, .heavy)).kerning(-0.4).padding(.horizontal, 24)
            Text(front.map { "\($0.album) · \(at + 1) of \(n)" } ?? " ").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.horizontal, 24)
            HStack(spacing: 6) {
                control("backward.end.fill", "Previous song") { to(m.fan - 1) }
                control(on ? "pause.fill" : "play.fill", on ? "Pause" : "Play", Rdl.lime) { if let front { m.play(front, from: songs) } }
                control("forward.end.fill", "Next song") { to(m.fan + 1) }
            }
            .padding(5).background(Capsule().fill(.white)).padding(.top, 11)
            if let link = front?.spotify {
                Button { openURL(link) } label: { Label("Full song on Spotify", systemImage: "arrow.up.right.square").font(.rdl(13.5, .semibold)).foregroundStyle(Rdl.ink).frame(height: 48) }
            }
        }
        .lineLimit(1).frame(maxWidth: .infinity)
    }

    /* how far a cover is from the front one, going round */
    private func offset(_ i: Int, _ at: Int, _ n: Int) -> Int {
        guard n > 6 else { return i - at }
        return ((i - at + n / 2) % n + n) % n - n / 2
    }
    private func cover(_ s: Song, _ i: Int, _ o: Int) -> some View {
        let v = Double(o), d = Double(abs(o)), m = model.music
        return Button { if o == 0 { m.play(s, from: m.fanSongs) } else { to(i) } } label: {
            Art(url: s.bigArt).frame(width: 204, height: 204).clipShape(RoundedRectangle(cornerRadius: 30)).overlay { RoundedRectangle(cornerRadius: 30).strokeBorder(Rdl.page, lineWidth: 2.5) }
        }
        .scaleEffect(1 - min(d, 4) * 0.115).rotationEffect(.degrees(v * 5)).offset(x: v * 46, y: d * 13 - 12)
        .opacity(d > 3 ? 0 : 1).zIndex(20 - d).allowsHitTesting(d <= 3).accessibilityHidden(d > 3).accessibilityLabel("\(s.title) by \(s.artist)")
    }
    private func to(_ i: Int) {
        let m = model.music, l = m.fanSongs
        guard !l.isEmpty else { return }
        let at = (i % l.count + l.count) % l.count, was = m.playing && l.contains { $0.id == m.song?.id }
        withAnimation(.spring(duration: 0.4)) { m.fan = at }
        if was { m.play(l[at], from: l) }
    }
}

@MainActor
private func control(_ icon: String, _ label: String, _ color: Color = .clear, _ action: @escaping () -> Void) -> some View {
    Button(action: action) { Image(systemName: icon).font(.system(size: 18, weight: .semibold)).foregroundStyle(Rdl.ink).frame(width: 48, height: 48).background(Circle().fill(color)).contentShape(Circle()) }.accessibilityLabel(label)
}

/* A big playlist as a round cover with the faces of the people on it. */
private struct RoundCard: View {
    @Environment(AppModel.self) private var model
    let shelf: Shelf
    let ring: Color
    var body: some View {
        let m = model.music, songs = m.lists[shelf.key] ?? []
        Button { m.show(shelf) } label: {
            VStack(spacing: 2) {
                ZStack(alignment: .topLeading) {
                    Art(url: songs.first?.art).frame(width: 124, height: 124).clipShape(Circle()).overlay { Circle().strokeBorder(ring, lineWidth: 7) }.offset(x: 24)
                    ForEach(Array(faces(songs).enumerated()), id: \.offset) { n, f in
                        let p: (CGFloat, CGFloat, CGFloat) = [(114, 0, 46), (136, 48, 34), (8, 20, 40)][n]
                        Art(url: f).frame(width: p.2, height: p.2).clipShape(Circle()).overlay { Circle().strokeBorder(.white, lineWidth: 2.5) }.offset(x: p.0, y: p.1)
                    }
                }
                .frame(width: 172, height: 136, alignment: .topLeading)
                .overlay(alignment: .bottom) { Label("Play", systemImage: "play.fill").font(.rdl(12.5, .bold)).labelStyle(.titleAndIcon).padding(.horizontal, 12).frame(height: 28).background(Capsule().fill(Rdl.lime)) }
                Text(shelf.dancehall ? "Dancehall playlist" : "R&B playlist").font(.rdl(12)).foregroundStyle(Rdl.mute).padding(.top, 9)
                Text(shelf.name).font(.rdl(18, .heavy)).kerning(-0.4)
                Text(shelf.line).font(.rdl(12.5)).foregroundStyle(Rdl.mute)
            }
            .lineLimit(1).foregroundStyle(Rdl.ink).padding(.vertical, 18).frame(width: 196).background(RoundedRectangle(cornerRadius: 30).fill(.white))
        }
        .onAppear { m.load(shelf.key) }
    }
    private func faces(_ songs: [Song]) -> [URL] {
        var seen: Set<URL> = [], out: [URL] = []
        for s in songs { if let f = s.face, seen.insert(f).inserted { out.append(f) } }
        return Array(out.dropFirst().prefix(3))
    }
}

private struct PickCard: View {
    @Environment(AppModel.self) private var model
    let song: Song
    let number: Int
    var body: some View {
        let on = model.music.playing && model.music.song?.id == song.id
        Art(url: song.bigArt).frame(width: 168, height: 210)
            .overlay { LinearGradient(stops: [.init(color: .black.opacity(0.5), location: 0), .init(color: .clear, location: 0.38), .init(color: .black.opacity(0.85), location: 1)], startPoint: .top, endPoint: .bottom) }
            .overlay(alignment: .topLeading) { Text("\(number)").font(.rdl(32, .heavy)).foregroundStyle(.white).padding(.horizontal, 15).padding(.top, 9) }
            .overlay(alignment: .topTrailing) { Image(systemName: on ? "pause.fill" : "play.fill").font(.system(size: 17)).foregroundStyle(Rdl.ink).frame(width: 46, height: 46).background(Circle().fill(Rdl.lime)).padding(12) }
            .overlay(alignment: .bottomLeading) { VStack(alignment: .leading, spacing: 1) { Text(song.title).font(.rdl(16, .heavy)); Text(song.artist).font(.rdl(13)) }.lineLimit(1).foregroundStyle(.white).padding(15) }
            .clipShape(RoundedRectangle(cornerRadius: 26))
            .accessibilityElement(children: .ignore).accessibilityLabel("\(song.title) by \(song.artist)")
    }
}

/* One playlist as a row of covers. It is asked for only when it is about to be seen. */
private struct ShelfRow: View {
    @Environment(AppModel.self) private var model
    let shelf: Shelf
    var body: some View {
        let m = model.music, songs = m.lists[shelf.key] ?? []
        if !m.failed.contains(shelf.key) {
            VStack(alignment: .leading, spacing: 0) {
                SectionTitle(title: shelf.name, icon: "music.note", tint: Rdl.green, sub: shelf.line) { m.show(shelf) }
                Rail {
                    ForEach(songs.prefix(14)) { s in
                        Button { m.play(s, from: songs) } label: {
                            VStack(alignment: .leading, spacing: 1) {
                                Art(url: s.art).frame(width: 150, height: 150).clipShape(RoundedRectangle(cornerRadius: 20)).padding(.bottom, 7)
                                Text(s.title).font(.rdl(14, .bold)).foregroundStyle(Rdl.ink)
                                Text(s.artist).font(.rdl(13)).foregroundStyle(Rdl.mute)
                            }
                            .lineLimit(1).frame(width: 150, alignment: .leading)
                        }
                    }
                }
                .frame(minHeight: 192, alignment: .top)
            }
            .onAppear { m.load(shelf.key) }
        }
    }
}

/* What is playing, just above the bottom bar. */
struct NowPlaying: View {
    @Environment(AppModel.self) private var model
    var body: some View {
        let m = model.music
        if let s = m.song {
            HStack(spacing: 0) {
                Art(url: s.art).frame(width: 44, height: 44).clipShape(RoundedRectangle(cornerRadius: 12)).padding(.trailing, 10)
                VStack(alignment: .leading, spacing: 1) { Text(s.title).font(.rdl(14, .bold)); Text(m.loading ? "Loading" : s.artist).font(.rdl(13)) }.lineLimit(1)
                Spacer(minLength: 4)
                control(m.playing ? "pause.fill" : "play.fill", m.playing ? "Pause" : "Play") { m.play(s, from: [s]) }
                control("forward.end.fill", "Next song") { m.step(1) }
                control("xmark", "Stop the music") { m.stop() }
            }
            .foregroundStyle(Rdl.ink).padding(.leading, 9).frame(height: 62).background(RoundedRectangle(cornerRadius: 20).fill(Rdl.yellow)).padding(.horizontal, 14)
        }
    }
}

/* Every song in a playlist or an album, or by an artist. */
struct SongSheet: View {
    @Environment(AppModel.self) private var model
    let list: SongList
    var body: some View {
        let m = model.music, songs = m.lists[list.id]
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 14) {
                    Art(url: list.art ?? songs?.first?.bigArt).frame(width: 104, height: 104).clipShape(RoundedRectangle(cornerRadius: 20))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(list.title).font(.rdl(22, .heavy)).kerning(-0.4).lineLimit(2)
                        Text(list.line).font(.rdl(14)).foregroundStyle(Rdl.mute)
                        if let songs { Text("\(songs.count) songs").font(.rdl(14)).foregroundStyle(Rdl.mute) }
                    }
                }
                .padding(.bottom, 14)
                if let songs, let first = songs.first {
                    LimeButton(title: "Play", icon: "play.fill", full: true) { m.play(first, from: songs) }.padding(.bottom, 8)
                    ForEach(songs) { s in row(s, songs) }
                } else { Text(m.failed.contains(list.id) ? "These songs could not load. Check your connection." : "Loading songs").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.vertical, 12) }
            }
            .padding(16).padding(.top, 14)
        }
        .foregroundStyle(Rdl.ink).presentationDragIndicator(.visible).lightSheet()
    }
    private func row(_ s: Song, _ songs: [Song]) -> some View {
        let m = model.music, on = m.song?.id == s.id
        return Button { m.play(s, from: songs) } label: {
            HStack(spacing: 12) {
                Art(url: s.art).frame(width: 50, height: 50).clipShape(RoundedRectangle(cornerRadius: 10))
                VStack(alignment: .leading, spacing: 2) { Text(s.title).font(.rdl(16, on ? .heavy : .semibold)); Text(s.artist).font(.rdl(13.5)).foregroundStyle(Rdl.mute) }.lineLimit(1)
                Spacer(minLength: 0)
                Image(systemName: on && m.playing ? "pause.fill" : "play.fill").font(.system(size: 16)).frame(width: 30)
            }
            .frame(minHeight: 64).contentShape(Rectangle())
        }
    }
}

/* The wall of albums and playlists: search, A to Z, and two sizes of cover. */
struct AlbumsView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State private var lists = false
    @State private var sorted = false
    @State private var big = false
    @State private var q = ""

    private struct Cell: Identifiable { let id: String; let art: URL?; let name, line: String; let go: () -> Void }
    private var cells: [Cell] {
        let m = model.music
        var out: [Cell]
        if lists { out = m.mine.map { s in Cell(id: s.key, art: m.lists[s.key]?.first?.art, name: s.name, line: s.line) { m.show(s) } } }
        else { out = m.albums.map { a in Cell(id: "a\(a.albumID)", art: a.art, name: a.album, line: a.artist) { m.showAlbum(a) } } }
        if !q.isEmpty { out = out.filter { "\($0.name) \($0.line)".localizedCaseInsensitiveContains(q) } }
        return sorted ? out.sorted { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending } : out
    }

    var body: some View {
        @Bindable var m = model.music
        let all = cells
        ScrollView {
            VStack(spacing: 12) {
                HStack { CircleButton(icon: "chevron.left", label: "Back") { dismiss() }; Spacer() }
                HStack {
                    toggle("arrow.up.arrow.down", sorted ? "Stop sorting A to Z" : "Sort A to Z", sorted) { sorted.toggle() }
                    Spacer()
                    HStack(spacing: 0) { part(false, "Albums"); part(true, "Playlists") }.padding(4).background(Capsule().fill(Rdl.line))
                    Spacer()
                    toggle("square.grid.2x2", big ? "Smaller covers" : "Bigger covers with names", big) { big.toggle() }
                }
                SearchBar(text: $q, hint: "Search").frame(maxWidth: 280)
                Text("\(all.count) \(lists ? "playlists" : "albums")\(sorted ? ", A to Z" : "")").font(.rdl(13)).foregroundStyle(Rdl.mute)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: big ? 12 : 5, alignment: .top), count: big ? 2 : 3), spacing: big ? 14 : 5) {
                    ForEach(all) { c in
                        Button(action: c.go) {
                            VStack(alignment: .leading, spacing: 2) {
                                Color.clear.aspectRatio(1, contentMode: .fit).overlay { Art(url: c.art) }.clipShape(RoundedRectangle(cornerRadius: big ? 18 : 6))
                                if big || lists { Text(c.name).font(.rdl(big ? 15 : 13, .bold)).padding(.top, 4) }
                                if big { Text(c.line).font(.rdl(13)).foregroundStyle(Rdl.mute) }
                            }
                            .lineLimit(1).foregroundStyle(Rdl.ink)
                        }
                        .accessibilityLabel("\(c.name), \(c.line)")
                    }
                }
            }
            .padding(.horizontal, 16).padding(.top, 72).padding(.bottom, 110)
        }
        .background(Rdl.page).ignoresSafeArea(edges: .top)
        .overlay(alignment: .bottom) { NowPlaying().padding(.bottom, 8) }
        .toolbar(.hidden, for: .navigationBar)
        .sheet(item: $m.open) { SongSheet(list: $0).environment(model) }
        .onAppear { shelves.forEach { m.load($0.key) } }
        .onDisappear { m.pause() }
    }
    private func part(_ on: Bool, _ title: String) -> some View {
        Button { lists = on } label: { Text(title).font(.rdl(14.5, .bold)).foregroundStyle(Rdl.ink).padding(.horizontal, 20).frame(height: 44).background(Capsule().fill(lists == on ? .white : .clear)) }
    }
    private func toggle(_ icon: String, _ label: String, _ on: Bool, _ action: @escaping () -> Void) -> some View {
        Button(action: action) { Image(systemName: icon).font(.system(size: 17, weight: .semibold)).foregroundStyle(Rdl.ink).frame(width: 48, height: 48).background(Circle().fill(on ? Rdl.yellow : .white)) }.accessibilityLabel(label)
    }
}
