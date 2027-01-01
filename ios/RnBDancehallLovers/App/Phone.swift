import Foundation

/* What belongs to this app alone. Everything else in this folder is the same in the R&B app and in Mukoto. */
enum Phone {
    static let origin = "https://app.rnbdancehalllovers.co.zw"
    /* These open their own app. Other websites open in the in-app browser. */
    static let ownApp = ["wa.me", "api.whatsapp.com", "apps.apple.com", "maps.apple.com", "maps.app.goo.gl"]
}
