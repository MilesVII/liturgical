package com.plugin.litnot

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import androidx.core.app.NotificationCompat

class NotificationReceiver : BroadcastReceiver() {
	override fun onReceive(context: Context, intent: Intent) {
		val title = intent.getStringExtra("title") ?: ""
		val body = intent.getStringExtra("body") ?: ""
		val nid = intent.getIntExtra("notification_id", 0)

		val channelId = "liturgies_channel"

		val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
		val channel = NotificationChannel(channelId, "liturgies", NotificationManager.IMPORTANCE_HIGH)
		manager.createNotificationChannel(channel)

		val pm = context.getPackageManager()
		val launchIntent = pm.getLaunchIntentForPackage(context.getPackageName())

		if (launchIntent != null) {
			launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
		}

		val contentIntent = PendingIntent.getActivity(
				context, 
				nid,
				launchIntent, 
				PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
		)

		val notification = NotificationCompat.Builder(context, channelId)
			.setContentTitle(title)
			.setContentText(body)
			.setSmallIcon(android.R.drawable.ic_dialog_info)
			.setAutoCancel(true)
			.setContentIntent(contentIntent)
			.build()

		manager.notify(nid, notification)
	}
}
