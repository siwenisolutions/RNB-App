package zw.co.rnbdancehalllovers.app.util

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import zw.co.rnbdancehalllovers.app.BuildConfig
import zw.co.rnbdancehalllovers.app.MainActivity
import zw.co.rnbdancehalllovers.app.R

/* Notifications (the website's push.js sends them). The phone joins a group: "news" when someone switches
   event news on, "event-12" while they hold a ticket for event 12. Our server never learns which phones. */
object Push {
    private const val CHANNEL = "events"

    /* Released apps only, like crash reports. These values name our Firebase project; every app carries its own, they are not secrets. */
    val on: Boolean get() = !BuildConfig.DEBUG && BuildConfig.FIREBASE_KEY.isNotEmpty()

    fun start(context: Context) {
        if (!on) return
        FirebaseApp.initializeApp(context, FirebaseOptions.Builder()
            .setProjectId("rnb-dancehall-lovers").setGcmSenderId("213008186269")
            .setApplicationId("1:213008186269:android:60f0df4f9efa8542af4d74").setApiKey(BuildConfig.FIREBASE_KEY).build())
        context.getSystemService(NotificationManager::class.java)
            .createNotificationChannel(NotificationChannel(CHANNEL, "Events and tickets", NotificationManager.IMPORTANCE_HIGH))
    }

    fun join(group: String, member: Boolean) {
        if (!on) return
        val m = FirebaseMessaging.getInstance()
        if (member) m.subscribeToTopic(group) else m.unsubscribeFromTopic(group)
    }

    fun allowed(context: Context) = Build.VERSION.SDK_INT < 33 ||
        ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    fun show(context: Context, title: String, text: String, url: String) {
        if (title.isBlank() || !allowed(context)) return
        val open = Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        /* Only our own pages open from a notification. */
        if (url.startsWith(BuildConfig.SITE_ORIGIN + "/")) open.setAction(Intent.ACTION_VIEW).setData(Uri.parse(url))
        val tap = PendingIntent.getActivity(context, url.hashCode(), open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(context, CHANNEL).setSmallIcon(R.drawable.ic_notify).setContentTitle(title).setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text)).setContentIntent(tap).setAutoCancel(true).build()
        try { NotificationManagerCompat.from(context).notify((title + text).hashCode(), n) } catch (_: SecurityException) {}
    }
}

class PushService : FirebaseMessagingService() {
    override fun onMessageReceived(message: RemoteMessage) =
        Push.show(this, message.data["title"].orEmpty(), message.data["text"].orEmpty(), message.data["url"].orEmpty())
}
