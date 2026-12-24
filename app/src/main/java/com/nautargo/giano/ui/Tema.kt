package com.nautargo.giano.ui

import android.provider.Settings
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import com.nautargo.giano.R
import com.nautargo.giano.archivio.Tema

@Immutable
class Colori(r: Ruoli) {
    val fondo = Color(r.fondo)
    val carta = Color(r.carta)
    val testo = Color(r.testo)
    val testo2 = Color(r.testo2)
    val accento = Color(r.accento)
    val pulsante = Color(r.pulsante)
    val suPulsante = Color(r.suPulsante)
    val contornoPulsante = Color(r.contornoPulsante)
    val bordo = Color(r.bordo)
    val bene = Color(r.bene)
    val problema = Color(r.problema)
}

val coloriScuri = Colori(Palette.scuro)
val coloriChiari = Colori(Palette.chiaro)
val nero = Color(Palette.NERO)

val LocalColori = staticCompositionLocalOf { coloriScuri }
val LocalSpiegazioni = staticCompositionLocalOf { true }

val Grotesk = FontFamily(
    Font(R.font.space_grotesk_400, FontWeight.Normal),
    Font(R.font.space_grotesk_500, FontWeight.Medium),
    Font(R.font.space_grotesk_600, FontWeight.SemiBold),
    Font(R.font.space_grotesk_700, FontWeight.Bold),
)
val Mono = FontFamily(Font(R.font.space_mono_400, FontWeight.Normal), Font(R.font.space_mono_700, FontWeight.Bold))
val Poppins = FontFamily(Font(R.font.poppins_600, FontWeight.SemiBold))

@Composable
fun scuro(tema: Tema) = when (tema) {
    Tema.AUTOMATICO -> isSystemInDarkTheme()
    Tema.CHIARO -> false
    Tema.SCURO -> true
}

@Composable
fun ConColori(scuri: Boolean, contenuto: @Composable () -> Unit) =
    CompositionLocalProvider(LocalColori provides if (scuri) coloriScuri else coloriChiari, content = contenuto)

/** Vero se nelle impostazioni del telefono le animazioni sono spente. */
@Composable
fun riduciMovimento(): Boolean {
    val c = LocalContext.current
    return remember { Settings.Global.getFloat(c.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f }
}

@Composable
fun Testo(
    testo: String,
    modifier: Modifier = Modifier,
    misura: TextUnit = 16.sp,
    peso: FontWeight = FontWeight.Normal,
    colore: Color = LocalColori.current.testo,
    famiglia: FontFamily = Grotesk,
    centrato: Boolean = false,
    righe: Int = Int.MAX_VALUE,
) = BasicText(
    text = conFirma(testo),
    modifier = modifier,
    maxLines = righe,
    overflow = TextOverflow.Ellipsis,
    style = TextStyle(
        color = colore, fontSize = misura, fontWeight = peso, fontFamily = famiglia,
        lineHeight = misura * 1.35f, textAlign = if (centrato) TextAlign.Center else TextAlign.Start,
    ),
)

/** Il nome dello studio è sempre in grassetto, ovunque compaia. */
private fun conFirma(testo: String): AnnotatedString = buildAnnotatedString {
    val nome = "nautargo"
    testo.split(nome).forEachIndexed { i, pezzo ->
        if (i > 0) withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(nome) }
        append(pezzo)
    }
}
