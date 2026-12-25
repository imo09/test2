# bis

Un'app web per alimentazione e palestra in un solo percorso, di **nautargo**. È nata dal guscio di fabbrica 0.5 e ne conserva la dotazione minima (le Regole da R1 a R11 delle linee guida). Il patto fra i pezzi dell'app è in `docs/contratti.md`.

1. **Costruire**: `node build.mjs`. Nascono `index.html`, `sw.js` e `manifest.webmanifest`. Serve Node 20.11 o più recente, nient'altro.
2. **Guardare**: dalla cartella, `python3 -m http.server 8000`, poi `http://localhost:8000`.
3. **Provare**: `node prove/tutte.mjs` (vedi "Prove").
4. **Pubblicare**: vedi la sezione che segue.

## Pubblicare

1. **Che cosa**: `index.html`, `sw.js`, `manifest.webmanifest` e la cartella `icone/`. Ogni volta: cambia la versione in `versione.json` (l'unico punto in cui nome e versione si scrivono a mano), rifai la build, rifai le prove.
2. **Dove**: su un indirizzo tutto suo, cioè un sottodominio proprio, non in una cartella di un indirizzo condiviso con altre pagine. L'archivio del browser vale per tutto l'indirizzo: ogni pagina pubblicata lì accanto può leggere i dati dell'app, la chiave dell'assistente e il collegamento a Dropbox. La regola di sicurezza della pagina non lo impedisce, perché le altre pagine non la seguono.
3. **Finché non è così** assistente e sincronizzazione non vanno accesi. Se l'app gira in una cartella, le loro sezioni lo dicono prima di accettare chiave o collegamento.

## Aggiungere una schermata o una sotto-pagina

1. **Schermata**: una funzione che restituisce gli elementi da mostrare, più una riga in `VISTE` (`src/90-avvio.js`). Con `barra` e `icona` compare anche nella barra bassa.
2. **Sotto-pagina**: un collegamento a `#palestra/squat-manubrio` chiama `vistaPalestra('squat-manubrio')`; senza chiave la funzione riceve `undefined`. "Indietro" compare da solo e riporta alla schermata madre. Per un titolo proprio, in `VISTE` il campo `titolo` può essere una funzione della chiave. I livelli sono due: ciò che segue una seconda barra non arriva.
3. **Voce di aiuto**: una voce in `AIUTO` (`src/40-aiuto.js`) e nella schermata `info('chiave')`, con la chiave scritta per esteso. Accanto a un numero calcolato `info('chiave', () => 'frase')` legge il valore di adesso.
4. **Dopo ogni modifica ai dati**: aggiorna `modificato` del record o del giorno; se cambia profilo, percorso o settimana tipo chiama `tocca('profilo')`, `tocca('percorso')` o `tocca('settimana')`. Poi `salva()` e `disegna()`.
5. **Eliminare**: il record resta con `eliminato: true` e `modificato` nuovo. A schermo si mostrano solo i `vivi(elenco)`.

## Il patto sui dati

Impostazioni, copia di sicurezza, importazione e schede aperte insieme non sanno come sono fatti i dati dell'app. Chiedono a sei cose, tutte nella parte "forma dei dati" di `src/30-archivio.js`:

| Nome | Cosa deve fare |
|---|---|
| `PREFERENZE` | per ogni preferenza i valori ammessi, il primo è il predefinito. `tema`, `avvio` e `aiuti` sono della dotazione e restano |
| `controlla(dati)` | restituisce i dati completi; lancia un errore se non può usarli; conserva i campi che non conosce; mette le preferenze in `dati.imp` |
| `datiNuovi(conEsempi)` | i dati della prima apertura; con `false`, senza alimenti, combo e settimana di esempio (serve a chi ricomincia) |
| `riassuntoDati(dati)` | poche parole che dicono quanto c'è dentro, al massimo 24 caratteri: "12 giorni", cioè i giorni del registro |
| `unisciDati(miei, altri)` | i due insieme: vince la modifica più recente, eliminazioni comprese; un alimento o una combo che perde con altri valori va in archivio; le preferenze restano le mie; un valore di partenza non vince mai su una scelta |
| `novitaUnione(miei, altri)` | che cosa cambierebbe davvero l'unione, a parole; testo vuoto se non cambia nulla. Le preferenze diverse non contano |

Quattro aggiunte alla forma scritta nei contratti:

1. `dati.modificati` tiene il momento dell'ultima modifica di `profilo`, `percorso` e `settimana`, che non sono record (0 = mai toccati). Serve all'unione.
2. Un pasto `{ stato: 'piano' }` può avere anche `combo`: lo scrive l'unione, o "Togli i dati di esempio", quando la settimana tipo cambia, così il registro non cambia con lei.
3. Un pacchetto personale non dice quando sono stati scritti profilo, percorso e settimana: vale il `modificato` più recente dei suoi record.
4. Profilo e percorso si uniscono campo per campo. Per ogni campo conta il giorno del suo ultimo cambio in `percorso.modifiche`, o quello della parte se lo storico non lo racconta. La data d'inizio messa dall'app alla prima apertura cede a una scelta a mano; fra due messe dall'app vale la più vecchia. Gli storici si sommano, e un cambio del piano portato dall'unione vi aggiunge una riga.

La prova "le funzioni che descrivono i dati rispettano il loro patto" in `prove/motore.test.mjs` le controlla tutte; quelle in `prove/archivio-dati.test.mjs` controllano la forma dei dati.

## Cosa c'è dentro

| File | Cosa contiene | Di chi è |
|---|---|---|
| `versione.json` | nome, versione, descrizione | app |
| `build.mjs` | unisce i sorgenti e sostituisce i segnaposto | dotazione |
| `src/00-pagina.html` | scheletro, barre, schermata di avvio, codice che gira prima del primo disegno | dotazione |
| `src/10-stile.css` | caratteri, temi a ruoli, componenti, barra bassa | dotazione e app |
| `src/19-stile-ambienti.css` `53-ambienti.js` | ambienti a scelta per Cibo, Palestra e Percorso (`docs/interfaccia.md`, sezione G) | app |
| `src/20-formati.js` | numeri, importi, plurali, ora in formato italiano | dotazione |
| `src/21-...` `src/29-...` | motori, esempi, figura, catalogo e schede degli esercizi (vedi `docs/`) | app |
| `src/30-archivio.js` | forma dei dati e unione (app); lettura e scrittura con esito, copia di sicurezza (dotazione) | dotazione e app |
| `src/32-magazzino.js` | schede e foto del pacchetto personale, in IndexedDB | app |
| `src/34-pacchetto.js` | lettura e controllo del pacchetto personale | app |
| `src/40-aiuto.js` | unica fonte di testo per "i" e Guida | dotazione e app |
| `src/50-interfaccia.js` | avviso, striscia, "i", segmenti, interruttore, sezione, foglio | dotazione |
| `src/52-icone.js` | l'unico corredo di icone, e quali vanno nelle testate delle sezioni | dotazione e app |
| `src/55-stato.js` | dati in memoria, salvataggio, preferenze, schede aperte insieme | dotazione |
| `src/31-piani.js` `69-piani.js` | settimane salvate e archivio | app |
| `src/36-assistente.js` `68-assistente.js` | assistente, facoltativo (`docs/assistente.md`) | app |
| `src/38-dropbox.js` `72-sincronizza.js` | sincronizzazione, facoltativa (`docs/sincronizzazione.md`) | app |
| `src/60-...` `62-...` `64-...` `65-...` `66-...` | le quattro schermate; i file della Palestra sono al punto 64 dei contratti | app |
| `src/70-impostazioni.js` | Impostazioni, Guida, esporta e importa, pacchetto personale, dati di esempio | dotazione e app |
| `src/80-aggiornamento.js` | service worker e avviso di versione nuova | dotazione |
| `src/90-avvio.js` | percorsi, barra bassa, disegno, recupero, partenza | dotazione e app |
| `src/servizio/` | service worker e manifest, copiati dalla build | dotazione |
| `font/` `icone/` | caratteri (licenza OFL) e icone | dotazione e app |
| `prove/` | prove automatiche | dotazione e app |

## Come è scritto

1. JavaScript semplice, senza librerie. I file di `src/` sono script comuni: la build li mette in fila, in ordine di numero, in un'unica pagina. Un file può usare ciò che è definito in qualsiasi altro file; i numeri servono a leggerli nell'ordine giusto, dal motore all'avvio.
2. Dopo ogni modifica ai dati si chiamano `salva()` e `disegna()`: la prima scrive e dichiara l'esito, la seconda ricostruisce la schermata. Ciò che si sta scrivendo in un campo non si perde, purché il campo abbia un `id`.
3. I segnaposto `{{NOME}}`, `{{VERSIONE}}`, `{{DESCRIZIONE}}` si possono usare in qualsiasi file di `src/`: li sostituisce la build.
4. Ogni colore è una variabile a ruolo (`--testo`, `--carta`, `--accento`): nel codice e nello stile non si scrivono colori a mano, nemmeno con il nome o con `rgb()`, e non si attenua un testo con la trasparenza. Una prova lo controlla.
5. Le notizie brevi passano da `avviso()`, i guasti che riguardano i dati da `striscia()`, le scelte e i moduli da `finestra()`, il foglio unico dell'app (`docs/interfaccia.md`, sezione C), gli errori di un modulo si scrivono accanto al campo. Un avviso con un'azione ("Annulla") resta sempre per tutto il suo tempo.
6. Accanto ai controlli stanno solo etichette, pulsanti e collegamenti: niente didascalie fisse, la spiegazione va nella "i". Una prova lo controlla su ogni schermata.
7. Nessuna risorsa arriva dalla rete. Assistente e sincronizzazione, facoltativi e spenti in partenza, sono i soli a chiamare l'esterno (contratti, punto 51). La pagina dichiara una regola di sicurezza (CSP) che lascia eseguire solo il codice messo dalla build. Se l'app deve chiamare un servizio esterno, l'indirizzo va aggiunto a quella regola in `src/00-pagina.html` con la voce `connect-src`.

## Prove

`node prove/tutte.mjs` rifà la build ed esegue tutti i file `prove/*.test.mjs`: prima quelli senza browser, poi quelli a schermo.

| File | Di chi è | Cosa controlla |
|---|---|---|
| `motore.test.mjs` | dotazione | formati, archivio (salva, leggi, dati illeggibili, copie da parte che non si sovrascrivono, promemoria della copia, versione più nuova, archivio negato), copia di sicurezza, patto sui dati, ogni "i" ha la sua voce |
| `contrasti.test.mjs` | dotazione | le coppie colore-fondo dichiarate, nei due temi: 4,50 per i testi, 3,00 per segni e contorni; nessun colore scritto fuori dai ruoli, in nessun file di stile; nessuna ombra; gli ambienti almeno 4,50 |
| `regole.test.mjs` | dotazione | lineette e punto mediano, nome dello studio, versione in un solo punto, niente dalla rete, caratteri incorporati e con licenza, nessuna immagine o parola riservata nella repo, nella pagina costruita e nei messaggi dei commit da pubblicare, nessun nome globale doppio |
| `schermo.test.mjs` | dotazione | in un browser vero, a 320, 360, 390 e 1280 px, in chiaro e scuro: avvio, barra, Impostazioni, "i" e Guida, temi, avvisi, foglio, salvataggio, copia di sicurezza, ricarica a metà, due schede, dati illeggibili, senza rete, versione nuova |
| `archivio-dati.test.mjs` | app | forma dei dati, unione con eliminati e giorni, dati di esempio |
| `telefono-schermo.test.mjs` | app | a 320 e 360 px, con i caratteri al 100% e al 130%, tutte le schermate e i fogli: nessun testo sopra un altro, fuori dal riquadro o spezzato; la barra bassa porta sempre dove dice, da un sito, da un file e dentro un visualizzatore; ogni icona usata esiste |
| `nome-di-prima.test.mjs` | app | voci e file con il nome che l'app aveva prima, ambienti nei dati, nelle copie e nell'unione |
| `identita-schermo.test.mjs` | app | nome, marchio, forma; ambienti solo nella loro scheda; primo avvio con dati, segreti e magazzino di prima |
| `pacchetto.test.mjs` | app | pacchetti buoni e cattivi, magazzino che manca |
| `ossatura-schermo.test.mjs` | app | barra bassa, quattro percorsi, sotto-pagine, pacchetto personale, dati di esempio, magazzino assente |
| `carichi.test.mjs` | app | ultimo carico, storico, primato, passo, seduta libera, sedute modificate e loro unione |
| `assistente*.test.mjs`, `sincronizza*.test.mjs`, `piani*.test.mjs` | app | i tre moduli, senza richieste vere |
| `banco.mjs`, `carica.mjs` | dotazione | aiuti comuni delle prove, da usare anche nelle prove dell'app |

In ogni schermata che apre, una prova a schermo chiama `composta(p, 'nome')`: nessuno scorrimento laterale, bersagli di almeno 44 px, testi con contrasto di almeno 4,50 misurato sui colori davvero a schermo, nessuna didascalia fissa. Va chiamata anche nelle prove delle schermate nuove.

Le prove a schermo usano Playwright e un browser Chrome o Chromium, che non fanno parte dell'app. Se non sono fra i pacchetti del progetto si indicano così: `PLAYWRIGHT=/percorso/playwright/index.mjs CHROME=/percorso/chrome node prove/tutte.mjs`. Senza Playwright le prove a schermo falliscono dicendolo: non vengono saltate in silenzio. `node prove/tutte.mjs --veloci` esegue solo le prove senza browser.

La prova delle parole riservate (marche, dati di persone) legge un elenco che sta fuori dalla repo, una voce per riga: `../bis-riservati.txt`, oppure il file indicato con `RISERVATI=/percorso`. Se manca, controlla solo le immagini.

## Limiti dichiarati

1. L'archivio è `localStorage`: basta per i dati di testo (fino a un paio di megabyte). Schede e foto del pacchetto stanno in IndexedDB e non entrano nella copia di sicurezza: per riaverle si importa di nuovo il file del pacchetto. Oltre metà dello spazio dell'archivio, dati illeggibili non si possono mettere da parte: l'app lo dice e chiede di scaricarli prima di ricominciare. Le copie da parte sono al massimo due, più quelle rimaste con il nome che l'app aveva prima, e non si sovrascrivono: si tolgono dalle Impostazioni.
2. L'unione lavora per record e per giorno interi: se lo stesso giorno è stato segnato su due dispositivi vale il più recente, i pasti dell'altro si perdono.
3. L'archivio, in Cibo, tiene alimenti, combo e settimane eliminati, e le versioni sostituite da un'unione, finché non lo si svuota, e da lì tornano. Le sedute del diario e i pasti segnati no: passati i 6 secondi dell'avviso non si recuperano dall'app.
4. "Annulla" dopo un'importazione vale finché i dati non cambiano ancora; dopo, si torna indietro importando la copia che l'app esporta da sola prima di ogni importazione. Se il browser impedisce lo scaricamento di quella copia l'app non può saperlo.
5. Due schede aperte: vale l'ultimo salvataggio. Una scheda che non riesce a salvare tiene le sue modifiche e le unisce a quelle dell'altra; per le preferenze restano le sue.
6. Il promemoria della copia (B23) è un punto sull'ingranaggio: compare con almeno 7 giorni nel registro, dopo 30 giorni dall'ultima esportazione da questo dispositivo. L'esportazione è in JSON; il formato CSV non c'è (deroga a B24).
7. Il carattere è uno solo, con le cifre tabulari: i numeri in colonna sono allineati ovunque. È una deroga ai caratteri delle Buone prassi (B17): l'app ha un'identità propria, e i suoi caratteri, compresi quelli degli ambienti, hanno licenza libera e sono incorporati nella pagina.
8. Dopo una ricarica improvvisa si ritrovano i testi dei campi, non le altre scelte fatte in un foglio (segmenti, righe aggiunte o tolte).
9. La prova fisica su telefono (tocchi, tastiera, installazione) non è automatica: va fatta a mano alla prima versione di ogni app.
10. Le ricette, cioè le schede che spiegano da dove viene ogni pezzo e quali errori evita, stanno in fabbrica, nella cartella `ricette/`.
