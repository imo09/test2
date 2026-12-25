// Prove a schermo di PERCORSO: prima apertura, taratura, strada, verifica con proposta, misure, grafici, storico. Dati finti, orologio fermo.
import assert from 'node:assert/strict';
import { giri, finche, apri, vai, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, composta } from './banco.mjs';
import { leggi } from './carica.mjs';

const INIZIO = '2026-12-07';   // lunedì
// Mette nell'app dati finti: una pesata a settimana e un registro costante, dal giorno d'inizio
const semina = (p, dati) => p.evaluate(({ INIZIO, pesi = [], vite = [], kcal = 1733, giorni = 27, percorso = {}, profilo = {}, fonte = 'etichetta', sedute = 0 }) => {
  D = datiNuovi();
  Object.assign(D.profilo, { sesso: 'M', eta: 40, altezza: 175, peso: 80 }, profilo); D.modificati.profilo = 1;
  Object.assign(D.percorso, { inizio: INIZIO }, percorso);
  D.alimenti.push({ id: 'x', nome: 'Finto', marca: '', per100: { kcal: 100, p: 5, c: 15, g: 2, fibre: 1, sale: 0 }, porzione: 100, unita: null, reparto: 'altro', fonte, tag: [], modificato: 1 });
  for (let i = 0; i < giorni; i++) D.giorni[piuGiorni(INIZIO, i)] = { pasti: { colazione: { stato: 'voci', voci: [{ alimento: 'x', grammi: kcal }] }, ...Object.fromEntries(['spuntino1', 'pranzo', 'spuntino2', 'cena'].map(k => [k, { stato: 'saltato' }])) }, allenamento: null, peso: null, vita: null, modificato: 1 };
  const metti = (campo, v, i) => { const g = piuGiorni(INIZIO, i * 7); D.giorni[g] = { pasti: {}, allenamento: null, peso: null, vita: null, modificato: 1, ...D.giorni[g], [campo]: v }; };
  pesi.forEach((v, i) => metti('peso', v, i)); vite.forEach((v, i) => metti('vita', v, i));
  for (let i = 0; i < sedute; i++) D.allenamenti.push({ id: 'a' + i, data: piuGiorni(INIZIO, i * 2), seduta: 'seduta-a', serie: [{ esercizio: 'plank', n: 1, carico: null, rip: 30, riserva: null }], cardioMinuti: 0, modificato: 1 });
  percAperti.clear(); document.getElementById('avvisi').replaceChildren(); salva(); disegna(); scrollTo(0, 0);
}, { INIZIO, ...dati });
const testo = (p, sel) => p.textContent(sel);
const stato = p => p.evaluate(() => JSON.stringify([D.profilo, D.percorso, D.giorni]));
const annulla = p => p.click('.avviso.con-azione button');
const oggi = (p, data) => p.clock.setFixedTime(new Date(data + 'T10:00:00'));

giri('percorso', async ({ t, p, largo, immagine }) => {
  await oggi(p, '2027-01-02');
  await apri(p);
  const foto = async nome => { if (largo < 1000) { await p.evaluate(() => scrollTo(0, 0)); await immagine(nome); } };
  const apriSezioni = () => p.evaluate(() => document.querySelectorAll('#vista details').forEach(d => { d.open = true; }));

  await t.test('prima apertura: propone i dati senza bloccare; con i campi vuoti dice che cosa manca', async () => {
    await vai(p, 'percorso');
    assert.match(await testo(p, '.risposta'), /^Tappa 1: mancano ancora i tuoi dati\.$/);
    assert.equal(await p.locator('dialog').count(), 0, 'nessun foglio si apre da solo');
    await composta(p, 'prima apertura'); await foto('01-prima');
    await p.click('#perc-imposta'); await finestraAperta(p);
    await composta(p, 'foglio dei dati'); await foto('02-foglio');
    await p.click('#perc-salva');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('dialog .errore')].map(e => e.textContent).filter(Boolean)), ['Scegli una voce', 'Da 18 a 100', 'Da 120 a 230', 'Da 30 a 300']);
    await composta(p, 'foglio con errori');
    await p.click('#perc-sesso-F'); await p.fill('#perc-eta', '35'); await p.fill('#perc-altezza', '165'); await p.fill('#perc-peso', '62,5'); await p.fill('#perc-inizio', '2026-12-28');
    await p.click('#perc-salva'); await finestraChiusa(p);
    await avvisoIntero(p, 'Dati impostati');
    assert.deepEqual(await p.evaluate(() => [D.profilo.sesso, D.profilo.eta, D.profilo.altezza, D.profilo.peso, D.profilo.attivita, D.percorso.inizio, D.giorni[giorno()].peso, document.getElementById('perc-vai-oggi') !== null]), ['F', 35, 165, 62.5, 1.2, '2026-12-28', 62.5, true], 'il peso vale come prima pesata, e c\'è il passo dopo');
    assert.match(await testo(p, '.risposta'), /mancano 2 pesate, una a settimana\. C'è una proposta\.$/);
    assert.doesNotMatch(await testo(p, '.risposta'), /ciclo|\(ora/);
    await apriSezioni(); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#perc-decisioni li')].map(e => e.textContent)), ['2 genDati iniziali'], 'la prima impostazione è una riga sola');
    assert.equal(await p.locator('#perc-imposta').count(), 0);
    await composta(p, 'profilo completato');
    await annulla(p);
    assert.equal(await p.locator('#perc-imposta').count(), 1);
  });

  await t.test('deficit: effetto a vista mentre si sposta, storico aggiornato, Annulla; un solo avviso per volta', async () => {
    await semina(p, { pesi: [80, 79.7, 79.4, 79.1] }); await apriSezioni();
    const prima = await stato(p);
    await p.focus('.perc-cursore');
    assert.match(await testo(p, '#perc-effetto'), /1\.7\d\d kcal.*0,30 kg\/settimana/);
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
    assert.deepEqual(await p.evaluate(() => [D.percorso.deficit, D.percorso.modifiche, document.activeElement.className, document.querySelectorAll('.avviso').length, document.querySelector('.perc-quota').textContent]),
      [0.17, [{ data: '2027-01-02', cosa: 'deficit', da: 0.15, a: 0.17 }], 'perc-cursore', 1, '17%']);
    assert.match(await testo(p, '#perc-storico'), /Deficit: da 15% a 17%/);
    await composta(p, 'deficit cambiato');
    await annulla(p);
    assert.deepEqual(await p.evaluate(() => [D.percorso.deficit, document.querySelector('.perc-cursore').value]), [0.16, '16']);
    await p.evaluate(() => { D.percorso.deficit = 0.15; D.percorso.modifiche = undefined; D = JSON.parse(JSON.stringify(D)); salva(); disegna(); });
    assert.equal(await stato(p), prima);
    // la soglia minima si vede quando scatta
    await p.click('#perc-apri-fabbisogno'); await finestraAperta(p); await composta(p, 'foglio fabbisogno'); await foto('09-fabbisogno');
    await p.fill('#perc-fabbisogno', '1.700'); await p.click('#perc-salva'); await finestraChiusa(p);
    assert.match(await testo(p, '#perc-effetto'), /Fermato dal tetto20% in meno/);
    await composta(p, 'soglia minima');
    await p.click('#perc-apri-fabbisogno'); await finestraAperta(p); await p.click('#perc-usa-calcolato'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.profilo.fabbisogno, D.percorso.modifiche]), [null, []]);
  });

  await t.test('gli altri fogli della taratura: extra, sedute, inizio, esclusi, profilo', async () => {
    await p.click('#perc-apri-extra'); await finestraAperta(p); await p.fill('#perc-extra', '250'); await composta(p, 'foglio extra'); await p.click('#perc-salva'); await finestraChiusa(p);
    await p.click('#perc-sedute-4');
    await p.click('#perc-apri-inizio'); await finestraAperta(p); await p.fill('#perc-inizio', '2026-12-14'); await p.click('#perc-salva'); await finestraChiusa(p);
    await p.click('#perc-apri-esclusi'); await finestraAperta(p); await composta(p, 'foglio esclusi'); await p.click('#perc-escludi-pesce'); await p.click('#perc-salva'); await finestraChiusa(p);
    await p.click('#perc-apri-profilo'); await finestraAperta(p); await composta(p, 'foglio profilo'); await p.fill('#perc-eta', '41'); await p.keyboard.press('Enter'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.percorso.extraAllenamento, D.percorso.sedute, D.percorso.inizio, D.percorso.esclusi, D.profilo.eta, D.percorso.modifiche.map(m => m.cosa)]),
      [250, 4, '2026-12-14', ['pesce'], 41, ['extraAllenamento', 'sedute', 'inizio', 'esclusi', 'eta']]);
    assert.ok(await p.evaluate(() => D.modificati.profilo > 1 && D.modificati.percorso > 1));
    await apriSezioni(); await composta(p, 'taratura e storico');
    assert.equal(await p.locator('#perc-decisioni li').count(), 4);
    await p.click('#perc-decisioni-altre'); assert.equal(await p.locator('#perc-decisioni li').count(), 5);
    if (largo < 1000) { await p.locator('#perc-taratura').scrollIntoViewIfNeeded(); await p.evaluate(() => { document.getElementById('avvisi').replaceChildren(); scrollTo(0, document.getElementById('perc-taratura').offsetTop - 60); }); await immagine('03-taratura'); }
    await svuotaAvvisi(p);
  });

  await t.test('il peso cala: in linea, niente proposta, la strada e il dettaglio di una tappa', async () => {
    await semina(p, { pesi: [80, 79.7, 79.4, 79.1], vite: [95, 94.6, 94.1, 93.8], sedute: 9 });
    assert.equal(await testo(p, '.risposta'), 'Tappa 4, in deficit: il peso scende come previsto.');
    assert.equal(await p.locator('#perc-proposta').count(), 0);
    assert.deepEqual(await p.evaluate(() => [document.querySelectorAll('.perc-tappa').length, document.querySelector('[aria-current="step"]').id, document.querySelectorAll('.perc-passata .perc-segno').length, document.querySelectorAll('.perc-sosta').length, [...document.querySelectorAll('.perc-fase')].map(e => e.textContent)]),
      [12, 'perc-tappa-4', 3, 1, ['Riadattamento', 'Costruzione', 'Consolidamento']]);
    assert.match(await p.getAttribute('#perc-tappa-3', 'aria-label'), /in linea/);
    await composta(p, 'peso che cala'); await foto('04-cala');
    if (largo < 1000) { await p.evaluate(() => scrollTo(0, document.getElementById('perc-verifica').offsetTop - 60)); await immagine('05-andamento'); }
    await p.click('#perc-tappa-3'); await finestraAperta(p);
    const d = await testo(p, 'dialog');
    assert.match(d, /Peso medio79,4 kg/); assert.match(d, /Kcal medie registrate7 giorni completi su 7, in linea con l'obiettivo1\.733 kcal/); assert.match(d, /Sedute svolte\d di 3/); assert.match(d, /In linea/);
    await composta(p, 'foglio di una tappa'); await foto('06-tappa');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.click('#perc-tappa-8'); await finestraAperta(p); assert.match(await testo(p, 'dialog'), /settimana leggera/); await composta(p, 'tappa futura'); await p.keyboard.press('Escape'); await finestraChiusa(p);
    // la "i" della verifica dice la regola e la sua fonte
    await p.click('[data-i="percVerifica"]'); assert.match(await testo(p, '.riquadro .riquadro-valore'), /1% del peso si continua così\.$/); assert.match(await testo(p, '.riquadro .pal-fonte'), /^Fonte: scelta dell'app\.$/); await composta(p, 'i della verifica'); await p.keyboard.press('Escape');
  });

  await t.test('peso fermo: proposta accettata, nello storico, poi annullata; Non ora la mette da parte', async () => {
    await semina(p, { pesi: [80, 80, 80, 80] });
    const prima = await stato(p);
    await composta(p, 'proposta');
    assert.match(await testo(p, '#perc-proposta'), /^Mangia (circa )?\d+0 kcal in meno al giornoDa [\d.]+ a [\d.]+ kcal senza seduta, da [\d.]+ a [\d.]+ con la seduta\./); assert.doesNotMatch(await testo(p, '#perc-verifica'), /fabbisogno/);
    if (largo < 1000) { await p.evaluate(() => scrollTo(0, document.getElementById('perc-verifica').offsetTop - 60)); await immagine('07-proposta'); }
    await p.click('#perc-accetta');
    await avvisoIntero(p, 'Fatto, piano cambiato');
    assert.match(await testo(p, '#perc-apri-fabbisogno'), /dalla proposta del 2 gen/);
    assert.deepEqual(await p.evaluate(() => [D.profilo.fabbisogno < 2000, D.percorso.modifiche.map(m => [m.cosa, m.da, m.a === D.profilo.fabbisogno]), !!document.getElementById('perc-proposta'), leggiArchivio().dati.profilo.fabbisogno === D.profilo.fabbisogno, D.modificati.profilo > 1]),
      [true, [['fabbisogno', null, true]], false, true, true]);
    assert.match(await testo(p, '#perc-verifica'), /aspetta ancora 14 giorni e 2 pesate/);
    await composta(p, 'proposta accettata');
    await annulla(p);
    assert.equal(await stato(p), prima); assert.equal(await p.locator('#perc-proposta').count(), 1);
    await p.click('#perc-non-ora');
    assert.equal(await p.locator('#perc-proposta').count(), 0); await composta(p, 'proposta rimandata');
    await p.click('#perc-rivedi'); assert.equal(await p.locator('#perc-proposta').count(), 1);
    await p.click('#perc-non-ora'); await svuotaAvvisi(p);
    await oggi(p, '2027-01-04'); await p.evaluate(() => disegna());
    assert.equal(await p.locator('#perc-proposta').count(), 1, 'la tappa dopo la proposta torna');
  });

  await t.test('settimana di pausa, e molto dopo la fine del programma', async () => {
    await oggi(p, '2027-01-27');
    await semina(p, { pesi: [80, 79.7, 79.4, 79.1, 78.8, 78.4, 78.2], giorni: 50 });
    assert.equal(await testo(p, '.risposta'), 'Tappa 8, di pausa: questa settimana si mangia al fabbisogno.');
    await composta(p, 'pausa'); await foto('08-pausa');
    await oggi(p, '2027-04-07'); await p.evaluate(() => disegna());
    assert.deepEqual(await p.evaluate(() => [document.querySelector('.perc-tappa').id, document.querySelector('[aria-current="step"]').id, document.getElementById('perc-tutta').textContent]), ['perc-tappa-13', 'perc-tappa-18', 'Altre 12 tappe']);
    await composta(p, 'dopo il programma'); await foto('10-dopo');
    await p.click('#perc-tutta'); assert.equal(await p.locator('.perc-tappa').count(), 24); await composta(p, 'strada intera');
    await oggi(p, '2027-01-02');
  });

  await t.test('misure: una sola pesata, aggiunta, correzione, tolta, Annulla; elenco lungo', async () => {
    await semina(p, { giorni: 0, percorso: { inizio: '2026-12-28' } });
    assert.match(await testo(p, '#perc-andamento'), /Nessuna misura ancora/); await composta(p, 'nessuna misura');
    await p.click('#perc-aggiungi'); await finestraAperta(p);
    await p.click('#perc-salva'); assert.equal(await testo(p, '#perc-misura-peso-errore'), 'Scrivi il peso o la vita');
    await p.fill('#perc-misura-peso', '80,4'); await composta(p, 'foglio misura'); await p.click('#perc-salva'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.giorni['2027-01-02'].peso, D.giorni['2027-01-02'].vita, document.querySelectorAll('.perc-grafico').length, document.querySelector('.perc-punti').getAttribute('d'), document.querySelector('.perc-media').getAttribute('d')]), [80.4, null, 1, 'M50 50h0', '']);
    await composta(p, 'una sola pesata'); await p.evaluate(() => scrollTo(0, document.getElementById('perc-andamento').offsetTop - 60)); if (largo < 1000) await immagine('11-una');
    await p.click('#perc-misura-2027-01-02'); await finestraAperta(p); await p.fill('#perc-misura-peso', '80,1'); await p.fill('#perc-misura-data', '2027-01-01'); await p.click('#perc-salva'); await finestraChiusa(p);
    assert.deepEqual(await p.evaluate(() => [D.giorni['2027-01-02'].peso, D.giorni['2027-01-01'].peso]), [null, 80.1]);
    await p.click('#perc-misura-2027-01-01'); await finestraAperta(p); await p.click('#perc-togli'); await finestraChiusa(p);
    await avvisoIntero(p, 'Misura tolta'); assert.equal(await p.locator('.perc-grafico').count(), 0);
    await annulla(p); assert.equal(await p.locator('.perc-grafico').count(), 1);
    await semina(p, { pesi: [80, 79.7, 79.4, 79.1, 78.8, 78.5], percorso: { inizio: '2026-11-02' } });
    assert.equal(await p.locator('#perc-misure li').count(), 4);
    await p.click('#perc-misure-altre'); await finche(p, () => document.querySelectorAll('#perc-misure li').length > 4 && document.getElementById('perc-misure-altre').textContent === 'Mostra meno');
    await composta(p, 'elenco intero');
  });

  await t.test('peso e altezza: sottopeso senza deficit, nella norma al massimo il 10%, in sovrappeso 10-20%', async () => {
    const persona = async peso => { await semina(p, { pesi: [peso, peso, peso, peso], profilo: { altezza: 180, peso } }); await apriSezioni(); };
    const cursore = () => p.evaluate(() => { const c = document.querySelector('.perc-cursore'); return c && [c.min, c.max, c.value]; });
    await persona(56);
    assert.equal(await cursore(), null); assert.equal(await p.locator('#perc-modo-deficit').count(), 0);
    assert.match(await testo(p, '.risposta'), /^Tappa 4, al mantenimento: per la tua altezza non c'è nulla da togliere/);
    assert.match(await testo(p, '#perc-verifica'), /Parlane con un medico/);
    assert.equal(await p.evaluate(() => obiettivoGiorno(D, giorno()).deficit), 0);
    await composta(p, 'sottopeso'); await foto('12-sottopeso');
    await persona(75);
    assert.deepEqual(await cursore(), ['1', '10', '10']);
    assert.match(await testo(p, '#perc-proposta'), /Passa al mantenimento/); await composta(p, 'peso nella norma'); await foto('13-norma');
    // un fabbisogno scritto a mano molto basso: il tetto è il 10%, l'app lo dice e la "i" spiega perché
    await p.evaluate(() => { window.__prima = D; D = cambiaPercorso(D, { fabbisogno: 1500, deficit: 0 }, giorno()); disegna(); }); await apriSezioni();
    assert.match(await testo(p, '#perc-effetto'), /Fermato dal tetto10% in meno/); assert.match(await testo(p, '#perc-peso'), /si ferma a .* kcal, il 10% sotto il fabbisogno calcolato/);
    await p.click('#perc-taratura [data-i="percDeficit"]'); assert.match(await testo(p, '.riquadro'), /Si ferma qui perché l'obiettivo non scende oltre il 10%/); await composta(p, 'fermato dal tetto'); await p.keyboard.press('Escape');
    await p.evaluate(() => { D = window.__prima; disegna(); }); await apriSezioni();
    await p.click('#perc-accetta');
    assert.deepEqual([await cursore(), await p.evaluate(() => D.percorso.deficit), await testo(p, '#perc-taratura .sezione-riassunto')], [null, 0, 'Mantenimento']);
    assert.match(await testo(p, '#perc-storico'), /Deficit: da 15% a mantenimento/);
    await composta(p, 'mantenimento accettato'); await svuotaAvvisi(p);
    await p.click('#perc-tappa-4'); await finestraAperta(p); assert.match(await testo(p, 'dialog'), /, mantenimento/); await p.keyboard.press('Escape'); await finestraChiusa(p);
    await p.click('#perc-modo-deficit'); assert.deepEqual([await cursore(), await p.evaluate(() => D.percorso.deficit)], [['1', '10', '10'], 0.1]);
    await persona(95);
    assert.deepEqual(await cursore(), ['10', '20', '15']); await p.click('#perc-modo-mantenimento'); assert.equal(await cursore(), null); await svuotaAvvisi(p);
    // stesso obiettivo di Oggi
    assert.equal(await p.evaluate(() => document.querySelectorAll('.perc-cifre .mono')[1].textContent === numero(obiettivoGiorno(D, giorno()).kcal, 0) + ' kcal'), true);
    // il peso da raggiungere è facoltativo e non scende sotto il peso sano
    await p.click('#perc-apri-traguardo'); await finestraAperta(p); await p.fill('#perc-traguardo', '90'); await p.click('.foglio-chiudi'); await finestraChiusa(p); await avvisoIntero(p, 'Modifiche non salvate');
    await p.click('.avviso.con-azione button'); await finestraAperta(p); assert.equal(await p.inputValue('#perc-traguardo'), '90', 'un foglio chiuso senza salvare si riprende'); await p.fill('#perc-traguardo', '50'); await p.click('#perc-salva'); assert.match(await testo(p, '#perc-traguardo-errore'), /^Da 60 a 300$/); await composta(p, 'traguardo troppo basso');
    await p.fill('#perc-traguardo', '85,5'); await p.click('#perc-salva'); await finestraChiusa(p); assert.equal(await p.evaluate(() => D.percorso.traguardo), 85.5);
    await p.click('#perc-apri-traguardo'); await finestraAperta(p); await p.fill('#perc-traguardo', ''); await p.click('#perc-salva'); await finestraChiusa(p); assert.equal(await p.evaluate(() => D.percorso.traguardo), null);
    await svuotaAvvisi(p);
  });

  await t.test('ogni esito della verifica si disegna, sulla schermata e nelle tappe', async () => {
    // casi veri, con i dati che li producono
    const veri = [
      ['troppe stime', { pesi: [null, 95, 95, 95], fonte: 'stima', giorni: 24, kcal: 1900, profilo: { altezza: 180, peso: 95 } }], ['fermo', { pesi: [95, 95, 95, 95], kcal: 1900, profilo: { altezza: 180, peso: 95 } }],
      ['traguardo', { pesi: [95, 94.2, 93.5, 93], percorso: { traguardo: 93 }, kcal: 1900, profilo: { altezza: 180, peso: 95 } }], ['mantenimento', { pesi: [95, 95, 95, 95], percorso: { deficit: 0 }, kcal: 2300, profilo: { altezza: 180, peso: 95 } }],
      ['controlla il registro', { pesi: [95, 95, 95, 95], giorni: 0, profilo: { altezza: 180, peso: 95 } }], ['troppo veloce', { pesi: [95, 92, 89, 86], kcal: 1900, profilo: { altezza: 180, peso: 95 } }],
      ['sotto la soglia', { pesi: [95, 95, 95, 95], kcal: 700, profilo: { altezza: 180, peso: 95 } }], ['sottopeso', { pesi: [56, 56, 56, 56], profilo: { altezza: 180, peso: 56 } }]
    ];
    for (const [atteso, dati] of veri) {
      await semina(p, dati);
      assert.equal(await p.evaluate(() => verificaSettimanale(D, giorno()).verdetto), atteso);
      await composta(p, 'esito ' + atteso);
    }
    // l'elenco intero, preso da dove il motore lo dichiara: nessuno resta senza parole, segno e disegno
    const esiti = [...leggi('src/24-percorso.js').matchAll(/esito\('((?:[^'\\]|\\.)+)'/g)].map(m => m[1].replaceAll('\\', '')).concat('fermo', 'in aumento');
    assert.ok(new Set(esiti).size >= 15);
    const senza = await p.evaluate(tutti => tutti.filter(e => !PERC_ESITI[e] || !ICONE[PERC_ESITI[e][1]]), esiti);
    assert.deepEqual(senza, []);
    for (const esito of new Set(esiti)) {
      await p.evaluate(e => { const vero = verificaSettimanale(D, giorno()); document.getElementById('vista').replaceChildren(percRisposta(giorno(), tappaCorrente(D, giorno()), { ...vero, verdetto: e }), percVerifica(giorno(), { ...vero, verdetto: e, consigli: ['Un consiglio.', 'Un altro.'], avviso: { giorni: [], testo: 'Un avviso.' } })); }, esito);
      await composta(p, 'parole di ' + esito);
    }
    await p.evaluate(() => disegna());
  });

  await t.test('le prime tappe dicono che cosa si è fatto', async () => {
    await semina(p, { pesi: [95, 94.7, 94.4, 94.1], kcal: 2200, profilo: { altezza: 180, peso: 95 }, sedute: 9 });
    assert.match(await p.getAttribute('#perc-tappa-1', 'aria-label'), /settimana piena/);
    await semina(p, { pesi: [95, 94.7, 94.4, 94.1], kcal: 2200, profilo: { altezza: 180, peso: 95 }, sedute: 1 });
    assert.match(await p.getAttribute('#perc-tappa-1', 'aria-label'), /1 seduta, 7 giorni completi/);
    await p.click('#perc-tappa-1'); await finestraAperta(p); await composta(p, 'tappa senza verdetto'); await p.keyboard.press('Escape'); await finestraChiusa(p);
  });

  await t.test('la Guida mostra le voci di Percorso', async () => {
    await vai(p, 'guida/percLimiti');
    assert.match(await testo(p, '#guida-percLimiti'), /Attenzione\. Fermati e chiedi a un medico/);
    await composta(p, 'guida');
  });
});
