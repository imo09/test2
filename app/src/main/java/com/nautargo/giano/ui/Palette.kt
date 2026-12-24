package com.nautargo.giano.ui

/** I colori per ruolo. Fuori da questo file non si scrivono colori. */
class Ruoli(
    val fondo: Long,
    val carta: Long,
    val testo: Long,
    val testo2: Long,
    /** Testi e segni che si toccano. */
    val accento: Long,
    val pulsante: Long,
    val suPulsante: Long,
    /** Il contorno che rende visibile il pulsante pieno sul fondo. */
    val contornoPulsante: Long,
    val bordo: Long,
    val bene: Long,
    val problema: Long,
)

object Palette {
    const val NERO = 0xFF000000

    val scuro = Ruoli(
        fondo = 0xFF0E1D2A, carta = 0xFF162938, testo = 0xFFE9EDEC, testo2 = 0xFFB3C2CB,
        accento = 0xFFE8A867, pulsante = 0xFFE8A867, suPulsante = 0xFF0E1D2A, contornoPulsante = 0xFFE8A867,
        bordo = 0xFF71879A, bene = 0xFF2F9184, problema = 0xFFB4544A,
    )
    val chiaro = Ruoli(
        fondo = 0xFFE9EDEC, carta = 0xFFF5F8F7, testo = 0xFF0E1D2A, testo2 = 0xFF41576A,
        accento = 0xFF80541A, pulsante = 0xFFE8A867, suPulsante = 0xFF0E1D2A, contornoPulsante = 0xFF80541A,
        bordo = 0xFF71879A, bene = 0xFF2F9184, problema = 0xFFB4544A,
    )

    class Coppia(val nome: String, val sopra: Long, val sotto: Long, val soglia: Double)

    /** Le coppie davvero usate a schermo, misurate dalla prova dei contrasti. */
    fun coppie(): List<Coppia> = listOf("scuro" to scuro, "chiaro" to chiaro).flatMap { (tema, r) ->
        listOf("fondo" to r.fondo, "carta" to r.carta).flatMap { (dove, sotto) ->
            listOf(
                Coppia("$tema, testo su $dove", r.testo, sotto, 4.5),
                Coppia("$tema, testo2 su $dove", r.testo2, sotto, 4.5),
                Coppia("$tema, accento su $dove", r.accento, sotto, 4.5),
                Coppia("$tema, contorno pulsante su $dove", r.contornoPulsante, sotto, 3.0),
                Coppia("$tema, bordo su $dove", r.bordo, sotto, 3.0),
                Coppia("$tema, bene su $dove", r.bene, sotto, 3.0),
                Coppia("$tema, problema su $dove", r.problema, sotto, 3.0),
            )
        } + Coppia("$tema, testo del pulsante", r.suPulsante, r.pulsante, 4.5)
    } + listOf(
        Coppia("calmo, testo2 su nero", scuro.testo2, NERO, 4.5),
        Coppia("calmo, testo su nero", scuro.testo, NERO, 4.5),
        Coppia("calmo, accento su nero", scuro.accento, NERO, 4.5),
        Coppia("calmo, bene su nero", scuro.bene, NERO, 3.0),
    )
}
