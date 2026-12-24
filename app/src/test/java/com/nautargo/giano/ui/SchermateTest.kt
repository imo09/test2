package com.nautargo.giano.ui

import android.app.Application
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import com.nautargo.giano.VistaViaggio
import com.nautargo.giano.archivio.Clip
import com.nautargo.giano.archivio.Preferenze
import com.nautargo.giano.motore.Quadro
import com.nautargo.giano.motore.Stato
import com.nautargo.giano.motore.TipoMomento
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.time.LocalDateTime

/**
 * R8: ogni schermata, nei due temi e a tutte le misure, senza nulla che esca dai lati
 * e senza bersagli troppo piccoli. Con -Pschermate=cartella salva anche le immagini.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], application = Application::class)
class SchermateTest {
    @get:Rule val regola = createComposeRule()

    private val misure = listOf("w320dp-h640dp-port", "w360dp-h780dp-port", "w390dp-h844dp-port", "w780dp-h360dp-land")
    private val fermo = Quadro(automatico = true, fotocameraConcessa = true, batteria = 76)
    private val inViaggio = fermo.copy(stato = Stato.REGISTRA, inCarica = true, auto = listOf("A"))
    private val t = LocalDateTime.of(2026, 12, 24, 18, 5, 9)
    private fun clip(n: Int, tipo: TipoMomento?) = Clip(
        Uri.parse("content://prova/$tipo/$n"), "$n", t.minusMinutes(n * 7L), tipo, 61_400_000L + n * 1_000_000,
        if (tipo == null) File("/nulla/$n.mp4") else null,
    )
    private val riquadro: @Composable () -> Unit = { Box(Modifier.fillMaxSize().background(coloriScuri.carta)) }
    private val salvati = listOf(clip(0, TipoMomento.URTO), clip(1, TipoMomento.MANUALE), clip(300, TipoMomento.MANUALE))
    private val recenti = (0..14).map { n -> clip(n, null).let { if (n > 0) it else it.copy(altra = clip(99, null).copy(abitacolo = true)) } }
    private val nota = "Telefono caldo: registro in qualità leggera."

    private val schermate: Map<String, @Composable () -> Unit> = mapOf(
        "fermo" to { ViaggioFermo(fermo, true, "", AzioniViaggio()) },
        "fermo_messaggio" to { ViaggioFermo(fermo.copy(auto = listOf("A")), true, "Telefono troppo caldo. Registrazione chiusa e salvata.", AzioniViaggio()) },
        "corso" to { ViaggioInCorso(inViaggio, VistaViaggio(0, 30_000, 0), 12_000, null, null, AzioniViaggio()) },
        "corso_avvisi" to { ViaggioInCorso(inViaggio.copy(inCarica = false), VistaViaggio(0, 9_000_000, 9_000_000, true, nota), 4_000_000, null, null, AzioniViaggio()) },
        "corso_doppia" to { ViaggioInCorso(inViaggio, VistaViaggio(0, 30_000, 30_000), 12_000, null, riquadro, AzioniViaggio()) },
        "pausa" to { ViaggioInCorso(inViaggio.copy(stato = Stato.PAUSA), VistaViaggio(0, 0), 65_000, null, null, AzioniViaggio()) },
        "calmo" to { ViaggioInCorso(inViaggio, VistaViaggio(0, 0), 754_000, null, null, AzioniViaggio()) },
        "calmo_momento" to { ViaggioInCorso(inViaggio.copy(inCarica = false), VistaViaggio(0, 0, 900_000), 754_000, null, null, AzioniViaggio()) },
        "clip" to { SchermataClip(salvati, recenti, emptyList(), "", AzioniClip(concediVideo = {})) },
        "clip_vuota" to { SchermataClip(emptyList(), emptyList(), emptyList(), "", AzioniClip()) },
        "clip_annulla" to { SchermataClip(salvati, recenti, salvati.take(1), "", AzioniClip()) },
        "impostazioni" to { SchermataImpostazioni(Preferenze(auto = setOf("A")), Doti(false, true, true), {}, {}, {}, {}, {}) },
        "impostazioni_auto" to { SchermataImpostazioni(Preferenze(), null, {}, {}, {}, {}, {}) },
        "guida" to { SchermataGuida(Capitolo.MOMENTI) {} },
        "avvio" to { AvvioGuidato(Preferenze(), {}, {}) },
        "prove" to { SchermataProve("Durata: 12:30\nSegmenti salvati: 13", {}, {}) },
        "splash" to { SchermataSplash(true) {} },
        "inquadratura" to { Inquadratura(null, null, 14, "", {}) },
    )

    private fun giro(qualificatori: String) {
        RuntimeEnvironment.setQualifiers("+it-$qualificatori-xhdpi")
        val cartella = System.getProperty("schermate")?.let { File(it).apply { mkdirs() } }
        var quale by mutableStateOf("fermo")
        var scuri by mutableStateOf(true)
        regola.mainClock.autoAdvance = false
        regola.setContent { ConColori(scuri) { schermate.getValue(quale)() } }
        val errori = mutableListOf<String>()
        for (tema in listOf(true, false)) for (nome in schermate.keys) {
            // Viaggio e avvio sono sempre scure.
            if (!tema && Regex("fermo|corso|pausa|calmo|splash|inquadratura").containsMatchIn(nome)) continue
            regola.runOnUiThread {
                quale = nome
                scuri = tema
                Snapshot.sendApplyNotifications()
            }
            repeat(3) { regola.mainClock.advanceTimeBy(200) }
            val radice = regola.onRoot().fetchSemanticsNode()
            controlla(radice, radice, "$nome ${if (tema) "scuro" else "chiaro"} $qualificatori", errori)
            cartella?.let { c ->
                File(c, "${nome}_${if (tema) "scuro" else "chiaro"}_${qualificatori.substringBefore("dp")}.png").outputStream().use {
                    regola.onRoot().captureToImage().asAndroidBitmap().compress(Bitmap.CompressFormat.PNG, 100, it)
                }
            }
        }
        assertTrue(errori.joinToString("\n"), errori.isEmpty())
    }

    private fun controlla(n: SemanticsNode, radice: SemanticsNode, dove: String, errori: MutableList<String>) {
        val r = n.boundsInRoot
        val intero = n.size
        val x = n.positionInRoot.x
        if (x < -1 || x + intero.width > radice.size.width + 1) errori += "$dove: esce dai lati, ${n.config}"
        if (n.config.contains(SemanticsActions.OnClick) && r.height > 0) with(n.layoutInfo.density) {
            val minimo = if (Regex("corso|pausa|inquadratura").containsMatchIn(dove)) 64.dp else 48.dp
            if (intero.width < minimo.roundToPx() - 1 || intero.height < minimo.roundToPx() - 1) errori += "$dove: bersaglio piccolo ${intero.width}x${intero.height}, ${n.config}"
        }
        n.children.forEach { controlla(it, radice, dove, errori) }
    }

    @Test fun `larghezza 320`() = giro(misure[0])
    @Test fun `larghezza 360`() = giro(misure[1])
    @Test fun `larghezza 390`() = giro(misure[2])
    @Test fun `orizzontale 780 x 360`() = giro(misure[3])
}
