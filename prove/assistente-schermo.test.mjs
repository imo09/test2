// Prove a schermo dell'ASSISTENTE: chiave nelle Impostazioni, foto di un pasto, etichetta, piano di un professionista.
// Nessuna richiesta vera: nella pagina "fetch" è sostituito, e ogni richiesta verso l'esterno fa fallire la prova.
import assert from 'node:assert/strict';
import { giri, NOME, INDIRIZZO, finche, apri, vai, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, composta, senzaAvvio, pausa } from './banco.mjs';

const CHIAVE = 'chiave-di-prova', POSTO = NOME + '-assistente';
const voce = (nome, grammi, kcal, altro = {}) => ({ nome, alimento: '', grammi, kcal, p: 10, c: kcal / 4 - 20, g: 40 / 9, fibre: null, sale: null, ...altro });
const PASTO = { nome: 'Pasta e insalata', come: 'Ho stimato le quantità dal diametro del piatto.', margine: 35, voci: [voce('Pasta al pomodoro', 250, 400), voce('Insalata condita', 100, 120), voce('Voce impossibile', 10, 5000)] };
const PANE = { id: 'pane', nome: 'Pane di prova', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: null }, porzione: 50, unita: null, reparto: 'cereali-pane', tag: [] };
const GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const PIANO = { nome: 'Piano di gennaio', nota: 'Due litri di acqua al giorno: qui non hanno posto.', alimenti: [{ ...PANE, fonte: 'stima' }],
  combo: [{ id: 'toast', nome: 'Toast del piano', tipo: 'pranzo', ingredienti: [{ alimento: 'pane', grammi: 60 }], stima: null }, { id: 'rotta', nome: 'Combo rotta', tipo: 'cena', ingredienti: [{ alimento: 'non-esiste', grammi: 60 }], stima: null }],
  pasti: [...GIORNI.flatMap(giorno => ['pranzo', 'cena'].map(pasto => ({ giorno, pasto, combo: 'toast' }))), { giorno: 'lun', pasto: 'colazione', combo: 'rotta' }] };

giri('assistente', async ({ t, p, contesto, largo, tema, immagine }) => {
  p.setDefaultTimeout(6000);
  const fuori = [];
  contesto.on('request', r => { if (!r.url().startsWith(INDIRIZZO) && !/^(data|blob):/.test(r.url())) fuori.push(r.url()); });
  const dati = () => p.evaluate(() => JSON.stringify(D));
  const prepara = () => p.evaluate(() => {
    window.__partite = []; window.__risposte = [];
    window.fetch = (indirizzo, opzioni) => {
      __partite.push({ indirizzo, corpo: JSON.parse(opzioni.body) });
      const r = __risposte.shift();
      if (r === 'mai') return new Promise((_, no) => opzioni.signal.addEventListener('abort', () => no(new DOMException('x', 'AbortError'))));
      if (r === 'rete') return Promise.reject(new TypeError('rete'));
      return Promise.resolve(new Response(JSON.stringify(r.corpo), { status: r.stato }));
    };
  });
  const rispondi = (contenuto, stato = 200) => p.evaluate(([c, stato]) => __risposte.push(typeof c === 'string' ? c : { stato, corpo: stato === 200 ? { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(c) }], usage: { input_tokens: 1500, output_tokens: 200 } } : c }), [contenuto, stato]);
  const partite = () => p.evaluate(() => __partite.length);
  const errore = () => p.textContent('#ass-errore');
  const foto = await (async () => { await apri(p); return Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 3000; c.height = 1500; const x = c.getContext('2d'); x.fillStyle = 'tomato'; x.fillRect(500, 200, 1500, 1000); return c.toDataURL('image/png').split(',')[1]; }), 'base64'); })();
  const metti = (nome = 'piatto.png', mimeType = 'image/png', buffer = foto) => p.setInputFiles('[data-scelta="ass-scegli"]', { name: nome, mimeType, buffer });
  const apriScopo = async o => { await p.evaluate(o => assApri(o), o); await finestraAperta(p); };
  const chiudi = async () => { await p.click('.foglio-chiudi'); await finestraChiusa(p); await svuotaAvvisi(p); };
  await prepara();

  await t.test('senza chiave è spento: nessun foglio, nessuna richiesta, solo dove si accende', async () => {
    assert.equal(await p.evaluate(() => assAttivo()), false);
    await p.evaluate(() => assApri({ scopo: 'pasto', pasto: 'pranzo' }));
    await avvisoIntero(p, 'Assistente spento');
    assert.deepEqual([await p.locator('dialog').count(), await partite()], [0, 0]);
    await svuotaAvvisi(p);
  });

  await t.test('chiave: si incolla, si salva, si prova, si toglie; mai intera a schermo, nei dati o fra le bozze', async () => {
    await vai(p, 'impostazioni');
    assert.match(await p.textContent('#assistente summary'), /Spento/);
    await composta(p, 'assistente spento');
    await p.click('#ass-salva-chiave');
    assert.match(await p.textContent('#ass-chiave-errore'), /Incolla/);
    await p.fill('[data-campo="ass-chiave"]', 'due parole');
    await p.click('#ass-salva-chiave');
    assert.match(await p.textContent('#ass-chiave-errore'), /senza spazi/);
    await composta(p, 'chiave sbagliata');
    // una ricarica a metà non deve lasciare la chiave nella memoria di sessione
    await p.fill('[data-campo="ass-chiave"]', CHIAVE);
    await p.reload(); await senzaAvvio(p); await prepara();
    assert.ok(!(await p.evaluate(() => JSON.stringify({ ...sessionStorage }) + JSON.stringify({ ...localStorage }))).includes(CHIAVE));
    await p.evaluate(() => disegna()); await vai(p, 'impostazioni');
    assert.equal(await p.getAttribute('[data-campo="ass-chiave"]', 'type'), 'password');
    await p.fill('[data-campo="ass-chiave"]', ' ' + CHIAVE + ' ');
    await p.click('#ass-salva-chiave');
    await avvisoIntero(p, 'Chiave salvata'); await svuotaAvvisi(p);
    assert.match(await p.textContent('#assistente summary'), /Acceso/);
    await composta(p, 'assistente acceso');
    await p.evaluate(() => document.getElementById('assistente').scrollIntoView()); await immagine('ass-impostazioni');
    assert.ok(!(await p.content()).includes(CHIAVE) && !(await dati()).includes(CHIAVE) && !(await p.evaluate(() => pacchetto(D))).includes(CHIAVE));
    assert.deepEqual(await p.evaluate(c => Object.keys(localStorage).filter(k => localStorage[k].includes(c)), CHIAVE), [POSTO]);

    await rispondi({ error: { message: 'invalid x-api-key' } }, 401);
    await p.click('#ass-prova');
    await finche(p, () => /non è accettata/.test(document.getElementById('ass-chiave-errore').textContent));
    await composta(p, 'chiave non accettata');
    await rispondi('ok');
    await p.evaluate(() => { __risposte[0] = { stato: 200, corpo: { content: [], stop_reason: 'max_tokens', usage: { input_tokens: 8, output_tokens: 16 } } }; });
    await p.click('#ass-prova');
    await avvisoIntero(p, 'La chiave funziona'); await svuotaAvvisi(p);
    assert.match(await p.textContent('#ass-uso'), /1 richiesta: 8 gettoni letti, 16 scritti/);

    await p.selectOption('#ass-modello', 'claude-haiku-5-5');
    assert.equal(await p.evaluate(() => assStato().modello), 'claude-haiku-5-5');
    await p.selectOption('#ass-modello', '');
    await composta(p, 'modello scritto a mano');
    await p.fill('[data-campo="ass-modello"]', 'modello di prova'); await p.keyboard.press('Tab');
    assert.match(await p.textContent('#ass-modello-errore'), /Console/);
    await p.fill('[data-campo="ass-modello"]', 'modello-di-prova'); await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => assStato().modello), 'modello-di-prova');
    await p.evaluate(() => { disegna(); });
    assert.equal(await p.inputValue('[data-campo="ass-modello"]'), 'modello-di-prova');
    await p.selectOption('#ass-modello', 'claude-sonnet-5-6');
    await svuotaAvvisi(p);

    await p.click('#ass-togli');
    assert.equal(await p.evaluate(() => assAttivo()), false);
    await p.click('.avviso.con-azione button');
    assert.equal(await p.evaluate(() => assAttivo()), true);
    for (const i of ['assChiave', 'assModello', 'assUso', 'assInvio']) { await p.click(`#assistente [data-i="${i}"]`); await composta(p, 'i ' + i); await p.keyboard.press('Escape'); }
    await vai(p, 'guida/assChiave'); await composta(p, 'guida della chiave');
    await vai(p, '');
  });

  await t.test('pasto da una foto: stima, correzione a parole, grammi, registrazione, Annulla', async () => {
    const prima = await dati();
    await apriScopo({ scopo: 'pasto', pasto: 'pranzo' });
    await composta(p, 'pasto, materiale'); await immagine('ass-pasto-1');
    await p.click('#ass-invia');
    assert.match(await errore(), /Aggiungi una foto/);
    await metti('rotta.jpg', 'image/jpeg', Buffer.from('non è una foto'));
    await finche(p, () => /non si legge/.test(document.getElementById('ass-errore').textContent));
    await metti();
    await finche(p, () => document.querySelector('#ass-foto img'));
    await p.fill('#ass-parole', 'circa 100 g di pasta, poco olio');
    await composta(p, 'pasto, con una foto'); await immagine('ass-pasto-2');

    // interrompere e perdere la rete riportano al materiale, che è ancora lì
    await rispondi('mai'); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-interrompi'));
    await composta(p, 'attesa'); await immagine('ass-attesa');
    await p.click('#ass-interrompi');
    await finche(p, () => document.getElementById('ass-errore') && /interrotta/.test(document.getElementById('ass-errore').textContent));
    assert.deepEqual([await p.locator('#ass-foto img').count(), await p.inputValue('#ass-parole')], [1, 'circa 100 g di pasta, poco olio']);
    await rispondi('rete'); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-errore') && /rete/.test(document.getElementById('ass-errore').textContent));
    await composta(p, 'senza rete');

    await rispondi(PASTO); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-voci'));
    const corpo = await p.evaluate(() => __partite.at(-1).corpo);
    const misura = await p.evaluate(async b => { const i = await createImageBitmap(await (await new Response(Uint8Array.from(atob(b), c => c.charCodeAt(0)), { headers: { 'content-type': 'image/jpeg' } })).blob()); return [i.width, i.height]; }, corpo.messages[0].content[0].source.data);
    assert.deepEqual(misura, [1568, 784], 'la foto parte rimpicciolita');
    assert.match(corpo.messages[0].content[1].text, /poco olio/);
    assert.equal(await p.locator('#ass-voci li').count(), 2);
    assert.match(await p.textContent('#ass-scartate'), /Voce impossibile: .*(grammi|kcal per 100 g)/i);
    assert.match(await p.textContent('#ass-somma'), /520\s*kcal.*Il conto può sbagliare di circa 200 kcal/);
    await composta(p, 'pasto, anteprima'); await immagine('ass-pasto-3');
    assert.equal(await dati(), prima, 'finché non si registra non cambia nulla');

    // correzione a parole; se la richiesta non va, l'anteprima resta
    await p.fill('#ass-correzione', 'la porzione era più grande');
    await rispondi({ error: { message: 'slow' } }, 429); await p.click('#ass-rifai');
    await finche(p, () => document.getElementById('ass-voci') && /Troppe richieste/.test(document.getElementById('ass-errore').textContent));
    assert.equal(await p.inputValue('#ass-correzione'), 'la porzione era più grande');
    await rispondi({ ...PASTO, voci: [voce('Pasta al pomodoro', 400, 640), voce('Insalata condita', 100, 120), voce('<img src=x onerror=alert(1)>', 50, 100)] }); await p.click('#ass-rifai');
    await finche(p, () => document.querySelectorAll('#ass-voci li').length === 3);
    const testo = await p.evaluate(() => __partite.at(-1).corpo.messages[0].content.at(-1).text);
    assert.match(testo, /"grammi":250[\s\S]*porzione era più grande/);
    assert.equal(await p.locator('#ass-voci img').count(), 0, 'i testi restano testi');
    await p.click('#ass-voci li:nth-child(3) button');

    // chiuso per sbaglio, si riprende
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    assert.equal(await dati(), prima);
    await p.click('.avviso.con-azione button'); await finestraAperta(p);

    const grammi = p.locator('#ass-voci input').first();
    await grammi.fill('0'); await p.click('#ass-registra');
    assert.match(await errore(), /grammi/);
    await grammi.fill('200');
    assert.match(await p.textContent('#ass-somma'), /440\s*kcal/);
    await p.click('#ass-combo');
    await composta(p, 'pasto, con la combo');
    await p.locator('#ass-nome-combo').scrollIntoViewIfNeeded(); await immagine('ass-pasto-4');
    await p.click('#ass-registra'); await finestraChiusa(p);
    await avvisoIntero(p, 'Pasto e combo salvati');
    const s = await p.evaluate(() => [D.giorni[giorno()].pasti.pranzo, D.combo.at(-1), JSON.parse(localStorage[CHIAVE_DATI]).combo.length === D.combo.length]);
    assert.deepEqual([s[0].stato, s[0].voci.map(v => [v.nome, v.kcal, v.fonte]), s[0].valori.kcal, s[0].valori.kcalStimate, s[0].valori.margineKcal], ['voci', [['Pasta al pomodoro 200 g', 320, 'stima'], ['Insalata condita 100 g', 120, 'stima']], 440, 440, 154]);
    assert.deepEqual([s[1].nome, s[1].tipo, s[1].stima.kcal, s[2]], ['Pasta e insalata', 'pranzo', 440, true]);
    assert.match(await p.textContent('#oggi-riga-pranzo'), /Pasta al pomodoro 200 g/);
    await composta(p, 'oggi, dopo la registrazione');
    await p.click('.avviso.con-azione button');
    assert.equal(await dati(), prima);
    await svuotaAvvisi(p);
  });

  await t.test('pasto senza cibo riconoscibile: lo dice, e non registra', async () => {
    await apriScopo({ scopo: 'pasto', pasto: 'cena' });
    await p.fill('#ass-parole', 'boh');
    await rispondi({ nome: '', voci: [], come: 'Nella foto non c\'è cibo.', margine: 0 }); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-errore') && /non c'è cibo/.test(document.getElementById('ass-errore').textContent));
    await composta(p, 'nessuna voce');
    await chiudi();
  });

  await t.test('etichetta: anteprima dell\'importazione; con un valore illeggibile si apre il modulo con il campo vuoto', async () => {
    const prima = await dati();
    await apriScopo({ scopo: 'etichetta' });
    await composta(p, 'etichetta, materiale');
    await p.fill('#ass-parole', 'vasetto'); await p.click('#ass-invia');
    assert.match(await errore(), /tabella nutrizionale/, 'senza foto non parte');
    await metti(); await finche(p, () => document.querySelector('#ass-foto img'));
    await rispondi({ alimenti: [PANE], note: 'Il sale non si legge.' }); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('cibo-conferma'));
    const testo = await p.textContent('dialog');
    assert.match(testo, /Il sale non si legge\..*Pane di prova.*250 kcal per 100 g, etichetta.*manca il sale/i);
    await composta(p, 'etichetta, anteprima'); await immagine('ass-etichetta');
    assert.equal(await dati(), prima);
    await Promise.all([p.waitForEvent('download'), p.click('#cibo-conferma')]); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => { const a = D.alimenti.at(-1); return [a.nome, a.fonte, a.per100.sale]; }), ['Pane di prova', 'etichetta', null]);
    await svuotaAvvisi(p);

    await apriScopo({ scopo: 'etichetta' });
    await metti(); await finche(p, () => document.querySelector('#ass-foto img'));
    await rispondi({ alimenti: [{ ...PANE, nome: 'Biscotti di prova', per100: { ...PANE.per100, kcal: null } }], note: '' }); await p.click('#ass-invia');
    await finche(p, () => document.querySelector('dialog [data-campo="per100.kcal"]'));
    assert.deepEqual([await p.inputValue('dialog [data-campo="per100.kcal"]'), await p.inputValue('dialog [data-campo="per100.p"]'), await p.getAttribute('#cibo-fonte-etichetta', 'aria-pressed')], ['', '9', 'true']);
    assert.match(await p.textContent('dialog'), /Mancano le kcal/);
    await composta(p, 'etichetta, da completare'); await immagine('ass-etichetta-vuota');
    await p.fill('dialog [data-campo="per100.kcal"]', '255'); await p.click('#cibo-salva'); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => D.alimenti.at(-1).per100.kcal), 255);
    await svuotaAvvisi(p);

    // la stessa etichetta un'altra volta: non si aggiunge e non si sostituisce nulla
    await apriScopo({ scopo: 'etichetta' });
    await metti(); await finche(p, () => document.querySelector('#ass-foto img'));
    await rispondi({ alimenti: [PANE], note: '' }); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-errore') && /già in archivio/.test(document.getElementById('ass-errore').textContent));
    await chiudi();
  });

  await t.test('piano di un professionista: PDF e testo, anteprima, settimana nuova, poi la scelta di usarla', async () => {
    const prima = await dati();
    await apriScopo({ scopo: 'settimana' });
    await composta(p, 'piano, materiale'); await immagine('ass-piano-1');
    await metti('piano di gennaio con un nome piuttosto lungo.pdf', 'application/pdf', Buffer.from('PDF finto'));
    await finche(p, () => document.querySelector('#ass-foto li'));
    await composta(p, 'piano, con un PDF');
    await rispondi(PIANO); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-esito'));
    assert.equal(await p.evaluate(() => atob(__partite.at(-1).corpo.messages[0].content[0].source.data)), 'PDF finto');
    assert.match(await p.textContent('#ass-esito'), /14 pasti su 35/);
    assert.match(await p.textContent('#ass-bassi'), /^7 giorni sotto il minimo di [\d.]+ kcal, 7 con pasti vuoti: ne decide chi ha scritto il piano\.$/);
    assert.match(await p.textContent('dialog'), /Due litri di acqua.*Restano fuori2.*Combo rotta/);
    await composta(p, 'piano, anteprima'); await immagine('ass-piano-2');
    await p.evaluate(() => document.querySelectorAll('dialog details').forEach(d => { d.open = true; }));
    await composta(p, 'piano, tutto aperto');
    assert.equal(await dati(), prima);
    await p.fill('#ass-nome', ''); await p.click('#ass-salva-settimana');
    assert.match(await errore(), /nome/);
    await p.fill('#ass-nome', 'Piano mio'); await p.click('#ass-salva-settimana');
    await finche(p, () => document.getElementById('ass-usa'));
    await composta(p, 'piano salvato'); await immagine('ass-piano-3');
    const salvata = await p.evaluate(() => { const s = D.settimane.at(-1); return [s.nome, s.origine, s.nota, Object.keys(s.giorni.dom).length, JSON.stringify(D.settimana), D.combo.some(c => c.id === s.giorni.lun.cena && c.tipo === 'libero')]; });
    assert.equal(await p.evaluate(() => D.settimane.filter(s => s.nome === 'Piano mio' || s.origine === 'professionista').length), 1, 'una volta sola');
    assert.deepEqual(salvata, ['Piano mio', 'professionista', PIANO.nota, 2, JSON.stringify(JSON.parse(prima).settimana), true], 'salvata, non ancora in uso');
    // chiudere lascia la settimana salvata; Annulla toglie anche lei
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await avvisoIntero(p, 'Settimana salvata');
    await p.click('.avviso.con-azione button');
    assert.equal(await dati(), prima);
    await svuotaAvvisi(p);

    await apriScopo({ scopo: 'settimana' });
    await p.fill('#ass-parole', 'Pranzo e cena: 60 g di pane');
    await rispondi(PIANO); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-salva-settimana')); await p.click('#ass-salva-settimana');
    await finche(p, () => document.getElementById('ass-usa')); await p.click('#ass-usa'); await finestraChiusa(p);
    await avvisoIntero(p, 'Settimana in uso');
    assert.equal(await p.evaluate(() => { const s = D.settimane.find(s => s.nome === 'Piano di gennaio'); return D.settimanaInUso === s.id && D.settimana.lun.cena === s.giorni.lun.cena; }), true);
    await vai(p, 'cibo'); await composta(p, 'cibo con il piano in uso');
    await p.click('.avviso.con-azione button');
    assert.equal(await p.evaluate(() => JSON.stringify(D.settimana)), JSON.stringify(JSON.parse(prima).settimana));
    assert.equal(await p.evaluate(() => D.settimane.some(s => s.nome === 'Piano di gennaio')), true, 'Annulla toglie dall\'uso, la settimana resta');
    await svuotaAvvisi(p);
  });

  await t.test('gli agganci nelle schermate: solo con la chiave, e portano allo scopo giusto', async () => {
    const ci = async () => { const ids = ['cibo-ass-etichetta', 'cibo-ass-piano']; await vai(p, 'cibo'); const cibo = await p.evaluate(ids => ids.map(i => !!document.getElementById(i)), ids); await vai(p, ''); await p.click('#oggi-apri-cena'); await finestraAperta(p); const foto = await p.locator('#oggi-foto').count(); await p.click('.foglio-chiudi'); await finestraChiusa(p); return [...cibo, foto === 1]; };
    const chiave = await p.evaluate(() => { const c = assStato().chiave; assCambia({ chiave: '' }); disegna(); return c; });
    assert.deepEqual(await ci(), [false, false, false]);
    await p.evaluate(c => { assCambia({ chiave: c }); disegna(); }, chiave);
    assert.deepEqual(await ci(), [true, true, true]);
    await p.click('#oggi-apri-cena'); await finestraAperta(p); await composta(p, 'pasto con la foto'); await p.click('#oggi-foto');
    assert.deepEqual([await p.textContent('dialog h2'), await p.locator('dialog').count()], ['Cena, stima', 1]);
    await chiudi();
    await vai(p, 'cibo'); await composta(p, 'cibo con l\'assistente acceso');
    for (const [id, titolo] of [['cibo-ass-etichetta', 'Etichetta'], ['cibo-ass-piano', 'Leggi un piano']]) { await p.click('#' + id); await finestraAperta(p); assert.equal(await p.textContent('dialog h2'), titolo); await chiudi(); }
    await vai(p, '');
  });

  await t.test('chiudere durante l\'attesa ferma la richiesta; fuori non è uscito nulla', async () => {
    await apriScopo({ scopo: 'pasto', pasto: 'cena' });
    await p.fill('#ass-parole', 'zuppa'); await rispondi('mai'); await p.click('#ass-invia');
    await finche(p, () => document.getElementById('ass-interrompi'));
    await p.click('.foglio-chiudi'); await finestraChiusa(p); await pausa(50);
    await p.click('.avviso.con-azione button'); await finestraAperta(p);
    assert.match(await errore(), /interrotta/);
    assert.equal(await p.inputValue('#ass-parole'), 'zuppa');
    await chiudi();
    assert.deepEqual(fuori, []);
  });
});
