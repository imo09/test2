package com.nautargo.giano.motore

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/** Come è girato il telefono, letto dalla gravità: 0, 1, 2, 3 quarti di giro, come in Surface. */
object Orientamento {
    private const val MINIMO = 4f
    private const val MARGINE = 1.4f

    /** Con il telefono piatto o in diagonale resta l'orientamento di prima. */
    fun da(x: Float, y: Float, prima: Int): Int {
        val forte = max(abs(x), abs(y))
        val debole = min(abs(x), abs(y))
        if (forte < MINIMO || forte < debole * MARGINE) return prima
        return if (abs(y) > abs(x)) (if (y > 0) 0 else 2) else (if (x > 0) 1 else 3)
    }
}
