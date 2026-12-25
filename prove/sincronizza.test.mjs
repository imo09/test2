// Prove del motore della sincronizzazione (38-dropbox.js) con un Dropbox finto: nessuna richiesta esce davvero, chiavi e gettoni sono inventati.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTORE_DATI, carica, depositoFinto } from './carica.mjs';
import { CHIAVE, dropboxFinto } from './dropbox-finto.mjs';

const RITORNO = 'https://esempio.test/app/';
const piatto = v => JSON.parse(JSON.stringify(v));
// Un dispositivo: il motore vero, con il suo archivio e i suoi dati
function dispositivo(x, dati) {
  const deposito = depositoFinto();
  const q = carica([...MOTORE_DATI, '38-dropbox.js'], { localStorage: deposito, fetch: x.fetch, crypto: globalThis.crypto, TextEncoder, URLSearchParams, Blob, btoa });
  q(`sincChiave = '${CHIAVE}'`);
  const d = {
    q, deposito, D: q('controlla')(piatto(dati || q('datiNuovi')(false))), novita: [], libero: true,
    voce: () => piatto(q('sincVoce')()),
    async collega() {
      const u = new URL(await q('sincChiediConsenso')(RITORNO));
      x.sfida = u.searchParams.get('code_challenge');
      x.ritorno = RITORNO;
      await q('sincChiudiConsenso')({ code: 'codice', state: u.searchParams.get('state') });
      return u;
    },
    giro: () => q('sincGiro')({ leggi: () => d.D, applica: (uniti, novita) => { if (!d.libero) return false; d.D = uniti; d.novita.push(novita); return true; } }),
    mela(id, nome, modificato, altro) { d.D = { ...d.D, alimenti: [...d.D.alimenti.filter(a => a.id !== id), q('controllaRecord')('alimenti', { id, nome, per100: { kcal: 50 }, modificato, ...altro })] }; },
    nomi: () => piatto(d.D.alimenti.filter(a => !a.eliminato).map(a => a.nome)).sort()
  };
  return d;
}
const tipo = promessa => promessa.then(() => 'riuscito', e => { assert.equal(/accesso-|rinnovo-/.test(e.message + JSON.stringify(e)), false, 'nessun gettone negli errori'); return e.tipo; });
async function coppia() {   // due dispositivi già collegati e allineati
  const x = dropboxFinto(), a = dispositivo(x), b = dispositivo(x);
  a.mela('uno', 'Uno', 10);
  await a.collega(); await a.giro();
  await b.collega(); await b.giro(); b.q('sincApprova')(); await b.giro();
  return { x, a, b };
}

test('consenso: PKCE, accesso duraturo, nessun segreto; stato sbagliato, rifiuto e codice non valido hanno il loro motivo', async () => {
  const x = dropboxFinto(), a = dispositivo(x), u = await a.collega();
  assert.equal(u.origin + u.pathname, 'https://www.dropbox.com/oauth2/authorize');
  const { code_challenge, state, ...altri } = Object.fromEntries(u.searchParams);
  assert.deepEqual(altri, { client_id: CHIAVE, response_type: 'code', code_challenge_method: 'S256', token_access_type: 'offline', redirect_uri: RITORNO });
  assert.ok(code_challenge.length === 43 && state.length >= 20);
  assert.deepEqual([...a.deposito.mappa.keys()], ['{{NOME}}-dropbox'], 'una voce propria, fuori dai dati');
  assert.equal(await tipo(a.q('sincChiudiConsenso')({ code: 'codice', state: 'altro' })), 'ritorno');
  assert.ok(a.voce().rinnovo, 'un ritorno non atteso non scioglie il collegamento');
  const b = dispositivo(x), stato = async () => new URL(await b.q('sincChiediConsenso')(RITORNO)).searchParams.get('state');
  assert.equal(await tipo(b.q('sincChiudiConsenso')({ error: 'access_denied', state: await stato() })), 'chiesto');
  assert.equal(await tipo(b.q('sincChiudiConsenso')({ code: 'sbagliato', state: await stato() })), 'ritorno');
  x.senzaRete = true;
  assert.equal(await tipo(b.q('sincChiudiConsenso')({ code: 'codice', state: await stato() })), 'ritorno');
  assert.deepEqual(b.voce(), {});
  b.deposito.pieno = true;
  assert.equal(await tipo(b.q('sincChiediConsenso')(RITORNO)), 'archivio');
});

test('primo collegamento: cartella vuota si carica; dati già presenti si mostrano e aspettano un sì', async () => {
  const x = dropboxFinto(), a = dispositivo(x), b = dispositivo(x);
  a.mela('uno', 'Uno', 10);
  await a.collega();
  assert.equal((await a.giro()).esito, 'fatto');
  assert.deepEqual((await x.dati()).alimenti.map(v => v.nome), ['Uno']);
  assert.equal(a.q('apriPacchetto')(await x.testo('/dati.json')).alimenti.length, 1, 'il file è una copia che si può importare');
  b.mela('due', 'Due', 20);
  await b.collega();
  const prima = piatto(b.D), carichi = x.caricati.length;
  assert.deepEqual(piatto(await b.giro()), { esito: 'conferma', novita: '1 alimento nuovo' });
  assert.deepEqual([piatto(b.D), x.caricati.length], [prima, carichi], 'prima del sì non cambia nulla, né qui né là');
  b.q('sincApprova')();
  await b.giro();
  await a.giro();
  assert.deepEqual([b.nomi(), a.nomi(), a.novita], [['Due', 'Uno'], ['Due', 'Uno'], ['1 alimento nuovo']]);
});

test('due dispositivi a turno: vince la modifica più recente, le eliminazioni si propagano e non tornano', async () => {
  const { a, b, x } = await coppia();
  a.mela('uno', 'Uno cambiato', 30); await a.giro(); await b.giro();
  assert.deepEqual(b.nomi(), ['Uno cambiato']);
  b.mela('tre', 'Tre', 40); b.mela('uno', 'Uno cambiato', 50, { eliminato: true }); await b.giro(); await a.giro();
  assert.deepEqual([a.nomi(), a.novita.at(-1)], [['Tre'], '1 alimento nuovo, 1 alimento eliminato']);
  a.D = { ...a.D, giorni: { '2026-01-05': { pasti: {}, allenamento: null, peso: 80, vita: null, modificato: 60 } } };
  await a.giro(); await b.giro(); await a.giro();
  assert.equal(b.D.giorni['2026-01-05'].peso, 80);
  assert.deepEqual([b.nomi(), a.nomi(), (await x.dati()).alimenti.length], [['Tre'], ['Tre'], 2]);
});

test('due dispositivi insieme: la revisione se ne accorge, si riparte e non si perde nulla', async () => {
  const { a, b, x } = await coppia();
  a.mela('di-a', 'Di A', 30); b.mela('di-b', 'Di B', 31);
  x.primaDiCaricare = () => b.giro();   // B scrive fra la lettura e la scrittura di A
  await a.giro();
  assert.deepEqual([a.nomi(), (await x.dati()).alimenti.map(v => v.nome).sort()], [['Di A', 'Di B', 'Uno'], ['Di A', 'Di B', 'Uno']]);
  await b.giro();
  assert.deepEqual(b.nomi(), a.nomi());
  // se gli altri scrivono di continuo ci si ferma, senza aver perso nulla
  a.mela('ultima', 'Ultima', 40);
  x.guasto = { via: /upload/, stato: 409, perche: 'path/conflict/file' };
  assert.equal(await tipo(a.giro()), 'occupato');
  x.guasto = null;
  await a.giro();
  assert.ok((await x.dati()).alimenti.some(v => v.id === 'ultima'));
});

test('una modifica fatta durante il giro non si perde e parte al giro dopo', async () => {
  const { a, b, x } = await coppia();
  a.mela('prima', 'Prima', 30);
  x.primaDiCaricare = () => a.mela('durante', 'Durante', 31);
  await a.giro();
  assert.ok(a.nomi().includes('Durante'));
  await a.giro(); await b.giro();
  assert.ok(b.nomi().includes('Durante'));
});

test('niente di nuovo: una sola richiesta, nessun caricamento; a parità di momento i dispositivi non si rimandano la stessa cosa', async () => {
  const { a, b, x } = await coppia();
  await a.giro(); await b.giro();
  x.chiamate.length = 0;
  await a.giro();
  assert.deepEqual(x.chiamate, ['/2/files/get_metadata']);
  a.mela('uno', 'Uno di A', 10); b.mela('uno', 'Uno di B', 10);
  a.D.imp.tema = 'scuro'; b.D.imp.tema = 'chiaro';
  x.caricati.length = 0;
  for (let i = 0; i < 3; i++) { await a.giro(); await b.giro(); }
  assert.deepEqual([x.caricati.length, a.D.imp.tema, b.D.imp.tema], [0, 'scuro', 'chiaro']);
});

test('dopo aver sostituito i dati qui, su Dropbox non sparisce nulla', async () => {
  const { a, x } = await coppia();
  a.D = a.q('datiNuovi')(false);
  await a.giro();
  assert.deepEqual([a.nomi(), (await x.dati()).alimenti.length], [['Uno'], 1]);
});

test('nel file solo i dati: niente gettoni, chiavi, preferenze o seduta aperta', async () => {
  const { a, b, x } = await coppia();
  a.deposito.setItem('{{NOME}}-assistente', 'segreto-assistente');
  a.D = { ...a.D, sedutaInCorso: { id: 's', data: '2026-01-05', esercizi: [], serie: [] } };
  a.mela('due', 'Due', 20);
  await a.giro(); await b.giro();
  for (const testo of x.caricati) {
    assert.equal(/accesso-|rinnovo-|segreto-assistente|chiavediprova/.test(testo), false);
    assert.deepEqual(['imp', 'sedutaInCorso'].filter(k => k in JSON.parse(testo).dati), []);
  }
  assert.deepEqual([a.D.sedutaInCorso.id, !!b.D.sedutaInCorso], ['s', false]);
  assert.equal(/accesso-|rinnovo-/.test(JSON.stringify(a.D)), false);
});

test('file rotto su Dropbox: il suo contenuto resta da parte, com\'era, e la sincronizzazione riprende', async () => {
  const { a, b, x } = await coppia(), daParte = '/dati-illeggibili-' + a.q('giorno')() + '.json';
  for (const rotto of ['{ a metà', '{"app":"altra","dati":{}}']) {
    x.metti('/dati.json', rotto);
    assert.equal((await a.giro()).daParte, true);
    assert.deepEqual([await x.testo(x.file.has(daParte.replace('.json', ' (1).json')) ? daParte.replace('.json', ' (1).json') : daParte), a.nomi(), (await x.dati()).alimenti.length], [rotto, ['Uno'], 1]);
  }
  await b.giro();
  assert.deepEqual(b.nomi(), ['Uno']);
  // se non si riesce a metterlo da parte, resta dov'è
  x.metti('/dati.json', 'rotto ancora');
  x.guasto = { via: /upload/, stato: 409, perche: 'path/insufficient_space' };
  assert.equal(await tipo(a.giro()), 'spazio');
  assert.equal(await x.testo('/dati.json'), 'rotto ancora');
});

test('dati scritti da una versione più nuova: non si toccano', async () => {
  const { a, x } = await coppia(), testo = JSON.stringify({ app: '{{NOME}}', dati: { schema: 99, alimenti: [] } });
  x.metti('/dati.json', testo);
  a.mela('due', 'Due', 20);
  x.caricati.length = 0;
  assert.equal(await tipo(a.giro()), 'nuova');
  assert.deepEqual([await x.testo('/dati.json'), x.caricati.length], [testo, 0]);
});

test('gettone scaduto: si rinnova da solo; revocato: si toglie e lo si dice', async () => {
  const { a, x } = await coppia();
  x.validi.clear();   // Dropbox non accetta più quello di prima
  a.mela('due', 'Due', 20);
  assert.equal((await a.giro()).esito, 'fatto');
  a.q('sincMetti')({ ...a.voce(), scade: 0 });   // scaduto secondo l'orologio: si rinnova prima di chiedere
  x.chiamate.length = 0;
  await a.giro();
  assert.equal(x.chiamate[0], '/oauth2/token');
  x.rinnovi.clear(); x.validi.clear();
  assert.equal(await tipo(a.giro()), 'scaduto');
  assert.deepEqual([a.voce(), a.nomi()], [{ scaduto: true }, ['Due', 'Uno']]);
});

test('guasti di Dropbox: ognuno con il suo tipo, i dati restano', async () => {
  const { a, x } = await coppia(), prima = await x.testo('/dati.json');
  a.mela('due', 'Due', 20);
  for (const [via, stato, perche, atteso] of [[/upload/, 409, 'path/insufficient_space', 'spazio'], [/metadata/, 401, 'missing_scope', 'permessi'], [/metadata/, 429, 'too_many_requests', 'occupato'], [/download/, 500, 'x', 'server']]) {
    x.guasto = { via, stato, perche };
    assert.equal(await tipo(a.giro()), atteso);
    assert.ok(a.q('SINC_PAROLE')[atteso]);
  }
  x.guasto = null;
  x.senzaRete = true;
  assert.equal(await tipo(a.giro()), 'rete');
  assert.ok(a.voce().rinnovo, 'senza rete il collegamento resta');
  x.senzaRete = false;
  assert.deepEqual([await x.testo('/dati.json') === prima, a.nomi()], [true, ['Due', 'Uno']]);
  await a.giro();
  assert.equal((await x.dati()).alimenti.length, 2);
});

test('se le novità non si possono mettere adesso il giro si ripete, e il file non si dà per letto', async () => {
  const { a, b } = await coppia();
  a.mela('due', 'Due', 20); await a.giro();
  b.libero = false;
  assert.equal(await tipo(b.giro()), 'occupato');
  b.libero = true;
  await b.giro();
  assert.deepEqual(b.nomi(), ['Due', 'Uno']);
});

test('dopo Annulla si aspetta un sì, e nulla si perde su Dropbox', async () => {
  const { a, b, x } = await coppia(), prima = b.D;
  a.mela('due', 'Due', 20); await a.giro(); await b.giro();
  b.D = prima; b.q('sincSospendi')();
  assert.equal((await b.giro()).esito, 'conferma');
  assert.deepEqual([b.nomi(), (await x.dati()).alimenti.length], [['Uno'], 2]);
  b.q('sincApprova')(); await b.giro();
  assert.deepEqual([b.nomi(), b.voce().sospeso], [['Due', 'Uno'], false]);
});

test('scollegare: via i gettoni, anche senza rete; i dati restano da tutte e due le parti', async () => {
  const { a, b, x } = await coppia();
  x.senzaRete = true;
  assert.equal(await b.q('sincScollega')(), false);
  assert.deepEqual([b.deposito.mappa.size, b.nomi()], [0, ['Uno']]);
  x.senzaRete = false;
  assert.equal(await a.q('sincScollega')(), true);
  assert.deepEqual([x.revocati, a.deposito.mappa.size, a.nomi(), (await x.dati()).alimenti.length], [1, 0, ['Uno'], 1]);
  assert.equal(await tipo(a.giro()), 'scollegato');
});

test('scollegare a metà di un giro: non si unisce e non si riscrive il collegamento', async () => {
  const { a, b } = await coppia();
  a.mela('due', 'Due', 20); await a.giro();
  const vero = b.q('fetch');
  b.q('globalThis').fetch = async (indirizzo, o) => { const r = await vero(indirizzo, o); if (indirizzo.endsWith('download')) b.q('sincDimentica')(); return r; };
  assert.equal(await tipo(b.giro()), 'scollegato');
  assert.deepEqual([b.nomi(), b.deposito.mappa.size], [['Uno'], 0]);
});

test('pacchetto: il più recente fra i file con quel nome, oppure nessuno', async () => {
  const { a, x } = await coppia(), cerca = () => a.q('sincCercaPacchetto')();
  assert.equal(await cerca(), null);
  x.metti('/pacchetto-vecchio.json', 'vecchio'); x.metti('/Il mio pacchetto.json', 'nuovo'); x.metti('/pacchetto.txt', 'altro');
  assert.equal(await cerca(), 'nuovo');
});

test('settimane salvate, settimana in uso, sedute modificate e serie libere viaggiano; il giro dopo non ha più nulla da fare', () => {
  const m = carica([...MOTORE_DATI, '31-piani.js', '38-dropbox.js'], { localStorage: depositoFinto(), TextEncoder, URLSearchParams, Blob, btoa, crypto: globalThis.crypto }), piatto = x => JSON.parse(JSON.stringify(x));
  const uno = m('datiNuovi')(), due = m('datiNuovi')(), id = m('nuovaSettimana')(uno, { nome: 'Piano', origine: 'professionista', giorni: { lun: { pranzo: uno.combo[0].id } } });
  m('usaSettimana')(uno, id);
  uno.sedute = m('cambiaSeduta')(uno.sedute, 'seduta-a', ['plank', 'crunch'], '2026-12-25', 500);
  uno.allenamenti.push({ id: 'r1', data: '2026-12-25', seduta: 'libera', rapida: true, serie: [{ esercizio: 'plank', n: 1, carico: null, rip: 30, riserva: null }], cardioMinuti: 0, modificato: 500 });
  const c = m('sincConfronta')(due, uno);
  assert.deepEqual([c.uniti.settimanaInUso, c.uniti.settimane.filter(s => s.id === id).length, piatto(c.uniti.settimana.lun), piatto(m('eserciziSeduta')(c.uniti.sedute, 'seduta-a')), c.uniti.allenamenti.length], [id, 1, { pranzo: uno.combo[0].id }, ['plank', 'crunch'], 1]);
  assert.match(c.novita, /1 settimana salvata nuova/); assert.match(c.novita, /1 seduta aggiornata/);
  const file = c.daCaricare || uno, ancora = m('sincConfronta')(c.uniti, file);
  assert.deepEqual([ancora.cambia, ancora.daCaricare, ancora.novita], [false, null, '']);
});
