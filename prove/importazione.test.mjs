// Prove di src/63-cibo-importa.js: le istruzioni da copiare e la lettura della risposta di un assistente (docs/importazione.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica, leggi, MOTORE_DATI } from './carica.mjs';

const m = carica([...MOTORE_DATI, '63-cibo-importa.js']);
const piano = x => JSON.parse(JSON.stringify(x));
const nuovi = () => piano(m('datiNuovi')());
const apri = x => m('ciboApriImportazione')(typeof x === 'string' ? x : JSON.stringify(x));
const file = (parti = {}) => ({ tipo: 'bis-importazione', versione: 1, alimenti: [], combo: [], settimana: {}, ...parti });
const prepara = (parti, dati = nuovi()) => piano(m('ciboPreparaImportazione')({ alimenti: [], combo: [], settimana: {}, ...parti }, dati, 5000));
const PANE = { id: 'pane', nome: 'Pane di prova', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: 1.2 }, porzione: 50, unita: { nome: 'fetta', grammi: 25 }, reparto: 'cereali-pane', fonte: 'etichetta', tag: [] };
const TOAST = { id: 'toast', nome: 'Toast di prova', tipo: 'spuntino', ingredienti: [{ alimento: 'pane', grammi: 50 }], stima: null };

test('lettura: JSON da solo, in un blocco di codice, in mezzo alle parole', () => {
  const testo = JSON.stringify(file({ alimenti: [PANE] }), null, 2);
  for (const t of [testo, '\uFEFF' + testo, 'Ecco il file:\n```json\n' + testo + '\n```\nBuon appetito', 'Ecco: ' + testo + ' fine']) assert.equal(apri(t).alimenti[0].nome, 'Pane di prova');
  assert.deepEqual(piano(apri({ tipo: 'bis-importazione', versione: '1', alimenti: [PANE] }).settimana), {});
});

test('lettura: un file sbagliato dà un errore a parole, corto abbastanza per l\'avviso', () => {
  const casi = [['', /nessun testo/], ['ciao', /non ci sono dati/], [JSON.stringify(file({ alimenti: [PANE] })).slice(0, -20), /incompleto/], ['null', /tipo/], ['[]', /tipo/], ['3', /tipo/], [{ tipo: 'altro' }, /tipo/],
    [{ app: 'bis', dati: {} }, /copia/], [{ tipo: 'bis-pacchetto' }, /Pacchetto/], [{ tipo: 'bis-importazione' }, /versione/], [file({ versione: 2 }), /aggiorna/],
    [file({ alimenti: {} }), /alimenti/], [file({ combo: 'x' }), /combo/], [file({ settimana: [] }), /settimana/], [file(), /vuoto/]];
  for (const [t, atteso] of casi) assert.throws(() => apri(t), e => { assert.match(e.message, atteso); assert.ok(e.message.length <= 34, e.message); return true; }, JSON.stringify(t));
});

test('tutto nuovo: alimento, combo che lo usa e pasto entrano, con id dell\'app', () => {
  const d = nuovi(), r = prepara({ alimenti: [PANE], combo: [TOAST], settimana: { lun: { spuntino1: 'toast', pranzo: null } } }, d);
  assert.deepEqual([r.nuovi.length, r.aggiornati.length, r.posti, r.scartati, r.vuota], [3, 0, [{ giorno: 'lun', pasto: 'spuntino1', nome: 'Toast di prova' }], [], false]);
  const [a] = r.dati.alimenti, [c] = r.dati.combo;
  assert.notEqual(a.id, 'pane'); assert.equal(c.ingredienti[0].alimento, a.id); assert.equal(r.settimana.giorni.lun.spuntino1, c.id);
  assert.equal(r.settimana.giorni.lun.pranzo, d.settimana.lun.pranzo, 'gli altri pasti sono quelli di adesso');
  assert.deepEqual([r.dati.settimana, r.dati.settimanaInUso, r.settimana.vuoti], [{}, undefined, 0]);
  const dopo = piano(m('unisciDati')(d, r.dati));
  assert.equal(dopo.alimenti.length, d.alimenti.length + 1); assert.deepEqual([dopo.settimana, dopo.settimanaInUso], [d.settimana, d.settimanaInUso], 'la settimana in uso non cambia'); assert.equal(dopo.settimane.find(s => s.id === r.settimana.id).giorni.lun.spuntino1, c.id);
  assert.deepEqual([dopo.profilo, dopo.percorso, dopo.sedute], [d.profilo, d.percorso, d.sedute]);
  m('controlla')(dopo);
  const ancora = prepara({ alimenti: [PANE], combo: [TOAST], settimana: { lun: { spuntino1: 'toast' } } }, dopo);
  assert.deepEqual([ancora.vuota, ancora.uguali, ancora.scartati], [true, 3, []], 'lo stesso file, la seconda volta, non cambia nulla');
});

test('stesso nome con altri valori: quello dell\'app resta e il nuovo entra con la data; stesso id ma altro nome: è un alimento nuovo', () => {
  const d = nuovi(), uovo = { id: 'es-uovo', nome: 'uovo  INTERO', per100: { kcal: 130, p: 12.5, c: 0.7, g: 8.8, fibre: 0, sale: 0.35 }, fonte: 'etichetta' };
  const r = prepara({ alimenti: [uovo] }, d), [a] = r.dati.alimenti;
  assert.deepEqual([r.aggiornati.length, r.nuovi.length, r.nuovi[0].nome], [0, 1, 'uovo INTERO (01/01/1970)']); assert.match(r.nuovi[0].dettaglio, /130 kcal.*l'altra 128/); assert.match(r.nuovi[0].avvisi[0], /quella resta/);
  assert.notEqual(a.id, 'es-uovo'); assert.equal(a.porzione, 120, 'ciò che il file non dice viene da quello che c\'è'); assert.equal(a.esempio, undefined);
  const dopo = piano(m('unisciDati')(d, r.dati));
  assert.deepEqual(['es-uovo', a.id].map(id => dopo.alimenti.find(x => x.id === id).per100.kcal), [128, 130]);
  const ancora = prepara({ alimenti: [uovo], combo: [{ ...TOAST, ingredienti: [{ alimento: 'es-uovo', grammi: 40 }] }] }, dopo);
  assert.deepEqual([ancora.uguali, ancora.dati.alimenti.length, ancora.dati.combo[0].ingredienti[0].alimento], [1, 0, a.id], 'la seconda volta si riconosce quello già entrato');
  const altro = prepara({ alimenti: [{ ...uovo, nome: 'Uovo di quaglia' }], combo: [{ ...TOAST, ingredienti: [{ alimento: 'es-uovo', grammi: 40 }] }] }, d);
  assert.equal(altro.nuovi.length, 2); assert.notEqual(altro.dati.alimenti[0].id, 'es-uovo');
  assert.equal(altro.dati.combo[0].ingredienti[0].alimento, altro.dati.alimenti[0].id, 'nel file quell\'id indica il suo alimento');
});

test('combo con lo stesso nome: uguale non entra due volte, diversa entra accanto; nel file la si può chiamare per nome', () => {
  const d = piano(m('unisciDati')(nuovi(), prepara({ alimenti: [PANE], combo: [TOAST] }).dati)), mia = d.combo.find(c => c.nome === 'Toast di prova');
  const r = prepara({ alimenti: [PANE], combo: [{ ...TOAST, ingredienti: [{ alimento: 'pane', grammi: 80 }] }], settimana: { lun: { spuntino1: 'Toast di prova' } } }, d);
  assert.deepEqual([r.uguali, r.nuovi.map(n => n.nome)], [1, ['Toast di prova (01/01/1970)', 'Settimana importata']]);
  const u = piano(m('unisciDati')(d, r.dati));
  assert.deepEqual(u.combo.find(c => c.id === mia.id), mia);
  assert.equal(r.settimana.giorni.lun.spuntino1, r.dati.combo[0].id, 'il pasto segue la combo del file');
});

test('settimana intera: entra fra le salvate così com\'è e non va mai in uso da sola; due importazioni di fila non raddoppiano', () => {
  const d = nuovi(), arrivo = apri(file({ combo: [{ ...TOAST, ingredienti: [{ alimento: 'es-uovo', grammi: 60 }] }], nomeSettimana: 'Piano di prova', origine: 'professionista', nota: 'Fino a marzo', settimana: { lun: { spuntino1: 'toast', cena: 'es-cen-frittata' }, mar: { spuntino2: 'toast' } } }));
  d.settimana.dom.cena = 'es-cen-frittata';   // la settimana in uso è stata ritoccata, e nessuna salvata la contiene
  const ritoccata = piano(d.settimana), r = piano(m('ciboPreparaImportazione')(arrivo, d, 1e12));
  assert.deepEqual([r.nuovi.at(-1).genere, r.nuovi.at(-1).nome, r.nuovi.at(-1).avvisi], ['settimana', 'Piano di prova', ['32 pasti sono vuoti']]);
  const u = piano(m('unisciDati')(d, r.dati)), sua = u.settimane.find(s => s.id === r.settimana.id);
  assert.deepEqual([sua.nome, sua.origine, sua.nota, sua.giorni.dom, r.settimana.vuoti], ['Piano di prova', 'professionista', 'Fino a marzo', {}, 32]);
  assert.deepEqual([u.settimana, u.settimanaInUso, u.settimane.length], [ritoccata, d.settimanaInUso, 2], 'quella in uso resta, ritocchi compresi');
  assert.equal(m('ciboPreparaImportazione')(arrivo, u, 1e12 + 5).vuota, true);
});

test('scartati: ognuno con il suo motivo, il resto entra', () => {
  const r = prepara({
    alimenti: [PANE, { ...PANE, id: 'b', nome: 'Senza kcal', per100: { p: 1, c: 1, g: 1 } }, { ...PANE, id: 'c', nome: 'Testo', per100: { ...PANE.per100, kcal: '250' } }, 7, { ...PANE, id: 'pane', nome: 'Altro' }, { ...PANE, id: 'd' },
      { ...PANE, id: 'e', nome: 'Per porzione', per100: { kcal: 900, p: 60, c: 90, g: 30, fibre: 0, sale: 1 } }],
    combo: [TOAST, { ...TOAST, id: 'x', nome: 'Rotta', ingredienti: [{ alimento: 'b', grammi: 10 }] }, { ...TOAST, id: 'y', nome: 'Ignota', ingredienti: [{ alimento: 'boh', grammi: 10 }] }, { ...TOAST, id: 'z', nome: 'Tipo', tipo: 'brunch' }],
    settimana: { lun: { colazione: 'toast', spuntino1: 'toast', brunch: 'toast', cena: 'x' }, lunedi: {}, mar: 3 }
  });
  const motivo = nome => r.scartati.filter(s => s.nome === nome).map(s => s.motivi.join('; ')).join(' / ');
  assert.equal(r.nuovi.length, 3);
  assert.match(motivo('Senza kcal'), /Mancano le kcal/); assert.match(motivo('Testo'), /kcal: serve un numero/); assert.match(motivo('voce 4'), /leggibile/);
  assert.match(motivo('Altro'), /stesso id/); assert.match(motivo('Pane di prova'), /due volte/); assert.match(motivo('Per porzione'), /per porzione/);
  assert.match(motivo('Rotta'), /"Senza kcal", che è stato scartato/); assert.match(motivo('Ignota'), /"boh" non si trova/); assert.match(motivo('Tipo'), /tipo di pasto/);
  assert.match(motivo('Lunedì, colazione'), /di tipo spuntino/); assert.match(motivo('Lunedì, brunch'), /cinque pasti/); assert.match(motivo('Lunedì, cena'), /scartato/);
  assert.match(motivo('lunedi'), /giorno/); assert.match(motivo('Martedì'), /elenco/);
  assert.deepEqual(r.posti.map(p => p.pasto), ['spuntino1']);
});

test('avvisi e valori mancanti: si entra, dicendolo; stima di un piatto; alimento escluso', () => {
  const r = prepara({ alimenti: [{ nome: 'Misterioso', per100: { kcal: 100, p: 5, c: 15, g: 2 }, reparto: 'boh' }], combo: [{ id: 'fuori', nome: 'Pizza', tipo: 'libero', stima: { kcal: 800, p: 30, c: 100, g: 30 } }], settimana: { sab: { cena: 'Pizza' } } });
  const [a] = r.dati.alimenti;
  assert.deepEqual([a.fonte, a.reparto, a.porzione, a.per100.sale], ['stima', 'altro', 100, null]);
  assert.match(r.nuovi[0].avvisi.join('; '), /Mancano le fibre.*Manca il sale.*Fonte non indicata.*Reparto non riconosciuto.*Porzione non indicata/);
  assert.equal(r.dati.combo[0].stima.sale, null); assert.equal(r.posti.length, 1, 'una combo si può chiamare anche per nome');
  const senzaPesce = nuovi(); senzaPesce.percorso.esclusi = ['pesce'];
  const p = prepara({ alimenti: [{ ...PANE, tag: ['Pesce'] }], combo: [TOAST], settimana: { lun: { spuntino1: 'toast' } } }, senzaPesce);
  assert.match(p.scartati[0].motivi[0], /escluso/); assert.match(p.nuovi[1].avvisi[0], /escluso/);
  const d = nuovi(); for (const x of d.alimenti) x.eliminato = true;
  assert.match(prepara({ combo: [{ ...TOAST, ingredienti: [{ alimento: 'es-uovo', grammi: 10 }] }] }, d).scartati[0].motivi[0], /non si trova/);
});

test('istruzioni: formato e unità dichiarati, l\'esempio si legge, i dati personali restano fuori', () => {
  const d = nuovi(), testi = Object.fromEntries(piano(m('CIBO_ISTRUZIONI')).map(([k]) => [k, m('ciboIstruzione')(k, d, '2026-12-24')]));
  assert.deepEqual(Object.keys(testi), ['etichetta', 'piatto', 'combo', 'settimana']);
  for (const [k, t] of Object.entries(testi)) {
    for (const parola of ['bis-importazione', '"versione": 1', 'Non inventare', '"fonte": "stima"', 'chilocalorie']) assert.ok(t.includes(parola), k + ': ' + parola);
    const r = apri(t.slice(0, t.indexOf('Regole:')));   // il formato mostrato all'assistente è quello che l'app accetta
    if (k !== 'piatto') assert.deepEqual(prepara({ alimenti: r.alimenti }).scartati, []);
    if (k === 'piatto') assert.deepEqual(prepara({ combo: r.combo }).scartati, []);
    assert.equal(/undefined|NaN|null null/.test(t), false, k);
  }
  assert.ok(testi.combo.includes('es-uovo') && testi.settimana.includes('es-pra-pollo-riso'));
  assert.equal(testi.etichetta.includes('es-uovo'), false);
  for (const k of ['etichetta', 'piatto', 'combo']) assert.equal(/kcal al giorno/.test(testi[k]), false);
  assert.match(testi.settimana, /In media circa [\d.]+ kcal al giorno/);
  assert.match(m('ciboIstruzione')('settimana', { ...d, profilo: {} }, '2026-12-24'), /chiedimi quante kcal/);
});

test('il formato descritto nei documenti è quello che l\'app legge', () => {
  const esempio = apri(/```json\n([\s\S]*?)```/.exec(leggi('docs/importazione.md'))[1]), r = prepara(esempio);
  assert.deepEqual([r.scartati, r.nuovi.length, r.posti.length], [[], 4, 2]);
});
