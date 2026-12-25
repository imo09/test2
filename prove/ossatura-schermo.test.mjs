// Prove a schermo dell'OSSATURA: barra bassa, quattro percorsi e sotto-pagine, dati di esempio, pacchetto personale, magazzino assente.
// Le prove della dotazione comune stanno in schermo.test.mjs; ogni schermata ha poi le sue.
import assert from 'node:assert/strict';
import { giri, NOME, INDIRIZZO, finche, senzaAvvio, apri, vai, scarico, importa, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, guasta, ripara, composta } from './banco.mjs';

const VOCI = [['', 'Oggi', NOME], ['cibo', 'Cibo', 'Cibo'], ['palestra', 'Palestra', 'Palestra'], ['percorso', 'Percorso', 'Percorso']];   // percorso, voce in barra, titolo
const FOTO = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
const pacco = (altro = {}) => JSON.stringify({ tipo: 'bis-pacchetto', versione: 1, nome: 'Pacchetto di prova',
  dati: { profilo: { peso: 70 }, alimenti: [{ id: 'prova-mela', nome: 'Mela di prova', per100: { kcal: 50 } }], combo: [{ id: 'prova-combo', nome: 'Combo di prova', ingredienti: [{ alimento: 'prova-mela', grammi: 100 }] }] },
  schede: { plank: { dettagli: [{ passo: 'appoggio', perche: 'Prova.', riferimenti: '' }], teoria: [], foto: [{ id: 'f1', passo: null, etichetta: 'neutra', didascalia: 'Finta', riferimenti: '' }] } },
  immagini: { f1: FOTO, f2: FOTO }, ...altro });

giri('ossatura', async ({ t, p, contesto, ascolta, largo, tema, immagine }) => {
  const dati = () => p.evaluate(() => JSON.stringify(D));
  const riassunto = (atteso, q = p) => finche(q, t => document.querySelector('#pacchetto .sezione-riassunto').textContent === t, atteso);
  await apri(p);

  await t.test('barra bassa: quattro voci in vista, quella aperta riconoscibile anche senza colore, ogni voce porta alla sua schermata', async () => {
    for (const [percorso, voce, titolo] of VOCI) {
      await p.click('#barra-bassa a:has-text("' + voce + '")');
      await finche(p, ([h, t]) => location.hash === h && document.getElementById('titolo').textContent === t, [percorso && '#' + percorso, titolo]);
      const s = await p.evaluate(() => {
        const b = document.getElementById('barra-bassa'), r = b.getBoundingClientRect(), voci = [...b.querySelectorAll('a')];
        const stile = a => [getComputedStyle(a).fontWeight, getComputedStyle(a.querySelector('svg')).borderTopColor !== 'rgba(0, 0, 0, 0)'];
        return { nomi: voci.map(a => a.textContent), icone: voci.every(a => a.querySelector('svg path')), inFondo: r.bottom === innerHeight && r.left >= 0 && r.right <= innerWidth, bassa: r.height <= 64,
          unaRiga: new Set(voci.map(a => Math.round(a.getBoundingClientRect().top))).size, larghe: new Set(voci.map(a => Math.round(a.getBoundingClientRect().width))).size, intere: voci.every(a => a.scrollWidth <= a.clientWidth),
          attive: voci.filter(a => a.getAttribute('aria-current') === 'page').map(a => a.textContent), segni: voci.map(a => stile(a).join() === '600,true' ? a.textContent : '').join(''),
          indietro: document.getElementById('indietro').hidden, ingranaggio: document.getElementById('ingranaggio').hidden, pezzi: document.querySelectorAll('#vista > *').length };
      });
      assert.deepEqual({ ...s, pezzi: s.pezzi > 0 }, { nomi: VOCI.map(v => v[1]), icone: true, inFondo: true, bassa: true, unaRiga: 1, larghe: 1, intere: true, attive: [voce], segni: voce, indietro: true, ingranaggio: false, pezzi: true });
      await composta(p, 'schermata ' + voce);
      if (largo === 390) await immagine('barra-' + voce);
    }
    await p.goBack();
    await finche(p, () => location.hash === '#palestra' && document.querySelector('[aria-current]').textContent === 'Palestra');
  });

  await t.test('la barra bassa non copre il fondo della pagina né gli avvisi; in Impostazioni e Guida non c\'è', async () => {
    await vai(p, 'cibo');
    const spazi = await p.evaluate(() => {
      const lungo = document.createElement('p'); lungo.id = 'ultimo'; lungo.style.height = '2000px'; lungo.textContent = 'x'; document.getElementById('vista').append(lungo);
      scrollTo(0, 99999);
      const barra = document.getElementById('barra-bassa').getBoundingClientRect().top, fine = lungo.getBoundingClientRect().bottom;
      avviso('una notizia'); avviso('un\'altra');
      const avvisi = document.getElementById('avvisi').getBoundingClientRect().bottom;
      scrollTo(0, 99999);
      const conAvvisi = lungo.getBoundingClientRect().bottom <= document.getElementById('avvisi').getBoundingClientRect().top;
      return [fine <= barra, avvisi <= barra, conAvvisi];
    });
    assert.deepEqual(spazi, [true, true, true]);
    await svuotaAvvisi(p);
    for (const senza of ['impostazioni', 'guida']) { await vai(p, senza); assert.equal(await p.evaluate(() => document.getElementById('barra-bassa').hidden), true, senza); }
  });

  await t.test('sotto-pagine: la chiave arriva alla schermata, Indietro porta alla schermata madre, anche aprendola direttamente', async () => {
    await vai(p, 'palestra');
    await vai(p, 'palestra/plank');
    assert.deepEqual(await p.evaluate(() => [percorso(), document.getElementById('indietro').hidden, document.querySelector('[aria-current]').textContent]), [['palestra', 'plank'], false, 'Palestra']);
    await composta(p, 'sotto-pagina');
    await p.click('#indietro');
    await finche(p, () => location.hash === '#palestra' && document.getElementById('indietro').hidden);
    // la chiave arriva davvero alla funzione della schermata, in tutte e quattro
    assert.deepEqual(await p.evaluate(() => ['vistaCibo', 'vistaPalestra', 'vistaPercorso'].map(nome => {
      const vera = window[nome]; let avuta; window[nome] = chiave => { avuta = chiave; return []; };
      VISTE[nome.slice(5).toLowerCase()].vista('x1'); window[nome] = vera; return avuta;
    })), ['x1', 'x1', 'x1']);
    const q = ascolta(await contesto.newPage());
    await q.goto(INDIRIZZO + '#palestra/plank', { waitUntil: 'domcontentloaded' });
    await q.mouse.click(5, 5); await senzaAvvio(q);
    await q.click('#indietro');
    await finche(q, () => location.hash === '#palestra' && document.getElementById('titolo').textContent === 'Palestra');
    // toccare la voce già aperta riporta dalla sotto-pagina alla schermata
    await vai(q, 'palestra/plank');
    await q.click('#vai-palestra');
    await finche(q, () => location.hash === '#palestra');
    await q.close();
  });

  await t.test('pacchetto personale: anteprima, conferma, copia prima, dati uniti e magazzino pieno, Annulla rimette tutto', async () => {
    await vai(p, 'impostazioni');
    await riassunto('Nessuno');
    const prima = await dati();
    await importa(p, pacco(), '#importa-pacchetto'); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [document.querySelector('dialog h2').textContent, ...[...document.querySelectorAll('dialog p')].map(e => e.textContent)]),
      ['Pacchetto di prova', 'Nel file: 1 alimento, 1 combo, 1 scheda, 2 foto.', 'Nei tuoi dati entrano: 1 alimento nuovo, 1 combo nuova, profilo. Il resto non cambia.', 'Prima si esporta una copia dei dati di adesso.']);
    await composta(p, 'anteprima del pacchetto');
    if (largo === 390) await immagine('pacchetto-anteprima');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    assert.deepEqual([await dati(), await p.evaluate(() => magazzinoStato())], [prima, null], 'senza conferma non cambia nulla');

    await importa(p, pacco(), '#importa-pacchetto'); await finestraAperta(p);
    const copia = await scarico(p, () => p.click('#conferma-pacchetto'));
    await finestraChiusa(p);
    assert.ok(copia.nome.startsWith(NOME + '-prima-di-importare-'));
    assert.equal(JSON.stringify(JSON.parse(copia.testo).dati), prima);
    await avvisoIntero(p, 'Dati uniti');
    await riassunto('1 scheda, 2 foto');
    assert.deepEqual(await p.evaluate(async () => [D.profilo.peso, D.combo.some(c => c.id === 'prova-combo'), await magazzinoStato(), (await magazzinoScheda('plank')).dettagli[0].perche, await magazzinoScheda('altro'), await magazzinoImmagine('f1'), await magazzinoImmagine('f9')]),
      [70, true, { nome: 'Pacchetto di prova', schede: 1, foto: 2 }, 'Prova.', null, FOTO, null]);
    await p.click('.avviso.con-azione button');   // Annulla
    await riassunto('Nessuno');
    assert.deepEqual([await dati(), await p.evaluate(() => magazzinoStato())], [prima, null]);
    await svuotaAvvisi(p);

    // importato di nuovo e tenuto: resta dopo una ricarica; un secondo pacchetto lo sostituisce, e Annulla rimette il primo
    await importa(p, pacco(), '#importa-pacchetto'); await finestraAperta(p);
    await scarico(p, () => p.click('#conferma-pacchetto')); await finestraChiusa(p);
    await riassunto('1 scheda, 2 foto');
    await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
    await vai(p, 'impostazioni');
    await riassunto('1 scheda, 2 foto');
    await vai(p, 'impostazioni');
    assert.ok(await p.evaluate(() => { const r = document.querySelector('#pacchetto .sezione-riassunto'); return r.scrollWidth <= r.clientWidth; }), 'riassunto intero');
    await composta(p, 'impostazioni con il pacchetto');
    if (largo === 390) { await p.evaluate(() => scrollTo(0, 9999)); await immagine('pacchetto-impostazioni'); }
    await importa(p, pacco({ nome: 'Secondo', dati: {}, immagini: {} }), '#importa-pacchetto'); await finestraAperta(p);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('dialog p')].map(e => e.textContent).slice(1, 3)), ['I tuoi dati non cambiano.', 'Schede e foto prendono il posto di quelle del pacchetto di prima.']);
    await scarico(p, () => p.click('#conferma-pacchetto')); await finestraChiusa(p);
    await riassunto('1 scheda, 0 foto');
    await p.click('.avviso.con-azione button');
    await riassunto('1 scheda, 2 foto');
    assert.equal(await p.evaluate(async () => (await magazzinoStato()).nome), 'Pacchetto di prova');
    await svuotaAvvisi(p);

    // togli il pacchetto: i dati restano, Annulla rimette schede e foto
    const conPacchetto = await dati();
    await p.click('#togli-pacchetto');
    await riassunto('Nessuno');
    await avvisoIntero(p, 'Pacchetto tolto');
    assert.deepEqual([await dati(), await p.locator('#togli-pacchetto').count()], [conPacchetto, 0]);
    await p.click('.avviso.con-azione button');
    await riassunto('1 scheda, 2 foto');
    assert.equal(await p.evaluate(() => magazzinoImmagine('f2')), FOTO);
    await svuotaAvvisi(p);
  });

  await t.test('pacchetti sbagliati: il motivo a schermo, intero, e nulla cambia', async () => {
    const prima = await dati();
    for (const [testo, motivo] of [['x', 'Questo file non si legge'], ['{}', 'Non è un pacchetto personale'], [pacco({ versione: 2 }), 'Pacchetto nuovo: aggiorna l\'app'], [JSON.stringify({ app: NOME }), 'È una copia: usa Importa in Dati'], [pacco({ schede: [] }), 'Pacchetto con schede non valide']]) {
      await importa(p, testo, '#importa-pacchetto');
      await avvisoIntero(p, motivo);
      assert.deepEqual([await p.locator('dialog').count(), await dati()], [0, prima]);
      await svuotaAvvisi(p);
    }
  });

  await t.test('dati di esempio: si tolgono tutti insieme, Annulla li rimette, poi la voce sparisce', async () => {
    await vai(p, 'impostazioni');
    const prima = await dati(), esempi = () => p.evaluate(() => vivi(D.alimenti).concat(vivi(D.combo)).filter(r => r.esempio).length);
    assert.ok(await esempi() > 0);
    await p.click('#togli-esempi');
    await avvisoIntero(p, 'Esempi tolti');
    assert.deepEqual([await esempi(), await p.locator('#togli-esempi').count(), await p.evaluate(() => vivi(D.combo).some(c => c.id === 'prova-combo'))], [0, 0, true]);
    await p.click('.avviso.con-azione button');
    assert.deepEqual([await dati(), await p.locator('#togli-esempi').count()], [prima, 1]);
    await svuotaAvvisi(p);
    await guasta(p);
    await p.click('#togli-esempi');
    await avvisoIntero(p, 'Esempi tolti, non salvati');
    await ripara(p);
    await p.click('.avviso.con-azione button');
    assert.equal(await dati(), prima);
    await svuotaAvvisi(p);
  });

  await t.test('magazzino assente: l\'app parte, lo dichiara, e del pacchetto unisce solo i dati', async () => {
    const q = ascolta(await contesto.newPage());
    await q.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('negato', 'SecurityError'); } }); });
    await apri(q);
    await vai(q, 'impostazioni');
    await riassunto('Non disponibile', q);
    await vai(q, 'impostazioni');
    await composta(q, 'impostazioni senza magazzino');
    await importa(q, pacco({ dati: { alimenti: [{ id: 'solo-dati', nome: 'Solo dati' }] } }), '#importa-pacchetto'); await finestraAperta(q);
    assert.ok((await q.textContent('dialog')).includes('Questo browser non concede lo spazio per schede e foto: restano fuori.'));
    await composta(q, 'anteprima senza magazzino');
    await scarico(q, () => q.click('#conferma-pacchetto')); await finestraChiusa(q);
    assert.deepEqual(await q.evaluate(async () => [D.alimenti.some(a => a.id === 'solo-dati'), await magazzinoStato(), await magazzinoScheda('plank')]), [true, null, null]);
    // niente da unire e nessun posto per le schede: resta solo "Chiudi"
    await svuotaAvvisi(q);
    await importa(q, pacco({ dati: {} }), '#importa-pacchetto'); await finestraAperta(q);
    assert.deepEqual(await q.evaluate(() => [...document.querySelectorAll('dialog button')].map(b => b.textContent)), ['Chiudi']);
    await q.click('dialog button'); await finestraChiusa(q);
    await q.close();
  });
});
