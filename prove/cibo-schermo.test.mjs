// Prove a schermo della schermata CIBO: risposta, settimana tipo, combo, alimenti, importazione da un assistente, dati di esempio.
import assert from 'node:assert/strict';
import { giri, NOME, finche, apri, vai, scarico, importa, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, guasta, ripara, composta } from './banco.mjs';

const PANE = { id: 'pane', nome: 'Pane di prova', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: 1.2 }, porzione: 50, unita: { nome: 'fetta', grammi: 25 }, reparto: 'cereali-pane', fonte: 'etichetta', tag: [] };
const file = (parti = {}) => JSON.stringify({ tipo: 'bis-importazione', versione: 1, alimenti: [PANE], combo: [{ id: 'toast', nome: 'Toast di prova', tipo: 'spuntino', ingredienti: [{ alimento: 'pane', grammi: 50 }], stima: null }], settimana: { lun: { spuntino1: 'toast' } }, ...parti });

giri('cibo', async ({ t, p, contesto, largo, tema, immagine }) => {
  const dati = () => p.evaluate(() => JSON.stringify(D));
  const annulla = async () => { await p.click('.avviso.con-azione button'); await svuotaAvvisi(p); };
  const problemi = campo => p.evaluate(c => [...document.querySelectorAll(`dialog [data-problemi="${c}"] p`)].map(e => e.textContent), campo);
  const scrivi = (campo, testo) => p.fill(`dialog [data-campo="${campo}"]`, testo);
  p.setDefaultTimeout(6000);
  await apri(p);
  await p.evaluate(() => { D.percorso.inizio = lunediDi(giorno()); salva(); });   // una settimana intera; quella iniziata a metà è in uso-schermo.test.mjs
  await vai(p, 'cibo');

  await t.test('la risposta in alto: media, obiettivo, stima; tutte le sezioni aperte sono composte', async () => {
    const r = await p.textContent('#cibo-risposta');
    assert.match(r, /dà in media [\d.]+ kcal al giorno, (in linea con l'obiettivo|(circa )?\d+ (sotto|sopra) l'obiettivo)\./);
    assert.match(r, /Obiettivo medio [\d.]+ kcal/); assert.doesNotMatch(r, /stimato|margine/, 'sta nella "i"');
    await composta(p, 'cibo, tutto aperto');
    await immagine('cibo-aperto');
    if (process.env.IMMAGINI) await p.screenshot({ path: `${process.env.IMMAGINI}/cibo-intera-${largo}-${tema}.png`, fullPage: true });
    await p.evaluate(() => document.querySelectorAll('#vista details').forEach(d => { d.open = d.id === 'cibo-settimana'; }));
    await composta(p, 'cibo, come si apre');
    await immagine('cibo-partenza');
    await p.click('#cibo-risposta .i'); await composta(p, 'cibo con una "i" aperta'); await p.keyboard.press('Escape');
    await vai(p, 'cibo');
  });

  await t.test('le combo hanno la stessa riga in Cibo e nel foglio di Oggi, i pasti gli stessi nomi', async () => {
    await p.click('#cibo-tipo-pranzo');
    const inCibo = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cibo-combo [data-combo]')].map(e => [e.dataset.combo, e.textContent])));
    await vai(p, ''); await p.click('#oggi-apri-pranzo'); await finestraAperta(p);
    const inOggi = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#oggi-combo [data-combo]')].map(e => [e.dataset.combo, e.textContent])));
    const comuni = Object.keys(inOggi).filter(id => inCibo[id]);
    assert.ok(comuni.length > 0);
    for (const id of comuni) assert.equal(inOggi[id], inCibo[id]);
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    assert.match(await p.textContent('#oggi-riga-spuntino2'), /^Spuntino pomeriggio/);
    await vai(p, 'cibo');
    assert.match(await p.textContent('.cibo-giorno-corpo'), /Spuntino mattina.*Spuntino pomeriggio/);
    await p.click('#cibo-tipo-colazione');
  });

  await t.test('dai 360 px in su ogni giorno e i tipi di combo stanno su una riga; più stretto, i giorni vanno tutti su due', async () => {
    const alti = await p.evaluate(quali => [...document.querySelectorAll(quali)].map(e => e.getBoundingClientRect().height).filter(h => h > 54), '#cibo-togli-esempi' + (largo >= 360 ? ', .cibo-giorno, #cibo-combo .cibo-tipi' : ''));
    assert.deepEqual(alti, []);
    // sotto i 360 px il nome sta sopra e i numeri sotto, in tutti e sette i giorni allo stesso modo
    assert.equal(await p.evaluate(() => new Set([...document.querySelectorAll('.cibo-giorno')].map(e => Math.round(e.getBoundingClientRect().height))).size), 1);
  });

  await t.test('settimana tipo: un giorno alla volta, il foglio propone le combo adatte, Annulla rimette il pasto', async () => {
    await p.evaluate(() => { ciboGiorno = ''; disegna(); });
    assert.equal(await p.locator('.cibo-giorno').count(), 7);
    await p.click('#cibo-giorno-lun');
    assert.equal(await p.locator('.cibo-giorno-corpo .cibo-riga').count(), 5);
    await composta(p, 'lunedì aperto');
    const prima = await dati();
    await p.click('#cibo-pasto-lun-pranzo'); await finestraAperta(p);
    const scelte = await p.evaluate(() => [[...document.querySelectorAll('dialog .cibo-riga')].length, comboProponibili(D, 'pranzo').length, document.querySelector('dialog [aria-pressed="true"]').textContent.includes('scelta adesso')]);
    assert.deepEqual([scelte[0], scelte[2]], [scelte[1], true]);
    await composta(p, 'scelta della combo'); await immagine('cibo-scelta');
    await p.click('dialog .cibo-riga >> nth=1'); await finestraChiusa(p);
    await avvisoIntero(p, 'Pasto cambiato');
    assert.notEqual(await p.evaluate(() => D.settimana.lun.pranzo), JSON.parse(prima).settimana.lun.pranzo);
    await annulla(); assert.equal(await dati(), prima);
    // un pasto lasciato vuoto si dice, nella riga del giorno e nel riassunto
    await p.click('#cibo-pasto-lun-pranzo'); await finestraAperta(p); await p.click('#cibo-svuota'); await finestraChiusa(p);
    assert.match(await p.textContent('#cibo-giorno-lun'), /4 su 5/);
    assert.match(await p.textContent('#cibo-settimana summary'), /1 pasto vuoto/);
    assert.match(await p.textContent('#cibo-risposta'), /Conta i 6 giorni completi/);
    await composta(p, 'un pasto vuoto');
    await annulla(); assert.equal(await dati(), prima);
    // gli esclusi non si propongono
    await p.evaluate(() => { D.alimenti.find(a => a.id === 'es-pollo').tag = ['pesce']; D.percorso.esclusi = ['pesce']; });
    await p.click('#cibo-pasto-lun-pranzo'); await finestraAperta(p);
    assert.equal(await p.locator('dialog .cibo-riga:has-text("Pollo, riso")').count(), 0);
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.evaluate(() => { D.alimenti.find(a => a.id === 'es-pollo').tag = []; D.percorso.esclusi = []; });
  });

  await t.test('un pasto già segnato "come da piano" non cambia con la settimana tipo', async () => {
    const [prima, dopo] = await p.evaluate(() => {
      const d = D, oggi = giorno(), g = giornoSettimana(oggi);
      D = { ...D, giorni: { [oggi]: { pasti: { pranzo: { stato: 'piano' } }, allenamento: false, peso: null, vita: null, modificato: 1 } } };
      const prima = totalePasto(D, oggi, 'pranzo').combo;
      ciboCambiaPasto(g, 'pranzo', comboProponibili(D, 'pranzo').find(c => c.id !== prima).id);
      const dopo = totalePasto(D, oggi, 'pranzo').combo;
      D = d; salva(); disegna();
      return [prima, dopo];
    });
    assert.equal(dopo, prima);
    await svuotaAvvisi(p);
  });

  await t.test('alimento: gli errori bloccano accanto al campo, gli avvisi no; poi si trova, si modifica, si elimina', async () => {
    await vai(p, 'cibo');
    await p.click('#cibo-nuovo-alimento'); await finestraAperta(p);
    assert.equal(await p.locator('dialog .errore').count(), 0, 'un modulo nuovo non nasce pieno di errori');
    await composta(p, 'alimento nuovo'); await immagine('cibo-alimento-nuovo');
    await p.click('#cibo-salva');
    assert.deepEqual([await problemi('nome'), await problemi('per100.kcal'), await problemi('per100.sale')], [['Manca il nome'], ['Mancano le kcal'], ['Attenzione: manca il sale']]);
    assert.equal(await p.evaluate(() => document.activeElement.dataset.campo), 'nome');
    await composta(p, 'alimento con errori'); await immagine('cibo-alimento-errori');
    for (const [campo, testo] of [['nome', 'Crema di prova'], ['per100.kcal', 'tanto'], ['per100.p', '9,5'], ['per100.c', '48'], ['per100.g', '70'], ['per100.fibre', '4'], ['per100.sale', '0.125']]) await scrivi(campo, testo);
    assert.deepEqual([await problemi('per100.kcal'), (await problemi('per100'))[0].startsWith('In 100 grammi ce ne sono 127,6')], [['Serve un numero, zero o più'], true]);
    await p.click('#cibo-salva');
    assert.equal(await p.locator('dialog[open]').count(), 1, 'con un errore non si salva');
    await scrivi('per100.g', '1,5'); await scrivi('per100.kcal', '1046');
    assert.match((await problemi('per100.kcal'))[0], /^Più di 950 kcal per 100 g non è possibile: sembrano chilojoule/);
    await p.click('#cibo-salva'); assert.equal(await p.locator('dialog[open]').count(), 1, 'oltre il massimo non si salva');
    await scrivi('per100.c', '30'); await scrivi('per100.kcal', '750');
    assert.match((await problemi('per100.kcal'))[0], /^Attenzione: sembrano chilojoule/);
    await p.click('#cibo-fonte-tabella');
    await p.selectOption('#cibo-campo-reparto', 'dispensa');
    await composta(p, 'alimento con un avviso');
    const prima = await dati();
    await p.click('#cibo-salva'); await finestraChiusa(p);
    await avvisoIntero(p, 'Alimento salvato');
    const nuovo = await p.evaluate(() => D.alimenti.find(a => a.nome === 'Crema di prova'));
    assert.deepEqual([nuovo.per100, nuovo.fonte, nuovo.reparto, nuovo.esempio], [{ kcal: 750, p: 9.5, c: 30, g: 1.5, fibre: 4, sale: 0.125 }, 'tabella', 'dispensa', undefined]);
    await annulla(); assert.equal(await dati(), prima);

    // ricerca senza accenti né maiuscole, filtro per reparto, "Altri N"
    assert.equal(await p.locator('#cibo-trovati .cibo-riga').count(), 6);
    await p.click('#cibo-tutti-alimenti-altri');
    assert.equal(await p.locator('#cibo-trovati .cibo-riga').count(), 14);
    await p.click('#cibo-tutti-alimenti-altri');
    await p.fill('#cibo-cerca', 'POLLÒ');
    assert.deepEqual(await p.locator('#cibo-trovati .cibo-riga').allTextContents().then(r => r.map(x => x.includes('Petto di pollo') && x.includes('stima, per 100 g'))), [true]);
    await p.selectOption('#cibo-reparto', 'legumi');
    assert.match(await p.textContent('#cibo-trovati'), /Nessun alimento/);
    await composta(p, 'ricerca a vuoto');
    await p.fill('#cibo-cerca', ''); await p.selectOption('#cibo-reparto', '');

    // la nota si legge nell'elenco e nella scheda, e resta salvando; ciò che serve di rado sta sotto "Altro"
    await p.evaluate(() => { D.alimenti.find(a => a.id === 'es-ceci').nota = 'Il sale è stimato'; disegna(); });
    assert.match(await p.textContent('#cibo-alimento-es-ceci'), /Il sale è stimato/);
    await p.click('#cibo-alimento-es-ceci'); await finestraAperta(p);
    assert.equal(await p.inputValue('dialog [data-campo="nota"]'), 'Il sale è stimato');
    assert.equal(await p.locator('dialog [data-campo="tag"]').isVisible(), false);
    await p.click('dialog .cibo-altro summary'); await scrivi('unita.nome', 'barattolo');
    await composta(p, 'alimento con nota e Altro aperto');
    await p.click('dialog .cibo-altro summary'); await p.click('#cibo-salva');
    assert.equal(await p.locator('dialog [data-campo="unita.grammi"]').isVisible(), true, 'un errore dentro "Altro" lo riapre');
    await p.fill('dialog [data-campo="unita.grammi"]', '240'); await p.click('#cibo-salva'); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => D.alimenti.find(a => a.id === 'es-ceci').nota), 'Il sale è stimato');
    await p.evaluate(d => { D = JSON.parse(d); salva(); disegna(); }, prima); await svuotaAvvisi(p);

    // modificato non è più un esempio; eliminato resta nelle combo che lo usano, e l'app lo dice
    await p.click('#cibo-alimento-es-ceci'); await finestraAperta(p);
    assert.match(await p.textContent('.cibo-coda'), /Usato in 2 combo: se lo elimini lì resta/);
    await composta(p, 'alimento che c\'è già');
    await scrivi('per100.kcal', '121'); await p.click('#cibo-salva'); await finestraChiusa(p);
    assert.equal(await p.evaluate(() => D.alimenti.find(a => a.id === 'es-ceci').esempio), undefined);
    await annulla();
    const kcal = () => p.evaluate(() => totaleCombo(D.combo.find(c => c.id === 'es-spu-ceci'), D.alimenti).kcal), quanto = await kcal();
    await p.click('#cibo-alimento-es-ceci'); await finestraAperta(p); await p.click('#cibo-elimina'); await finestraChiusa(p);
    await avvisoIntero(p, 'Tolto, resta in 2 combo');
    assert.deepEqual([await p.locator('#cibo-alimento-es-ceci').count(), await kcal()], [0, quanto]);
    await annulla(); assert.equal(await dati(), prima);
  });

  await t.test('combo: totali mentre si scrive, stima fissa, duplicare, eliminare', async () => {
    const prima = await dati(), totale = () => p.textContent('#cibo-totale b');
    await p.click('#cibo-nuova-combo'); await finestraAperta(p);
    await p.click('#cibo-combo-tipo-spuntino');
    await p.click('#cibo-salva');
    assert.deepEqual([await problemi('nome'), await problemi('ingredienti')], [['Manca il nome'], ['Serve almeno un ingrediente o una stima']]);
    await composta(p, 'combo con errori');
    await scrivi('nome', 'Uova e banana');
    await p.fill('#cibo-ingrediente', 'uovo'); await p.click('#cibo-ingredienti-trovati .cibo-riga');
    assert.equal(await totale(), '154\u00a0kcal', '120 g di uovo');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'cibo-grammi-0');
    await p.fill('#cibo-grammi-0', '60'); assert.equal(await totale(), '77\u00a0kcal');
    await p.fill('#cibo-grammi-0', ''); assert.deepEqual([await totale(), await problemi('ingredienti.0')], ['-', ['La quantità è in grammi, più di zero']]);
    await p.fill('#cibo-grammi-0', '100');
    await p.fill('#cibo-ingrediente', 'ban'); await p.click('#cibo-ingredienti-trovati .cibo-riga');
    assert.equal(await totale(), '193\u00a0kcal');
    await composta(p, 'combo in costruzione'); await immagine('cibo-combo');
    // chiuso senza salvare: si riprende da dove si era
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    await avvisoIntero(p, 'Modifiche non salvate'); assert.equal(await dati(), prima);
    await p.click('.avviso.con-azione button'); await finestraAperta(p);
    assert.deepEqual([await p.inputValue('dialog [data-campo="nome"]'), await totale()], ['Uova e banana', '193\u00a0kcal']);
    await p.click('#cibo-salva'); await finestraChiusa(p);
    await avvisoIntero(p, 'Combo salvata');
    const id = await p.evaluate(() => D.combo.find(c => c.nome === 'Uova e banana').id);
    await svuotaAvvisi(p);
    await composta(p, 'elenco con la combo nuova');

    // duplicata e trasformata in una stima fissa per un pasto fuori casa
    await p.click('#cibo-combo-' + id); await finestraAperta(p);
    await p.click('#cibo-duplica');
    assert.equal(await p.inputValue('dialog [data-campo="nome"]'), 'Uova e banana (copia)');
    await p.click('#cibo-modo-stima'); await p.click('#cibo-combo-tipo-libero');
    for (const [k, v] of [['kcal', '800'], ['p', '32'], ['c', '100'], ['g', '26']]) await scrivi('stima.' + k, v);
    assert.equal(await totale(), '800\u00a0kcal');
    assert.match(await p.textContent('#cibo-totale'), /Il conto può sbagliare di circa 200 kcal/);
    await composta(p, 'combo con stima fissa'); await immagine('cibo-stima');
    await p.click('#cibo-salva'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.deepEqual(await p.evaluate(() => { const c = D.combo.at(-1); return [c.tipo, c.ingredienti, c.stima]; }), ['libero', [], { kcal: 800, p: 32, c: 100, g: 26, fibre: null, sale: null }]);

    // una combo della settimana eliminata lascia i suoi pasti vuoti, Annulla rimette tutto
    await p.click('#cibo-tipo-colazione');
    const conCombo = await dati();
    await p.click('#cibo-combo-es-col-uova-patate'); await finestraAperta(p);
    assert.match(await p.textContent('.cibo-coda'), /lunedì a colazione, venerdì a colazione.*torna al suo posto/);
    await composta(p, 'combo che c\'è già');
    await p.click('#cibo-elimina'); await finestraChiusa(p);
    await avvisoIntero(p, 'Tolta, 2 pasti vuoti');
    assert.deepEqual(await p.evaluate(() => [D.settimana.lun.colazione, D.settimana.ven.colazione, vivi(D.combo).some(c => c.id === 'es-col-uova-patate')]), [undefined, undefined, false]);
    await annulla(); assert.equal(await dati(), conCombo);
  });

  await t.test('istruzioni: si copiano, e se il browser non lascia il testo si apre selezionato', async () => {
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.__copiato = t; } } }); });
    for (const quale of ['etichetta', 'piatto', 'combo', 'settimana']) {
      await p.click('#cibo-copia-' + quale); await avvisoIntero(p, 'Istruzione copiata'); await svuotaAvvisi(p);
      assert.equal(await p.evaluate(q => window.__copiato === ciboIstruzione(q, D, giorno()), quale), true);
    }
    await p.click('#cibo-leggi-etichetta'); await finestraAperta(p);
    await composta(p, 'istruzione da leggere'); await immagine('cibo-istruzione');
    await p.click('#cibo-copia'); await finestraChiusa(p); await svuotaAvvisi(p);
    await p.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('no'); }; });
    await p.click('#cibo-copia-combo'); await finestraAperta(p);
    assert.equal(await p.evaluate(() => { const t = document.activeElement; return t.id === 'cibo-istruzione' && t.selectionEnd - t.selectionStart === t.value.length; }), true);
    await composta(p, 'copia negata');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
  });

  await t.test('importare: anteprima, conferma, copia prima, Annulla', async () => {
    const prima = await dati();
    await p.click('#cibo-incolla'); await finestraAperta(p);
    await p.fill('#cibo-incollato', 'Ecco:\n```json\n' + file() + '\n```');
    await composta(p, 'testo incollato');
    await p.click('#cibo-controlla');
    assert.equal(await p.textContent('#cibo-esito'), 'Entrano 3 voci.');
    assert.deepEqual(await p.locator('dialog h3').allTextContents(), ['Nuovi: 3', 'Pasti della settimana: 1']);
    assert.match(await p.textContent('#cibo-settimana-arriva'), /^La settimana in uso non cambia\./);
    await composta(p, 'anteprima buona');
    assert.equal(await dati(), prima, 'l\'anteprima non cambia nulla');
    await p.click('.foglio-chiudi'); await finestraChiusa(p); assert.equal(await dati(), prima);
    await avvisoIntero(p, 'Modifiche non salvate'); await svuotaAvvisi(p);   // il testo incollato si può riprendere
    await importa(p, file(), '#cibo-file'); await finestraAperta(p);
    const copia = await scarico(p, () => p.click('#cibo-conferma')); await finestraChiusa(p);
    assert.ok(copia.nome.startsWith(NOME + '-prima-di-importare-')); assert.equal(JSON.stringify(JSON.parse(copia.testo).dati), prima);
    await avvisoIntero(p, 'Dati uniti');
    assert.deepEqual(await p.evaluate(([prima]) => { const s = D.settimane.find(x => x.nome === 'Settimana importata'); return [D.combo.find(c => c.id === s.giorni.lun.spuntino1).nome, JSON.stringify(D.settimana) === JSON.stringify(JSON.parse(prima).settimana)]; }, [prima]), ['Toast di prova', true]);
    await composta(p, 'dopo l\'importazione');
    await annulla(); assert.equal(await dati(), prima);
  });

  await t.test('importare: le voci scartate dicono perché, un file rotto dà un errore a parole', async () => {
    const prima = await dati();
    await importa(p, file({ alimenti: [PANE, { ...PANE, id: 'x', nome: 'Senza kcal', per100: { p: 1 } }, { ...PANE, id: 'es-uovo', nome: 'Uovo intero', fonte: 'stima' }], settimana: { lun: { colazione: 'toast', cena: 'boh' } } }), '#cibo-file');
    await finestraAperta(p);
    assert.equal(await p.textContent('#cibo-esito'), 'Entrano 3 voci, 3 scartate.');
    assert.deepEqual(await p.locator('dialog h3').allTextContents(), ['Nuovi: 3', 'Scartati: 3']);
    const testo = await p.textContent('dialog');
    for (const parte of ['mancano le kcal', 'è di tipo spuntino', '"boh" non si trova', 'l\'altra 128']) assert.ok(testo.includes(parte), parte);
    await composta(p, 'anteprima con scartati'); await immagine('cibo-anteprima');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    // tutto scartato: non c'è nulla da confermare
    await importa(p, file({ alimenti: [], combo: [], settimana: { boh: {} } }), '#cibo-file'); await finestraAperta(p);
    assert.deepEqual([await p.textContent('#cibo-esito'), await p.locator('#cibo-conferma').count()], ['Non entra nulla, 1 scartata.', 0]);
    await composta(p, 'anteprima vuota');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);

    for (const [rotto, motivo] of [['{"tipo": "bis-importazione", "alimenti": [', 'Non si legge: forse è incompleto'], ['ciao', 'Qui non ci sono dati da importare'], ['{}', 'Manca il tipo bis-importazione'], [JSON.stringify({ app: NOME }), 'È una copia: va in Impostazioni']]) {
      await importa(p, rotto, '#cibo-file'); await avvisoIntero(p, motivo); assert.equal(await p.locator('dialog').count(), 0); await svuotaAvvisi(p);
    }
    await p.click('#cibo-incolla'); await finestraAperta(p);
    await p.fill('#cibo-incollato', '{ rotto'); await p.click('#cibo-controlla');
    assert.deepEqual([await p.textContent('#cibo-incollato-errore'), await p.inputValue('#cibo-incollato')], ['Non si legge: forse è incompleto', '{ rotto']);
    await composta(p, 'testo rotto'); await immagine('cibo-incolla-errore');
    await p.fill('#cibo-incollato', ''); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    assert.equal(await dati(), prima);
  });

  await t.test('salvataggio che non riesce: lo dice; dati di esempio: si tolgono, poi la schermata è vuota ma dice come cominciare', async () => {
    await guasta(p);
    await p.click('#cibo-pasto-lun-pranzo'); await finestraAperta(p); await p.click('dialog .cibo-riga >> nth=1'); await finestraChiusa(p);
    await avvisoIntero(p, 'Cambiato, non salvato');
    await ripara(p); await annulla();
    await p.evaluate(() => { D = datiNuovi(); salva(); disegna(); });
    const prima = await dati();
    await p.click('#cibo-togli-esempi');
    await avvisoIntero(p, 'Esempi tolti');
    await vai(p, 'cibo');
    assert.match(await p.textContent('#cibo-risposta'), /La settimana tipo è vuota/);
    assert.deepEqual([await p.locator('#cibo-esempi').count(), await p.locator('#cibo-cerca').count()], [0, 0]);
    await composta(p, 'cibo vuoto'); await immagine('cibo-vuoto');
    await p.click('#cibo-pasto-lun-cena'); await finestraAperta(p);
    assert.match(await p.textContent('dialog'), /Non c'è ancora una combo adatta/);
    await composta(p, 'nessuna combo adatta');
    await p.click('#cibo-combo-qui');
    assert.equal(await p.getAttribute('#cibo-combo-tipo-cena', 'aria-pressed'), 'true');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await annulla(); assert.equal(await dati(), prima);
    // profilo incompleto: niente obiettivo, niente errori
    await p.evaluate(() => { D = { ...D, profilo: { ...D.profilo, peso: null } }; disegna(); });
    assert.match(await p.textContent('#cibo-risposta'), /Obiettivo -: il profilo è incompleto/);
    await composta(p, 'profilo incompleto');
  });
});
