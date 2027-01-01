import CoreLocation
import SafariServices
import UIKit
import WebKit

/* The whole app: the web app's own screens, kept inside the app, and around them the parts only an iPhone can do:
   swiping back, location, camera, sharing, saving and opening other apps. */
final class WebScreen: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, CLLocationManagerDelegate, UIGestureRecognizerDelegate {
    private var web: WKWebView!
    private let cover = UIImageView()
    private var dark = false
    private var ready = false
    private var mine = false
    private var link: URL?
    private let place = CLLocationManager()
    private var asked: [Int: Bool] = [:]

    override var preferredStatusBarStyle: UIStatusBarStyle { dark ? .lightContent : .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchBackground") ?? .white
        place.delegate = self; place.desiredAccuracy = kCLLocationAccuracyHundredMeters
        let set = WKWebViewConfiguration()
        set.allowsInlineMediaPlayback = true; set.mediaTypesRequiringUserActionForPlayback = []
        set.applicationNameForUserAgent = "Version/18.0 Mobile/15E148 Safari/604.1"
        set.userContentController.add(Ear(self), name: "phoneApp")
        let start = "window.__phoneFiles=\(WebFiles.later);window.__phoneStart={};" + WebFiles.bridge("phone.js") + ";" + WebFiles.bridge("app.js")
        set.userContentController.addUserScript(WKUserScript(source: start, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: view.bounds, configuration: set)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never; web.scrollView.bounces = false
        web.isOpaque = false; web.backgroundColor = .clear
        web.navigationDelegate = self; web.uiDelegate = self
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        cover.image = UIImage(named: "Logo"); cover.contentMode = .center; cover.backgroundColor = view.backgroundColor
        cover.frame = view.bounds; cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]; view.addSubview(cover)
        let edge = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(swiped)); edge.edges = .left; edge.delegate = self
        web.addGestureRecognizer(edge)
        open()
    }

    private func open() { mine = true; web.loadSimulatedRequest(URLRequest(url: URL(string: Phone.origin + "/")!), responseHTML: WebFiles.page) }
    private func js(_ code: String) { web.evaluateJavaScript(code) { _, _ in } }
    private func quoted(_ s: String) -> String { (try? JSONSerialization.data(withJSONObject: s, options: .fragmentsAllowed)).flatMap { String(data: $0, encoding: .utf8) } ?? "\"\"" }

    @objc private func swiped(_ g: UIScreenEdgePanGestureRecognizer) { if g.state == .ended, g.translation(in: view).x > 60 { js("window.__phone&&__phone.back()") } }
    func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith o: UIGestureRecognizer) -> Bool { true }

    /* A link that opened the app goes to the same page here, once the web app is up. */
    func follow(_ url: URL?) { if let url { link = url }; guard ready, let u = link else { return }; link = nil; js("window.__phoneLink&&__phoneLink(\(quoted(u.absoluteString)))") }

    /* ----- what the web app asks the phone to do (phone.js) ----- */
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, let t = m.body as? String, let d = t.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return }
        switch o["a"] as? String {
        case "ready": up()
        case "clock": dark = o["dark"] as? Bool ?? false; setNeedsStatusBarAppearanceUpdate()
        case "save": save(o["n"] as? String ?? "File", o["d"] as? String ?? "")
        case "place": if let id = o["id"] as? Int { asked[id] = o["once"] as? Bool ?? true; locate() }
        case "placeoff": if let id = o["id"] as? Int { asked[id] = nil; if asked.isEmpty { place.stopUpdatingLocation() } }
        default: break
        }
    }
    private func up() { ready = true; UIView.animate(withDuration: 0.25) { self.cover.alpha = 0 } completion: { _ in self.cover.isHidden = true }; follow(nil) }

    private func save(_ name: String, _ data: String) {
        guard let d = Data(base64Encoded: data) else { return }
        let clean = name.components(separatedBy: CharacterSet(charactersIn: "/\\:")).joined(separator: " ")
        let at = FileManager.default.temporaryDirectory.appendingPathComponent(clean)
        do { try d.write(to: at) } catch { js("__phone.say('Could not save the file')"); return }
        let s = UIActivityViewController(activityItems: [at], applicationActivities: nil)
        s.popoverPresentationController?.sourceView = view; present(s, animated: true)
    }

    private func locate() {
        switch place.authorizationStatus {
        case .notDetermined: place.requestWhenInUseAuthorization()
        case .denied, .restricted: refuse(1)
        default: place.startUpdatingLocation()
        }
    }
    private func refuse(_ code: Int) { let all = asked.keys; asked = [:]; all.forEach { js("__phone.place(\($0),0,0,0,\(code))") } }
    func locationManagerDidChangeAuthorization(_ m: CLLocationManager) { if !asked.isEmpty { locate() } }
    func locationManager(_ m: CLLocationManager, didFailWithError e: Error) { if (e as? CLError)?.code != .locationUnknown { refuse(2) } }
    func locationManager(_ m: CLLocationManager, didUpdateLocations l: [CLLocation]) {
        guard let p = l.last else { return }
        for (id, once) in asked { js("__phone.place(\(id),\(p.coordinate.latitude),\(p.coordinate.longitude),\(p.horizontalAccuracy),0)"); if once { asked[id] = nil } }
        if asked.isEmpty { m.stopUpdatingLocation() }
    }

    /* ----- where links go ----- */
    private func outside(_ u: URL) {
        let host = u.host ?? "", s = u.scheme ?? ""
        if ["tel", "mailto", "sms", "maps", "itms-apps"].contains(s) || Phone.ownApp.contains(host) || (host.hasSuffix("google.com") && u.path.hasPrefix("/maps")) { UIApplication.shared.open(u); return }
        guard s == "https" || s == "http" else { return }
        let b = SFSafariViewController(url: u); (presentedViewController ?? self).present(b, animated: true)
    }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url else { return decisionHandler(.cancel) }
        if let f = a.targetFrame, !f.isMainFrame { return decisionHandler(.allow) }
        if a.targetFrame == nil { return decisionHandler(.allow) }
        if "\(u.scheme ?? "")://\(u.host ?? "")" == Phone.origin {
            if mine { mine = false; return decisionHandler(.allow) }
            if u.path.hasPrefix("/api/") { return decisionHandler(.allow) }
            /* "Start again" inside the web app means the copy kept in the app, not the one on the internet. */
            decisionHandler(.cancel); open(); return
        }
        if u.absoluteString == "about:blank" { return decisionHandler(.allow) }
        decisionHandler(.cancel); outside(u)
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { if let u = a.request.url { outside(u) }; return nil }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if !ready { up() } }
    /* The phone took the memory back: start the page again. */
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { open() }

    /* ----- camera, microphone and questions ----- */
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(f.isMainFrame && "https://" + origin.host == Phone.origin ? .grant : .deny)
    }
    private func asks(_ text: String, _ cancel: Bool, _ done: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: text, preferredStyle: .alert)
        if cancel { a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in done(false) }) }
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done(true) }); present(a, animated: true)
    }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage t: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping () -> Void) { asks(t, false) { _ in completionHandler() } }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage t: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) { asks(t, true, completionHandler) }
}

/* Keeps the page from holding on to the screen for ever. */
private final class Ear: NSObject, WKScriptMessageHandler {
    weak var to: WKScriptMessageHandler?
    init(_ to: WKScriptMessageHandler) { self.to = to }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { to?.userContentController(c, didReceive: m) }
}
