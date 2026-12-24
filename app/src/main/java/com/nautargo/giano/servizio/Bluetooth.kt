package com.nautargo.giano.servizio

import android.annotation.SuppressLint
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.nautargo.giano.Centrale
import com.nautargo.giano.motore.Evento
import kotlinx.coroutines.launch

/** Sveglia l'app quando un'auto scelta si collega o si scollega. */
class RicevitoreAuto : BroadcastReceiver() {
    override fun onReceive(contesto: Context, i: Intent) {
        val collegata = when (i.action) {
            BluetoothDevice.ACTION_ACL_CONNECTED -> true
            BluetoothDevice.ACTION_ACL_DISCONNECTED -> false
            else -> return
        }
        val indirizzo = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)?.address ?: return
        val sospeso = goAsync()
        Centrale.ambito.launch {
            try {
                val p = Centrale.preferenze.adesso()
                if (indirizzo in p.auto) {
                    Centrale.aggiornaPermessi()
                    // La preferenza può non essere ancora arrivata, se il processo è appena nato.
                    val acceso = p.automatico && p.guidaFatta
                    if (Centrale.quadro.value.automatico != acceso) Centrale.invia(Evento.Automatico(acceso))
                    Centrale.invia(if (collegata) Evento.AutoCollegata(indirizzo) else Evento.AutoScollegata(indirizzo))
                }
            } finally {
                sospeso.finish()
            }
        }
    }
}

data class Dispositivo(val indirizzo: String, val nome: String)

@SuppressLint("MissingPermission")
object Bluetooth {
    private val profili = listOf(BluetoothProfile.HEADSET, BluetoothProfile.A2DP)

    private fun adattatore(c: Context) = c.getSystemService(BluetoothManager::class.java)?.adapter

    fun acceso(c: Context) = adattatore(c)?.isEnabled == true

    fun associati(c: Context): List<Dispositivo> {
        if (!Permessi.bluetooth(c)) return emptyList()
        return adattatore(c)?.bondedDevices.orEmpty()
            .map { Dispositivo(it.address, it.alias ?: it.name ?: "Senza nome") }
            .sortedBy { it.nome.lowercase() }
    }

    /**
     * Chiede al sistema quali dispositivi audio sono già collegati: serve quando
     * l'app nasce dopo l'auto, per esempio aperta da una Routine.
     */
    fun cercaCollegati(c: Context, trovato: (String) -> Unit) {
        if (!Permessi.bluetooth(c)) return
        val a = adattatore(c) ?: return
        val ascolto = object : BluetoothProfile.ServiceListener {
            override fun onServiceConnected(profilo: Int, proxy: BluetoothProfile) {
                runCatching { proxy.connectedDevices.forEach { trovato(it.address) } }
                a.closeProfileProxy(profilo, proxy)
            }

            override fun onServiceDisconnected(profilo: Int) = Unit
        }
        profili.forEach { a.getProfileProxy(c, ascolto, it) }
    }
}
