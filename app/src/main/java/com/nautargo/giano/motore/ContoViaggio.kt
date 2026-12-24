package com.nautargo.giano.motore

/** I numeri di un viaggio, per la Diagnostica. */
class ContoViaggio(private val inizioMs: Long) {
    var segmenti = 0
        private set
    /** Quanto è rimasto senza video per colpa della fotocamera. */
    var pausaMs = 0L
        private set
    private var inPausaDa: Long? = null
    private var persi = 0
    private var interruzioni = 0
    private var calore = 0
    private var fineAttesa: Long? = null
    private val stacchi = mutableListOf<Long>()
    /** Per ogni flusso, byte e millisecondi scritti. */
    private val scritti = mutableMapOf<String, Pair<Long, Long>>()

    /** Il primo fotogramma di un segmento. */
    fun partito(istanteMs: Long) {
        fineAttesa?.let { stacchi += (istanteMs - it).coerceAtLeast(0) }
        fineAttesa = null
        riprende(istanteMs)
    }

    private fun riprende(istanteMs: Long) {
        inPausaDa?.let { pausaMs += istanteMs - it }
        inPausaDa = null
    }

    /** [ultimoFotogrammaMs] è nullo quando dopo il segmento c'è una pausa, che non è uno stacco. */
    fun chiuso(riuscito: Boolean, ultimoFotogrammaMs: Long?) {
        if (riuscito) segmenti++ else persi++
        fineAttesa = ultimoFotogrammaMs
    }

    fun pesa(flusso: String, byte: Long, ms: Long) {
        val (b, m) = scritti[flusso] ?: (0L to 0L)
        scritti[flusso] = b + byte to m + ms
    }

    /** Byte al secondo, solo per i flussi registrati abbastanza a lungo. */
    fun pesi(): Map<String, Int> = scritti.filterValues { it.second >= Parametri.MISURA_PESO_MINIMA_MS }
        .mapValues { (_, v) -> (v.first * 1000 / v.second).toInt() }

    fun interrotto(istanteMs: Long) {
        interruzioni++
        if (inPausaDa == null) inPausaDa = istanteMs
        fineAttesa = null
    }

    fun calore(livello: Int) {
        if (livello > calore) calore = livello
    }

    fun finito(istanteMs: Long) = riprende(istanteMs)

    fun testo(adessoMs: Long, picco: Float, motivo: String): String = buildString {
        appendLine("Durata: ${Formati.durata(adessoMs - inizioMs)}")
        appendLine("Segmenti salvati: $segmenti")
        appendLine("Segmenti persi: $persi")
        appendLine(
            "Stacco medio stimato: " +
                if (stacchi.isEmpty()) "non misurato" else "${Formati.decimale(stacchi.average() / 1000)} s",
        )
        if (stacchi.isNotEmpty()) appendLine("Stacco massimo stimato: ${Formati.decimale(stacchi.max() / 1000.0)} s")
        pesi().forEach { (flusso, peso) -> appendLine("Peso ${flusso.lowercase()}: ${Formati.decimale(peso / 1e6)} MB/s") }
        appendLine("Picco di accelerazione: ${Formati.decimale(picco.toDouble())} m/s2")
        appendLine("Stato termico massimo: ${nomeCalore(calore)}")
        appendLine("Interruzioni: $interruzioni, senza video per ${Formati.durata(pausaMs)}")
        append("Chiusura: $motivo")
    }

    companion object {
        fun nomeCalore(livello: Int) =
            listOf("normale", "leggero", "moderato", "severo", "critico", "emergenza", "spegnimento")
                .getOrElse(livello) { "sconosciuto" }
    }
}
