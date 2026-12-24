package com.nautargo.giano.servizio

import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleService
import androidx.lifecycle.lifecycleScope
import com.nautargo.giano.archivio.Registro
import com.nautargo.giano.motore.Parametri
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Tiene sveglio giano fra il Bluetooth e il cavo. Senza, Android lo congela in pochi secondi
 * e il cavo attaccato dopo l'auto passerebbe inosservato. Non usa la fotocamera e finisce da solo.
 */
class ServizioAttesa : LifecycleService() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        super.onStartCommand(intent, flags, startId)
        vivo = this
        try {
            ServiceCompat.startForeground(
                this, Notifiche.ID_PROPOSTA, Notifiche.cavo(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE,
            )
        } catch (e: Exception) {
            Registro.scrivi("attesa del cavo rifiutata: $e")
            serve = false
        }
        if (!serve) stopSelf()
        else lifecycleScope.launch {
            delay(Parametri.ATTESA_CAVO_MS)
            // La notifica resta: toccandola si registra ancora.
            ServiceCompat.stopForeground(this@ServizioAttesa, ServiceCompat.STOP_FOREGROUND_DETACH)
            stopSelf()
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        super.onDestroy()
        if (vivo === this) vivo = null
    }

    companion object {
        private var vivo: ServizioAttesa? = null
        private var serve = false

        fun avvia(c: Context) {
            serve = true
            try {
                ContextCompat.startForegroundService(c, Intent(c, ServizioAttesa::class.java))
            } catch (e: IllegalStateException) {
                Registro.scrivi("attesa del cavo non partita: $e")
                Notifiche.proponi(c, "Auto collegata. Collega il cavo e tocca qui per registrare.")
            }
        }

        /** Se il servizio non è ancora nato si fermerà da solo appena nasce. */
        fun ferma() {
            serve = false
            vivo?.stopSelf()
        }
    }
}
