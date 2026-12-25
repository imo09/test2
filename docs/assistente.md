# bis - l'assistente

Facoltativo e spento finché non c'è una chiave (contratti, sezione I). Motore in `src/36-assistente.js`, fogli in `src/68-assistente.js`, stile in `src/17-stile-assistente.css`, aiuti in `src/46-aiuto-assistente.js`. Prove: `prove/assistente.test.mjs`, `prove/assistente-schermo.test.mjs`; nessuna fa richieste vere.

## A. Avere una chiave

1. Aprire la Console, `platform.claude.com`, ed entrare o creare un conto. È separata dall'app Claude.
2. Alla voce Billing aggiungere credito. Gli abbonamenti Max, Ultra e Team hanno un credito mensile per l'interfaccia: si collega dalle impostazioni dell'abbonamento, alla voce API credits.
3. Alla voce API keys, Create key: una chiave solo per questa app, con una scadenza. Si vede per intero una volta sola.
4. Nell'app: Impostazioni, Assistente, incollare, Salva la chiave, Prova.

## B. Agganci

| Funzione | Che cosa fa |
|---|---|
| `assAttivo()` | vero se la chiave c'è: i pulsanti si mostrano solo allora |
| `assApri({ scopo: 'pasto', data, pasto })` | foto e parole, stima, registro. Un giorno futuro diventa oggi |
| `assApri({ scopo: 'etichetta' })` | foto della tabella, alimento |
| `assApri({ scopo: 'settimana' })` | testo, foto o PDF, settimana nuova |
| `assSezione()` | la sezione per le Impostazioni |

Se un foglio è già aperto, `assApri` ne cambia il contenuto. Icone usate: `assistente`, `fotocamera`, `assGalleria`, `assFile`; se `ICONE` non le ha, le aggiunge il modulo.

## C. La chiave

1. Sta nella voce `<nome>-assistente` di localStorage, con modello e conto dei gettoni. Non passa mai da `dati`.
2. Il campo dove si incolla non ha un `id`, apposta: i testi dei campi con un `id` finiscono fra le bozze in sessionStorage.
3. Esce solo nell'intestazione `x-api-key`. I messaggi d'errore sono quelli di `ASS_ERRORI`: non riportano né l'errore del browser né il testo del servizio.
4. In localStorage la legge chiunque possa eseguire codice nella pagina: la difesa è la regola di sicurezza della pagina, che ammette solo il codice della build. Chi ha il telefono sbloccato può usarla.
5. **Indirizzo proprio**: l'archivio del browser vale per tutto l'indirizzo, e la regola della pagina non riguarda le altre. L'app va pubblicata su un sottodominio suo, non in una cartella di un indirizzo condiviso; finché non è così l'assistente non va acceso, e la sezione lo dice prima di accettare la chiave (`avvisoIndirizzo`).

## D. La richiesta

1. `POST https://api.anthropic.com/v1/messages`, versione `2026-10-21`, con l'intestazione che ammette le richieste dal browser.
2. **Dati strutturati**: si usa `output_config.format` con uno schema (`assSchema`), non uno strumento forzato. I modelli Sonnet 5.6, Opus 5.6 e Fable 5.2 rifiutano `tool_choice` di tipo `tool` e `any` con un errore 400.
3. **Schema**: ogni oggetto ha `additionalProperties: false` e tutti i campi richiesti; ciò che può mancare ammette `null`. Limiti numerici e `oneOf` non sono ammessi: i limiti li prova `assLeggi`. Al massimo 16 campi a scelta di tipo.
4. **Niente `temperature`**: questa versione dell'interfaccia la rifiuta.
5. `max_tokens` comprende il ragionamento del modello, sempre acceso nei modelli maggiori: per questo è largo.
6. **Che cosa esce**: foto ridisegnate a 1568 px in JPEG (perdono luogo e data), PDF così com'è, testo scritto, nome, marca e id degli alimenti in archivio, e per la settimana i tag esclusi. Per l'etichetta nulla dell'archivio. Mai profilo, peso, misure, registro.
7. **Istruzioni**: solo in `ASS_COMUNI` e `ASS_COMPITI`.

## E. La risposta

1. Vale solo se il modello si è fermato da sé (`end_turn`). A metà, rifiutata o fuori schema: errore a parole.
2. **Pasto**: ogni voce passa da `controllaAlimento` sui valori per 100 g; oltre 950 kcal per 100 g (`kcalMassime`, lo stesso limite di chi scrive a mano) o 5 kg si scarta. Un alimento in archivio porta i suoi valori. Nel registro entrano voci libere di fonte `stima`, anche quando i valori sono dell'archivio, perché la quantità è a occhio. Il margine è il più largo fra quello dell'app e quello dichiarato dall'assistente.
3. **Etichetta**: anteprima di `ciboAnteprima`. Se l'unico prodotto letto non ha kcal o un macronutriente, si apre il modulo dell'alimento con quel campo vuoto.
4. **Settimana**: l'anteprima dice quanti giorni stanno sotto la soglia minima (`pianiBassi`), come informazione. `ciboPreparaImportazione` su una settimana vuota, poi `nuovaSettimana` su una copia dei dati, con `origine: 'professionista'`. La settimana in uso cambia solo con "Mettila in uso" (`usaSettimana`).
5. **Niente si sostituisce** (`assSenzaSostituire`): stesso nome e stessi valori, si usa ciò che c'è; valori diversi, voce nuova con "(2)" nel nome. Una stima non affianca un alimento già in archivio.
6. **Tipi** (`assTipi`): una combo usata a pranzo e a cena diventa `libero`; in pasti di tipo diverso si sdoppia. Così nessun pasto del piano si perde.
7. I testi si inseriscono solo come testo.
