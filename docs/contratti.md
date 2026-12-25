# bis - contratti di lavoro

Versione 0.2. Questo file è il patto fra i pezzi dell'app: chi scrive un modulo lo rispetta, chi ne usa un altro si fida di ciò che è scritto qui. Se un contratto non basta, non lo si aggira: lo si cambia qui, prima del codice.

## A. Cos'è l'app

1. **bis** è un'app unica per alimentazione e palestra, nata dal guscio di fabbrica 0.5 (vedi `LEGGIMI.md`, da leggere per intero).
2. Un solo ciclo: Piano - Oggi - Registro - Verifica. Tre registri (pasti, allenamenti, misure) legati a un percorso a tappe settimanali.
3. Quattro schermate in barra bassa: **Oggi**, **Cibo**, **Palestra**, **Percorso**. Impostazioni e Guida restano quelle del guscio.
4. Versione 0.2: cibo, palestra e percorso completi, 58 esercizi animati, settimane salvate, assistente e sincronizzazione facoltativi (sezioni I, J e K).

## B. Regole per tutti

5. **Repo pubblica**: qui dentro non entrano immagini dei libri, frasi trascritte dai libri, dati personali (età, altezza, peso, alimenti di marca, piano personale). Ciò che è riservato sta fuori dalla repo, nel pacchetto personale.
6. **Materiali di partenza**: libri e dati personali restano fuori dalla repo.
7. **Stile del codice**: quello del guscio. JavaScript semplice, nessuna libreria, nessuna risorsa dalla rete, nomi in italiano, file numerati in `src/`, funzioni globali. I colori solo come variabili a ruolo. Niente didascalie fisse a schermo: le spiegazioni stanno nella "i" (`info('chiave')`).
8. **Testi**: italiano, parole comuni, frasi brevi. Mai lineetta lunga né punto mediano: si usa " - ". Numeri con virgola decimale tramite le funzioni di `20-formati.js`. Mai inventare: una stima si dichiara stima, un dato mancante è un trattino.
9. **File propri**: ogni modulo ha i suoi file (sezione C). Una modifica che ne attraversa più d'uno passa prima da questo documento.
10. **Prove**: ogni modulo ha la sua prova in `prove/<nome>.test.mjs`, eseguibile da sola con `node --test prove/<nome>.test.mjs` (aiuti in `prove/carica.mjs` e `prove/banco.mjs`).
11. **Versioni**: una versione per commit, con le prove superate.
12. **Deroghe**: ogni scostamento da una regola si scrive, con il motivo.

## C. Mappa dei file

| File | Contenuto | Di chi |
|---|---|---|
| `src/21-parametri.js` | soglie e numeri, ognuno con fonte e pagina | motori |
| `src/22-nutrizione.js` | calcoli su alimenti, combo, giorni, settimana | motori |
| `src/23-allenamento.js` | sedute, progressione, programma | motori |
| `src/24-percorso.js` | fabbisogno, obiettivo, tappe, verifica settimanale | motori |
| `src/25-esempi.js` | dati di esempio neutri | motori |
| `src/26-figura.js` | motore della figura animata e controlli di realismo | figura |
| `src/27-catalogo.js` | registro degli esercizi | figura |
| `src/28-es-<id>.js` | un esercizio: dati dell'animazione | figura |
| `src/29-schede.js` | scheda essenziale di ogni esercizio | contenuti |
| `src/30-archivio.js` | forma dei dati (parte da adattare) | ossatura |
| `src/32-magazzino.js` | contenuti del pacchetto personale, in IndexedDB | ossatura |
| `src/60-...` `src/66-...` | schermate | interfaccia |
| `docs/motori.md`, `docs/figura.md`, `docs/pacchetto.md`, `docs/importazione.md` | come si usano i moduli | - |

Il vecchio `src/25-motore.js` e `src/60-esempio.js` del guscio spariscono, con le loro prove.

## D. Forma dei dati

13. **Dove stanno**: i dati dell'app restano in localStorage, con le funzioni del guscio. In IndexedDB vanno solo i contenuti pesanti del pacchetto personale (sezione F).
14. **Record**: ogni elemento di un elenco ha `id` (testo, non cambia mai), `modificato` (millisecondi) e, se eliminato, `eliminato: true`. Serve all'unione e alla futura sincronizzazione. Gli elenchi mostrati all'utente saltano gli eliminati.
15. **Date**: testo `aaaa-mm-gg`. La settimana inizia di lunedì.

```js
dati = {
  schema: 1,
  imp: { tema, avvio, aiuti, ... },            // preferenze del guscio

  profilo: {
    sesso: 'M' | 'F', eta: 40, altezza: 175, peso: 80,   // valori neutri di partenza
    attivita: 1.2,                              // coefficiente di vita quotidiana
    fabbisogno: null                            // null = calcolato; numero = tarato a mano o dalle pesate
  },

  percorso: {
    inizio: 'aaaa-mm-gg',
    deficit: 0.15,                              // quota del fabbisogno, tarabile fra 0.10 e 0.20
    extraAllenamento: 300,                      // kcal in più nel giorno di allenamento, tarabile
    sedute: 3,                                  // sedute a settimana, da 2 a 4
    esclusi: ['pesce']                          // tag di alimenti da non proporre
  },

  alimenti: [ {
    id, nome, marca: '' ,
    per100: { kcal, p, c, g, fibre, sale },     // per 100 g o 100 ml
    porzione: 100,                              // grammi della porzione tipo
    unita: null | { nome: 'fetta', grammi: 25 },
    reparto: 'frutta-verdura' | 'carne-uova' | 'latticini' | 'cereali-pane' | 'legumi' | 'dispensa' | 'dolci-frutta-secca' | 'altro',
    fonte: 'etichetta' | 'tabella' | 'stima',
    tag: [],                                    // per esempio 'pesce'
    esempio: true,                              // solo per i dati di esempio
    modificato
  } ],

  combo: [ {
    id, nome,
    tipo: 'colazione' | 'spuntino' | 'pranzo' | 'cena' | 'libero',
    ingredienti: [ { alimento: id, grammi } ],
    stima: null | { kcal, p, c, g, fibre, sale },   // per i pasti fuori casa: valori fissi, fonte 'stima'
    esempio: true, modificato
  } ],

  settimana: {                                  // settimana tipo: una combo per ogni pasto
    lun: { colazione: idCombo, spuntino1, pranzo, spuntino2, cena }, mar: {...}, ... dom: {...}
  },

  giorni: {                                     // il registro, un giorno per chiave
    'aaaa-mm-gg': {
      pasti: {                                  // un pasto assente = non ancora segnato
        colazione: { stato: 'piano' }                         // mangiato come da settimana tipo
                 | { stato: 'saltato' }
                 | { stato: 'combo', combo: idCombo }         // mangiata un'altra combo
                 | { stato: 'voci', voci: [                   // quantità reali o voce libera
                       { alimento: id, grammi },
                       { nome: 'Pizza fuori', kcal, p, c, g, fonte: 'stima' }
                   ] }
      },
      allenamento: false,                       // giorno di allenamento
      peso: null, vita: null,
      modificato
    }
  },

  sedute: [ {                                   // modelli di seduta
    id, nome,
    esercizi: [ { esercizio: idEsercizio, serie: 3, ripMin: 10, ripMax: 12, riserva: 3, recupero: 90 } ],
    modificato
  } ],

  allenamenti: [ {                              // il diario delle sedute svolte
    id, data, seduta: idSeduta,
    serie: [ { esercizio: idEsercizio, n: 1, carico: 12.5, rip: 12, riserva: 3 } ],
    cardioMinuti: 0,
    modificato
  } ]
}
```

16. **Pasti del giorno**: `colazione`, `spuntino1`, `pranzo`, `spuntino2`, `cena`.
17. **Dati di partenza**: profilo neutro, alimenti e combo di esempio dichiarati tali (S57), una settimana tipo di esempio, i modelli di seduta.

## E. Esercizi

18. **Id della seduta A** : `squat-manubrio`, `panca-manubri`, `lat-machine`, `hip-thrust`, `alzate-laterali`, `curl-manubri`, `plank`.
19. **Seduta B**: `affondo`, `rematore-manubrio`, `lento-avanti-manubri`, `pulley-basso`, `extrarotazioni`, `push-down`, `side-plank`.
20. **Catalogo** (`27-catalogo.js`): un registro `ESERCIZI` con, per ogni id: `nome`, `gruppo`, `attrezzo`, `tipo` ('multi' | 'mono' | 'tenuta'), `pronto` (true se ha animazione e scheda).
21. **Animazione** (`28-es-<id>.js`): solo dati, nel formato descritto in `docs/figura.md`.
22. **Scheda essenziale** (`29-schede.js`): `SCHEDE[id] = { muscoli: { principali: [], secondari: [] }, passi: [ { chiave, titolo, testo, tipo: 'assetto' | 'movimento' } ], errori: [ { chiave, titolo, testo, passo } ] }`. Da 4 a 6 passi, parole proprie, nessun riferimento di pagina (quelli stanno nel pacchetto personale).
23. **Legame passi - fasi**: le fasi dell'animazione usano le stesse `chiave` dei passi di tipo movimento, gli errori animati le stesse `chiave` degli errori.

## F. Pacchetto personale

24. **Cos'è**: un file `.json` fuori dalla repo, che l'utente importa dalle Impostazioni. Porta ciò che non può stare in una repo pubblica.

```js
pacchetto = {
  tipo: 'bis-pacchetto', versione: 1, nome: 'Pacchetto personale',
  dati: { profilo, percorso, alimenti, combo, settimana },       // facoltativi; entrano nei dati con l'unione
  schede: {                                                      // approfondimenti per esercizio
    '<idEsercizio>': {
      dettagli: [ { passo: chiave, perche: '...', riferimenti: 'Vol. II pp. 278-283' } ],
      teoria:   [ { titolo, sintesi, testo, riferimenti } ],
      foto:     [ { id, passo: chiave | null, etichetta: 'corretto' | 'errore' | 'neutra', didascalia, riferimenti } ]
    }
  },
  immagini: { '<idFoto>': 'data:image/webp;base64,...' }
}
```

25. **Dove finisce**: `dati` si unisce ai dati dell'app (stesse regole di "Unisci"); `schede` e `immagini` vanno nel magazzino IndexedDB.
26. **Magazzino** (`32-magazzino.js`), tutte funzioni che restituiscono una promessa e non lanciano mai: `magazzinoMetti(pacchetto)`, `magazzinoScheda(idEsercizio)`, `magazzinoImmagine(idFoto)`, `magazzinoStato()` (nome, numero di schede e di foto, oppure null), `magazzinoSvuota()`. Se IndexedDB manca, l'app funziona lo stesso senza approfondimenti e lo dice.

## G. Decisioni che contano per chi scrive

27. Deficit di partenza 15%, tarabile. Sedute a settimana da 2 a 4, partenza a 3. Pesce escluso dalle proposte.
28. Il bilancio delle kcal si legge sulla settimana; il giorno ne è una quota.
29. Ogni totale sa quanta parte è stimata e quanto può sbagliare; a schermo si dice una volta sola (punto 79).
30. L'app propone, non decide: nessuna modifica automatica del piano.
31. Figura animata: stile schematico del Vol. I (busto pieno chiaro, arti scuri, snodi a vista), un solo motore, controlli di realismo automatici.
32. Sincronizzazione con Dropbox: facoltativa, c'è dalla versione 0.2 (punto 51 e `docs/sincronizzazione.md`). Si regge sul punto 14.
33. Spesa e sprechi: dopo la versione 1.0.

## H. Aggiunte

34. **Pasto registrato**: chi segna un pasto scrive sempre anche la combo, `{ stato: 'piano', combo: id }` oppure `{ stato: 'combo', combo: id }`. Così il registro non cambia quando cambia la settimana tipo.
35. **Date di modifica dei blocchi**: `dati.modificati` tiene la data di `profilo`, `percorso` e `settimana`. Chi li cambia chiama `tocca('profilo')` (o `'percorso'`, `'settimana'`) prima di `salva()`.
36. **Storico delle decisioni**: `dati.percorso.modifiche` è un elenco di `{ data, cosa, da, a }`. Ogni cambio di deficit, fabbisogno, extra o numero di sedute vi aggiunge una riga. Serve alla schermata Percorso e alla regola dei 7-21 giorni fra due tagli.
37. **Alimenti**: campo facoltativo `nota`.
38. **Squat**: la variante di partenza è con il manubrio tenuto fra le gambe, a braccia distese, come nella fonte. Id `squat-manubrio`.
39. **Immagini del pacchetto**: WebP o JPEG.
40. **Pausa del ciclo**: nella settimana di pausa l'obiettivo sale al fabbisogno, come da ciclo; Oggi e Percorso lo dicono.
41. **Tenute**: per gli esercizi di tipo `tenuta` il campo `rip` conta i secondi.
42. **Proposta rimandata**: `dati.percorso.rimandata` tiene la data fino a cui una proposta messa da parte con "Non ora" non viene riproposta.
43. **Cambi al percorso**: chi cambia deficit, fabbisogno, extra o numero di sedute usa `cambiaPercorso`, che scrive lo storico.
44. **Seduta in corso**: `dati.sedutaInCorso` tiene la seduta aperta, `null` se non c'è. Entra nel diario solo con "Termina".
45. **Diario**: in `allenamenti[]` i campi `previste` (per il riassunto) e `segnaGiorno` (eliminando la seduta, il giorno torna libero).
46. **Fotografia del pasto**: una registrazione porta anche `nome` e `valori { kcal, p, c, g, fibre, sale, kcalStimate, margineKcal, incompleti? }`, calcolati quando si segna il pasto (`fotografaPasto`). Modificare dopo una combo o un alimento non cambia i giorni già segnati.
47. **Giorno di allenamento**: `giorni[data].allenamento` vale `true`, `false` oppure `null`. Con `null` (non detto) decide il calendario delle sedute. L'obiettivo del giorno viene solo da `obiettivoGiorno`.
48. **Traguardo e mantenimento**: `percorso.traguardo` è un peso in kg oppure `null`; `percorso.deficit: 0` vuol dire mantenimento. Sotto IMC 18,5 nessun deficit; fra 18,5 e 25 al massimo il 10%; da 25 in su al massimo il 20%. Il limite si conta sul fabbisogno CALCOLATO e vale per la somma: quota di deficit più ritocchi del fabbisogno, proposti dall'app o scritti a mano. L'obiettivo non scende mai oltre, e quando il limite lo ferma l'app lo dice.
49. **Alimenti esclusi**: `percorso.esclusi` nasce vuoto; lo riempie chi usa l'app o il pacchetto personale.
50. **Pacchetto**: nei `dettagli` il campo facoltativo `soloIndicazione` segna i passi di cui la fonte dà l'indicazione ma non il motivo.
50.1. **Storico**: la prima riga di `percorso.modifiche`, scritta quando si impostano i dati iniziali, porta `iniziale: true`.

## I. Versione 0.2: assistente, piani, sincronizzazione

51. **Rete, solo a richiesta**: l'app resta completa senza rete. Due funzioni facoltative, spente finché chi usa l'app non le accende, parlano con l'esterno: l'assistente (`https://api.anthropic.com`) e la sincronizzazione (`https://api.dropboxapi.com`, `https://content.dropboxapi.com`). Sono le sole destinazioni ammesse dalla pagina. È una deroga dichiarata alla regola "nessuna risorsa dalla rete".
52. **Segreti**: la chiave dell'assistente e i gettoni di Dropbox stanno in localStorage in voci proprie (`<nome>-assistente`, `<nome>-dropbox`), mai dentro `dati`: non entrano in copie di sicurezza, esportazioni, pacchetti, sincronizzazione, né in messaggi d'errore.
53. **Settimane salvate**: `dati.settimana` resta la settimana tipo in uso. `dati.settimane` è l'elenco delle settimane salvate: `{ id, nome, origine: 'mia' | 'assistente' | 'professionista' | 'importata', giorni: { lun: {...}, ... dom: {...} }, nota, modificato, eliminato? }`. `dati.settimanaInUso` è l'id di quella da cui viene la settimana in uso, oppure `null`.
54. **Niente si perde sostituendo**: mettere in uso un'altra settimana salva prima quella corrente fra le salvate, se è cambiata. Un'importazione (di voci da file, da assistente, da pacchetto) non sovrascrive mai un alimento o una combo con valori diversi: aggiunge una voce nuova e lascia la vecchia. Unendo una copia di sicurezza e nella sincronizzazione vale la modifica più recente dello stesso record; se i valori sono diversi, la versione che perde va in archivio come "versione precedente" (punto 69). Eliminare un alimento, una combo o una settimana li sposta in archivio (`eliminato: true`) da cui si ripristinano.
55. **Piano di un professionista**: una settimana con `origine: 'professionista'` in uso sospende le proposte di taglio della verifica; l'app lo dice e rimanda a chi ha scritto il piano.
56. **Funzioni dei piani** (`src/31-piani.js`): `salvaSettimana(dati, { nome, origine, nota })` -> id; `nuovaSettimana(dati, { nome, origine, giorni, nota })` -> id (senza metterla in uso); `usaSettimana(dati, id)`; `archivia(dati, elenco, id)` e `ripristina(dati, elenco, id)` con `elenco` in `'alimenti' | 'combo' | 'settimane'`; `archiviati(dati, elenco)`.
57. **Moduli nuovi**: assistente `src/36-assistente.js` (motore) e `src/68-assistente.js` (fogli), prefisso `ass`; piani `src/31-piani.js` (motore) e `src/69-piani.js` (sezioni per Cibo), prefisso `piani`; sincronizzazione `src/38-dropbox.js` (motore) e `src/72-sincronizza.js` (sezione per Impostazioni), prefisso `sinc`; icone `src/52-icone.js`, funzione `icona(nome)`.
58. **Agganci**: `assApri({ scopo: 'pasto' | 'etichetta' | 'settimana', data, pasto })` apre l'assistente; `assSezione()` e `sincSezione()` restituiscono le sezioni per le Impostazioni; `pianiSezione()` e `pianiArchivio()` quelle per Cibo; `assAttivo()` dice se la chiave c'è.
59. **Avvertenza**: una scheda può avere il campo facoltativo `avvertenza`, una riga, dove la fonte limita o sconsiglia l'esercizio. La schermata la mostra sotto il nome.
59.1. **Rete e prove**: una prova ammette solo gli indirizzi del punto 51, la pagina del consenso di Dropbox e il collegamento alla Console, che chi usa l'app tocca. Solo `36-assistente.js` e `38-dropbox.js` chiamano la rete.
60. **Schede per gruppo**: oltre a `29-schede.js` ci sono i file `29-schede-<gruppo>.js`, che aggiungono le loro schede e registrano i loro esercizi nel catalogo. La build ordina i file per nome senza estensione.
61. **Carichi**: l'ultimo carico e il prossimo proposto compaiono dove compare un esercizio. I conti sono in `23-allenamento.js`, le parole in `64-palestra-carichi.js` (`palCarichi(id)`). Il passo dipende dall'attrezzo (`passoAttrezzo`), ed è provvisorio.
62. **Seduta libera**: le serie segnate dal registro rapido entrano in `allenamenti[]` con `seduta: 'libera'` e `rapida: true`, un record al giorno per dispositivo, `riserva: null`. Contano per i carichi; non per la settimana, la prossima seduta, il giorno di allenamento e le kcal (`delProgramma`). Se chi usa l'app dice che valgono come A o B, `seduta` cambia e il record conta come gli altri. Con una seduta guidata in corso che ha quell'esercizio, la serie entra lì.
63. **Sedute modificate**: in `dati.sedute` un record con `modificato` maggiore di 1 sostituisce la composizione di partenza. Serie, ripetizioni e riserva vengono sempre dalla fase. `versioni: [{ data, esercizi: [id] }]` tiene le composizioni di prima, anche quelle dell'altro dispositivo dopo un'unione; la partenza c'è sempre e non vi entra. Si cambia solo con `cambiaSeduta`.
64. **File della Palestra**: `64-palestra.js` schermata e schede, `64-palestra-carichi.js` carichi e registro rapido, `64-palestra-catalogo.js` ricerca e filtri, `65-palestra-seduta.js` seduta guidata e diario, `65-palestra-modelli.js` le due sedute e come si cambiano. Prefisso `pal` per tutti.

## J. Nome e ambienti

65. **Ambienti**: `dati.imp.ambienti = { cibo, palestra, percorso }`. Ogni valore è `null` (nessuno, l'identità di base) o un nome: `madia` o `maggese` per Cibo, `ripresa` per Palestra, `smalto` per Percorso. L'elenco è `AMBIENTI` in `30-archivio.js`; un valore che non è ammesso torna `null`. È una preferenza come le altre: sta nelle copie, unendo restano le mie, con "Sostituisci" entrano quelle del file.
66. **Nome di prima**: fino alla versione 0.1 l'app si chiamava "tappa" e quel nome stava nelle voci salvate. Al primo avvio le voci `tappa-*` di localStorage (dati, copie da parte, preferenze, i due segreti del punto 52) passano a `bis-*`: copia, rilettura, poi si toglie la vecchia. Il magazzino `tappa-magazzino` passa a `bis-magazzino` allo stesso modo. Dati rimasti sotto tutti e due i nomi si uniscono.
67. **File**: i tipi che l'app scrive e documenta sono `bis-pacchetto` e `bis-importazione`; continua ad accettare `tappa-pacchetto`, `tappa-importazione` e le copie con `app: 'tappa'`. Una versione 0.1 non legge le copie nuove: chi sincronizza più dispositivi li aggiorna tutti.

## K. Limiti e garanzie

68. **Tetto dell'obiettivo**: `limitiDeficit(dati, data).max` è l'unico massimo: 0 sotto IMC 18,5, 10% fino a 25, 20% da 25 in su o senza altezza. `kcalConDeficit` lo applica al fabbisogno calcolato; `limite: 'tetto'` dice che ha fermato l'obiettivo, `tettoDetto(dati, data)` lo scrive ("10%"). Vale anche con il piano di un professionista in uso, per il quale resta il punto 55.
69. **Versioni precedenti**: `unisciDati` conserva con `versioniPrecedenti` l'alimento o la combo che perde con valori diversi (`stessiValori`). Id `<id>-prima-<codice dei valori>`, nome con ", versione precedente", `eliminato: true`, il `modificato` che aveva. Una voce per ogni versione diversa: più dispositivi danno lo stesso id alla stessa versione. Non si conservano gli esempi mai toccati. `novitaUnione` dice quante.
70. **Combo in archivio ma prevista**: Oggi la mostra come prevista, con "(in archivio)", e "Come da piano" la segna. Si esclude solo una voce svuotata. Oggi e Cibo contano così le stesse kcal.
71. **"Sostituisci" con Dropbox collegato**: la sincronizzazione va in pausa prima di salvare (`sincFerma`) e il foglio lo dice. Annulla la fa ripartire, se era attiva.
72. **Indirizzo proprio**: se l'app gira in una cartella di un indirizzo http o https, le sezioni di assistente e sincronizzazione mostrano un avviso con "Ho capito" (`avvisoIndirizzo`) al posto dei comandi, prima di accettare chiave o collegamento. La risposta sta in localStorage alla voce `<nome>-indirizzo`, vale per tutte e due e per quel dispositivo; non entra nei dati.
73. **Copia di una settimana**: `pianiDuplica` tiene l'origine; si cambia da "Rinomina". La copia di un esempio è `mia`.
74. **Giorni sotto il minimo**: `pianiSottoMinimo(dati, giorni, data)` -> `{ quanti, vuoti, soglia }` e `pianiBassi(dati, giorni, data, professionista)` -> frase o testo vuoto. Contano i giorni con almeno un pasto e kcal note sotto `sogliaMinima`. Si leggono prima di mettere in uso una settimana: anteprime dell'assistente, del file e del pacchetto, elenco e foglio delle salvate. Per il piano di un professionista è sola informazione.
75. **Kcal massime**: `parametro('kcalMassime')`, 950 per 100 g. Oltre è un errore in `controllaAlimento`, quindi ovunque: a mano, da file, da etichetta, da foto.
76. **Copie da parte con il nome di prima**: se il posto è preso si prova l'altro; se sono presi tutti e due la copia resta dov'è e `datiDaParte` la elenca con le altre.

## L. Giudizi, carichi, settimane importate

77. **Prima della partenza**: `obiettivoGiorno(...).prima` è vero per i giorni prima di `percorso.inizio`. Una settimana iniziata a metà conta solo i giorni dalla partenza: medie di Cibo, sedute previste, resto della settimana, finestra della verifica. La tappa 1 comincia dal giorno d'inizio (`riassuntoTappa(...).dal`). Oggi e Cibo scrivono "prima della partenza". L'istruzione per l'assistente e il confronto fra due settimane usano una settimana intera (`settimanaPiena`).
78. **Un solo giudizio sulle kcal**: `giudizioKcal`, con il parametro `fasciaObiettivo { sotto: 0.10, sopra: 0.05 }`. Oggi, Cibo, Percorso e la verifica usano questo e le parole di `oggiScarto`. Cinque pasti segnati come da piano danno "come da piano", anche se il piano è scarso, con ", sotto il minimo" se lo è; quanto aggiungere lo dice Cibo.
79. **Una quota per giorno**: l'unica è l'obiettivo. Il resto della settimana sta nella "i". Accanto a un giudizio c'è sempre il numero, con "almeno" se è parziale.
80. **Settimane importate**: `ciboPreparaImportazione` non cambia mai la settimana in uso. La settimana del file entra in `settimane`; un file che nomina solo qualche pasto dà una copia di quella in uso con quei pasti cambiati. "Metti in uso" è un gesto a parte.
81. **Combo tolta dalla settimana**: campo facoltativo `tolta: { settimana: id | null, posti: [[giorno, pasto]] }` su una combo eliminata da Cibo. `ripristina` la rimette in quei posti se sono vuoti e se la settimana in uso è ancora quella, poi toglie il campo. Per questo eliminare una combo non crea più una copia della settimana.
82. **Che cosa si conta**: `DETTI_ESERCIZI` in `27-catalogo.js`, una riga per ogni esercizio del catalogo: `[conta, perLato, alias]`. `conta`: `manubrio` (kg di uno solo), `bilanciere` (sbarra compresa), `macchina`, `cavo`, `cavi` (kg di uno solo), `libero`. `perLato`: ripetizioni o secondi di un lato. `alias`: nomi d'uso corrente, solo per la ricerca. Un esercizio nuovo vi si aggiunge: una prova lo controlla.
83. **Ultimo carico**: a schermo conta anche la seduta in corso (`ultimoSegnato`); la proposta no.
84. **Proposta accettata**: la riga di `percorso.modifiche` porta `proposta: true`.
85. **Chiudere la seduta**: "Termina" sta in barra durante la seduta e nella schermata Palestra. La conferma dice quante serie vanno nel diario e che cosa resta fuori. Dopo l'ultima serie da fare il recupero non parte; un esercizio saltato non conta come da fare.
86. **Prima pesata**: impostando i dati iniziali il peso può valere come pesata di oggi (interruttore acceso, si può spegnere).
87. **Parametri nuovi**: `fasciaObiettivo`, `caricoPartenza`. `tolleranzaKcal` resta solo per la soglia minima.
