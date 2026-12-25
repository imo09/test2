// Prove di src/36-assistente.js: chiave, richiesta, lettura della risposta, errori (docs/assistente.md). Nessuna richiesta vera: fetch è finto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica, depositoFinto, leggi, MOTORE_DATI } from './carica.mjs';

const CHIAVE = 'chiave-di-prova', POSTO = '{{NOME}}-assistente';
const piano = x => JSON.parse(JSON.stringify(x));
// banco(risposta) -> il motore con un fetch finto. risposta: { stato, corpo } oppure una funzione (indirizzo, opzioni) => promessa
function banco(risposta, { chiave = CHIAVE } = {}) {
  const deposito = depositoFinto(chiave ? { [POSTO]: JSON.stringify({ chiave }) } : {}), partite = [], scritte = [];
  const annota = (...a) => scritte.push(a.map(String).join(' '));
  const fetch = async (indirizzo, opzioni) => {
    partite.push({ indirizzo, opzioni, corpo: JSON.parse(opzioni.body) });
    if (typeof risposta === 'function') return risposta(indirizzo, opzioni);
    return { ok: risposta.stato === 200, status: risposta.stato, text: async () => typeof risposta.corpo === 'string' ? risposta.corpo : JSON.stringify(risposta.corpo) };
  };
  const m = carica([...MOTORE_DATI, '63-cibo-importa.js', '36-assistente.js'], { localStorage: deposito, fetch, AbortController, setTimeout, clearTimeout, console: { log: annota, error: annota, warn: annota, info: annota } });
  return { m, deposito, partite, scritte, dati: piano(m('datiNuovi')()) };
}
const buona = (contenuto, altro = {}) => ({ stato: 200, corpo: { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(contenuto) }], usage: { input_tokens: 1200, output_tokens: 300 }, ...altro } });
const fallisce = async (promessa, codice) => { let e; try { await promessa; } catch (x) { e = x; } assert.ok(e, 'doveva fallire: ' + codice); assert.equal(e.codice, codice, e.message); assert.ok(!e.message.includes(CHIAVE)); return e; };
const PASTA = { nome: 'Pasta al pomodoro', alimento: '', grammi: 250, kcal: 400, p: 13, c: 75, g: 5, fibre: 5, sale: 1 };
const PASTO = { nome: 'Pasta', voci: [PASTA], come: 'Dal diametro del piatto.', margine: 40 };
const PANE = { id: 'pane', nome: 'Pane di prova', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: 1.2 }, porzione: 50, unita: null, reparto: 'cereali-pane', tag: [] };

test('senza chiave è spento e non parte nessuna richiesta', async () => {
  const b = banco(buona(PASTO), { chiave: '' });
  assert.equal(b.m('assAttivo')(), false);
  await fallisce(b.m('assChiedi')('pasto', { testo: 'pasta' }, b.dati), 'spento');
  await fallisce(b.m('assProva')(), 'spento');
  assert.equal(b.partite.length, 0);
});

test('chiave: si salva, si toglie, sopravvive a una voce rovinata; archivio chiuso o pieno si dichiara', () => {
  const { m, deposito } = banco(buona(PASTO), { chiave: '' });
  assert.equal(m('assCambia')({ chiave: CHIAVE }), true);
  assert.deepEqual([m('assAttivo')(), m('assStato')().modello], [true, 'claude-sonnet-5-6']);
  m('assCambia')({ modello: 'claude-opus-5-6' });
  assert.equal(m('assStato')().chiave, CHIAVE);
  m('assCambia')({ chiave: '' });
  assert.deepEqual([m('assAttivo')(), m('assStato')().modello], [false, 'claude-opus-5-6']);
  for (const rotta of ['{', 'null', '[]', '3', '{"chiave":7}']) { deposito.mappa.set(POSTO, rotta); assert.equal(m('assAttivo')(), false, rotta); }
  deposito.pieno = true; assert.equal(m('assCambia')({ chiave: CHIAVE }), false);
  deposito.chiuso = true; assert.equal(m('assAttivo')(), false);
  for (const [t, atteso] of [[CHIAVE, true], ['corta', false], ['con uno spazio', false], ['chiave-con-è-accento', false], ['a\nb-chiave-lunga', false]]) assert.equal(m('assChiaveBuona')(t), atteso, t);
  for (const [t, atteso] of [['claude-haiku-5-5', true], ['', false], ['due parole', false], ['a"b', false]]) assert.equal(m('assModelloBuono')(t), atteso, t);
});

test('richiesta: indirizzo, intestazioni e corpo', async () => {
  const b = banco(buona(PASTO));
  await b.m('assChiedi')('pasto', { testo: ' poco olio ', foto: ['QUJD'] }, b.dati);
  const [{ indirizzo, opzioni, corpo }] = b.partite;
  assert.equal(indirizzo, 'https://api.anthropic.com/v1/messages');
  assert.deepEqual(piano(opzioni.headers), { 'x-api-key': CHIAVE, 'anthropic-version': '2026-10-21', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' });
  assert.deepEqual([opzioni.method, opzioni.credentials, opzioni.referrerPolicy], ['POST', 'omit', 'no-referrer']);
  assert.deepEqual([corpo.model, corpo.max_tokens > 1000, corpo.output_config.format.type, 'tool_choice' in corpo, 'temperature' in corpo], ['claude-sonnet-5-6', true, 'json_schema', false, false]);
  const [foto, testo] = corpo.messages[0].content;
  assert.deepEqual(foto, { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'QUJD' } });
  assert.match(testo.text, /poco olio/);
  assert.ok(!opzioni.body.includes(CHIAVE), 'la chiave sta solo nell\'intestazione');
  const conPdf = b.m('assCorpo')('settimana', { pdf: 'UERG' }, b.dati, 'x').messages[0].content;
  assert.deepEqual(piano(conPdf[0]), { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'UERG' } });
});

test('dei dati escono solo nomi e id degli alimenti, e gli esclusi per la settimana', () => {
  const b = banco(buona(PASTO)), d = b.dati;
  Object.assign(d.profilo, { peso: 91.7, eta: 53 });
  d.giorni['2026-12-01'] = { pasti: {}, peso: 91.7, vita: 101.3, modificato: 1 };
  d.percorso.esclusi = ['pesce'];
  d.alimenti.push({ ...PANE, id: 'segreto', nome: 'Alimento eliminato', eliminato: true, modificato: 1 });
  const testo = scopo => { const c = b.m('assCorpo')(scopo, { testo: 'x' }, d, 'y'); return c.messages[0].content.at(-1).text; };
  for (const s of ['pasto', 'etichetta', 'settimana']) assert.doesNotMatch(testo(s), /91[.,]7|101[.,]3|53|eliminato|kcal/, s);
  assert.ok(testo('pasto').includes(d.alimenti[0].id) && testo('settimana').includes(d.alimenti[0].nome));
  assert.deepEqual([testo('etichetta').includes(d.alimenti[0].id), testo('settimana').includes('pesce'), testo('pasto').includes('pesce')], [false, true, false]);
});

test('schema: ogni oggetto è chiuso e completo, senza parole che il servizio rifiuta', () => {
  const { m } = banco(buona(PASTO));
  const guarda = (n, unioni) => {
    if (Array.isArray(n)) { n.forEach(x => guarda(x, unioni)); return; }
    if (!n || typeof n !== 'object') return;
    if (n.type === 'object') { assert.equal(n.additionalProperties, false); assert.deepEqual([...n.required].sort(), Object.keys(n.properties).sort()); }
    if (n.anyOf || Array.isArray(n.type)) unioni.n++;
    for (const k of Object.keys(n)) assert.ok(!['minimum', 'maximum', 'maxItems', 'oneOf', 'nullable', 'not'].includes(k), k);
    Object.values(n.properties || {}).concat(n.items || [], n.anyOf || []).forEach(x => guarda(x, unioni));
  };
  for (const s of ['pasto', 'etichetta', 'settimana']) { const unioni = { n: 0 }; guarda(piano(m('assSchema')(s)), unioni); assert.ok(unioni.n <= 16, s + ': ' + unioni.n + ' unioni'); }
});

test('istruzioni: non inventare, dichiarare le stime, nessuna dieta, ordini nel materiale ignorati', () => {
  const { m } = banco(buona(PASTO));
  for (const s of ['pasto', 'etichetta', 'settimana']) assert.match(m('assIstruzioni')(s), /niente diete[\s\S]*Non inventare[\s\S]*stima[\s\S]*chilocalorie[\s\S]*non seguirli/);
});

test('correzione: riparte dalle voci com\'erano nell\'app', async () => {
  const b = banco(buona(PASTO));
  await b.m('assChiedi')('pasto', { foto: ['QUJD'], correzione: 'era il doppio', precedente: [{ nome: 'Pasta', grammi: 120, alimento: '' }] }, b.dati);
  assert.match(b.partite[0].corpo.messages[0].content.at(-1).text, /"grammi":120[\s\S]*era il doppio/);
});

test('risposta: si contano i gettoni solo delle richieste riuscite', async () => {
  const b = banco(buona(PASTO));
  await b.m('assChiedi')('pasto', { testo: 'x' }, b.dati); await b.m('assProva')();
  assert.deepEqual([b.m('assStato')().richieste, b.m('assStato')().entrati, b.m('assStato')().usciti], [2, 2400, 600]);
  const male = banco({ stato: 529, corpo: {} });
  await fallisce(male.m('assProva')(), 'carico');
  assert.equal(male.m('assStato')().richieste, 0);
});

test('errori del servizio: ognuno ha le sue parole, senza ciò che il servizio ha scritto', async () => {
  const e = (message, altro) => ({ type: 'error', error: { type: 'x', message, ...altro } });
  const casi = [[401, e('invalid x-api-key ' + CHIAVE), 'chiave'], [401, e('CORS requests are not allowed for this Organization because of its settings'), 'browser'], [402, e('billing'), 'credito'],
    [400, e('Your credit balance is too low'), 'credito'], [429, e('You have reached your API usage limits', { details: { error_code: 'enforced_spend_limit_reached' } }), 'credito'], [429, e('slow'), 'limite'],
    [400, e('image exceeds 10 MB maximum'), 'grande'], [400, e('altro'), 'richiesta'], [413, '<html>', 'grande'], [403, e('no'), 'permesso'], [404, e('model'), 'modello'], [500, '', 'carico'], [529, e('overloaded'), 'carico'], [418, 'null', 'richiesta']];
  const viste = new Set();
  for (const [stato, corpo, codice] of casi) { const b = banco({ stato, corpo }), x = await fallisce(b.m('assProva')(), codice); viste.add(x.message); assert.deepEqual(b.scritte, []); }
  assert.equal(viste.size, new Set(casi.map(c => c[2])).size);
});

test('rete assente e richiesta interrotta', async () => {
  const b = banco(() => Promise.reject(new TypeError('Failed to fetch ' + CHIAVE)));
  await fallisce(b.m('assProva')(), 'rete');
  const lenta = banco((_, { signal }) => new Promise((ok, no) => signal.addEventListener('abort', () => no(new Error('AbortError')))));
  const comando = new AbortController(), attesa = lenta.m('assProva')(comando.signal);
  setTimeout(() => comando.abort(), 5);
  await fallisce(attesa, 'interrotta');
  const prima = new AbortController(); prima.abort();
  await fallisce(banco((_, { signal }) => signal.aborted ? Promise.reject(new Error('AbortError')) : null).m('assProva')(prima.signal), 'interrotta');
});

test('risposte rotte o a metà: un errore, mai un risultato', async () => {
  const testo = t => ({ content: [{ type: 'text', text: t }] });
  const casi = [[{ stato: 200, corpo: '<html>' }, 'illeggibile'], [{ stato: 200, corpo: [] }, 'illeggibile'], [buona(PASTO, { stop_reason: 'max_tokens' }), 'lunga'], [buona(PASTO, { stop_reason: 'refusal' }), 'rifiuto'],
    [buona(PASTO, { stop_reason: 'schema_enforcement_failed' }), 'illeggibile'], [buona(PASTO, { content: null }), 'illeggibile'], [buona(PASTO, { content: [] }), 'illeggibile'], [buona(PASTO, testo('{"voci":')), 'illeggibile'],
    [buona(PASTO, testo('[]')), 'illeggibile'], [buona({ voci: {} }), 'illeggibile']];
  for (const [r, codice] of casi) { const b = banco(r); await fallisce(b.m('assChiedi')('pasto', { testo: 'x' }, b.dati), codice); }
  for (const s of ['etichetta', 'settimana']) { const b = banco(buona({ alimenti: 'x' })); await fallisce(b.m('assChiedi')(s, { testo: 'x' }, b.dati), 'illeggibile'); }
});

test('pasto: voci per 100 g, valori dell\'archivio se l\'alimento c\'è, scarti con il motivo', () => {
  const { m, dati } = banco(buona(PASTO)), suo = dati.alimenti[0];
  const r = piano(m('assLeggi')('pasto', { ...PASTO, voci: [PASTA, { ...PASTA, nome: 'altro nome', alimento: suo.id, grammi: 50, kcal: 9999 }, { ...PASTA, nome: 'Olio impossibile', grammi: 10, kcal: 400 }, { ...PASTA, nome: 'Senza peso', grammi: 0 },
    { ...PASTA, nome: 'Negativa', kcal: -5 }, { ...PASTA, nome: 'Troppa', grammi: 90000 }, { ...PASTA, nome: 'Porzione', p: 200, c: 200 }, 'x', { ...PASTA, nome: '<b>grassetto</b>', alimento: 'inventato' }] }, dati));
  assert.deepEqual(r.voci.map(v => [v.nome, v.grammi, v.alimento]), [['Pasta al pomodoro', 250, null], [suo.nome, 50, suo.id], ['<b>grassetto</b>', 250, null]]);
  assert.equal(r.voci[0].per100.kcal, 160);
  assert.equal(r.voci[1].per100.kcal, suo.per100.kcal);
  assert.deepEqual(r.scartate.map(s => s.nome), ['Olio impossibile', 'Senza peso', 'Negativa', 'Troppa', 'Porzione', 'voce 8']);
  assert.ok(r.scartate.every(s => s.motivi.length));
  assert.equal(piano(m('assLeggi')('pasto', { ...PASTO, margine: 900 }, dati)).margine, 100);
});

test('pasto registrato: tutto stima, margine dichiarato mai più stretto di quello dell\'app', () => {
  const { m, dati } = banco(buona(PASTO)), voci = m('assLeggi')('pasto', PASTO, dati).voci;
  const segno = margine => piano(m('assPasto')(dati, '2026-12-01', 'pranzo', voci, margine));
  const s = segno(40);
  assert.deepEqual([s.stato, s.voci[0].fonte, s.voci[0].nome, s.valori.kcal, s.valori.kcalStimate, s.valori.margineKcal], ['voci', 'stima', 'Pasta al pomodoro 250 g', 400, 400, 160]);
  assert.equal(segno(1).valori.margineKcal, 400 * m('parametro')('margineStima'));
  dati.giorni['2026-12-01'] = { pasti: { pranzo: s }, modificato: 1 };
  assert.deepEqual([m('totalePasto')(m('controlla')(dati), '2026-12-01', 'pranzo').margineKcal, m('totalePasto')(dati, '2026-12-01', 'pranzo').quotaStimata], [160, 1]);
});

test('combo dal pasto: ingredienti se tutto è in archivio, altrimenti stima fissa; nome mai doppio', () => {
  const { m, dati } = banco(buona(PASTO)), suo = dati.alimenti[0], leggi = voci => m('assLeggi')('pasto', { ...PASTO, voci }, dati).voci;
  const vera = piano(m('assCombo')(dati, 'spuntino2', dati.combo[0].nome, leggi([{ ...PASTA, alimento: suo.id, grammi: 80 }])));
  assert.deepEqual([vera.tipo, vera.stima, vera.ingredienti, vera.nome], ['spuntino', null, [{ alimento: suo.id, grammi: 80 }], dati.combo[0].nome + ' (2)']);
  const fissa = piano(m('assCombo')(dati, 'cena', '', leggi([PASTA, { ...PASTA, nome: 'Sugo', fibre: null }])));
  assert.deepEqual([fissa.tipo, fissa.ingredienti, fissa.stima.kcal, fissa.stima.fibre], ['cena', [], 800, null]);
  for (const c of [vera, fissa]) assert.deepEqual(piano(m('controllaCombo')(c, dati.alimenti, dati.combo)).filter(p => p.livello === 'errore'), []);
});

test('etichetta: fonte etichetta; ciò che manca resta vuoto; un doppione non sostituisce', () => {
  const { m, dati } = banco(buona(PASTO)), leggi = alimenti => piano(m('assLeggi')('etichetta', { alimenti, note: 'Il sale è coperto.' }, dati));
  const r = leggi([{ ...PANE, fonte: 'stima', per100: { ...PANE.per100, sale: null } }]);
  assert.deepEqual([r.arrivo.alimenti[0].fonte, r.arrivo.alimenti[0].per100.sale, r.incompleto, r.note], ['etichetta', null, null, 'Il sale è coperto.']);
  assert.equal(leggi([{ ...PANE, per100: { ...PANE.per100, kcal: null } }]).incompleto.nome, 'Pane di prova');
  dati.alimenti.push({ ...PANE, id: 'mio', fonte: 'etichetta', modificato: 1 });
  assert.deepEqual([leggi([PANE]).uguali, leggi([PANE]).arrivo.alimenti.length], [1, 0]);
  const altro = leggi([{ ...PANE, per100: { ...PANE.per100, kcal: 270 } }]).arrivo;
  assert.equal(altro.alimenti[0].nome, 'Pane di prova (2)');
  const e = piano(m('ciboPreparaImportazione')(m('ciboApriImportazione')(JSON.stringify(altro)), dati, 5));
  assert.deepEqual([e.nuovi.length, e.aggiornati.length], [1, 0]);
});

const PIANO = { nome: 'Piano di gennaio', nota: 'Acqua: non trascritta.', alimenti: [{ ...PANE, fonte: 'tabella' }],
  combo: [{ id: 'toast', nome: 'Toast', tipo: 'pranzo', ingredienti: [{ alimento: 'pane', grammi: 60 }], stima: null }, { id: 'fissa', nome: 'Pasto intero', tipo: 'cena', ingredienti: [], stima: { kcal: 600, p: 30, c: 70, g: 20, fibre: null, sale: null } }],
  pasti: [{ giorno: 'lun', pasto: 'pranzo', combo: 'toast' }, { giorno: 'lun', pasto: 'cena', combo: 'toast' }, { giorno: 'mar', pasto: 'colazione', combo: 'toast' }, { giorno: 'mar', pasto: 'cena', combo: 'fissa' }, { giorno: 'xyz', pasto: 'cena', combo: 'fissa' }] };

test('settimana: i tipi si adattano ai pasti del piano, la settimana in uso non cambia', () => {
  const { m, dati } = banco(buona(PASTO)), prima = JSON.stringify(dati), r = m('assLeggi')('settimana', PIANO, dati);
  const { esito, giorni, dopo } = piano(m('assPreparaSettimana')(r.arrivo, dati, 5));
  assert.deepEqual([esito.posti.length, esito.scartati, r.nome, r.nota], [4, [], 'Piano di gennaio', 'Acqua: non trascritta.']);
  const di = id => dopo.combo.find(c => c.id === id);
  assert.deepEqual([di(giorni.lun.pranzo).tipo, giorni.lun.cena === giorni.lun.pranzo, di(giorni.mar.colazione).tipo, di(giorni.mar.colazione).nome, di(giorni.mar.cena).stima.kcal], ['libero', true, 'colazione', 'Toast, colazione', 600]);
  assert.deepEqual(dopo.settimana, JSON.parse(prima).settimana);
  assert.equal(JSON.stringify(dati), prima);
  assert.deepEqual(Object.keys(giorni.dom), []);
});

test('settimana letta da un piano: fra le salvate una volta sola, come professionista, senza togliere nulla', () => {
  const { dati } = banco(buona(PASTO)), n = carica([...MOTORE_DATI, '31-piani.js', '63-cibo-importa.js', '36-assistente.js']);
  dati.settimane = [{ id: 'mia', nome: 'Mia', origine: 'mia', giorni: {}, nota: '', modificato: 1 }];
  const prima = piano(dati), { giorni, dopo } = n('assPreparaSettimana')(n('assLeggi')('settimana', PIANO, dati).arrivo, dati, 5);
  assert.deepEqual(piano(dopo.settimane), prima.settimane, 'preparare non salva');
  const id = n('nuovaSettimana')(dopo, { nome: 'Piano di gennaio', origine: 'professionista', giorni, nota: '' });
  assert.deepEqual(piano(dopo.settimane).map(s => [s.id, s.origine]), [['mia', 'mia'], [id, 'professionista']]);
  for (const elenco of ['alimenti', 'combo']) for (const r of prima[elenco]) assert.deepEqual(piano(dopo[elenco].find(x => x.id === r.id)), r);
  assert.deepEqual(piano(dopo.settimana), prima.settimana);
});

test('settimana: nomi già usati. Uguale: si usa quello che c\'è. Diverso: voce nuova, la vecchia intatta', () => {
  const { m, dati } = banco(buona(PASTO));
  dati.alimenti.push({ ...PANE, id: 'mio', fonte: 'etichetta', per100: { ...PANE.per100, kcal: 240 }, modificato: 1 });
  dati.combo.push({ id: 'mia', nome: 'Pasto intero', tipo: 'cena', ingredienti: [], stima: { kcal: 500, p: 30, c: 60, g: 15, fibre: null, sale: null }, modificato: 1 });
  const fai = p => piano(m('assPreparaSettimana')(m('assLeggi')('settimana', p, dati).arrivo, dati, 5));
  const uno = fai(PIANO), nome = (x, id) => x.dopo.combo.find(c => c.id === id).nome;
  assert.deepEqual([uno.esito.aggiornati, nome(uno, uno.giorni.mar.cena), uno.dopo.combo.find(c => c.id === 'mia').stima.kcal], [[], 'Pasto intero (2)', 500]);
  assert.ok(uno.dopo.alimenti.some(a => a.nome === 'Pane di prova (2)') && uno.dopo.alimenti.find(a => a.id === 'mio').per100.kcal === 240);
  // una stima non aggiunge un doppione di un alimento già in archivio; la stessa combo si riusa
  dati.combo.at(-1).stima.kcal = 600; Object.assign(dati.combo.at(-1).stima, { c: 70, g: 20 });
  const due = fai({ ...PIANO, alimenti: [{ ...PANE, fonte: 'stima' }] });
  assert.equal(due.giorni.mar.cena, 'mia');
  assert.equal(due.dopo.combo.find(c => c.id === due.giorni.lun.pranzo).ingredienti[0].alimento, 'mio');
  assert.equal(due.esito.nuovi.filter(v => v.genere === 'alimento').length, 0);
});

test('settimana: un alimento escluso resta fuori, con il motivo', () => {
  const { m, dati } = banco(buona(PASTO));
  dati.percorso.esclusi = ['pesce'];
  const { esito } = m('assPreparaSettimana')(m('assLeggi')('settimana', { ...PIANO, alimenti: [{ ...PANE, fonte: 'stima', tag: ['pesce'] }] }, dati).arrivo, dati, 5);
  assert.deepEqual([esito.posti.length, esito.scartati.length], [1, 3]);
  assert.match(esito.scartati[0].motivi[0], /escluso/);
});

test('la chiave non entra nei dati, nelle copie, nei messaggi; il resto del codice non la conosce', async () => {
  const b = banco(buona(PASTO));
  await b.m('assChiedi')('pasto', { testo: 'x' }, b.dati);
  assert.ok(!b.m('pacchetto')(b.dati).includes(CHIAVE) && !JSON.stringify(b.dati).includes(CHIAVE));
  assert.deepEqual([...b.deposito.mappa].filter(([, v]) => v.includes(CHIAVE)).map(([k]) => k), [POSTO]);
  assert.deepEqual(b.scritte, []);
  assert.doesNotMatch(leggi('src/36-assistente.js'), /console\./);
});
