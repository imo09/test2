package com.nautargo.giano.ui

import android.app.Application
import android.net.Uri
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import com.nautargo.giano.VistaViaggio
import com.nautargo.giano.archivio.Clip
import com.nautargo.giano.motore.Quadro
import com.nautargo.giano.motore.Stato
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File
import java.time.LocalDateTime

/** I gesti che si fanno guidando. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35], application = Application::class, qualifiers = "+it-w411dp-h731dp-port-xhdpi")
class GestiTest {
    @get:Rule val regola = createComposeRule()
    private val fatti = mutableListOf<String>()
    private val azioni = AzioniViaggio(
        momento = { fatti += "momento" }, ferma = { fatti += "ferma" }, mostra = { fatti += "mostra" },
    )
    private val inViaggio = Quadro(stato = Stato.REGISTRA, inCarica = true, fotocameraConcessa = true)

    /** Nelle prove i cambi di stato fatti da un gesto vanno annunciati a mano. */
    private fun passa(ms: Long) {
        regola.runOnUiThread { Snapshot.sendApplyNotifications() }
        regola.mainClock.advanceTimeBy(ms)
    }

    private fun tieni(ms: Long) {
        val pulsante = regola.onNodeWithText("Ferma", substring = true)
        pulsante.performTouchInput { down(center) }
        passa(ms)
        pulsante.performTouchInput { up() }
        passa(500)
    }

    @Test fun `si ferma solo tenendo premuto`() {
        regola.mainClock.autoAdvance = false
        regola.setContent { ConColori(true) { ViaggioInCorso(inViaggio, VistaViaggio(0, 30_000), 1_000, null, null, azioni) } }
        regola.mainClock.advanceTimeBy(200)
        tieni(400)
        assertEquals("un tocco breve non ferma", emptyList<String>(), fatti)
        tieni(1_200)
        assertEquals(listOf("ferma"), fatti)
        regola.onNodeWithText("Salva momento").performClick()
        regola.mainClock.advanceTimeBy(200)
        assertEquals(listOf("ferma", "momento"), fatti)
    }

    @Test fun `con l'ora che scorre la pressione non si perde`() {
        var ora by mutableLongStateOf(1_000)
        regola.mainClock.autoAdvance = false
        regola.setContent { ConColori(true) { ViaggioInCorso(inViaggio, VistaViaggio(0, 30_000), ora, null, null, azioni) } }
        regola.mainClock.advanceTimeBy(200)
        val pulsante = regola.onNodeWithText("Ferma", substring = true)
        pulsante.performTouchInput { down(center) }
        passa(0)
        repeat(3) {
            regola.runOnUiThread { ora += 500 }
            passa(500)
        }
        pulsante.performTouchInput { up() }
        assertEquals(listOf("ferma"), fatti)
    }

    @Test fun `un tocco sullo schermo calmo riporta i comandi`() {
        regola.mainClock.autoAdvance = false
        regola.setContent { ConColori(true) { ViaggioInCorso(inViaggio, VistaViaggio(0, 0), 60_000, null, null, azioni) } }
        regola.mainClock.advanceTimeBy(200)
        regola.onRoot().performClick()
        regola.mainClock.advanceTimeBy(200)
        assertEquals(listOf("mostra"), fatti)
    }

    @Test fun `una coppia si guarda un video alla volta e si salva insieme`() {
        val t = LocalDateTime.of(2026, 12, 24, 18, 5, 9)
        fun clip(nome: String) = Clip(Uri.parse("content://prova/$nome"), nome, t, null, 1_000_000, File("/nulla/$nome"))
        val dentro = clip("dentro").copy(abitacolo = true)
        val coppia = clip("strada").copy(altra = dentro)
        val viste = mutableListOf<Clip>()
        val azioni = AzioniClip(guarda = { viste += it }, salva = { viste += it })
        regola.setContent { ConColori(true) { SchermataClip(emptyList(), listOf(coppia), emptyList(), "", azioni) } }
        regola.onNodeWithText("Recenti").performClick()
        regola.onNodeWithText("2 video, 2,00 MB").assertExists()
        regola.onNodeWithText("18:05:09").performClick()
        regola.onNodeWithText("Strada").assertExists()
        regola.onNodeWithText("Abitacolo").assertExists()
        regola.onAllNodesWithText("Guarda")[1].performClick()
        regola.onNodeWithText("Salva").performClick()
        assertEquals(listOf(dentro, coppia), viste)
    }
}
