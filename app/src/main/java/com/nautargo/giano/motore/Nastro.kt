package com.nautargo.giano.motore

data class FileNastro(val nome: String, val peso: Long, val istante: Long)

data class EsitoNastro(val daCancellare: List<FileNastro>, val basta: Boolean)

/** Decide quali Recenti cancellare, dal più vecchio, per stare nello spazio e salvare la riserva. */
object Nastro {
    fun ruota(file: List<FileNastro>, spazio: Long, liberi: Long, riserva: Long = Parametri.RISERVA): EsitoNastro {
        var occupati = file.sumOf { it.peso }
        // Se la riserva non si raggiunge comunque, cancellare i Recenti sarebbe una perdita inutile.
        val raggiungibile = liberi + occupati >= riserva
        var disponibili = liberi
        val via = mutableListOf<FileNastro>()
        for (f in file.sortedWith(compareBy({ it.istante }, { it.nome }))) {
            if (occupati <= spazio && (disponibili >= riserva || !raggiungibile)) break
            via += f
            occupati -= f.peso
            disponibili += f.peso
        }
        return EsitoNastro(via, raggiungibile)
    }
}
