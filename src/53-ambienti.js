// AMBIENTI: l'aspetto che una scheda può prendere da un'altra identità (docs/interfaccia.md, sezione G). I valori ammessi stanno in AMBIENTI
// (30-archivio.js), la scelta in D.imp.ambienti, colori e caratteri in 19-stile-ambienti.css. Qui i fregi e il punto in cui si applicano.

const AMBIENTI_FREGI = {   // il marchio di ogni identità, su una griglia di 64
  madia: 'M9 11H55A4.5 4.5 0 0 1 55 20H9A4.5 4.5 0 0 1 9 11ZM9 25H55L50.5 54H40.5L32 41L23.5 54H13.5Z',
  maggese: 'M4 55C8 36 16 22 26 11H30C25 24 21 38 20 55ZM26 55L31 11H33L38 55ZM60 55C56 36 48 22 38 11H34C39 24 43 38 44 55Z',
  ripresa: 'M9 8H19V56H9ZM24 10L36.5 17.2V46.8L24 54ZM41 19.8L59 32L41 44.2Z',
  smalto: 'M6 6H27A21 21 0 0 1 6 27ZM58 6V27A21 21 0 0 1 37 6ZM58 58H37A21 21 0 0 1 58 37ZM6 58V37A21 21 0 0 1 27 58ZM32 20L44 32L32 44L20 32Z'
};
const AMBIENTI_NOMI = { cibo: 'Cibo', palestra: 'Palestra', percorso: 'Percorso' };

// ambienteDi('cibo') -> 'madia', oppure null: nessuno, o una schermata che resta sempre di base (Oggi, Impostazioni, Guida)
const ambienteDi = scheda => Object.hasOwn(AMBIENTI, scheda) && D.imp.ambienti[scheda] || null;

// ambienteMetti('cibo', chiave): lo chiama disegna(), a ogni schermata. Nelle sotto-pagine il titolo è lungo: il fregio non c'è.
function ambienteMetti(scheda, chiave) {
  const ambiente = ambienteDi(scheda), fregio = document.getElementById('fregio');
  for (const id of ['vista', 'titolo', 'fregio']) {
    const nodo = document.getElementById(id);
    if (ambiente) nodo.dataset.ambiente = ambiente; else delete nodo.dataset.ambiente;
  }
  fregio.hidden = !ambiente || !!chiave;
  const stampo = document.createElement('template');
  if (!fregio.hidden) stampo.innerHTML = `<svg viewBox="0 0 192 64">${[0, 64, 128].map(x => `<path transform="translate(${x} 0)" fill-rule="evenodd" d="${AMBIENTI_FREGI[ambiente]}"/>`).join('')}</svg>`;
  fregio.replaceChildren(stampo.content);
}

// Le scelte nelle Impostazioni, sezione Aspetto
function ambientiScelte() {
  const scelte = el('div.ambienti-scelte', {}, Object.entries(AMBIENTI).map(([scheda, ammessi]) => el('div', {}, el('span.etichetta', { testo: AMBIENTI_NOMI[scheda] }),
    segmenti('ambiente-' + scheda, 'Ambiente di ' + AMBIENTI_NOMI[scheda], ammessi.map(a => [a || 'nessuno', a ? a[0].toUpperCase() + a.slice(1) : 'Nessuno']), D.imp.ambienti[scheda] || 'nessuno',
      scelto => imposta('ambienti', { ...D.imp.ambienti, [scheda]: scelto === 'nessuno' ? null : scelto })))));
  for (const [scheda, ammessi] of Object.entries(AMBIENTI)) for (const a of ammessi) {   // accanto al nome un campione, così si sceglie prima di provare
    const campione = el('span.ambienti-campione', { 'aria-hidden': 'true', testo: 'Aa' });
    if (a) campione.dataset.ambiente = a;
    scelte.querySelector('#ambiente-' + scheda + '-' + (a || 'nessuno')).prepend(campione);
  }
  return scelte;
}
