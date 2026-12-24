# giano - installazione sul Galaxy S24

I nomi delle voci possono cambiare di poco fra le versioni di One UI.

## Installare

1. **Scarica** `giano.apk` sul telefono.
2. **Blocco automatico**: se Samsung impedisce l'installazione, apri Impostazioni, "Sicurezza e privacy", "Blocco automatico" e spegnilo. Dopo l'installazione puoi riaccenderlo.
3. **Tocca il file** e, quando Android lo chiede, consenti l'installazione da quella app (Chrome o Archivio).
4. **Avviso di Play Protect**: compare perché l'app non viene dallo store. Scegli di installare comunque.
5. **Apri giano** e segui i 9 passi dell'avvio guidato.

## Se "Appari sopra le altre app" è grigio

6. Impostazioni, "Applicazioni", giano, tre puntini in alto a destra, "Consenti impostazioni con limitazioni".
7. Torna in giano e tocca di nuovo "Concedi".

## Batteria

8. Impostazioni, "Applicazioni", giano, "Batteria", "Senza restrizioni".

## Routine Samsung, in alternativa ad "Appari sopra"

9. Impostazioni, "Modalità e routine", "Routine", segno più.
10. In "Se": dispositivo Bluetooth, la tua auto, collegato. Poi stato di ricarica, in carica.
11. In "Allora": apri un'app, giano.
12. In giano: Impostazioni, "Avvio automatico", "Routine Samsung".

## Aggiornare

13. Ogni versione firmata con la stessa chiave si installa sopra la precedente e conserva impostazioni e Recenti.
    Apri giano, Impostazioni, "Informazioni", "Cerca una versione nuova": si apre la pagina delle versioni su GitHub. Tocca `giano.apk` e installa.
    La repository è privata: la prima volta il browser del telefono chiede l'accesso a GitHub.
14. Se disinstalli giano, i Recenti spariscono. I Salvati restano nella Galleria.

## La chiave di firma

15. **Custodia**: il file `giano.keystore` e la sua parola d'ordine vanno tenuti in un posto sicuro, per esempio un gestore di password. Senza di loro non si possono fare aggiornamenti installabili sopra. Non vanno mai messi nel repository.
16. **Build su GitHub**: nel repository apri "Settings", "Secrets and variables", "Actions", "New repository secret" e crea:
    - `GIANO_CHIAVE_BASE64`: il contenuto del file, trasformato in testo con `base64 -w0 giano.keystore`;
    - `GIANO_CHIAVE_PASSWORD`: la parola d'ordine.
17. **Release**: con i due segreti presenti, un'etichetta come `v0.2.0` crea da sola la Release con l'APK.
