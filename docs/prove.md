# giano - prove sul telefono

Da fare da fermi. Dopo ogni prova: Impostazioni, "Informazioni", "Diagnostica e prove", "Copia diagnostica e registro", e incolla qui sotto.

| N. | Prova | Cosa si fa | Cosa decide |
|---|---|---|---|
| 1 | Fotocamere | "Diagnostica e prove", "Comincia la prova". Dura circa 4 minuti | doppia camera sì o no, risoluzione vera, stacco, H.265 |
| 2 | Avvio automatico | a telefono bloccato, prima cavo poi Bluetooth e viceversa. Ripeti con "Dall'app" e con la Routine | via predefinita, "Senza restrizioni" |
| 3 | Tenuta | in auto, in carica: 60 minuti in Normale, poi 20 in Alta e 20 con l'abitacolo | qualità predefinita, soglie di calore |
| 4 | Convivenza | navigatore davanti 10 minuti; telefonata in arrivo; app Fotocamera aperta; tasti volume; schermo spento a mano | casi limite |

Prima di tutte, la prova breve: "Registra", aspetta due minuti, "Salva momento", aspetta 20 secondi, tieni premuto "Ferma". In Clip devono esserci uno o due Salvati e i Recenti, e i video devono aprirsi.

## Da guardare con attenzione

- Con "Riprendi anche l'abitacolo" acceso, in Clip ci sono due video per ogni minuto, "Strada" e "Abitacolo"? Partono e finiscono insieme?
- Il riquadro dell'abitacolo si vede bene, in alto a destra, sia in verticale sia in orizzontale?
- Girando il telefono mentre registra, l'anteprima resta con le proporzioni giuste? Prova una volta con due fotocamere e una con la sola strada.
- Il video è dritto in orizzontale, da tutti e due i lati?
- Quando l'anteprima ricompare con un tocco, il video registrato ha un'interruzione?
- Una buca salva un Momento? Annota il "Picco di accelerazione".

## Prova su telefono simulato (24/12/2026)

Android 14, senza accelerazione: molto più lento di un telefono, una sola fotocamera, niente Bluetooth. Vale per la logica, non per i tempi.

- Funziona: avvio guidato, prova di 10 secondi, "Registra", pausa e ripresa quando la fotocamera non risponde, Volume su, Momento in `Movies/giano` con il file prima, messaggio dopo una chiusura forzata, Clip e Impostazioni.
- Solo con una variante dalle attese allungate: viaggio di 10 minuti, 6 file salvati, 0 persi, chiusura con "Ferma".
- Non provato: avvio con auto e cavo, doppia camera, H.265, calore, urti, stacco vero tra i file.

## Esiti

Tre righe per prova: cosa funziona, cosa no, decisione.

### Prova 1 - Fotocamere

Versione 0.1.0 su Galaxy S24, 24/12/2026.

- Funziona: le due fotocamere insieme, in un solo file; il video esce bene anche girando il telefono.
- Non funziona: il riquadro dell'abitacolo è piccolo e coperto dai pulsanti; l'anteprima si deforma girando il telefono; il peso è circa 44 MB ogni 30 secondi, cioè 1,47 MB al secondo, contro 1,00 previsto.
- Decisione: due file separati, riquadro solo a schermo in alto a destra, ore calcolate sul peso vero. Da riprovare con la 0.2.0.

### Prova 2 - Avvio automatico

- Funziona:
- Non funziona:
- Decisione:

### Prova 3 - Tenuta

- Funziona:
- Non funziona:
- Decisione:

### Prova 4 - Convivenza

- Funziona:
- Non funziona:
- Decisione:
