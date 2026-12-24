# giano 0.1.0 - handoff

24/12/2026. Prima versione installabile. Segue fabbrica 0.5.

## Stato

1. **Cosa c'è**: avvio e arresto automatici, registrazione a nastro, Momenti e urti, tasti volume, Clip, Salvati nella Galleria, doppia camera dove il telefono la offre, gestione del calore, avvio guidato, Guida, spiegazioni "i", splash, Diagnostica.
2. **Cosa manca per la 1.0**: gli esiti di `docs/prove.md`, il collaudo in auto, la taratura degli urti.
3. **Ordine di lavoro**: per scelta dell'autore si è andati dritti a un'app completa da provare. L'APK di prova della sezione P è diventato la schermata "Diagnostica e prove".

## Scelte tecniche

4. **Versioni**: Android Gradle Plugin 9.5.3, Gradle 9.9.4, Kotlin 2.4.21, Compose BOM 2026.12.00, CameraX 1.7.0. `minSdk` 34, `targetSdk` 36, `compileSdk` 37.2, richiesto da Compose.
5. **Orientamento del video**: si rilegge dalla gravità a ogni nuovo file e non si fissa all'avvio. Se il cavo si attacca prima di mettere il telefono sul supporto, si corregge da solo entro un minuto.
6. **H.265**: usato quando il telefono lo dichiara per la qualità scelta, altrimenti H.264.
7. **Assetti a scalare**: se il telefono rifiuta una configurazione, l'app prova la successiva: doppia, singola, H.264, Leggera. Lo dice a schermo.
8. **Sorveglianza**: se per 6 secondi non arrivano immagini, la registrazione va in pausa e riprova da sola.
9. **Dopo un arresto a mano**: l'avvio automatico tace finché auto o cavo non si scollegano. Senza questa regola ripartirebbe subito.
10. **Cavo attaccato dopo l'auto**: un piccolo servizio (`ServizioAttesa`) tiene sveglio giano per 10 minuti e parte appena arriva il cavo. Dopo resta la notifica da toccare. Non usa la fotocamera.
11. **Microfono spento**: non viene proprio aperto. Accenderlo in viaggio fa partire un file nuovo.
12. **Un Momento** può essere di due file: quello in corso e il precedente. Un secondo comando mentre il primo è in corso lo allunga. Nei 30 secondi dopo un urto conta solo un colpo 1,50 volte più forte.
13. **Permessi in più**: `WAKE_LOCK`, per non far addormentare il telefono a schermo spento, e `FOREGROUND_SERVICE_CONNECTED_DEVICE`, per l'attesa del cavo.
14. **Anteprima in viaggio**: nasconderla non tocca il video. Riaprirla fa riconfigurare la fotocamera: nel file può restare un breve buco, da misurare sul telefono. Una superficie chiesta e mai data bloccava il video: ora `Registratore` le dà un ricevitore a perdere.
15. **Attesa della prima immagine**: 12 secondi per ogni file nuovo, poi 6 tra un'immagine e l'altra.

## Regole di fabbrica

| Regola | Stato | Nota |
|---|---|---|
| R1 | sì | mai quando si registra subito |
| R2 | sì | splash e Impostazioni |
| R3 | sì | |
| R4 | sì | nessuna "i" in Viaggio |
| R5 | sì | un solo file di testi, `ui/Aiuto.kt` |
| R6 | sì | prova automatica |
| R7 | sì | prova automatica |
| R8 | sì | prova a 320, 360, 390 e 780 x 360 dp |
| R9 | deroga | senza rete: "Cerca una versione nuova" apre il browser |
| R10 | sì | ogni file non salvato viene detto |
| R11 | sì | `versionName` in `app/build.gradle.kts`, prova automatica |

## Deroghe alle Buone prassi

16. **B21, Cestino**: c'è "Annulla" per 6 secondi. Un video eliminato continuerebbe a occupare spazio.
17. **B22 e B23, backup**: i Salvati stanno già nella Galleria.
18. **B27, B29, B30, B33**: non si applicano a un'app nativa.

## Punti aperti alla 0.1, con l'opzione (a) già adottata

19. **Abitacolo** spento all'avvio, **microfono** spento all'avvio, limite del nastro solo in **spazio**, segno **Verderame**, **Volume giù** per il microfono.
20. **Repository**: il codice sta in `test2`, che è pubblica. Il documento prevede `giano`, privata.
21. **Documento di progetto**: non è stato copiato qui, resta all'autore.
22. **Marchio**: due metà dello stesso cerchio che guardano in direzioni opposte. È una proposta da confermare.
23. **Pagina delle versioni**: "Cerca una versione nuova" punta a `imo09/test2`. Va cambiata in `motore/Parametri.kt` se il codice si sposta.

## Scelte orizzontali

24. **Colori in un solo file con le coppie dichiarate**: la prova dei contrasti legge le stesse coppie usate a schermo.
25. **Registro tecnico copiabile**: utile per ogni app che si prova lontano da chi la sviluppa.
26. **Prova delle misure**: ogni schermata viene composta a tutte le larghezze e controllata per bordi e bersagli.
