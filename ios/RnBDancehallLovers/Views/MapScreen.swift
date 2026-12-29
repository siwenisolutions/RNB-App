import SwiftUI
import MapKit

/* Every upcoming night on an Apple map. Venues sit at their city centre until the website stores venue coordinates. */
struct MapScreen: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
    @Binding var tab: Tab
    @State private var q = ""
    @State private var camera: MapCameraPosition = .automatic
    @State private var location = CLLocationManager()

    var body: some View {
        let events = model.upcoming.isEmpty ? Array(model.past.prefix(5)) : model.upcoming
        ZStack(alignment: .bottom) {
            Map(position: $camera) {
                UserAnnotation()
                ForEach(events) { e in
                    Annotation(e.name, coordinate: CLLocationCoordinate2D(latitude: e.lat, longitude: e.lng)) {
                        Photo(id: e.cover).frame(width: 46, height: 46).clipShape(Circle()).overlay(Circle().stroke(.white, lineWidth: 3))
                            .onTapGesture { path.append(Route.event(e.id)) }
                    }
                }
            }
            .mapControls { MapCompass() }
            .onAppear {
                location.requestWhenInUseAuthorization()
                // one night alone would open right down at street level
                if let e = events.first { camera = .region(MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: e.lat, longitude: e.lng), span: MKCoordinateSpan(latitudeDelta: 0.5, longitudeDelta: 0.5))) }
            }
            VStack(alignment: .leading, spacing: 0) {
                SectionTitle(title: "Find a night", icon: "map", sub: "Tap a pin, or search a venue or city")
                SearchBar(text: $q, hint: "Where to?", fill: Rdl.page)
                let found = events.filter { q.isEmpty || "\($0.name) \($0.venue) \($0.city)".localizedCaseInsensitiveContains(q) }
                if found.isEmpty { Text("No event matches that. Try a city or a venue.").font(.rdl(14)).foregroundStyle(Rdl.mute).padding(.horizontal, 8).padding(.vertical, 14) }
                ForEach(found.prefix(2)) { e in row(e) }
            }
            .padding([.horizontal, .bottom], 12).background(RoundedRectangle(cornerRadius: 26).fill(.white)).padding(.horizontal, 16).padding(.bottom, 84)
        }
        .overlay(alignment: .top) {
            TopBar {
                CircleButton(icon: "location", label: "Near me") { withAnimation { camera = .userLocation(fallback: .automatic) } }
                CircleButton(icon: "ticket", label: "All tickets") { tab = .tickets }
            }
        }
    }

    private func row(_ e: Event) -> some View {
        Button {
            withAnimation { camera = .region(MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: e.lat, longitude: e.lng), span: MKCoordinateSpan(latitudeDelta: 0.15, longitudeDelta: 0.15))) }
            path.append(Route.event(e.id))
        } label: {
            HStack(spacing: 12) {
                Photo(id: e.flyers.first ?? e.cover).frame(width: 56, height: 56).clipShape(RoundedRectangle(cornerRadius: 14))
                VStack(alignment: .leading, spacing: 2) {
                    Text(e.name).font(.rdl(16, .bold)).lineLimit(1)
                    Text("\(Fmt.day(e.start)) · \(e.venue), \(e.city)").font(.rdl(13)).foregroundStyle(Rdl.mute).lineLimit(1)
                }
                Spacer(minLength: 0)
                Image(systemName: "arrow.right").font(.system(size: 15, weight: .semibold))
            }
            .foregroundStyle(Rdl.ink).padding(.top, 12)
        }
    }
}
