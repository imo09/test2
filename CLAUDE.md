# giano

App Android nativa nautargo: il telefono come dashcam automatica.

## Prima di ogni sessione
1. Leggi l'ultimo handoff in docs/ e, se presente, docs/giano-istruzioni.md.
2. Leggi docs/prove.md prima di toccare fotocamera, Bluetooth, sensori o calore.
3. Regole comuni: github.com/imo09/fabbrica, linee-guida.md (versione 0.5).

## Come si lavora
- Fai solo ciò che la sessione chiede. Nessuna modifica non sollecitata.
- A parità di risultato, la soluzione con meno codice.
- Discuti e proponi prima; scrivi codice quando l'autore dice di procedere.
- Rispondi in italiano, per punti numerati e brevi. Spiega i termini tecnici
  con parole semplici. I passi a carico dell'autore vanno scritti uno per uno.
- Se un dato manca, dillo. Non inventare.

## Vincoli
- motore/ senza classi Android. Componenti Compose a livello di file.
- Tempi, soglie e misure solo in motore/Parametri.kt; colori solo in ui/Palette.kt.
- Niente decisioni che dipendono dal telefono senza un esito in docs/prove.md.
- Nessuna libreria di terzi nell'app. Nessuna chiave nel codice o nei commit.
- Niente permesso INTERNET prima della 1.1.
- Testi in italiano, senza lineetta lunga né punto mediano. "nautargo" sempre
  minuscolo e in grassetto a schermo.
- Contrasti: 4,50 testi, 3,00 segni, controllati da una prova.

## Comandi
- Prove: ./gradlew testDebugUnitTest
- Immagini delle schermate: ./gradlew testDebugUnitTest -Pschermate=cartella
- APK firmato: ./gradlew assembleRelease con GIANO_CHIAVE_FILE e GIANO_CHIAVE_PASSWORD
- Una versione nuova: alza versionName e versionCode in app/build.gradle.kts

## Fine sessione
- ./gradlew test verde prima di ogni commit su main.
- Aggiorna l'handoff in docs/: stato, scelte, deroghe, punti aperti,
  "Scelte orizzontali".
