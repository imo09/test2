// Prove di src/22-nutrizione.js e dei dati di esempio: totali, stime, margini, soglie, settimana, controlli in ingresso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica } from './carica.mjs';

const m = carica(['20-formati.js', '21-parametri.js', '22-nutrizione.js', '23-allenamento.js', '24-percorso.js', '25-esempi.js']);
const piano = x => JSON.parse(JSON.stringify(x));
const vicino = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, a + ' invece di ' + b);
const PASTI = piano(m('PASTI_GIORNO'));
const base = () => piano({ profilo: m('PROFILO_NEUTRO'), percorso: m('PERCORSO_PARTENZA'), alimenti: m('ALIMENTI_ESEMPIO'), combo: m('COMBO_ESEMPIO'), settimana: m('SETTIMANA_ESEMPIO'), giorni: {}, allenamenti: [] });
const tutti = stato => Object.fromEntries(PASTI.map(p => [p, { stato }]));
const GIO = '2026-12-24';
const pane = { id: 'x', nome: 'Pane', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: 1.2 }, porzione: 50, unita: { nome: 'fetta', grammi: 25 }, reparto: 'cereali-pane', fonte: 'etichetta', tag: [] };

test('alimento: valori per grammi, margine e stima secondo la fonte', () => {
  const t = m('valoriAlimento')(pane, 50);
  vicino(t.kcal, 125); vicino(t.sale, 0.6); vicino(t.margineKcal, 12.5); vicino(t.margine, 0.1);
  assert.equal(t.quotaStimata, 0);
  assert.equal(m('valoriAlimento')({ ...pane, fonte: 'stima' }, 50).quotaStimata, 1);
  vicino(m('valoriAlimento')({ ...pane, fonte: undefined }, 100).margine, 0.25);
  assert.deepEqual(piano(m('valoriAlimento')({ ...pane, per100: { ...pane.per100, sale: null } }, 50).incompleti), ['sale']);
  assert.equal(m('valoriAlimento')(pane, NaN).kcal, 0);
  assert.ok(m('valoriAlimento')(pane, NaN).incompleti.includes('kcal'));
  assert.equal(m('valoriAlimento')(pane, 0).margine, 0, 'zero grammi: nessuna divisione per zero');
});

test('combo: somma degli ingredienti, stima fissa, alimento sconosciuto', () => {
  const t = m('totaleCombo')({ ingredienti: [{ alimento: 'x', grammi: 100 }, { alimento: 'y', grammi: 100 }] }, [pane, { ...pane, id: 'y', fonte: 'stima' }]);
  vicino(t.kcal, 500); vicino(t.quotaStimata, 0.5); vicino(t.margine, 0.175);
  const s = m('totaleCombo')({ ingredienti: [{ alimento: 'x', grammi: 100 }], stima: { kcal: 800, p: 30, c: 100, g: 26 } }, [pane]);
  assert.equal(s.kcal, 800); assert.equal(s.quotaStimata, 1);
  assert.deepEqual(piano(s.incompleti), ['fibre', 'sale']);
  const i = m('totaleCombo')({ ingredienti: [{ alimento: 'zzz', grammi: 100 }] }, [pane]);
  assert.deepEqual(piano(i.ignoti), ['zzz']);
  assert.ok(m('totaleCombo')({ id: 'vuota', ingredienti: [] }, []).incompleti.includes('kcal'));
});

test('giorno vuoto: zero kcal, nessun pasto segnato, non completo', () => {
  for (const d of [base(), {}]) {
    const t = m('totaleGiorno')(d, GIO);
    assert.equal(t.kcal, 0); assert.equal(t.segnati, 0); assert.equal(t.completo, false); assert.equal(t.margine, 0);
  }
});

test('pasti: piano, altra combo, voci, saltato', () => {
  const d = base();
  d.giorni[GIO] = { pasti: { colazione: { stato: 'piano' }, spuntino1: { stato: 'saltato' }, pranzo: { stato: 'combo', combo: 'es-lib-fuori' },
    spuntino2: { stato: 'voci', voci: [{ alimento: 'es-banana', grammi: 200 }, { nome: 'Pizza fuori', kcal: 300, p: 10, c: 40, g: 10, fonte: 'stima' }] } } };
  const t = m('totaleGiorno')(d, GIO);
  vicino(t.pasti.colazione.kcal, m('totaleCombo')(d.combo.find(c => c.id === d.settimana.gio.colazione), d.alimenti).kcal);
  assert.equal(t.pasti.spuntino1.kcal, 0); assert.equal(t.pasti.spuntino1.segnato, true);
  assert.equal(t.pasti.pranzo.kcal, 800);
  vicino(t.pasti.spuntino2.kcal, 430);
  assert.deepEqual(piano(t.incompleti), ['fibre', 'sale'], 'la voce libera non dice fibre e sale');
  assert.equal(t.pasti.cena.stato, 'assente'); assert.equal(t.segnati, 4); assert.equal(t.completo, false);
  d.giorni[GIO].pasti.cena = { stato: 'saltato' };
  assert.equal(m('totaleGiorno')(d, GIO).completo, true, 'un pasto saltato è segnato');
});

test('voce libera stimata: entra nella quota stimata e nel margine', () => {
  const d = { alimenti: [pane], giorni: { [GIO]: { pasti: { cena: { stato: 'voci', voci: [{ alimento: 'x', grammi: 100 }, { nome: 'Fuori', kcal: 750, p: 30, c: 90, g: 25, fonte: 'stima' }] } } } } };
  const t = m('totalePasto')(d, GIO, 'cena');
  vicino(t.quotaStimata, 0.75); vicino(t.margineKcal, 25 + 187.5);
});

test('piano senza combo prevista: il giorno non diventa completo per sbaglio', () => {
  const d = base(); d.settimana.gio.cena = undefined; d.giorni[GIO] = { pasti: tutti('piano') };
  const t = m('totaleGiorno')(d, GIO);
  assert.equal(t.segnati, 5); assert.equal(t.completo, false);
  d.giorni[GIO].pasti.cena = { stato: 'piano', combo: 'es-cen-frittata' };
  assert.equal(m('totaleGiorno')(d, GIO).completo, true, 'la combo scritta nel pasto vale più della settimana tipo');
});

test('alimento eliminato: i giorni già registrati restano giusti', () => {
  const d = base(); d.giorni[GIO] = { pasti: tutti('piano') };
  const prima = m('totaleGiorno')(d, GIO).kcal;
  d.alimenti.forEach(a => { a.eliminato = true; });
  assert.equal(m('totaleGiorno')(d, GIO).kcal, prima);
});

test('soglie: valori per peso, stati, dati incompleti e giornata in corso', () => {
  const s = piano(m('soglieGiornaliere')(80));
  vicino(s.p.min, 128); vicino(s.p.max, 176); vicino(s.c.min, 184); vicino(s.g.max, 64); assert.equal(s.sale.max, 5);
  assert.equal(m('soglieGiornaliere')(50).g.min, 30, 'i grassi non scendono sotto il minimo in grammi');
  assert.equal(m('soglieGiornaliere')(null), null);
  const t = { kcal: 1800, p: 126, c: 182, g: 70, fibre: 20, sale: 7, incompleti: [] }, c = m('confrontaSoglie');
  const stati = (x, o) => Object.fromEntries(Object.entries(piano(c(x, s, o))).map(([k, v]) => [k, v.stato]));
  assert.deepEqual(stati(t, { obiettivo: 1733 }), { kcal: 'dentro', p: 'dentro', c: 'dentro', g: 'sopra', fibre: 'sotto', sale: 'avviso' });
  assert.equal(stati({ ...t, sale: 8.1 }).sale, 'sopra');
  assert.equal(stati(t, { parziale: true }).fibre, 'in corso');
  assert.equal(stati({ ...t, fibre: 10, sale: 9, incompleti: ['fibre', 'sale'] }).fibre, 'incompleto');
  assert.equal(stati({ ...t, sale: 9, incompleti: ['sale'] }).sale, 'sopra', 'se è già troppo, il dato mancante non cambia nulla');
  assert.equal(stati(t).kcal, undefined, 'senza obiettivo le kcal non si confrontano');
});

test('settimana incompleta: medie e differenze solo sui giorni completi', () => {
  const d = base();
  d.giorni['2026-12-28'] = { pasti: tutti('piano') };
  d.giorni['2027-01-01'] = { pasti: { ...tutti('piano'), cena: { stato: 'saltato' } } };
  d.giorni['2027-01-02'] = { pasti: { colazione: { stato: 'piano' } } };
  const b = m('bilancioSettimana')(d, '2027-01-01');
  assert.equal(b.lunedi, '2026-12-28'); assert.equal(b.domenica, '2027-01-03'); assert.equal(b.giorniCompleti, 2);
  const cena = m('previstoGiorno')(d, '2027-01-01').kcal - m('totaleGiorno')(d, '2027-01-01').kcal;
  assert.ok(cena > 0); vicino(b.differenza, -cena); vicino(b.mediaRegistrata, b.registrato.kcal / 2);
  assert.equal(b.misuraSufficiente, false, 'gli esempi sono tutti stimati');
  const vuota = m('bilancioSettimana')(base(), GIO);
  assert.equal(vuota.mediaRegistrata, null); assert.equal(vuota.differenza, null); assert.equal(vuota.giorniCompleti, 0);
});

test('controlli di un alimento: campi, unità, kcal, chilojoule, doppioni', () => {
  const c = (a, altri) => piano(m('controllaAlimento')(a, altri));
  assert.deepEqual(c(pane), []);
  assert.deepEqual(c(pane, [pane]), [], 'lo stesso id non è un doppione');
  assert.equal(c({ ...pane, id: 'z', nome: ' pane ' }, [pane])[0].testo, 'C\'è già un alimento con questo nome');
  assert.deepEqual(c({ ...pane, id: 'z' }, [{ ...pane, eliminato: true }]), []);
  const con = v => ({ ...pane, per100: { ...pane.per100, ...v } });
  assert.match(c(con({ kcal: 1046 }))[0].testo, /^Più di 950 kcal.*chilojoule/); assert.equal(c(con({ kcal: 1046 }))[0].livello, 'errore');
  assert.deepEqual(c(con({ kcal: 5000 })).map(p => [p.campo, p.livello]), [['per100.kcal', 'errore']]);
  assert.deepEqual(c(con({ kcal: 900, p: 0, c: 0, g: 100, fibre: 0, sale: 0 })), [], 'l\'olio passa');
  assert.match(c(con({ kcal: 750, p: 9.5, c: 30, g: 1.5, fibre: 4 }))[0].testo, /^Sembrano chilojoule/);
  assert.match(c(con({ kcal: 400 }))[0].testo, /circa 250 kcal/);
  assert.equal(c(con({ p: undefined }))[0].livello, 'errore');
  assert.deepEqual(c(con({ sale: null })), [{ campo: 'per100.sale', livello: 'avviso', testo: 'Manca il sale' }]);
  assert.equal(c(con({ kcal: -1 }))[0].livello, 'errore');
  assert.equal(c(con({ kcal: 500, c: 96, p: 18 }))[0].campo, 'per100', 'più di 100 grammi in 100 grammi');
  assert.deepEqual(c(con({ kcal: 534, p: 28.3, c: 28.9, g: 42.2, fibre: 27.3, sale: 0.07 })).map(p => [p.campo, p.livello]), [['per100.c', 'avviso']], 'fibre contate nei carboidrati');
  assert.deepEqual(c({ ...pane, unita: { nome: '', grammi: 0 } }).map(p => p.campo), ['unita.nome', 'unita.grammi']);
  const vuoto = c({}).filter(p => p.livello === 'errore').map(p => p.campo);
  for (const k of ['nome', 'per100.kcal', 'porzione']) assert.ok(vuoto.includes(k), k);
  assert.ok(c(null).length > 0);
});

test('controlli di una combo: ingredienti, stima, doppioni, esclusi', () => {
  const c = (...a) => piano(m('controllaCombo')(...a)), buona = { id: 'a', nome: 'Toast', tipo: 'spuntino', ingredienti: [{ alimento: 'x', grammi: 50 }], stima: null };
  assert.deepEqual(c(buona, [pane]), []);
  assert.equal(c(buona, [])[0].testo, 'Alimento non trovato');
  assert.equal(c({ ...buona, ingredienti: [] }, [pane])[0].campo, 'ingredienti');
  assert.equal(c({ ...buona, ingredienti: [{ alimento: 'x', grammi: 0 }] }, [pane])[0].livello, 'errore');
  assert.match(c({ ...buona, id: 'b', nome: 'Altro' }, [pane], [buona])[0].testo, /stessi ingredienti/);
  assert.match(c({ ...buona, id: 'b' }, [pane], [buona])[0].testo, /questo nome/);
  assert.match(c(buona, [{ ...pane, tag: ['pesce'] }], [], ['pesce'])[0].testo, /escluso/);
  assert.match(c({ ...buona, stima: { kcal: 100, p: 5, c: 15, g: 2, fibre: 1, sale: 0 } }, [pane])[0].testo, /non contano/);
});

test('importazione: errori e avvisi contati, doppioni dentro il file', () => {
  const r = piano(m('controllaImportazione')({ alimenti: [pane, { ...pane, id: 'y' }, { ...pane, id: 'k', nome: '' }], combo: [{ id: 'c', nome: 'Toast', tipo: 'spuntino', ingredienti: [{ alimento: 'x', grammi: 30 }] }] }, base()));
  assert.equal(r.errori, 1); assert.equal(r.avvisi, 2); assert.equal(r.combo.length, 0);
  assert.equal(m('controllaImportazione')({ alimenti: [pane, pane] }).errori, 2);
  assert.equal(m('controllaImportazione')({}).errori, 0);
});

test('proposte: tipo giusto, senza eliminate né alimenti esclusi', () => {
  const d = base();
  assert.equal(m('comboProponibili')(d, 'spuntino2').length, 3); assert.equal(d.percorso.esclusi.length, 0, 'nessuna preferenza già scelta');
  d.percorso.esclusi = ['pesce'];
  assert.ok(m('comboProponibili')(d, 'cena').some(c => c.tipo === 'libero'));
  d.alimenti.find(a => a.id === 'es-ceci').tag = ['pesce']; d.combo.find(c => c.id === 'es-spu-tacchino').eliminato = true;
  assert.deepEqual(piano(m('comboProponibili')(d, 'spuntino1')).map(c => c.id), ['es-spu-uovo-bosco']);
});

test('esempi: dichiarati, coerenti, senza marche né pesce, settimana vicina all\'obiettivo del profilo neutro', () => {
  const d = base(), r = piano(m('controllaImportazione')(d, d));
  assert.deepEqual(r, { alimenti: [], combo: [], errori: 0, avvisi: 0 });
  for (const x of [...d.alimenti, ...d.combo]) { assert.ok(x.id.startsWith('es-')); assert.equal(x.esempio, true); }
  assert.ok(d.alimenti.every(a => a.marca === '' && ['tabella', 'stima'].includes(a.fonte) && !a.tag.includes('pesce')));
  for (const [giorno, pasti] of Object.entries(d.settimana)) {
    assert.deepEqual(Object.keys(pasti), PASTI, giorno);
    for (const [p, id] of Object.entries(pasti)) assert.ok(piano(m('comboProponibili')(d, p)).some(c => c.id === id), giorno + ' ' + p);
  }
  const t = m('bilancioSettimana')(d, GIO).previsto, media = { ...t };
  for (const k of ['kcal', 'p', 'c', 'g', 'fibre', 'sale']) media[k] = t[k] / 7;
  const esito = piano(m('confrontaSoglie')(media, m('soglieDelGiorno')(d, GIO), { obiettivo: m('obiettivoGiorno')(d, GIO).senzaExtra }));
  for (const [k, v] of Object.entries(esito)) assert.equal(v.stato, 'dentro', k + ' ' + v.valore);
});

test('settimana tipo: media sui giorni pieni, obiettivo con le sedute, pasti vuoti, profilo incompleto', () => {
  const f = m('settimanaTipo'), d = base(), s = f(d, GIO), o = m('obiettivoGiorno')(d, GIO);
  assert.equal(s.giorniPieni, 7); assert.equal(s.pastiVuoti, 0); assert.equal(s.quotaStimata, 1);
  vicino(s.media, s.giorni.reduce((n, g) => n + g.previsto.kcal, 0) / 7);
  vicino(s.obiettivo, o.senzaExtra + 300 * 3 / 7);
  vicino(s.differenza, s.media - s.obiettivo);
  assert.equal(s.giorni.filter(g => g.allenamento).length, 3);
  assert.ok(s.giorni.every(g => g.stati.kcal && g.stati.p));
  delete d.settimana.lun.pranzo; d.settimana.mar = {};
  const v = f(d, GIO);
  assert.equal(v.giorniPieni, 5); assert.equal(v.pastiVuoti, 6);
  vicino(v.media, v.giorni.slice(2).reduce((n, g) => n + g.previsto.kcal, 0) / 5);
  d.settimana = {};
  assert.deepEqual([f(d, GIO).media, f(d, GIO).differenza, f(d, GIO).stato], [null, null, null]);
  const senza = f({ ...base(), profilo: {} }, GIO);
  assert.ok(senza.media > 0); assert.deepEqual([senza.obiettivo, senza.stato, senza.giorni[0].stati], [null, null, null]);
});

test('alimento eliminato: avviso nella combo che lo usa già, errore in una nuova', () => {
  const via = { ...pane, eliminato: true }, mia = { id: 'a', nome: 'Toast', tipo: 'spuntino', ingredienti: [{ alimento: 'x', grammi: 50 }], stima: null };
  const c = m('controllaCombo');
  assert.deepEqual(piano(c(mia, [via], [mia])).map(p => p.livello), ['avviso']);
  assert.deepEqual(piano(c(mia, [via], [])).map(p => p.livello), ['errore']);
});

test('soglie su peso di riferimento: i tre minimi stanno sempre nell\'obiettivo', () => {
  const p = (sesso, eta, altezza, peso) => ({ profilo: { sesso, eta, altezza, peso, attivita: 1.2 }, percorso: { deficit: 0.2 } });
  for (const d of [p('F', 50, 160, 100), p('M', 45, 170, 140), p('M', 90, 200, 101), p('F', 80, 150, 45), p('M', 40, 175, 80)]) {
    const s = m('soglieDelGiorno')(d, GIO), o = m('obiettivoGiorno')(d, GIO);
    assert.ok(s.p.min * 4 + s.c.min * 4 + s.g.min * 9 <= o.senzaExtra + 1e-6, JSON.stringify(d.profilo));
    assert.ok(s.c.min > 0 && s.c.min <= s.c.max);
  }
  vicino(m('soglieDelGiorno')(p('F', 50, 160, 100), GIO).p.min, 1.6 * 64); vicino(m('soglieDelGiorno')(p('M', 40, 175, 70), GIO).p.min, 112);
});

test('fotografia: il pasto segnato non cambia modificando o togliendo combo e alimenti', () => {
  const d = base(), f = (p, r) => piano(m('fotografaPasto')(d, GIO, p, r)), conta = () => piano(m('totaleGiorno')(d, GIO));
  const uovo = d.combo.find(c => c.id === d.settimana.gio.colazione);
  d.giorni[GIO] = { pasti: { colazione: f('colazione', { stato: 'piano' }), spuntino1: f('spuntino1', { stato: 'saltato' }), pranzo: f('pranzo', { stato: 'combo', combo: 'es-lib-fuori' }),
    cena: f('cena', { stato: 'voci', voci: [{ alimento: 'es-banana', grammi: 200 }, { nome: 'Pizza', kcal: 300, p: 10, c: 40, g: 10, fonte: 'etichetta' }] }) } };
  const { colazione, spuntino1, pranzo, cena } = d.giorni[GIO].pasti;
  assert.deepEqual([colazione.stato, colazione.combo, colazione.nome], ['piano', uovo.id, uovo.nome]); assert.deepEqual(spuntino1, { stato: 'saltato' });
  assert.deepEqual(Object.keys(pranzo.valori), ['kcal', 'p', 'c', 'g', 'fibre', 'sale', 'kcalStimate', 'margineKcal']); assert.equal(pranzo.valori.kcalStimate, 800);
  assert.equal(cena.nome, 'Banana, Pizza'); assert.deepEqual(cena.valori.incompleti, ['fibre', 'sale']); assert.equal(cena.valori.kcalStimate, 430, 'una voce libera è sempre una stima');
  const { colazione: v } = conta().pasti, diretto = piano(m('totaleCombo')(uovo, d.alimenti));
  for (const k of Object.keys(diretto)) assert.deepEqual(v[k], diretto[k], k); assert.equal(v.fotografato, true);
  const prima = conta();
  uovo.ingredienti[0].grammi = 500; uovo.nome = 'Altro'; d.alimenti.forEach(a => { a.per100.kcal *= 2; a.fonte = 'etichetta'; });
  assert.deepEqual(conta(), prima);
  d.combo = []; d.alimenti = []; d.settimana = {};
  assert.deepEqual(conta(), prima);
});

test('fotografia: segnare di nuovo prende i valori di adesso; combo ignota e pasto senza fotografia', () => {
  const d = base(), f = r => piano(m('fotografaPasto')(d, GIO, 'pranzo', r)), foto = f({ stato: 'combo', combo: 'es-pra-pollo-riso' });
  d.combo.find(c => c.id === 'es-pra-pollo-riso').ingredienti = [{ alimento: 'es-banana', grammi: 100 }];
  assert.equal(f(foto).valori.kcal, 65); assert.notEqual(foto.valori.kcal, 65);
  assert.deepEqual(f({ stato: 'combo', combo: 'boh' }), { stato: 'combo', combo: 'boh' }); assert.equal(f(null), null);
  d.alimenti[0].per100.sale = null; d.combo.push({ id: 'k', nome: 'K', tipo: 'pranzo', ingredienti: [{ alimento: 'es-uovo', grammi: 100 }] });
  assert.equal(f({ stato: 'combo', combo: 'k' }).valori.sale, null, 'un dato mancante non è zero');
  d.giorni[GIO] = { pasti: { pranzo: { stato: 'combo', combo: 'es-pra-pollo-riso' } } };
  const t = m('totalePasto')(d, GIO, 'pranzo'); assert.equal(t.kcal, 65); assert.equal(t.fotografato, false);
  d.giorni[GIO].pasti.pranzo.valori = { kcal: 500 };
  assert.equal(m('totalePasto')(d, GIO, 'pranzo').quotaStimata, 1, 'fotografia incompleta: vale come stima'); assert.ok(m('totalePasto')(d, GIO, 'pranzo').incompleti.includes('p'));
});
