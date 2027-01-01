import UIKit

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let screen = WebScreen()

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let s = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: s); w.rootViewController = screen; w.makeKeyAndVisible(); window = w
        screen.follow(options.urlContexts.first?.url ?? options.userActivities.first?.webpageURL)
    }
    func scene(_ scene: UIScene, openURLContexts c: Set<UIOpenURLContext>) { screen.follow(c.first?.url) }
    func scene(_ scene: UIScene, continue a: NSUserActivity) { screen.follow(a.webpageURL) }
}
