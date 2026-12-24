package com.nautargo.giano.servizio

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import com.nautargo.giano.MainActivity
import com.nautargo.giano.R

object Notifiche {
    const val ID_VIAGGIO = 1
    const val ID_PROPOSTA = 2
    private const val ID_AVVISO = 3
    private const val CANALE_VIAGGIO = "viaggio"
    private const val CANALE_AVVISI = "avvisi"

    private fun gestore(c: Context) = c.getSystemService(NotificationManager::class.java)

    fun crea(c: Context) = gestore(c).createNotificationChannels(
        listOf(
            NotificationChannel(CANALE_VIAGGIO, "Viaggio in corso", NotificationManager.IMPORTANCE_LOW),
            NotificationChannel(CANALE_AVVISI, "Avvisi", NotificationManager.IMPORTANCE_HIGH),
        ),
    )

    /** [inizio] in elapsedRealtime; nulla mentre il viaggio è in pausa o si chiude. */
    fun viaggio(c: Context, titolo: String, inizio: Long?): Notification =
        base(c, CANALE_VIAGGIO).setContentTitle(titolo)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .apply {
                if (inizio != null) {
                    setUsesChronometer(true)
                    setWhen(System.currentTimeMillis() - (SystemClock.elapsedRealtime() - inizio))
                }
                addAction(0, "Salva momento", comando(c, ServizioViaggio.AZIONE_MOMENTO))
                addAction(0, "Ferma", comando(c, ServizioViaggio.AZIONE_FERMA))
            }.build()

    fun proponi(c: Context, testo: String) = mostra(c, ID_PROPOSTA, testo)

    fun cavo(c: Context): Notification = avviso(c, "Auto collegata. Collega il cavo e tocca qui per registrare.")

    fun avvisa(c: Context, testo: String) = mostra(c, ID_AVVISO, testo)

    fun togliProposta(c: Context) = gestore(c).cancel(ID_PROPOSTA)

    fun togliAvvisi(c: Context) {
        togliProposta(c)
        gestore(c).cancel(ID_AVVISO)
    }

    fun aggiornaViaggio(c: Context, n: Notification) = notifica(c, ID_VIAGGIO, n)

    private fun mostra(c: Context, id: Int, testo: String) = notifica(c, id, avviso(c, testo))

    private fun avviso(c: Context, testo: String): Notification =
        base(c, CANALE_AVVISI).setContentTitle("giano").setContentText(testo)
            .setStyle(NotificationCompat.BigTextStyle().bigText(testo))
            .setAutoCancel(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()

    @SuppressLint("MissingPermission")
    private fun notifica(c: Context, id: Int, n: Notification) {
        if (Permessi.notifiche(c)) gestore(c).notify(id, n)
    }

    private fun base(c: Context, canale: String) = NotificationCompat.Builder(c, canale)
        .setSmallIcon(R.drawable.ic_notifica)
        .setContentIntent(
            PendingIntent.getActivity(c, 0, MainActivity.apriViaggio(c), PendingIntent.FLAG_IMMUTABLE),
        )

    private fun comando(c: Context, azione: String) = PendingIntent.getService(
        c, 0, Intent(c, ServizioViaggio::class.java).setAction(azione), PendingIntent.FLAG_IMMUTABLE,
    )
}
