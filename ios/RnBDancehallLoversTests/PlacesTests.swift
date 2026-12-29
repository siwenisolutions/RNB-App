import XCTest
@testable import RnBDancehallLovers

final class PlacesTests: XCTestCase {
    func testCapitalsBecomeTitleCase() { XCTAssertEqual(Fmt.clean("TIGER’S MILK"), "Tiger’s Milk") }
    func testMixedCaseIsKept() { XCTAssertEqual(Fmt.clean("Old Is The New Vibe: Sandton, JHB"), "Old Is The New Vibe: Sandton, JHB") }
    func testVenueAndCityAreSplit() {
        let p = Places.of(venue: "TIGER’S MILK, HARARE", title: "The R&B Dancehall Lovers Shutdown")
        XCTAssertEqual(p.venue, "Tiger’s Milk"); XCTAssertEqual(p.city, "Harare"); XCTAssertEqual(p.country, "ZW")
    }
    /* The same shape the live website sends for an event with its own tickets. */
    func testOwnTicketsOpenOurTicketPage() throws {
        let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase
        let e = try d.decode(ApiEvent.self, from: Data(#"{"id":6,"ticket_url":"","own_tiers":[{"name":"General","price_cents":1500,"sold_out":false}]}"#.utf8))
        XCTAssertEqual(e.buyUrl, "https://rnbdancehalllovers.co.zw/events/6"); XCTAssertEqual(e.allTiers.first?.amount, 15)
        XCTAssertEqual(try d.decode(ApiEvent.self, from: Data(#"{"id":7,"own_tiers":[]}"#.utf8)).buyUrl, "")
    }
    func testVendorsAreRead() throws {
        let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase
        let f = try d.decode(AppFeed.self, from: Data(#"{"vendors":[{"key":"v4","name":"Stall","kind":"Food","city":"Harare","event_ids":[6],"items":[{"name":"Plate","price_cents":750}],"tickets":true}],"events":[{"id":6,"stall_from_cents":5000}]}"#.utf8))
        XCTAssertEqual(f.vendors?.first?.line, "Food · Harare"); XCTAssertEqual(cash(750), "$7.50"); XCTAssertEqual(f.events?.first?.stallFromCents, 5000)
    }
}
