// STATO: i dati dell'app in memoria, il salvataggio con esito dichiarato (Regola R10) e le preferenze.

let D = null;            // tutti i dati (docs/contratti.md, sezione D). Si cambia D, poi si chiama salva() e disegna()
let salvatoAlle = null;  // momento dell'ultimo salvataggio riuscito, da mostrare nelle Impostazioni
let nonSalvato = false;  // l'ultimo salvataggio non è riuscito: in memoria c'è qualcosa che l'archivio non ha
let modifiche = 0;       // sale a ogni cambiamento dei dati, di questa scheda o di un'altra: serve a sapere se un "Annulla" è ancora valido

// salva() -> true o false. Se non riesce compare la striscia fissa, con il rimedio: esportare una copia.
function salva() {
  modifiche++;
  nonSalvato = !salvaArchivio(D);
  if (!nonSalvato) { salvatoAlle = Date.now(); togliStriscia(); if (typeof sincDopoSalvataggio === 'function') sincDopoSalvataggio(); return true; }
  striscia('Non salvato: esporta una copia.', [{ testo: 'Esporta', fai: () => esporta() },
    { testo: 'Riprova', fai: () => avviso(salva() ? 'Salvato' : 'Il salvataggio non riesce ancora') }], info('salvataggio'));
  return false;
}

// tocca('profilo'): da chiamare quando si cambia D.profilo, D.percorso o D.settimana, prima di salva(). Segna il momento, che serve all'unione.
// I record degli elenchi e i giorni hanno invece il loro campo "modificato".
function tocca(parte) { D.modificati[parte] = Date.now(); }

// imposta('tema', 'scuro'): cambia una preferenza, la salva, la applica e ridisegna
function imposta(nome, valore) {
  D.imp[nome] = valore;
  salva();
  applicaPreferenze();
  disegna();
}

// Applica le preferenze alla pagina e ne tiene la copia leggera che il codice in testa alla pagina legge prima del primo disegno (S2).
function applicaPreferenze() {
  try {
    localStorage.setItem('{{NOME}}-tema', D.imp.tema);
    localStorage.setItem('{{NOME}}-avvio', D.imp.avvio);
  } catch (e) { /* senza archivio le preferenze valgono finché l'app è aperta */ }
  applicaTema(D.imp.tema);
  document.documentElement.dataset.aiuti = D.imp.aiuti ? 'si' : 'no';
}

// Due schede aperte (errore E12): quando un'altra scheda salva, questa rilegge e ridisegna.
// Se però questa ha modifiche che non è riuscita a salvare, non le butta: le unisce a ciò che l'altra ha scritto.
// Se l'altra ha scritto dati che questa non sa leggere, questa riparte e lo dice con la schermata di recupero.
addEventListener('storage', evento => {
  if (evento.key !== CHIAVE_DATI || !D) return;
  const letto = leggiArchivio();
  if (letto.esito !== 'ok') { if (!nonSalvato) location.reload(); return; }
  D = nonSalvato ? unisciDati(D, letto.dati) : letto.dati;
  modifiche++;
  applicaPreferenze();
  disegna();
});

// Archiviazione protetta (S53): si chiede al browser, dove la prevede, di non cancellare i dati quando lo spazio scarseggia.
// È il browser a decidere; l'app non mostra l'esito, lo spiega la Guida.
function chiediProtezione() {
  try { navigator.storage.persist().catch(() => {}); } catch (e) { /* il browser non la prevede */ }
}
