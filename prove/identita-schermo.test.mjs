// Prove a schermo dell'IDENTITÀ: nome e marchio, forma, caratteri incorporati, ambienti solo nella loro scheda, passaggio dal nome di prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import { INDIRIZZO, NOME, giri, apri, vai, finche, composta, ruolo, rgb, senzaAvvio, nuovoContesto, finestraAperta, finestraChiusa } from './banco.mjs';

const AMBIENTI = { madia: ['cibo', 'Young Serif'], maggese: ['cibo', 'Overlock'], ripresa: ['palestra', 'Graduate'], smalto: ['percorso', 'Sansita'] };
// ciò che un ambiente può cambiare, e ciò che non deve cambiare mai
const aspetto = p => p.evaluate(() => {
  const s = (sel, k) => { const e = document.querySelector(sel); return e && getComputedStyle(e).getPropertyValue(k).trim(); }, var3 = sel => ['--accento', '--su-accento', '--accento-testo'].map(v => s(sel, v)).join();
  return { vista: document.getElementById('vista').dataset.ambiente || null, titolo: s('#titolo', 'font-family').split(',')[0].replaceAll('"', ''), sezioni: (s('#vista .risposta, #vista h2, #vista .sezione-titolo', 'font-family') || '').split(',')[0].replaceAll('"', ''),
    accento: var3('#vista'), fregio: document.querySelectorAll('#fregio:not([hidden]) path').length,
    fisso: [var3('#barra-bassa'), var3('body'), ...['--fondo', '--testo', '--contorno', '--fig-arto', '--fig-busto', '--ok', '--no'].map(v => s('#vista', v)), s('body', 'font-family'), s('#vista', 'font-family'), s('#barra-bassa [aria-current] .ic', 'background-color'), s('.testata', 'border-bottom-color')].join('|') };
});

giri('identità', async ({ t, p, largo, tema, immagine }) => {
  await apri(p);
  await t.test('nome, marchio e forma', async () => {
    assert.deepEqual(await p.evaluate(() => [document.title, document.getElementById('titolo').textContent, document.getElementById('marchio').checkVisibility()]), ['bis', 'bis', true]);
    await vai(p, 'cibo');
    assert.equal(await p.evaluate(() => document.getElementById('marchio').checkVisibility()), false, 'il marchio sta con il nome');
    assert.deepEqual(await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.btn')); return [s.borderRadius, s.borderTopWidth, s.boxShadow, getComputedStyle(document.querySelector('.ic')).strokeWidth]; }), ['0px', '2px', 'none', '2px']);
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.cibo-valore')).fontVariantNumeric.includes('tabular-nums')), true);
  });

  await t.test('ambienti: solo nella loro scheda, e solo accento, titoli e fregio', async () => {
    const base = {};
    for (const s of ['', 'cibo', 'palestra', 'percorso', 'impostazioni']) { await vai(p, s); base[s] = await aspetto(p); assert.deepEqual([base[s].vista, base[s].titolo, base[s].fregio], [null, 'Epilogue', 0]); }
    await vai(p, 'impostazioni');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.ambienti-scelte .segmenti')].map(g => [...g.children].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join())), ['AaNessuno*,AaMadia,AaMaggese', 'AaNessuno*,AaRipresa', 'AaNessuno*,AaSmalto']);
    for (const [ambiente, [scheda, carattere]] of Object.entries(AMBIENTI)) {
      await vai(p, 'impostazioni'); await p.click(`#ambiente-${scheda}-${ambiente}`);
      assert.equal(await p.evaluate(([n, s]) => JSON.parse(localStorage.getItem(n + '-dati')).imp.ambienti[s], [NOME, scheda]), ambiente, 'salvato');
      await composta(p, 'impostazioni con ' + ambiente);
      for (const s of ['', 'impostazioni']) { await vai(p, s); assert.deepEqual(await aspetto(p), base[s], (s || 'oggi') + ' resta di base'); }
      await vai(p, scheda);
      const ora = await aspetto(p);
      assert.deepEqual([ora.vista, ora.titolo, ora.sezioni, ora.fisso], [ambiente, carattere, carattere, base[scheda].fisso]);
      assert.notEqual(ora.accento, base[scheda].accento); assert.equal(ora.fregio, 3);
      await p.evaluate(() => document.fonts.ready);
      assert.equal(await p.evaluate(c => [...document.fonts].some(f => f.family.includes(c) && f.status === 'loaded'), carattere), true, 'carattere incorporato');
      await composta(p, scheda + ' con ' + ambiente); await immagine('ambiente-' + ambiente);
    }
    await vai(p, 'cibo'); await p.evaluate(() => { ciboFoglioAlimento(ciboBozzaAlimento()); }); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => { const s = getComputedStyle(document.querySelector('dialog h2')), b = getComputedStyle(document.querySelector('dialog .principale')); return [s.fontFamily.split(',')[0].replaceAll('"', ''), b.backgroundColor]; }), ['Epilogue', rgb(ruolo('accento')[tema])], 'i fogli restano di base');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    await vai(p, 'palestra/squat-manubrio');
    assert.deepEqual(await p.evaluate(() => [document.getElementById('titolo').dataset.ambiente, document.getElementById('fregio').hidden, getComputedStyle(document.querySelector('.fig-arto')).fill]), ['ripresa', true, rgb(ruolo('fig-arto')[tema])], 'sotto-pagina: accento e titoli sì, fregio no, figura di base');
    await composta(p, 'scheda con ripresa');
    await p.evaluate(() => imposta('ambienti', { cibo: null, palestra: null, percorso: null })); await vai(p, 'cibo');
    assert.deepEqual(await aspetto(p), base.cibo, 'nessuno: tutto come prima');
  });
});

test('primo avvio dopo il cambio di nome: dati, segreti, schede e foto si ritrovano; le voci e il magazzino di prima spariscono', async () => {
  const contesto = await nuovoContesto({ viewport: { width: 360, height: 800 } }), p = await contesto.newPage(), errori = [], esterne = [];
  p.on('pageerror', e => errori.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !m.location().url.endsWith('favicon.ico')) errori.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(INDIRIZZO) && !/^(data|blob):/.test(r.url())) esterne.push(r.url()); });
  await p.goto(INDIRIZZO + 'icone/icona.svg');   // stessa origine, l'app non è ancora partita
  await p.evaluate(async () => {
    const pasto = { stato: 'voci', voci: [{ nome: 'Pane', kcal: 250 }] };
    localStorage.setItem('tappa-dati', JSON.stringify({ schema: 1, imp: { tema: 'scuro', avvio: 'no', aiuti: true }, giorni: { '2026-12-20': { pasti: { cena: pasto }, peso: 80, modificato: 5 } } }));
    for (const [k, v] of Object.entries({ tema: 'scuro', avvio: 'no', 'ultima-copia': '7', assistente: '{"chiave":"segreto-uno"}', dropbox: '{"rinnovo":"segreto-due"}', 'da-parte': 'grezzi' })) localStorage.setItem('tappa-' + k, v);
    const db = await new Promise((ok, no) => { const r = indexedDB.open('tappa-magazzino', 1); r.onupgradeneeded = () => { for (const d of ['schede', 'immagini', 'stato']) r.result.createObjectStore(d); }; r.onsuccess = () => ok(r.result); r.onerror = no; });
    await new Promise(ok => { const t = db.transaction(['schede', 'immagini', 'stato'], 'readwrite'); t.objectStore('schede').put({ dettagli: [], teoria: [], foto: [] }, 'plank'); t.objectStore('immagini').put('data:image/webp;base64,AAAA', 'f1'); t.objectStore('stato').put({ nome: 'Il mio' }, 'pacchetto'); t.oncomplete = ok; });
    db.close();
  });
  await p.goto(INDIRIZZO); await senzaAvvio(p);
  assert.equal(await p.evaluate(() => document.documentElement.dataset.tema), 'scuro', 'il tema è giusto dal primo disegno');
  assert.deepEqual(await p.evaluate(() => [D.giorni['2026-12-20'].peso, assStato().chiave, sincVoce().rinnovo, ultimaCopia(), datiDaParte().map(c => c.grezzo)]), [80, 'segreto-uno', 'segreto-due', 7, ['grezzi']]);
  assert.deepEqual(await p.evaluate(async () => [await magazzinoStato(), await magazzinoImmagine('f1')]), [{ nome: 'Il mio', schede: 1, foto: 1 }, 'data:image/webp;base64,AAAA']);
  assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tappa'))), []);
  await finche(p, async () => !(await indexedDB.databases()).some(d => d.name.startsWith('tappa')));
  assert.equal(await p.evaluate(() => { salva(); return /segreto/.test(localStorage.getItem('bis-dati') + pacchetto(D)); }), false, 'i segreti restano fuori da dati e copie');
  await p.reload(); await senzaAvvio(p);
  assert.deepEqual(await p.evaluate(async () => [D.giorni['2026-12-20'].peso, (await magazzinoStato()).foto]), [80, 1], 'e restano alla seconda apertura');
  assert.deepEqual([errori, esterne], [[], []], 'nessun errore, nessuna richiesta fuori');
  await contesto.close();
});
