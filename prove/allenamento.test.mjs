// Prove di src/23-allenamento.js: modelli, programma di 12 settimane, progressione, riassunti, cardio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica } from './carica.mjs';

const m = carica(['20-formati.js', '21-parametri.js', '22-nutrizione.js', '23-allenamento.js', '25-esempi.js']);
const piano = x => JSON.parse(JSON.stringify(x));
const squat = { esercizio: 'squat-manubrio', serie: 3, ripMin: 10, ripMax: 12, riserva: 3, recupero: 90 };
const seduta = (data, serie, altro = {}) => ({ id: data, data, seduta: 'seduta-a', serie, cardioMinuti: 0, modificato: 1, ...altro });
const serie = (carico, ...rip) => rip.map((r, i) => ({ esercizio: 'squat-manubrio', n: i + 1, carico, rip: r, riserva: 3 }));

test('modelli: due sedute con gli id del contratto e i numeri della fase', () => {
  const s = piano(m('SEDUTE_MODELLO'));
  assert.deepEqual(s.map(x => x.id), ['seduta-a', 'seduta-b']);
  assert.deepEqual(s[0].esercizi.map(e => e.esercizio), ['squat-manubrio', 'panca-manubri', 'lat-machine', 'hip-thrust', 'alzate-laterali', 'curl-manubri', 'plank']);
  assert.deepEqual(s[1].esercizi.map(e => e.esercizio), ['affondo', 'rematore-manubrio', 'lento-avanti-manubri', 'pulley-basso', 'extrarotazioni', 'push-down', 'side-plank']);
  assert.deepEqual(s[0].esercizi[0], { esercizio: 'squat-manubrio', serie: 2, ripMin: 12, ripMax: 15, riserva: 4, recupero: 90 });
  assert.equal(s[0].esercizi[6].ripMax, 40, 'il plank si misura in secondi');
  assert.equal(piano(m('modelliSeduta')(6))[0].esercizi[0].ripMin, 8);
});

test('calendario: 2, 3 e 4 sedute, alternanza e valori fuori misura', () => {
  const c = (...a) => piano(m('calendarioSedute')(...a)), lettere = x => x.giorni.map(g => g.seduta.at(-1)).join('');
  assert.deepEqual(c(2).giorni.map(g => g.giorno), ['lun', 'gio']); assert.equal(lettere(c(2, 2)), 'ab');
  assert.equal(lettere(c(3, 1)), 'aba'); assert.equal(lettere(c(3, 2)), 'bab');
  assert.equal(lettere(c(4, 9)), 'abab'); assert.deepEqual(c(4, 9).giorni.map(g => g.giorno), ['lun', 'mer', 'ven', 'sab']);
  assert.equal(c(4, 3).giorni.length, 3, 'la quarta seduta entra dalla nona settimana'); assert.match(c(4, 3).avviso, /3 a settimana.*settimana 9/); assert.equal(c(4, 9).avviso, '');
  assert.equal(c(1).giorni.length, 2); assert.equal(c(9, 9).giorni.length, 4); assert.equal(c(undefined).giorni.length, 3);
});

test('programma: fase per settimana, a cavallo dell\'anno, bordi e date mancanti', () => {
  const f = m('faseProgramma'), inizio = '2026-12-30';   // mercoledì
  assert.equal(f(inizio, '2027-01-03').settimana, 1, 'la settimana finisce di domenica');
  assert.equal(f(inizio, '2027-01-04').settimana, 2);
  assert.equal(f(inizio, '2027-01-11').fase.serie, 3);
  assert.equal(f(inizio, '2027-01-25').fase.nome, 'Costruzione');
  const ottava = f(inizio, '2027-02-15');
  assert.equal(ottava.settimana, 8); assert.equal(ottava.leggera, true); assert.equal(ottava.serieLeggere, 2); assert.equal(ottava.fase.serie, 3);
  assert.equal(f(inizio, '2027-02-22').fase.nome, 'Consolidamento');
  assert.equal(f(inizio, '2027-03-21').stato, 'in corso'); assert.equal(f(inizio, '2027-03-22').stato, 'finito');
  assert.equal(f(inizio, '2026-12-29').stato, 'non iniziato');
  assert.equal(f(null, inizio).stato, 'senza data'); assert.equal(f('2026-02-30', inizio).stato, 'senza data');
});

test('progressione: aumenta fra il 2 e il 10%, mantiene, riduce', () => {
  const p = (allenamenti, modello = squat, o) => piano(m('propostaCarico')({ allenamenti }, modello, o));
  assert.equal(p([]).azione, 'dati insufficienti'); assert.equal(p([]).carico, null);
  assert.equal(p([seduta('2026-12-21', serie(20, 13))]).azione, 'dati insufficienti');
  const su = p([seduta('2026-12-21', serie(20, 13, 13, 11))]);
  assert.equal(su.azione, 'aumenta'); assert.equal(su.carico, 21); assert.match(su.fonte, /ACSM 2009/);
  assert.equal(p([seduta('2026-12-21', serie(20, 13, 12, 12))]).azione, 'mantieni', 'una sola serie oltre non basta');
  assert.equal(p([seduta('2026-12-21', serie(20, 13, 13).map(s => ({ ...s, riserva: 0 })))]).azione, 'mantieni', 'ripetizioni prese dalla riserva');
  const salto = p([seduta('2026-12-21', serie(8, 14, 14))], squat, { passo: 2 });
  assert.equal(salto.azione, 'ripetizioni'); assert.equal(salto.carico, 8);
  const giu = p([seduta('2026-12-21', serie(20, 8, 7))]);
  assert.equal(giu.azione, 'riduci'); assert.equal(giu.carico, 19);
});

test('progressione: ultima seduta, serie di avvicinamento, eliminate, corpo libero e tenute', () => {
  const p = (allenamenti, modello = squat) => piano(m('propostaCarico')({ allenamenti }, modello));
  assert.equal(p([seduta('2027-01-04', serie(22, 10, 10)), seduta('2026-12-30', serie(20, 13, 13))]).da, 22, 'conta la data, non l\'ordine');
  assert.equal(p([seduta('2026-12-30', serie(20, 13, 13)), seduta('2027-01-04', serie(22, 10, 10), { eliminato: true })]).da, 20);
  assert.equal(p([seduta('2026-12-30', [...serie(10, 15, 15), ...serie(20, 11, 11)])]).azione, 'mantieni');
  assert.equal(p([seduta('2026-12-30', serie(null, 14, 14))]).azione, 'ripetizioni');
  const plank = { ...squat, esercizio: 'plank', ripMin: 20, ripMax: 40 }, tenuta = r => [1, 2].map(n => ({ esercizio: 'plank', n, carico: null, rip: r, riserva: null }));
  assert.equal(p([seduta('2026-12-30', tenuta(45))], plank).azione, 'ripetizioni');
  assert.equal(p([seduta('2026-12-30', tenuta(30))], plank).azione, 'mantieni');
});

test('riassunto: volume, tenute a parte, esercizi saltati, seduta vuota', () => {
  const modello = m('SEDUTE_MODELLO')[0];
  const r = piano(m('riassuntoSeduta')(seduta('2026-12-30', [...serie(20, 12, 10), { esercizio: 'plank', n: 1, carico: null, rip: 30 }], { cardioMinuti: 10 }), modello));
  assert.equal(r.volume, 440); assert.equal(r.ripetizioni, 22); assert.equal(r.secondiTenuta, 30); assert.equal(r.serie, 3); assert.equal(r.seriePreviste, 14);
  assert.ok(Math.abs(r.quota - 3 / 14) < 1e-9); assert.equal(r.saltati.length, 5); assert.equal(r.cardioMinuti, 10);
  const vuota = piano(m('riassuntoSeduta')({ data: '2026-12-30' }));
  assert.equal(vuota.volume, 0); assert.equal(vuota.quota, null); assert.deepEqual(vuota.saltati, []);
});

test('settimana: cardio sommato a cavallo dell\'anno, sedute contate solo se hanno serie', () => {
  const d = { percorso: { inizio: '2026-12-28', sedute: 3 }, allenamenti: [seduta('2026-12-27', [], { cardioMinuti: 99 }), seduta('2026-12-31', [], { cardioMinuti: 40 }), seduta('2027-01-01', serie(20, 12), { cardioMinuti: 10 }), seduta('2027-01-03', [], { cardioMinuti: 45 })] };
  const s = piano(m('settimanaAllenamento')(d, '2027-01-02'));
  assert.equal(s.cardio.minuti, 95); assert.equal(s.cardio.stato, 'dentro'); assert.equal(s.cardio.salute, false); assert.equal(s.svolte, 1); assert.equal(s.previste, 3);
  assert.equal(m('settimanaAllenamento')({}, '2027-01-02').cardio.minuti, 0);
  const tanto = (inizio, minuti) => piano(m('settimanaAllenamento')({ percorso: { inizio, sedute: 4 }, allenamenti: [seduta('2027-01-01', [], { cardioMinuti: minuti })] }, '2027-01-02'));
  assert.equal(tanto('2026-12-28', 150).cardio.stato, 'dentro', 'più del massimo indicativo va bene'); assert.equal(tanto('2026-12-28', 150).cardio.testo, '90-120 min'); assert.equal(tanto('2026-12-28', 0).previste, 3);
  const nona = tanto('2026-11-02', 280); assert.deepEqual([nona.cardio.stato, nona.cardio.max, nona.cardio.testo, nona.previste], ['dentro', null, 'almeno 200 min', 4]);
});

test('prossima seduta e giorno di allenamento', () => {
  assert.equal(m('prossimaSeduta')({}), 'seduta-a');
  const d = { giorni: { '2027-01-02': { allenamento: true } }, allenamenti: [seduta('2026-12-30', serie(20, 12)), seduta('2026-12-31', [], { seduta: null, cardioMinuti: 30 })] };
  assert.equal(m('prossimaSeduta')(d), 'seduta-b');
  const a = data => Object.values(piano(m('allenamentoDelGiorno')(d, data)));
  assert.deepEqual(a('2026-12-30'), [true, 'calendario']); assert.deepEqual(a('2027-01-02'), [true, 'registro']); assert.deepEqual(a('2026-12-31'), [false, 'calendario']);
  assert.equal(m('giornoAllenamento')(d, '2026-12-30'), true); assert.equal(m('giornoAllenamento')(d, '2026-12-31'), false, 'solo cardio'); assert.equal(m('giornoAllenamento')(d, '2027-01-02'), true);
});

test('settimana reale: svolte, da fare, giorni saltati, settimana completa, inizio futuro', () => {
  const d = (allenamenti, percorso = {}) => ({ percorso: { inizio: '2026-12-21', sedute: 3, ...percorso }, allenamenti, giorni: {} });   // lunedì 21
  const p = (...a) => piano(m('pianoSettimana')(...a)), breve = x => x.voci.map(v => [v.giorno, v.seduta.at(-1), v.stato].join(' '));
  assert.deepEqual(breve(p(d([]), '2026-12-21')), ['lun a oggi', 'mer b da fare', 'ven a da fare']);
  assert.deepEqual(breve(p(d([]), '2026-12-24')), ['ven a da fare'], 'i giorni passati non si propongono più');
  const uno = d([seduta('2026-12-22', serie(10, 12, 12))]);
  assert.deepEqual(breve(p(uno, '2026-12-22')), ['mar a svolta', 'mer b da fare', 'ven a da fare']);
  assert.equal(p(uno, '2026-12-22').voci[0].allenamento, '2026-12-22');
  assert.deepEqual(p(uno, '2026-12-22').prossima, { data: '2026-12-23', seduta: 'seduta-b' });
  const due = d([seduta('2026-12-21', serie(10, 12)), seduta('2026-12-22', serie(10, 12), { seduta: 'seduta-b' })]);
  assert.deepEqual(breve(p(due, '2026-12-22')).slice(2), ['ven a da fare'], 'ne resta una: il giorno più lontano, con più riposo');
  const piena = d([seduta('2026-12-21', serie(10, 12)), seduta('2026-12-24', serie(10, 12), { seduta: 'seduta-b' })], { sedute: 2 });
  assert.deepEqual(p(piena, '2026-12-24').prossima, { data: '2026-12-28', seduta: 'seduta-a' });
  assert.deepEqual(breve(p(d([seduta('2026-12-22', [], { cardioMinuti: 30 })]), '2026-12-26')), [], 'il solo cardio non è una seduta');
  assert.equal(p(d([]), '2026-12-26').prossima.data, '2026-12-28');
  assert.deepEqual(p(d([], { inizio: '2027-01-06' }), '2026-12-24').prossima, { data: '2027-01-06', seduta: 'seduta-a' });
  assert.deepEqual(p(d([], { inizio: '2027-01-09' }), '2026-12-24').prossima, { data: '2027-01-11', seduta: 'seduta-a' });
  assert.deepEqual(p({ allenamenti: [] }, '2026-12-21').voci.length, 3, 'senza percorso');
});
