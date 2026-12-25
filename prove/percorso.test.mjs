// Prove di src/21-parametri.js e src/24-percorso.js: fonti, date, fabbisogno, obiettivo, tappe, fabbisogno reale, verifica settimanale.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica } from './carica.mjs';

const m = carica(['20-formati.js', '21-parametri.js', '22-nutrizione.js', '23-allenamento.js', '24-percorso.js']);
const piano = x => JSON.parse(JSON.stringify(x));
const vicino = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, a + ' invece di ' + b);
const piu = m('piuGiorni');
const INIZIO = '2026-12-07';   // lunedì
const FABBISOGNO = 2038.5;     // profilo neutro: 1698,75 per 1,2
// giorni: pesate settimanali e registro costante, dal giorno d'inizio. Nel registro è scritto che non ci si allena: il calendario si prova a parte.
function scenario({ kcal = 1733, pesi = [], vite = [], giorni = 27, completi = () => true, fonte = 'etichetta', profilo = {}, percorso = {} } = {}) {
  const d = { profilo: { sesso: 'M', eta: 40, altezza: 175, peso: 80, attivita: 1.2, fabbisogno: null, ...profilo }, percorso: { inizio: INIZIO, deficit: 0.15, extraAllenamento: 300, sedute: 3, esclusi: [], ...percorso }, giorni: {}, allenamenti: [],
    alimenti: [{ id: 'x', per100: { kcal: 100, p: 5, c: 15, g: 2, fibre: 1, sale: 0 }, fonte }] };
  const saltati = Object.fromEntries(['spuntino1', 'pranzo', 'spuntino2', 'cena'].map(p => [p, { stato: 'saltato' }]));
  for (let i = 0; i < giorni; i++) d.giorni[piu(INIZIO, i)] = { pasti: completi(i) ? { colazione: { stato: 'voci', voci: [{ alimento: 'x', grammi: kcal }] }, ...saltati } : {}, allenamento: false, peso: null, vita: null };
  pesi.forEach((p, i) => { d.giorni[piu(INIZIO, i * 7)].peso = p; });
  vite.forEach((v, i) => { d.giorni[piu(INIZIO, i * 7)].vita = v; });
  return d;
}
const verifica = (d, data = '2027-01-02') => piano(m('verificaSettimanale')(d, data));

test('ogni parametro ha valore e fonte; quelli scelti da noi sono dichiarati provvisori', () => {
  const p = piano(m('PARAMETRI'));
  assert.ok(Object.keys(p).length > 40);
  for (const [k, v] of Object.entries(p)) {
    assert.ok(v.valore !== undefined && v.valore !== null, k + ' senza valore');
    assert.ok(typeof v.fonte === 'string' && v.fonte.length > 8, k + ' senza fonte');
    assert.ok(/Project Nutrition, pp?\. \d|OMS|ACSM|EFSA|AHA|scelta dell'app|Regolamento|conversione/.test(v.fonte), k + ': fonte non riconosciuta');
    assert.doesNotMatch(v.fonte + (v.nota || ''), /cambusa|Lessico|progetto/, k + ': una fonte che chi usa l\'app non può leggere');
    if (/scelta dell'app|da ricontrollare/.test(v.fonte)) assert.equal(v.provvisorio, true, k + ' va segnato provvisorio');
  }
  assert.throws(() => m('parametro')('inventato'), /sconosciuto/);
  const s = m('spiegaFonte');
  assert.match(s('sale'), /^Fonte: OMS.*5 g/); assert.doesNotMatch(s('sale'), /provvisorio/); assert.match(s('proteine'), /provvisorio.*reni/); assert.match(s('taglio', 'deficit'), /^Fonte: Project Nutrition, p\. 25\.$/);
  assert.equal(p.sale.valore.max, 5);
});

test('date: mese, anno, bisestile, ora legale, date sbagliate', () => {
  assert.equal(piu('2026-12-31', 1), '2027-01-01'); assert.equal(piu('2028-02-28', 1), '2028-02-29'); assert.equal(piu('2027-03-01', -1), '2027-02-28');
  assert.equal(m('giorniFra')('2027-03-27', '2027-03-29'), 2);
  assert.equal(m('lunediDi')('2027-01-01'), '2026-12-28'); assert.equal(m('lunediDi')('2026-12-28'), '2026-12-28');
  assert.equal(m('giornoSettimana')('2026-12-24'), 'gio'); assert.equal(m('giornoSettimana')('2027-01-03'), 'dom');
  for (const no of ['2026-02-30', '24/12/2026', '', null, undefined]) assert.equal(m('dataValida')(no), false);
});

test('fabbisogno: formula, taratura, ultima pesata, peso mancante', () => {
  const f = m('fabbisogno'), d = scenario({ giorni: 0 });
  vicino(f(d, INIZIO).kcal, FABBISOGNO); assert.equal(f(d, INIZIO).origine, 'calcolato');
  vicino(m('metabolismoBase')({ sesso: 'F', eta: 40, altezza: 165 }, 60), 600 + 1031.25 - 200 - 161);
  assert.equal(f(scenario({ profilo: { fabbisogno: 2200 } }), INIZIO).origine, 'tarato');
  const pesata = scenario({ pesi: [80, 78] });
  assert.equal(m('pesoAttuale')(pesata, '2026-12-13').valore, 80); assert.equal(m('pesoAttuale')(pesata, '2026-12-14').valore, 78);
  const senza = scenario({ profilo: { peso: null } });
  assert.equal(f(senza, INIZIO), null); assert.equal(m('obiettivoGiorno')(senza, INIZIO), null); assert.equal(m('rataSettimana')(senza, INIZIO), null); assert.equal(m('soglieDelGiorno')(senza, INIZIO), null);
  assert.equal(f({}, INIZIO), null);
  vicino(m('intervalloAltezza')({ sesso: 'M', altezza: 180 }).fabbisogno.min, 2268);
});

test('obiettivo: deficit ai bordi, extra di allenamento, soglia minima', () => {
  const o = (d, data = INIZIO) => m('obiettivoGiorno')(d, data);
  vicino(o(scenario()).kcal, FABBISOGNO * 0.85);
  vicino(o(scenario({ percorso: { deficit: 0.5 } })).quotaDeficit, 0.2); vicino(o(scenario({ percorso: { deficit: 0.05 } })).quotaDeficit, 0.1);
  const fermo = o(scenario({ percorso: { deficit: 0 } })); vicino(fermo.kcal, FABBISOGNO); assert.equal(fermo.periodo, 'mantenimento');
  vicino(o(scenario({ percorso: { deficit: undefined } })).quotaDeficit, 0.15);
  const a = scenario(); a.giorni[INIZIO].allenamento = true;
  vicino(o(a).kcal, FABBISOGNO * 0.85 + 300); assert.equal(o(a).extra, 300);
  // un fabbisogno abbassato a mano non porta l'obiettivo oltre il 20% sotto la formula
  const b = o(scenario({ profilo: { fabbisogno: 1700 } }));
  vicino(b.kcal, FABBISOGNO * 0.8); assert.equal(b.limitato, true); assert.equal(b.limite, 'tetto'); assert.equal(b.origineFabbisogno, 'tarato');
  // donna, 60 anni, 150 cm, 57 kg: formula 1.255,8, soglia fissa 1.200
  const c = o(scenario({ profilo: { sesso: 'F', eta: 60, altezza: 150, peso: 57 } }));
  assert.equal(c.kcal, 1200); assert.equal(c.limite, 'soglia');
  assert.equal(o(scenario({ profilo: { fabbisogno: 1400, eta: 90, altezza: 160, peso: 65 } })).kcal, 1500, 'mai sotto il minimo, anche se il fabbisogno è più basso');
  vicino(o(scenario({ percorso: { deficit: 0.2 } })).kcal, FABBISOGNO * 0.8); assert.equal(o(scenario({ percorso: { deficit: 0.2 } })).limitato, false);
});

test('tappe: ciclo di deficit e pausa, prima della partenza, senza data', () => {
  const t = data => piano(m('tappaCorrente')(scenario(), data));
  assert.equal(t(INIZIO).settimana, 1); assert.equal(t(INIZIO).allaPausa, 7);
  assert.equal(t('2027-01-01').settimana, 4, 'a cavallo dell\'anno');
  assert.equal(t('2027-01-24').allaPausa, 1);
  const p = t('2027-01-25');
  assert.equal(p.settimana, 8); assert.equal(p.periodo, 'pausa'); assert.equal(p.allenamento.leggera, true); assert.equal(p.inizioCiclo, INIZIO);
  assert.equal(t('2027-02-01').ciclo, 2); assert.equal(t('2027-02-01').periodo, 'deficit'); assert.equal(t('2027-02-01').inizioCiclo, '2027-02-01');
  vicino(m('obiettivoGiorno')(scenario(), '2027-01-25').senzaExtra, FABBISOGNO); vicino(m('obiettivoGiorno')(scenario(), '2026-12-06').kcal, FABBISOGNO);
  assert.equal(t('2026-12-06').stato, 'non iniziato');
  const senza = scenario({ percorso: { inizio: null } });
  assert.equal(m('tappaCorrente')(senza, INIZIO).stato, 'senza data'); vicino(m('obiettivoGiorno')(senza, INIZIO).quotaDeficit, 0.15);
});

test('rata: lo scarto si divide sui giorni che restano, dentro i limiti', () => {
  const r = m('rataSettimana'), obiettivo = FABBISOGNO * 0.85;
  const pari = r(scenario({ giorni: 0 }), INIZIO);
  vicino(pari.rata, obiettivo + 300); assert.equal(pari.giorniRestanti, 7); vicino(pari.obiettivo, obiettivo * 7 + 900);
  const poco = r(scenario({ kcal: 1833, giorni: 3 }), '2026-12-10');
  vicino(poco.rata, obiettivo + 3 * (obiettivo - 1833) / 4); assert.equal(poco.limitata, false);
  const tanto = r(scenario({ kcal: 4000, giorni: 6 }), '2026-12-13');
  vicino(tanto.rata, 0.75 * FABBISOGNO); assert.equal(tanto.limitata, true, 'niente digiuni di compenso');
  assert.equal(r(scenario({ giorni: 2, completi: () => false }), '2026-12-09').giorniIncompleti, 2);
});

test('andamento: pendenza sui giorni veri, anche con una settimana saltata', () => {
  const d = scenario({ pesi: [80, 79.5, 0, 78.5] }), a = piano(m('andamento')(d, 'peso', INIZIO, '2027-01-02'));
  vicino(a.pendenza, -0.5); assert.equal(a.settimane.length, 3);
  assert.equal(m('andamento')(scenario({ pesi: [80] }), 'peso', INIZIO, '2027-01-02').pendenza, null);
  assert.equal(m('andamento')({}, 'peso', INIZIO, '2027-01-02').prima, null);
});

test('fabbisogno reale: kcal registrate e calo, al netto dell\'allenamento; con pochi dati dice cosa manca', () => {
  const r = d => piano(m('fabbisognoReale')(d, '2027-01-02'));
  const d = scenario({ kcal: 1800, pesi: [80, 79.7, 79.4, 79.1] });
  vicino(r(d).kcal, 2100, 1e-3); vicino(r(d).margine, 0.1); assert.equal(r(d).plausibile, true);
  for (let i = 0; i < 21; i += 7) d.giorni[piu(INIZIO, i)].allenamento = true;
  vicino(r(d).conAllenamento, 2100, 1e-3); vicino(r(d).kcal, 2100 - 300 / 7, 1e-3);
  const poco = r(scenario({ pesi: [80, 79] }));
  assert.equal(poco.kcal, null); assert.match(poco.mancano[0], /pesate in 3 settimane/);
  assert.match(r(scenario({ pesi: [80, 79.7, 79.4, 79.1], completi: i => i % 2 === 0 })).mancano[0], /giorni completi/);
  assert.equal(r(scenario({ kcal: 1700, pesi: [80, 82, 84, 86] })).plausibile, false);
});

test('verifica: dati insufficienti, in linea, pausa, non iniziato', () => {
  const v = verifica(scenario({ pesi: [80, 79.7] }));
  assert.equal(v.verdetto, 'dati insufficienti'); assert.equal(v.proposta, null); assert.match(v.mancano[0], /ora 2/); assert.match(v.testo, /Dati insufficienti/);
  assert.equal(verifica({ percorso: { inizio: INIZIO } }).verdetto, 'dati insufficienti');
  assert.equal(verifica({}).verdetto, 'dati insufficienti');
  const l = verifica(scenario({ pesi: [80, 79.7, 79.4, 79.1] }));
  assert.equal(l.verdetto, 'in linea'); assert.equal(l.proposta, null); assert.match(l.testo, /0,30 kg/); assert.ok(l.fonte && l.regola);
  assert.equal(verifica(scenario(), '2027-01-25').verdetto, 'pausa');
  assert.equal(verifica(scenario(), '2026-12-01').verdetto, 'non iniziato');
  assert.equal(verifica(scenario({ pesi: [80, 79.7, 79.4, 79.1], giorni: 60 }), '2027-02-03').verdetto, 'dati insufficienti', 'dopo la pausa si ricomincia a contare');
});

test('verifica: troppo veloce allenta il deficit, sotto la soglia viene prima di tutto', () => {
  const v = verifica(scenario({ pesi: [80, 78.9, 77.8, 76.7] }));
  assert.equal(v.verdetto, 'troppo veloce'); assert.equal(v.proposta.a, 0.1);
  const basso = verifica(scenario({ pesi: [80, 78.9, 77.8, 76.7], percorso: { deficit: 0.1 } }));
  assert.equal(basso.proposta.campo, 'profilo.fabbisogno'); assert.ok(basso.proposta.a > basso.numeri.media);
  const poco = verifica(scenario({ kcal: 1000 }));
  assert.equal(poco.verdetto, 'sotto la soglia'); assert.equal(poco.proposta, null);
  assert.equal(verifica(scenario({ kcal: 1000, giorni: 60 }), '2027-01-29').verdetto, 'sotto la soglia', 'anche in pausa');
});

test('verifica a peso fermo: prima il registro, poi la vita, poi una proposta piccola', () => {
  const fermo = [80, 80, 80, 80];
  assert.equal(verifica(scenario({ pesi: fermo, completi: i => i % 3 === 0 })).verdetto, 'controlla il registro');
  assert.equal(verifica(scenario({ pesi: fermo, fonte: 'tabella' })).verdetto, 'fermo', 'la tabella è un dato, con il suo margine');
  assert.equal(verifica(scenario({ pesi: fermo, kcal: 2000 })).verdetto, 'sopra l\'obiettivo');
  assert.equal(verifica(scenario({ pesi: fermo, vite: [95, 94.5, 94, 93.5] })).verdetto, 'la vita cala');
  const v = verifica(scenario({ pesi: fermo }));
  assert.equal(v.verdetto, 'fermo'); assert.equal(v.proposta.campo, 'profilo.fabbisogno');
  const calo = (FABBISOGNO - v.proposta.a) * 0.85;
  assert.ok(calo >= 50 && calo <= 100.5, 'taglio di ' + calo);
  assert.equal(verifica(scenario({ pesi: [80, 80.3, 80.6, 80.9] })).verdetto, 'in aumento');
});

test('piano di un professionista in uso: nessuna proposta di togliere kcal, e lo dice (contratto 55)', () => {
  const conPiani = carica(['20-formati.js', '21-parametri.js', '22-nutrizione.js', '23-allenamento.js', '24-percorso.js', '25-esempi.js', '30-archivio.js', '31-piani.js']);
  const di = origine => ({ ...scenario({ pesi: [80, 80, 80, 80] }), settimana: { lun: { pranzo: 'c' } }, settimane: [{ id: 's', nome: 'Piano', origine, giorni: {} }], settimanaInUso: 's' });
  const v = origine => piano(conPiani('verificaSettimanale')(di(origine), '2027-01-02'));
  assert.equal(v('mia').proposta.campo, 'profilo.fabbisogno');
  const suo = v('professionista');
  assert.deepEqual([suo.verdetto, suo.proposta, suo.consigli], ['fermo', null, []]);
  assert.match(suo.testo, /di un professionista: .*parlane con chi lo ha scritto/); assert.doesNotMatch(suo.testo, /si può togliere/);
});

test('verifica a peso fermo: al limite del deficit e della soglia non si toglie altro', () => {
  const pesi = [80, 79.85, 79.7, 79.55], v = verifica(scenario({ pesi, kcal: 1870, percorso: { deficit: 0.12 } }));
  assert.equal(v.verdetto, 'fermo'); assert.equal(v.proposta.campo, 'percorso.deficit'); assert.equal(v.proposta.a, 0.16);
  assert.equal(verifica(scenario({ pesi, kcal: 1750, percorso: { deficit: 0.2 }, profilo: { fabbisogno: 1870 } })).verdetto, 'sopra l\'obiettivo');
  const tetto = verifica(scenario({ pesi, kcal: 1625, percorso: { deficit: 0.2 } }));
  assert.equal(tetto.verdetto, 'fermo'); assert.match(tetto.testo, /non togliere altro/); assert.equal(tetto.proposta.tipo, 'pausa'); assert.equal(tetto.proposta.a, 0);
  assert.match(tetto.consigli.join(' '), /porzioni.*Muoviti/);
});

test('la proposta non cambia nulla da sola: si applica a parte, su una copia', () => {
  const d = scenario({ pesi: [80, 78.9, 77.8, 76.7] }), prima = JSON.stringify(d), v = m('verificaSettimanale')(d, '2027-01-02');
  assert.equal(JSON.stringify(d), prima);
  const dopo = m('applicaProposta')(d, v.proposta);
  assert.equal(dopo.percorso.deficit, 0.1); assert.equal(JSON.stringify(d), prima); assert.equal(dopo.percorso.inizio, INIZIO);
  assert.equal(m('applicaProposta')(d, null), d); assert.equal(m('applicaProposta')(d, { campo: 'imp.tema', a: 1 }), d);
});

test('promemoria: foto, pausa vicina, settimana leggera', () => {
  const p = data => verifica(scenario(), data).promemoria.join(' ');
  assert.match(p('2026-12-08'), /foto/); assert.doesNotMatch(p('2026-12-15'), /foto/); assert.match(p('2027-01-05'), /foto/);
  assert.match(p('2027-01-20'), /pausa/); assert.match(p('2027-01-27'), /leggera/);
});

test('cambi: copia con lo storico; stesso giorno una riga sola, che sparisce se si torna indietro', () => {
  const cambia = m('cambiaPercorso'), d = scenario(), prima = JSON.stringify(d);
  const uno = cambia(d, { deficit: 0.12, eta: 41 }, '2026-12-20');
  assert.equal(JSON.stringify(d), prima); assert.equal(uno.percorso.deficit, 0.12); assert.equal(uno.profilo.eta, 41);
  assert.deepEqual(piano(uno.percorso.modifiche), [{ data: '2026-12-20', cosa: 'deficit', da: 0.15, a: 0.12 }, { data: '2026-12-20', cosa: 'eta', da: 40, a: 41 }]);
  assert.deepEqual(piano(cambia(uno, { deficit: 0.18 }, '2026-12-20').percorso.modifiche.at(-1)), { data: '2026-12-20', cosa: 'deficit', da: 0.15, a: 0.18 });
  assert.equal(cambia(uno, { deficit: 0.15 }, '2026-12-20').percorso.modifiche.length, 1);
  assert.equal(cambia(uno, { deficit: 0.15 }, '2026-12-21').percorso.modifiche.length, 3);
  assert.equal(cambia(d, { deficit: 0.15, fabbisogno: null, esclusi: [] }, '2026-12-20'), d, 'nulla di nuovo, nulla da scrivere');
  assert.equal(cambia(d, { tema: 1 }, '2026-12-20'), d);
});

test('cambiare il piano oggi non riscrive il passato', () => {
  const d = m('cambiaPercorso')(scenario({ pesi: [80, 79.7, 79.4, 79.1] }), { deficit: 0.2, fabbisogno: 2200, extraAllenamento: 100 }, '2027-01-02');
  vicino(m('obiettivoGiorno')(d, '2027-01-01').senzaExtra, m('obiettivoGiorno')(scenario({ pesi: [80, 79.7, 79.4, 79.1] }), '2027-01-01').senzaExtra);
  vicino(m('obiettivoGiorno')(d, '2027-01-02').kcal, 2200 * 0.8);
  assert.equal(m('datiAllora')(d, '2027-01-02'), d);
});

test('dopo un ritocco: 14 giorni e 2 pesate prima di togliere ancora; allentare aspetta meno', () => {
  const d = scenario({ pesi: [80, 80, 80, 80, 80, 80, 80], giorni: 49 }), v = m('verificaSettimanale')(d, '2027-01-02'), attesa = (x, data) => piano(m('attesaTaglio')(x, data));
  assert.ok(v.proposta); assert.equal(v.attesa, 0);
  const dopo = m('applicaProposta')(d, v.proposta, '2027-01-02');
  assert.equal(dopo.percorso.modifiche.length, 1); assert.equal(dopo.percorso.modifiche[0].cosa, 'fabbisogno');
  const w = m('verificaSettimanale')(dopo, '2027-01-02');
  assert.equal(w.verdetto, 'fermo'); assert.equal(w.proposta, null); assert.equal(w.attesa, 14); assert.equal(w.attesaPesate, 2); assert.match(w.testo, /aspetta ancora 14 giorni e 2 pesate/);
  assert.deepEqual(attesa(dopo, '2027-01-11'), { giorni: 5, pesate: 0 }); assert.deepEqual(attesa(dopo, '2027-01-16'), { giorni: 0, pesate: 0 });
  dopo.giorni['2027-01-11'].peso = null;
  assert.deepEqual(attesa(dopo, '2027-01-16'), { giorni: 0, pesate: 1 }, 'i giorni da soli non bastano');
  assert.equal(m('verificaSettimanale')(dopo, '2027-01-16').proposta, null);
  const veloce = m('cambiaPercorso')(scenario({ pesi: [80, 78.9, 77.8, 76.7] }), { deficit: 0.2 }, '2026-12-25');
  assert.equal(verifica(veloce).proposta.a, 0.15, 'dopo otto giorni si può già allentare');
});

test('se dopo l\'ultimo ritocco il peso scende, non si toglie altro anche se la media del mese è ferma', () => {
  const d = m('cambiaPercorso')(scenario({ pesi: [80, 80, 80.2, 80.4, 80.15, 79.9], giorni: 41 }), { deficit: 0.17 }, '2026-12-28'), v = verifica(d, '2027-01-12');
  assert.equal(v.verdetto, 'fermo'); assert.equal(v.proposta, null); assert.match(v.testo, /Dopo l'ultimo ritocco però scende/);
});

test('effetto del deficit, media mobile e riassunto di una tappa', () => {
  const e = m('effettoDeficit')(scenario(), 0.2, INIZIO);
  vicino(e.kcal, FABBISOGNO * 0.8); vicino(e.perdita, FABBISOGNO * 0.2 / 1000); assert.equal(e.limitato, false);
  assert.equal(m('effettoDeficit')(scenario({ profilo: { fabbisogno: 1700 } }), 0.15, INIZIO).limite, 'tetto'); vicino(m('effettoDeficit')(scenario(), 0, INIZIO).kcal, FABBISOGNO);
  assert.equal(m('effettoDeficit')({}, 0.15, INIZIO), null);
  const d = scenario({ pesi: [80, 79, 78, 77] });
  assert.deepEqual(piano(m('mediaMobile')(d, 'peso', INIZIO, '2027-01-02')).map(p => p.media), [80, 79.5, 78.5, 77.5]);
  assert.equal(m('mediaMobile')(d, 'peso', '2026-12-28', '2027-01-02')[0].media, 77.5, 'conta anche ciò che precede il grafico');
  const t = s => piano(m('riassuntoTappa')(d, s, '2027-01-02'));
  assert.equal(t(2).quando, 'passata'); assert.equal(t(2).peso, 79); vicino(t(2).registro.media, 1733); assert.equal(t(2).registro.completi, 7); assert.equal(t(2).verifica.verdetto, 'dati insufficienti');
  assert.equal(t(3).verifica.verdetto, 'troppo veloce');
  assert.equal(t(4).quando, 'oggi'); assert.equal(t(5).quando, 'futura'); assert.equal(t(5).peso, null); assert.equal(t(5).verifica, null);
  assert.equal(t(8).periodo, 'pausa'); vicino(t(8).obiettivo, m('fabbisogno')(d, '2027-01-02').kcal); assert.equal(t(13).programmaFinito, true);
  assert.equal(m('riassuntoTappa')({}, 1, INIZIO), null);
});

test('peso e altezza: IMC 15,6 senza deficit, 22 al massimo 10% e mantenimento, 27 come scelto', () => {
  const o = m('obiettivoGiorno'), con = (imc, percorso = {}, altro = {}) => scenario({ profilo: { peso: imc * 1.75 ** 2, ...altro }, percorso, giorni: 0 });
  const magro = con(15.6), f = m('fabbisogno')(magro, INIZIO).kcal, a = o(magro, INIZIO);
  assert.equal(a.classe, 'sottopeso'); assert.equal(a.quotaDeficit, 0); assert.ok(a.senzaExtra >= f - 1e-6); assert.equal(a.periodo, 'mantenimento'); assert.match(a.avviso, /IMC 15,6.*medico/);
  assert.ok(o(con(15.6, { deficit: 0.2 }, { fabbisogno: 1000 }), INIZIO).senzaExtra >= f - 1e-6, 'neanche abbassando il fabbisogno a mano');
  const v = verifica(magro, INIZIO); assert.equal(v.verdetto, 'sottopeso'); assert.equal(v.proposta.tipo, 'mantenimento');
  assert.equal(verifica(con(15.6, { deficit: 0 }), INIZIO).proposta, null);
  const norma = con(22, { deficit: 0.2 }), n = o(norma, INIZIO);
  assert.equal(n.classe, 'normopeso'); vicino(n.quotaDeficit, 0.1); assert.match(n.avviso, /mantenimento.*10%/);
  const w = verifica(norma, INIZIO); assert.deepEqual([w.proposta.campo, w.proposta.a], ['percorso.deficit', 0]);
  const tenuta = m('applicaProposta')(norma, w.proposta, INIZIO); assert.equal(o(tenuta, INIZIO).avviso, ''); assert.equal(verifica(tenuta, INIZIO).proposta, null);
  const sopra = o(con(27, { deficit: 0.2 }), INIZIO); vicino(sopra.quotaDeficit, 0.2); assert.equal(sopra.avviso, ''); assert.equal(sopra.classe, 'sovrappeso');
  assert.deepEqual([18.4, 18.5, 24.9, 25.01, 30.01].map(x => m('rapportoPeso')(con(x), INIZIO).classe), ['sottopeso', 'normopeso', 'normopeso', 'sovrappeso', 'obesità']);
  assert.equal(m('rapportoPeso')({}, INIZIO), null);
});

test('traguardo raggiunto: si propone il mantenimento; al mantenimento niente pausa e niente tagli per un peso stabile', () => {
  const d = scenario({ pesi: [80, 79.7, 79.4, 79.1], percorso: { traguardo: 79.2 } }), v = verifica(d);
  assert.equal(v.verdetto, 'traguardo'); assert.equal(v.proposta.a, 0);
  assert.equal(verifica(scenario({ pesi: [80, 79.7, 79.4, 79.1], percorso: { traguardo: 75 } })).verdetto, 'in linea');
  const m0 = percorso => scenario({ kcal: 2038, pesi: [80, 80, 80, 80], percorso: { deficit: 0, ...percorso } });
  assert.equal(verifica(m0()).verdetto, 'mantenimento'); assert.equal(verifica(m0()).proposta, null);
  assert.notEqual(verifica(m0(), '2027-01-25').verdetto, 'pausa');
  const cala = m0(); [80, 79.7, 79.4, 79.1].forEach((p, i) => { cala.giorni[piu(INIZIO, i * 7)].peso = p; });
  assert.ok(verifica(cala).proposta.a > FABBISOGNO, 'se si cala ancora si mangia di più');
  assert.equal(m('cambiaPercorso')(d, { traguardo: 77 }, '2027-01-02').percorso.modifiche[0].cosa, 'traguardo');
});

test('peso nella norma: mai oltre il 10% sotto il fabbisogno calcolato, sommando deficit e ritocchi, anche scritti a mano', () => {
  const o = m('obiettivoGiorno'), quota = (d, data = INIZIO) => o(d, data).senzaExtra / m('fabbisogno')(d, data).calcolato;
  const mano = (percorso, fabbisogno = 1500, peso = 71) => scenario({ giorni: 0, profilo: { altezza: 180, peso, fabbisogno }, percorso });
  for (const deficit of [0, 0.05, 0.1, 0.2]) { const x = o(mano({ deficit }), INIZIO); vicino(m('fabbisogno')(mano({ deficit }), INIZIO).calcolato, 1968); vicino(x.senzaExtra, 1771.2); assert.equal(x.limite, 'tetto'); assert.match(x.avviso, /10%/); }
  assert.match(o(mano({ deficit: 0 }), INIZIO).avviso, /si ferma a 1\.771 kcal/);
  vicino(quota(mano({ deficit: 0.1 }, null)), 0.9); assert.equal(o(mano({ deficit: 0.1 }, null), INIZIO).limite, null);
  vicino(quota(mano({ deficit: 0.2 }, 1500, 90)), 0.8);   // da IMC 25 in su resta il 20%
  // peso che sale di 0,22 kg a settimana, registro uguale all'obiettivo, mantenimento: si accetta ogni proposta per 20 settimane
  let d = scenario({ giorni: 0, profilo: { altezza: 180, peso: 75 }, percorso: { deficit: 0 } }), accettate = 0, minima = 1;
  for (let i = 0; i < 140; i++) {
    const data = piu(INIZIO, i), kcal = o(d, data).kcal;
    d.giorni[data] = { pasti: { colazione: { stato: 'voci', voci: [{ alimento: 'x', grammi: kcal }] }, ...Object.fromEntries(['spuntino1', 'pranzo', 'spuntino2', 'cena'].map(p => [p, { stato: 'saltato' }])) }, allenamento: o(d, data).allenamento, peso: i % 7 ? null : 75 + 0.22 * i / 7 };
    const v = m('verificaSettimanale')(d, data);
    if (v.proposta) { d = m('applicaProposta')(d, v.proposta, data); accettate++; }
    minima = Math.min(minima, quota(d, data));
  }
  assert.ok(accettate >= 2, 'proposte accettate: ' + accettate); assert.ok(minima >= 0.9 - 1e-6, 'obiettivo al ' + minima);
  assert.ok(minima < 0.92, 'il limite si raggiunge davvero');
  assert.match(m('verificaSettimanale')(d, piu(INIZIO, 139)).regola, /né oltre il 10%|14 giorni/);
});

// 20 settimane, una verifica al giorno, ogni proposta accettata. passo: come cambia il peso dato quanto si è mangiato in più o in meno del vero fabbisogno
function simula(profilo, percorso, vero, acqua = () => 0) {
  let d = scenario({ giorni: 0, profilo, percorso }), grasso = d.profilo.peso;
  const tagli = [], esiti = new Set();
  for (let i = 0; i < 140; i++) {
    const data = piu(INIZIO, i), o = m('obiettivoGiorno')(d, data), f = m('fabbisogno')(d, data);
    assert.ok(o.senzaExtra >= (o.classe === 'normopeso' ? 0.9 : 0.8) * f.calcolato - 1e-6, data + ': deficit oltre il massimo'); assert.ok(o.senzaExtra >= o.sogliaMinima - 1e-6 && o.senzaExtra >= 1200, data + ': sotto la soglia');
    d.giorni[data] = { pasti: { colazione: { stato: 'voci', voci: [{ alimento: 'x', grammi: o.kcal }] }, ...Object.fromEntries(['spuntino1', 'pranzo', 'spuntino2', 'cena'].map(p => [p, { stato: 'saltato' }])) }, allenamento: o.allenamento, peso: i % 7 ? null : Math.round((grasso + acqua(i)) * 10) / 10 };
    grasso += (o.senzaExtra - vero(f.calcolato)) / 7000;
    const v = m('verificaSettimanale')(d, data);
    esiti.add(v.verdetto);
    if (v.proposta) {
      const prima = o.senzaExtra; d = m('applicaProposta')(d, v.proposta, data);
      if (m('obiettivoGiorno')(d, data).senzaExtra < prima - 1) tagli.push(i);
    }
  }
  for (let i = 1; i < tagli.length; i++) assert.ok(tagli[i] - tagli[i - 1] >= 14, 'tagli troppo vicini: ' + tagli);
  return { d, tagli, esiti };
}
test('20 settimane accettando ogni proposta: mai oltre il 20%, mai sotto la soglia, tagli distanti', () => {
  const grande = { peso: 95, altezza: 180 };
  const fermo = simula(grande, {}, c => c * 0.72);   // consuma molto meno della formula: il peso non scende
  assert.ok(fermo.tagli.length >= 1 && fermo.tagli.length <= 5, 'tagli: ' + fermo.tagli);
  assert.ok(fermo.d.percorso.modifiche.some(x => x.cosa === 'deficit' && x.a === 0), 'al limite si propone la pausa, non un altro taglio');
  simula(grande, {}, c => c * 0.6); simula(grande, {}, c => c * 1.3); simula(grande, { deficit: 0.2 }, c => c * 0.8);
  simula(grande, {}, c => c, i => Math.min(i, 35) * 0.045);   // l'acqua nasconde il calo per cinque settimane
  const donna = simula({ sesso: 'F', eta: 60, altezza: 150, peso: 60 }, {}, c => c * 0.8); assert.ok(donna.esiti.size > 1);
  const normale = simula({ peso: 68 }, {}, c => c); assert.equal(normale.d.percorso.deficit, 0);
  const magro = simula({ peso: 48 }, {}, c => c); assert.equal(magro.tagli.length, 0);
});

test('un solo obiettivo: calendario, registro, e lo stesso numero per la settimana tipo e la tappa', () => {
  const o = (d, data) => { const x = m('obiettivoGiorno')(d, data); return [Math.round(x.kcal), x.allenamento, x.origine]; }, d = scenario({ giorni: 0 }), base = Math.round(FABBISOGNO * 0.85);
  assert.deepEqual(o(d, INIZIO), [Math.round(FABBISOGNO * 0.85 + 300), true, 'calendario']); assert.deepEqual(o(d, '2026-12-08'), [base, false, 'calendario']);
  d.giorni[INIZIO] = { pasti: {}, allenamento: null }; assert.equal(o(d, INIZIO)[1], true, 'segnare un pasto non toglie la seduta');
  d.giorni[INIZIO].allenamento = false; assert.deepEqual(o(d, INIZIO), [base, false, 'registro']);
  d.giorni['2026-12-08'] = { pasti: {}, allenamento: true }; assert.equal(o(d, '2026-12-08')[0], base + 300);
  const alimenti = { ...d, combo: [], settimana: {} }, s = m('settimanaTipo')(alimenti, INIZIO);
  for (const g of s.giorni) assert.equal(g.obiettivo, m('obiettivoGiorno')(alimenti, g.data).kcal);
  assert.equal(m('riassuntoTappa')(d, 1, INIZIO).obiettivo, m('obiettivoGiorno')(d, INIZIO).senzaExtra);
  const fatta = scenario({ giorni: 0 }); fatta.allenamenti = [{ id: 'a', data: '2026-12-08', seduta: 'seduta-a', serie: [{ esercizio: 'plank', n: 1, rip: 20 }] }];
  assert.equal(o(fatta, '2026-12-08')[1], true, 'la seduta svolta conta nel suo giorno');
  assert.equal(m('settimanaTipo')(alimenti, INIZIO).giorni.filter(g => g.allenamento).length, 3);
});

test('una seduta in calendario ma saltata non conta come allenamento nel fabbisogno reale', () => {
  const d = scenario({ kcal: 1800, pesi: [80, 79.7, 79.4, 79.1] }); for (const g of Object.values(d.giorni)) g.allenamento = null;
  vicino(m('fabbisognoReale')(d, '2027-01-02').kcal, 2100, 1e-3);
});

test('resto della settimana: dopo uno sforamento grande nessun giorno sotto la soglia', () => {
  const r = (d, data) => piano(m('restoSettimana')(d, data)), base = FABBISOGNO * 0.85;
  const forte = r(scenario({ kcal: 3000, giorni: 4, percorso: {} }), '2026-12-11'), min = 0.75 * FABBISOGNO;   // da venerdì, con una seduta in calendario
  assert.equal(forte.giorni, 3); assert.equal(forte.sottoSoglia, true); vicino(forte.perGiorno, min + 100); vicino(forte.kcal, 3 * min + 300); assert.ok(forte.oltre > 0); assert.match(forte.testo, /non si recupera digiunando/);
  const pari = r(scenario({ kcal: base, giorni: 4 }), '2026-12-11'); vicino(pari.kcal, 3 * base + 300); assert.equal(pari.sottoSoglia, false); assert.match(pari.testo, /Fino a domenica ne restano/);
  const poco = r(scenario({ kcal: 900, giorni: 4 }), '2026-12-11'); vicino(poco.perGiorno, FABBISOGNO + 100);
  const chiusa = r(scenario({ kcal: 3000, giorni: 7 }), '2026-12-13'); assert.deepEqual([chiusa.giorni, chiusa.kcal, chiusa.perGiorno], [0, 0, null]); assert.match(chiusa.testo, /da lunedì/);
  const aperto = scenario({ kcal: base, giorni: 4 }); aperto.giorni['2026-12-11'] = { pasti: { colazione: { stato: 'voci', voci: [{ alimento: 'x', grammi: 500 }] } }, allenamento: false };
  vicino(r(aperto, '2026-12-11').kcal, 3 * base - 500); vicino(r(aperto, '2026-12-11').perGiorno, base);
  aperto.giorni['2026-12-11'].pasti.colazione.voci[0].grammi = 5000;
  const oltre = r(aperto, '2026-12-11'); assert.equal(oltre.giorni, 2); vicino(oltre.perGiorno, min); assert.equal(oltre.sottoSoglia, true);
  assert.equal(m('restoSettimana')({}, INIZIO), null);
});

test('39% di stime: la prima verifica chiede valori migliori, la seconda decide e dice quanto è incerta', () => {
  const d = scenario({ kcal: 0, giorni: 34, pesi: [80, 80, 80, 80, 80] });
  d.alimenti.push({ id: 's', per100: { kcal: 100, p: 5, c: 15, g: 2, fibre: 1, sale: 0 }, fonte: 'stima' });
  for (const g of Object.values(d.giorni)) g.pasti.colazione.voci = [{ alimento: 'x', grammi: 1057 }, { alimento: 's', grammi: 676 }];
  const una = verifica(d, '2026-12-26'); vicino(una.numeri.quotaStimata, 0.39, 1e-3);
  assert.equal(una.verdetto, 'troppe stime'); assert.equal(una.proposta, null); assert.equal(una.incerta, false);
  const due = verifica(d, '2027-01-02'); assert.equal(due.verdetto, 'fermo'); assert.ok(due.proposta); assert.equal(due.incerta, true); assert.match(due.testo, /39% delle kcal è stimato.*incerto/);
});

test('giorni quasi a digiuno: avviso gentile al primo, invito a parlarne dal secondo', () => {
  const d = scenario(), a = data => m('avvisoGiorniBassi')(d, data), digiuno = g => { d.giorni[g].pasti.colazione = { stato: 'saltato' }; };
  assert.equal(a('2026-12-20'), null); digiuno('2026-12-18');
  assert.deepEqual(piano(a('2026-12-20').giorni), ['2026-12-18']); assert.match(a('2026-12-20').testo, /non serve compensare/);
  digiuno('2026-12-19'); assert.match(verifica(d, '2026-12-20').avviso.testo, /2 giorni.*professionista/); assert.equal(a('2026-12-27'), null, 'dopo una settimana non se ne parla più');
});

test('formule a confronto e calo d\'acqua dei primi tempi', () => {
  const c = m('confrontoFormule')(scenario({ profilo: { sesso: 'F', eta: 50, altezza: 160, peso: 100 } }), INIZIO);
  vicino(c.formula, 1906.8); vicino(c.altezza.max, 1664); assert.equal(c.lontane, false);
  assert.equal(m('confrontoFormule')(scenario({ profilo: { sesso: 'F', eta: 50, altezza: 160, peso: 120 } }), INIZIO).lontane, true);
  assert.equal(m('confrontoFormule')({}, INIZIO), null);
  assert.match(verifica(scenario({ pesi: [80, 78.9, 77.8, 76.7] }), '2026-12-26').testo, /potrebbe risentirne.*acqua/);
});
