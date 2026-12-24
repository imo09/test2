package com.nautargo.giano.motore

enum class TipoMomento(val nome: String, val suffisso: String) {
    MANUALE("Manuale", "manuale"),
    URTO("Urto", "urto"),
}

/** Decide quando chiudere il segmento in corso e se quello prima fa parte del Momento. */
class RegolaMomento(private val durataSegmentoMs: Long) {
    private var comando: Long? = null

    val inCorso get() = comando != null

    /**
     * Vero se nasce un Momento nuovo. Un comando mentre l'altro è in corso non lo sdoppia:
     * lo allunga, così ciò che è appena successo resta dentro.
     */
    fun comanda(istanteMs: Long): Boolean {
        val nuovo = !inCorso
        comando = istanteMs
        return nuovo
    }

    /** L'istante in cui il segmento in corso va chiuso. */
    fun fineSegmento(inizioMs: Long): Long =
        comando?.plus(Parametri.CODA_MOMENTO_MS) ?: (inizioMs + durataSegmentoMs)

    fun segmentoChiuso() {
        comando = null
    }

    companion object {
        /** Il segmento prima entra nel Momento solo se è davvero attaccato a quello in corso. */
        fun contiguo(finePrima: Long, inizioInCorso: Long) =
            inizioInCorso - finePrima <= Parametri.SEGMENTI_CONTIGUI_MS
    }
}
