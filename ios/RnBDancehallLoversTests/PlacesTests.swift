import XCTest
@testable import RnBDancehallLovers

final class PlacesTests: XCTestCase {
    func testCapitalsBecomeTitleCase() { XCTAssertEqual(Fmt.clean("TIGER’S MILK"), "Tiger’s Milk") }
    func testMixedCaseIsKept() { XCTAssertEqual(Fmt.clean("Old Is The New Vibe: Sandton, JHB"), "Old Is The New Vibe: Sandton, JHB") }
    func testVenueAndCityAreSplit() {
        let p = Places.of(venue: "TIGER’S MILK, HARARE", title: "The R&B Dancehall Lovers Shutdown")
        XCTAssertEqual(p.venue, "Tiger’s Milk"); XCTAssertEqual(p.city, "Harare"); XCTAssertEqual(p.country, "ZW")
    }
}
