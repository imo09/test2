package com.nautargo.giano.motore

/** Un urto è un'accelerazione oltre soglia per più letture di fila; poi una pausa, che solo un colpo più forte rompe. */
class RilevatoreUrti(private val soglia: Float?) {
    private var diFila = 0
    private var muto = Long.MIN_VALUE
    private var colpo = 0f

    var picco = 0f
        private set

    fun leggi(istanteMs: Long, modulo: Float): Boolean {
        if (modulo > picco) picco = modulo
        if (soglia == null) return false
        val serve = if (istanteMs < muto) maxOf(soglia, colpo * Parametri.URTO_PIU_FORTE) else soglia
        diFila = if (modulo > serve) diFila + 1 else 0
        if (diFila < Parametri.LETTURE_URTO) return false
        diFila = 0
        colpo = modulo
        muto = istanteMs + Parametri.PAUSA_URTI_MS
        return true
    }
}
