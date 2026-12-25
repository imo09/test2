// IL CATALOGO: ricerca per nome, gruppo muscolare, attrezzo; i primi e "Altri N". Lo stesso pezzo serve per aggiungere un esercizio a una seduta.

const PAL_CATALOGO_PRIMI = 8;
const palFiltro = { testo: '', gruppo: '', attrezzo: '', tutti: false, attrezzi: false };   // com'è il catalogo adesso: non si salva
const palPronti = () => Object.values(ESERCIZI).filter(e => e.pronto);

const PAL_GRUPPI = ['gambe', 'glutei', 'polpacci', 'petto', 'schiena', 'spalle', 'braccia', 'addome'];   // l'ordine dei filtri è questo, sempre
const PAL_GRUPPI_DETTI = { gambe: 'cosce coscia', glutei: 'gluteo fianchi', polpacci: 'polpaccio', petto: 'pettorali pettorale pettorali pecs', schiena: 'dorsali dorsale dorso', spalle: 'spalla deltoidi', braccia: 'braccio', addome: 'addominali addominale pancia core' };
const PAL_PAROLINE = new Set(['a', 'ai', 'al', 'alla', 'alle', 'allo', 'con', 'da', 'del', 'della', 'dei', 'di', 'e', 'i', 'il', 'in', 'l', 'la', 'le', 'lo', 'per', 'su', 'un', 'una']);
const palParole = t => ciboSemplice(t).split(/[^a-z0-9]+/).filter(p => p && !PAL_PAROLINE.has(p));
const PAL_CERCABILI = new Map();   // id -> [parole che dicono l'esercizio, muscoli che aiutano soltanto]
function palCercabile(e) {
  if (!PAL_CERCABILI.has(e.id)) {
    const { principali = [], secondari = [] } = (SCHEDE[e.id] || {}).muscoli || {};
    PAL_CERCABILI.set(e.id, [palParole([e.nome, e.gruppo, PAL_GRUPPI_DETTI[e.gruppo], e.attrezzo, famigliaAttrezzo(e.id), ...dettiEsercizio(e.id).alias, ...principali].join(' ')), palParole(secondari.join(' '))]);
  }
  return PAL_CERCABILI.get(e.id);
}
// palTrova(elenco, stato): ogni parola scritta deve essere l'inizio di una parola del nome, degli altri nomi, del gruppo, dell'attrezzo o dei muscoli.
// Singolare e plurale valgono uguale. Chi lavora quel muscolo viene prima di chi lo usa soltanto in aiuto.
function palTrova(elenco, { testo, gruppo, attrezzo }) {
  const parole = palParole(testo).map(p => p.length > 4 ? p.replace(/[aeio]$/, '') : p), inizia = (dove, p) => dove.some(x => x.startsWith(p));
  const posto = e => { const [sue, aiuti] = palCercabile(e); return parole.every(p => inizia(sue, p)) ? 0 : parole.every(p => inizia(sue, p) || inizia(aiuti, p)) ? 1 : 2; };
  return elenco.filter(e => (!gruppo || e.gruppo === gruppo) && (!attrezzo || famigliaAttrezzo(e.id) === attrezzo)).map(e => [posto(e), e]).filter(([n]) => n < 2).sort((a, b) => a[0] - b[0]).map(([, e]) => e);
}
// Prima quelli usati più di recente, poi quelli delle due sedute, poi gli altri per nome
function palOrdina(elenco, storici) {
  const sedute = palModelli().flatMap(s => s.esercizi.map(e => e.esercizio)), quando = e => storici.has(e.id) ? storici.get(e.id).at(-1).data : '';
  return [...elenco].sort((a, b) => quando(a) !== quando(b) ? (quando(a) < quando(b) ? 1 : -1) : (sedute.includes(b.id) - sedute.includes(a.id)) || a.nome.localeCompare(b.nome, 'it'));
}

// palRicerca('pal-cat', stato, elenco, riga) -> i nodi. Scrivere e scegliere rifà solo l'elenco: il fuoco resta dov'è.
function palRicerca(radice, stato, elenco, riga) {
  const lista = el('ul.elenco.pal-elenco', { id: radice + '-elenco' }), altri = el('button.btn.piatto', { type: 'button', id: radice + '-altri', onclick: () => { stato.tutti = !stato.tutti; rifai(); } });
  const scelte = (campo, valori) => valori.map(v => el('button.btn.pal-filtro', { type: 'button', id: `${radice}-${campo}-${v.replace(/ /g, '-')}`, 'data-valore': v, 'data-campo': campo, onclick: () => { stato[campo] = stato[campo] === v ? '' : v; stato.tutti = false; rifai(); } }, icona(v), el('span', { testo: palMaiuscola(v) })));
  const gruppi = scelte('gruppo', PAL_GRUPPI.filter(g => elenco.some(e => e.gruppo === g))), attrezzi = scelte('attrezzo', FAMIGLIE_ATTREZZO.filter(a => elenco.some(e => famigliaAttrezzo(e.id) === a)));
  const casella = el('input.casella', { type: 'search', id: radice + '-cerca', 'aria-label': 'Cerca un esercizio', placeholder: 'Cerca un esercizio', autocomplete: 'off', value: stato.testo, onchange: e => e.stopPropagation(), oninput: e => {
    e.stopPropagation();   // cercare non è una modifica da riprendere
    stato.testo = casella.value; stato.tutti = false; rifai();
  } });
  const apri = el('button.btn.piatto.pal-apri-attrezzi', { type: 'button', id: radice + '-attrezzi', onclick: () => { stato.attrezzi = !stato.attrezzi; rifai(); } });
  const riquadro = el('div.pal-filtri', { role: 'group', 'aria-label': 'Attrezzo' }, attrezzi);
  function rifai() {
    const trovati = palTrova(elenco, stato), resto = trovati.length - PAL_CATALOGO_PRIMI;
    lista.replaceChildren(...(trovati.length ? (stato.tutti || resto <= 1 ? trovati : trovati.slice(0, PAL_CATALOGO_PRIMI)).map(riga) : [el('li.pal-nulla', { testo: 'Nessun esercizio con questa ricerca.' })]));
    altri.hidden = resto <= 1;
    altri.textContent = stato.tutti ? 'Mostra solo i primi' : 'Altri ' + resto;
    lista.setAttribute('aria-label', conta(trovati.length, 'esercizio', 'esercizi'));
    for (const b of [...gruppi, ...attrezzi]) b.setAttribute('aria-pressed', String(stato[b.dataset.campo] === b.dataset.valore));
    apri.replaceChildren(icona(stato.attrezzo || 'manubri'), el('span', { testo: 'Attrezzo: ' + (stato.attrezzo || 'tutti') }), icona('freccia'));
    apri.setAttribute('aria-expanded', String(stato.attrezzi));
    riquadro.hidden = !stato.attrezzi;
  }
  rifai();
  return [casella, el('div.pal-filtri.pal-gruppi', { role: 'group', 'aria-label': 'Gruppo muscolare' }, gruppi), apri, riquadro, lista, altri];
}

function palCatalogo() {
  const storici = storiciEsercizi(D), elenco = palOrdina(palPronti(), storici);
  return sezione('pal-catalogo', 'Esercizi', String(elenco.length), el('div.pal-ricerca', {}, palRicerca('pal-cat', palFiltro, elenco, e => palRigaEsercizio(e, storici.get(e.id) || []))));
}
// Una riga: l'esercizio si apre toccando il nome, si segna toccando il più
function palRigaEsercizio(e, storico) {
  const carichi = palCarichi(e.id, storico);
  return el('li.pal-riga-doppia', {},
    el('a.pal-voce', { href: '#palestra/' + e.id, id: 'pal-apri-' + e.id }, icona(e.gruppo, palMaiuscola(e.gruppo)), el('span.cresce', {}, el('span.pal-nome', { testo: e.nome }), palRigheCarico(carichi) || el('span.pal-stato', { testo: e.attrezzo }))),
    el('button.bi', { type: 'button', id: 'pal-rapido-' + e.id, 'aria-label': 'Segna una serie: ' + e.nome, 'aria-haspopup': 'dialog', onclick: () => palRapido(e.id) }, icona('aggiungi')));
}
