package com.nautargo.giano

import com.nautargo.giano.ui.Capitolo
import com.nautargo.giano.ui.Palette
import com.nautargo.giano.ui.Voce
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/** Le Regole di fabbrica che si possono controllare da sole. */
class RegoleTest {
    private val radice = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "settings.gradle.kts").exists() && File(it, "app").exists() }
    private val sorgenti = File(radice, "app/src/main").walk().filter { it.extension in setOf("kt", "xml") }.toList()

    private fun luminanza(c: Long): Double {
        fun canale(s: Int): Double {
            val v = (c shr s and 0xFF) / 255.0
            return if (v <= 0.04045) v / 12.92 else ((v + 0.055) / 1.055).pow(2.4)
        }
        return 0.2126 * canale(16) + 0.7152 * canale(8) + 0.0722 * canale(0)
    }

    private fun contrasto(a: Long, b: Long): Double {
        val (x, y) = luminanza(a) to luminanza(b)
        return (max(x, y) + 0.05) / (min(x, y) + 0.05)
    }

    @Test fun `R6, nessun contrasto sotto soglia`() {
        val sotto = Palette.coppie().map { it to contrasto(it.sopra, it.sotto) }.filter { (c, r) -> r < c.soglia }
        assertTrue(sotto.joinToString("\n") { (c, r) -> "${c.nome}: %.2f, serve ${c.soglia}".format(r) }, sotto.isEmpty())
    }

    @Test fun `i colori stanno solo nella palette e nelle icone`() {
        val fuori = sorgenti.filter { it.extension == "kt" && it.name != "Palette.kt" }
            .filter { Regex("""0x[0-9A-Fa-f]{8}|Color\.(Red|Green|Blue|White|Black|Gray)""").containsMatchIn(it.readText()) }
        assertEquals(emptyList<File>(), fuori)
    }

    @Test fun `testi senza lineetta lunga né punto mediano`() {
        val vietati = Regex("[\u2014\u2013\u00B7]")
        val documenti = listOf("CLAUDE.md", "README.md").map { File(radice, it) } +
            File(radice, "docs").walk().filter { it.extension == "md" }
        val fuori = (sorgenti + documenti).filter { it.exists() }.flatMap { f ->
            f.readLines().mapIndexedNotNull { i, r -> if (vietati.containsMatchIn(r)) "${f.name}:${i + 1}" else null }
        }
        assertEquals(emptyList<String>(), fuori)
    }

    @Test fun `R7, nautargo sempre minuscolo`() {
        val fuori = sorgenti.filter { Regex("Nautargo|NAUTARGO").containsMatchIn(it.readText()) }
        assertEquals(emptyList<File>(), fuori)
    }

    @Test fun `R11, la versione è scritta una volta sola`() {
        val versione = Regex("""versionName = "(.+)"""").find(File(radice, "app/build.gradle.kts").readText())!!.groupValues[1]
        assertEquals(emptyList<File>(), sorgenti.filter { versione in it.readText() })
    }

    @Test fun `R4 e R5, ogni spiegazione è breve e la Guida la approfondisce`() {
        Voce.entries.forEach { v ->
            val frasi = v.breve.split(Regex("""(?<=\.)\s+""")).size
            assertTrue("${v.name}: $frasi frasi", frasi in 1..2)
            assertTrue(v.name, v.capitolo.serve.isNotEmpty() && v.capitolo.come.isNotEmpty())
        }
        val usate = sorgenti.filter { it.extension == "kt" }.joinToString("\n") { it.readText() }
        Voce.entries.forEach { assertTrue("${it.name} non è usata", "Voce.${it.name}" in usate) }
        assertTrue(Capitolo.entries.all { it.titolo.isNotEmpty() })
    }

    @Test fun `il manifest non chiede la rete`() {
        val manifest = File(radice, "app/src/main/AndroidManifest.xml").readText()
        assertTrue(Regex("""android.permission.INTERNET" tools:node="remove"""").containsMatchIn(manifest))
    }

    @Test fun `il motore non conosce Android`() {
        val fuori = sorgenti.filter { it.parentFile.name == "motore" }.filter { Regex("import androidx?\\.").containsMatchIn(it.readText()) }
        assertEquals(emptyList<File>(), fuori)
    }
}
