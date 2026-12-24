package com.nautargo.giano.motore

/** Tutti i tempi, le soglie e le misure dell'app stanno qui, in un solo file. */
object Parametri {
    // Viaggio
    const val ATTESA_DISTACCO_MS = 10_000L
    const val ATTESA_CAVO_MS = 600_000L
    const val ANTEPRIMA_VIAGGIO_MS = 30_000L
    const val CONTROLLO_INQUADRATURA_MS = 20_000L
    const val PRESSIONE_FERMA_MS = 1_000L
    const val BATTERIA_MINIMA = 15

    // Segmenti
    val DURATE_SEGMENTO_MIN = listOf(1, 3, 5)
    const val DURATA_SEGMENTO_MIN = 1
    const val FOTOGRAMMI_AL_SECONDO = 30
    const val AUDIO_BPS = 128_000

    // Sorveglianza della fotocamera
    /** Quanto si aspetta la prima immagine di un file, e poi ogni immagine dopo l'altra. */
    const val SILENZIO_PRIMA_IMMAGINE_MS = 12_000L
    const val SILENZIO_MS = 6_000L
    const val APPENA_NATO_MS = 3_000L
    const val TOLLERANZA_ERRORE_CAMERA_MS = 1_500L
    const val CHIUSURA_FILE_MS = 5_000L
    const val RIPRESA_MIN_MS = 1_000L
    const val RIPRESA_MAX_MS = 30_000L
    const val PAUSA_DA_DIRE_MS = 5_000L

    // Momenti
    const val CODA_MOMENTO_MS = 15_000L
    const val AVVISO_MOMENTO_MS = 3_000L
    const val SEGMENTI_CONTIGUI_MS = 5_000L

    // Urti
    const val LETTURE_URTO = 2
    const val PAUSA_URTI_MS = 30_000L
    /** Durante la pausa conta solo un colpo molto più forte di quello di prima. */
    const val URTO_PIU_FORTE = 1.5f

    // Archivio
    const val GB = 1_000_000_000L
    const val RISERVA = 3 * GB
    const val PROMEMORIA_SALVATI = 10 * GB
    val SPAZI_GB = listOf(8, 16, 32, 64)
    const val SPAZIO_GB = 16
    const val ANNULLA_MS = 6_000L
    /** Il riquadro dell'abitacolo a schermo, in parte della larghezza. */
    const val LATO_RIQUADRO = 0.35f
    /** Gli encoder superano la portata chiesta: finché non si misura, si conta così. */
    const val MARGINE_PESO = 1.5
    const val MISURA_PESO_MINIMA_MS = 30_000L

    // Calore: stati termici di Android
    const val CALORE_MODERATO = 2
    const val CALORE_SEVERO = 3
    const val CALORE_CRITICO = 4

    // Aspetto
    const val SPLASH_MS = 1_600L

    // Prove
    const val PROVA_SEGMENTI = 3
    const val PROVA_SEGMENTO_MS = 20_000L
    const val PROVA_BREVE_MS = 10_000L
    const val PROVA_ATTESA_MS = 30_000L

    const val PAGINA_VERSIONI = "https://github.com/imo09/giano/releases"
    const val VERSIONE_FABBRICA = "0.5"
}

enum class Qualita(val nome: String, val lineeVideo: Int, val bps: Int) {
    LEGGERA("Leggera", 720, 4_000_000),
    NORMALE("Normale", 1080, 8_000_000),
    ALTA("Alta", 2160, 24_000_000);

    /** Con due fotocamere aperte il telefono non garantisce il 4K. */
    fun strada(conAbitacolo: Boolean) = if (conAbitacolo && this == ALTA) NORMALE else this
}

/** Soglie in m/s2, senza la gravità. Valori di partenza, da tarare con la Diagnostica. */
enum class Sensibilita(val nome: String, val soglia: Float?) {
    SPENTA("Spenta", null),
    BASSA("Bassa", 35f),
    MEDIA("Media", 25f),
    ALTA("Alta", 15f),
}
