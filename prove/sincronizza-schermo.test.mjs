// Prove a schermo della SINCRONIZZAZIONE: la sezione nei suoi stati, il giro completo del consenso, anteprima, Annulla, pacchetto, scollegamento.
// Dropbox è finto (dropbox-finto.mjs): la pagina riceve le risposte al posto della rete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { giri, NOME, INDIRIZZO, finche, apri, vai, scarico, importa, senzaAvvio, finestraAperta, finestraChiusa, avvisoIntero, svuotaAvvisi, composta } from './banco.mjs';
import { CHIAVE, dropboxFinto } from './dropbox-finto.mjs';

process.env.DROPBOX = CHIAVE;   // la build del banco, rifatta a ogni giro, prende da qui la chiave dell'app
test.after(() => { delete process.env.DROPBOX; });

const VOCE = NOME + '-dropbox';
const alimento = (id, nome, modificato) => ({ id, nome, per100: { kcal: 50 }, modificato });
const copia = alimenti => JSON.stringify({ app: NOME, dati: { alimenti } });

giri('sincronizzazione', async ({ t, p, contesto, largo, tema, immagine }) => {
  const x = dropboxFinto();
  let consenso = 'si';
  x.ritorno = INDIRIZZO;
  await contesto.exposeBinding('__dropbox', async (_, indirizzo, { headers, body, modulo }) => {
    const r = await x.fetch(indirizzo, { headers, body: modulo ? new URLSearchParams(modulo) : body }).catch(() => null);
    return r && { stato: r.status, testo: await r.text(), intestazioni: Object.fromEntries(r.headers) };
  });
  await contesto.addInitScript(() => {
    window.fetch = async (indirizzo, { headers = {}, body } = {}) => {
      const modulo = body instanceof URLSearchParams ? String(body) : null;
      const r = await window.__dropbox(String(indirizzo), { headers, modulo, body: modulo ? null : body instanceof Blob ? await body.text() : body });
      if (!r) throw new TypeError('Failed to fetch');
      return new Response(r.testo, { status: r.stato, headers: r.intestazioni });
    };
  });
  // al posto della pagina del consenso: si torna subito all'app con il codice, oppure con il rifiuto
  await contesto.exposeBinding('__consenso', (_, indirizzo) => {
    const u = new URL(indirizzo), q = u.searchParams;
    x.sfida = q.get('code_challenge');
    assert.deepEqual([u.origin + u.pathname, q.get('client_id'), q.get('redirect_uri')], ['https://www.dropbox.com/oauth2/authorize', CHIAVE, INDIRIZZO]);
    return INDIRIZZO + '?' + new URLSearchParams({ ...(consenso === 'si' ? { code: 'codice' } : { error: 'access_denied' }), state: q.get('state') });
  });
  const collega = async () => {
    await p.evaluate(() => { sincVai = async indirizzo => { location.assign(await window.__consenso(indirizzo)); }; });
    await p.click('#sinc-collega');
  };
  const riassunto = atteso => finche(p, t => { const s = document.querySelector('#sincronizza .sezione-riassunto'); return s && s.textContent.startsWith(t); }, atteso);
  const frase = () => p.evaluate(() => document.querySelector('#sincronizza .etichetta').textContent);
  const nomi = () => p.evaluate(() => vivi(D.alimenti).filter(a => a.id.startsWith('prova-')).map(a => a.nome).sort());
  const tornato = () => finche(p, () => location.hash === '#impostazioni' && !location.search && document.getElementById('sincronizza') && !document.documentElement.dataset.avvio);

  await apri(p);
  await vai(p, 'impostazioni');

  await t.test('senza chiave, e senza un indirizzo protetto, la sezione lo dice a parole e non offre pulsanti', async () => {
    const stato = () => p.evaluate(() => { sincRidisegna(); return [document.querySelector('#sincronizza .etichetta').textContent, document.querySelectorAll('#sincronizza .btn').length]; });
    await p.evaluate(() => { sincChiave = ''; });
    assert.deepEqual(await stato(), ['Non ancora attiva in questa versione', 0]);
    await composta(p, 'sezione senza chiave');
    await p.evaluate(c => { sincChiave = c; Object.defineProperty(crypto, 'subtle', { value: undefined, configurable: true }); }, CHIAVE);
    assert.deepEqual(await stato(), ['Serve l\'app aperta dal suo indirizzo https', 0]);
    await composta(p, 'sezione da un file locale');
    await p.evaluate(() => { delete crypto.subtle; });
    assert.deepEqual(await stato(), ['Dropbox non è collegato', 1]);
    await composta(p, 'sezione da collegare');
    await immagine('dropbox-da-collegare');
  });

  await t.test('consenso negato: si torna alle Impostazioni con il motivo, e il codice non resta nell\'indirizzo', async () => {
    consenso = 'no';
    await collega();
    await tornato();
    await finche(p, () => document.querySelector('#sincronizza .etichetta').textContent.startsWith('Consenso non dato'));
    assert.equal(await p.evaluate(k => localStorage.getItem(k), VOCE), null);
    await composta(p, 'consenso negato');
  });

  await t.test('primo collegamento con dati già su Dropbox: anteprima, copia esportata, unione, Annulla', async () => {
    x.metti('/dati.json', copia([alimento('prova-uno', 'Uno', 10)]));
    consenso = 'si';
    await collega();
    await finestraAperta(p);
    assert.ok((await p.textContent('dialog')).includes('Qui entrano: 1 alimento nuovo.'));
    assert.deepEqual(await nomi(), []);
    await composta(p, 'anteprima della prima unione');
    await immagine('dropbox-anteprima');
    await p.click('.foglio-chiudi');   // non adesso: resta da confermare
    await finestraChiusa(p);
    await riassunto('Da confermare');
    assert.equal(x.caricati.length, 0);
    await p.click('#sinc-ora');
    await finestraAperta(p);
    const s = await scarico(p, () => p.click('#sinc-unisci'));
    assert.ok(s.nome.startsWith(NOME + '-prima-di-sincronizzare-') && !s.testo.includes('prova-uno'));
    await avvisoIntero(p, 'Novità da Dropbox');
    await riassunto('oggi alle');
    assert.deepEqual(await nomi(), ['Uno']);
    assert.ok((await x.dati()).alimenti.length > 1, 'su Dropbox ci sono anche i dati di qui');
    await composta(p, 'sezione collegata');
    await immagine('dropbox-collegato');
    await p.click('.avviso.con-azione button');
    await riassunto('In pausa');
    assert.deepEqual(await nomi(), []);
    await composta(p, 'in pausa');
    await svuotaAvvisi(p);
    await p.click('#sinc-ora');
    await finestraAperta(p);
    await scarico(p, () => p.click('#sinc-unisci'));
    await riassunto('oggi alle');
    await svuotaAvvisi(p);
  });

  await t.test('dopo un salvataggio parte un giro solo; le novità arrivano quando l\'app torna in primo piano, mai sotto un foglio aperto', async () => {
    x.chiamate.length = 0;
    x.caricati.length = 0;
    await p.evaluate(() => { for (const n of ['a', 'b', 'c']) { D.alimenti.push(controllaRecord('alimenti', { id: 'prova-' + n, nome: n, per100: { kcal: 1 }, modificato: 20 })); salva(); } });
    assert.equal(await p.evaluate(() => !!sincOrologio && !sincInCorso), true);
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // come cambiare app: ciò che è in programma parte subito
    await finche(p, () => !sincInCorso && !sincOrologio);
    assert.deepEqual([x.caricati.length, (await x.dati()).alimenti.filter(a => a.id.startsWith('prova-')).length], [1, 4]);
    const altri = JSON.parse(await x.testo('/dati.json'));
    altri.dati.alimenti.push(alimento('prova-altro', 'Altro', 30));
    x.metti('/dati.json', JSON.stringify(altri));
    await p.evaluate(() => { window.__f = finestra('Prova'); document.dispatchEvent(new Event('visibilitychange')); });
    await finestraAperta(p);
    assert.equal((await nomi()).includes('Altro'), false);
    await p.evaluate(() => window.__f.close());
    await finestraChiusa(p);
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await avvisoIntero(p, 'Novità da Dropbox');
    assert.ok((await nomi()).includes('Altro'));
    await svuotaAvvisi(p);
    // la "i" dice che cosa è arrivato
    await p.click('#sincronizza .i');
    assert.match(await p.textContent('.riquadro-valore'), /Ultima sincronizzazione: oggi alle \d\d:\d\d\. Novità arrivate: 1 alimento nuovo\./);
    await composta(p, 'riquadro della sincronizzazione');
    await p.keyboard.press('Escape');
  });

  await t.test('senza rete: nessun avviso, lo stato si legge nella sezione; quando torna si riparte', async () => {
    x.senzaRete = true;
    await p.click('#sinc-ora');
    await riassunto('Attesa di rete');
    assert.deepEqual([await frase(), await p.evaluate(() => document.querySelectorAll('.avviso, #striscia > *').length)], ['In attesa di rete', 0]);
    await composta(p, 'senza rete');
    x.senzaRete = false;
    await p.evaluate(() => dispatchEvent(new Event('online')));
    await riassunto('oggi alle');
  });

  await t.test('versione più nuova e spazio finito: frasi intere, senza uscire dai bordi', async () => {
    const buono = await x.testo('/dati.json');
    x.metti('/dati.json', JSON.stringify({ app: NOME, dati: { schema: 99 } }));
    await p.click('#sinc-ora');
    await riassunto('Da vedere');
    assert.match(await frase(), /versione più nuova: aggiorna l'app/);
    await composta(p, 'versione più nuova');
    await immagine('dropbox-versione-nuova');
    x.metti('/dati.json', buono);
    x.guasto = { via: /metadata/, stato: 409, perche: 'path/insufficient_space' };
    await p.click('#sinc-ora');
    await finche(p, () => document.querySelector('#sincronizza .etichetta').textContent.startsWith('Spazio finito'));
    await composta(p, 'spazio finito');
    x.guasto = null;
    await p.click('#sinc-ora');
    await riassunto('oggi alle');
    await svuotaAvvisi(p);
  });

  await t.test('pacchetto da Dropbox: assente, rotto, buono con la stessa anteprima dell\'importazione', async () => {
    await p.click('#sinc-pacchetto');
    await avvisoIntero(p, 'Nessun pacchetto su Dropbox');
    await svuotaAvvisi(p);
    x.metti('/pacchetto.json', 'rotto');
    await p.click('#sinc-pacchetto');
    await avvisoIntero(p, 'Questo file non si legge');
    await svuotaAvvisi(p);
    x.metti('/pacchetto.json', JSON.stringify({ tipo: 'bis-pacchetto', versione: 1, nome: 'Pacchetto di prova', dati: { alimenti: [alimento('prova-pacco', 'Dal pacchetto', 40)] } }));
    await p.click('#sinc-pacchetto');
    await finestraAperta(p);
    await svuotaAvvisi(p);
    assert.ok((await p.textContent('dialog')).includes('Nei tuoi dati entrano: 1 alimento nuovo.'));
    await scarico(p, () => p.click('#conferma-pacchetto'));
    await finestraChiusa(p);
    assert.ok((await nomi()).includes('Dal pacchetto'));
    await svuotaAvvisi(p);
  });

  await t.test('Sostituisci con Dropbox collegato: il foglio lo dice, la sincronizzazione va in pausa, Annulla la fa ripartire', async () => {
    const prima = await nomi(), poco = copia([alimento('prova-solo', 'Solo', 60)]);
    const sostituisci = async () => {
      await vai(p, 'impostazioni');   // apre le sezioni
      await importa(p, poco);
      await finestraAperta(p);
      assert.match(await p.textContent('#importa-dropbox'), /la sincronizzazione va in pausa/);
      await composta(p, 'importa con Dropbox collegato');
      await scarico(p, () => p.click('#sostituisci'));
      await finestraChiusa(p);
      await riassunto('In pausa');
      assert.deepEqual([await nomi(), await p.evaluate(() => !!sincOrologio)], [['Solo'], false]);
    };
    await sostituisci();
    await p.evaluate(() => sincronizza());
    assert.deepEqual(await nomi(), ['Solo'], 'nessun giro da solo');
    await composta(p, 'in pausa dopo Sostituisci');
    await p.click('.avviso.con-azione button');
    await finche(p, () => sincVoce().approvato && !sincVoce().sospeso);
    assert.deepEqual(await nomi(), prima);
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await riassunto('oggi alle');
    await svuotaAvvisi(p);
  });

  await t.test('all\'apertura si allinea da solo; collegamento revocato: lo dice e offre di ricollegare', async () => {
    const altri = JSON.parse(await x.testo('/dati.json'));
    altri.dati.alimenti.push(alimento('prova-apertura', 'Apertura', 50));
    x.metti('/dati.json', JSON.stringify(altri));
    await p.reload({ waitUntil: 'domcontentloaded' });
    await finche(p, () => D.alimenti.some(a => a.id === 'prova-apertura'));
    await svuotaAvvisi(p);
    await vai(p, 'impostazioni');
    await finche(p, () => !sincInCorso);
    const dopo = await nomi();
    x.rinnovi.clear(); x.validi.clear();
    await p.click('#sinc-ora');
    await riassunto('Da ricollegare');
    assert.deepEqual([await p.evaluate(k => localStorage.getItem(k), VOCE), await nomi()], ['{"scaduto":true}', dopo]);
    await composta(p, 'da ricollegare');
  });

  await t.test('ricollegare senza novità non chiede nulla; scollegare toglie i gettoni e lascia i dati', async () => {
    await collega();
    await tornato();
    await riassunto('oggi alle');
    assert.equal(await p.evaluate(() => document.querySelectorAll('dialog').length), 0);
    await svuotaAvvisi(p);
    const prima = await nomi(), file = await x.testo('/dati.json');
    await p.click('#sinc-scollega');
    await finestraAperta(p);
    assert.match(await p.textContent('dialog'), /I dati restano su questo dispositivo e su Dropbox/);
    await composta(p, 'conferma per scollegare');
    await p.click('#sinc-scollega-si');
    await avvisoIntero(p, 'Dropbox scollegato');
    await riassunto('Non collegata');
    assert.deepEqual([await p.evaluate(k => localStorage.getItem(k), VOCE), x.revocati, await nomi(), await x.testo('/dati.json') === file], [null, 1, prima, true]);
    if (largo === 390) await immagine('dropbox-' + tema);
  });

  await t.test('in una cartella di un indirizzo condiviso: avviso prima di chiave e collegamento, "Ho capito" lo toglie', async () => {
    await p.goto(INDIRIZZO + 'cartella/', { waitUntil: 'domcontentloaded' });
    await finche(p, () => document.querySelector('#vista > *')); await p.mouse.click(5, 5); await senzaAvvio(p);
    await vai(p, 'impostazioni');
    const ci = () => p.evaluate(() => ['ass-indirizzo', 'sinc-indirizzo', 'ass-salva-chiave', 'sinc-collega'].map(id => !!document.getElementById(id)));
    assert.deepEqual(await ci(), [true, true, false, false]);
    assert.match(await p.textContent('#sincronizza'), /non ha un indirizzo tutto suo/);
    await composta(p, 'avviso sull\'indirizzo'); await p.evaluate(() => document.getElementById('assistente').scrollIntoView()); await immagine('indirizzo-condiviso');
    await p.click('#ass-indirizzo');
    assert.deepEqual(await ci(), [false, false, true, true]);
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p); await vai(p, 'impostazioni');
    assert.deepEqual(await ci(), [false, false, true, true], 'si ricorda');
    await p.evaluate(() => { localStorage.removeItem(CHIAVE_INDIRIZZO); });
    await apri(p); await vai(p, 'impostazioni');
    assert.deepEqual(await ci(), [false, false, true, true], 'alla radice dell\'indirizzo nessun avviso');
  });
});
