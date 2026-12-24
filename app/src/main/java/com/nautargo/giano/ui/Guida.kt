package com.nautargo.giano.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun SchermataGuida(primo: Capitolo?, indietro: () -> Unit) {
    val stato = rememberLazyListState(primo?.ordinal ?: 0)
    Column(Modifier.fillMaxSize().background(LocalColori.current.fondo).sicuro().colonna()) {
        BarraTitolo("Guida", indietro)
        LazyColumn(state = stato, contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(Capitolo.entries, key = { it.name }) { k ->
                Sezione(k.titolo, apertaPrima = k == primo) {
                    listOf(
                        "A cosa serve" to k.serve, "Come funziona" to k.come, "Opzioni" to k.opzioni,
                        "Esempio" to k.esempio, "Attenzione" to k.attenzione,
                    ).filter { it.second.isNotEmpty() }.forEach { (titolo, testo) ->
                        Testo(titolo, misura = 14.sp, peso = FontWeight.SemiBold, colore = LocalColori.current.accento)
                        Testo(testo)
                    }
                }
            }
        }
    }
}
