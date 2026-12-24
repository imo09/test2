package com.nautargo.giano.ui

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private val angoli = RoundedCornerShape(14.dp)

/** Icone a tratto, tutte sulla stessa griglia da 24. */
object Icone {
    val ingranaggio = tratto(ruota(), "M12,8.7a3.3,3.3 0 1 0 0.01,0Z")
    val indietro = tratto("M15,5L8,12L15,19")
    val giu = tratto("M6,9.5L12,15.5L18,9.5")
    val microfono = tratto("M12,3a3,3 0 0 1 3,3v5a3,3 0 0 1 -6,0v-5a3,3 0 0 1 3,-3Z", "M6,11a6,6 0 0 0 12,0", "M12,17v4")
    val microfonoSpento = tratto("M12,3a3,3 0 0 1 3,3v5a3,3 0 0 1 -6,0v-5a3,3 0 0 1 3,-3Z", "M6,11a6,6 0 0 0 12,0", "M12,17v4", "M4,4L20,20")

    private fun tratto(vararg percorsi: String): ImageVector =
        ImageVector.Builder(defaultWidth = 24.dp, defaultHeight = 24.dp, viewportWidth = 24f, viewportHeight = 24f).apply {
            percorsi.forEach {
                addPath(
                    PathParser().parsePathString(it).toNodes(), stroke = SolidColor(coloriScuri.testo),
                    strokeLineWidth = 1.8f, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round,
                )
            }
        }.build()

    /** Il contorno di un ingranaggio a otto denti. */
    private fun ruota(): String {
        val denti = 8
        val passo = 2 * PI / denti
        val punti = (0 until denti).flatMap { i ->
            val a = i * passo - PI / 2
            listOf(-0.30 to 7.2, -0.19 to 9.8, 0.19 to 9.8, 0.30 to 7.2).map { (d, r) ->
                "%.2f,%.2f".format(java.util.Locale.ROOT, 12 + r * cos(a + d), 12 + r * sin(a + d))
            }
        }
        return "M" + punti.joinToString("L") + "Z"
    }
}

@Composable
fun Icona(icona: ImageVector, descrizione: String?, modifier: Modifier = Modifier, misura: Dp = 26.dp) =
    Image(icona, descrizione, modifier.size(misura), colorFilter = ColorFilter.tint(LocalColori.current.testo))

@Composable
fun PulsanteIcona(icona: ImageVector, descrizione: String, modifier: Modifier = Modifier, lato: Dp = 56.dp, premuto: () -> Unit) =
    Box(
        modifier.size(lato).clip(CircleShape).clickable(role = Role.Button, onClick = premuto),
        contentAlignment = Alignment.Center,
    ) { Icona(icona, descrizione) }

/** Il pulsante principale: pieno, Ottone. */
@Composable
fun Pulsante(testo: String, modifier: Modifier = Modifier, alto: Dp = 56.dp, premuto: () -> Unit) {
    val c = LocalColori.current
    Box(
        modifier.heightIn(min = alto).clip(angoli).background(c.pulsante).border(1.5.dp, c.contornoPulsante, angoli)
            .clickable(role = Role.Button, onClick = premuto).padding(horizontal = 20.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center,
    ) { Testo(testo, misura = if (alto > 80.dp) 24.sp else 18.sp, peso = FontWeight.SemiBold, colore = c.suPulsante, centrato = true) }
}

@Composable
fun PulsanteContorno(testo: String, modifier: Modifier = Modifier, alto: Dp = 56.dp, premuto: () -> Unit) {
    val c = LocalColori.current
    Box(
        modifier.heightIn(min = alto).clip(angoli).background(c.carta).border(1.5.dp, c.bordo, angoli)
            .clickable(role = Role.Button, onClick = premuto).padding(horizontal = 16.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center,
    ) { Testo(testo, misura = 17.sp, peso = FontWeight.Medium, colore = c.accento, centrato = true) }
}

@Composable
fun PulsanteTesto(testo: String, modifier: Modifier = Modifier, premuto: () -> Unit) =
    Box(
        modifier.heightIn(min = 48.dp).clip(angoli).clickable(role = Role.Button, onClick = premuto).padding(horizontal = 12.dp),
        contentAlignment = Alignment.Center,
    ) { Testo(testo, peso = FontWeight.SemiBold, colore = LocalColori.current.accento, centrato = true) }

/** Un puntino colorato: il segno accanto alle parole, mai da solo. */
@Composable
fun Segno(colore: Color, misura: Dp = 12.dp, modifier: Modifier = Modifier) =
    Canvas(modifier.size(misura)) { drawCircle(colore) }

@Composable
fun Carta(modifier: Modifier = Modifier, contenuto: @Composable ColumnScope.() -> Unit) =
    Column(
        modifier.fillMaxWidth().clip(angoli).background(LocalColori.current.carta).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp), content = contenuto,
    )

/** Un messaggio da leggere, con il suo rimedio. */
@Composable
fun Messaggio(testo: String, modifier: Modifier = Modifier, azione: String = "Ho capito", premuto: () -> Unit) {
    val c = LocalColori.current
    Row(
        modifier.fillMaxWidth().clip(angoli).background(c.carta).border(1.5.dp, c.bordo, angoli)
            .padding(start = 16.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Segno(c.problema)
        Testo(testo, Modifier.weight(1f))
        PulsanteTesto(azione, premuto = premuto)
    }
}

@Composable
fun BarraTitolo(titolo: String, indietro: () -> Unit, destra: @Composable RowScope.() -> Unit = {}) =
    Row(Modifier.fillMaxWidth().height(56.dp), verticalAlignment = Alignment.CenterVertically) {
        PulsanteIcona(Icone.indietro, "Indietro", premuto = indietro)
        Testo(titolo, Modifier.weight(1f).semantics { heading() }, misura = 21.sp, peso = FontWeight.SemiBold, righe = 1)
        destra()
    }

/** Apre la Guida su un capitolo: lo fornisce la radice dell'app. */
val LocalGuida = staticCompositionLocalOf<(Capitolo) -> Unit> { {} }

@Composable
fun Info(voce: Voce) {
    if (!LocalSpiegazioni.current) return
    val c = LocalColori.current
    var aperta by rememberSaveable { mutableStateOf(false) }
    Box(
        Modifier.size(48.dp).clip(CircleShape).clickable(role = Role.Button) { aperta = true }
            .semantics { contentDescription = "Spiegazione: ${voce.titolo}" },
        contentAlignment = Alignment.Center,
    ) {
        Box(Modifier.size(22.dp).border(1.5.dp, c.accento, CircleShape), contentAlignment = Alignment.Center) {
            Testo("i", misura = 13.sp, peso = FontWeight.Bold, colore = c.accento)
        }
    }
    if (aperta) {
        val guida = LocalGuida.current
        Finestra(voce.titolo, voce.breve, "Approfondisci", { aperta = false; guida(voce.capitolo) }, "Chiudi") { aperta = false }
    }
}

@Composable
fun Finestra(titolo: String, testo: String, si: String, conferma: () -> Unit, no: String, chiudi: () -> Unit) =
    Dialog(onDismissRequest = chiudi) {
        Carta(Modifier.widthIn(max = 420.dp)) {
            Testo(titolo, misura = 19.sp, peso = FontWeight.SemiBold)
            Testo(testo)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                PulsanteTesto(no, premuto = chiudi)
                PulsanteTesto(si, premuto = conferma)
            }
        }
    }

@Composable
fun Etichetta(testo: String, voce: Voce?, modifier: Modifier = Modifier) =
    Row(modifier.heightIn(min = 48.dp), verticalAlignment = Alignment.CenterVertically) {
        Testo(testo, Modifier.weight(1f, fill = false), peso = FontWeight.Medium)
        voce?.let { Info(it) }
    }

@Composable
fun Interruttore(testo: String, acceso: Boolean, voce: Voce? = null, cambia: (Boolean) -> Unit) {
    val c = LocalColori.current
    Row(verticalAlignment = Alignment.CenterVertically) {
        Etichetta(testo, voce, Modifier.weight(1f))
        Box(
            Modifier.size(64.dp, 48.dp).clip(angoli).toggleable(acceso, role = Role.Switch, onValueChange = cambia)
                .semantics { contentDescription = testo; stateDescription = if (acceso) "Acceso" else "Spento" },
            contentAlignment = Alignment.Center,
        ) {
            val x by animateDpAsState(if (acceso) 11.dp else (-11).dp, label = "interruttore")
            Box(
                Modifier.size(52.dp, 30.dp).clip(CircleShape).background(if (acceso) c.pulsante else c.carta)
                    .border(1.5.dp, if (acceso) c.contornoPulsante else c.bordo, CircleShape),
                contentAlignment = Alignment.Center,
            ) { Segno(if (acceso) c.suPulsante else c.bordo, 20.dp, Modifier.offset(x = x)) }
        }
    }
}

/** Una scelta fra poche voci, su una riga. */
@Composable
fun <T> Scelta(voci: List<T>, scelta: T, nome: (T) -> String, modifier: Modifier = Modifier, scegli: (T) -> Unit) {
    val c = LocalColori.current
    Row(
        modifier.fillMaxWidth().height(IntrinsicSize.Min).clip(angoli).border(1.5.dp, c.bordo, angoli).selectableGroup(),
    ) {
        voci.forEach { v ->
            val si = v == scelta
            Box(
                Modifier.weight(1f).fillMaxHeight().heightIn(min = 48.dp).background(if (si) c.pulsante else c.carta)
                    .selectable(si, role = Role.RadioButton) { scegli(v) }.padding(horizontal = 4.dp, vertical = 6.dp),
                contentAlignment = Alignment.Center,
            ) {
                Testo(
                    nome(v), misura = 15.sp, peso = if (si) FontWeight.Bold else FontWeight.Normal,
                    colore = if (si) c.suPulsante else c.testo, centrato = true,
                )
            }
        }
    }
}

@Composable
fun Sezione(titolo: String, riassunto: String = "", apertaPrima: Boolean = false, contenuto: @Composable ColumnScope.() -> Unit) {
    var aperta by rememberSaveable(titolo) { mutableStateOf(apertaPrima) }
    val c = LocalColori.current
    Column(Modifier.fillMaxWidth().clip(angoli).background(c.carta)) {
        Row(
            Modifier.fillMaxWidth().clickable(role = Role.Button) { aperta = !aperta }
                .semantics { stateDescription = if (aperta) "Aperta" else "Chiusa" }
                .heightIn(min = 56.dp).padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Testo(titolo, Modifier.weight(1f), misura = 18.sp, peso = FontWeight.SemiBold)
            if (!aperta && riassunto.isNotEmpty()) {
                Testo(riassunto, Modifier.widthIn(max = 150.dp), misura = 14.sp, colore = c.testo2, righe = 1)
            }
            Icona(Icone.giu, null, Modifier.rotate(if (aperta) 180f else 0f), 22.dp)
        }
        if (aperta) {
            Column(
                Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp), content = contenuto,
            )
        }
    }
}

/** Lontano da fotocamera, barre e bordi del telefono. */
fun Modifier.sicuro(): Modifier = safeDrawingPadding()

/** Una colonna leggibile anche su schermo largo. */
fun Modifier.colonna(): Modifier =
    fillMaxWidth().wrapContentWidth(Alignment.CenterHorizontally).widthIn(max = 640.dp).padding(horizontal = 16.dp)
