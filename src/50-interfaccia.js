// INTERFACCIA: i pezzi comuni a tutte le schermate. Ogni funzione restituisce un elemento pronto da mettere nella pagina.

// ---------- elementi ----------

// el('button.btn.principale', { type: 'button', testo: 'Salva', onclick: salva }, figli...)
// Dopo il nome del tag, i punti separano le classi. "testo" è il testo dentro; ciò che inizia per "on" è un evento.
function el(tag, attributi = {}, ...figli) {
  const [nome, ...classi] = tag.split('.');
  const nodo = document.createElement(nome);
  if (classi.length) nodo.className = classi.join(' ');
  for (const [chiave, valore] of Object.entries(attributi)) {
    if (valore === false || valore === null || valore === undefined) continue;
    if (chiave.startsWith('on')) nodo.addEventListener(chiave.slice(2), valore);
    else if (chiave === 'testo') nodo.textContent = valore;
    else nodo.setAttribute(chiave, valore === true ? '' : valore);
  }
  nodo.append(...figli.flat().filter(f => f !== false && f !== null && f !== undefined));
  return nodo;
}

// pulsante('Nuova combo', 'aggiungi', { id: 'cibo-nuova-combo', onclick: apri }, '.principale'): un pulsante con l'icona prima della parola
function pulsante(testo, segno, attributi = {}, classi = '') { return el('button.btn' + classi, { type: 'button', ...attributi }, segno && icona(segno), el('span', { testo })); }

// ---------- avviso in basso, unico per tutta l'app (scheda S32) ----------
// avviso('Copia esportata')                                                  una notizia: dura 3 secondi
// avviso('Eliminata: Pane', { azione: { testo: 'Annulla', fai: rimetti } })   con un'azione: dura 6 secondi
// Di norma una riga, al massimo due: il testo troppo lungo viene troncato. Al massimo due insieme: quando ne arriva un altro esce la notizia
// più vecchia. Un avviso con un'azione non viene mai spinto fuori: resta per tutto il suo tempo, perché chi lo vede conta
// di poterlo usare (P9). Solo per questo, quando più di uno ha un'azione ancora valida, possono essere più di due (errore E7).
function avviso(testo, { azione, durata = azione ? 6 : 3 } = {}) {
  const area = document.getElementById('avvisi');
  const notizie = area.querySelectorAll('.avviso:not(.con-azione)');
  if (area.children.length >= 2 && notizie.length) notizie[0].remove();
  let prima = null;   // dove stava il fuoco prima di passare sull'azione con il tasto Tab
  const togli = () => { if (prima && prima.isConnected && nodo.contains(document.activeElement)) prima.focus(); nodo.remove(); };
  const nodo = el('div.avviso' + (azione ? '.con-azione' : ''), {}, el('span', { testo }),
    azione && el('button.btn.piatto', { type: 'button', testo: azione.testo, onclick: () => { togli(); azione.fai(); },
      onkeydown: e => { if (e.key === 'Tab' && prima && prima.isConnected) { e.preventDefault(); prima.focus(); } } }));   // un altro Tab riporta dove si era
  area.append(nodo);
  setTimeout(togli, durata * 1000);
  // Da tastiera l'avviso è l'ultimo elemento della pagina e scadrebbe prima di arrivarci: il primo Tab porta sulla sua azione.
  if (azione) addEventListener('keydown', function salto(e) {
    if (e.key !== 'Tab' || nodo.isConnected && document.querySelector('dialog[open]')) return;   // sotto un foglio l'avviso non si raggiunge: si aspetta
    removeEventListener('keydown', salto, true);
    if (e.shiftKey || !nodo.isConnected) return;
    prima = document.activeElement;
    e.preventDefault();
    nodo.lastChild.focus();
  }, true);
  return nodo;
}

// ---------- striscia fissa sotto la barra: per ciò che non deve sparire da solo (Regola R10) ----------
// striscia('Non riesco a salvare.', [{ testo: 'Esporta', fai: esporta }], info('salvataggio'))
// Una frase corta, il resto lo spiega la "i". Una alla volta: la nuova sostituisce la vecchia.
function striscia(testo, azioni = [], aiuto) {
  document.getElementById('striscia').replaceChildren(el('p', { testo }),
    el('div.azioni', {}, azioni.map(a => el('button.btn', { type: 'button', testo: a.testo, onclick: a.fai })), aiuto));
}
function togliStriscia() { document.getElementById('striscia').replaceChildren(); }

// ---------- "i": la piccola icona tonda che spiega a richiesta (Regola R4) ----------
// info('tema') -> il pulsante. Apre un riquadro con titolo, testo breve e il rimando alla Guida.
// info('oggi-conto', valore): accanto a un numero calcolato il riquadro comincia dal numero di adesso (S11). "valore" è una frase,
// oppure una funzione che la restituisce, chiamata quando il riquadro si apre: così legge sempre ciò che è a schermo. Vuota o null: non compare.
// Il riquadro si chiude toccando fuori, con Esc, o toccando di nuovo la "i". Ce n'è al massimo uno aperto.
let infoAperta = null;   // { pulsante, riquadro }
function chiudiInfo() {
  if (!infoAperta) return;
  const { pulsante, riquadro } = infoAperta;
  infoAperta = null;
  if (riquadro.contains(document.activeElement)) pulsante.focus();   // da tastiera il fuoco torna sulla "i" di partenza
  riquadro.remove();
  pulsante.setAttribute('aria-expanded', 'false');
}
// Posizione del riquadro: sopra il blocco che la "i" spiega (etichetta e controllo), o sotto se sopra non c'è posto.
// Così non copre mai ciò che sta spiegando. Resta nei margini della colonna e segue la pagina che scorre;
// quando la sua "i" esce dalla vista si chiude.
function mettiInfo() {
  if (!infoAperta) return;
  const { pulsante, riquadro } = infoAperta;
  const p = pulsante.getBoundingClientRect(), r = riquadro.getBoundingClientRect();
  const blocco = (pulsante.closest('.campo, .riga') || pulsante).getBoundingClientRect();
  const foglio = pulsante.closest('dialog'), colonna = (foglio || document.getElementById('vista')).getBoundingClientRect();
  const testata = foglio ? 0 : document.querySelector('.testata').getBoundingClientRect().bottom;   // dentro un foglio c'è tutto lo schermo
  const corpo = pulsante.closest('.foglio-corpo'), vista = corpo ? corpo.getBoundingClientRect() : { top: testata, bottom: innerHeight };
  const centro = p.top + p.height / 2;
  if (!pulsante.closest('.testata') && (centro < vista.top || centro > vista.bottom)) { chiudiInfo(); return; }
  const sopra = blocco.top - r.height - 6 >= testata, sotto = blocco.bottom + 6;
  riquadro.style.top = (sopra ? blocco.top - r.height - 6 : foglio ? Math.max(6, Math.min(sotto, innerHeight - r.height - 6)) : sotto) + 'px';
  riquadro.style.left = Math.max(colonna.left + 16, Math.min(p.left + p.width / 2 - r.width / 2, colonna.right - 16 - r.width)) + 'px';
}
function info(chiave, valore) {
  const voce = AIUTO[chiave];
  if (!voce) throw new Error('Manca la voce di aiuto "' + chiave + '" in 40-aiuto.js');
  const pulsante = el('button.i', { type: 'button', 'data-i': chiave, 'aria-label': 'Informazioni: ' + voce.titolo, 'aria-expanded': 'false', onclick: () => {
    if (infoAperta) { chiudiInfo(); return; }   // era la sua: toccarla di nuovo la chiude
    const letto = typeof valore === 'function' ? valore() : valore;
    const riquadro = el('div.riquadro', { role: 'dialog', 'aria-label': voce.titolo },
      el('h3', { testo: voce.titolo }), letto && el('p.riquadro-valore', { testo: letto }), el('p', { testo: voce.breve }),
      el('a.rimando', { href: '#guida/' + chiave, testo: 'Approfondisci' }));
    pulsante.after(riquadro);
    pulsante.setAttribute('aria-expanded', 'true');
    infoAperta = { pulsante, riquadro };
    mettiInfo();
  } }, icona('info'));
  return pulsante;
}
// Un tocco fuori dal riquadro lo chiude soltanto: non arriva a ciò che sta sotto (niente azioni fatte per sbaglio).
addEventListener('click', evento => {
  if (!infoAperta || infoAperta.riquadro.contains(evento.target) || infoAperta.pulsante.contains(evento.target)) return;
  evento.preventDefault();
  evento.stopPropagation();
  chiudiInfo();
}, true);
addEventListener('keydown', evento => {
  if (evento.key !== 'Escape' || !infoAperta) return;
  evento.preventDefault();   // un livello alla volta: se la "i" è dentro un foglio, il foglio resta
  chiudiInfo();
});
addEventListener('scroll', mettiInfo, { passive: true, capture: true });   // anche lo scorrimento dentro un foglio
addEventListener('resize', mettiInfo);

// ---------- controlli ----------

// campo('Tema', info('tema'), controllo): l'etichetta, accanto la sua "i", sotto il controllo
function campo(etichetta, aiuto, controllo) {
  return el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: etichetta }), aiuto), controllo);
}

// segmenti('tema', 'Tema', [['auto', 'Automatico'], ['chiaro', 'Chiaro']], 'auto', valore => ...): scelte brevi su una riga (R8). Il terzo valore di una scelta, se c'è, è la sua icona
function segmenti(nome, etichetta, opzioni, attuale, alCambio) {
  return el('div.segmenti', { role: 'group', 'aria-label': etichetta }, opzioni.map(([valore, testo, segno]) =>
    el('button' + (segno ? '.con-icona' : ''), { type: 'button', id: nome + '-' + valore, 'aria-pressed': String(valore === attuale), onclick: () => alCambio(valore) }, segno && icona(segno), testo)));
}

// interruttore('aiuti', 'Icone di aiuto', true, acceso => ...)
function interruttore(nome, etichetta, acceso, alCambio) {
  return el('button.interruttore', { type: 'button', id: nome, role: 'switch', 'aria-label': etichetta, 'aria-checked': String(acceso), onclick: () => alCambio(!acceso) });
}

// sezione('voci', 'Voci', '8 voci', contenuto...): sezione chiudibile con il riassunto nella testata (R8, S20).
// L'icona della testata si dichiara in ICONE_SEZIONI (52-icone.js).
// Le sezioni aperte si ricordano finché l'app è aperta, così ridisegnare la schermata non le richiude.
const sezioniAperte = new Set(['aspetto', 'aiuto']);   // quelle aperte in partenza; una schermata aggiunge le sue con sezioniAperte.add('nome')
function sezione(nome, titolo, riassunto, ...contenuto) {
  return el('details.sezione.scheda', { id: nome, open: sezioniAperte.has(nome), ontoggle: e => { e.target.open ? sezioniAperte.add(nome) : sezioniAperte.delete(nome); } },
    el('summary', {}, ICONE_SEZIONI[nome] && icona(ICONE_SEZIONI[nome]), el('span.due', {}, el('span.sezione-titolo', { testo: titolo }), el('span.sezione-riassunto', { testo: riassunto })), icona('freccia')),
    el('div.sezione-corpo', {}, contenuto));
}

// ---------- foglio: l'unica finestra dell'app (schede S21, S24; B8) ----------
// Dal basso su telefono, anche girato; riquadro al centro su schermo largo e alto. In testa il titolo e "Chiudi", in mezzo il contenuto
// che scorre, in fondo le azioni, sempre in vista. Uso ed esempi in docs/interfaccia.md.
//
//   finestra('Le sedute', contenuto...)                        solo da leggere o da scegliere
//   finestra({ titolo, aiuto, azioni, invia, riprendi }, contenuto...)
//     titolo     il testo in testa, anche nome del foglio per i lettori di schermo
//     aiuto      una "i" accanto al titolo
//     azioni     i pulsanti in fondo; quello principale per ultimo
//     invia      funzione: il foglio diventa un modulo, Invio e il pulsante type="submit" la chiamano
//     riprendi   false: chiudendo senza salvare non si offre di riprendere
//
// Restituisce il foglio, già aperto:
//   f.close()                       lo chiude chi l'ha aperto, a cose fatte
//   f.cambia(opzioni, contenuto...) cambia tutto ciò che c'è dentro. Con { resta: true } restano lo scorrimento e il fuoco (sullo stesso id)
//   f.corpo                         la parte che scorre
//   f.cambiato = true               da scrivere quando cambia qualcosa che non è un campo (una riga tolta, un segmento)
//
// Chi usa l'app lo chiude con "Chiudi", toccando fuori, con Esc o con Indietro. Se intanto aveva cambiato qualcosa, l'avviso offre
// "Riprendi", che riapre lo stesso foglio così com'era (P10). Più fogli si impilano e si chiudono uno alla volta: ognuno aperto è un
// passo in più nella cronologia, che si restituisce quando si chiude in un altro modo (errore E2).
const fogliAperti = [];
const FUOCO = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex="0"]';

function finestra(opzioni, ...contenuto) {
  if (typeof opzioni === 'string') opzioni = { titolo: opzioni, riprendi: false };
  const f = el('dialog.finestra'), chiudi = f.close.bind(f);
  const riprendi = opzioni.riprendi !== false;
  let voluta = false, da = null;
  f.close = () => { voluta = true; chiudi(); };   // chiuso dall'app: non c'è nulla da riprendere
  f.lascia = chiudi;                              // chiuso da chi la usa
  f.cambiato = false;
  f.partenza = {};                                // com'erano i campi con un id quando sono comparsi: serve alle bozze (90-avvio.js)
  const segna = () => { for (const c of f.querySelectorAll(CAMPI_BOZZA)) if (!(c.id in f.partenza)) f.partenza[c.id] = c.value; };
  f.cambia = (nuove, ...altro) => {
    const y = f.corpo ? f.corpo.scrollTop : 0, qui = f.contains(document.activeElement) && document.activeElement.id;
    f.titolo = nuove.titolo;
    f.setAttribute('aria-label', nuove.titolo);
    f.replaceChildren(componiFoglio(f, nuove, altro));
    const stesso = nuove.resta && qui && document.getElementById(qui);
    if (f.open) (stesso || f.querySelector('h2')).focus({ preventScroll: true });
    if (nuove.resta) f.corpo.scrollTop = y;
    segna();
  };
  f.cambia(opzioni, ...contenuto);
  const apri = () => {
    voluta = false;
    da = document.activeElement;
    document.body.append(f);
    f.showModal();
    fogliAperti.push(f);
    pareggiaPassi();
    stringiFoglio();
  };
  for (const evento of ['input', 'change']) f.addEventListener(evento, () => { f.cambiato = true; });
  f.addEventListener('click', e => { if (e.target === f) f.lascia(); });
  f.addEventListener('keydown', e => {   // il fuoco gira dentro il foglio
    if (e.key !== 'Tab') return;
    const tappe = [...f.querySelectorAll(FUOCO)].filter(x => x.checkVisibility()), qui = document.activeElement;
    const [arrivo, ritorno] = e.shiftKey ? [tappe[0], tappe.at(-1)] : [tappe.at(-1), tappe[0]];
    if (qui !== arrivo && !(e.shiftKey && !tappe.includes(qui))) return;
    e.preventDefault();
    ritorno.focus();
  });
  f.addEventListener('close', () => {
    if (infoAperta && f.contains(infoAperta.pulsante)) chiudiInfo();
    f.remove();
    if (fogliAperti.includes(f)) fogliAperti.splice(fogliAperti.indexOf(f), 1);
    pareggiaPassi();
    // il fuoco torna da dove si era partiti, anche se la schermata è stata ridisegnata
    const punto = da && (da.isConnected ? da : da.id && document.getElementById(da.id));
    if (punto && document.activeElement === document.body) punto.focus();
    if (riprendi && f.cambiato && !voluta) avviso('Modifiche non salvate', { azione: { testo: 'Riprendi', fai: apri } });
  });
  apri();
  riprendiBozza(f);
  return f;
}

function componiFoglio(f, { titolo, aiuto, azioni, invia }, contenuto) {
  contenuto = contenuto.flat().filter(Boolean);
  // un titolo già scritto in cima al contenuto diventa quello del foglio; un contenuto con una testa tutta sua resta com'è
  const suo = contenuto[0] instanceof Element && contenuto[0].matches('h2') && contenuto.shift();
  if (!suo && contenuto[0] instanceof Element && contenuto[0].querySelector('h2')) { f.corpo = el('div.foglio', {}, contenuto); return f.corpo; }
  f.corpo = el('div.foglio-corpo', {}, contenuto);
  // si apre dal titolo, così i lettori di schermo lo leggono e la tastiera del telefono non sale da sola
  return el((invia ? 'form' : 'div') + '.foglio', invia ? { novalidate: true, onsubmit: e => { e.preventDefault(); invia(e); } } : {},
    el('div.foglio-testa', {}, suo || el('h2', { testo: titolo, tabindex: '-1', autofocus: true }), aiuto, el('span.cresce'),
      el('button.btn.piatto.foglio-chiudi', { type: 'button', testo: 'Chiudi', onclick: () => f.lascia() })),
    f.corpo, azioni && el('div.azioni.foglio-fondo', {}, azioni));
}

// chiudiFoglio(f, () => { location.hash = '#cibo'; }): chiude il foglio e, quando la cronologia è tornata a posto, va altrove
function chiudiFoglio(f, poi) {
  f.addEventListener('close', () => addEventListener('popstate', poi, { once: true }), { once: true });
  f.close();
}

// Nella cronologia c'è un passo per ogni foglio aperto. Tornare indietro richiede un attimo: finché non è fatto non se ne aggiungono,
// altrimenti aprendo un foglio subito dopo averne chiuso un altro il ritorno chiuderebbe quello nuovo.
let inRitorno = false;
const passiFogli = () => history.state && history.state.finestra || 0;
function pareggiaPassi() {
  if (inRitorno) return;
  const troppi = passiFogli() - fogliAperti.length;
  if (troppi > 0) { inRitorno = true; history.go(-troppi); }
  for (let livello = passiFogli() + 1; livello <= fogliAperti.length; livello++) history.pushState({ ...history.state, finestra: livello }, '');
}
// Indietro: si chiudono i fogli che non hanno più il loro passo, dal più alto
addEventListener('popstate', () => {
  if (inRitorno) inRitorno = false;
  else for (const f of fogliAperti.splice(passiFogli()).reverse()) if (f.open) f.lascia();
  pareggiaPassi();
});

// La tastiera del telefono copre il fondo della pagina senza rimpicciolirla: il foglio sale di altrettanto e il campo resta in vista.
function stringiFoglio() {
  const v = window.visualViewport;
  if (!v || !fogliAperti.length) return;
  const coperto = Math.abs(v.scale - 1) < .02 ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0;   // con lo zoom delle dita non c'entra la tastiera
  document.documentElement.style.setProperty('--coperto', coperto + 'px');
  const qui = document.activeElement;
  if (coperto && qui && qui.matches('input, textarea, select') && qui.closest('dialog')) qui.scrollIntoView({ block: 'nearest' });
}
if (window.visualViewport) for (const evento of ['resize', 'scroll']) visualViewport.addEventListener(evento, stringiFoglio);
addEventListener('focusin', stringiFoglio);

// scarica('copia.json', testo): fa scaricare un file creato sul momento
function scarica(nomeFile, testo, tipo = 'application/json') {
  const indirizzo = URL.createObjectURL(new Blob([testo], { type: tipo }));
  const legame = el('a', { href: indirizzo, download: nomeFile });
  document.body.append(legame);
  legame.click();
  legame.remove();
  setTimeout(() => URL.revokeObjectURL(indirizzo), 10000);
}
