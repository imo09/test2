package com.nautargo.giano.motore

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate
import java.time.LocalDateTime

class MotoreTest {
    private val gb = Parametri.GB
    private fun file(n: Int, peso: Long = gb) = FileNastro("f$n", peso, n.toLong())

    @Test fun `nastro sotto il limite non cancella`() {
        val e = Nastro.ruota(listOf(file(1), file(2)), 3 * gb, 10 * gb)
        assertEquals(EsitoNastro(emptyList(), true), e)
    }

    @Test fun `nastro pieno cancella i più vecchi`() {
        val e = Nastro.ruota(listOf(file(3), file(1), file(4), file(2)), 2 * gb, 10 * gb)
        assertEquals(listOf("f1", "f2"), e.daCancellare.map { it.nome })
        assertTrue(e.basta)
    }

    @Test fun `riserva intaccata cancella anche sotto il limite`() {
        val e = Nastro.ruota(listOf(file(1), file(2), file(3)), 16 * gb, 1 * gb)
        assertEquals(listOf("f1", "f2"), e.daCancellare.map { it.nome })
        assertTrue(e.basta)
    }

    @Test fun `cartella vuota e telefono pieno non basta`() {
        assertFalse(Nastro.ruota(emptyList(), 16 * gb, 2 * gb).basta)
        val inutile = Nastro.ruota(listOf(file(1), file(2)), 16 * gb, gb / 2)
        assertEquals("se non serve non cancella", EsitoNastro(emptyList(), false), inutile)
        assertTrue(Nastro.ruota(emptyList(), 16 * gb, 4 * gb).basta)
    }

    @Test fun `una buca non è un urto, un colpo sì`() {
        val r = RilevatoreUrti(Sensibilita.MEDIA.soglia)
        assertFalse(r.leggi(0, 20f))
        assertFalse(r.leggi(20, 30f))
        assertFalse("una sola lettura non basta", r.leggi(40, 5f))
        assertFalse(r.leggi(60, 40f))
        assertTrue(r.leggi(80, 41f))
        assertEquals(41f, r.picco)
    }

    @Test fun `due colpi ravvicinati valgono uno`() {
        val r = RilevatoreUrti(25f)
        r.leggi(0, 40f)
        assertTrue(r.leggi(20, 40f))
        assertFalse(r.leggi(1_000, 40f) || r.leggi(1_020, 40f))
        r.leggi(2_000, 90f)
        assertTrue("un colpo molto più forte rompe la pausa", r.leggi(2_020, 90f))
        assertFalse(r.leggi(30_000, 40f) || r.leggi(30_020, 40f))
        r.leggi(32_020, 40f)
        assertTrue(r.leggi(32_040, 40f))
    }

    @Test fun `sensibilità spenta tace ma misura`() {
        val r = RilevatoreUrti(Sensibilita.SPENTA.soglia)
        assertFalse(r.leggi(0, 90f) || r.leggi(20, 90f))
        assertEquals(90f, r.picco)
    }

    @Test fun `un Momento allunga il segmento e non si sdoppia`() {
        val r = RegolaMomento(60_000)
        assertEquals(60_000, r.fineSegmento(0))
        assertTrue(r.comanda(55_000))
        assertEquals(70_000, r.fineSegmento(0))
        assertFalse(r.comanda(69_000))
        assertEquals("il secondo comando allunga il primo", 84_000, r.fineSegmento(0))
        r.segmentoChiuso()
        assertEquals(130_000, r.fineSegmento(70_000))
        assertTrue(r.comanda(71_000))
        assertEquals("un comando a inizio segmento lo accorcia", 86_000, r.fineSegmento(70_000))
    }

    @Test fun `il segmento prima conta solo se è attaccato`() {
        assertTrue(RegolaMomento.contiguo(60_000, 60_400))
        assertFalse(RegolaMomento.contiguo(60_000, 90_000))
    }

    @Test fun `nomi dei file, andata e ritorno`() {
        val t = LocalDateTime.of(2026, 12, 24, 18, 5, 9)
        assertEquals("20261224_180509.mp4", NomiClip.recente(t) { false })
        val due = NomiClip.recente(t) { it == "20261224_180509.mp4" }
        assertEquals("20261224_180509_2.mp4", due)
        val salvato = NomiClip.salvato(due, TipoMomento.URTO)
        assertEquals("giano_20261224_180509_2_urto.mp4", salvato)
        assertEquals(NomeClip(t, TipoMomento.URTO, false, "20261224_180509_2"), NomiClip.leggi(salvato))
        assertEquals(NomeClip(t, null, false, "20261224_180509_2"), NomiClip.leggi(due))
        assertEquals(TipoMomento.MANUALE, NomiClip.leggi("giano_20261224_180509_manuale (1).mp4")?.tipo)
        assertNull(NomiClip.leggi("20261224_180509.mp4.corso"))
        assertNull(NomiClip.leggi("20261399_180509.mp4"))
        assertNull(NomiClip.leggi("vacanze.mp4"))
    }

    @Test fun formati() {
        assertEquals("0:07", Formati.durata(7_900))
        assertEquals("12:30", Formati.durata(750_000))
        assertEquals("1:02:03", Formati.durata(3_723_000))
        assertEquals("60,00 MB", Formati.peso(60_000_000))
        assertEquals("1,50 GB", Formati.peso(1_500_000_000))
        val oggi = LocalDate.of(2026, 12, 24)
        assertEquals("Oggi", Formati.giorno(oggi, oggi))
        assertEquals("Ieri", Formati.giorno(oggi.minusDays(1), oggi))
        assertEquals("Domenica 20 dicembre 2026", Formati.giorno(oggi.minusDays(4), oggi))
    }

    @Test fun `le ore seguono il peso vero dei video`() {
        fun ore(q: Qualita, dentro: Boolean, pesi: Map<String, Int> = emptyMap()) = Formati.decimale(Stime.ore(16 * gb, q, dentro, pesi))
        assertEquals("2,96", ore(Qualita.NORMALE, false))
        assertEquals("1,98", ore(Qualita.NORMALE, true))
        assertEquals("in coppia la strada non va oltre Normale", "1,98", ore(Qualita.ALTA, true))
        val pesi = mapOf("NORMALE" to 1_466_667)
        assertEquals("3,03", ore(Qualita.NORMALE, false, pesi))
        assertTrue(Stime.misurata(Qualita.NORMALE, false, pesi))
        assertFalse(Stime.misurata(Qualita.NORMALE, true, pesi))
        val c = ContoViaggio(0)
        c.pesa("NORMALE", 44_000_000, 30_000); c.pesa("ABITACOLO", 9, 5)
        assertEquals("i flussi troppo brevi non contano", pesi.keys, c.pesi().keys)
        assertEquals(1_466_666, c.pesi()["NORMALE"])
    }

    @Test fun `strada e abitacolo si ritrovano`() {
        val strada = "20261224_180509_2.mp4"
        val dentro = NomiClip.abitacolo(strada)
        assertEquals("20261224_180509_2_abitacolo.mp4", dentro)
        assertEquals("20261224_180509_abitacolo.mp4.corso", NomiClip.abitacolo("20261224_180509.mp4.corso"))
        assertEquals("giano_20261224_180509_2_abitacolo_urto.mp4", NomiClip.salvato(dentro, TipoMomento.URTO))
        val solo = "20261224_190000_abitacolo.mp4"
        val coppie = NomiClip.abbina(listOf(dentro, "20261224_180509.mp4", strada, solo)) { NomiClip.leggi(it)!! }
        assertEquals(setOf(strada to dentro, "20261224_180509.mp4" to null, solo to null), coppie.toSet())
    }

    @Test fun orientamento() {
        assertEquals(0, Orientamento.da(0f, 9.8f, 3))
        assertEquals(1, Orientamento.da(9.8f, 0.5f, 0))
        assertEquals(3, Orientamento.da(-9.8f, 0.5f, 0))
        assertEquals("piatto resta com'era", 1, Orientamento.da(0.3f, 0.4f, 1))
        assertEquals("in diagonale resta com'era", 1, Orientamento.da(6.5f, 7f, 1))
    }

    @Test fun `conto del viaggio`() {
        val c = ContoViaggio(0)
        c.partito(100); c.chiuso(true, 60_000); c.partito(60_300)
        c.interrotto(70_000); c.chiuso(true, null); c.partito(90_000); c.chiuso(false, 95_000)
        val t = c.testo(120_000, 12.5f, "a mano")
        assertTrue(t, "Durata: 2:00" in t && "Segmenti salvati: 2" in t && "Segmenti persi: 1" in t)
        assertTrue(t, "Stacco medio stimato: 0,30 s" in t && "Interruzioni: 1, senza video per 0:20" in t && "12,50" in t)
    }
}
