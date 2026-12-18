import SwiftUI
import MapKit

/* Every upcoming night on an Apple map. Venues sit at their city centre until the website stores venue coordinates. */
struct MapScreen: View {
    @Environment(AppModel.self) private var model
    @Binding var path: NavigationPath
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
            .mapControls { MapUserLocationButton(); MapCompass() }
            .onAppear { location.requestWhenInUseAuthorization() }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(events) { e in
                        Button {
                            withAnimation { camera = .region(MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: e.lat, longitude: e.lng), span: MKCoordinateSpan(latitudeDelta: 0.15, longitudeDelta: 0.15))) }
                            path.append(Route.event(e.id))
                        } label: {
                            HStack(spacing: 12) {
                                Photo(id: e.cover).frame(width: 64, height: 64).clipShape(RoundedRectangle(cornerRadius: 16))
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(e.name).font(.rdl(16, .bold)).lineLimit(1)
                                    Text("\(Fmt.day(e.start)) · \(e.venue), \(e.city)").font(.rdl(13)).foregroundStyle(Rdl.mute).lineLimit(1)
                                }
                            }
                            .foregroundStyle(Rdl.ink).padding(10).frame(width: 290, alignment: .leading)
                            .background(RoundedRectangle(cornerRadius: 24).fill(.white))
                        }
                    }
                }
                .padding(.horizontal, 16)
            }
            .padding(.bottom, 100)
        }
    }
}
