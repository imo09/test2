# bis - motori

Che cosa offrono i file da `src/21` a `src/25`. Funzioni globali e pure: leggono `dati` (forma in `contratti.md`, sezione D), non lo cambiano, non toccano la pagina. Quelle che restituiscono dati da salvare sono `fotografaPasto`, `cambiaPercorso`, `applicaProposta` e `modelliSeduta`. In fondo, la sezione J dice che cosa cambia per le schermate.

## A. Regole d'uso

1. **Date**: sempre testo `aaaa-mm-gg`. Oggi si ottiene con `giorno()` di `20-formati.js`.
2. **Numeri**: non arrotondati. Li arrotonda chi li mostra: `numero(t.kcal, 0)`.
3. **Dato mancante**: `null`, da mostrare come trattino. Per i totali si guarda anche `incompleti`: se contiene `'sale'`, il sale è solo una parte.
4. **Stima e margine**: ogni totale porta `quotaStimata` e `margine`, da 0 a 1. Esempio: `numero(t.quotaStimata * 100, 0) + '% stimato, margine ' + numero(t.margineKcal, 0) + ' kcal'`.
5. **Profilo incompleto**: senza peso, altezza o età `fabbisogno`, `obiettivoGiorno`, `rataSettimana` e `restoSettimana` restituiscono `null`; `soglieDelGiorno` lo fa solo senza peso. Va previsto.
6. **Proposte**: nessuna funzione cambia il piano. `verificaSettimanale` propone, un tocco accetta con `applicaProposta`, poi `salva()` e `disegna()`.
7. **Nomi globali**: i file si uniscono in un solo script. Non ridefinire i nomi elencati qui, né gli aiuti interni in fondo.

## B. Un esempio per schermata

```js
// Oggi
const oggi = giorno();
const t = totaleGiorno(D, oggi), o = obiettivoGiorno(D, oggi), resto = restoSettimana(D, oggi);
const s = soglieDelGiorno(D, oggi);
const stati = s && o ? confrontaSoglie(t, s, { obiettivo: o.kcal, parziale: !t.completo }) : null;
// t.pasti.pranzo.kcal, t.segnati, t.completo, o.kcal, o.allenamento, o.avviso, resto.testo, stati.p.stato
// segnare un pasto: si salva la registrazione con la sua fotografia
g.pasti.pranzo = fotografaPasto(D, oggi, 'pranzo', { stato: 'combo', combo: id });

// Cibo
const b = bilancioSettimana(D, oggi);              // b.giorni[0].previsto.kcal, b.giorniCompleti, b.mediaRegistrata
const scelte = comboProponibili(D, 'spuntino1');
const problemi = controllaAlimento(nuovo, D.alimenti);
const siSalva = !problemi.some(p => p.livello === 'errore');

// Palestra
const f = faseProgramma(D.percorso.inizio, oggi);
const seduta = modelliSeduta(f.settimana || 1, D.sedute).find(x => x.id === prossimaSeduta(D));
const carico = propostaCarico(D, seduta.esercizi[0]);   // il passo viene dall'attrezzo
const fine = riassuntoSeduta(allenamento, seduta);

// Percorso
const tappa = tappaCorrente(D, oggi), v = verificaSettimanale(D, oggi);
// v.testo, v.regola, v.fonte; se v.proposta c'è: pulsante con v.proposta.testo
D = applicaProposta(D, v.proposta);
```

## C. Parametri e date (`21-parametri.js`)

| Funzione | Restituisce |
|---|---|
| `PARAMETRI` | tutte le soglie: `{ valore, unita, fonte, provvisorio, nota }`; unità, provvisorio e nota sono facoltativi |
| `parametro('kcalPerKg')` | il valore; un nome sbagliato lancia un errore |
| `fonteParametro('kcalPerKg')` | la fonte |
| `spiegaFonte('sale', 'fibre')` | testo pronto per la "i": `Fonte: ...`, con "(provvisorio)" dove serve e le note |
| `GIORNI_SETTIMANA` | `['lun', ... 'dom']`, le chiavi di `dati.settimana` |
| `dataValida(data)` | vero o falso |
| `piuGiorni(data, n)` | la data spostata di n giorni, anche negativi |
| `giorniFra(da, a)` | giorni interi |
| `giornoSettimana(data)`, `lunediDi(data)` | `'gio'`; il lunedì di quella settimana |

## D. Nutrizione (`22-nutrizione.js`)

Un **totale** è `{ kcal, p, c, g, fibre, sale, kcalStimate, quotaStimata, margineKcal, margine, incompleti, ignoti }`.

| Funzione | Restituisce |
|---|---|
| `valoriAlimento(alimento, grammi)` | totale |
| `totaleCombo(combo, dati.alimenti)` | totale; se c'è `stima` vale quella |
| `fotografaPasto(dati, data, pasto, registrazione)` | la registrazione completa da salvare, con `nome` e `valori` di quel momento; `null` senza registrazione |
| `totalePasto(dati, data, pasto)` | totale più `stato` (anche `'assente'`), `segnato`, `combo`, `nome`, `fotografato` |
| `totaleVoci(voci, dati.alimenti)` | totale di un pasto composto a mano, anche prima di salvarlo |
| `totaleGiorno(dati, data)` | totale più `pasti`, `segnati` (0-5), `completo` |
| `previstoGiorno(dati, data)` | totale della settimana tipo più `previsti` |
| `sommaTotali([totale, ...])` | totale |
| `fasciaKcal(obiettivo)`, `giudizioKcal(kcal, obiettivo)` | `{ min, max }`; `'sotto'`, `'dentro'` o `'sopra'`. Un solo giudizio per giorni, medie, settimana tipo e verifica |
| `settimanaPiena(dati, data)` | la data su cui giudicare una settimana tipo per intero: questa, o la prima tutta dentro il percorso |
| `soglieGiornaliere(peso, { altezza, obiettivo })` | `{ p, c, g, fibre, sale }` con `min` e `max` in grammi. Le schermate usano `soglieDelGiorno` |
| `pesoRiferimento(peso, altezza)` | il peso su cui si contano i grammi per chilo |
| `confrontaSoglie(totale, soglie, { obiettivo, parziale })` | per ogni valore `{ valore, min, max, stato }`. Stati: `sotto`, `dentro`, `avviso`, `sopra`, `incompleto`, `in corso` |
| `bilancioSettimana(dati, data)` | `{ lunedi, domenica, giorni, giorniCompleti, previsto, registrato, mediaRegistrata, differenza, misuraSufficiente }` |
| `settimanaTipo(dati, data)` | la settimana tipo rispetto all'obiettivo: `{ giorni, giorniPieni, pastiVuoti, media, obiettivo, differenza, stato, quotaStimata, margineKcal, contati }`; ogni giorno ha `prima, previsto, pieno, allenamento, obiettivo, stati`; `obiettivo` e `allenamento` sono quelli di `obiettivoGiorno` per quella data |
| `comboProponibili(dati, pasto)` | combo adatte, senza eliminate né escluse |
| `controllaAlimento(alimento, dati.alimenti)` | elenco di `{ campo, livello, testo }`; livello `errore` o `avviso` |
| `controllaCombo(combo, dati.alimenti, dati.combo, dati.percorso.esclusi)` | come sopra |
| `controllaImportazione({ alimenti, combo }, dati)` | `{ alimenti, combo, errori, avvisi }`, solo gli elementi con problemi |

Costanti: `NUTRIENTI`, `PASTI_GIORNO`, `TIPI_COMBO`, `REPARTI`, `FONTI_ALIMENTO`.

1. **Giorno completo**: cinque pasti segnati, anche saltati, con kcal note. Solo i giorni completi entrano nelle medie.
2. **Differenza della settimana**: registrato meno previsto negli stessi giorni completi, non sui sette.
3. **Margine**: i margini si sommano, come se gli errori andassero tutti dalla stessa parte. È una scelta prudente.
4. **Fotografia del pasto**: `{ stato, combo, voci, nome, valori }`, dove `valori` è `{ kcal, p, c, g, fibre, sale, kcalStimate, margineKcal }`. Se un valore manca è `null`; se manca del tutto o in parte il suo nome sta anche in `valori.incompleti`, che c'è solo in quel caso. `totalePasto` usa la fotografia se c'è: cambiare o eliminare combo e alimenti non tocca i giorni già segnati.
   - `fotografaPasto` scrive anche l'id della combo per lo stato `piano`.
   - `saltato` non ha fotografia. Una combo che non si trova resta senza.
   - Passarle un pasto già fotografato vuol dire segnarlo di nuovo: prende i valori di adesso. Per "Annulla" si rimette la registrazione di prima, senza ripassare di qui.
   - Un pasto senza fotografia, segnato prima che ci fosse, si calcola ancora con combo e alimenti di adesso.
5. **Alimenti e combo eliminati**: vanno marcati `eliminato`, non tolti: servono ai pasti senza fotografia. `controllaCombo` li ammette con un avviso se una combo li usa già, altrimenti dà errore.
6. **Settimana tipo**: le medie contano solo i giorni con cinque pasti scelti.
7. **Quota stimata**: contano le kcal degli alimenti di fonte `stima` (o senza fonte), delle combo a stima fissa e delle voci libere, qualunque fonte dichiarino. `etichetta` e `tabella` sono dati misurati, con il loro margine.
8. **Soglie**: i grammi per chilo si contano sul peso vero, ma non oltre un IMC di 25 per l'altezza. I minimi di proteine, carboidrati e grassi stanno sempre dentro l'obiettivo: se non ci stanno scende quello dei carboidrati.
9. **Sale**: fino a 5 g `dentro` (OMS), poi `avviso`, oltre 8 g `sopra` (scelta dell'app).

## E. Allenamento (`23-allenamento.js`)

| Funzione | Restituisce |
|---|---|
| `modelliSeduta(settimana, dati.sedute)` | seduta A e B nella forma di `dati.sedute`, con gli esercizi scelti da chi usa l'app e i numeri di quella settimana del programma |
| `calendarioSedute(sedute, settimana)` | `{ giorni: [{ giorno, seduta }], avviso }` per 2, 3 o 4 sedute |
| `faseProgramma(inizio, data)` | `{ stato, settimana, totale, fase, leggera, serieLeggere }`; `fase` ha `nome, serie, ripMin, ripMax, riserva, recupero, cardio, fonte` |
| `prossimaSeduta(dati)` | `'seduta-a'` o `'seduta-b'` |
| `allenamentoDelGiorno(dati, data)` | `{ allenamento, origine }`: se l'obiettivo comprende le kcal in più. Origine `'registro'` o `'calendario'` |
| `giornoAllenamento(dati, data)` | vero se ci si è allenati davvero: segnato vero nel giorno, o una seduta con serie nel diario |
| `propostaCarico(dati, esercizioDelModello, { passo, storico })` | `{ azione, carico, da, testo, fonte, data }`. Azioni: `aumenta`, `mantieni`, `ripetizioni`, `riduci`, `dati insufficienti` |
| `riassuntoSeduta(allenamento, modello)` | `{ data, serie, seriePreviste, quota, volume, ripetizioni, secondiTenuta, cardioMinuti, esercizi, saltati }` |
| `settimanaAllenamento(dati, data)` | `{ lunedi, svolte, previste, cardio: { minuti, min, max, testo, stato, salute } }` |
| `pianoSettimana(dati, data)` | `{ voci: [{ giorno, data, seduta, stato, allenamento }], prossima: { data, seduta }, avviso }`. Stati: `svolta`, `oggi`, `da fare` |
| `eTenuta(esercizio)` | vero per `plank` e `side-plank` |

1. **Tenute**: `ripMin`, `ripMax` e `rip` sono secondi. L'etichetta a schermo cambia con `eTenuta(id)`.
2. **Settimane del programma**: di calendario, da lunedì. La prima contiene la data d'inizio, anche se si parte di mercoledì.
3. **Solo cardio**: un allenamento con `seduta: null`, `serie: []` e `cardioMinuti`. Non dà le kcal in più.
4. **Passo dei carichi**: dipende dall'attrezzo (sezione L). La proposta guarda l'ultimo giorno con quell'esercizio, non l'ultima registrazione. Se il passo supera il 10% la proposta è di aggiungere ripetizioni.
5. **Settimana reale**: `calendarioSedute` è il modello, `pianoSettimana` lo adatta al diario. Le sedute saltate non si recuperano per forza: restano i giorni da oggi in poi, e l'alternanza riparte dall'ultima svolta.
6. **Quattro sedute**: entrano dalla nona settimana. Prima, a chi ne ha scelte 4 il calendario ne dà 3 e `avviso` dice da quando entra la quarta. I giorni sono lunedì, mercoledì, venerdì e sabato: un solo paio di giorni di fila.
7. **Settimana leggera**: `serieLeggere` è la metà arrotondata per eccesso. Con 3 serie sono 2, un terzo in meno: non scrivere "dimezzate".
8. **Cardio**: il massimo della fase è indicativo e nella fase 9-12 è `null`. Lo stato è solo `sotto` o `dentro`. A schermo si usa `cardio.testo` ("90-120 min", "almeno 200 min").
9. **Allenamento del giorno**: se `giorni[data].allenamento` è vero o falso vale quello; se è `null` o manca decide `pianoSettimana`. Per questo un giorno nuovo nasce con `null`, non con `false`.

## F. Percorso (`24-percorso.js`)

| Funzione | Restituisce |
|---|---|
| `pesoAttuale(dati, data)` | `{ valore, data, origine }` o `null` |
| `soglieDelGiorno(dati, data)` | le soglie per peso, altezza e obiettivo di quel giorno o `null` |
| `rapportoPeso(dati, data)` | `{ valore, classe }`: l'IMC e la classe `sottopeso`, `normopeso`, `sovrappeso`, `obesità`; o `null` |
| `limitiDeficit(dati, data)` | `{ min, max, classe, imc }`: quanto deficit si può scegliere |
| `deficitScelto(dati, data)` | la quota che vale davvero, dentro i limiti; 0 = mantenimento. Senza data usa l'ultima pesata |
| `andamento(dati, 'peso' oppure 'vita', da, a)` | `{ settimane: [{ lunedi, media, n }], pendenza, prima, ultima }` |
| `metabolismoBase(profilo, peso)`, `intervalloAltezza(profilo)` | kcal; `{ fabbisogno, dimagrimento }` con `min` e `max` |
| `fabbisogno(dati, data)` | `{ kcal, origine, base, calcolato }` o `null` |
| `confrontoFormule(dati, data)` | `{ formula, altezza: { min, max }, distanza, lontane }` o `null`: la formula per peso e la fascia per altezza |
| `sogliaMinima(dati, data)` | kcal |
| `tettoDetto(dati, data)` | `'10%'` o `'20%'`: di quanto l'obiettivo può stare al massimo sotto il fabbisogno calcolato |
| `kcalConDeficit(dati, data, quota)` | `{ kcal, voluto, soglia, tetto, limite }` o `null`: il conto senza allenamento, uno solo per tutti |
| `tappaCorrente(dati, data)` | `{ stato, settimana, lunedi, domenica, ciclo, periodo, settimanaPeriodo, settimanePeriodo, inizioCiclo, allaPausa, allenamento }` |
| `obiettivoGiorno(dati, data)` | `{ kcal, senzaExtra, fabbisogno, origineFabbisogno, quotaDeficit, deficit, extra, allenamento, origine, sogliaMinima, limitato, limite, periodo, prima, classe, imc, avviso }` o `null`; `prima`: il giorno viene prima della partenza |
| `rataSettimana(dati, oggi)` | `{ obiettivo, registrato, scarto, giorniIncompleti, giorniRestanti, rata, limitata }` o `null`. Non si mostra: a schermo c'è una quota sola per giorno, `obiettivoGiorno` |
| `restoSettimana(dati, data)` | `{ kcal, giorni, perGiorno, sottoSoglia, oltre, testo }` o `null` |
| `registroFra(dati, da, a)` | `{ giorni, completi, quota, media, mediaObiettivo, mediaExtra, quotaStimata, margine }` |
| `fabbisognoReale(dati, data)` | `{ kcal, conAllenamento, media, pendenza, margine, plausibile, mancano }` |
| `verificaSettimanale(dati, data)` | `{ verdetto, testo, regola, fonte, proposta, consigli, attesa, attesaPesate, incerta, mancano, promemoria, avviso, numeri }` |
| `avvisoGiorniBassi(dati, data)` | `{ giorni, testo }` o `null`: giorni completi dell'ultima settimana molto sotto il minimo |
| `applicaProposta(dati, proposta, data)` | una copia dei dati con la proposta dentro; con `data` aggiunge anche la riga allo storico, con `proposta: true` |
| `fabbisognoProposto(dati)` | la data della proposta da cui viene il fabbisogno in uso, o `null` |
| `cambiaPercorso(dati, { deficit, eta, ... }, data)` | una copia dei dati con i valori nuovi e una riga per ognuno in `percorso.modifiche`; le voci ammesse sono in `VOCI_PERCORSO` |
| `datiAllora(dati, data)` | i dati con deficit, fabbisogno, extra, sedute e traguardo di quel giorno, ricostruiti dallo storico |
| `attesaTaglio(dati, data)` | `{ giorni, pesate }` che mancano prima di poter togliere altre kcal |
| `ultimoRitocco(dati, data)` | data dell'ultimo cambio di deficit o fabbisogno, o `null` |
| `effettoDeficit(dati, quota, data)` | `{ kcal, quota, deficit, perdita, limitato, limite, sogliaMinima }` o `null`; `quota` è quella che vale davvero |
| `mediaMobile(dati, misura, da, a)` | `[{ data, valore, media }]`, media su 14 giorni |
| `riassuntoTappa(dati, settimana, oggi)` | `{ settimana, lunedi, domenica, quando, periodo, mantenimento, ciclo, fase, leggera, programmaFinito, peso, vita, registro, sedute, cardioMinuti, obiettivo, verifica }` o `null` |

1. **Fabbisogno**: è senza allenamento. Le kcal in più si aggiungono nei giorni di allenamento.
2. **Obiettivo**: `obiettivoGiorno` è l'unica fonte. Oggi, Cibo e Percorso mostrano `kcal` per la stessa data.
   - `origine` dice da dove viene l'allenamento (`registro`, `calendario`); `origineFabbisogno` se il fabbisogno è `tarato` o `calcolato`.
   - Una seduta saltata e non segnata lascia l'obiettivo che si era visto quel giorno. Se la si recupera un altro giorno della settimana, le kcal si spostano con lei.
   - Nel fabbisogno dalle pesate contano invece solo gli allenamenti fatti davvero.
3. **Peso e altezza**: sotto IMC 18,5 niente deficit, e l'obiettivo è almeno il fabbisogno calcolato. Fra 18,5 e 25 il deficit non supera il 10% e la verifica propone il mantenimento. Da 25 in su vale il deficit scelto, 10-20%. `avviso` è la frase da mostrare nei primi due casi, anche al mantenimento se il tetto ferma l'obiettivo; vuota negli altri.
4. **Mantenimento**: `percorso.deficit: 0`, sempre permesso. L'obiettivo è il fabbisogno, `periodo` è `'mantenimento'`, il ciclo non conta.
5. **Limiti dell'obiettivo**: mai sotto la soglia minima (75% del fabbisogno calcolato dalla formula, almeno 1.500 o 1.200 kcal) e mai oltre il deficit massimo sotto il fabbisogno calcolato: 10% nella norma di peso, 20% da IMC 25 in su. Il conto è sulla somma di quota di deficit e ritocchi del fabbisogno, proposti o scritti a mano: più proposte accettate di seguito non lo superano. `limite` dice chi ha fermato il deficit: `'soglia'` o `'tetto'`.
6. **Traguardo**: `percorso.traguardo` è un peso in kg, o `null`. Raggiunto, la verifica propone il mantenimento.
7. **Resto della settimana**: `giorni` comprende oggi finché la giornata è aperta; `perGiorno` è il totale di ognuno di quei giorni, compreso ciò che oggi si è già mangiato. Non scende mai sotto la soglia: uno sforamento più grande non si recupera, `sottoSoglia` è vero e `oltre` dice di quanto si resta sopra. Si può mostrare `testo` così com'è.
8. **Tappe**: 7 settimane di deficit e 1 di pausa, poi si ricomincia. In pausa l'obiettivo è il fabbisogno.
9. **Verdetti**, nell'ordine in cui si controllano: `sottopeso`, `non iniziato`, `sotto la soglia`, `traguardo`, `pausa`, `dati insufficienti`, `troppo veloce`, `mantenimento`, `in linea`, `controlla il registro` (giorni non completi), `troppe stime`, `sopra l'obiettivo`, `la vita cala`, `fermo`, `in aumento`.
10. **Proposte**: `tipo` è `deficit`, `fabbisogno`, `mantenimento` o `pausa`. Gli ultimi due portano il deficit a 0. Nella norma di peso ogni verdetto può portare la proposta di mantenimento, tranne `sotto la soglia` e `in aumento`.
11. **Ordine a peso fermo**: prima il registro (giorni completi, quota stimata, obiettivo rispettato), poi la vita, poi un taglio di 50-100 kcal.
12. **Troppe stime**: la prima volta il verdetto è `troppe stime`. Se la quota era già troppo alta una settimana prima, si dà il verdetto vero con la sua proposta: `incerta` è vero e `testo` dice di quante kcal può sbagliare.
13. **Al limite**: quando non si può togliere altro la proposta è una pausa e `consigli` elenca che cosa provare (porzioni, movimento).
14. **Periodo guardato**: ultime 4 settimane, senza uscire dal ciclo in corso. Dopo ogni pausa servono di nuovo 3 settimane di pesate.
15. **Data d'inizio**: con `inizio: null` l'obiettivo usa il deficit, ma non ci sono né tappe né fasi.
16. **Storico**: `percorso.modifiche` ha righe `{ data, cosa, da, a }`, dove `cosa` è una chiave di `VOCI_PERCORSO`. Due ritocchi della stessa voce nello stesso giorno restano una riga sola. Chi cambia una di quelle voci usa `cambiaPercorso`, poi `tocca`, `salva`, `disegna`.
17. **Passato**: obiettivi e verdetti dei giorni passati usano il piano di allora (`datiAllora`): un cambio di oggi non li riscrive.
18. **Un ritocco alla volta**: dopo un cambio di deficit o fabbisogno un altro taglio (o la pausa per peso fermo) aspetta 14 giorni e 2 pesate; allentare aspetta 7 giorni; il mantenimento non aspetta. `attesa` e `attesaPesate` dicono quanto manca. Se dopo l'ultimo ritocco il peso ha ripreso a scendere, non si propone altro.
19. **Giorni molto bassi**: `verifica.avviso` compare già al primo giorno completo sotto il 75% della soglia minima, anche se i pasti sono segnati come saltati.
20. **Proposta rimandata**: `percorso.rimandata` (data) nasconde la proposta fino alla tappa successiva. La scrive la schermata, il motore non la legge.

## G. Dati di esempio (`25-esempi.js`)

`PROFILO_NEUTRO`, `PERCORSO_PARTENZA`, `ALIMENTI_ESEMPIO` (14), `COMBO_ESEMPIO` (16), `SETTIMANA_ESEMPIO`, `SEDUTE_MODELLO`.

1. **Copia**: sono costanti condivise. Prima di metterle nei dati si copiano: `structuredClone(ALIMENTI_ESEMPIO)`.
2. **Inizio**: `PERCORSO_PARTENZA.inizio` è `null`, va scritto alla prima apertura. `traguardo` è `null`, `esclusi` è vuoto: li decide chi usa l'app.
3. **Fonte**: tutti gli alimenti di esempio sono `stima`. Usando solo quelli la quota stimata è del 100%.

## H. Parametri provvisori

Segnati `provvisorio: true`: sono scelte dell'app, o numeri che la fonte riferisce a un caso diverso. `spiegaFonte` lo dice accanto al numero.

1. **Alimenti**: margini per fonte (10, 15, 25%), kcal massime per 100 g (950), kcal delle fibre, scarto ammesso sulle kcal, tolleranze.
2. **Soglie**: proteine, carboidrati (il minimo di 2,3 g/kg è del libro, il massimo no), grassi, sale oltre 8 g.
3. **Fabbisogno**: coefficienti di vita quotidiana, quota della soglia minima, 300 kcal per l'allenamento, deficit massimo nella norma.
4. **Percorso**: durata del ciclo (7 settimane più 1), attesa fra due tagli, tendenza e giorni completi, calo minimo e massimo, calo della vita.
4.1. **Fascia attorno all'obiettivo**: `fasciaObiettivo`, 10% sotto e 5% sopra. È stretta sopra perché di lì si perde il deficit, larga sotto perché chi mangia come da piano sta spesso un poco sotto; al minimo pensa la soglia minima.
5. **Allenamento**: carico da cui partono più e meno (`caricoPartenza`), numeri delle fasi, giorni delle sedute, quota della settimana leggera, durata delle tenute, passo dei carichi.

## I. Aiuti interni

Da non ridefinire: `FASI_PROGRAMMA`, `numeroGiorno`, `eNumero`, `margineFonte`, `conQuote`, `totaleVuoto`, `totaleDa`, `totaleIgnoto`, `trovaRecord`, `valoriDi`, `comboPrevista`, `comboEsclusa`, `kcalDaMacro`, `kcalVicine`, `controllaKcal`, `controllaValori`, `nomeUguale`, `improntaCombo`, `COMPOSIZIONE_SEDUTE`, `ESERCIZI_A_TENUTA`, `numeroSettimana`, `numeriFase`, `diarioAllenamenti`, `conSerie`, `traLimiti`, `sessoDi`, `deficitScelto`, `extraScelto`, `finestraVerifica`, `promemoriaTappa`, `VOCI_PERCORSO`, `stessoValore`, `leggiGiorno`, `GIORNI_CONTATI`, `FONTE_PROGRAMMA`, `contoPasto`, `haFotografia`, `totaleFotografato`, `riferimentoDi`, `avvisoPeso`, `quotaDetta`, `ultimoGiornoChiuso`, `troppeStime`, `stimeAncheUnaSettimanaFa`, `attesaPer`.

## J. Cosa è cambiato per le schermate

### Per tutte

1. **`giorni[data].allenamento`** nasce `null`, non `false`: `false` vuol dire "oggi non mi alleno" e toglie le kcal della seduta. Vale per ogni punto che crea un giorno o completa i dati letti.
2. **Obiettivo**: si legge solo da `obiettivoGiorno`. Il campo `origine` ora parla dell'allenamento; quello del fabbisogno si chiama `origineFabbisogno`.
3. **Fonti nella "i"**: `spiegaFonte('chiave', ...)`. I numeri nei testi si leggono da `parametro`, non si scrivono a mano.
4. **Limiti dei campi**: `parametro('limitiCampi')` ha `eta`, `altezza`, `peso`, `vita`, `fabbisogno`, `extra`, uguali in ogni foglio.

### Oggi

1. **Segnare un pasto**: passare sempre da `fotografaPasto` prima di salvare, per piano, altra combo e "a modo mio". "Annulla" rimette la registrazione di prima.
2. **Mostrare un pasto segnato**: `totalePasto(...).nome` al posto del nome della combo di adesso.
3. **Fino a domenica**: usare `restoSettimana(...)` e il suo `testo`. Il conto fatto a mano nella schermata va tolto.
4. **Interruttore dell'allenamento**: acceso secondo `obiettivoGiorno(...).allenamento`; toccandolo si scrive vero o falso. Con `origine: 'calendario'` si può dire "con la seduta di oggi".
5. **Avvisi**: `obiettivoGiorno(...).avviso` se non è vuoto; `avvisoGiorniBassi(D, oggi)` se non è `null`.
6. **Pasto composto**: il totale mentre si scrive è `totaleVoci(voci, D.alimenti)`.
7. **Parole**: `periodo` può essere `'mantenimento'`.

### Cibo

1. **Obiettivo dei giorni**: `settimanaTipo` dà già gli stessi numeri di Oggi, compresi i giorni segnati a mano, la pausa e il mantenimento.
2. **Modificare una combo o un alimento**: vale da lì in poi; i pasti già fotografati non cambiano. Va corretto l'aiuto che dice il contrario.
3. **Alimenti con `nota`**: mostrarla nella scheda dell'alimento.
4. **Istruzione per la settimana**: dare all'assistente anche `sogliaMinima` ("nessun giorno sotto") e `soglieDelGiorno`.
5. **Sale**: la soglia è 5 g (OMS).

### Palestra

1. **Cardio**: `cardio.testo` al posto di minimo e massimo, perché il massimo può essere `null`. Non esiste più lo stato `sopra`.
2. **Quattro sedute**: prima della nona settimana il calendario ne dà 3; mostrare `avviso`.
3. **Settimana leggera**: "2 serie invece di 3", non "serie dimezzate".
4. **Approfondimenti del pacchetto**: un dettaglio con `soloIndicazione: true` ripete che cosa fare, non spiega il perché. Va presentato con un'etichetta diversa, o senza il titolo del perché.
5. **Fine seduta**: continua a scrivere `allenamento: true`. Eliminando la seduta si torna a `null`, non a `false`.

### Percorso

1. **Verdetti nuovi** da aggiungere alla tabella delle parole: `sottopeso`, `traguardo`, `mantenimento`, `troppe stime`. Senza, la schermata si ferma con un errore.
2. **Taratura**: il cursore va da `limitiDeficit(D, oggi).min` a `.max`, più una scelta "Mantenimento" che scrive `deficit: 0`. Con `classe: 'sottopeso'` niente cursore, solo l'avviso. `effettoDeficit(...).limite` dice se ha fermato la soglia o il tetto (`limitiDeficit(...).max`).
3. **Traguardo**: campo nuovo facoltativo, si cambia con `cambiaPercorso(D, { traguardo: 85 }, oggi)`. Serve anche il suo nome nello storico.
4. **Verifica**: mostrare `consigli` come elenco e `avviso.testo` quando c'è. Con `incerta` il testo dichiara già l'incertezza. La proposta di tipo `pausa` si accetta come le altre; per ripartire si sceglie di nuovo il deficit in Taratura.
5. **Proposta con deficit di partenza**: `da` è il valore scritto nei dati, anche se quello che vale davvero è più basso.
6. **Tappe**: con `mantenimento: true` non scrivere "in deficit".
7. **Fabbisogno**: se `confrontoFormule(D, oggi).lontane` è vero, mostrare la fascia per altezza accanto alla formula e dire che è un secondo parere.
8. **Vita quotidiana**: i tre valori sono in `parametro('vitaQuotidiana')`.
9. **Aiuti da correggere**: attesa fra due tagli (14 giorni e 2 pesate), soglia minima sul fabbisogno calcolato, 0% ammesso.

## K. Piani (`31-piani.js`)

Le settimane salvate e l'archivio (contratti 53-56). A differenza degli altri motori, le funzioni che cambiano qualcosa scrivono dentro `dati`, perché molte restituiscono un id. Toccano solo i campi in cima, mai gli elenchi o i record che c'erano: per Annulla basta una copia in superficie.

```js
const prima = D;
D = { ...D };
const id = nuovaSettimana(D, { nome: 'Piano di marzo', origine: 'professionista', giorni });
usaSettimana(D, id);
salva(); disegna();
offriAnnulla('Settimana in uso', prima, 'Non più annullabile');
```

| Funzione | Che cosa fa |
|---|---|
| `nuovaSettimana(dati, { nome, origine, giorni, nota })` | la aggiunge alle salvate, senza metterla in uso; restituisce l'id. Stessi posti e stessa origine di una salvata: restituisce quella |
| `salvaSettimana(dati, { nome, origine, nota })` | salva quella in uso e restituisce l'id. Senza origine vale quella della settimana da cui viene |
| `usaSettimana(dati, id)` | salva quella di adesso se nessuna salvata ha gli stessi posti, poi mette in uso l'altra. Restituisce `dati` |
| `pianiStato(dati)` | `{ vuota, inUso, salvata, cambiata }` |
| `pianoDelProfessionista(dati)` | vero se la settimana in uso viene da un professionista, anche ritoccata |
| `pianiRinomina(dati, id, { nome, origine, nota })`, `pianiDuplica(dati, id, nome)` | cambia i dati di una salvata, mai i suoi posti; ne fa una copia, con la stessa origine, e ne restituisce l'id |
| `pianiConti(dati, giorni, data)` | i conti di `settimanaTipo` per una settimana qualsiasi |
| `pianiSottoMinimo(dati, giorni, data)`, `pianiBassi(dati, giorni, data, professionista)` | `{ quanti, vuoti, soglia }`: i giorni sotto la soglia minima; la frase che lo dice, o testo vuoto |
| `pianiConfronta(dati, a, b, data)` | `{ a, b, differenza, uguali, pasti }`; `null` al posto di un id vuol dire quella in uso adesso |
| `pianiPosto(dati, giorni, 'lun', 'pranzo')` | `{ id, nome, kcal, archiviata }` o `null` se vuoto |
| `pianiOrfani(dati)` | `{ combo, alimenti }` che nessuna settimana usa. Non toglie nulla |
| `archivia(dati, elenco, id)`, `ripristina(dati, elenco, id)` | `elenco`: `'alimenti'`, `'combo'`, `'settimane'`. Restituiscono `dati` |
| `pianiPostiLiberi(dati, 'combo', id)` | i posti che una combo in archivio riprenderebbe con `ripristina` |
| `archiviati(dati, elenco)` | i record in archivio, dall'ultimo |
| `pianiSvuota(dati)` | svuota l'archivio: `{ tolti, restano }` |

1. **Archivio**: è `eliminato: true`, come per ogni record. Un elemento eliminato resta intero, quindi chi elimina come prima lo sta già archiviando. Resta anche dove è usato.
2. **Svuotare**: resta ciò che è ancora nominato da una settimana, dal registro o da una combo. Di ciò che va via restano id, momento e `svuotato: true`, perché un altro dispositivo non lo riporti. Se di là serve ancora, l'unione lo rimette in archivio intero.
3. **Dati vecchi**: `controlla` mette la settimana in uso fra le salvate, con il nome "La mia settimana" o "Settimana di esempio".
4. **Unione**: la settimana in uso è la più recente. L'altra, se è diversa, entra fra le salvate; se è la stessa ritoccata (almeno metà dei posti uguali) va in archivio come "versione precedente", una sola per settimana. Due dispositivi che ritoccano la stessa settimana senza sincronizzarsi conservano quindi solo l'ultima versione sostituita.
5. **Pacchetto**: `senzaSovrascrivere` (`30-archivio.js`) fa entrare come voci nuove alimenti, combo e settimane con valori diversi. La copia di sicurezza e la sincronizzazione invece seguono la modifica più recente dello stesso record; se i valori sono diversi, `versioniPrecedenti` mette in archivio la versione che perde, una voce per ogni versione, e `novitaUnione` dice quante.
6. **Schermata**: `pianiSezione()` e `pianiArchivio()` in `69-piani.js` restituiscono le due sezioni per Cibo.

## L. Carichi e sedute modificate (`23-allenamento.js`)

| Funzione | Restituisce |
|---|---|
| `ultimoSegnato(dati, esercizio, storico)` | `{ data, serie, carico, rip, inCorso }`: l'ultima volta, seduta aperta compresa; `null` se mai. Le proposte guardano solo il diario |
| `serieInCorso(dati, esercizio)` | le serie di quell'esercizio nella seduta aperta |
| `caricoPartenza(esercizio)` | da dove partono più e meno se il campo è vuoto (provvisorio) |
| `dettiEsercizio(id)` (`27-catalogo.js`) | `{ conta, unita, perLato, alias }` |
| `ultimoCarico(dati, esercizio)` | l'ultimo giorno in cui lo si è fatto, o `null` |
| `storicoEsercizio(dati, esercizio)` | tutti quei giorni, dal più vecchio |
| `storiciEsercizi(dati)` | una `Map` da id a storico, con una lettura sola del diario: per gli elenchi lunghi |
| `primatoCarico(storico)` | `{ data, carico, rip }` o `null` |
| `passoAttrezzo(esercizio)` | di quanti kg si muove il carico: manubri 1, bilanciere e cavi 2,5, macchina 5 (provvisorio) |
| `senzaCarico(esercizio)` | vero per corpo libero, sbarra e ruota |
| `famigliaAttrezzo(id)` (`27-catalogo.js`) | `manubri`, `bilanciere`, `cavi`, `macchina`, `corpo libero`, o `null` |
| `modelloEsercizio(esercizio, settimana)` | serie, ripetizioni, riserva e recupero che la fase chiede a un esercizio qualsiasi |
| `eserciziSeduta(dati.sedute, id)`, `sedutaCambiata(dati.sedute, id)` | gli id in ordine; vero se non è quella di partenza |
| `cambiaSeduta(dati.sedute, id, esercizi, data)` | l'elenco nuovo delle sedute, con la composizione di prima fra le `versioni`; lo stesso elenco se non cambia nulla |
| `delProgramma(allenamento)` | vero se ha serie e non è una seduta libera |

1. **Un giorno dello storico**: `{ data, serie, carico, rip, ripMax, volume, allenamenti }`. `carico` è il più alto del giorno, `rip` le ripetizioni dell'ultima serie a quel carico, `ripMax` le più alte. Più sedute nello stesso giorno fanno un giorno solo.
2. **Senza peso**: `carico` è `null` e contano ripetizioni o secondi.
3. **Primato**: il carico più alto, a pari carico le più ripetizioni, la prima volta. Non è un massimale stimato.
4. **A metà giornata**: con una serie sola segnata oggi la proposta non cambia ancora; ci pensa `palCarichi`.
