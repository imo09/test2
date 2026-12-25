# Il pacchetto personale

Un file `.json` che l'utente importa dalle Impostazioni. Porta nell'app ciò che non può stare in una repo pubblica: i suoi dati di partenza, gli approfondimenti sugli esercizi e le foto. Il file resta fuori dalla repo. Il patto è in `docs/contratti.md`, sezione F; la forma dei dati è nella sezione D.

## A. Primo livello

| Campo | Tipo | Obbligatorio | Contenuto |
|---|---|---|---|
| `tipo` | testo | sì | sempre `bis-pacchetto`: serve a riconoscere il file. Si accetta anche `tappa-pacchetto`, il nome di prima |
| `versione` | numero | sì | versione del formato, ora `1` |
| `nome` | testo | sì | nome mostrato nelle Impostazioni |
| `dati` | oggetto | no | dati dell'app, uniti a quelli presenti |
| `schede` | oggetto | no | approfondimenti, una voce per id di esercizio |
| `immagini` | oggetto | no | foto, una voce per id di foto |

## B. `dati`

Ogni campo è facoltativo.

| Campo | Contenuto |
|---|---|
| `profilo` | `sesso`, `eta`, `altezza`, `peso`, `attivita`, `fabbisogno` (`null` = calcolato) |
| `percorso` | `deficit`, `extraAllenamento`, `sedute`, `esclusi`. `inizio` può mancare: allora vale quello già nell'app |
| `alimenti` | elenco di alimenti. `per100` è per 100 g o 100 ml. `fonte`: `etichetta`, `tabella` o `stima` |
| `combo` | elenco di combo. Ha `ingredienti`, oppure `stima` con valori fissi ed elenco `ingredienti` vuoto |
| `settimana` | da `lun` a `dom`, per ogni giorno i cinque pasti con l'id di una combo |

Regole:

1. Ogni `alimento` citato in una combo esiste fra gli `alimenti`.
2. Ogni combo citata nella `settimana` esiste fra le `combo`.
3. Gli `id` non cambiano da una versione del pacchetto all'altra: l'unione riconosce così gli elementi.
4. `modificato` è una data fissa in millisecondi, uguale per tutti gli elementi. Si alza solo quando i contenuti cambiano davvero.

## C. `schede`

La chiave è l'id dell'esercizio, lo stesso di `src/29-schede.js`.

| Campo | Contenuto |
|---|---|
| `dettagli[]` | uno per passo: `passo` (chiave del passo pubblico), `perche`, `riferimenti` |
| `teoria[]` | `titolo`, `sintesi`, `testo`, `riferimenti`. Comprende le varianti dell'esercizio |
| `foto[]` | `id`, `passo` (chiave, oppure `null` se non riguarda un passo), `etichetta`, `didascalia`, `riferimenti` |

1. `etichetta` è `corretto`, `errore` o `neutra`.
2. `perche` e `testo` sono testo semplice, non HTML. Un a capo (`\n`) separa i capoversi.
3. `testo` e `riferimenti` possono essere vuoti: la fonte non dice altro. A schermo la riga non si mostra.

## D. `immagini`

La chiave è l'`id` della foto, il valore un indirizzo dati in base64. I formati ammessi sono **WebP e JPEG**: chi legge usa il tipo dichiarato, non ne presume uno. Ogni foto citata nelle schede ha la sua immagine e viceversa.

## E. Esempio finto

Tutti i valori sono inventati e l'immagine è un segnaposto.

```json
{
  "tipo": "bis-pacchetto",
  "versione": 1,
  "nome": "Pacchetto di prova",
  "dati": {
    "profilo": { "sesso": "F", "eta": 40, "altezza": 170, "peso": 70, "attivita": 1.2, "fabbisogno": null },
    "percorso": { "deficit": 0.10, "extraAllenamento": 200, "sedute": 2, "esclusi": [] },
    "alimenti": [
      { "id": "mela", "nome": "Mela", "marca": "",
        "per100": { "kcal": 50, "p": 0, "c": 12, "g": 0, "fibre": 2, "sale": 0 },
        "porzione": 150, "unita": { "nome": "mela", "grammi": 150 },
        "reparto": "frutta-verdura", "fonte": "stima", "tag": [], "modificato": 1700000000000 }
    ],
    "combo": [
      { "id": "K1", "nome": "Una mela", "tipo": "spuntino",
        "ingredienti": [ { "alimento": "mela", "grammi": 150 } ], "stima": null, "modificato": 1700000000000 },
      { "id": "K2", "nome": "Cena fuori", "tipo": "libero", "ingredienti": [],
        "stima": { "kcal": 700, "p": 30, "c": 80, "g": 25, "fibre": 5, "sale": 3 }, "modificato": 1700000000000 }
    ],
    "settimana": {
      "lun": { "colazione": "K1", "spuntino1": "K1", "pranzo": "K2", "spuntino2": "K1", "cena": "K2" }
    }
  },
  "schede": {
    "plank": {
      "dettagli": [ { "passo": "appoggio", "perche": "Spiegazione di prova.", "riferimenti": "Libro finto p. 1" } ],
      "teoria": [ { "titolo": "Titolo di prova", "sintesi": "Una riga.", "testo": "Testo di prova.", "riferimenti": "" } ],
      "foto": [ { "id": "plank-01", "passo": "appoggio", "etichetta": "neutra", "didascalia": "Foto finta", "riferimenti": "" } ]
    }
  },
  "immagini": { "plank-01": "<indirizzo dati in base64>" }
}
```

Nell'esempio la settimana ha solo il lunedì: quella vera ha tutti e sette i giorni.
