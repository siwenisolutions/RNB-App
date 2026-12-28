package zw.co.rnbdancehalllovers.app.util

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent

object Links {
    /* Our ticket page, the shop and other pages open in an in-app browser tab, so payments
       happen on the real, secure checkout pages. Only https links are opened. */
    fun open(context: Context, url: String) {
        val uri = Uri.parse(url)
        if (uri.scheme != "https") return
        val tab = CustomTabsIntent.Builder()
            .setShowTitle(true)
            .setDefaultColorSchemeParams(CustomTabColorSchemeParams.Builder().setToolbarColor(0xFF0A0A0F.toInt()).build())
            .build()
        /* Our own /events and /shop links also open this app, so name the browser: without it "Get tickets"
           would only bring the app back instead of the ticket page. */
        CustomTabsClient.getPackageName(context, null)?.let { tab.intent.setPackage(it) }
        try { tab.launchUrl(context, uri) } catch (_: ActivityNotFoundException) { external(context, url) }
    }

    fun external(context: Context, url: String) {
        try { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: ActivityNotFoundException) {}
    }

    fun share(context: Context, text: String) {
        val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
        context.startActivity(Intent.createChooser(send, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    fun whatsapp(context: Context, message: String) = external(context, "https://wa.me/263771674200?text=" + Uri.encode(message))

    fun maps(context: Context, lat: Double, lng: Double, label: String) =
        external(context, "https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&destination_place_id=&travelmode=driving&query=" + Uri.encode(label))
}
