package com.nautargo.giano.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nautargo.giano.BuildConfig
import com.nautargo.giano.R
import com.nautargo.giano.motore.Parametri
import kotlinx.coroutines.delay

/** Sempre scura, come il marchio. L'app sotto è già viva: questa non trattiene nulla. */
@Composable
fun SchermataSplash(aTocco: Boolean, entra: () -> Unit) = ConColori(scuri = true) {
    val c = LocalColori.current
    if (!aTocco) LaunchedEffect(Unit) { delay(Parametri.SPLASH_MS); entra() }
    Box(
        Modifier.fillMaxSize().background(c.fondo)
            .clickable(remember { MutableInteractionSource() }, null, onClickLabel = "Entra", onClick = entra).sicuro(),
    ) {
        Column(
            Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Image(painterResource(R.drawable.marchio), null, Modifier.size(104.dp))
            Testo("giano", misura = 40.sp, peso = FontWeight.SemiBold, famiglia = Poppins)
            if (aTocco) Testo("Tocca per continuare", colore = c.testo2)
        }
        Column(Modifier.align(Alignment.BottomCenter).padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Testo(BuildConfig.VERSION_NAME, misura = 14.sp, famiglia = Mono, colore = c.testo2)
            Testo("nautargo", misura = 14.sp, colore = c.testo2)
        }
    }
}
