// AGGIORNAMENTO (Regola R9): il service worker fa partire l'app senza rete; quando è pronta una versione nuova
// l'app lo dice con un avviso e il pulsante "Aggiorna". Prima di ricaricare salva.
// L'avviso dura 10 secondi e poi si toglie da solo: chi vuole rimandare non deve fare nulla. Il pulsante resta
// in fondo alle Impostazioni, e in ogni caso la versione nuova entra alla prossima apertura.

let aggiorna = null;   // quando una versione nuova è pronta: la funzione che ci passa

function servizio() {
  // dopo un aggiornamento chiesto da qui, la pagina ricaricata lo conferma
  try {
    if (sessionStorage.getItem('{{NOME}}-aggiornata')) { sessionStorage.removeItem('{{NOME}}-aggiornata'); avviso('Aggiornata alla versione {{VERSIONE}}'); }
  } catch (e) {}
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const sw = navigator.serviceWorker;

  // Quando la versione nuova prende il comando, la pagina si ricarica una volta (anche le altre schede aperte).
  // Alla primissima apertura il comando arriva senza che ci sia nulla da aggiornare: quella volta non si ricarica.
  let giaServita = !!sw.controller, ricaricata = false;
  // Una scheda con modifiche che non riesce a salvare non si ricarica: le perderebbe. Resta com'è, con la sua striscia.
  sw.addEventListener('controllerchange', () => {
    if (!giaServita) { giaServita = true; return; }
    if (ricaricata || (D && nonSalvato && !salva())) return;
    ricaricata = true;
    // Un foglio aperto si perderebbe, e con lui un "Annulla" o un "Riprendi" ancora a schermo: si ricarica appena non ce ne sono (R9).
    const quandoLibera = () => { if (document.querySelector('dialog[open], .avviso.con-azione')) setTimeout(quandoLibera, 400); else location.reload(); };
    quandoLibera();
  });

  // updateViaCache 'none': il file del service worker si chiede sempre alla rete, mai alla copia del browser (errore E1)
  sw.register('sw.js', { updateViaCache: 'none' }).then(registro => {
    let avvisoVersione = null;
    const pronta = nuova => {
      if (!nuova || !sw.controller) return;   // prima installazione: non c'è una versione vecchia da sostituire
      aggiorna = () => {
        if (D && !salva()) return;            // prima salva; se il salvataggio non riesce resta la striscia e non si ricarica
        document.getElementById('avvisi').replaceChildren();   // chi aggiorna non aspetta la scadenza degli avvisi
        try { sessionStorage.setItem('{{NOME}}-aggiornata', '1'); } catch (e) {}
        (registro.waiting || nuova).postMessage('aggiorna');   // la versione che aspetta adesso: se ne sono uscite due, è l'ultima
      };
      if (avvisoVersione) avvisoVersione.remove();              // un solo avviso di versione, anche se ne escono due di fila
      avvisoVersione = avviso('Nuova versione pronta', { durata: 10, azione: { testo: 'Aggiorna', fai: aggiorna } });
      if (D && location.hash === '#impostazioni') disegna();   // compare il pulsante in fondo alle Impostazioni
    };
    pronta(registro.waiting);   // una versione nuova aspettava già da una visita precedente
    registro.addEventListener('updatefound', () => {
      const nuova = registro.installing;
      nuova.addEventListener('statechange', () => { if (nuova.state === 'installed') pronta(nuova); });
    });
    // controlla anche ogni volta che l'app torna in primo piano
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') registro.update().catch(() => {}); });
  }).catch(() => { /* senza service worker l'app funziona lo stesso, solo non senza rete */ });
}
