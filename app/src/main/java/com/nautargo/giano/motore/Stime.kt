package com.nautargo.giano.motore

/** Quanto pesano i video: il peso vero dell'ultimo viaggio, una stima prudente finché manca. */
object Stime {
    const val ABITACOLO = "ABITACOLO"
    val QUALITA_ABITACOLO = Qualita.LEGGERA

    private fun flussi(q: Qualita, abitacolo: Boolean): Map<String, Qualita> =
        mapOf(q.strada(abitacolo).name to q.strada(abitacolo)) +
            if (abitacolo) mapOf(ABITACOLO to QUALITA_ABITACOLO) else emptyMap()

    fun byteAlSecondo(q: Qualita, abitacolo: Boolean, pesi: Map<String, Int>): Double =
        flussi(q, abitacolo).entries.sumOf { (nome, f) -> pesi[nome]?.toDouble() ?: (f.bps / 8 * Parametri.MARGINE_PESO) }

    fun ore(spazio: Long, q: Qualita, abitacolo: Boolean, pesi: Map<String, Int>): Double =
        spazio / byteAlSecondo(q, abitacolo, pesi) / 3600

    fun misurata(q: Qualita, abitacolo: Boolean, pesi: Map<String, Int>): Boolean =
        pesi.keys.containsAll(flussi(q, abitacolo).keys)
}
