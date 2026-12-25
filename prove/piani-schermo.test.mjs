// Prove a schermo delle sezioni "Settimane salvate" e "Archivio" (src/69-piani.js). Se la schermata Cibo non le mostra ancora, la prova ve le aggiunge.
import assert from 'node:assert/strict';
import { giri, finche, apri, vai, finestraChiusa, finestraAperta, avvisoIntero, svuotaAvvisi, guasta, ripara, composta } from './banco.mjs';

giri('piani', async ({ t, p, largo, tema, immagine }) => {
  const dati = () => p.evaluate(() => JSON.stringify(D)), testo = s => p.textContent(s);
  const annulla = async prima => { await p.click('.avviso.con-azione button'); await svuotaAvvisi(p); assert.equal(await dati(), prima, 'Annulla rimette tutto'); };
  const intera = async nome => { if (process.env.IMMAGINI) await p.screenshot({ path: `${process.env.IMMAGINI}/${nome}-${largo}-${tema}.png`, fullPage: true }); };
  p.setDefaultTimeout(6000);
  await apri(p);
  await vai(p, 'cibo');
  await p.evaluate(() => { if (!document.getElementById('piani-settimane')) { const senza = vistaCibo; vistaCibo = c => [...senza(c), pianiSezione(), pianiArchivio()]; disegna(); } });
  await vai(p, 'cibo');

  await t.test('all\'inizio: la settimana di esempio è in uso, l\'archivio è vuoto e lo dice', async () => {
    assert.match(await testo('#piani-in-uso'), /Settimana di esempio.*Esempio.*Salvata.*[\d.]+\u00a0kcal/);
    assert.deepEqual([await testo('#piani-settimane .sezione-riassunto'), await testo('#piani-archivio .sezione-riassunto'), await p.locator('#piani-salva, #piani-svuota').count()], ['1', 'vuoto', 0]);
    assert.match(await testo('#piani-archivio'), /Vuoto\. Ciò che elimini finisce qui/);
    await composta(p, 'piani, all\'inizio'); await intera('piani-inizio');
    for (const chiave of ['ciboSettimane', 'ciboOrigine', 'ciboArchivio']) { await p.click(`[data-i="${chiave}"]`); await composta(p, 'i ' + chiave); await p.keyboard.press('Escape'); }
  });

  await t.test('salvare la settimana ritoccata, con nome, origine e nota', async () => {
    await p.evaluate(() => { D = { ...D, settimana: { ...D.settimana, lun: { ...D.settimana.lun, cena: 'es-lib-fuori' } } }; tocca('settimana'); salva(); disegna(); });
    assert.match(await testo('#piani-in-uso'), /Ritoccata, da salvare/);
    await composta(p, 'settimana ritoccata');
    const prima = await dati();
    await p.click('#piani-salva'); await finestraAperta(p);
    await composta(p, 'salva la settimana'); await immagine('piani-salva');
    await p.fill('#piani-nome', 'Piano d\'inverno'); await p.click('#piani-origine-professionista'); await p.fill('#piani-nota', 'Da rivedere a marzo');
    await p.click('#piani-conferma'); await finestraChiusa(p);
    await avvisoIntero(p, 'Settimana salvata');
    assert.match(await testo('#piani-in-uso'), /Piano d'inverno.*Professionista.*Salvata.*non propone di togliere kcal/);
    assert.equal(await p.evaluate(() => pianoDelProfessionista(D)), true);
    await composta(p, 'piano di un professionista'); await intera('piani-professionista');
    await annulla(prima);
    await p.click('#piani-salva'); await finestraAperta(p); await p.fill('#piani-nome', 'Piano d\'inverno'); await p.click('#piani-origine-professionista'); await p.keyboard.press('Enter').catch(() => {});
    if (await p.locator('#piani-conferma').count()) await p.click('#piani-conferma');
    await finestraChiusa(p); await svuotaAvvisi(p);
  });

  await t.test('mettere in uso: dalla riga e dal foglio; la corrente ritoccata si salva da sola', async () => {
    await p.click('#piani-usa-es-settimana'); await avvisoIntero(p, 'Settimana in uso'); await svuotaAvvisi(p);
    assert.equal(await p.evaluate(() => D.settimanaInUso + improntaSettimana(D.settimana) === 'es-settimana' + improntaSettimana(SETTIMANA_ESEMPIO)), true);
    await p.evaluate(() => { D = { ...D, settimana: { ...D.settimana, dom: {} } }; tocca('settimana'); salva(); disegna(); });
    const prima = await dati(), altra = await p.evaluate(() => vivi(D.settimane).find(s => s.origine === 'professionista').id);
    await p.click('#piani-apri-' + altra); await finestraAperta(p);
    assert.match(await testo('dialog'), /In media [\d.]+ kcal al giorno.*Professionista.*Lunedì/);
    await composta(p, 'una settimana'); await immagine('piani-settimana');
    await p.click('#piani-metti'); await finestraChiusa(p);
    await avvisoIntero(p, 'In uso, l\'altra è salvata');
    assert.equal(await p.evaluate(() => vivi(D.settimane).length), 3);
    await annulla(prima);
    // tornare a com'era salvata
    await p.click('#piani-torna'); await avvisoIntero(p, 'In uso, l\'altra è salvata');
    assert.equal(await p.evaluate(() => Object.keys(D.settimana.dom).length), 5);
    await annulla(prima);
    await p.click('#piani-torna'); await svuotaAvvisi(p);
  });

  await t.test('confronta, rinomina, duplica', async () => {
    const id = await p.evaluate(() => vivi(D.settimane).find(s => s.origine === 'professionista').id);
    await p.click('#piani-apri-' + id); await finestraAperta(p); await p.click('#piani-confronta');
    assert.match(await testo('#piani-esito'), /In media \d+ kcal al giorno in (più|meno)\.1 pasto diverso, 34 uguali/);
    assert.match(await testo('dialog .piani-diverso'), /Lunedì, cena.*Pasto libero fuori casa.*invece di: Pollo e lenticchie.*kcal/);
    await composta(p, 'confronto'); await immagine('piani-confronto');
    await p.click('#piani-indietro'); await p.click('#piani-rinomina');
    assert.equal(await p.inputValue('#piani-nome'), 'Piano d\'inverno');
    await p.fill('#piani-nome', 'Piano di primavera'); await composta(p, 'rinomina');
    await p.click('#piani-conferma'); await finestraChiusa(p); await avvisoIntero(p, 'Settimana aggiornata'); await svuotaAvvisi(p);
    assert.match(await testo('#piani-apri-' + id), /Piano di primavera/);
    await p.click('#piani-apri-' + id); await finestraAperta(p); await p.click('#piani-duplica'); await finestraChiusa(p); await avvisoIntero(p, 'Settimana duplicata'); await svuotaAvvisi(p);
    assert.match(await testo('#piani-settimane'), /Piano di primavera \(copia\)/);
    await composta(p, 'tre settimane'); await intera('piani-tre');
  });

  await t.test('archivio: ciò che si elimina arriva qui e si ripristina; la combo resta leggibile dove è usata', async () => {
    const copia = await p.evaluate(() => vivi(D.settimane).find(s => s.nome.endsWith('(copia)')).id);
    await p.click('#piani-apri-' + copia); await finestraAperta(p); await p.click('#piani-archivia'); await finestraChiusa(p); await avvisoIntero(p, 'Messa in archivio'); await svuotaAvvisi(p);
    // le due vie già presenti in Cibo per eliminare
    await p.evaluate(() => { ciboTipo = 'pranzo'; disegna(); });
    await p.click('#cibo-combo-es-pra-pollo-riso'); await finestraAperta(p); await p.click('#cibo-elimina'); await finestraChiusa(p); await svuotaAvvisi(p);
    await p.click('#cibo-alimento-es-ceci'); await finestraAperta(p); await p.click('#cibo-elimina'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.equal(await testo('#piani-archivio .sezione-riassunto'), '3');
    await composta(p, 'archivio con tre voci'); await intera('piani-archivio');
    await p.click('#piani-apri-es-settimana'); await finestraAperta(p);
    assert.match(await testo('dialog'), /Pollo, riso e pomodori \(in archivio\)/);
    assert.equal(await p.locator('dialog:has-text("non trovata")').count(), 0);
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    const prima = await dati();
    await p.click('#piani-ripristina-es-pra-pollo-riso'); await avvisoIntero(p, 'Rimessa al suo posto');
    assert.equal(await p.evaluate(() => vivi(D.combo).some(c => c.id === 'es-pra-pollo-riso')), true);
    await annulla(prima);
    for (const id of ['es-pra-pollo-riso', 'es-ceci']) await p.click('#piani-ripristina-' + id);
    await svuotaAvvisi(p);
    assert.equal(await testo('#piani-archivio .sezione-riassunto'), '1');
  });

  await t.test('giorni sotto il minimo: si leggono prima di mettere in uso la settimana, dall\'elenco, dal foglio e da un file', async () => {
    const id = await p.evaluate(() => {
      window.__prima = D; D = { ...D, combo: [...D.combo, controllaRecord('combo', { id: 'leggera', nome: 'Leggera', tipo: 'libero', stima: { kcal: 400, p: 20, c: 40, g: 15, fibre: 3, sale: 1 }, modificato: 5 })] };
      const x = nuovaSettimana(D, { nome: 'Settimana scarsa', origine: 'assistente', giorni: Object.fromEntries(GIORNI_SETTIMANA.map(g => [g, { pranzo: 'leggera', cena: 'leggera' }])) }); salva(); disegna(); return x;
    });
    assert.match(await testo('#piani-apri-' + id), /7 giorni sotto il minimo di [\d.]+ kcal, 7 con pasti vuoti\./);
    await composta(p, 'elenco con una settimana scarsa'); await immagine('piani-scarsa');
    await p.click('#piani-apri-' + id); await finestraAperta(p); assert.match(await testo('#piani-bassi'), /^7 giorni sotto/); await composta(p, 'foglio di una settimana scarsa'); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.evaluate(() => ciboAnteprima({ alimenti: [], combo: [], nomeSettimana: 'Da file', settimana: Object.fromEntries(GIORNI_SETTIMANA.map(g => [g, { pranzo: 'leggera' }])) })); await finestraAperta(p);
    assert.match(await testo('#cibo-bassi'), /^7 giorni sotto/); await composta(p, 'anteprima di una settimana scarsa'); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.evaluate(() => { D = window.__prima; salva(); disegna(); }); await svuotaAvvisi(p);
  });

  await t.test('svuotare è un gesto a parte, dice che cosa resta e si annulla', async () => {
    await p.evaluate(() => { D = { ...D }; archivia(D, 'combo', 'es-pra-manzo-patate'); salva(); disegna(); });
    const prima = await dati();
    await p.click('#piani-svuota'); await finestraAperta(p);
    assert.match(await testo('dialog'), /Se ne va 1 voce.*Ne resta 1, ancora usata/);
    await composta(p, 'svuota'); await immagine('piani-svuota');
    await p.click('.foglio-chiudi'); await finestraChiusa(p); assert.equal(await dati(), prima);
    await p.click('#piani-svuota'); await finestraAperta(p); await p.click('#piani-svuota-si'); await finestraChiusa(p);
    await avvisoIntero(p, 'Archivio svuotato');
    assert.equal(await testo('#piani-archivio .sezione-riassunto'), '1');
    await annulla(prima);
  });

  await t.test('ciò che nessuna settimana usa si vede e si apre; tolti gli esempi le sezioni restano curate; salvataggio che non riesce', async () => {
    const sole = await p.evaluate(() => { D = { ...D, combo: [...D.combo, { id: 'sola', nome: 'Combo sola', tipo: 'cena', ingredienti: [], stima: { kcal: 400, p: 1, c: 1, g: 1, fibre: 1, sale: 1 }, modificato: 1 }] }; salva(); disegna(); return pianiOrfani(D).combo.length; });
    assert.ok(sole >= 1);
    await p.click('#piani-orfani'); await finestraAperta(p); await composta(p, 'fuori da ogni settimana');
    await p.click('dialog [data-combo="sola"]'); assert.equal(await p.inputValue('dialog [data-campo="nome"]'), 'Combo sola');
    await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.evaluate(() => { D = togliEsempi(datiNuovi()); salva(); disegna(); });
    await vai(p, 'cibo');
    assert.match(await testo('#piani-in-uso'), /La settimana tipo è vuota/);
    assert.match(await testo('#piani-settimane'), /Qui vanno le settimane/);
    assert.equal(await testo('#piani-archivio .sezione-riassunto'), '31');
    await composta(p, 'senza esempi'); await intera('piani-vuoto');
    await guasta(p);
    await p.click('#piani-ripristina-es-settimana'); await avvisoIntero(p, 'Cambiato, non salvato');
    await ripara(p);
    await finche(p, () => vivi(D.settimane).length === 1);
  });
});
