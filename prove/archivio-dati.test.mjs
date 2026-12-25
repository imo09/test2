// Prove della forma dei dati dell'app (docs/contratti.md, sezione D): controllo, unione con eliminati, registro dei giorni, esempi.
// Usano record scritti qui, non quelli di 25-esempi.js: gli esempi possono cambiare senza rompere queste prove.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTORE_DATI, carica, depositoFinto } from './carica.mjs';

const MOTORE = MOTORE_DATI;
const piatto = v => JSON.parse(JSON.stringify(v));
const uguale = (a, b, nota) => assert.deepEqual(piatto(a), piatto(b), nota);
const m = carica(MOTORE), controlla = d => m('controlla')(piatto(d)), unisci = m('unisciDati'), novita = m('novitaUnione');

const PER100 = { kcal: 50, p: 1, c: 10, g: 0.5, fibre: 2, sale: 0 };
const alimento = (id, modificato, altro = {}) => ({ id, nome: 'Alimento ' + id, per100: PER100, modificato, ...altro });
const combo = (id, modificato, altro = {}) => ({ id, nome: 'Combo ' + id, tipo: 'pranzo', ingredienti: [], modificato, ...altro });
const giornata = (modificato, altro = {}) => ({ pasti: {}, modificato, ...altro });
const ids = elenco => elenco.map(r => r.id).sort().join(' ');

test('dati nuovi: con gli esempi e senza; i modelli di seduta e il profilo neutro ci sono sempre', () => {
  const pieni = m('datiNuovi')(), vuoti = m('datiNuovi')(false);
  assert.ok(pieni.alimenti.length && pieni.combo.length && pieni.alimenti.every(a => a.esempio) && pieni.combo.every(c => c.esempio), 'esempi dichiarati tali');
  assert.deepEqual([vuoti.alimenti.length, vuoti.combo.length, vuoti.sedute.length > 0, vuoti.sedute.length], [0, 0, true, pieni.sedute.length]);
  uguale(Object.keys(vuoti.settimana), ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']);
  assert.ok(Object.values(vuoti.settimana).every(g => Object.keys(g).length === 0));
  assert.match(pieni.percorso.inizio, /^\d{4}-\d{2}-\d{2}$/);
  uguale([pieni.giorni, pieni.allenamenti, pieni.modificati], [{}, [], { profilo: 0, percorso: 0, settimana: 0 }]);
  pieni.profilo.peso = 1; pieni.alimenti[0].nome = 'cambiato'; pieni.sedute[0].esercizi.length = 0;
  assert.notEqual(m('datiNuovi')().profilo.peso, 1, 'cambiare i dati non cambia le costanti di partenza');
  assert.ok(m('datiNuovi')().alimenti[0].nome !== 'cambiato' && m('datiNuovi')().sedute[0].esercizi.length > 0);
});

test('controlla: completa i campi mancanti, conserva quelli che non conosce, un valore mancante resta mancante', () => {
  const d = controlla({ alimenti: [{ id: 'a', nome: 'Pane', per100: { kcal: 250 }, colore: 'ambra' }], combo: [{ id: 'c', nome: 'Fuori', stima: { kcal: 700 } }],
    giorni: { '2026-01-05': { peso: 80, umore: 'buono' } }, allenamenti: [{ id: 's', data: '2026-01-05' }], profilo: { peso: 70, nota: 'x' }, settimana: { lun: { pranzo: 'c' } }, futuro: [1] });
  uguale(d.alimenti[0], { marca: '', per100: { kcal: 250, p: null, c: null, g: null, fibre: null, sale: null }, porzione: 100, unita: null, reparto: 'altro', fonte: 'stima', tag: [], id: 'a', nome: 'Pane', colore: 'ambra', modificato: 0 });
  uguale(d.combo[0].stima, { kcal: 700, p: null, c: null, g: null, fibre: null, sale: null });
  uguale(d.giorni['2026-01-05'], { pasti: {}, allenamento: null, peso: 80, vita: null, umore: 'buono', modificato: 0 });
  uguale(d.allenamenti[0], { seduta: null, serie: [], cardioMinuti: 0, id: 's', data: '2026-01-05', modificato: 0 });
  uguale([d.profilo.peso, d.profilo.nota, d.profilo.altezza, d.percorso.deficit, d.settimana.lun, d.settimana.dom, d.futuro, d.schema, d.imp.tema], [70, 'x', m('PROFILO_NEUTRO').altezza, m('PERCORSO_PARTENZA').deficit, { pranzo: 'c' }, {}, [1], 1, 'auto']);
  assert.equal(JSON.stringify(controlla(d)), JSON.stringify(d), 'ricontrollare non cambia nulla, nemmeno l\'ordine dei campi');
});

test('controlla conserva ciò che i motori scrivono: percorso, seduta in corso, fotografia dei pasti, allenamento detto a mano', () => {
  const percorso = { inizio: '2026-01-05', traguardo: 75, rimandata: '2026-02-01', modifiche: [{ data: '2026-01-20', cosa: 'traguardo', da: null, a: 75 }] };
  const sedutaInCorso = { id: 's', data: '2026-01-20', esercizi: [{ esercizio: 'plank', serie: 3 }], serie: [], posto: 1 };
  const pranzo = { stato: 'combo', combo: 'c', nome: 'Pasta', valori: { kcal: 500, p: 20, c: 80, g: 10, fibre: 5, sale: 1, kcalStimate: 100, margineKcal: 40 } };
  const giorni = { '2026-01-20': { pasti: { pranzo }, allenamento: false }, '2026-01-21': { pasti: {}, allenamento: true }, '2026-01-22': {} };
  const d = controlla({ percorso, sedutaInCorso, giorni });
  for (const [k, v] of Object.entries(percorso)) uguale(d.percorso[k], v, k);
  uguale(d.sedutaInCorso, sedutaInCorso);
  uguale(d.giorni['2026-01-20'].pasti.pranzo, pranzo);
  uguale(Object.values(d.giorni).map(g => g.allenamento), [false, true, null]);
  uguale(m('datiNuovi')().percorso.esclusi, []);
  uguale(unisci(controlla({ giorni: {} }), d).giorni['2026-01-20'].pasti.pranzo, pranzo, 'e l\'unione la porta intera');
});

test('controlla: dati inutilizzabili rifiutati, e all\'avvio messi da parte', () => {
  const guasti = [null, 5, [], {}, { voci: [] }, { alimenti: {} }, { alimenti: [{ nome: 'senza id' }] }, { alimenti: [{ id: 'a' }] }, { combo: [{ id: 'c', nome: 'C', ingredienti: [{ alimento: 'a' }] }] },
    { combo: [{ id: 'c', nome: 'C', ingredienti: 'pane' }] }, { giorni: [] }, { giorni: { ieri: {} } }, { giorni: { '2026-01-05': { pasti: { pranzo: 'sì' } } } }, { giorni: { '2026-01-05': { pasti: { pranzo: { stato: 'voci' } } } } },
    { settimana: { lun: 'x' } }, { profilo: 3 }, { percorso: { esclusi: 'pesce' } }, { sedute: [{ id: 's', nome: 'A', esercizi: [{}] }] }, { allenamenti: [{ id: 'x' }] }, { allenamenti: [{ id: 'x', data: '2026-01-05', serie: [null] }] },
    { giorni: { '2026-01-05': { pasti: { pranzo: { stato: 'voci', voci: [null] } } } } }, { percorso: { modifiche: 'x' } }, { percorso: { modifiche: [{ cosa: 'deficit' }] } }, { sedutaInCorso: 5, giorni: {} }, { sedutaInCorso: { data: '2026-01-05', esercizi: [null], serie: [] }, giorni: {} }];
  for (const g of guasti) assert.throws(() => controlla(g), undefined, JSON.stringify(g));
  const grezzo = JSON.stringify({ alimenti: [{ nome: 'senza id' }] }), deposito = depositoFinto({ '{{NOME}}-dati': grezzo });
  const letto = carica(MOTORE, { localStorage: deposito })('leggiArchivio')();
  assert.deepEqual([letto.esito, letto.daParte, deposito.mappa.get('{{NOME}}-dati')], ['illeggibile', true, grezzo]);
});

test('controlla: due record con lo stesso id diventano uno, il più recente; un eliminato basta che abbia l\'id', () => {
  const d = controlla({ alimenti: [alimento('a', 5, { nome: 'vecchio' }), alimento('a', 9, { nome: 'nuovo' }), { id: 'b', eliminato: true, modificato: 3 }] });
  uguale(d.alimenti.map(a => a.nome || null), ['nuovo', null]);
  assert.equal(ids(m('vivi')(d.alimenti)), 'a');
});

test('unione: vince la modifica più recente, e un\'eliminazione è una modifica', () => {
  const miei = controlla({ alimenti: [alimento('a', 10), alimento('b', 20, { eliminato: true }), alimento('c', 30), alimento('d', 5, { eliminato: true })] });
  const altri = controlla({ alimenti: [alimento('a', 15, { eliminato: true }), alimento('b', 10), alimento('c', 25, { eliminato: true }), alimento('d', 8), alimento('e', 1)] });
  for (const [x, y] of [[miei, altri], [altri, miei]]) assert.equal(ids(m('vivi')(unisci(x, y).alimenti)), 'c d e', 'stesso risultato da tutte e due le parti');
  assert.equal(unisci(miei, altri).alimenti.length, 5, 'gli eliminati restano, per le unioni future');
  assert.equal(novita(miei, altri), '2 alimenti nuovi, 1 alimento eliminato');
  assert.equal(novita(unisci(miei, altri), altri), '', 'unire due volte non porta altro');
  assert.equal(novita(controlla({ combo: [combo('x', 1)] }), controlla({ combo: [combo('x', 2), combo('y', 1), combo('z', 1)] })), '2 combo nuove, 1 combo aggiornata');
});

test('unione dei giorni: giorno per giorno, vince il più recente', () => {
  const miei = controlla({ giorni: { '2026-01-05': giornata(10, { peso: 80 }), '2026-01-06': giornata(50, { peso: 79 }) } });
  const altri = controlla({ giorni: { '2026-01-05': giornata(20, { peso: 81 }), '2026-01-06': giornata(40, { peso: 90 }), '2026-01-07': giornata(1, { peso: 78 }) } });
  const u = unisci(miei, altri);
  uguale(Object.entries(u.giorni).map(([d, g]) => [d, g.peso]), [['2026-01-05', 81], ['2026-01-06', 79], ['2026-01-07', 78]]);
  assert.equal(u.giorni['2026-01-05'].id, undefined, 'nessun campo di servizio resta nel giorno');
  assert.equal(novita(miei, altri), '1 giorno nuovo, 1 giorno aggiornato');
  assert.equal(m('riassuntoDati')(u), '3 giorni segnati');
});

test('unione di profilo, percorso e settimana: per intero, solo se più recenti; le preferenze e i campi miei restano', () => {
  const miei = controlla({ profilo: { peso: 80, nota: 'mia' }, percorso: { sedute: 2 }, modificati: { percorso: 50 }, imp: { tema: 'scuro' } });
  const altri = controlla({ profilo: { peso: 70 }, percorso: { sedute: 4 }, modificati: { profilo: 5, percorso: 40 }, imp: { tema: 'chiaro' }, altrove: 1 });
  const u = unisci(miei, altri);
  uguale([u.profilo.peso, u.profilo.nota, u.percorso.sedute, u.modificati, u.imp.tema, u.altrove], [70, 'mia', 2, { profilo: 5, percorso: 50, settimana: 0 }, 'scuro', 1]);
  assert.equal(novita(miei, altri), 'profilo');
  assert.equal(miei.profilo.peso, 80, 'i dati di partenza non cambiano');
});

const giornoDa = iso => new Date(iso + 'T10:00').getTime();
test('dispositivo nuovo che importa una copia: il percorso non riparte da capo e nessun campo si perde', () => {
  // la copia: percorso cominciato il 4 dicembre dall'app, mai scelto a mano; poi un deficit cambiato, una proposta rimandata, un campo che l'app non conosce
  const vecchio = m('cambiaPercorso')(controlla({ percorso: { inizio: '2026-12-04', rimandata: '2027-01-10', nota: 'x' }, settimana: { lun: { pranzo: 'mia' } }, combo: [combo('mia', 1)], giorni: { '2026-12-05': giornata(1) }, modificati: { settimana: 9 } }), { deficit: 0.12, eta: 41 }, '2026-12-20');
  for (const toccato of [0, giornoDa('2026-12-25')]) {   // il dispositivo nuovo: appena aperto, oppure con percorso e profilo già ritoccati oggi
    const nuovo = controlla({ profilo: {}, percorso: { inizio: '2026-12-25' }, modificati: { percorso: toccato, profilo: toccato } });
    const u = unisci(nuovo, vecchio), { percorso } = u;
    uguale([percorso.inizio, percorso.deficit, percorso.rimandata, percorso.nota, percorso.modifiche.length, u.profilo.eta, u.settimana.lun], ['2026-12-04', 0.12, '2027-01-10', 'x', 2, 41, { pranzo: 'mia' }]);
    assert.equal(novita(nuovo, vecchio), '1 combo nuova, 1 settimana salvata nuova, 1 giorno nuovo, profilo, percorso, inizio del percorso 04/12/2026, settimana tipo');
    assert.equal(novita(u, vecchio), '', 'unire due volte non porta altro');
    uguale(controlla(u), u);
    // e nell'altro verso il vecchio dispositivo non prende nulla dal nuovo
    assert.equal(novita(vecchio, nuovo), '');
    uguale(unisci(vecchio, nuovo).percorso, vecchio.percorso);
  }
});

test('inizio del percorso: scelto a mano vince sul più vecchio messo dall\'app; fra due scelti vale l\'ultimo', () => {
  const app = inizio => controlla({ percorso: { inizio } }), scelto = (inizio, quando) => m('cambiaPercorso')(app('2026-11-01'), { inizio }, quando);
  const casi = [[app('2026-12-25'), app('2026-12-04'), '2026-12-04'], [app('2026-12-01'), scelto('2026-12-14', '2026-12-10'), '2026-12-14'], [scelto('2026-12-14', '2026-12-10'), scelto('2027-01-04', '2026-12-20'), '2027-01-04']];
  for (const [x, y, atteso] of casi) assert.deepEqual([unisci(x, y).percorso.inizio, unisci(y, x).percorso.inizio], [atteso, atteso]);
});

test('storico del piano: le righe delle due parti si sommano, senza doppioni', () => {
  const base = controlla({ percorso: { inizio: '2026-11-02' } }), cambia = (d, v, quando) => m('cambiaPercorso')(d, v, quando);
  const comune = cambia(base, { deficit: 0.12 }, '2026-11-20'), qui = cambia(comune, { sedute: 4 }, '2026-12-01'), la = cambia(comune, { deficit: 0.18 }, '2026-12-05');
  for (const u of [unisci(qui, la), unisci(la, qui)]) uguale([u.percorso.deficit, u.percorso.sedute, u.percorso.modifiche.map(r => r.data + r.cosa)], [0.18, 4, ['2026-11-20deficit', '2026-12-01sedute', '2026-12-05deficit']]);
});

test('settimana tipo: una settimana vuota non cancella l\'altra, e le combo eliminate non tornano', () => {
  const piena = controlla({ settimana: { lun: { pranzo: 'a', cena: 'b' } }, combo: [combo('a', 1), combo('b', 1)], modificati: { settimana: 1 } });
  const vuota = controlla({ combo: [combo('b', 5, { eliminato: true })], modificati: { settimana: 9 } });
  uguale([unisci(vuota, piena).settimana.lun, unisci(piena, vuota).settimana.lun], [{ pranzo: 'a' }, { pranzo: 'a' }]);
});

test('seduta in corso: resta la mia; se non ne ho entra l\'altra e l\'anteprima lo dice, a meno che sia già nel diario', () => {
  const corso = (id, data = '2026-12-20') => ({ id, data, esercizi: [{ esercizio: 'plank' }], serie: [] });
  const senza = controlla({ sedutaInCorso: null, giorni: {} }), con = controlla({ sedutaInCorso: corso('s1'), giorni: {} }), altra = controlla({ sedutaInCorso: corso('s2'), giorni: {} });
  assert.deepEqual([unisci(senza, con).sedutaInCorso.id, novita(senza, con), unisci(altra, con).sedutaInCorso.id, novita(altra, con), unisci(con, senza).sedutaInCorso.id], ['s1', 'una seduta in corso', 's2', '', 's1']);
  const finita = controlla({ allenamenti: [{ id: 's1', data: '2026-12-20', modificato: 5 }], sedutaInCorso: null });
  assert.deepEqual([unisci(finita, con).sedutaInCorso, novita(finita, con)], [null, '']);
});

test('il passato non cambia con la settimana tipo: un pasto "da piano" ricorda la combo di allora', () => {
  // il 5 gennaio 2026 è un lunedì
  const miei = controlla({ settimana: { lun: { pranzo: 'vecchia', cena: 'uguale' } }, giorni: { '2026-01-05': giornata(1, { pasti: { pranzo: { stato: 'piano' }, cena: { stato: 'piano' }, colazione: { stato: 'saltato' } } }) } });
  const altri = controlla({ settimana: { lun: { pranzo: 'nuova', cena: 'uguale' } }, modificati: { settimana: 5 } });
  const u = unisci(miei, altri);
  uguale([u.settimana.lun.pranzo, u.giorni['2026-01-05'].pasti], ['nuova', { pranzo: { stato: 'piano', combo: 'vecchia' }, cena: { stato: 'piano' }, colazione: { stato: 'saltato' } }]);
});

test('togli gli esempi: spariscono anche dalla settimana; restano quelli usati da una combo propria e il registro', () => {
  const es = { esempio: true };
  const d = controlla({ alimenti: [alimento('pane', 1, es), alimento('mela', 1, es), alimento('mio', 1)],
    combo: [combo('es', 1, es), combo('mia', 1, { ingredienti: [{ alimento: 'mela', grammi: 100 }] })],
    settimana: { lun: { pranzo: 'es', cena: 'mia' } }, giorni: { '2026-01-05': giornata(1, { pasti: { pranzo: { stato: 'piano' } } }) } });
  assert.equal(m('quantiEsempi')(d), 2);
  const dopo = m('togliEsempi')(d, 1000);
  assert.deepEqual([ids(m('vivi')(dopo.alimenti)), ids(m('vivi')(dopo.combo)), m('quantiEsempi')(dopo)], ['mela mio', 'mia', 0]);
  uguale([dopo.settimana.lun, dopo.modificati.settimana, dopo.giorni['2026-01-05'].pasti.pranzo], [{ cena: 'mia' }, 1000, { stato: 'piano', combo: 'es' }]);
  assert.equal(ids(m('vivi')(unisci(dopo, d).alimenti)), 'mela mio', 'unendo una copia vecchia gli esempi non tornano');
  assert.equal(d.combo[0].eliminato, undefined, 'i dati di partenza non cambiano');
});

test('unione: un alimento o una combo sostituiti con altri valori vanno in archivio come versione precedente, e il riepilogo dice quante', () => {
  const pasta = grammi => combo('x', 10, { ingredienti: [{ alimento: 'a', grammi }] }), qui = controlla({ alimenti: [alimento('a', 5)], combo: [pasta(130)] });
  const la = controlla({ alimenti: [alimento('a', 9, { per100: { ...PER100, kcal: 60 } })], combo: [{ ...pasta(170), modificato: 20 }] });
  assert.equal(novita(qui, la), '1 alimento aggiornato, 1 combo aggiornata, 2 versioni precedenti in archivio');
  const u = unisci(qui, la), v = unisci(la, qui), prima = nome => u[nome].find(r => r.id.includes('-prima-'));
  uguale([u.combo, u.alimenti], [v.combo, v.alimenti], 'stesso risultato da tutte e due le parti');
  uguale([u.combo[0].ingredienti[0].grammi, prima('combo').ingredienti[0].grammi, prima('combo').nome, prima('combo').eliminato, prima('combo').modificato, prima('alimenti').per100.kcal], [170, 130, 'Combo x, versione precedente', true, 10, 50]);
  for (const altro of [qui, la]) { uguale(unisci(u, altro).combo, u.combo, 'unire ancora non aggiunge nulla'); assert.equal(novita(u, altro), ''); }
  assert.equal(novita(la, qui), '', 'chi ha già le versioni più recenti non riceve novità');
  uguale(controlla(u), u);
  // un terzo dispositivo con una versione sua: anche quella resta; svuotata, non torna
  const terzo = controlla({ combo: [{ ...pasta(99), modificato: 15 }] }), tre = unisci(u, terzo);
  uguale(tre.combo.filter(c => c.eliminato).map(c => c.ingredienti[0].grammi).sort(), [130, 99]);
  const vuoto = { ...tre, combo: tre.combo.map(c => c.eliminato ? { ...c, ingredienti: [], svuotato: true, modificato: 50 } : c) };
  uguale(unisci(vuoto, terzo).combo.filter(c => c.eliminato && !c.svuotato), []);
  // eliminata di là dopo una modifica di qui, con altri valori: la modifica non si perde
  uguale(unisci(qui, controlla({ combo: [{ ...pasta(170), modificato: 20, eliminato: true }] })).combo.map(c => c.ingredienti[0].grammi), [170, 130]);
  // stessi valori, oppure un esempio mai toccato: niente da conservare
  assert.equal(unisci(qui, controlla({ combo: [{ ...pasta(130), nome: 'Altro nome', modificato: 20 }] })).combo.length, 1);
  assert.equal(unisci(controlla({ combo: [{ ...pasta(130), esempio: true }] }), la).combo.length, 1);
});
