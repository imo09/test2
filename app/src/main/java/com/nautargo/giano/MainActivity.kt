package com.nautargo.giano

import android.app.KeyguardManager
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.KeyEvent
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.nautargo.giano.motore.Evento
import com.nautargo.giano.motore.Stato
import com.nautargo.giano.ui.Radice
import com.nautargo.giano.ui.Schermata

class MainActivity : ComponentActivity() {
    /** Da bloccato si vede solo Viaggio: le altre schermate chiedono lo sblocco. */
    var schermata by mutableStateOf(Schermata.VIAGGIO)
        private set
    private var inPrimoPiano = false
    /** Vero se si esce per guardare o condividere un video: al ritorno si resta dov'eri. */
    private var uscitaVoluta = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val automatica = intent.getBooleanExtra(AUTOMATICA, false)
        setContent { Radice(this, automatica) }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        // Una Routine apre giano come farebbe l'icona: con auto e cavo vuole Viaggio.
        val pronta = Centrale.quadro.value.run { auto.isNotEmpty() && inCarica }
        if (pronta || intent.getBooleanExtra(AUTOMATICA, false)) vai(Schermata.VIAGGIO)
    }

    override fun onResume() {
        super.onResume()
        inPrimoPiano = true
        uscitaVoluta = false
        Centrale.aggiornaPermessi()
        // L'auto può essersi collegata prima che giano nascesse.
        Centrale.cercaAuto()
        aggiornaVisibile()
    }

    override fun onPause() {
        super.onPause()
        inPrimoPiano = false
        aggiornaVisibile()
    }

    override fun onStop() {
        super.onStop()
        // Chi riapre l'app, anche una Routine a telefono bloccato, deve trovare Viaggio.
        if (!uscitaVoluta) vai(Schermata.VIAGGIO)
        // Se nel frattempo il telefono si blocca, chi riapre deve poter mostrare giano.
        setShowWhenLocked(true)
    }

    override fun onStart() {
        super.onStart()
        if (getSystemService(KeyguardManager::class.java).isKeyguardLocked) vai(Schermata.VIAGGIO)
        else setShowWhenLocked(schermata == Schermata.VIAGGIO)
    }

    override fun startActivity(i: Intent, opzioni: Bundle?) {
        uscitaVoluta = true
        super.startActivity(i, opzioni)
    }

    fun vai(dove: Schermata) {
        val blocco = getSystemService(KeyguardManager::class.java)
        if (dove != Schermata.VIAGGIO && blocco.isKeyguardLocked) {
            blocco.requestDismissKeyguard(
                this,
                object : KeyguardManager.KeyguardDismissCallback() {
                    override fun onDismissSucceeded() = vai(dove)
                },
            )
            return
        }
        schermata = dove
        setShowWhenLocked(dove == Schermata.VIAGGIO)
        aggiornaVisibile()
    }

    private fun aggiornaVisibile() {
        val si = inPrimoPiano && schermata == Schermata.VIAGGIO
        if (si != Centrale.quadro.value.visibile) Centrale.invia(Evento.Visibile(si))
    }

    /** Schermo acceso in viaggio, e quasi spento quando è calmo. */
    fun schermo(acceso: Boolean, calmo: Boolean) {
        if (acceso) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        window.attributes = window.attributes.apply {
            screenBrightness = if (calmo) 0.01f else WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
        }
    }

    var tastiVolume = true

    // Il metodo è pubblico in Android: il divieto di lint riguarda solo la copia di androidx.
    @SuppressLint("RestrictedApi")
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val su = event.keyCode == KeyEvent.KEYCODE_VOLUME_UP
        val giu = event.keyCode == KeyEvent.KEYCODE_VOLUME_DOWN
        val nostri = tastiVolume && schermata == Schermata.VIAGGIO && Centrale.quadro.value.stato == Stato.REGISTRA
        if (!nostri || !(su || giu)) return super.dispatchKeyEvent(event)
        if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
            if (su) Centrale.salvaMomento() else Centrale.servizio.value?.cambiaMicrofono()
        }
        return true
    }

    companion object {
        private const val AUTOMATICA = "automatica"

        /** Riparte da zero: così anche a telefono bloccato si presenta Viaggio. */
        fun apriViaggio(c: Context): Intent = Intent(c, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            .putExtra(AUTOMATICA, true)
    }
}
