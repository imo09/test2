// Prove del cambio di nome: file scritti dall'app quando si chiamava in un altro modo, ambienti nei dati, voci di localStorage che cambiano nome.
// Il passaggio vero, in un browser e con il magazzino, è in identita-schermo.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { carica, depositoFinto, leggi, MOTORE_DATI } from './carica.mjs';

const VOCI = ['dati', 'da-parte', 'da-parte-2', 'ultima-copia', 'tema', 'avvio', 'assistente', 'dropbox'];
const sorgente = leggi('src/00-pagina.html').match(/function trasloca\([\s\S]*?\n\}\n/)[0].replaceAll('{{NOME}}', 'bis');
const trasloca = (deposito, voci = VOCI) => vm.runInNewContext(sorgente + 'trasloca(deposito, voci)', { deposito, voci });
const contenuto = d => Object.fromEntries(d.mappa);
const app = (deposito = depositoFinto()) => carica([...MOTORE_DATI, '32-magazzino.js', '34-pacchetto.js'], { localStorage: deposito });
const piano = v => JSON.parse(JSON.stringify(v));

test('le voci con il nome di prima passano tutte al nome nuovo, segreti compresi, e le vecchie spariscono', () => {
  const prima = Object.fromEntries(VOCI.map(v => ['tappa-' + v, 'valore di ' + v])), d = depositoFinto({ ...prima, 'altra-app': 'x' });
  trasloca(d);
  assert.deepEqual(contenuto(d), { ...Object.fromEntries(VOCI.map(v => ['bis-' + v, 'valore di ' + v])), 'altra-app': 'x' });
  const dopo = contenuto(d); trasloca(d);
  assert.deepEqual(contenuto(d), dopo, 'la seconda volta non fa nulla');
});

test('una voce nuova che c\'è già non si sovrascrive; copia interrotta a metà: si finisce', () => {
  const d = depositoFinto({ 'tappa-tema': 'chiaro', 'bis-tema': 'scuro', 'tappa-dati': '{"a":1}', 'bis-dati': '{"a":2}', 'tappa-avvio': 'no', 'bis-avvio': 'no', 'tappa-da-parte': 'x', 'bis-da-parte': 'y' });
  trasloca(d);
  assert.deepEqual(contenuto(d), { 'bis-tema': 'scuro', 'tappa-dati': '{"a":1}', 'bis-dati': '{"a":2}', 'bis-avvio': 'no', 'bis-da-parte-2': 'x', 'bis-da-parte': 'y' }, 'i dati diversi restano tutti e due: li unisce l\'app; la copia da parte prova il secondo posto');
  // tutti e due i posti presi: resta con il nome di prima, e si trova lo stesso
  const pieni = depositoFinto({ 'tappa-da-parte': 'x', '{{NOME}}-da-parte': 'y', '{{NOME}}-da-parte-2': 'z' }), q = app(pieni);
  assert.deepEqual(piano(q('datiDaParte')()).map(c => c.grezzo), ['y', 'z', 'x']);
  q('togliDaParte')('tappa-da-parte'); assert.equal(q('datiDaParte')().length, 2);
  q('rimettiDaParte')('tappa-da-parte', 'x'); assert.equal(q('datiDaParte')().length, 3, 'Annulla la rimette dov\'era');
  const tre = depositoFinto({ 'tappa-da-parte': 'x', 'bis-da-parte': 'y', 'bis-da-parte-2': 'z' }), com = contenuto(tre); trasloca(tre); assert.deepEqual(contenuto(tre), com, 'due posti presi: nulla si sovrascrive');
});

test('se lo spazio non basta per due copie la vecchia lascia il posto; se non si scrive affatto, resta dov\'era', () => {
  const d = depositoFinto({ 'tappa-dati': 'x'.repeat(60) }), metti = d.setItem;
  d.setItem = (k, v) => { if ([...d.mappa.values()].join('').length + v.length > 100) throw new Error('pieno'); metti(k, v); };
  trasloca(d);
  assert.deepEqual(contenuto(d), { 'bis-dati': 'x'.repeat(60) });
  const e = depositoFinto({ 'tappa-dati': 'y' }), scrivi = e.setItem;
  e.setItem = (k, v) => { if (k.startsWith('bis-')) throw new Error('no'); scrivi(k, v); };
  trasloca(e);
  assert.deepEqual(contenuto(e), { 'tappa-dati': 'y' });
  const chiuso = depositoFinto({ 'tappa-dati': 'z' }); chiuso.chiuso = true;
  trasloca(chiuso); assert.deepEqual(contenuto(chiuso), { 'tappa-dati': 'z' }, 'archivio negato: nessun errore, nulla si tocca');
});

test('dati rimasti con il nome di prima: si leggono, e se ci sono anche i nuovi si uniscono senza perdere nulla', () => {
  const giorno = (kcal, modificato) => ({ pasti: { cena: { stato: 'voci', voci: [{ nome: 'x', kcal }] } }, modificato });
  const base = piano(app()('datiNuovi')()), vecchi = { ...base, giorni: { '2026-12-20': giorno(1, 5), '2026-12-21': giorno(2, 9) } }, nuovi = { ...base, giorni: { '2026-12-21': giorno(3, 7), '2026-12-22': giorno(4, 5) } };
  const solo = depositoFinto({ 'tappa-dati': JSON.stringify(vecchi) }), letto = app(solo)('leggiArchivio')();
  assert.deepEqual([letto.esito, Object.keys(letto.dati.giorni)], ['ok', ['2026-12-20', '2026-12-21']]);
  const due = depositoFinto({ 'tappa-dati': JSON.stringify(vecchi), '{{NOME}}-dati': JSON.stringify(nuovi) }), m = app(due), uniti = m('unisciAvanzo')(m('leggiArchivio')().dati);
  assert.deepEqual(['2026-12-20', '2026-12-21', '2026-12-22'].map(g => uniti.giorni[g].pasti.cena.voci[0].kcal), [1, 2, 4]);
  assert.deepEqual([due.mappa.has('tappa-dati'), JSON.parse(due.mappa.get('{{NOME}}-dati')).giorni['2026-12-20'].modificato], [false, 5], 'salvati, poi la vecchia si toglie');
  const pieno = depositoFinto({ 'tappa-dati': JSON.stringify(vecchi), '{{NOME}}-dati': JSON.stringify(nuovi) }), n = app(pieno); pieno.pieno = true;
  n('unisciAvanzo')(n('leggiArchivio')().dati);
  assert.equal(pieno.mappa.has('tappa-dati'), true, 'non salvati: la vecchia resta');
  const rotti = depositoFinto({ 'tappa-dati': 'non si legge', '{{NOME}}-dati': JSON.stringify(nuovi) }), r = app(rotti);
  r('unisciAvanzo')(r('leggiArchivio')().dati);
  assert.deepEqual([rotti.mappa.has('tappa-dati'), rotti.mappa.get('{{NOME}}-da-parte')], [false, 'non si legge'], 'illeggibili: messi da parte');
});

test('copie e pacchetti con il nome di prima si aprono; quelli nuovi portano il nome nuovo', () => {
  const m = app(), dati = piano(m('datiNuovi')()), apri = m('apriPacchettoPersonale');
  assert.equal(m('apriPacchetto')(JSON.stringify({ app: 'tappa', dati })).schema, 1);
  assert.throws(() => m('apriPacchetto')(JSON.stringify({ app: 'altra', dati })), /un'altra app/);
  for (const tipo of ['tappa-pacchetto', 'bis-pacchetto']) {
    assert.equal(apri(JSON.stringify({ tipo, versione: 1, nome: 'Prova' })).nome, 'Prova', tipo);
    assert.throws(() => m('apriPacchetto')(JSON.stringify({ tipo, versione: 1, dati })), /pacchetto personale/, tipo);
  }
  assert.throws(() => apri(JSON.stringify({ tipo: 'altra-pacchetto', versione: 1 })), /Non è un pacchetto/);
  const c = carica([...MOTORE_DATI, '62-cibo.js', '63-cibo-importa.js'], { localStorage: depositoFinto(), document: {}, addEventListener() {}, sezioniAperte: new Set() });
  for (const tipo of ['tappa-importazione', 'bis-importazione']) assert.equal(c('ciboApriImportazione')(JSON.stringify({ tipo, versione: 1, alimenti: [{ nome: 'x' }] })).alimenti.length, 1, tipo);
});

test('ambienti: nessuno in partenza, i valori sbagliati tornano a nessuno, copia e unione li conservano', () => {
  const m = app(), nuovi = piano(m('datiNuovi')()), nessuno = { cibo: null, palestra: null, percorso: null }, scelti = { cibo: 'maggese', palestra: 'ripresa', percorso: 'smalto' };
  assert.deepEqual(nuovi.imp.ambienti, nessuno);
  const con = ambienti => ({ ...nuovi, imp: { ...nuovi.imp, ambienti } }), letti = ambienti => piano(m('controlla')(con(ambienti)).imp.ambienti);
  assert.deepEqual(letti(scelti), scelti);
  assert.deepEqual(letti({ cibo: 'smalto', palestra: 3, percorso: 'smalto' }), { ...nessuno, percorso: 'smalto' }, 'un ambiente di un\'altra scheda non vale');
  for (const x of [undefined, null, 'madia', []]) assert.deepEqual(letti(x), nessuno);
  assert.deepEqual(piano(m('apriPacchetto')(m('pacchetto')(con(scelti))).imp.ambienti), scelti, 'nella copia');
  assert.deepEqual(piano(m('unisciDati')(con(scelti), con(nessuno)).imp.ambienti), scelti, 'unendo restano i miei');
});
