// Prove del motore COMUNE: formati, archivio, copia di sicurezza, unione di elenchi, testi di aiuto. Senza pagina e senza browser.
// Non conoscono la forma dei dati dell'app: quella ha le sue prove in archivio-dati.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MOTORE_DATI, carica, FILE_AIUTO, depositoFinto, leggi, RADICE } from './carica.mjs';

const MOTORE = MOTORE_DATI;
const CHIAVE = '{{NOME}}-dati', DA_PARTE = '{{NOME}}-da-parte';   // nei sorgenti il nome è un segnaposto: lo mette la build
const uguale = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));   // confronto per valore fra ambienti diversi

test('numeri in formato italiano', () => {
  const m = carica(MOTORE), numero = m('numero'), importo = m('importo');
  assert.equal(numero(0), '0,00');
  assert.equal(numero(12.5), '12,50');
  assert.equal(numero(1234.5), '1.234,50');
  assert.equal(numero(1234567.891), '1.234.567,89');
  assert.equal(numero(-1234.5), '-1.234,50');
  assert.equal(numero(1.005), '1,01');
  assert.equal(numero(-0.001), '0,00');
  assert.equal(numero(1234.5, 0), '1.235');
  assert.equal(numero(999.999), '1.000,00');
  assert.equal(importo(650), '650,00\u00a0€');
});

test('lettura dei numeri scritti a mano', () => {
  const leggiNumero = carica(MOTORE)('leggiNumero');
  assert.equal(leggiNumero('12,5'), 12.5);
  assert.equal(leggiNumero('12.5'), 12.5);
  assert.equal(leggiNumero('1.234,50'), 1234.5);
  assert.equal(leggiNumero('1.234'), 1234);
  assert.equal(leggiNumero('1.234.567'), 1234567);
  assert.equal(leggiNumero(' 1 234,5 € '), 1234.5);
  assert.equal(leggiNumero('  7 '), 7);
  assert.equal(leggiNumero('-3'), -3);
  for (const no of ['', 'abc', '12,5,3', '1,2.3', '12.', ',5']) assert.ok(Number.isNaN(leggiNumero(no)), no);
});

test('singolare e plurale', () => {
  const conta = carica(MOTORE)('conta');
  assert.equal(conta(0, 'voce', 'voci'), '0 voci');
  assert.equal(conta(1, 'voce', 'voci'), '1 voce');
  assert.equal(conta(2, 'voce nuova', 'voci nuove'), '2 voci nuove');
});

test('ora e giorno', () => {
  const m = carica(MOTORE), quando = new Date(2026, 11, 4, 9, 5);
  assert.equal(m('ora')(quando), '09:05');
  assert.equal(m('giorno')(quando), '2026-12-04');
});

test('archivio: prima apertura, salva e rileggi', () => {
  const deposito = depositoFinto(), m = carica(MOTORE, { localStorage: deposito });
  const primo = m('leggiArchivio')();
  assert.equal(primo.esito, 'nuovo');
  uguale(primo.dati, m('datiNuovi')());
  assert.deepEqual([primo.dati.imp.tema, primo.dati.imp.avvio, primo.dati.imp.aiuti], ['auto', 'tempo', true], 'le tre preferenze della dotazione comune, con i loro predefiniti');
  assert.equal(deposito.mappa.size, 0, 'leggere non scrive');
  primo.dati.imp.tema = 'scuro';
  assert.equal(m('salvaArchivio')(primo.dati), true);
  const secondo = m('leggiArchivio')();
  assert.equal(secondo.esito, 'ok');
  uguale(secondo.dati, primo.dati);
});

test('archivio: il salvataggio che non riesce lo dice', () => {
  const deposito = depositoFinto(), m = carica(MOTORE, { localStorage: deposito });
  const dati = m('leggiArchivio')().dati;
  assert.equal(m('salvaArchivio')(dati), true);
  const prima = deposito.mappa.get(CHIAVE);
  deposito.pieno = true;
  dati.imp.tema = 'scuro';
  assert.equal(m('salvaArchivio')(dati), false);
  assert.equal(deposito.mappa.get(CHIAVE), prima, 'ciò che era salvato resta intatto');
  deposito.pieno = false;
  assert.equal(m('salvaArchivio')(dati), true);
});

test('archivio non disponibile', () => {
  const deposito = depositoFinto(), m = carica(MOTORE, { localStorage: deposito });
  deposito.chiuso = true;
  const letto = m('leggiArchivio')();
  assert.equal(letto.esito, 'chiuso');
  uguale(letto.dati, m('datiNuovi')());
  assert.equal(m('salvaArchivio')(letto.dati), false);
  uguale(m('datiDaParte')(), []);
});

for (const [caso, grezzo] of [['testo rotto', '{"schema":1,"imp":{"tema"'], ['non è un oggetto', '"ciao"'], ['niente', 'null'], ['un numero', '5']]) {
  test('archivio: dati illeggibili (' + caso + ') non vengono sovrascritti', () => {
    const deposito = depositoFinto({ [CHIAVE]: grezzo }), m = carica(MOTORE, { localStorage: deposito });
    const letto = m('leggiArchivio')();
    assert.deepEqual([letto.esito, letto.dati, letto.grezzo, letto.daParte, letto.piuNuovi], ['illeggibile', null, grezzo, true, false]);
    assert.equal(deposito.mappa.get(DA_PARTE), grezzo, 'copia messa da parte');
    uguale(m('datiDaParte')(), [{ posto: DA_PARTE, grezzo }]);
    assert.equal(m('salvaArchivio')(m('datiNuovi')()), false, 'finché non si sceglie, salvare è rifiutato');
    assert.equal(deposito.mappa.get(CHIAVE), grezzo, 'l\'originale è ancora lì');
    m('sbloccaArchivio')();
    assert.equal(m('salvaArchivio')(m('datiNuovi')()), true, 'dopo la scelta di ricominciare si salva');
    assert.equal(m('leggiArchivio')().esito, 'ok');
    assert.equal(deposito.mappa.get(DA_PARTE), grezzo, 'la copia da parte resta anche dopo');
  });
}

test('archivio: un secondo incidente non sovrascrive ciò che è stato messo da parte; al terzo lo dice', () => {
  const deposito = depositoFinto(), m = carica(MOTORE, { localStorage: deposito });
  const incidente = testo => { deposito.mappa.set(CHIAVE, testo); const { daParte, pieni } = m('leggiArchivio')(); return [daParte, pieni]; };
  assert.deepEqual([incidente('{"primo'), incidente('{"secondo'), incidente('{"secondo'), incidente('{"primo')], [[true, false], [true, false], [true, false], [true, false]], 'lo stesso testo non occupa due posti');
  assert.deepEqual(incidente('{"terzo'), [false, true]);
  uguale(m('datiDaParte')().map(c => c.grezzo), ['{"primo', '{"secondo']);
  assert.equal(deposito.mappa.get(CHIAVE), '{"terzo', 'l\'originale resta dov\'è');
  m('togliDaParte')(DA_PARTE);
  assert.deepEqual([incidente('{"terzo'), deposito.mappa.get(DA_PARTE)], [[true, false], '{"terzo'], 'liberato un posto, si usa');
});

test('promemoria della copia: solo con un registro da perdere, e solo se l\'ultima è vecchia', () => {
  const deposito = depositoFinto(), m = carica(MOTORE, { localStorage: deposito }), giorni = n => ({ giorni: Object.fromEntries(Array.from({ length: n }, (_, i) => ['2026-01-' + String(i + 1).padStart(2, '0'), {}])) });
  const adesso = 1e12, giorno = 86400000;
  assert.deepEqual([m('copiaVecchia')(giorni(6), adesso), m('copiaVecchia')(giorni(7), adesso)], [false, true], 'mai esportata');
  m('segnaCopia')(adesso - 30 * giorno);
  assert.equal(m('copiaVecchia')(giorni(7), adesso), false);
  assert.equal(m('copiaVecchia')(giorni(7), adesso + 1), true);
  deposito.chiuso = true;
  m('segnaCopia')();   // non lancia
  assert.equal(m('ultimaCopia')(), null);
});

test('archivio: se la copia da parte non si riesce a scrivere, lo dice', () => {
  const grezzo = '{"rotto"';
  const deposito = depositoFinto({ [CHIAVE]: grezzo }), m = carica(MOTORE, { localStorage: deposito });
  deposito.pieno = true;   // non c'è posto per una seconda copia
  const letto = m('leggiArchivio')();
  assert.deepEqual([letto.esito, letto.daParte, letto.grezzo], ['illeggibile', false, grezzo]);
  assert.equal(deposito.mappa.has(DA_PARTE), false);
  assert.equal(deposito.mappa.get(CHIAVE), grezzo, 'l\'originale resta dov\'è');
});

test('archivio: dati scritti da una versione più nuova non si toccano, e si riconoscono', () => {
  const m0 = carica(MOTORE), grezzo = JSON.stringify({ ...m0('datiNuovi')(), schema: 99 });
  const deposito = depositoFinto({ [CHIAVE]: grezzo }), m = carica(MOTORE, { localStorage: deposito });
  const letto = m('leggiArchivio')();
  assert.deepEqual([letto.esito, letto.piuNuovi, letto.daParte], ['illeggibile', true, true]);
  assert.equal(m('salvaArchivio')(m('datiNuovi')()), false);
  assert.equal(deposito.mappa.get(CHIAVE), grezzo);
});

test('controlla: completa le preferenze, scarta i valori non ammessi, conserva ciò che non conosce', () => {
  const m = carica(MOTORE), controlla = m('controlla');
  const d = controlla({ ...m('datiNuovi')(), imp: { tema: 'viola', avvio: 'tocco', aiuti: false, lingua: 'it' }, appunti: 'scritti a mano' });
  assert.deepEqual([d.imp.tema, d.imp.avvio, d.imp.aiuti, d.imp.lingua, d.appunti, d.schema], ['auto', 'tocco', false, 'it', 'scritti a mano', 1]);
});

test('unisci: vince la modifica più recente, non si perde nulla, mai due elementi con lo stesso id', () => {
  const unisci = carica(MOTORE)('unisci');
  const miei = [{ id: 'a', nome: 'Pane', modificato: 10 }, { id: 'b', nome: 'Latte', modificato: 20 }, { id: 'c', nome: 'Uova', modificato: 30 }];
  const altri = [{ id: 'a', nome: 'Pane nero', modificato: 15 }, { id: 'b', nome: 'Latte vecchio', modificato: 5 }, { id: 'd', nome: 'Sale', modificato: 1 }];
  uguale(unisci(miei, altri).map(v => v.nome).sort(), ['Latte', 'Pane nero', 'Sale', 'Uova']);
  uguale(unisci(miei, miei), miei);
  uguale(unisci([], [...altri, ...altri]).length, 3);
  assert.equal(miei[0].nome, 'Pane', 'gli elenchi di partenza non cambiano');
});

test('copia di sicurezza: andata e ritorno, dati senza involucro, e file sbagliati rifiutati con il loro motivo', () => {
  const m = carica(MOTORE), dati = m('datiNuovi')(), apri = m('apriPacchetto');
  const testo = m('pacchetto')(dati, new Date('2026-12-24T10:00:00Z'));
  const p = JSON.parse(testo);
  assert.equal(p.esportato, '2026-12-24T10:00:00.000Z');
  assert.ok(p.app && p.versione && p.dati, 'il file si legge anche fuori dall\'app');
  uguale(apri(testo), dati);
  uguale(apri(JSON.stringify(dati)), dati);   // i dati così come sono, come li scarica la schermata di recupero
  const motivo = t => { try { apri(t); } catch (e) { return e.message; } return 'accettato'; };
  assert.equal(motivo('non è json'), 'Questo file non si legge');
  assert.equal(motivo(''), 'Questo file non si legge');
  assert.equal(motivo(JSON.stringify({ app: 'altra', dati })), 'È la copia di un\'altra app');
  assert.equal(motivo(JSON.stringify({ ...p, dati: { ...dati, schema: 99 } })), 'Copia più nuova: aggiorna l\'app');
  assert.equal(motivo(JSON.stringify({ app: p.app, dati: 5 })), 'Questo file non è una copia');
  assert.equal(motivo('null'), 'Questo file non è una copia');
  assert.equal(motivo(JSON.stringify({ tipo: 'bis-importazione', alimenti: [{ id: 'a', nome: 'Yogurt' }] })), 'Non è una copia: prova da Cibo');
  assert.equal(motivo(JSON.stringify({ tipo: 'bis-pacchetto', versione: 1, dati })), 'È un pacchetto personale');
});

test('le funzioni che descrivono i dati rispettano il loro patto', () => {
  // È ciò che Impostazioni, importazione e schede aperte insieme si aspettano da chi sostituisce la forma dei dati.
  const m = carica(MOTORE), dati = m('datiNuovi')(), vuoti = m('datiNuovi')(false);
  assert.equal(typeof m('riassuntoDati')(dati), 'string');
  assert.ok(m('riassuntoDati')(dati).length > 0 && m('riassuntoDati')(dati).length <= 24, 'riassunto breve: sta nella testata di una sezione');
  assert.equal(m('novitaUnione')(dati, dati), '', 'unire dati uguali non porta nulla');
  uguale(m('unisciDati')(dati, dati), dati);
  uguale(m('unisciDati')(dati, vuoti), dati);
  uguale(m('controlla')(JSON.parse(JSON.stringify(dati))), dati);
  assert.throws(() => m('controlla')(null));
  assert.equal(m('novitaUnione')(dati, { ...dati, imp: { ...dati.imp, tema: 'scuro' } }), '', 'le preferenze diverse non contano come novità');
  assert.deepEqual(m('unisciDati')({ ...dati, imp: { ...dati.imp, tema: 'scuro' } }, dati).imp.tema, 'scuro', 'unendo, le preferenze restano le mie');
});

// ---------- testi di aiuto (Regole R4 e R5) ----------

test('aiuto: ogni voce ha titolo breve e una o due frasi', () => {
  const m = carica(FILE_AIUTO), AIUTO = m('AIUTO'), ammessi = new Set(['titolo', 'breve', ...m('PARAGRAFI').map(p => p[0])]);
  for (const [chiave, voce] of Object.entries(AIUTO)) {
    assert.ok(voce.titolo && voce.titolo.length <= 30, chiave + ': titolo breve');
    assert.ok(voce.breve, chiave + ': testo breve');
    const frasi = voce.breve.split(/[.!?](?:\s|$)/).filter(Boolean).length;
    assert.ok(frasi >= 1 && frasi <= 2, `${chiave}: il testo breve ha ${frasi} frasi`);
    for (const campo of Object.keys(voce)) assert.ok(ammessi.has(campo), `${chiave}: campo sconosciuto "${campo}"`);
    assert.ok(Object.keys(voce).length > 2, chiave + ': almeno un paragrafo per la Guida');
  }
});

test('aiuto: ogni "i" usata nelle schermate ha la sua voce', () => {
  const AIUTO = carica(FILE_AIUTO)('AIUTO');
  const usate = new Set();
  for (const f of fs.readdirSync(path.join(RADICE, 'src')).filter(f => f.endsWith('.js'))) {
    const testo = leggi('src/' + f);
    for (const m of testo.matchAll(/\binfo\(\s*'([^']+)'\s*[,)]/g)) usate.add(m[1]);
    // una "i" con la chiave calcolata sfuggirebbe a questa prova: le chiavi si scrivono per esteso
    const calcolate = [...testo.matchAll(/\binfo\(\s*(?!'[^']+'\s*[,)]|chiave, valore\))/g)].length;
    assert.equal(calcolate, 0, f + ': info() va chiamata con la chiave scritta per esteso');
  }
  for (const comune of ['tema', 'avvio', 'aiuti', 'copia', 'salvataggio']) assert.ok(usate.has(comune), 'la "i" comune "' + comune + '" è in uso');
  for (const chiave of usate) assert.ok(AIUTO[chiave], `la "i" "${chiave}" non ha una voce in 40-aiuto.js`);
  // i limiti dell'app si raggiungono dalle Impostazioni anche con le "i" spente: la voce esiste e nomina il medico
  const [, limiti] = leggi('src/70-impostazioni.js').match(/href: '#guida\/(\w+)', id: 'apri-limiti'/);
  assert.match(AIUTO[limiti].breve, /non sostituisce il medico/);
});
