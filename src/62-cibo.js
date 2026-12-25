// CIBO: settimana tipo, combo, alimenti, importazione da un assistente esterno.
// In alto la risposta, sotto le sezioni. Scelte e moduli si aprono in un foglio dal basso, uno solo alla volta: chi porta a un altro lo sostituisce.
// La lettura dei file importati sta in 63-cibo-importa.js, i calcoli in 22-nutrizione.js.

// ---------- parole ----------
const CIBO_TIPI = [['colazione', 'Colazione', 'colazione'], ['spuntino', 'Spuntino', 'spuntino1'], ['pranzo', 'Pranzo', 'pranzo'], ['cena', 'Cena', 'cena'], ['libero', 'Libero', 'combo']];
const CIBO_REPARTI = { 'frutta-verdura': 'Frutta e verdura', 'carne-uova': 'Carne e uova', latticini: 'Latticini', 'cereali-pane': 'Cereali e pane', legumi: 'Legumi', dispensa: 'Dispensa', 'dolci-frutta-secca': 'Dolci e frutta secca', altro: 'Altro' };
const CIBO_FONTI = { etichetta: 'etichetta', tabella: 'tabella', stima: 'stima' };   // ogni fonte ha un'icona con lo stesso nome, sempre accanto alla parola
const CIBO_VALORI = [['kcal', 'kcal'], ['p', 'Proteine'], ['c', 'Carboidrati'], ['g', 'Grassi'], ['fibre', 'Fibre'], ['sale', 'Sale']];
const CIBO_ETICHETTA = ['kcal', 'g', 'c', 'fibre', 'p', 'sale'].map(k => CIBO_VALORI.find(v => v[0] === k));   // nei moduli i campi seguono l'ordine delle etichette, così copiando non si sbaglia casella
const CIBO_PRIMI = 6;   // quanti elementi mostra un elenco prima di "Altri N"

const ciboDecimale = n => numero(n, Number.isInteger(arrotonda(n, 1)) ? 0 : 1);
const ciboGrammi = (t, k) => t.incompleti.includes(k) ? '-' : ciboDecimale(t[k]) + '\u00a0g';
const ciboKcal = t => t.incompleti.includes('kcal') ? '-' : numero(t.kcal, 0) + '\u00a0kcal';
const ciboMacro = t => `P ${ciboGrammi(t, 'p')}, C ${ciboGrammi(t, 'c')}, G ${ciboGrammi(t, 'g')}`;
// Accanto a un valore parziale si legge "almeno": il giudizio ha sempre il suo numero
const ciboAlmeno = (t, k) => !t.incompleti.includes(k) ? ciboGrammi(t, k) : t[k] > 0 ? 'almeno ' + ciboDecimale(t[k]) + '\u00a0g' : '-';
// Quanto può sbagliare un conto, a parole. Una volta sola per schermata: nella "i", o in una riga dove serve a decidere
const ciboSbaglio = margine => { const passo = margine < 100 ? 10 : 50; return Math.round(margine / passo) > 0 ? `può sbagliare di circa ${numero(Math.round(margine / passo) * passo, 0)} kcal` : ''; };
const ciboMargine = (quota, margine) => ciboSbaglio(margine) && `Il conto ${ciboSbaglio(margine)}` + (quota >= .5 ? ', perché molti valori sono una stima.' : '.');
const ciboFonte = a => CIBO_FONTI[a.fonte] || CIBO_FONTI.stima;
const ciboSegnoReparto = a => icona(CIBO_REPARTI[a.reparto] ? a.reparto : 'altro', CIBO_REPARTI[a.reparto] || CIBO_REPARTI.altro);
const ciboNomeCorto = id => { const a = trovaRecord(D.alimenti, id); return a ? a.nome.split(',')[0] : 'Alimento non trovato'; };
const ciboNomeAlimento = a => a.nome + (a.marca ? ', ' + a.marca : '');
const ciboSemplice = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Nei campi di questa schermata "0.125" è un decimale: leggiNumero lo leggerebbe come 125. Vuoto = dato mancante.
const ciboLeggi = t => { const s = String(t).trim(); return s === '' ? null : leggiNumero(/^0\.\d+$/.test(s) ? s.replace('.', ',') : s); };
const ciboScrivi = n => eNumero(n) ? String(n).replace('.', ',') : '';

// ---------- stato della schermata (non si salva) ----------
let ciboGiorno = null;          // il giorno aperto nella settimana tipo; '' = nessuno
let ciboTipo = 'colazione';     // il tipo di combo in elenco
let ciboCerca = '', ciboReparto = '';
let ciboAppena = null;          // l'alimento appena creato: sta in cima all'elenco, così si vede
const ciboTutti = new Set();    // gli elenchi mostrati per intero
sezioniAperte.add('cibo-settimana');

// ---------- schermata ----------
function vistaCibo() {
  const oggi = giorno(), s = settimanaTipo(D, oggi);
  if (ciboGiorno === null) ciboGiorno = giornoSettimana(oggi);
  const combo = vivi(D.combo), alimenti = vivi(D.alimenti);
  return [
    ciboRisposta(s),
    quantiEsempi(D) > 0 && el('section.scheda.cibo-esempi', { id: 'cibo-esempi' }, el('span', { testo: 'Dati di esempio' }), info('esempi'),
      el('button.btn', { type: 'button', id: 'cibo-togli-esempi', testo: 'Toglili', onclick: togliDatiEsempio })),
    sezione('cibo-settimana', 'Settimana tipo', s.pastiVuoti ? conta(s.pastiVuoti, 'pasto vuoto', 'pasti vuoti') : '7 giorni', ciboSettimana(s)),
    pianiSezione(),
    sezione('cibo-combo', 'Combo', String(combo.length), ...ciboSezioneCombo(combo)),
    sezione('cibo-alimenti', 'Alimenti', String(alimenti.length), ...ciboSezioneAlimenti(alimenti)),
    sezione('cibo-importa', 'Importa da un assistente', '', ...ciboSezioneImporta()),
    pianiArchivio()
  ];
}

function ciboRisposta(s) {
  let frase;
  if (s.media === null) frase = s.pastiVuoti === 35 ? 'La settimana tipo è vuota: scegli una combo per ogni pasto.' : s.pastiVuoti ? 'Nessun giorno ha ancora tutti e cinque i pasti.' : 'La media non si può dire: a qualche combo mancano le kcal.';
  else frase = `La settimana tipo dà in media ${numero(s.media, 0)} kcal al giorno` + (s.stato ? ', ' + oggiScarto(s.media, s.obiettivo, s.margineKcal) + '.' : '.');
  const sotto = [];
  if (s.media !== null) {
    sotto.push(s.obiettivo === null ? 'Obiettivo -: il profilo è incompleto' : `Obiettivo medio ${numero(s.obiettivo, 0)} kcal`);
    if (s.contati < 7) sotto.push('Conta dalla partenza: ' + (s.giorniPieni < s.contati ? s.giorniPieni + ' giorni completi su ' + s.contati : conta(s.contati, 'giorno', 'giorni')));
    else if (s.giorniPieni < 7) sotto.push(`Conta ${s.giorniPieni === 1 ? 'il solo giorno completo' : 'i ' + s.giorniPieni + ' giorni completi'}`);
    if (['sotto', 'sopra'].includes(s.stato) && !pianoDelProfessionista(D)) sotto.push(`Per arrivarci ${s.stato === 'sotto' ? 'aggiungi' : 'togli'} ${oggiQuanto(s.differenza, s.margineKcal)} kcal al giorno`);
  }
  return el('section.scheda.blocco', { id: 'cibo-risposta' },
    el('p.risposta', { testo: frase }),
    el('div.cibo-sotto', {}, el('div', {}, sotto.map(t => el('p.tenue', { testo: t }))), oggiSpiega(info('ciboSettimana'), () => ({ righe: [ciboSpiegaObiettivo(s), oggiFascia(), s.media !== null && ciboMargine(s.quotaStimata, s.margineKcal)], fonti: ['deficit', 'extraAllenamento', 'fasciaObiettivo'] }))));
}

// Da un giorno futuro di Oggi si arriva al suo giorno in Cibo, già aperto
function ciboMostraGiorno(nome) {
  ciboGiorno = nome;
  sezioniAperte.add('cibo-settimana');
  dopoRotta(() => { const riga = document.getElementById('cibo-giorno-' + nome); if (riga) riga.scrollIntoView({ block: 'start' }); });
}
// L'obiettivo di questa settimana a parole: quante sedute conta e che cosa cambia nei loro giorni
function ciboSpiegaObiettivo(s) {
  const suoi = s.giorni.filter(g => s.contati === 7 || !g.prima), con = suoi.find(g => g.allenamento && g.obiettivo !== null), senza = suoi.find(g => !g.allenamento && g.obiettivo !== null);
  return con && senza ? `Questa settimana: ${numero(senza.obiettivo, 0)} kcal nei giorni senza seduta, ${numero(con.obiettivo, 0)} con la seduta (${suoi.filter(g => g.allenamento).length} su ${suoi.length}).` : '';
}

// Un elenco con i primi elementi e "Altri N" (R8). parole: ['Altre', 'Altri']...
function ciboElenco(id, elementi, riga, altri) {
  const tutti = ciboTutti.has(id), resto = elementi.length - CIBO_PRIMI;
  const cambia = () => { if (tutti) ciboTutti.delete(id); else ciboTutti.add(id); disegna(); };
  return [el('ul.cibo-elenco', {}, (tutti || resto <= 1 ? elementi : elementi.slice(0, CIBO_PRIMI)).map(riga)),
    resto > 1 && el('button.btn.piatto', { type: 'button', id: id + '-altri', testo: tutti ? 'Mostra solo i primi' : altri + ' ' + resto, onclick: cambia })];
}

// una riga che si tocca: icona, nome, dettaglio sotto (con il suo segno), numero a destra
function ciboRiga({ id, nome, sotto, valore, scelto, sopra, segno, segnoSotto, onclick }) {
  return el('li', {}, el('button.cibo-riga', { type: 'button', id, 'aria-pressed': scelto === undefined ? null : String(scelto), onclick },
    segno, el('span.cibo-riga-testo', {}, sopra && el('span.cibo-minuto', { testo: sopra }), el('b', { testo: nome }), sotto && el('span.cibo-minuto', {}, segnoSotto && icona(segnoSotto), sotto)),
    valore && el('span.cibo-valore', { testo: valore })));
}

// La riga di una combo, la stessa in ogni elenco di Oggi e di Cibo: nome, ingredienti su una riga, kcal. Gli ingredienti per esteso si leggono aprendola.
function ciboRigaCombo(c, altro) {
  const riga = ciboRiga({ nome: c.nome, sotto: ciboIngredienti(c), valore: ciboKcal(totaleCombo(c, D.alimenti)), ...altro });
  riga.firstChild.dataset.combo = c.id;
  riga.querySelector('.cibo-riga-testo').classList.add('cibo-una');
  return riga;
}

// ---------- settimana tipo ----------
function ciboSettimana(s) {
  return el('ul.cibo-elenco', { id: 'cibo-giorni' }, s.giorni.map(g => {
    const aperto = ciboGiorno === g.nome, n = g.previsto.previsti;
    const stato = !n ? 'vuoto' : n < PASTI_GIORNO.length ? n + ' su 5' : '';
    return el('li', {},
      el('button.cibo-giorno', { type: 'button', id: 'cibo-giorno-' + g.nome, 'aria-expanded': String(aperto), onclick: () => { ciboGiorno = aperto ? '' : g.nome; disegna(); } },
        el('span.due', {}, el('span.cibo-giorno-nome', { testo: CIBO_NOMI_GIORNI[g.nome] }), el('span.cibo-giorno-conto', {}, el('span.cibo-valore', { testo: n ? ciboKcal(g.previsto) : '-' }),
          el('span.cibo-stato', {}, stato || (g.prima ? 'prima' : g.stati && oggiStato(g.stati.kcal))))), icona('freccia')),
      aperto && el('div.cibo-giorno-corpo', {},
        el('ul.cibo-elenco', {}, PASTI_GIORNO.map(pasto => {
          const c = trovaRecord(D.combo, (D.settimana[g.nome] || {})[pasto]);
          return ciboRiga({ segno: icona(pasto), id: `cibo-pasto-${g.nome}-${pasto}`, sopra: CIBO_NOMI_PASTI[pasto], nome: c ? c.nome : 'Scegli una combo', valore: c ? ciboKcal(totaleCombo(c, D.alimenti)) : '-', onclick: () => ciboScegliCombo(g.nome, pasto) });
        })),
        n > 0 && ciboRiepilogo(g)));
  }));
}
// i numeri del giorno, ognuno con il suo stato rispetto alle soglie
function ciboRiepilogo(g) {
  const voce = (nome, valore, stato) => el('li', {}, el('span.cibo-minuto', { testo: nome }), el('span', { testo: valore }), stato);
  return el('ul.cibo-numeri', {},
    el('li', {}, el('span.cibo-minuto', { testo: 'Obiettivo' }), el('span', { testo: g.obiettivo === null ? '-' : g.prima ? 'prima della partenza' : numero(g.obiettivo, 0) + '\u00a0kcal' }), g.allenamento && !g.prima && g.obiettivo !== null && el('span.cibo-stato', { testo: 'con la seduta' })),
    CIBO_VALORI.slice(1).map(([k, nome]) => voce(nome, ciboAlmeno(g.previsto, k), g.stati && oggiStato(g.stati[k], k === 'sale' ? 1 : 0))),
    el('li.cibo-larga', {}, el('span.cibo-minuto', { testo: 'Rispetto agli intervalli per il tuo peso' }), oggiSpiegaSoglie()));
}

function ciboScegliCombo(nomeGiorno, pasto) {
  const ora = (D.settimana[nomeGiorno] || {})[pasto], proponibili = comboProponibili(D, pasto);
  const scelte = [...proponibili.filter(c => c.id === ora), ...proponibili.filter(c => c.id !== ora)];
  const scegli = id => { ciboChiudi(); ciboCambiaPasto(nomeGiorno, pasto, id); };
  const nuova = () => ciboFoglioCombo(ciboBozzaCombo({ tipo: { spuntino1: 'spuntino', spuntino2: 'spuntino' }[pasto] || pasto }));
  ciboFoglio(CIBO_NOMI_GIORNI[nomeGiorno] + ', ' + CIBO_NOMI_PASTI[pasto].toLowerCase(), [
    scelte.length ? el('ul.cibo-elenco', {}, scelte.map(c =>
      ciboRigaCombo(c, { sopra: c.id === ora ? 'scelta adesso' : c.tipo === 'libero' ? 'libero' : '', scelto: c.id === ora, onclick: () => scegli(c.id) }))) : el('p', { testo: 'Non c\'è ancora una combo adatta a questo pasto.' })],
  [pulsante('Nuova combo', 'aggiungi', { id: 'cibo-combo-qui', onclick: nuova }), ora && pulsante('Lascia vuoto', 'errore', { id: 'cibo-svuota', onclick: () => scegli(null) })]);
}

function ciboCambiaPasto(nomeGiorno, pasto, id) {
  const pasti = { ...D.settimana[nomeGiorno] };
  if (id === (pasti[pasto] || null)) return;
  if (id) pasti[pasto] = id; else delete pasti[pasto];
  ciboCambia({ settimana: { ...D.settimana, [nomeGiorno]: pasti } }, id ? 'Pasto cambiato' : 'Pasto vuoto');
}

// Cambia una parte dei dati, salva, ridisegna e offre Annulla. I pasti già segnati "come da piano" non cambiano con la settimana (fissaPiano).
function ciboCambia(parti, esito) {
  const prima = D;
  D = { ...D, ...parti };
  if (parti.settimana) { D.giorni = fissaPiano(prima, parti.settimana); D.modificati = { ...D.modificati }; tocca('settimana'); }
  const riuscito = salva();
  disegna();
  offriAnnulla(riuscito ? esito : 'Cambiato, non salvato', prima, 'Non più annullabile');
}
// Dove una combo è usata nella settimana in uso: [['lun', 'colazione'], ...], e a parole
const ciboPostiDi = id => GIORNI_SETTIMANA.flatMap(g => PASTI_GIORNO.filter(p => (D.settimana[g] || {})[p] === id).map(p => [g, p]));
const ciboPostiDetti = posti => posti.slice(0, 3).map(([g, p]) => CIBO_NOMI_GIORNI[g].toLowerCase() + ' a ' + CIBO_NOMI_PASTI[p].toLowerCase()).join(', ') + (posti.length > 3 ? ' e altri ' + (posti.length - 3) : '');
const ciboMetti = (elenco, record) => elenco.some(x => x.id === record.id) ? elenco.map(x => x.id === record.id ? record : x) : [...elenco, record];
const ciboVia = record => ({ ...record, eliminato: true, modificato: Date.now() });

// ---------- foglio ----------
// ciboFoglio(titolo, corpo, azioni, altro): apre il foglio dell'app, o cambia il contenuto di quello aperto, così non se ne impilano mai due.
// Restituisce il foglio. "altro": le opzioni di finestra (aiuto, invia, resta).
function ciboFoglio(titolo, corpo, azioni, altro) {
  const f = fogliAperti.at(-1), opzioni = { titolo, azioni, ...altro };
  if (!f) return finestra(opzioni, ...corpo);
  f.cambia(opzioni, ...corpo);
  return f;
}
function ciboChiudi() { if (fogliAperti.length) fogliAperti.at(-1).close(); }

// Un campo di testo del foglio: etichetta, casella, sotto i problemi che riguardano quel dato.
// b è la bozza: tiene i testi come sono scritti (b.testi) e i campi già toccati (b.toccati).
function ciboCampo(b, campo, etichetta, { numerico, alCambio, aiuto } = {}) {
  const id = (b.sopra ? 'cibo-qui-' : 'cibo-campo-') + campo.replace(/\./g, '-');   // sopra un altro foglio gli id non si ripetono
  const casella = el('input.casella', { id, type: 'text', value: b.testi[campo] || '', inputmode: numerico ? 'decimal' : null, autocomplete: 'off', 'data-campo': campo, 'aria-describedby': id + '-problemi',
    oninput: () => { b.testi[campo] = casella.value; b.toccati.add(campo); alCambio(); } });
  return el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: id, testo: etichetta }), aiuto), casella, ciboProblemi(campo, id));
}
function ciboProblemi(campo, id) { return el('div.cibo-problemi', { id: id && id + '-problemi', 'data-problemi': campo }); }

// Mostra ogni problema accanto al suo campo. Gli errori bloccano il salvataggio, gli avvisi cominciano con "Attenzione".
// Finché non si prova a salvare compaiono solo per i campi già toccati: un modulo vuoto non nasce pieno di errori.
function ciboDici(f, b, problemi) {
  const visibile = campo => b.provata || b.toccati.has(campo) || campo === 'per100' && [...b.toccati].some(c => c.startsWith('per100.'));
  for (const posto of f.querySelectorAll('[data-problemi]')) {
    const suoi = problemi.filter(p => p.campo === posto.dataset.problemi && visibile(p.campo));
    posto.replaceChildren(...suoi.map(p => el('p.errore' + (p.livello === 'errore' ? '' : '.cibo-avviso'), { testo: p.livello === 'errore' ? p.testo : 'Attenzione: ' + p.testo.charAt(0).toLowerCase() + p.testo.slice(1) })));
    const casella = f.querySelector(`[data-campo="${posto.dataset.problemi}"]`);
    if (casella) casella.setAttribute('aria-invalid', String(suoi.some(p => p.livello === 'errore')));
  }
}
// Salva: con un errore non si esce, il primo campo sbagliato prende il fuoco
function ciboPuoSalvare(f, b, problemi) {
  b.provata = true;
  ciboDici(f, b, problemi);
  if (!problemi.some(p => p.livello === 'errore')) return true;
  const primo = f.querySelector('[aria-invalid="true"]') || f.querySelector('.errore:not(.cibo-avviso)');
  if (primo && primo.closest('details')) primo.closest('details').open = true;
  if (primo) { primo.focus(); primo.scrollIntoView({ block: 'center' }); }
  return false;
}

// ---------- alimenti ----------
function ciboAlimentiTrovati(alimenti) {
  const parole = ciboSemplice(ciboCerca).split(/\s+/).filter(Boolean);
  return alimenti.filter(a => (!ciboReparto || a.reparto === ciboReparto) && parole.every(p => ciboSemplice(ciboNomeAlimento(a)).includes(p))).sort((a, b) => (b.id === ciboAppena) - (a.id === ciboAppena) || a.nome.localeCompare(b.nome, 'it'));
}
function ciboElencoAlimenti(alimenti) {
  const trovati = ciboAlimentiTrovati(alimenti);
  return el('div', { id: 'cibo-trovati' }, trovati.length
    ? ciboElenco('cibo-tutti-alimenti', trovati, a => ciboRiga({ id: 'cibo-alimento-' + a.id, nome: ciboNomeAlimento(a), segno: ciboSegnoReparto(a), segnoSotto: ciboFonte(a), sotto: `${ciboFonte(a)}, per 100 g` + (a.nota ? ' - ' + a.nota : ''), valore: ciboKcal(valoriAlimento(a, 100)), onclick: () => ciboFoglioAlimento(ciboBozzaAlimento(a)) }), 'Altri')
    : el('ul.cibo-elenco', {}, el('li.cibo-nulla', { testo: alimenti.length ? 'Nessun alimento con questa ricerca.' : 'Non ci sono ancora alimenti: creane uno o importali.' })));
}
function ciboSezioneAlimenti(alimenti) {
  const rifai = () => document.getElementById('cibo-trovati').replaceWith(ciboElencoAlimenti(alimenti));
  const cerca = el('input.casella', { type: 'search', id: 'cibo-cerca', placeholder: 'Cerca', 'aria-label': 'Cerca un alimento per nome', autocomplete: 'off', value: ciboCerca, oninput: () => { ciboCerca = cerca.value; rifai(); } });
  const reparto = el('select.casella', { id: 'cibo-reparto', 'aria-label': 'Reparto', onchange: () => { ciboReparto = reparto.value; rifai(); } },
    [['', 'Tutti i reparti'], ...Object.entries(CIBO_REPARTI)].map(([v, testo]) => el('option', { value: v, testo, selected: v === ciboReparto })));
  return [alimenti.length > 0 && el('div.cibo-filtri', {}, cerca, reparto), ciboElencoAlimenti(alimenti),
    el('div.azioni', {}, pulsante('Nuovo alimento', 'aggiungi', { id: 'cibo-nuovo-alimento', onclick: () => ciboFoglioAlimento(ciboBozzaAlimento()) }))];
}

function ciboBozzaAlimento(a) {
  const testi = { nome: a ? a.nome : '', marca: a ? a.marca : '', porzione: a ? ciboScrivi(a.porzione) : '100', 'unita.nome': a && a.unita ? a.unita.nome : '', 'unita.grammi': a && a.unita ? ciboScrivi(a.unita.grammi) : '', tag: a ? a.tag.join(', ') : '', nota: a && a.nota || '' };
  for (const [k] of CIBO_VALORI) testi['per100.' + k] = a ? ciboScrivi(a.per100[k]) : '';
  return { id: a ? a.id : null, testi, fonte: a ? a.fonte : 'stima', reparto: a ? a.reparto : 'altro', toccati: new Set(), provata: !!a };
}
function ciboAlimentoDa(b) {
  const t = b.testi, unita = t['unita.nome'].trim() || t['unita.grammi'].trim(), { nota: _n, ...prima } = trovaRecord(D.alimenti, b.id) || {};
  return {
    ...prima, ...(t.nota.trim() && { nota: t.nota.trim() }), id: b.id || ciboNuovoId('al', D.alimenti), nome: t.nome.trim(), marca: t.marca.trim(),
    per100: Object.fromEntries(CIBO_VALORI.map(([k]) => [k, ciboLeggi(t['per100.' + k])])), porzione: ciboLeggi(t.porzione),
    unita: unita ? { nome: t['unita.nome'].trim(), grammi: ciboLeggi(t['unita.grammi']) } : null, reparto: b.reparto, fonte: b.fonte,
    tag: [...new Set(t.tag.split(',').map(x => x.trim().toLowerCase()).filter(Boolean))], modificato: Date.now()
  };
}
const ciboUsi = id => vivi(D.combo).filter(c => !c.stima && c.ingredienti.some(i => i.alimento === id)).length;

// Con "poi" il modulo si apre sopra il foglio che c'è già, e l'alimento salvato torna a chi l'ha chiesto: poi(alimento). Sotto non si perde nulla.
function ciboFoglioAlimento(b, poi = null) {
  b.sopra = !!poi;
  let f = null;
  const prova = () => controllaAlimento(ciboAlimentoDa(b), D.alimenti);
  const alCambio = () => ciboDici(f, b, prova());
  const campo = (nome, etichetta, altro = {}) => ciboCampo(b, nome, etichetta, { alCambio, ...altro });
  const cambia = (cosa, valore) => { b[cosa] = valore; f.cambiato = true; alCambio(); };
  const fonte = segmenti('cibo-fonte', 'Fonte del dato', FONTI_ALIMENTO.map(v => [v, CIBO_FONTI[v], v]), b.fonte, v => {
    cambia('fonte', v);
    for (const x of FONTI_ALIMENTO) document.getElementById('cibo-fonte-' + x).setAttribute('aria-pressed', String(x === v));
  });
  const reparto = el('select.casella', { id: b.sopra ? 'cibo-qui-reparto' : 'cibo-campo-reparto', 'aria-label': 'Reparto', onchange: () => cambia('reparto', reparto.value) }, Object.entries(CIBO_REPARTI).map(([v, testo]) => el('option', { value: v, testo, selected: v === b.reparto })));
  const usi = b.id ? ciboUsi(b.id) : 0, conNota = !!b.testi.nota, quota = k => numero(parametro(k) * 100, 0) + '%';
  const foglio = poi ? (titolo, corpo, azioni) => finestra({ titolo, azioni }, ...corpo) : ciboFoglio;
  f = foglio(b.id ? 'Modifica alimento' : 'Nuovo alimento', [
    campo('nome', 'Nome'), campo('marca', 'Marca, se c\'è'),
    el('div.cibo-gruppo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Valori per 100 g o 100 ml' }), info('ciboValori')),
      el('div.cibo-griglia', {}, CIBO_ETICHETTA.map(([k, nome]) => campo('per100.' + k, k === 'kcal' ? 'kcal' : nome + ', g', { numerico: true }))), ciboProblemi('per100')),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Da dove vengono i valori' }), oggiSpiega(info('ciboFonte'), () => ({ righe: ['Margine: etichetta ' + quota('margineEtichetta') + ', tabella ' + quota('margineTabella') + ', stima ' + quota('margineStima') + '.'], fonti: ['margineEtichetta'] }))), fonte),
    conNota && campo('nota', 'Nota'),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Reparto' })), reparto),
    el('div.cibo-griglia', {}, campo('porzione', 'Porzione, g', { numerico: true, aiuto: info('ciboUnita') })),
    el('details.cibo-altro', {}, el('summary', {}, el('span.etichetta', { testo: 'Altro' }), el('span.cibo-minuto', { testo: 'unità, tag' + (conNota ? '' : ', nota') }), icona('freccia')),
      el('div.cibo-griglia', {}, campo('unita.nome', 'Unità'), campo('unita.grammi', 'Peso di una unità, g', { numerico: true }), campo('tag', 'Tag', { aiuto: info('ciboTag') }), !conNota && campo('nota', 'Nota'))),
    b.id && el('div.cibo-coda', {}, usi > 0 && el('p.tenue', { testo: `Usato in ${conta(usi, 'combo', 'combo')}: se lo elimini lì resta, con i suoi valori.` }),
      pulsante('Elimina', 'cestino', { id: 'cibo-elimina', onclick: () => ciboEliminaAlimento(b.id, usi) }))
  ], el('button.btn.principale', { type: 'button', id: poi ? 'cibo-salva-qui' : 'cibo-salva', testo: poi ? 'Salva e aggiungi' : 'Salva', onclick: () => {
    if (!ciboPuoSalvare(f, b, prova())) return;
    const a = ciboAlimentoDa(b);
    delete a.esempio;   // un alimento di esempio modificato diventa proprio: "Togli gli esempi" non lo porta via
    if (!b.id) { ciboAppena = a.id; ciboCerca = ciboReparto = ''; }
    if (poi) {   // senza avviso: Annulla toglierebbe un alimento appena messo nel foglio di sotto
      D = { ...D, alimenti: ciboMetti(D.alimenti, a) };
      salva(); disegna();
      f.addEventListener('close', () => poi(a), { once: true });
      f.close();
      return;
    }
    ciboChiudi();
    ciboCambia({ alimenti: ciboMetti(D.alimenti, a) }, 'Alimento salvato');
  } }));
  ciboDici(f, b, prova());
  if (poi) f.querySelector('[data-campo="nome"]').focus();
}
// Un alimento che non c'è non ferma nessuno: si crea da qui, con il nome già scritto. "altro": un'altra via, per esempio una stima
function ciboCreaQui(nome, poi, altro) {
  const detto = nome.trim().replace(/\s+/g, ' ').slice(0, 60), pieno = detto.charAt(0).toUpperCase() + detto.slice(1), b = ciboBozzaAlimento();
  b.testi.nome = pieno;
  return el('li.cibo-nulla.cibo-crea', {}, el('span', { testo: 'Nessun alimento con questo nome.' }),
    el('div.azioni', {}, pulsante('Crea "' + pieno + '"', 'aggiungi', { id: 'cibo-crea-qui', onclick: () => ciboFoglioAlimento(b, poi) }), altro));
}
function ciboEliminaAlimento(id, usi) {
  ciboChiudi();
  ciboCambia({ alimenti: D.alimenti.map(a => a.id === id ? ciboVia(a) : a) }, usi ? `Tolto, resta in ${usi} combo` : 'Alimento eliminato');
}

// ---------- combo ----------
function ciboIngredienti(c) {
  if (c.stima || !c.ingredienti.length) return 'stima per il pasto intero';
  return c.ingredienti.map(i => { const a = trovaRecord(D.alimenti, i.alimento); return (a ? ciboNomeCorto(a.id) : '?') + ' ' + ciboDecimale(i.grammi) + '\u00a0g'; }).join(', ');
}
function ciboSezioneCombo(combo) {
  const sue = combo.filter(c => c.tipo === ciboTipo).sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
  const tipi = segmenti('cibo-tipo', 'Tipo di combo', CIBO_TIPI, ciboTipo, v => { ciboTipo = v; disegna(); });
  tipi.classList.add('cibo-tipi');
  return [tipi, ...(sue.length
    ? ciboElenco('cibo-tutte-combo', sue, c => ciboRigaCombo(c, { id: 'cibo-combo-' + c.id, onclick: () => ciboFoglioCombo(ciboBozzaCombo(c)) }), 'Altre')
    : [el('ul.cibo-elenco', {}, el('li.cibo-nulla', { testo: 'Nessuna combo di questo tipo.' }))]),
  el('div.azioni', {}, pulsante('Nuova combo', 'aggiungi', { id: 'cibo-nuova-combo', onclick: () => ciboFoglioCombo(ciboBozzaCombo({ tipo: ciboTipo })) }))];
}

function ciboBozzaCombo(c = {}) {
  const testi = { nome: c.nome || '' };
  for (const [k] of CIBO_VALORI) testi['stima.' + k] = c.stima ? ciboScrivi(c.stima[k]) : '';
  return { id: c.id || null, tipo: c.tipo || 'colazione', fissa: !!c.stima, testi, ingredienti: (c.ingredienti || []).map(i => ({ alimento: i.alimento, grammi: ciboScrivi(i.grammi) })), toccati: new Set(), provata: !!c.id };
}
function ciboComboDa(b) {
  return {
    ...(b.id && trovaRecord(D.combo, b.id)), id: b.id || ciboNuovoId('co', D.combo), nome: b.testi.nome.trim(), tipo: b.tipo,
    ingredienti: b.fissa ? [] : b.ingredienti.map(i => ({ alimento: i.alimento, grammi: ciboLeggi(i.grammi) })),
    stima: b.fissa ? Object.fromEntries(CIBO_VALORI.map(([k]) => [k, ciboLeggi(b.testi['stima.' + k])])) : null, modificato: Date.now()
  };
}

function ciboFoglioCombo(b, altro) {
  let f = null;
  const totale = el('div.cibo-totale', { id: 'cibo-totale', role: 'status' });
  const prova = () => controllaCombo(ciboComboDa(b), D.alimenti, D.combo, D.percorso.esclusi);
  const aggiorna = () => {
    const c = ciboComboDa(b), t = !b.fissa && !c.ingredienti.length ? totaleVuoto() : totaleCombo(c, D.alimenti);
    totale.replaceChildren(el('b', { testo: ciboKcal(t) }), el('span', { testo: ciboMacro(t) }), el('span.cibo-minuto', { testo: `Fibre ${ciboGrammi(t, 'fibre')}, sale ${ciboGrammi(t, 'sale')}` + (t.kcal && ciboSbaglio(t.margineKcal) ? '. Il conto ' + ciboSbaglio(t.margineKcal) : '') }));
    for (const riga of f.querySelectorAll('[data-riga]')) {
      const i = b.ingredienti[+riga.dataset.riga];
      riga.textContent = ciboKcal(valoriDi(D.alimenti, i.alimento, ciboLeggi(i.grammi)));
    }
    ciboDici(f, b, prova());
  };
  const rifai = (fuoco, altro) => { f.cambiato = true; ciboFoglioCombo(b, altro); if (fuoco && document.getElementById(fuoco)) document.getElementById(fuoco).focus(); };
  const segna = (cosa, valore, fuoco) => { b[cosa] = valore; rifai(fuoco, { resta: true }); };
  const campo = (nome, etichetta, altro = {}) => ciboCampo(b, nome, etichetta, { alCambio: aggiorna, ...altro });

  const tipi = segmenti('cibo-combo-tipo', 'Tipo di combo', CIBO_TIPI, b.tipo, v => segna('tipo', v, 'cibo-combo-tipo-' + v));
  tipi.classList.add('cibo-tipi');
  const posti = b.id ? ciboPostiDi(b.id) : [];
  f = ciboFoglio(b.id ? 'Modifica combo' : 'Nuova combo', [
    campo('nome', 'Nome'),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Tipo' })), tipi),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: 'Valori' }), info('ciboStima')),
      segmenti('cibo-modo', 'Come si calcolano i valori', [['ingredienti', 'Dagli ingredienti'], ['stima', 'Stima fissa']], b.fissa ? 'stima' : 'ingredienti', v => segna('fissa', v === 'stima', 'cibo-modo-' + v))),
    b.fissa ? el('div.cibo-griglia', {}, CIBO_ETICHETTA.map(([k, nome]) => campo('stima.' + k, k === 'kcal' ? 'kcal' : nome + ', g', { numerico: true })))
      : ciboModuloIngredienti(b, aggiorna, rifai),
    b.id && el('div.cibo-coda', {}, posti.length > 0 && el('p.tenue', { testo: `Nella settimana in uso: ${ciboPostiDetti(posti)}. Se la elimini ${posti.length === 1 ? 'quel pasto resta vuoto' : 'quei pasti restano vuoti'}; se la ripristini dall'archivio torna al suo posto.` }),
      el('div.cibo-azioni', {},
        pulsante('Duplica', 'duplica', { id: 'cibo-duplica', onclick: () => { const nome = b.testi.nome.trim(); ciboFoglioCombo({ ...b, id: null, testi: { ...b.testi, nome: nome && nome + ' (copia)' }, ingredienti: b.ingredienti.map(i => ({ ...i })), toccati: new Set(['nome']), provata: false }); f.cambiato = true; } }),
        pulsante('Elimina', 'cestino', { id: 'cibo-elimina', onclick: () => ciboEliminaCombo(b.id) })))
  ], [totale, el('button.btn.principale', { type: 'button', id: 'cibo-salva', testo: 'Salva', onclick: () => {
    if (!ciboPuoSalvare(f, b, prova())) return;
    const c = ciboComboDa(b);
    delete c.esempio;
    ciboTipo = c.tipo;
    ciboChiudi();
    ciboCambia({ combo: ciboMetti(D.combo, c) }, 'Combo salvata');
  } })], altro);
  aggiorna();
}

function ciboModuloIngredienti(b, aggiorna, rifai) {
  const trovati = el('ul.cibo-elenco', { id: 'cibo-ingredienti-trovati' });
  const aggiungi = a => { b.ingredienti.push({ alimento: a.id, grammi: ciboScrivi(a.porzione) }); rifai('cibo-grammi-' + (b.ingredienti.length - 1)); };
  const cerca = el('input.casella', { type: 'search', id: 'cibo-ingrediente', placeholder: 'Nome dell\'alimento', autocomplete: 'off', oninput: () => {
    const parole = ciboSemplice(cerca.value).split(/\s+/).filter(Boolean);
    const quali = !parole.length ? [] : vivi(D.alimenti).filter(a => parole.every(p => ciboSemplice(ciboNomeAlimento(a)).includes(p)));
    trovati.replaceChildren(...quali.slice(0, 5).map(a => ciboRiga({ nome: ciboNomeAlimento(a), segno: ciboSegnoReparto(a), segnoSotto: ciboFonte(a), sotto: `${ciboFonte(a)}, per 100 g`, valore: ciboKcal(valoriAlimento(a, 100)), onclick: () => aggiungi(a) })),
      ...(parole.length && !quali.length ? [ciboCreaQui(cerca.value, aggiungi)] : quali.length > 5 ? [el('li.cibo-nulla', { testo: `Altri ${quali.length - 5}: scrivi di più per trovarli.` })] : []));
  } });
  return el('div.cibo-gruppo', {},   // la ricerca sta sopra l'elenco: con la tastiera aperta i risultati restano in vista
    el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'cibo-ingrediente', testo: 'Aggiungi un ingrediente' })), cerca, trovati, ciboProblemi('ingredienti')),
    el('ul.cibo-elenco', { id: 'cibo-ingredienti' }, b.ingredienti.map((i, n) => {
      const a = trovaRecord(D.alimenti, i.alimento), nome = a ? ciboNomeAlimento(a) : 'Alimento non trovato', campo = 'ingredienti.' + n;
      const grammi = el('input.casella.cibo-grammi', { type: 'text', id: 'cibo-grammi-' + n, inputmode: 'decimal', autocomplete: 'off', value: i.grammi, 'aria-label': 'Grammi di ' + nome, 'data-campo': campo, 'aria-describedby': 'cibo-grammi-' + n + '-problemi',
        oninput: () => { i.grammi = grammi.value; b.toccati.add(campo); aggiorna(); } });
      return el('li.cibo-ingrediente', {}, el('span.cibo-riga-testo', {}, el('span', { testo: nome }), el('span.cibo-minuto', { 'data-riga': n })), el('span.cibo-dose', {}, grammi, el('span', { testo: 'g' }),
        el('button.bi', { type: 'button', 'aria-label': 'Togli ' + nome, onclick: () => { b.ingredienti.splice(n, 1); b.toccati = new Set([...b.toccati].filter(c => !c.startsWith('ingredienti.'))); rifai('cibo-ingrediente'); } }, icona('cestino'))),
        ciboProblemi(campo, 'cibo-grammi-' + n));
    })));
}

// Eliminando una combo si liberano i suoi posti nella settimana tipo, e la combo se li ricorda: "Ripristina" ce la rimette (31-piani.js). Il registro non cambia.
function ciboEliminaCombo(id) {
  const posti = ciboPostiDi(id), usi = posti.length;
  ciboChiudi();
  const parti = { combo: D.combo.map(c => c.id === id ? { ...ciboVia(c), ...(usi && { tolta: { settimana: D.settimanaInUso || null, posti } }) } : c) };
  if (usi) parti.settimana = Object.fromEntries(Object.entries(D.settimana).map(([g, pasti]) => [g, Object.fromEntries(Object.entries(pasti).filter(([, c]) => c !== id))]));
  ciboCambia(parti, usi ? 'Tolta, ' + conta(usi, 'pasto vuoto', 'pasti vuoti') : 'Combo eliminata');
}

// ---------- importazione ----------
function ciboSezioneImporta() {
  return [
    // con l'assistente acceso si salta il copia e incolla; le istruzioni qui sotto restano, per chi ne usa un altro
    assAttivo() && campo('Con l\'assistente', info('assInvio'), el('div.azioni', {},
      pulsante('Etichetta', 'etichetta', { id: 'cibo-ass-etichetta', onclick: () => assApri({ scopo: 'etichetta' }) }),
      pulsante('Leggi un piano', 'settimana', { id: 'cibo-ass-piano', onclick: () => assApri({ scopo: 'settimana' }) }))),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: '1. Copia un\'istruzione' }), info('ciboIstruzioni')),
      el('ul.cibo-elenco', {}, CIBO_ISTRUZIONI.map(([chiave, nome]) => el('li.cibo-istruzione', {},
        el('button.cibo-riga', { type: 'button', id: 'cibo-leggi-' + chiave, 'aria-label': 'Leggi l\'istruzione: ' + nome, onclick: () => ciboFoglioIstruzione(chiave, nome) }, el('span.cibo-riga-testo', {}, el('span', { testo: nome }))),
        pulsante('Copia', 'duplica', { id: 'cibo-copia-' + chiave, 'aria-label': 'Copia l\'istruzione: ' + nome, onclick: () => ciboCopia(chiave, nome) }))))),
    el('div.campo', {}, el('div.campo-testa', {}, el('span.etichetta', { testo: '2. Porta qui la risposta' }), info('ciboImporta')),
      el('div.azioni', {}, pulsante('Incolla il testo', 'duplica', { id: 'cibo-incolla', onclick: () => ciboFoglioIncolla() }),
        pulsante('Scegli un file', 'importa', { id: 'cibo-file', onclick: () => scegliFile(ciboApriImportazione, ciboAnteprima) })))
  ];
}
// Se il browser non lascia copiare, il testo si apre già selezionato: si copia a mano.
async function ciboCopia(chiave, nome) {
  try { await navigator.clipboard.writeText(ciboIstruzione(chiave, D, giorno())); }
  catch (e) { ciboFoglioIstruzione(chiave, nome, true); return; }
  ciboChiudi();
  avviso('Istruzione copiata');
}
function ciboFoglioIstruzione(chiave, nome, negata) {
  const testo = el('textarea.casella.cibo-testo', { id: 'cibo-istruzione', readonly: true, rows: '14', 'aria-label': 'Istruzione da copiare' });
  testo.value = ciboIstruzione(chiave, D, giorno());
  ciboFoglio(nome, [negata && el('p', { testo: 'Il browser non lascia copiare da solo: copia il testo selezionato.' }), testo],
    !negata && el('button.btn.principale', { type: 'button', id: 'cibo-copia', testo: 'Copia', onclick: () => ciboCopia(chiave, nome) }));
  if (negata) { testo.focus(); testo.select(); }
}
function ciboFoglioIncolla() {
  const errore = el('p.errore', { id: 'cibo-incollato-errore', role: 'alert' });
  const testo = el('textarea.casella.cibo-testo', { id: 'cibo-incollato', rows: '10', 'aria-describedby': 'cibo-incollato-errore', autocomplete: 'off', spellcheck: 'false', oninput: () => { errore.textContent = ''; testo.setAttribute('aria-invalid', 'false'); } });
  // svuotato il campo, non c'è più nulla da riprendere
  for (const evento of ['input', 'change']) testo.addEventListener(evento, e => { if (!testo.value.trim()) { e.stopPropagation(); f.cambiato = false; } });
  const f = ciboFoglio('Incolla la risposta', [el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'cibo-incollato', testo: 'Testo dell\'assistente' })), testo, errore)],
    el('button.btn.principale', { type: 'button', id: 'cibo-controlla', testo: 'Controlla', onclick: () => {
      let arrivo;
      try { arrivo = ciboApriImportazione(testo.value); } catch (e) { errore.textContent = e.message; testo.setAttribute('aria-invalid', 'true'); testo.focus(); return; }
      ciboAnteprima(arrivo);
    } }));
  testo.focus();
}

// L'anteprima: che cosa entra, che cosa si aggiorna, che cosa resta fuori e perché. Senza "Importa" non cambia nulla.
function ciboAnteprima(arrivo) {
  const e = ciboPreparaImportazione(arrivo, D);
  const gruppo = (titolo, voci, riga) => voci.length > 0 && el('section', {}, el('h3', { testo: `${titolo}: ${voci.length}` }), el('ul.cibo-elenco.cibo-voci', {}, voci.map(v => el('li', {}, riga(v).flat()))));
  const conAvvisi = v => [el('span', { testo: v.nome }), el('span.cibo-minuto', { testo: v.genere + ', ' + v.dettaglio }), v.avvisi.map(a => el('span.cibo-minuto', { testo: 'Attenzione: ' + a.charAt(0).toLowerCase() + a.slice(1) }))];
  const [n, m] = [e.nuovi.length + e.aggiornati.length, e.scartati.length], s = e.settimana && e.settimana.nuova ? e.settimana : null;
  // di una settimana si dice subito che non prende il posto di quella in uso, quanti pasti ha vuoti, quanto dà e se ha giorni sotto il minimo
  const dopo = s && unisciDati(D, e.dati), media = dopo && pianiConti(dopo, s.giorni, giorno()).media;
  const bassi = dopo ? pianiBassi(dopo, s.giorni, giorno(), arrivo.origine === 'professionista') : '';
  ciboFoglio('Anteprima', [
    el('p', { id: 'cibo-esito', testo: (e.vuota ? 'Non entra nulla' : (n === 1 ? 'Entra 1 voce' : `Entrano ${n} voci`)) + (m ? `, ${conta(m, 'scartata', 'scartate')}` : '') + (e.uguali ? `, ${conta(e.uguali, 'è già così', 'sono già così')}` : '') + '.' }),
    s && el('p', { id: 'cibo-settimana-arriva' }, el('b', { testo: 'La settimana in uso non cambia. ' }), `"${s.nome}" va fra le settimane salvate` + (s.vuoti ? `, con ${conta(s.vuoti, 'pasto vuoto', 'pasti vuoti')} su 35` : '') + '. Per usarla: Settimane salvate, "Metti in uso".'),
    s && (media !== null || bassi) && el('p', { id: 'cibo-bassi', testo: [bassi, media !== null && `In media dà ${numero(media, 0)} kcal al giorno.`].filter(Boolean).join(' ') }),
    gruppo('Nuovi', e.nuovi, conAvvisi), gruppo('Aggiornati', e.aggiornati, conAvvisi),
    s && gruppo('Pasti della settimana', e.posti, v => [el('span', { testo: v.nome }), el('span.cibo-minuto', { testo: CIBO_NOMI_GIORNI[v.giorno] + ', ' + CIBO_NOMI_PASTI[v.pasto].toLowerCase() })]),
    gruppo('Scartati', e.scartati, v => [el('span', { testo: v.nome }), el('span.cibo-minuto.cibo-scarto', { testo: v.genere + ': ' + v.motivi.map(t => t.charAt(0).toLowerCase() + t.slice(1)).join('; ') })]),
    !e.vuota && el('p.tenue', { testo: 'Prima si esporta una copia dei dati di adesso.' })
  ], !e.vuota && el('button.btn.principale', { type: 'button', id: 'cibo-conferma', testo: 'Importa', onclick: () => {
    if (s) sezioniAperte.add('piani-settimane');
    ciboChiudi();
    applicaImportazione(e.dati, false);
    const riga = s && document.getElementById('piani-usa-' + s.id);   // il passo dopo è a vista, e resta di chi usa l'app
    if (riga) riga.scrollIntoView({ block: 'center' });
  } }));
}
