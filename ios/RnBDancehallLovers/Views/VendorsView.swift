import SwiftUI

/* Vendors on the Merch and Tickets pages: the stalls and business accounts our team approved.
   Anyone can apply for a stall from here. */
struct VendorsSection: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    let tickets: Bool
    @State private var every = false
    @State private var open: ApiVendor?
    @State private var web: WebLink?

    var body: some View {
        let all = model.vendors.filter { (tickets ? $0.tickets : $0.merch) ?? false }
        let stall = tickets ? model.upcoming.filter { $0.stallFromCents != nil }.min { $0.stallFromCents! < $1.stallFromCents! } : nil
        VStack(alignment: .leading, spacing: 0) {
            SectionTitle(title: "Vendors", icon: "storefront", sub: tickets ? "Food, drinks and stalls at our nights" : "Businesses that sell with us")
            VStack(alignment: .leading, spacing: 10) {
                ForEach(every ? all : Array(all.prefix(5))) { v in
                    Button { open = v } label: { VendorRow(title: v.name, line: v.line) { VendorPic(vendor: v, size: 48) } }.buttonStyle(.plain)
                }
                if all.count > 5 { Button(every ? "Show less" : "View all") { every.toggle() }.font(.rdl(14, .bold)).foregroundStyle(Rdl.ink).frame(minHeight: 44).padding(.horizontal, 12) }
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(stall.map { "Trade at \($0.name)" } ?? "Sell at our nights").font(.rdl(15, .bold))
                        Text(stall.map { "Stalls from \(cash($0.stallFromCents ?? 0))" } ?? "Tell us about your business. Our team looks at every application.").font(.rdl(13.5)).foregroundStyle(Rdl.mute)
                    }
                    Spacer(minLength: 0)
                    LimeButton(title: stall == nil ? "Apply" : "Book a stall", icon: nil) {
                        web = WebLink(url: URL(string: stall.map { "\(Media.origin)/events/\($0.id)?vendors=1" } ?? "\(Media.origin)/vendor#apply")!)
                    }
                    .fixedSize()
                }
                .foregroundStyle(Rdl.ink).padding(14).background(RoundedRectangle(cornerRadius: 22).fill(.white))
            }
            .padding(.horizontal, 16)
        }
        .sheet(item: $open) { v in VendorSheet(vendor: v) { r in open = nil; path.append(r) } }
        .sheet(item: $web) { SafariView(url: $0.url).ignoresSafeArea() }
    }
}

private struct VendorPic: View {
    let vendor: ApiVendor
    let size: CGFloat
    var body: some View {
        Circle().fill(Rdl.blank).overlay { Text(vendor.name.prefix(1).uppercased()).font(.rdl(size / 2.7, .bold)).foregroundStyle(Rdl.ink) }
            .overlay { if let p = vendor.photo, p.hasPrefix("/api/app/people/") { AsyncImage(url: URL(string: Media.origin + p)) { $0.resizable().scaledToFill() } placeholder: { Color.clear } } }
            .clipShape(Circle()).frame(width: size, height: size)
    }
}

private struct VendorRow<Pic: View>: View {
    let title, line: String
    @ViewBuilder var pic: Pic
    var body: some View {
        HStack(spacing: 12) {
            pic
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.rdl(15, .bold)).lineLimit(2).multilineTextAlignment(.leading)
                if !line.isEmpty { Text(line).font(.rdl(13)).foregroundStyle(Rdl.mute).lineLimit(1) }
            }
            Spacer(minLength: 0)
            Image(systemName: "arrow.right").font(.system(size: 15, weight: .semibold))
        }
        .foregroundStyle(Rdl.ink).padding(14).background(RoundedRectangle(cornerRadius: 22).fill(.white)).contentShape(Rectangle())
    }
}

private struct VendorSheet: View {
    @Environment(AppModel.self) private var model
    let vendor: ApiVendor
    let go: (Route) -> Void
    var body: some View {
        let v = vendor
        let nights = model.upcoming.filter { (v.eventIds ?? []).contains($0.id) }
        let pieces = model.products.filter { (v.productIds ?? []).contains($0.id) }
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 14) {
                    VendorPic(vendor: v, size: 64)
                    VStack(alignment: .leading, spacing: 2) { Text(v.name).font(.rdl(22, .heavy)); Text(v.line).font(.rdl(14)).foregroundStyle(Rdl.mute) }
                }
                if let a = v.about, !a.isEmpty { Text(a).font(.rdl(15)) }
                if !nights.isEmpty { part("Find them at") }
                ForEach(nights) { e in Button { go(.event(e.id)) } label: { VendorRow(title: e.name, line: "\(Fmt.day(e.start)) · \(e.venue)") { thumb(e.cover) } }.buttonStyle(.plain) }
                if !pieces.isEmpty { part("In our shop") }
                ForEach(pieces) { p in Button { go(.product(p.id)) } label: { VendorRow(title: p.name, line: p.inStock ? p.priceText : "Sold out") { thumb(p.photos.first) } }.buttonStyle(.plain) }
                if let items = v.items, !items.isEmpty {
                    part("What they sell")
                    VStack(spacing: 0) {
                        ForEach(Array(items.enumerated()), id: \.offset) { _, i in
                            HStack(alignment: .top) {
                                Text(i.name ?? "").font(.rdl(15)); Spacer()
                                if let c = i.priceCents, c > 0 { Text(cash(c)).font(.rdl(15, .bold)) }
                            }
                            .padding(.vertical, 11)
                        }
                    }
                    .padding(.horizontal, 16).background(RoundedRectangle(cornerRadius: 22).fill(.white))
                }
            }
            .foregroundStyle(Rdl.ink).padding(16).padding(.top, 14)
        }
        .background(Rdl.page).presentationDetents([.medium, .large]).presentationDragIndicator(.visible)
    }
    private func part(_ t: String) -> some View { Text(t).font(.rdl(16, .bold)).padding(.top, 6) }
    private func thumb(_ id: Int?) -> some View { Photo(id: id).frame(width: 48, height: 48).clipShape(RoundedRectangle(cornerRadius: 14)) }
}
