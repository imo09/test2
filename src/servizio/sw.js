// Service worker: l'app parte anche senza rete (Regola R9, Buona prassi B29).
// La memoria porta nome, versione e impronta del contenuto, scritti dalla build: a ogni pubblicazione questo file cambia,
// il browser se ne accorge e prepara la versione nuova accanto a quella in uso. La nuova entra solo quando l'app lo chiede
// (pulsante "Aggiorna") oppure quando l'app è stata chiusa del tutto: pagina e memoria restano sempre della stessa versione.
const MEMORIA = '{{NOME}}-{{VERSIONE}}-{{IMPRONTA}}';
const FILE = ['./', 'manifest.webmanifest', 'icone/icona.svg', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-maschera-512.png'];

// installazione: i file si leggono dalla rete saltando la copia del browser, così non entra una pagina vecchia (errore E1)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(MEMORIA).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))));
});
// attivazione: le memorie delle versioni precedenti si cancellano, comprese quelle con il nome che l'app aveva prima
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if ((k.startsWith('{{NOME}}-') || /^tappa-\d/.test(k)) && k !== MEMORIA) await caches.delete(k);
    await self.clients.claim();
  })());
});
// l'app ha toccato "Aggiorna": la versione nuova prende il posto della vecchia
self.addEventListener('message', e => { if (e.data === 'aggiorna') self.skipWaiting(); });
// richieste: prima la memoria, poi la rete; ogni apertura di pagina riceve la pagina in memoria
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r.mode === 'navigate' ? './' : r, { cacheName: MEMORIA, ignoreSearch: true }).then(m => m || fetch(r)));
});
