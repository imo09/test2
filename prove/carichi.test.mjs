// Prove dei carichi e delle sedute modificate (src/23-allenamento.js, src/27-catalogo.js): ultimo carico, storico, primato, passo per attrezzo,
// seduta libera, composizione delle sedute, versioni, unione fra dispositivi.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carica, MOTORE_DATI, RADICE } from './carica.mjs';

const SCHEDE = fs.readdirSync(path.join(RADICE, 'src')).filter(f => /^29-schede.*\.js$/.test(f)).sort();
const m = carica([...MOTORE_DATI.slice(0, 6), '27-catalogo.js', '29-schede.js', ...SCHEDE.filter(f => f !== '29-schede.js'), '30-archivio.js']);
const piano = x => JSON.parse(JSON.stringify(x));
const serie = (esercizio, carico, ...rip) => rip.map((r, i) => ({ esercizio, n: i + 1, carico, rip: r, riserva: null }));
const svolta = (id, data, elenco, altro = {}) => ({ id, data, seduta: 'seduta-a', serie: elenco, cardioMinuti: 0, modificato: 1, ...altro });
const squat = 'squat-manubrio';

test('ultimo carico: il giorno più recente, le serie al carico più alto; vuoti ed eliminati non contano', () => {
  const u = a => piano(m('ultimoCarico')({ allenamenti: a }, squat));
  assert.equal(u([]), null);
  const diario = [svolta('b', '2026-12-10', serie(squat, 12.5, 12, 11)), svolta('a', '2026-12-03', serie(squat, 10, 12)), svolta('via', '2026-12-12', serie(squat, 40, 5), { eliminato: true }), svolta('altro', '2026-12-11', serie('plank', null, 30))];
  const x = u(diario);
  assert.deepEqual([x.data, x.carico, x.rip, x.ripMax, x.volume, x.allenamenti], ['2026-12-10', 12.5, 11, 12, 287.5, ['b']]);
  // avvicinamento e una seduta libera dello stesso giorno: un giorno solo, vale il carico più alto
  const y = u([...diario, svolta('libera', '2026-12-10', [...serie(squat, 8, 15), ...serie(squat, 14, 8)], { seduta: 'libera', modificato: 5 })]);
  assert.deepEqual([y.carico, y.rip, y.serie.length, y.allenamenti], [14, 8, 4, ['b', 'libera']]);
  assert.deepEqual([u([svolta('c', '2026-12-10', serie(squat, 0, 12))]).carico, piano(m('ultimoCarico')({ allenamenti: diario }, 'plank')).rip], [null, 30]);
});

test('storico e primato: dal più vecchio; il più alto, a pari carico le più ripetizioni, la prima volta', () => {
  const dati = { allenamenti: [svolta('3', '2026-12-20', serie(squat, 14, 10)), svolta('1', '2026-12-01', serie(squat, 10, 12)), svolta('2', '2026-12-10', serie(squat, 14, 10, 9)), svolta('4', '2026-12-21', serie(squat, 12, 15))] };
  const s = m('storicoEsercizio')(dati, squat);
  assert.deepEqual(piano(s).map(g => [g.data, g.carico]), [['2026-12-01', 10], ['2026-12-10', 14], ['2026-12-20', 14], ['2026-12-21', 12]]);
  assert.deepEqual(piano(m('primatoCarico')(s)), { data: '2026-12-10', carico: 14, rip: 10 });
  assert.equal(m('primatoCarico')([]), null);
  const tenuta = m('storicoEsercizio')({ allenamenti: [svolta('1', '2026-12-01', serie('plank', null, 30)), svolta('2', '2026-12-02', serie('plank', null, 45, 20))] }, 'plank');
  assert.deepEqual(piano(m('primatoCarico')(tenuta)), { data: '2026-12-02', carico: null, rip: 45 });
  assert.deepEqual([...m('storiciEsercizi')(dati).keys()], [squat]);
});

test('passo: dipende dall\'attrezzo; senza peso non c\'è un carico; ogni esercizio ha la sua famiglia', () => {
  const passo = m('passoAttrezzo'), senza = m('senzaCarico'), famiglia = m('famigliaAttrezzo');
  assert.deepEqual([squat, 'panca-bilanciere', 'push-down', 'lat-machine'].map(passo), [1, 2.5, 2.5, 5]);
  assert.deepEqual(['plank', 'trazioni', 'ab-wheel', 'leg-raise', squat].map(senza), [true, true, true, true, false]);
  assert.ok(Object.keys(piano(m('ESERCIZI'))).every(id => m('FAMIGLIE_ATTREZZO').includes(famiglia(id))));
  assert.equal(famiglia('boh'), null);
  // la proposta si muove con quel passo: da 40 a 45 sarebbe troppo, da 60 a 65 no
  const p = kg => piano(m('propostaCarico')({ allenamenti: [svolta('1', '2026-12-01', serie('lat-machine', kg, 14, 14))] }, m('modelloEsercizio')('lat-machine', 5)));
  assert.deepEqual([p(40).azione, p(60).azione, p(60).carico], ['ripetizioni', 'aumenta', 65]);
});

test('seduta libera: conta per i carichi, non per la settimana, la seduta che tocca, le kcal; se vale come A sì', () => {
  const dati = seduta => ({ percorso: { inizio: '2026-12-21', sedute: 3 }, giorni: {}, allenamenti: [svolta('l', '2026-12-22', serie(squat, 12, 12), { seduta })] });
  const vede = d => [m('prossimaSeduta')(d), m('settimanaAllenamento')(d, '2026-12-22').svolte, m('giornoAllenamento')(d, '2026-12-22'), m('allenamentoDelGiorno')(d, '2026-12-22').allenamento, m('ultimoCarico')(d, squat).carico];
  assert.deepEqual(vede(dati('libera')), ['seduta-a', 0, false, false, 12]);
  assert.deepEqual(vede(dati('seduta-a')), ['seduta-b', 1, true, true, 12]);
});

test('sedute modificate: valgono al posto della partenza, con i numeri della fase; le versioni di prima restano', () => {
  const cambia = m('cambiaSeduta'), di = m('eserciziSeduta'), base = m('SEDUTE_MODELLO'), partenza = piano(di(base, 'seduta-a'));
  assert.equal(m('sedutaCambiata')(base, 'seduta-a'), false);
  assert.equal(cambia(base, 'seduta-a', partenza, '2026-12-25'), base, 'nessun cambio, nessun record nuovo');
  assert.equal(cambia(base, 'seduta-a', [], '2026-12-25'), base, 'una seduta vuota non si salva');
  const uno = cambia(base, 'seduta-a', ['pressa', 'plank', 'pressa'], '2026-12-25', 100), r = piano(uno).find(s => s.id === 'seduta-a');
  assert.deepEqual([r.esercizi.map(e => e.esercizio), r.modificato, r.versioni], [['pressa', 'plank'], 100, []], 'la partenza non entra fra le versioni: c\'è sempre');
  assert.deepEqual(piano(m('modelliSeduta')(5, uno))[0].esercizi.map(e => [e.esercizio, e.ripMin]), [['pressa', 8], ['plank', 20]]);
  assert.equal(piano(uno).find(s => s.id === 'seduta-b').esercizi.length, 7);
  const due = cambia(uno, 'seduta-a', partenza, '2026-12-26', 200);
  assert.deepEqual(piano(due)[0].versioni, [{ data: '2026-12-25', esercizi: ['pressa', 'plank'] }].map(v => ({ ...v, data: '2026-12-26' })), 'tornando alla partenza la propria resta');
  assert.equal(m('sedutaCambiata')(due, 'seduta-a'), false);
  const tre = cambia(due, 'seduta-a', ['pressa', 'plank'], '2026-12-27', 300);
  assert.deepEqual([piano(tre)[0].versioni, m('sedutaCambiata')(tre, 'seduta-a')], [[], true]);
  // un esercizio che il catalogo non ha si salta, e una seduta fatta solo di quelli torna alla partenza
  assert.deepEqual(piano(di([{ id: 'seduta-a', modificato: 5, esercizi: [{ esercizio: 'boh' }, { esercizio: 'plank' }] }], 'seduta-a')), ['plank']);
  assert.deepEqual(piano(di([{ id: 'seduta-a', modificato: 5, esercizi: [{ esercizio: 'boh' }] }], 'seduta-a')), partenza);
});

test('sedute modificate su due dispositivi: vince la più recente, l\'altra resta fra le versioni, uguale da tutte e due le parti', () => {
  const nuovi = () => piano(m('datiNuovi')(false)), con = (ids, quando) => { const d = nuovi(); d.sedute = piano(m('cambiaSeduta')(d.sedute, 'seduta-a', ids, '2026-12-25', quando)); return d; };
  const giorno = m('giorno'), t = new Date(2026, 11, 20, 12).getTime(), a = con(['pressa', 'plank'], t), b = con(['stacco', 'plank'], t + 5000), unisci = (x, y) => piano(m('unisciDati')(m('controlla')(x), m('controlla')(y))).sedute;
  const ab = unisci(a, b), ba = unisci(b, a);
  assert.deepEqual(ab, ba);
  assert.deepEqual([ab[0].esercizi.map(e => e.esercizio), ab[0].versioni], [['stacco', 'plank'], [{ data: giorno(t), esercizi: ['pressa', 'plank'] }]]);
  assert.deepEqual(unisci({ ...a, sedute: ab }, b), ab, 'un altro giro non cambia nulla');
  assert.deepEqual(unisci(nuovi(), nuovi()), nuovi().sedute, 'due partenze uguali restano com\'erano');
});
