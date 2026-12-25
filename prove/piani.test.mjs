// Prove di src/31-piani.js e di ciò che lo regge in 30-archivio.js: settimane salvate, archivio, passaggio dai dati vecchi, unione fra dispositivi.
// La domanda di ogni prova è la stessa: qualcosa si è perso?
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTORE_DATI, carica, depositoFinto } from './carica.mjs';

const m = carica([...MOTORE_DATI, '31-piani.js']);
const piatto = v => JSON.parse(JSON.stringify(v)), uguale = (a, b, nota) => assert.deepEqual(piatto(a), piatto(b), nota);
const controlla = d => m('controlla')(piatto(d)), unisci = (a, b) => m('unisciDati')(a, b), vivi = e => piatto(m('vivi')(e)), impronta = m('improntaSettimana');
const nuovi = () => m('datiNuovi')(), T = Date.UTC(2026, 11, 25, 12), GIORNI = piatto(m('GIORNI_SETTIMANA'));
const f = nome => m(nome);
const combo = (id, altro = {}) => ({ id, nome: 'Combo ' + id, tipo: 'pranzo', ingredienti: [], stima: { kcal: 500, p: 1, c: 1, g: 1, fibre: 1, sale: 1 }, modificato: 1, ...altro });
const tutta = id => Object.fromEntries(GIORNI.map(g => [g, { pranzo: id, cena: id }]));
const conCombo = (settimana, altro = {}) => controlla({ combo: ['a', 'b', 'c'].map(x => combo(x)), settimana, modificati: { settimana: T }, ...altro });
// tutte le settimane che si possono ancora ritrovare: in uso, salvate, in archivio
const ritrovabili = d => new Set([impronta(d.settimana), ...d.settimane.filter(s => !s.svuotato).map(s => impronta(s.giorni))]);

test('dati della versione precedente: si aprono senza perdere nulla, e la settimana entra fra le salvate', () => {
  const vecchi = { schema: 1, imp: { tema: 'scuro' }, combo: [combo('a')], alimenti: [], settimana: { lun: { pranzo: 'a' } }, modificati: { settimana: T }, giorni: { '2026-12-21': { pasti: { pranzo: { stato: 'piano' } }, modificato: 3 } }, futuro: 1 };
  const deposito = depositoFinto({ '{{NOME}}-dati': JSON.stringify(vecchi) }), letto = carica([...MOTORE_DATI, '31-piani.js'], { localStorage: deposito })('leggiArchivio')();
  assert.equal(letto.esito, 'ok');
  const d = piatto(letto.dati);
  uguale([d.settimana.lun, d.combo[0].nome, d.giorni['2026-12-21'].pasti, d.futuro], [{ pranzo: 'a' }, 'Combo a', { pranzo: { stato: 'piano' } }, 1]);
  uguale(d.settimane.map(s => [s.nome, s.origine, s.giorni.lun, s.id === d.settimanaInUso]), [['La mia settimana', 'mia', { pranzo: 'a' }, true]]);
  assert.equal(JSON.stringify(controlla(d)), JSON.stringify(d), 'rileggere non aggiunge altro');
  uguale(controlla({ ...vecchi, settimana: {} }).settimane, []);
  uguale([nuovi().settimane.map(s => [s.id, s.nome, s.esempio]), nuovi().settimanaInUso], [[['es-settimana', 'Settimana di esempio', true]], 'es-settimana']);
  uguale([m('datiNuovi')(false).settimane, m('datiNuovi')(false).settimanaInUso], [[], null]);
});

test('settimane salvate non valide: rifiutate; origine ignota e id che non c\'è: rimessi a posto', () => {
  for (const s of [5, [{ nome: 'x' }], [{ id: 'x' }], [{ id: 'x', nome: 'X', giorni: { lun: 3 } }]]) assert.throws(() => controlla({ settimane: s }));
  const d = controlla({ settimane: [{ id: 'x', nome: 'X', origine: 'boh', giorni: {} }], settimanaInUso: 'y' });
  assert.deepEqual([d.settimane[0].origine, d.settimanaInUso], ['mia', null]);
});

test('salvare e mettere in uso: quella ritoccata si salva da sola, il registro non cambia, una copia in superficie basta per Annulla', () => {
  const d = nuovi(), prima = JSON.stringify(d), e = { ...d };
  const id = f('nuovaSettimana')(e, { nome: 'Piano', origine: 'professionista', giorni: tutta('es-lib-fuori'), nota: 'x' }, T);
  assert.equal(e.settimanaInUso, 'es-settimana', 'salvarla non la mette in uso');
  assert.equal(f('nuovaSettimana')(e, { nome: 'Altro nome', origine: 'professionista', giorni: tutta('es-lib-fuori') }, T), id, 'uguale: nessun doppione');
  assert.notEqual(f('nuovaSettimana')({ ...e }, { nome: 'Mia', giorni: tutta('es-lib-fuori') }, T), id, 'con un\'altra origine è un\'altra');
  e.settimana = { ...e.settimana, lun: { pranzo: 'es-lib-fuori' } };
  e.giorni = Object.fromEntries(['2026-12-21', '2026-12-22'].map(g => [g, { pasti: { pranzo: { stato: 'piano' } }, allenamento: null, peso: null, vita: null, modificato: 1 }]));
  const ritoccata = impronta(e.settimana), martedi = e.settimana.mar.pranzo;
  assert.deepEqual([f('pianiStato')(e).cambiata, f('pianiStato')(e).salvata], [true, false]);
  f('usaSettimana')(e, id, T);
  assert.deepEqual([e.settimanaInUso, impronta(e.settimana) === impronta(tutta('es-lib-fuori')), e.settimane.length, f('pianoDelProfessionista')(e)], [id, true, 3, true]);
  assert.equal(e.giorni['2026-12-22'].pasti.pranzo.combo, martedi, 'il pasto già segnato nomina la combo di allora');
  const salvata = e.settimane.find(s => impronta(s.giorni) === ritoccata);
  assert.deepEqual([salvata.nome, salvata.origine], ['Settimana di esempio (25/12/2026)', 'mia']);
  f('usaSettimana')(e, salvata.id, T + 1); f('usaSettimana')(e, id, T + 2); f('usaSettimana')(e, 'non-c-e', T + 3);
  assert.deepEqual([e.settimane.length, e.settimanaInUso], [3, id], 'avanti e indietro non moltiplica le settimane');
  assert.equal(JSON.stringify(d), prima, 'i dati di partenza non cambiano');
  uguale(controlla(e), e);
});

test('salvare quella di adesso: sempre una voce nuova, quella da cui viene resta; l\'origine si tramanda', () => {
  const d = conCombo(tutta('a'));
  const id = f('nuovaSettimana')(d, { nome: 'Piano', origine: 'professionista', giorni: tutta('b') }, T);
  f('usaSettimana')(d, id, T);
  assert.equal(f('salvaSettimana')(d, { nome: 'Uguale' }, T), id, 'non è cambiata: è già salvata');
  d.settimana = { ...d.settimana, lun: { pranzo: 'c' } };
  assert.equal(f('pianoDelProfessionista')(d), true, 'ritoccata resta sua');
  const due = f('salvaSettimana')(d, {}, T);
  const s = d.settimane.find(x => x.id === due);
  assert.deepEqual([s.nome, s.origine, d.settimanaInUso, impronta(d.settimane.find(x => x.id === id).giorni) === impronta(tutta('b'))], ['Piano (25/12/2026)', 'professionista', due, true]);
  f('pianiRinomina')(d, due, { nome: '  La mia ', origine: 'mia', nota: ' n ' }, T);
  uguale([d.settimane.find(x => x.id === due).nome, d.settimane.find(x => x.id === due).nota, f('pianoDelProfessionista')(d)], ['La mia', 'n', false]);
  const copia = f('pianiDuplica')(d, id, '', T);
  assert.deepEqual([d.settimane.length, d.settimane.find(x => x.id === copia).nome, d.settimane.find(x => x.id === copia).origine, new Set(d.settimane.map(x => x.id)).size], [4, 'Piano (copia)', 'professionista', 4]);
  assert.equal(f('pianoDelProfessionista')(f('usaSettimana')({ ...d }, copia, T + 9)), true, 'la copia in uso sospende i tagli come l\'originale');
  const nuovi = f('datiNuovi')(), esempio = f('pianiDuplica')(nuovi, nuovi.settimanaInUso, '', T);
  assert.equal(nuovi.settimane.find(x => x.id === esempio).origine, 'mia', 'la copia di un esempio è di chi usa l\'app');
});

test('archivio: alimenti, combo e settimane tornano interi; un nome preso intanto riceve la data', () => {
  const d = nuovi();
  for (const [elenco, id] of [['alimenti', 'es-uovo'], ['combo', 'es-col-tacchino'], ['settimane', 'es-settimana']]) {
    const prima = piatto(d[elenco].find(r => r.id === id));
    f('archivia')(d, elenco, id, T);
    assert.deepEqual([vivi(d[elenco]).some(r => r.id === id), f('archiviati')(d, elenco).map(r => r.id).join()], [false, id]);
    f('ripristina')(d, elenco, id, T + 1);
    const { esempio: _e, ...atteso } = prima;
    uguale(d[elenco].find(r => r.id === id), { ...atteso, modificato: T + 1 });
    assert.equal(f('archiviati')(d, elenco).length, 0);
  }
  f('archivia')(d, 'alimenti', 'es-uovo', T + 2);
  d.alimenti = [...d.alimenti, { ...d.alimenti.find(a => a.id === 'es-riso'), id: 'altro', nome: 'uovo intero' }];
  f('ripristina')(d, 'alimenti', 'es-uovo', T + 3);
  assert.equal(d.alimenti.find(a => a.id === 'es-uovo').nome, 'Uovo intero (25/12/2026)');
});

test('una combo in archivio si legge ancora nella settimana in uso, nelle salvate e nei giorni segnati: mai un buco', () => {
  const d = nuovi(), lunedi = '2026-12-21', posto = () => f('pianiPosto')(d, d.settimane[0].giorni, 'lun', 'pranzo');
  d.giorni = { [lunedi]: { pasti: { pranzo: { stato: 'piano', combo: 'es-pra-pollo-riso' } }, modificato: 1 } };
  const prima = [f('totalePasto')(d, lunedi, 'pranzo').kcal, f('pianiConti')(d, d.settimane[0].giorni, lunedi).media, posto().kcal];
  f('archivia')(d, 'combo', 'es-pra-pollo-riso', T); f('archivia')(d, 'alimenti', 'es-pollo', T);
  for (let i = 0; i < 2; i++) {
    uguale([f('totalePasto')(d, lunedi, 'pranzo').kcal, f('pianiConti')(d, d.settimane[0].giorni, lunedi).media, posto().kcal], prima);
    uguale([posto().nome, posto().archiviata, f('totalePasto')(d, lunedi, 'pranzo').nome], ['Pollo, riso e pomodori', true, 'Pollo, riso e pomodori']);
    uguale(f('pianiSvuota')(d, T + 1), { tolti: 0, restano: 2 }, 'nemmeno svuotando');
  }
});

test('svuotare: toglie solo ciò che nessuno usa, non torna dall\'altro dispositivo, e se di là serve ancora torna intero', () => {
  const d = conCombo(tutta('a'), { alimenti: [{ id: 'x', nome: 'X', per100: { kcal: 1 }, modificato: 1 }, { id: 'y', nome: 'Y', per100: { kcal: 2 }, modificato: 1 }] }), di_la = piatto(d);
  for (const [e, id] of [['combo', 'a'], ['combo', 'b'], ['alimenti', 'x'], ['alimenti', 'y']]) f('archivia')(d, e, id, T);
  uguale(f('pianiSvuota')(d, T + 1), { tolti: 3, restano: 1 });
  assert.deepEqual([f('archiviati')(d, 'combo').map(c => c.id).join(), f('archiviati')(d, 'alimenti').length], ['a', 0]);
  uguale(controlla(d), d);
  const u = unisci(d, controlla(di_la));
  assert.deepEqual([f('archiviati')(u, 'alimenti').length, vivi(u.alimenti).length, vivi(u.combo).map(c => c.id).join()], [0, 0, 'c']);
  // di là una combo nuova usa l'alimento svuotato qui
  const conX = controlla({ ...di_la, combo: [...di_la.combo, combo('nuova', { stima: null, ingredienti: [{ alimento: 'x', grammi: 100 }], modificato: T + 5 })] });
  for (const [p, q] of [[d, conX], [conX, d]]) {
    const v = unisci(p, q), x = v.alimenti.find(a => a.id === 'x');
    assert.deepEqual([x.nome, x.per100.kcal, x.eliminato, x.svuotato, f('totaleCombo')(v.combo.find(c => c.id === 'nuova'), v.alimenti).kcal], ['X', 1, true, undefined, 1]);
    assert.equal(m('novitaUnione')(v, q), '');
  }
});

test('due dispositivi con settimane diverse: vince la più recente, l\'altra resta fra le salvate, da tutte e due le parti', () => {
  const qui = conCombo(tutta('a')), la = conCombo(tutta('b'), { modificati: { settimana: T + 10 } });
  qui.settimana = { ...qui.settimana, lun: { pranzo: 'c' } };   // ritoccata e mai salvata
  const attese = [impronta(qui.settimana), impronta(la.settimana)];
  const x = unisci(qui, la), y = unisci(la, qui);
  for (const u of [x, y]) {
    assert.deepEqual([impronta(u.settimana), u.settimanaInUso], [attese[1], la.settimanaInUso]);
    assert.ok(attese.every(a => vivi(u.settimane).some(s => impronta(s.giorni) === a)));
    uguale(controlla(u), u);
    assert.deepEqual([m('novitaUnione')(u, qui), m('novitaUnione')(u, la)], ['', '']);
  }
  assert.deepEqual(vivi(x.settimane).map(s => s.id).sort(), vivi(y.settimane).map(s => s.id).sort(), 'le due parti arrivano allo stesso elenco');
  uguale(unisci(x, y).settimane.length, x.settimane.length);
});

test('la stessa settimana ritoccata: sincronizzare spesso non riempie l\'elenco, e l\'ultima versione sostituita sta in archivio', () => {
  let qui = conCombo(tutta('a')), la = piatto(qui);
  for (let i = 1; i <= 6; i++) {
    qui = { ...qui, settimana: { ...qui.settimana, [GIORNI[i % 7]]: { pranzo: i % 2 ? 'b' : 'c', cena: 'a' } }, modificati: { ...qui.modificati, settimana: T + i } };
    const sostituita = impronta(la.settimana);
    la = unisci(la, qui);
    assert.ok(ritrovabili(la).has(sostituita), 'giro ' + i);
    qui = unisci(qui, la);
  }
  assert.deepEqual([vivi(la.settimane).length, f('archiviati')(la, 'settimane').map(s => s.nome).join()], [1, 'La mia settimana, versione precedente']);
  const slot = f('archiviati')(la, 'settimane')[0], contenuto = impronta(slot.giorni);
  f('ripristina')(la, 'settimane', slot.id, T + 50);
  la = unisci(la, { ...qui, settimana: { ...qui.settimana, dom: { pranzo: 'c' } }, modificati: { ...qui.modificati, settimana: T + 99 } });
  assert.equal(impronta(vivi(la.settimane).find(s => s.id === slot.id).giorni), contenuto, 'se ripristinata non si riscrive più');
});

test('togliere gli esempi: la settimana di esempio va in archivio con le sue combo, e si può rimettere in uso', () => {
  const d = m('togliEsempi')(nuovi(), T);
  assert.deepEqual([vivi(d.settimane).length, d.settimanaInUso, m('quantiEsempi')(d), f('archiviati')(d, 'settimane').length], [0, null, 0, 1]);
  f('ripristina')(d, 'settimane', 'es-settimana', T + 1); f('usaSettimana')(d, 'es-settimana', T + 2);
  assert.equal(impronta(d.settimana), impronta(m('SETTIMANA_ESEMPIO')));
  assert.ok(f('pianiConti')(d, d.settimana, '2026-12-25').media > 0);
});

test('confronto e orfani: solo da leggere', () => {
  const d = conCombo(tutta('a'), { alimenti: [{ id: 'x', nome: 'X', per100: { kcal: 1 }, modificato: 1 }] });
  d.combo = d.combo.map(c => c.id === 'b' ? { ...c, stima: { ...c.stima, kcal: 700 } } : c);
  const cinque = x => Object.fromEntries(GIORNI.map(g => [g, Object.fromEntries(piatto(m('PASTI_GIORNO')).map(p => [p, 'a']).concat([['cena', x]]))]));
  const a = f('nuovaSettimana')(d, { nome: 'A', giorni: cinque('a') }, T), b = f('nuovaSettimana')(d, { nome: 'B', giorni: { ...cinque('b'), dom: {} } }, T), prima = JSON.stringify(d);
  const c = f('pianiConfronta')(d, a, b, '2026-12-25');
  assert.deepEqual([c.a.media, c.b.media, c.differenza, c.uguali, c.pasti.length], [2500, 2700, 200, 24, 11]);
  uguale([c.pasti[0].giorno, c.pasti[0].pasto, c.pasti[0].b.nome, c.pasti[0].differenza, c.pasti.at(-1).b, c.pasti.at(-1).differenza], ['lun', 'cena', 'Combo b', 200, null, null]);
  assert.equal(f('pianiConfronta')(d, null, 'boh', '2026-12-25'), null);
  uguale([f('pianiOrfani')(d).combo.map(x => x.id), f('pianiOrfani')(d).alimenti.map(x => x.id)], [['c'], ['x']]);
  assert.equal(JSON.stringify(d), prima);
});

test('versione precedente ripristinata: torna come voce a sé, quella che l\'ha sostituita resta', () => {
  const c = (kcal, modificato) => f('controlla')({ alimenti: [{ id: 'a', nome: 'Pane', per100: { kcal, p: 1, c: 1, g: 1, fibre: 1, sale: 1 }, modificato }] });
  const d = f('unisciDati')(c(250, 1), c(260, 2)), [voce] = f('archiviati')(d, 'alimenti');
  f('ripristina')(d, 'alimenti', voce.id, T);
  uguale(d.alimenti.map(a => [a.nome, a.per100.kcal, !!a.eliminato]), [['Pane', 260, false], ['Pane, versione precedente', 250, false]]);
});

test('giorni sotto il minimo: si contano i giorni con dei pasti, anche se qualcuno è vuoto; per un professionista è informazione', () => {
  const d = f('datiNuovi')(), stima = kcal => ({ kcal, p: 10, c: 10, g: 10, fibre: 1, sale: 1 });
  d.combo.push(...[['poco', 180], ['tanto', 500]].map(([id, kcal]) => ({ id, nome: id, tipo: 'libero', ingredienti: [], stima: stima(kcal), modificato: 1 })));
  const cinque = id => Object.fromEntries(['colazione', 'spuntino1', 'pranzo', 'spuntino2', 'cena'].map(p => [p, id]));
  const giorni = { lun: cinque('poco'), mar: cinque('tanto'), mer: { pranzo: 'tanto', cena: 'tanto' }, gio: {} }, data = '2026-12-25';
  const { quanti, vuoti, soglia } = f('pianiSottoMinimo')(d, giorni, data);
  assert.deepEqual([quanti, vuoti, soglia], [2, 1, f('sogliaMinima')(d, data)]);
  assert.match(f('pianiBassi')(d, giorni, data), /^2 giorni sotto il minimo di 1\.\d{3} kcal, 1 con pasti vuoti\.$/);
  assert.match(f('pianiBassi')(d, giorni, data, true), /ne decide chi ha scritto il piano\.$/);
  assert.equal(f('pianiBassi')(d, { mar: cinque('tanto') }, data), '');
  assert.equal(f('pianiBassi')({ ...d, profilo: {} }, giorni, data), '', 'senza profilo non si giudica');
});
