# giano 0.2.0 - handoff

24/12/2026. Segue la prima prova sul Galaxy S24. Le scelte non citate restano quelle di `docs/handoff-0.1.md`.

## Stato

1. **Due video separati**: con l'abitacolo acceso ogni fotocamera scrive il suo file. La strada fino a 1080p, l'abitacolo a 720p e senza audio.
2. **Riquadro**: l'abitacolo si vede solo a schermo, in alto a destra, nello spazio libero fra avvisi e pulsanti. L'impostazione dell'angolo non c'è più.
3. **Clip**: strada e abitacolo dello stesso minuto stanno in una riga sola. Si guardano e si condividono uno alla volta, si salvano e si eliminano in coppia.
4. **Ore di guida**: calcolate sul peso misurato nell'ultimo viaggio. Prima del primo viaggio si usa la portata nominale per 1,50.
5. **Non ancora provato su un telefono**: due file insieme, riquadro, rotazione dell'anteprima. Vedi `docs/prove.md`.

## Scelte tecniche

6. **CameraX**: due casi d'uso distinti per fotocamera, senza composizione. L'anteprima arriva diretta dalla fotocamera: secondo il codice della libreria così non si deforma girando il telefono.
7. **Guasto dell'abitacolo**: se tace o viene rifiutato, il viaggio continua con la sola strada e lo dice a schermo. Un guasto della strada segue le regole di prima.
8. **Nomi dei file**: l'abitacolo aggiunge `_abitacolo` al nome della strada. I Recenti si cancellano a coppie.
9. **Qualità Alta con l'abitacolo**: la strada scende a Normale, perché con due fotocamere il 4K non è garantito.
10. **Riquadro disegnato dentro la schermata** (`EMBEDDED`): due superfici esterne sovrapposte possono coprirsi a caso.

## Regole di fabbrica

11. **R1-R11** e deroghe: come nella 0.1.

## Punti aperti

12. **Anteprima con la sola strada**: da verificare se si deforma girando il telefono. Con due fotocamere succedeva nella 0.1.0.
13. **Repository**: da questa versione il codice sta in `imo09/giano`, privata. Ogni etichetta `v...` pubblica lì l'APK firmato. `imo09/test2` resta come copia della partenza.
14. Restano aperti i punti da 19 a 22 della 0.1.

## Scelte orizzontali

15. **Stime corrette dai dati veri**: dove un'app promette durate o spazio, parte prudente e poi usa ciò che ha misurato.
