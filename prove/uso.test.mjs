// Prove dei conti che servono a chi usa l'app tutti i giorni: la partenza a metà settimana, la fascia attorno all'obiettivo, che cosa si conta in ogni esercizio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carica, MOTORE_DATI, RADICE } from './carica.mjs';

const schede = fs.readdirSync(path.join(RADICE, 'src')).filter(f => /^29-schede.*\.js$/.test(f)).sort((a, b) => a.replace('.js', '') < b.replace('.js', '') ? -1 : 1);
const m = carica([...MOTORE_DATI.filter(f => f < '27'), '27-catalogo.js', ...schede, '30-archivio.js', '31-piani.js']), piano = x => JSON.parse(JSON.stringify(x));
const dati = (percorso = {}) => { const d = piano(m('datiNuovi')()); Object.assign(d.profilo, { sesso: 'F', eta: 42, altezza: 166, peso: 78 }); Object.assign(d.percorso, percorso); return d; };

test('settimana iniziata a metà: contano solo i giorni dalla partenza, e gli altri lo dicono', () => {
  const d = dati({ inizio: '2026-12-18' }), s = m('settimanaTipo')(d, '2026-12-19'), o = g => m('obiettivoGiorno')(d, g);   // venerdì
  assert.deepEqual(piano([s.contati, s.giorniPieni, s.giorni.map(g => g.prima)]), [3, 3, [true, true, true, true, false, false, false]]);
  assert.ok(Math.abs(s.obiettivo - ['2026-12-18', '2026-12-19', '2026-12-20'].reduce((n, g) => n + o(g).kcal, 0) / 3) < 1e-6);
  assert.deepEqual([o('2026-12-17').prima, o('2026-12-17').deficit, o('2026-12-18').prima], [true, 0, false]);
  assert.deepEqual([m('settimanaAllenamento')(d, '2026-12-19').previste, m('settimanaAllenamento')(d, '2026-12-22').previste], [1, 3], 'solo le sedute ancora possibili');
  const t = m('riassuntoTappa')(d, 1, '2026-12-20'); assert.deepEqual([t.dal, t.lunedi, t.registro.giorni], ['2026-12-18', '2026-12-14', 2]);
  assert.equal(m('settimanaPiena')(d, '2026-12-19'), '2026-12-21'); assert.equal(m('settimanaPiena')(dati({ inizio: '2026-12-14' }), '2026-12-19'), '2026-12-19');
  // ciò che si è mangiato prima della partenza non pesa sul resto della settimana
  for (const g of ['2026-12-16', '2026-12-17']) d.giorni[g] = { pasti: Object.fromEntries(m('PASTI_GIORNO').map(p => [p, { stato: 'voci', voci: [{ nome: 'x', kcal: 900 }] }])), allenamento: null, peso: null, vita: null, modificato: 1 };
  assert.deepEqual([m('rataSettimana')(d, '2026-12-19').scarto, m('restoSettimana')(d, '2026-12-19').sottoSoglia], [0, false]);
  // partenza la settimana prossima: la settimana conta tutta, al fabbisogno
  const poi = m('settimanaTipo')(dati({ inizio: '2026-12-28' }), '2026-12-19'); assert.deepEqual([poi.contati, poi.giorni.every(g => g.prima)], [7, true]);
});

test('una sola fascia attorno all\'obiettivo: 10% sotto, 5% sopra, con la sua fonte', () => {
  const g = m('giudizioKcal'); assert.deepEqual([1790, 1801, 2000, 2099, 2110].map(k => g(k, 2000)), ['sotto', 'dentro', 'dentro', 'dentro', 'sopra']);
  assert.match(m('fonteParametro')('fasciaObiettivo'), /^scelta dell'app/);
  const { min, max, stato } = m('confrontaSoglie')({ ...m('totaleVuoto')(), kcal: 1850 }, {}, { obiettivo: 2000 }).kcal; assert.deepEqual([min, max, stato], [1800, 2100, 'dentro']);
});

test('ogni esercizio del catalogo dice che cosa contano i kg e se le ripetizioni sono per lato', () => {
  const tutti = Object.keys(m('SCHEDE')), detti = m('DETTI_ESERCIZI');
  assert.ok(tutti.length >= 58); assert.deepEqual(Object.keys(detti).sort(), Object.keys(m('ESERCIZI')).sort());
  const famiglia = { manubrio: 'manubri', bilanciere: 'bilanciere', macchina: 'macchina', cavo: 'cavi', cavi: 'cavi', libero: 'corpo libero' };
  for (const id of tutti) {
    const [conta, lato, alias] = detti[id];
    assert.equal(famiglia[conta], m('famigliaAttrezzo')(id), id); assert.equal(typeof lato, 'boolean', id); assert.ok(alias.length > 0, id);
  }
  assert.deepEqual(['affondo', 'side-plank', 'curl-manubri'].map(id => m('dettiEsercizio')(id).perLato), [true, true, false]);
  for (const f of ['manubri', 'bilanciere', 'cavi', 'macchina']) assert.ok(m('parametro')('caricoPartenza')[f] > 0);
});

test('proposta accettata: lo storico la riconosce; un valore scritto a mano no', () => {
  const d = dati({ inizio: '2026-12-07' }), si = m('applicaProposta')(d, { campo: 'profilo.fabbisogno', a: 1900 }, '2026-12-19');
  assert.equal(m('fabbisognoProposto')(si), '2026-12-19'); assert.equal(m('fabbisognoProposto')(m('cambiaPercorso')(si, { fabbisogno: 1950 }, '2026-12-20')), null); assert.equal(m('fabbisognoProposto')(d), null);
});

test('ripristinare una combo la rimette solo nella settimana da cui era stata tolta', () => {
  const d = dati(), id = d.settimana.lun.colazione, via = sett => { const x = piano(d); delete x.settimana.lun.colazione; x.combo = x.combo.map(c => c.id === id ? { ...c, eliminato: true, tolta: { settimana: sett, posti: [['lun', 'colazione'], ['boh', 'cena']] } } : c); return x; };
  const torna = piano(m('ripristina')(via(d.settimanaInUso), 'combo', id)); assert.equal(torna.settimana.lun.colazione, id); assert.equal('tolta' in torna.combo.find(c => c.id === id), false);
  assert.equal(m('ripristina')(via('altra'), 'combo', id).settimana.lun.colazione, undefined);
});
