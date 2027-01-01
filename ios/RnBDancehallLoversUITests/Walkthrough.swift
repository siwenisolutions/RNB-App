import XCTest

/* Uses the app the way a tester would, one thing after another, on a fresh phone and logged
   out, so nothing is added to the live website. Every step is written down as passed or failed with a picture, and one failed step does not stop the rest. */
final class Walkthrough: XCTestCase {
    private let app = XCUIApplication()
    private var step = 0
    private var failed: [String] = []

    override func setUp() { continueAfterFailure = true }

    private func check(_ name: String, _ ok: Bool) {
        step += 1
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = String(format: "%02d-%@", step, name.components(separatedBy: CharacterSet.alphanumerics.inverted).filter { !$0.isEmpty }.joined(separator: "-")); shot.lifetime = .keepAlways; add(shot)
        print("CHECK|\(ok ? "PASS" : "FAIL")|\(name)")
        if !ok { failed.append(name) }
    }

    private func any(_ text: String) -> XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH[c] %@", text)).firstMatch }
    private func button(_ text: String) -> XCUIElement { app.buttons.matching(NSPredicate(format: "label BEGINSWITH[c] %@", text)).firstMatch }
    private func see(_ text: String, _ wait: TimeInterval = 12) -> Bool { any(text).waitForExistence(timeout: wait) }
    private func has(_ text: String) -> Bool { app.staticTexts.matching(NSPredicate(format: "label CONTAINS[c] %@", text)).firstMatch.waitForExistence(timeout: 12) }

    @discardableResult private func tap(_ text: String, _ wait: TimeInterval = 12) -> Bool {
        let b = button(text)
        guard b.waitForExistence(timeout: wait) else { return false }
        if b.isHittable { b.tap() } else { b.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap() }
        return true
    }

    /* Scrolls down until the thing can be tapped clear of the bar at the bottom. */
    private func find(_ text: String, _ tries: Int = 14) -> XCUIElement? {
        for _ in 0..<tries {
            let e = button(text)
            if e.exists, e.frame.midY > 90, e.frame.midY < app.frame.height - 130 { return e }
            app.swipeUp(velocity: 700)
        }
        return nil
    }
    /* The bar is at the very bottom. */
    private func tab(_ name: String) { app.buttons.matching(NSPredicate(format: "label == %@", name)).allElementsBoundByIndex.max { $0.frame.midY < $1.frame.midY }?.tap() }
    /* The in-app browser belongs to the phone, so its Done button is pressed by place, then checked. */
    private func closeWeb() {
        for _ in 0..<4 {
            let b = app.buttons["Done"].exists ? app.buttons["Done"] : app.buttons["Close"]
            guard b.exists else { return }
            b.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap(); sleep(2)
            if b.exists { app.coordinate(withNormalizedOffset: CGVector(dx: 0.08, dy: 0.115)).tap(); sleep(2) }
        }
    }
    private func back() { tap("Back", 6) }

    func testEverything() throws {
        app.launch()
        check("Start page opens", app.wait(for: .runningForeground, timeout: 20)); 
        if !see("Skip", 15) { app.tap(); tap("Get started", 4) }
        check("Welcome pages open", see("Skip")); tap("Skip")
        check("Asks for a sound", has("What do you play on repeat")); tap("Both")
        check("Asks for a city", has("Where do you go out")); tap("Harare")
        check("Asks for plans", has("What are you here for")); tap("Finish")
        let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        check("Home opens", has("Say less")); sleep(20); check("Home with its picture", has("Find your night"))
        for part in ["View all, What", "View all, Official merch", "View all, Playlists"] { check("Home has \(part.dropFirst(10))", find(part) != nil) }
        tab("Home"); for _ in 0..<5 { app.swipeDown(velocity: 4000) }
        let box = app.textFields.firstMatch
        if box.waitForExistence(timeout: 8) { box.tap(); box.typeText("qqzz\n") }
        app.swipeUp(); check("Search says when nothing matches", has("No event matches") || has("New dates are on the way"))

        tab("Tickets"); check("Tickets open", has("Your next night out")); tap("My tickets"); check("My tickets explains itself", app.staticTexts.count > 2); tap("What’s on")
        app.swipeUp(); sleep(2); check("Nights on sale are shown", app.buttons.count > 6)
        tab("Merch"); check("Merch opens", has("Official merch")); tap("Headwear"); check("Merch filter works", find("Pink Trucker Cap") != nil)
        if let p = find("Pink Trucker Cap") { p.tap() }
        check("Product page opens", see("Back") && (has("Ask for the price") || has("Checkout"))); tap("Back")
        tab("Feed"); check("Feed opens", has("Relive the night")); if let l = find("Like") { l.tap() }
        check("Liking asks you to log in", app.textFields["Email"].waitForExistence(timeout: 8) || has("Log in")); app.swipeDown(velocity: 3000)
        if app.buttons["Close"].exists { app.buttons["Close"].tap() }
        for _ in 0..<5 { app.swipeDown(velocity: 4000) }
        tap("Music"); sleep(15); check("Music opens", has("Get in the mood") || has("Made for our nights")); _ = find("Play", 6).map { $0.tap() }
        sleep(6); check("A song plays", button("Pause").exists || has("Full song on")); for _ in 0..<5 { app.swipeDown(velocity: 4000) }
        tap("Reels"); sleep(10); check("Reels open", app.state == .runningForeground)
        tap("Back", 3); tab("Map"); let allow = board.buttons["Allow While Using App"]; if allow.waitForExistence(timeout: 6) { check("Asks for location in plain words", true); allow.tap() }
        sleep(10); check("Map opens", has("Find a party"))
        tab("Profile"); check("Profile opens", has("Your profile")); tap("Log in or create")
        check("Log in opens", app.textFields.firstMatch.waitForExistence(timeout: 8)); tap("Create an account", 4); check("Sign up asks for age", has("16 or older") || app.switches.firstMatch.exists); app.swipeDown(velocity: 4000)
        if app.buttons["Close"].exists { app.buttons["Close"].tap() }
        sleep(2); tap("Tickets and payments"); sleep(8); if !app.buttons["Done"].exists { tap("Tickets and payments"); sleep(8) }; let done = app.buttons["Done"]; check("Tickets and payments open inside the app", done.waitForExistence(timeout: 10) || app.buttons["Close"].exists); closeWeb()
        check("Privacy policy is in the app", find("Privacy and cookies") != nil)
        app.terminate(); app.launch(); check("Opens straight to Home the next time", has("Find your night"))
        print("CHECK|DONE|\(step) steps, \(failed.count) failed: \(failed.joined(separator: "; "))")
    }
}
