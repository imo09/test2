# Importare da un assistente

La schermata Cibo dà quattro istruzioni da copiare. L'utente le porta all'assistente che preferisce, con una foto o una descrizione, e riporta nell'app la risposta. L'app non chiama nessun servizio. Codice: `src/63-cibo-importa.js` (lettura e istruzioni), `src/62-cibo.js` (schermata). Prove: `prove/importazione.test.mjs`.

## A. Il file

Testo JSON. Può arrivare da solo, dentro un blocco di codice o in mezzo ad altre parole: l'app cerca il JSON.

| Campo | Tipo | Obbligatorio | Contenuto |
|---|---|---|---|
| `tipo` | testo | sì | sempre `bis-importazione` (si accetta anche `tappa-importazione`, il nome di prima) |
| `versione` | numero | sì | versione del formato, ora `1` |
| `alimenti` | elenco | no | alimenti nuovi |
| `combo` | elenco | no | combo nuove |
| `settimana` | oggetto | no | per ogni giorno, da `lun` a `dom`, i pasti con l'id di una combo |
| `nomeSettimana` | testo | no | il nome con cui entra fra le settimane salvate |
| `origine` | testo | no | della settimana: `mia`, `assistente`, `professionista`, `importata`; se manca vale `assistente` |
| `nota` | testo | no | una nota sulla settimana |

```json
{
  "tipo": "bis-importazione",
  "versione": 1,
  "alimenti": [
    { "id": "pane-prova", "nome": "Pane di prova", "marca": "",
      "per100": { "kcal": 250, "p": 9, "c": 48, "g": 1.5, "fibre": 4, "sale": null },
      "porzione": 50, "unita": { "nome": "fetta", "grammi": 25 },
      "reparto": "cereali-pane", "fonte": "etichetta", "tag": [] }
  ],
  "combo": [
    { "id": "toast-prova", "nome": "Toast di prova", "tipo": "spuntino",
      "ingredienti": [ { "alimento": "pane-prova", "grammi": 50 } ], "stima": null },
    { "id": "cena-fuori", "nome": "Cena fuori di prova", "tipo": "libero", "ingredienti": [],
      "stima": { "kcal": 750, "p": 30, "c": 90, "g": 28, "fibre": 5, "sale": 3 } }
  ],
  "settimana": { "lun": { "spuntino1": "toast-prova", "cena": "cena-fuori" } }
}
```

## B. Valori

1. `per100`: per 100 g o 100 ml. `kcal` in chilocalorie, il resto in grammi. `stima` di una combo: valori del pasto intero.
2. I numeri sono numeri, non testi. `kcal`, `p`, `c` e `g` servono sempre; `fibre` e `sale` possono essere `null`.
3. `fonte`: `etichetta`, `tabella` o `stima`. Se manca vale `stima`. Un valore non letto non si inventa: o è `null`, o l'alimento è una `stima`.
4. `porzione`, `unita`, `reparto`, `marca` e `tag` possono mancare. La nota scritta in un alimento dell'app resta. In un alimento già presente resta il valore dell'app; in uno nuovo la porzione è 100 g e il reparto `altro`.
5. I valori ammessi di `reparto` e `tipo` sono in `docs/contratti.md`, sezione D.

## C. Come si riconosce ciò che c'è già

1. Vale il nome, senza badare a maiuscole e spazi; per un alimento conta anche la marca, a meno che coincida anche l'`id`.
2. Un `id` uguale con un nome diverso è un elemento nuovo: riceve un id dell'app, e i riferimenti dentro il file lo seguono.
3. Un ingrediente o un pasto può indicare un elemento del file, uno dell'app con il suo id, oppure uno con il suo nome.
4. **Niente si sovrascrive.** Un elemento con gli stessi valori non entra un'altra volta e si conta fra quelli "già così". Con valori diversi entra come voce nuova, con la data in coda al nome ("Pane (25/12/2026)"), e quello dell'app resta com'è.
5. I valori che contano: per 100 g un alimento; tipo, ingredienti e stima una combo. Porzione, reparto, fonte e tag diversi non bastano a fare una voce nuova. Un valore `null` nel file non è una differenza.
6. Chi è già entrato con la data nel nome si riconosce: importare due volte lo stesso file non raddoppia nulla.
7. Ciò che nel file nomina un elemento segue la voce che è entrata; le combo dell'app continuano a usare i loro alimenti di prima.

## D. Cosa entra e cosa no

1. Ogni voce si prova da sola con `controllaAlimento` e `controllaCombo`: un errore la scarta, un avviso la lascia entrare e si legge nell'anteprima. Oltre 950 kcal per 100 g è un errore.
2. Una combo che usa un alimento scartato è scartata; se quell'alimento c'è già nell'app, vale quello dell'app.
3. Un pasto è scartato se la combo non si trova, non è adatta a quel pasto o contiene un alimento escluso. In un file che nomina solo qualche pasto, i pasti assenti o `null` sono quelli della settimana in uso.
   - **Settimana intera**: se il file ha `nomeSettimana`, o tutti e sette i giorni, la settimana entra così com'è. Un posto che manca resta vuoto, non si riempie con quello di prima.
   - **Mai in uso da sola**: in tutti e due i casi la settimana entra fra le salvate, e quella in uso non cambia. "Metti in uso" è un gesto a parte, in Settimane salvate.
4. Niente entra senza anteprima. Di una settimana l'anteprima dice che non prende il posto di quella in uso, quanti pasti ha vuoti, la media e quanti giorni stanno sotto la soglia minima. "Importa" passa da `applicaImportazione`: copia di sicurezza prima, unione con `unisciDati`, Annulla nell'avviso.
5. Un file che non si legge dà una frase: accanto al campo se il testo è incollato, nell'avviso se è un file.

## E. Funzioni

| Funzione | Restituisce |
|---|---|
| `ciboIstruzione(quale, dati, data)` | il testo da copiare; `quale`: `etichetta`, `piatto`, `combo`, `settimana` |
| `ciboApriImportazione(testo)` | `{ alimenti, combo, settimana }`, più `nomeSettimana`, `origine` e `nota` se ci sono; lancia un errore con parole da mostrare |
| `ciboPreparaImportazione(arrivo, dati, adesso)` | `{ nuovi, aggiornati, posti, scartati, uguali, vuota, settimana, dati }`; non cambia nulla. `aggiornati` è sempre vuoto. `settimana`: `{ id, nome, giorni, vuoti, nuova }` o `null`. `dati` porta anche `settimane`, mai `settimana` né `settimanaInUso` |

Che cosa esce dall'app: le istruzioni per la combo e per la settimana contengono l'elenco degli alimenti; quella della settimana anche le combo, l'obiettivo medio di kcal, la soglia minima e le soglie dei nutrienti, che dipendono dal peso. Età, peso, altezza e registro non sono mai scritti nel testo.
