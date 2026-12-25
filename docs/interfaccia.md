# bis - regole per chi scrive le schermate

Vale insieme a `contratti.md`, `motori.md`, `figura.md`, `pacchetto.md` e al `LEGGIMI.md`.

## A. File e nomi

1. **File di una schermata**: `src/6x-<nome>.js`, lo stile in `src/1x-stile-<nome>.css`, le voci di aiuto in `src/4x-aiuto-<nome>.js`, le prove in `prove/<nome>-schermo.test.mjs`.
2. **Dotazione comune**: `10-stile.css`, `30-archivio.js`, `40-aiuto.js`, `50-interfaccia.js`, `55-stato.js`, `70-impostazioni.js`, `90-avvio.js`. Serve a tutte le schermate: una modifica qui si prova con tutte.
3. **Nomi globali**: tutti i file diventano un solo script. Ogni nome che una schermata dichiara (funzioni, costanti, variabili, classi di stile) inizia con il suo prefisso. Una prova fallisce se due file dichiarano lo stesso nome.
4. **Stile**: solo variabili a ruolo per i colori, controllate in tutti i file di stile.
5. **Aiuto**: `Object.assign(AIUTO, { ... })`, con la chiave che comincia come il gruppo della Guida (`GRUPPI_GUIDA` in `40-aiuto.js`): `oggi`, `cibo`, `pal`, `perc`. Ogni `info('chiave')` ha la sua voce.
6. **Prove a schermo**: sul modello di `prove/ossatura-schermo.test.mjs`; in ogni stato importante si chiama `composta(p, 'nome')`. Dopo `node build.mjs`: `node --test --test-concurrency=1 prove/<nome>-schermo.test.mjs`.
7. **Controllo a occhio**: 360 x 640 e 390 x 844, in chiaro e scuro. Con `IMMAGINI=/una/cartella` le prove salvano le schermate, fuori dalla repo.

## B. Come sono fatte le schermate

8. **Telefono prima** (B5). Nessuno scorrimento laterale a 320, 360, 390 px. Su schermo largo una colonna a larghezza massima.
8.1. **Testi ingranditi**: il telefono può ingrandire i caratteri. Se non c'è posto il testo va a capo o la riga si dispone su due livelli, mai sopra un altro testo. Nome e valore stanno in un `span.due`; le file di caselle in una griglia `repeat(auto-fit, minmax(min(100%, 7em), 1fr))`; i caratteri in `rem`; niente larghezze o altezze fisse in pixel attorno a un testo, e `white-space: nowrap` solo su un numero con la sua unità. Dove tutte le righe devono cambiare insieme si usa `@container` in `em`. Lo controlla `prove/telefono-schermo.test.mjs`: una schermata nuova vi si aggiunge con `guarda('nome')`, un foglio con `foglio('nome', apre)`.
9. **La risposta prima del dato** (B10): in alto una frase calcolata che risponde alla domanda della schermata, sotto i numeri che la spiegano.
10. **Schermate basse** (R8): sezioni chiudibili con il riassunto nella testata, elenchi lunghi con i primi e "Altri N", scelte brevi su una riga, niente menu a tendina dove bastano i segmenti.
11. **Una cosa per volta**: i moduli e le scelte si aprono in un foglio dal basso (`finestra`), non in pagine nuove. Le sotto-pagine (`#palestra/<id>`) solo per contenuti da leggere.
12. **Niente didascalie fisse**: accanto ai controlli solo etichette, pulsanti e collegamenti; il resto nella "i".
13. **Stato vuoto**: mai un riquadro vuoto; una frase e l'azione per cominciare.
14. **Annulla invece di conferma** (S30): dopo un'eliminazione l'avviso offre Annulla.
15. **Colore mai da solo** (S43): accanto c'è sempre la parola o il segno.
16. **Numeri**: sempre con le funzioni di `20-formati.js`; kcal senza decimali, grammi con al massimo un decimale, pesi corporei con un decimale. Dato mancante: trattino.
17. **Stima dichiarata**: quanto un conto può sbagliare si dice a parole (`ciboMargine`, `ciboSbaglio`), una volta sola per schermata: nella "i", o in una riga dove serve a decidere. Uno scarto dall'obiettivo non è mai più fine di quel margine (`oggiScarto`).
18. **Tono**: l'app dice cosa succede e propone; non ordina e non giudica.
19. **Dopo ogni modifica**: `salva()` poi `disegna()`. Gli elenchi mostrano `vivi(elenco)`.
20. **Bersagli** di almeno 44 px, fuoco visibile, etichette per i lettori di schermo sulle icone.

## C. Il foglio

21. **Uno solo per tutta l'app**: `finestra`, in `50-interfaccia.js`. Dal basso su telefono, anche girato; al centro su schermo largo almeno 600 px e alto almeno 480. Titolo e "Chiudi" in testa, il contenuto che scorre in mezzo, le azioni in fondo sempre in vista. Le schermate non danno al foglio misure, posizione, testa o fondo propri.
22. **Un solo modo di uscire**: "Chiudi", il tocco fuori, Esc e Indietro fanno la stessa cosa. Niente pulsanti "Annulla" o "Chiudi" fra le azioni.

```js
// da leggere o da scegliere
const f = finestra('Le sedute', el('p', { testo: '...' }));

// un modulo: Invio e il pulsante type="submit" chiamano "invia"
const f = finestra({
  titolo: 'Misure, venerdì 25 dicembre',
  aiuto: info('oggi-misure'),
  invia: () => { if (!valido()) return; f.close(); oggiCambia(data, x => Object.assign(x, nuove)); },
  azioni: [el('button.btn.principale', { type: 'submit', id: 'oggi-salva-misure', testo: 'Salva' })]
}, campi, errore);
```

| Opzione | Che cosa fa |
|---|---|
| `titolo` | il testo in testa e il nome per i lettori di schermo |
| `aiuto` | una "i" accanto al titolo |
| `azioni` | i pulsanti in fondo, il principale per ultimo; quelli falsi si saltano |
| `invia` | funzione: il foglio diventa un modulo |
| `riprendi` | `false` se chiudendo senza salvare non c'è nulla da riprendere. Con la forma breve, `finestra('Titolo', ...)`, è già così |

| Sul foglio | Che cosa fa |
|---|---|
| `f.close()` | lo chiude la schermata, a cose fatte: nessun "Riprendi" |
| `f.cambia(opzioni, contenuto...)` | cambia titolo, contenuto e azioni dello stesso foglio; con `resta: true` lo scorrimento e il fuoco non tornano in cima. Le opzioni si danno tutte di nuovo, tranne `riprendi` |
| `f.corpo` | la parte che scorre |
| `f.cambiato = true` | da scrivere quando cambia qualcosa che non è un campo: una riga tolta, un segmento, un interruttore |
| `chiudiFoglio(f, poi)` | chiude e, quando la cronologia è a posto, chiama `poi`: serve per andare a un'altra schermata |

23. **Riprendi**: se chi usa l'app chiude dopo aver scritto, l'avviso offre "Riprendi", che riapre lo stesso foglio così com'era. Lo fa il componente: le schermate non lo rifanno.
24. **Fuoco**: il foglio si apre dal titolo, così la tastiera del telefono non sale da sola. Se il primo gesto è scrivere, la schermata chiama `campo.focus()` subito dopo. Alla chiusura il fuoco torna da dove si era partiti, se il punto di partenza ha un `id`.
25. **Campi con un `id`**: solo quelli si ritrovano dopo una ricarica. Un avviso dice quale foglio riaprire; i testi rientrano se i valori di partenza sono gli stessi, e ogni campo riceve un evento `input`. Con un foglio aperto la versione nuova aspetta.
26. **Più fogli**: si impilano e Indietro ne chiude uno alla volta. Per passare da una pagina all'altra dello stesso lavoro si usa `f.cambia`, non un secondo foglio.

## D. La "i" che legge il valore

27. `info('oggi-conto', () => 'Oggi 1.733 kcal: il fabbisogno meno il 15%.')`: la frase compare in cima al riquadro, prima del testo fisso. Si calcola quando la "i" si apre, quindi vale per ciò che è a schermo in quel momento. Si può passare anche un testo; vuoto o `null`, non compare nulla. La chiave resta scritta per esteso.
28. Va usata accanto a ogni numero calcolato (R4): dice da dove viene quel numero, non ripete la voce.

## E. Barra e titolo

29. **Titolo di una sotto-pagina**: in `VISTE` (`90-avvio.js`) `titolo` può essere una funzione della chiave. Se la schermata lo sa solo mentre si disegna, scrive `document.getElementById('titolo').textContent`: viene chiamata dopo.
29.0. **Tornare indietro**: la schermata si ritrova al punto in cui la si era lasciata (`rotta(true)`). Chi porta altrove e vuole mostrare una riga usa `dopoRotta(fai)`.
29.1. **Andare a una schermata**: un collegamento `a[href="#cibo"]`, oppure `vaiA('cibo')`, `vaiA('palestra/plank')`, `vaiA('')` dal codice. Mai `location.hash = ...`: se l'indirizzo è già quello, o se il visualizzatore non lo lascia cambiare, non succede nulla. Una schermata che ha uno stato da azzerare quando si tocca la sua voce lo fa in `daCapo`, in `VISTE`.
29.2. **Un comando in barra**: in `VISTE` `azione(chiave)` può restituire un pulsante, che prende il posto dell'ingranaggio. È per ciò che dev'essere sempre a un tocco: "Termina" durante la seduta.
30. **Senza barra bassa**: se la Palestra dichiara `palSenzaBarra(chiave)` e la funzione risponde vero, la barra bassa lascia il posto alla schermata. Ciò che è appoggiato sopra la barra va allora portato in fondo.
31. **Una schermata che lancia un errore** non resta vuota: al suo posto compare una frase con Esporta e Impostazioni.

## F. Icone

32. **Un solo corredo**, in `src/52-icone.js`: a tratto, griglia di 24, nel colore del testo accanto. `icona('settimana')` accanto a una parola; `icona('fotocamera', 'Fotografa')` se sta da sola, con il suo nome per i lettori di schermo.
33. **Quando**: se fa riconoscere prima una cosa, un'azione o uno stato. Non sostituisce la parola, non è mai l'unico segnale, non decora.
34. **Aiuti**: `pulsante('Nuova combo', 'aggiungi', { id, onclick }, '.principale')` è un pulsante con l'icona e la parola. In `segmenti` il terzo valore di una scelta è la sua icona. L'icona di una sezione si dichiara per id: `Object.assign(ICONE_SEZIONI, { 'cibo-piani': 'settimana' })`. Un'icona accanto a un titolo: classe `con-segno` sul titolo.
35. **Un'icona nuova** entra in `ICONE` solo se qui sotto manca davvero.

| Gruppo | Nomi |
|---|---|
| Cornice | `ingranaggio` `info` `indietro` `avanti` `freccia` `oggi` `cibo` `palestra` `percorso` |
| Azioni | `aggiungi` `meno` `modifica` `duplica` `cestino` `archivio` `ripristina` `importa` `esporta` `cerca` `leggi` `fotocamera` `assistente` `sincronizza` `nuvola` `avvia` `pausa` `salta` `precedente` |
| Cose | `settimana` `calendario` `peso` `vita` `energia` `timer` `cardio` `bersaglio` `grafico` `storico` `taratura` `profilo` `soglie` `registro` `combo` `dati` `aspetto` `pacchetto` `escluso` |
| Pasti | `colazione` `spuntino1` `pranzo` `spuntino2` `cena` |
| Reparti | `frutta-verdura` `carne-uova` `latticini` `cereali-pane` `legumi` `dispensa` `dolci-frutta-secca` `altro` |
| Fonte del dato | `etichetta` `tabella` `stima` |
| Gruppi muscolari | `gambe` `polpacci` `glutei` `petto` `schiena` `spalle` `braccia` `addome` |
| Attrezzi | `manubri` `bilanciere` `cavi` `sbarra` `ruota` `panca` `macchina` `corpo libero` |
| Stati | `fatto` `errore` `saltato` `sotto` `sopra` `inCorso` `manca` `rapido` `fermo` `minimo` |

## G. Identità e ambienti

### L'identità di base

36. **L'idea**: una nota breve. Bianco, nero, numeri neri e pieni; l'unico colore è il rosso di ciò che è sbagliato o sfora davvero (`--no`). Sotto l'obiettivo e "un po' alto" restano neri, con la loro freccia. Il marchio è una riga e un punto: scritto, fatto.
37. **Piani**: `--fondo`, `--carta` e `--rialzo` hanno lo stesso colore. A separare sono le righe: 2 px in `--testo` fra una sezione e l'altra, a tutta larghezza (`.scheda`), 1 px in `--linea` fra le voci di un elenco. Una scheda non è una scatola: il contenuto sta a 16 px dal bordo dello schermo.
38. **Forma**: spigoli vivi, contorni di `var(--spessore)`, nessuna ombra. È tondo solo ciò che è un punto: il cerchio che segna il pasto, il pallino di interruttore e cursore, la tappa e il suo segno, il promemoria sull'ingranaggio. Una prova rifiuta ombre e raggi diversi da 0 e 50%.
39. **Icone**: tratto 2, estremi e angoli squadrati. Un "punto" si disegna con un tratto cortissimo (`v.1`).
40. **Carattere**: Epilogue, incorporato: 400 per le parole, 600 per nomi, etichette e valori, 800 per i titoli e la risposta. Cifre tabulari ovunque, ereditate da `body`. Nello stile si scrive `var(--carattere)`; i titoli usano `var(--titoli)` e `var(--peso-titoli)`.
41. **Pulsanti senza bordo**: `.btn.piatto` e i rimandi sono sottolineati, perché il colore da solo non li distingue dal testo.
42. **Figura animata**: ruoli propri, `--fig-arto`, `--fig-busto`, `--fig-bordo`, `--fig-attrezzo`. Arti e attrezzi in mano pieni, busto vuoto a contorno; panche, telai e pavimento in `--contorno`, così non si confondono con il corpo.
43. **Tono**: il minimo che si capisce, nessun aggettivo. Uno stato vuoto comincia con "Vuoto." e dice che cosa fare o che cosa ci andrà.

### Gli ambienti

44. **Che cosa sono**: Cibo, Palestra e Percorso possono prendere tre cose da un'altra identità: i tre ruoli dell'accento, il carattere dei titoli, un fregio accanto al titolo. Tutto il resto è di base: fondo, testo, righe, forma, icone, barra in basso, fogli, avvisi, figura animata. Oggi, Impostazioni e Guida non hanno ambiente.
45. **Come si applicano**: `ambienteMetti` (`53-ambienti.js`), chiamata da `disegna`, scrive `data-ambiente` su `#vista`, `#titolo` e `#fregio`, mai sulla radice: ciò che sta fuori non può ereditarlo. Colori e caratteri sono in `19-stile-ambienti.css`, l'unico altro file di stile che può scrivere colori, e solo per i ruoli `--accento`, `--su-accento`, `--accento-testo`.
46. **Chi scrive una schermata** non deve fare nulla, se usa i ruoli: `--accento` per ciò che è scelto o principale, `--accento-testo` per un rimando o un contorno. Un segno che non deve cambiare con l'ambiente usa `--testo` o `--contorno`.

| Ambiente | Scheda | Titoli | Accento chiaro | Accento scuro | Contrasto più basso |
|---|---|---|---|---|---|
| madia | Cibo | Young Serif 400 | `#C22F1D` | `#FF8467` | 5,37 |
| maggese | Cibo | Overlock 900 | `#3F6420` | `#B5D16B` | 6,21 |
| ripresa | Palestra | Graduate 400 | `#7B1530` | `#F08FA3` | 7,54 |
| smalto | Percorso | Sansita 700 | `#1738B0` | `#FFCE47` | 9,42 |

47. **Contrasto**: accento e accento-testo sui tre fondi, su-accento sull'accento, almeno 4,50 nei due temi. Lo misura `prove/contrasti.test.mjs`. I colori delle identità di partenza ci arrivano tutti così come sono.
47.1. **Accento rosso**: in Madia e Ripresa il rosso è dei comandi. Lì un errore prende il colore del testo e si riconosce dalla forma: icona, parola "Errore", bordo spesso del campo. Le regole stanno in `19-stile-ambienti.css`; un ambiente nuovo con un accento rosso vi si aggiunge.
48. **Un ambiente nuovo**: il nome in `AMBIENTI` (`30-archivio.js`), il blocco chiaro e quello scuro in `19-stile-ambienti.css` con il suo carattere, il marchio in `AMBIENTI_FREGI`, la voce `ambienti` della Guida, le prove.
