package com.nautargo.giano.motore

import com.nautargo.giano.motore.Comando.*
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class StatoViaggioTest {
    private val pronto = Quadro(automatico = true, fotocameraConcessa = true, batteria = 80)

    /** Applica gli eventi in fila e restituisce lo stato finale con tutti i comandi usciti. */
    private fun Quadro.dopo(vararg eventi: Evento): Passo {
        var q = this
        val comandi = eventi.flatMap { e -> StatoViaggio.passo(q, e).also { q = it.quadro }.comandi }
        return Passo(q, comandi)
    }

    private val cavo = Evento.Alimentazione(true, 80)
    private val senzaCavo = Evento.Alimentazione(false, 80)
    private val auto = Evento.AutoCollegata("A")
    private val viaAuto = Evento.AutoScollegata("A")
    private val vista = Evento.Visibile(true)
    private val automatico = pronto.dopo(vista, cavo, auto).quadro
    private val aMano = pronto.dopo(vista, Evento.AvvioAMano).quadro

    @Test fun `cavo poi auto, a schermata visibile, registra`() {
        val p = pronto.dopo(vista, cavo, auto)
        assertEquals(Stato.REGISTRA, p.quadro.stato)
        assertEquals(Origine.AUTOMATICA, p.quadro.origine)
        assertEquals(1, p.comandi.count { it == Avvia })
    }

    @Test fun `auto poi cavo, a schermata visibile, registra`() {
        val p = pronto.dopo(vista, auto)
        assertEquals(Stato.ATTESA_CAVO, p.quadro.stato)
        assertEquals(Stato.REGISTRA, p.quadro.dopo(cavo).quadro.stato)
    }

    @Test fun `auto e cavo a schermata nascosta aprono l'app, che poi registra`() {
        val p = pronto.dopo(cavo, auto)
        assertEquals(listOf(ApriSchermata), p.comandi)
        assertEquals(Stato.FERMO, p.quadro.stato)
        assertTrue(Avvia in p.quadro.dopo(vista).comandi)
    }

    @Test fun `auto senza cavo a schermata nascosta chiede il cavo, poi si apre`() {
        val p = pronto.dopo(auto)
        assertEquals(listOf(ProponiCavo), p.comandi)
        assertEquals(listOf(ApriSchermata), p.quadro.dopo(cavo).comandi)
    }

    @Test fun `con automatico spento non parte nulla`() {
        val p = pronto.copy(automatico = false).dopo(vista, cavo, auto)
        assertEquals(Stato.FERMO, p.quadro.stato)
        assertFalse(Avvia in p.comandi)
        assertEquals(Stato.REGISTRA, p.quadro.dopo(Evento.Automatico(true)).quadro.stato)
    }

    @Test fun `distacco, dieci secondi, chiusura`() {
        val p = automatico.dopo(viaAuto)
        assertEquals(listOf(AvviaAttesa), p.comandi)
        assertEquals(Stato.REGISTRA, p.quadro.stato)
        val fine = p.quadro.dopo(Evento.AttesaScaduta)
        assertEquals(Stato.CHIUSURA, fine.quadro.stato)
        assertTrue(Chiudi(Motivo.AUTO_SCOLLEGATA) in fine.comandi)
        val chiuso = fine.quadro.dopo(Evento.ViaggioChiuso)
        assertEquals(Stato.FERMO, chiuso.quadro.stato)
        assertFalse(chiuso.quadro.sospeso)
    }

    @Test fun `una caduta breve non chiude il viaggio`() {
        val p = automatico.dopo(viaAuto, auto)
        assertTrue(AnnullaAttesa in p.comandi)
        assertEquals(Stato.REGISTRA, p.quadro.dopo(Evento.AttesaScaduta).quadro.stato)
    }

    @Test fun `auto tornata durante la chiusura fa ripartire`() {
        val p = automatico.dopo(viaAuto, Evento.AttesaScaduta, auto, Evento.ViaggioChiuso)
        assertEquals(Stato.REGISTRA, p.quadro.stato)
    }

    @Test fun `un viaggio a mano non si chiude con l'auto`() {
        val p = aMano.dopo(cavo, auto, viaAuto, Evento.AttesaScaduta)
        assertEquals(Stato.REGISTRA, p.quadro.stato)
        assertEquals(Stato.CHIUSURA, p.quadro.dopo(Evento.ArrestoAMano).quadro.stato)
    }

    @Test fun `dopo un arresto a mano non riparte da solo finché l'auto resta collegata`() {
        val fermo = automatico.dopo(Evento.ArrestoAMano, Evento.ViaggioChiuso, Evento.Visibile(false), vista)
        assertEquals(Stato.FERMO, fermo.quadro.stato)
        assertFalse(Avvia in fermo.comandi)
        assertEquals(Stato.REGISTRA, fermo.quadro.dopo(viaAuto, auto).quadro.stato)
        assertEquals(Stato.REGISTRA, fermo.quadro.dopo(senzaCavo, cavo).quadro.stato)
        assertEquals(Stato.REGISTRA, fermo.quadro.dopo(Evento.AvvioAMano).quadro.stato)
    }

    @Test fun `il cavo staccato non ferma, la batteria bassa sì`() {
        val p = automatico.dopo(senzaCavo)
        assertEquals(Stato.REGISTRA, p.quadro.stato)
        assertEquals(Stato.REGISTRA, p.quadro.dopo(Evento.Alimentazione(false, 15)).quadro.stato)
        assertTrue(Chiudi(Motivo.BATTERIA) in p.quadro.dopo(Evento.Alimentazione(false, 14)).comandi)
        assertEquals(Stato.REGISTRA, p.quadro.dopo(Evento.Alimentazione(true, 5)).quadro.stato)
    }

    @Test fun `dopo la batteria bassa, il cavo riattaccato fa ripartire`() {
        val fermo = automatico.dopo(senzaCavo, Evento.Alimentazione(false, 14), Evento.ViaggioChiuso).quadro
        assertEquals(Stato.FERMO, fermo.stato)
        assertEquals(Stato.REGISTRA, fermo.dopo(Evento.Alimentazione(true, 14)).quadro.stato)
    }

    @Test fun `fotocamera persa e tornata`() {
        val p = automatico.dopo(Evento.FotocameraPersa)
        assertEquals(Stato.PAUSA, p.quadro.stato)
        assertEquals(listOf(Sospendi), p.comandi)
        val r = p.quadro.dopo(Evento.FotocameraTornata)
        assertEquals(Stato.REGISTRA, r.quadro.stato)
        assertEquals(listOf(Riprendi), r.comandi)
        assertEquals(Stato.CHIUSURA, p.quadro.dopo(viaAuto, Evento.AttesaScaduta).quadro.stato)
    }

    @Test fun `calore per gradi`() {
        val moderato = automatico.dopo(Evento.Calore(2))
        assertEquals(listOf(SchermoCalmo), moderato.comandi)
        val severo = moderato.quadro.dopo(Evento.Calore(3))
        assertTrue(Alleggerisci in severo.comandi)
        val torna = severo.quadro.dopo(Evento.Calore(0), Evento.Calore(3))
        assertTrue("resta leggera fino a fine viaggio", torna.quadro.leggera)
        assertFalse(Alleggerisci in torna.comandi)
        assertTrue(Chiudi(Motivo.CALORE) in severo.quadro.dopo(Evento.Calore(4)).comandi)
        assertFalse(automatico.dopo(Evento.Calore(3), Evento.ArrestoAMano, Evento.ViaggioChiuso).quadro.leggera)
    }

    @Test fun `spazio finito e avvio fallito chiudono con il motivo`() {
        assertTrue(Chiudi(Motivo.SPAZIO) in automatico.dopo(Evento.SpazioFinito).comandi)
        assertTrue(Chiudi(Motivo.ERRORE) in automatico.dopo(Evento.AvvioFallito).comandi)
    }

    @Test fun `non parte e lo dice`() {
        fun motivo(q: Quadro) = q.dopo(vista, Evento.AvvioAMano).comandi.filterIsInstance<NonParte>().single().motivo
        assertEquals(Motivo.PERMESSO, motivo(pronto.copy(fotocameraConcessa = false)))
        assertEquals(Motivo.CALORE, motivo(pronto.copy(calore = 4)))
        assertEquals(Motivo.BATTERIA, motivo(pronto.copy(batteria = 10)))
    }

    @Test fun `con due auto vale la prima`() {
        val p = automatico.dopo(Evento.AutoCollegata("B"), Evento.AutoScollegata("B"))
        assertFalse(AvviaAttesa in p.comandi)
        assertTrue(AvviaAttesa in p.quadro.dopo(viaAuto).comandi)
    }

    @Test fun `ogni evento in ogni stato lascia un quadro coerente`() {
        val eventi = listOf(
            Evento.Automatico(true), Evento.Automatico(false), vista, Evento.Visibile(false),
            Evento.PermessoFotocamera(true), Evento.PermessoFotocamera(false), auto, viaAuto,
            cavo, senzaCavo, Evento.Alimentazione(false, 5), Evento.Calore(0), Evento.Calore(2),
            Evento.Calore(3), Evento.Calore(5), Evento.AvvioAMano, Evento.ArrestoAMano,
            Evento.FotocameraPersa, Evento.FotocameraTornata, Evento.SpazioFinito,
            Evento.AttesaScaduta, Evento.AvvioFallito, Evento.ViaggioChiuso,
        )
        // Tutti gli stati raggiungibili, partendo da fermo.
        val visti = mutableSetOf(pronto)
        val coda = ArrayDeque(visti)
        while (coda.isNotEmpty()) {
            val q = coda.removeFirst()
            for (e in eventi) {
                val p = StatoViaggio.passo(q, e)
                val dopo = p.quadro
                if (dopo.stato == Stato.CHIUSURA && q.stato != Stato.CHIUSURA) {
                    assertEquals("$q $e", 1, p.comandi.filterIsInstance<Chiudi>().size)
                }
                if (dopo.stato == Stato.REGISTRA && !q.inViaggio) assertTrue("$q $e", Avvia in p.comandi)
                if (Avvia in p.comandi) assertTrue("$q $e", dopo.fotocameraConcessa && dopo.calore < 4)
                if (dopo.origine == Origine.AUTOMATICA) assertTrue("$q $e", dopo.autoDelViaggio != null)
                if (dopo.stato == Stato.FERMO) assertEquals("$q $e", null, dopo.origine)
                if (q.stato == Stato.CHIUSURA && e != Evento.ViaggioChiuso) assertEquals(Stato.CHIUSURA, dopo.stato)
                if (visti.add(dopo)) coda += dopo
            }
        }
        assertEquals(Stato.entries.toSet(), visti.map { it.stato }.toSet())
    }
}
