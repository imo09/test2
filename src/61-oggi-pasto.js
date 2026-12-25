// OGGI, IL FOGLIO DEL PASTO: un solo foglio che cambia contenuto, così non se ne apre mai uno sopra l'altro.
//   prima pagina    che cosa prevede il piano, poi: come da piano, saltato, a modo mio, stima a occhio, e le altre combo. Un tocco segna, salva e chiude
//   composizione    gli alimenti con i grammi veri e le voci stimate; "Salva" scrive il pasto

const OGGI_PRIME = 4;   // combo mostrate subito; il resto con "Altre N"

// Le combo da proporre per un pasto: prima le ultime usate in quel pasto, poi le altre in ordine alfabetico. Gli alimenti esclusi restano fuori.
function oggiProposte(pasto) {
  const simili = pasto.startsWith('spuntino') ? ['spuntino1', 'spuntino2'] : [pasto], usate = [];
  for (const data of Object.keys(D.giorni).filter(d => !D.giorni[d].eliminato).sort().reverse()) for (const p of simili) { const s = D.giorni[data].pasti[p]; if (s && s.combo && !usate.includes(s.combo)) usate.push(s.combo); }
  const posto = c => { const i = usate.indexOf(c.id); return i < 0 ? usate.length : i; };
  return comboProponibili(D, pasto).sort((a, b) => posto(a) - posto(b) || a.nome.localeCompare(b.nome, 'it'));
}

function oggiFoglioPasto(data, pasto) {
  const prevista = oggiPrevista(data, pasto), segno = oggiSegno(data, pasto), t = totalePasto(D, data, pasto);
  const segnaCon = nuovo => { ciboChiudi(); oggiSegna(data, pasto, nuovo); };
  const elenco = oggiProposte(pasto).filter(c => !prevista || c.id !== prevista.id);
  const tutte = vivi(D.combo).filter(c => !comboEsclusa(c, D.alimenti, D.percorso.esclusi));
  const scelta = (id, testo, segno, premuto, fai, principale) => el('button.btn' + (premuto || principale ? '.principale' : ''), { type: 'button', id, 'aria-pressed': String(premuto), onclick: fai }, icona(premuto ? 'fatto' : segno), testo);
  const aStima = oggiAStima(segno);
  const riga = c => ciboRigaCombo(c, { scelto: t.stato === 'combo' && t.combo === c.id, sopra: elenco.includes(c) || c === prevista ? '' : c.tipo, onclick: () => segnaCon({ stato: 'combo', combo: c.id }) });
  const lista = el('ul.cibo-elenco', { id: 'oggi-combo' }, elenco.slice(0, OGGI_PRIME).map(riga)), titolo = el('h3', { id: 'oggi-altra', testo: 'Un\'altra combo', tabindex: '-1' });

  // "Altre": tutte quelle adatte al pasto, con la ricerca in testa. Chi cerca trova anche le combo degli altri pasti: si può cenare con un pranzo.
  const cerca = el('input.casella', { type: 'search', id: 'oggi-cerca-combo', 'aria-label': 'Cerca una combo', placeholder: 'Cerca fra tutte', autocomplete: 'off', onchange: e => e.stopPropagation(), oninput: e => {
    e.stopPropagation();   // cercare non è una modifica da riprendere
    const parole = ciboSemplice(cerca.value).split(/\s+/).filter(Boolean), trovate = parole.length ? tutte.filter(c => parole.every(p => ciboSemplice(c.nome + ' ' + ciboIngredienti(c)).includes(p))).sort((a, b) => elenco.includes(b) - elenco.includes(a)) : elenco;   // prima quelle di questo pasto
    lista.replaceChildren(...(trovate.length ? trovate.map(riga) : [el('li.cibo-nulla', { testo: 'Nessuna combo con questa ricerca.' })]));
  } });
  const altre = elenco.length > OGGI_PRIME ? 'Altre ' + (elenco.length - OGGI_PRIME) : tutte.length > elenco.length + (prevista ? 1 : 0) && 'Cerca fra tutte';
  const apriTutte = e => { e.target.remove(); titolo.after(cerca); lista.replaceChildren(...elenco.map(riga)); titolo.focus(); titolo.scrollIntoView({ block: 'nearest' }); };

  // In testa ciò che è segnato, oppure ciò che prevede il piano, con tutti gli ingredienti
  const combo = segno ? null : prevista, voci = segno && segno.stato === 'voci' ? segno.voci : null, modo = segno && oggiModo(segno);
  const dentro = combo ? ciboIngredienti(combo) : voci && !aStima ? voci.map(v => v.alimento ? ciboNomeCorto(v.alimento) + ' ' + ciboDecimale(v.grammi) + '\u00a0g' : v.nome).join(', ') : '';
  const cosa = segno ? (segno.stato === 'saltato' ? 'Saltato' : t.nome || 'Combo non trovata') : combo ? combo.nome + oggiArchiviata(combo) : 'Nessuna combo prevista';
  ciboFoglio(CIBO_NOMI_PASTI[pasto] + ', ' + (data === giorno() ? 'oggi' : oggiLunga(data)), [
    el('div.oggi-adesso-c', { id: 'oggi-cosa' }, icona(pasto), el('div.cibo-riga-testo', {}, el('span.cibo-minuto', { testo: segno ? 'Segnato' + (modo && modo !== 'saltato' ? ', ' + modo : '') : 'Dal piano' }), el('b', { testo: cosa }), dentro && el('span.cibo-minuto', { testo: dentro })),
      (segno || combo) && el('span.cibo-valore', { testo: ciboKcal(segno ? t : totaleCombo(combo, D.alimenti)) })),
    el('div.oggi-scelte', {},
      prevista && scelta('oggi-piano', 'Come da piano', 'settimana', t.stato === 'piano', () => segnaCon({ stato: 'piano', combo: prevista.id }), !segno),
      scelta('oggi-saltato', 'Saltato', 'saltato', t.stato === 'saltato', () => segnaCon({ stato: 'saltato' })),
      scelta('oggi-mio', 'A modo mio', 'modifica', !!voci && !aStima, () => oggiComponi(data, pasto, oggiVociDiPartenza(data, pasto))),
      scelta('oggi-stima', 'Stima a occhio', 'stima', aStima, () => oggiComponi(data, pasto, aStima ? oggiVociDiPartenza(data, pasto) : [], { libera: true })),
      assAttivo() && data <= giorno() && pulsante('Da una foto', 'fotocamera', { id: 'oggi-foto', onclick: () => assApri({ scopo: 'pasto', data, pasto }) }),
      segno && pulsante('Togli il segno', 'errore', { id: 'oggi-togli', onclick: () => segnaCon(null) })),
    (elenco.length > 0 || altre) && titolo, lista,
    altre && el('button.btn.piatto.oggi-altre', { type: 'button', id: 'oggi-altre', testo: altre, onclick: apriTutte })
  ], null, { aiuto: info('oggi-pasti') });
}

// Da dove parte "a modo mio": le voci già scritte, altrimenti gli ingredienti della combo segnata o prevista. Una combo a stima fissa diventa una voce stimata.
function oggiVociDiPartenza(data, pasto) {
  const segno = oggiSegno(data, pasto);
  if (segno && segno.stato === 'voci') return copiaDi(segno.voci);
  const combo = segno && segno.combo ? trovaRecord(D.combo, segno.combo) : oggiPrevista(data, pasto);
  if (!combo) return [];
  return combo.stima ? [{ nome: combo.nome, ...combo.stima, fonte: 'stima' }] : copiaDi(combo.ingredienti);
}

// oggiComponi(data, pasto, voci, { libera, cambiato }) mette nel foglio la composizione. "libera": si parte da una stima a occhio.
function oggiComponi(data, pasto, voci, { libera = false } = {}) {
  let f = null;
  const elenco = el('ul.oggi-elenco', { id: 'oggi-voci' }), errore = el('p.errore', { id: 'oggi-errore', role: 'alert' }), aggiunta = el('div.oggi-aggiunta');
  const somma = el('p.oggi-somma', { id: 'oggi-somma', 'aria-live': 'polite' });
  const buona = v => v.alimento ? v.grammi > 0 : v.kcal >= 0 && eNumero(v.kcal);

  function conto() {
    const t = totaleVoci(voci.filter(buona), D.alimenti);
    somma.replaceChildren(el('b', { testo: ciboKcal(t) }), el('span.tenue', { testo: t.kcal && ciboSbaglio(t.margineKcal) ? 'Il conto ' + ciboSbaglio(t.margineKcal) : '' }));
  }
  function rigaVoce(v) {
    const nome = v.alimento ? ciboNomeCorto(v.alimento) : v.nome, parziale = el('span.cibo-minuto'), unita = v.alimento ? 'g' : 'kcal';
    const scrivi = () => { parziale.textContent = !buona(v) ? '-' : v.alimento ? ciboKcal(valoriDi(D.alimenti, v.alimento, v.grammi)) : 'stima'; };
    const casella = el('input.casella', { inputmode: 'decimal', autocomplete: 'off', 'aria-label': nome + ', ' + unita, value: numero(v.alimento ? v.grammi : v.kcal, (v.alimento ? v.grammi : v.kcal) % 1 ? 1 : 0), onfocus: e => e.target.select(), oninput: () => {
      const n = arrotonda(leggiNumero(casella.value), 1);
      if (v.alimento) v.grammi = n;
      else {   // cambiando le kcal di una stima, i suoi nutrienti restano in proporzione
        if (n > 0 && v.kcal > 0) for (const k of NUTRIENTI) if (k !== 'kcal' && eNumero(v[k])) v[k] = v[k] * n / v.kcal;
        if (n > 0 || !(v.kcal > 0)) v.kcal = n;
      }
      casella.setAttribute('aria-invalid', String(!(n > 0)));
      f.cambiato = true; errore.textContent = ''; scrivi(); conto();
    } });
    scrivi();
    return el('li.oggi-voce', {}, el('span.cibo-riga-testo', {}, el('b', { testo: nome }), parziale), el('span.cibo-dose', {}, casella, el('span.oggi-unita', { testo: unita }),
      el('button.bi', { type: 'button', 'aria-label': 'Togli ' + nome, onclick: () => { voci.splice(voci.indexOf(v), 1); f.cambiato = true; righe(); f.querySelector('h2').focus(); } }, icona('cestino'))));
  }
  function righe() {
    elenco.replaceChildren(...voci.map(rigaVoce));
    elenco.hidden = !voci.length;
    conto();
  }

  // aggiungere un alimento: si scrive, si tocca, entra con la sua porzione e il cursore va sui grammi
  function cerca() {
    const trovati = el('ul.oggi-elenco', { id: 'oggi-trovati' });
    const casella = el('input.casella', { id: 'oggi-cerca', autocomplete: 'off', 'aria-label': 'Cerca un alimento', placeholder: 'Cerca un alimento', oninput: () => mostra() });
    const metti = a => { voci.push({ alimento: a.id, grammi: a.porzione }); f.cambiato = true; errore.textContent = ''; aggiunta.replaceChildren(); righe(); elenco.lastChild.querySelector('input').focus(); };
    const mostra = () => {
      const parole = ciboSemplice(casella.value).split(/\s+/).filter(Boolean);
      const giusti = vivi(D.alimenti).filter(a => parole.every(p => ciboSemplice(a.nome + ' ' + a.marca).includes(p))).sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
      trovati.replaceChildren(...giusti.slice(0, 5).map(a => el('li', {}, el('button.cibo-riga', { type: 'button', 'data-alimento': a.id, onclick: () => metti(a) },
        el('span.cibo-riga-testo', {}, el('b', { testo: a.nome })), el('span.tenue', { testo: ciboDecimale(a.porzione) + '\u00a0g' })))),
        ...(giusti.length ? giusti.length > 5 ? [el('li.tenue.oggi-ancora', { testo: 'Altri ' + (giusti.length - 5) + ': scrivi per cercare' })] : [] : [ciboCreaQui(casella.value, metti, pulsante('Segnalo a stima', 'stima', { id: 'oggi-cerca-stima', onclick: () => voceLibera(casella.value.trim()) }))]));
    };
    aggiunta.replaceChildren(casella, trovati);
    mostra();
    casella.focus();
    f.corpo.scrollTop = 0;
  }
  // la voce stimata: nome e kcal. Gli altri valori non si conoscono e restano senza dato.
  function voceLibera(detto = '') {
    const nome = el('input.casella', { id: 'oggi-libera-nome', autocomplete: 'off', enterkeyhint: 'next', placeholder: 'Pizza fuori', value: detto });
    const kcal = el('input.casella', { id: 'oggi-libera-kcal', autocomplete: 'off', inputmode: 'decimal' });
    aggiunta.replaceChildren(el('div.oggi-coppia', {}, el('div', {}, el('label.etichetta', { for: 'oggi-libera-nome', testo: 'Che cosa' }), nome), el('div', {}, el('label.etichetta', { for: 'oggi-libera-kcal', testo: 'Stima, kcal' }), kcal)));
    (detto ? kcal : nome).focus();
    f.corpo.scrollTop = 0;
  }
  // ciò che è scritto nella voce stimata entra da solo: non serve un "Aggiungi" prima di "Salva". Falso se non va bene.
  function raccogliLibera() {
    const nome = document.getElementById('oggi-libera-nome'), kcal = document.getElementById('oggi-libera-kcal');
    if (!nome || !nome.value.trim() && !kcal.value.trim()) return true;
    const n = arrotonda(leggiNumero(kcal.value), 0);
    kcal.setAttribute('aria-invalid', String(!(n > 0)));
    if (!(n > 0)) { errore.textContent = 'Scrivi quante kcal stimi, più di zero.'; kcal.focus(); return false; }
    voci.push({ nome: nome.value.trim() || 'Voce stimata', kcal: n, p: null, c: null, g: null, fonte: 'stima' });
    f.cambiato = true; aggiunta.replaceChildren(); righe();
    return true;
  }
  const apriAggiunta = fai => { if (raccogliLibera()) { errore.textContent = ''; fai(); } };

  const invia = () => {
    if (!raccogliLibera()) return;
    if (!voci.length) { errore.textContent = 'Aggiungi almeno un alimento o una voce stimata.'; return; }
    const guasta = voci.findIndex(v => !(v.alimento ? v.grammi > 0 : v.kcal > 0));
    if (guasta >= 0) { errore.textContent = 'Serve un numero più grande di zero.'; elenco.children[guasta].querySelector('input').focus(); return; }
    ciboChiudi();
    oggiSegna(data, pasto, { stato: 'voci', voci });
  };
  f = ciboFoglio(CIBO_NOMI_PASTI[pasto] + ', ' + (libera ? 'stima a occhio' : 'a modo mio'), [aggiunta, elenco,
    el('div.oggi-scelte', {},
      pulsante('Alimento', 'aggiungi', { id: 'oggi-aggiungi', 'aria-label': 'Aggiungi un alimento', onclick: () => apriAggiunta(cerca) }),
      pulsante('Stima', 'aggiungi', { id: 'oggi-aggiungi-libera', 'aria-label': 'Aggiungi una voce stimata', onclick: () => apriAggiunta(() => voceLibera()) }))],
    [el('div.oggi-fondo', {}, errore, somma), el('button.btn.principale', { type: 'submit', id: 'oggi-salva-pasto', testo: 'Salva' })], { invia });
  // Invio salva, tranne dove c'è ancora da fare: dal nome della stima si passa alle kcal, nella ricerca si sceglie con un tocco
  aggiunta.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !['oggi-libera-nome', 'oggi-cerca'].includes(e.target.id)) return;
    e.preventDefault();
    if (e.target.id === 'oggi-libera-nome') document.getElementById('oggi-libera-kcal').focus();
  });
  righe();
  if (!voci.length) { if (libera) voceLibera(); else cerca(); }
}
