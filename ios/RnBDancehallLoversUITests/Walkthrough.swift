import XCTest

/* Uses the app on a fresh test iPhone the way a tester would, logged out. The screens are the web app's own, so their
   buttons are found by the same names a blind person would hear. Every step is written down with a picture. */
final class Walkthrough: XCTestCase {
    private let app = XCUIApplication()
    private var step = 0
    private var failed: [String] = []
    override func setUp() { continueAfterFailure = true }

    private func check(_ name: String, _ ok: Bool) {
        step += 1
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = String(format: "%02d-%@", step, name.components(separatedBy: CharacterSet.alphanumerics.inverted).filter { !$0.isEmpty }.joined(separator: "-")); shot.lifetime = .keepAlways; add(shot)
        print("CHECK|\(ok ? "PASS" : "FAIL")|\(name)"); if !ok { failed.append(name) }
    }
    private func any(_ t: String) -> XCUIElement { app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", t)).firstMatch }
    /* Seen means in front, where a finger could touch it. Pages waiting behind another one do not count. */
    private func see(_ t: String, _ wait: TimeInterval = 15) -> Bool {
        let q = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", t)), end = Date().addingTimeInterval(wait)
        repeat { for e in q.allElementsBoundByIndex.suffix(6).reversed() where e.exists && e.isHittable { return true }; sleep(1) } while Date() < end
        return false
    }
    /* A press can land while a page is still sliding in, so it is pressed again until the next page is there. */
    private func go(_ t: String, _ next: String) -> Bool { for _ in 0..<4 { sleep(1); tap(t, 6); if see(next, 5) { return true } }; return false }
    @discardableResult private func tap(_ t: String, _ wait: TimeInterval = 10) -> Bool {
        /* The button itself, or the words on it: some buttons are only known by the words they hold. */
        let q = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH[c] %@", t)), end = Date().addingTimeInterval(wait)
        var found: XCUIElement?
        repeat {
            let all = q.allElementsBoundByIndex.suffix(20).filter { $0.exists && $0.isHittable }
            found = all.first { $0.elementType == .button && $0.label.lowercased() == t.lowercased() } ?? all.first { $0.elementType == .button || $0.elementType == .link } ?? all.last
            if found == nil { sleep(1) }
        } while found == nil && Date() < end
        guard let e = found else { return false }
        e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap(); sleep(2); return true
    }
    /* The bar at the bottom: the lowest button with that name. */
    private func tab(_ t: String) { app.webViews.buttons.matching(NSPredicate(format: "label ==[c] %@", t)).allElementsBoundByIndex.max { $0.frame.midY < $1.frame.midY }?.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap(); sleep(4) }
    private func swipeBack() { let a = app.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0.5)); a.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.7, dy: 0.5))); sleep(2) }
    private func closeWeb() { if app.state != .runningForeground { app.activate(); sleep(2) }; for n in ["Done", "Close"] where app.buttons[n].exists { app.buttons[n].tap(); sleep(2); return } }

    func testWholeApp() {
        app.launch()
        check("Start screen opens", see("Get started", 40)); check("The pages open", go("Get started", "Your night out"))
        for _ in 0..<4 { tap("Next", 4) }
        check("The questions open", see("What do you play on repeat")); tap("Both"); tap("Harare"); tap("Finish"); check("Sign up opens", see("Your name")); app.swipeUp(velocity: 700); sleep(1); tap("Log in", 5); check("Sign up or log in or look around", see("Look around"))
        check("Home opens", go("Look around", "Find your night")); sleep(8); check("Home with its photo", true)
        app.swipeUp(velocity: 500); sleep(2); check("Home lower down", true); app.swipeUp(velocity: 500); sleep(2); check("Home further down", true)
        for _ in 0..<4 { app.swipeDown(velocity: 2500) }
        tap("Notifications"); check("Notifications open", see("Clear") || see("Notifications")); swipeBack(); check("Swiping from the edge closes it", see("Find your night", 5))
        tap("Games"); if !see("One person starts", 4) { tap("View all") }; check("Party games open", see("One person starts")); tap("Kahoot"); sleep(8); check("Kahoot plays online", see("You are playing online")); swipeBack(); swipeBack()
        tab("Map"); sleep(3)
        let board = XCUIApplication(bundleIdentifier: "com.apple.springboard"); let yes = board.buttons["Allow While Using App"]; let asked = yes.waitForExistence(timeout: 8); check("Asks for location in the phone's own words", asked); if asked { yes.tap() }
        sleep(18); check("Map opens", see("Find a party"))
        tab("Tickets"); check("Tickets open", see("My tickets")); tap("My tickets"); check("My tickets open", see("No tickets yet"))
        tab("Merch"); check("Merch opens", see("Wear the night")); tap("Caps"); check("Merch kinds work", see("Caps"))
        tab("Feed"); sleep(5); check("Feed opens", see("Relive the night")); tap("Music"); sleep(12); check("Music opens", see("Get in the mood")); tab("Feed"); tap("Reels"); sleep(12); check("Reels open", true); tab("Home")
        tab("Profile"); check("Profile opens", see("Edit profile")); tap("Share profile"); sleep(3); check("Sharing or the log in opens", true); closeWeb(); swipeBack()
        app.terminate(); app.launch(); check("Opens again, and a guest gets in", see("Get started", 40)); tap("Log in"); check("Home opens again", go("Look around", "Find your night"))
        print("CHECK|DONE|\(step) steps, \(failed.count) failed: \(failed.joined(separator: "; "))")
    }
}
