# Sincronizzazione con Dropbox

Facoltativa e spenta finché chi usa l'app non la collega. Vale insieme a `contratti.md` (punti 14, 51, 52, 57, 58).

## A. Che cosa viaggia

1. **Un file solo**, `dati.json`, nella cartella dell'app sul Dropbox di chi la usa. È una copia di sicurezza normale: si legge anche fuori dall'app e si importa da Impostazioni, Dati.
2. **Viaggiano** tutti i `dati` dell'app: alimenti, combo, settimana tipo, registro, allenamenti, profilo, percorso, eliminati compresi.
3. **Restano su ogni dispositivo** le preferenze (`imp`), la seduta aperta (`sedutaInCorso`, che viaggia quando entra nel diario), le schede e le foto del pacchetto.
4. **Mai nel file** la chiave dell'assistente e i gettoni di Dropbox: stanno in voci proprie di localStorage e non entrano nemmeno negli errori. Una prova lo controlla.

## B. Come funziona un giro

1. Si chiede la revisione del file. Se il file e i dati di qui sono quelli dell'ultimo giro, è finita: una richiesta sola.
2. Si scarica il file e si unisce record per record con `unisciDati`, lo stesso modulo di "Unisci". Un alimento o una combo sostituiti da valori diversi vanno in archivio come "versione precedente"; il riepilogo delle novità dice quanti.
3. Se l'unione cambia i dati di qui, si salva e l'avviso offre Annulla.
4. Se al file manca qualcosa, si carica, ma solo se la revisione è ancora quella scaricata. Altrimenti ha scritto un altro dispositivo: si riparte dal punto 1, al massimo cinque volte, poi si riprova più tardi.
5. A parità di momento di modifica nel file resta ciò che c'era: due dispositivi non si rimandano la stessa cosa.

| Situazione | Che cosa succede |
|---|---|
| Prima unione su un dispositivo | anteprima di ciò che entra; dopo il sì si esporta una copia e si unisce. Se non entra nulla non si chiede niente |
| Annulla dopo una novità | tornano i dati di prima e la sincronizzazione va in pausa: riprende con "Sincronizza ora", che mostra di nuovo l'anteprima |
| "Sostituisci" da una copia | la sincronizzazione va in pausa, e il foglio lo dice prima. Annulla la fa ripartire, se era attiva; altrimenti riprende con "Sincronizza ora" |
| Foglio aperto | i dati non cambiano sotto un foglio: il giro aspetta |
| Senza rete | nessun avviso: la sezione dice "In attesa di rete" e si riparte da soli quando torna |
| File illeggibile | il suo contenuto si salva, così com'è, in `dati-illeggibili-<data>.json` nella stessa cartella; poi si scrive un `dati.json` buono |
| Dati di una versione più nuova | non si scrive nulla: si chiede di aggiornare l'app |
| Collegamento scaduto o revocato | i gettoni si tolgono, la sezione lo dice e offre di ricollegare |
| Scollega | via i gettoni da qui, poi si chiede a Dropbox di annullarli. I dati restano da tutte e due le parti |

6. **Quando**: all'apertura, 8 secondi dopo l'ultimo salvataggio (o subito, se si lascia l'app), al ritorno in primo piano, al ritorno della rete, con "Sincronizza ora".
7. **Pacchetto personale**: "Prendi il pacchetto da Dropbox" cerca nella cartella dell'app un file `.json` con "pacchetto" nel nome, il più recente, e lo passa alla stessa anteprima dell'importazione da file.

## C. Creare l'app su Dropbox (una volta sola)

Prima di tutto l'indirizzo: l'app va pubblicata su un sottodominio suo, non in una cartella di un indirizzo condiviso con altre pagine, che potrebbero leggere dati e gettoni. Finché non è così la sincronizzazione non va accesa; la sezione lo dice prima di offrire il collegamento.

1. Apri `https://www.dropbox.com/developers/apps`, entra con il tuo account e scegli **Create app**.
2. Scegli **Scoped access**, poi **App folder**: l'app vedrà solo la propria cartella. Dai un nome, che sarà anche quello della cartella.
3. Nella scheda **Permissions** accendi `files.metadata.read`, `files.content.read` e `files.content.write`, poi **Submit**. Va fatto prima di collegare un dispositivo: un permesso aggiunto dopo vale solo ricollegando.
4. Nella scheda **Settings**, alla voce **Redirect URIs**, aggiungi l'indirizzo dove l'app è pubblicata, identico a come si apre: con `https`, con la barra finale, senza `index.html`. Per provare sul computer si può aggiungere anche `http://localhost:8000/`.
5. Se compare la voce **Allow public clients (Implicit Grant & PKCE)**, lasciala su **Allow**.
6. Copia la **App key** in `versione.json`, campo `dropbox`. È un identificativo pubblico. L'**App secret** non serve: non copiarlo da nessuna parte.
7. Rifai la build e le prove, poi pubblica.
8. Su ogni dispositivo: Impostazioni, Dropbox, "Collega Dropbox".
9. Un'app nuova su Dropbox è in fase di sviluppo e accetta pochi account. Per farla usare ad altre persone, nella scheda Settings si chiede di alzare il limite.

Per il pacchetto personale: copia il file nella cartella dell'app, di solito dentro `Applicazioni` o `Apps`, con "pacchetto" nel nome.

## D. Che cosa serve dal resto dell'app

1. `versione.json`: campo `dropbox`, vuoto finché non c'è la chiave.
2. `build.mjs`: sostituisce `{{DROPBOX}}` con quel campo. La variabile d'ambiente `DROPBOX`, se c'è, ha la precedenza: la usano le prove.
3. `src/55-stato.js`: `salva()`, quando ha scritto, chiama `sincDopoSalvataggio()`.
4. `src/70-impostazioni.js`: `sincSezione()` fra le sezioni, e `anteprimaPacchetto(pacco)` come funzione a sé, usata sia da "Importa il pacchetto" sia da qui.
5. Una parte nuova dei dati viaggia da sola solo se la conoscono `unisciDati` e `novitaUnione` (`src/30-archivio.js`). Un campo che l'unione non conosce resta com'è su ogni dispositivo.

## E. Limiti dichiarati

1. L'unione lavora per record e per giorno interi: lo stesso giorno segnato su due dispositivi tiene la versione più recente.
2. "Più recente" si basa sull'orologio di ogni dispositivo: se uno è molto sbagliato vince o perde a torto.
3. Un'eliminazione fatta per errore arriva ovunque: la sincronizzazione non sostituisce la copia di sicurezza.
4. Dopo "Sostituisci" la sincronizzazione è in pausa; quando la si fa ripartire riunisce ciò che è su Dropbox. Per ripartire davvero da una copia: scollega tutti i dispositivi, elimina `dati.json`, importa, ricollega.
5. Ad app chiusa non si sincronizza nulla.
6. Il giro vero con Dropbox e il ritorno dal consenso nell'app installata sul telefono vanno provati a mano, dopo la pubblicazione.
