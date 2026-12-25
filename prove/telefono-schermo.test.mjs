// Prove a schermo del TELEFONO VERO: schermi stretti e testi ingranditi, su tutte le schermate e tutti i fogli; la barra bassa che porta sempre dove dice; le icone.
// Che cosa cerca "leggibile" in ogni stato: testi uno sopra l'altro, testi fuori dal loro riquadro o tagliati senza puntini, parole spezzate,
// controlli sotto i 44 px, scorrimento laterale.
//   LARGHI=320,360 CARATTERI=100,130 TEMI=chiaro,scuro    che cosa provare (questi sono i valori di partenza, con il solo tema chiaro)
//   PACCHETTO=/percorso/file.json                         prova anche con i dati di un pacchetto personale: resta fuori dalla repo
//   IMMAGINI=/una/cartella                                salva ogni schermata per intero
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { INDIRIZZO, finche, pausa, senzaAvvio, vai, finestraChiusa, finestraAperta, nuovoContesto } from './banco.mjs';
import { RADICE } from './carica.mjs';

const elenco = (nome, base) => (process.env[nome] || base).split(',');
const LARGHI = elenco('LARGHI', '320,360').map(Number), CARATTERI = elenco('CARATTERI', '100,130').map(Number), TEMI = elenco('TEMI', 'chiaro');
const PACCHETTO = process.env.PACCHETTO, IMMAGINI = process.env.IMMAGINI;
const ADESSO = new Date(2026, 11, 23, 18, 0, 0);   // mercoledì: il giorno dal nome più lungo

// ---------- che cosa vuol dire leggibile ----------
function misura() {
  const guasti = new Set(), largo = document.documentElement.clientWidth, foglio = [...document.querySelectorAll('dialog[open]')].at(-1);
  const radice = document.querySelector('.riquadro') || foglio || document.body;
  const visibile = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const chi = e => { const q = e.closest('[id]'); return (q ? '#' + q.id + ' ' : '') + e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || ''); };
  // ogni piano (barra in alto, barra in basso, avvisi, foglio) si confronta solo con sé stesso
  const piano = e => { for (let a = e; a && a !== document.body; a = a.parentElement) if (a.matches('dialog, .testata, #barra-bassa, #avvisi, .riquadro, .pal-azione')) return a; return document.body; };
  if (document.documentElement.scrollWidth > largo) guasti.add('la pagina scorre di lato: ' + document.documentElement.scrollWidth);
  const pezzi = [];
  const passeggia = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT);
  for (let n; n = passeggia.nextNode();) {
    const e = n.parentElement, scritto = n.textContent.trim();
    if (!scritto || e.closest('svg, script, style, option, noscript') || !visibile(e)) continue;
    const stile = getComputedStyle(e), campo = document.createRange();
    campo.selectNodeContents(n);
    const righe = [...campo.getClientRects()].filter(r => r.width > 1 && r.height > 1), nome = `"${scritto.slice(0, 40)}" (${chi(e)})`;
    // fuori dal riquadro, o tagliato: si guarda ogni contenitore fino al piano
    let dentro = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }, puntini = false, scorrevole = false;
    for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.display === 'inline' || s.display === 'contents') continue;
      const b = a.getBoundingClientRect(), taglia = s.overflowX !== 'visible', scorre = /auto|scroll/.test(s.overflowY);
      if (taglia && (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none')) puntini = true;
      // un contenitore conta se il bordo si vede o se taglia: gli altri sono solo impaginazione, e lì basta che nulla si sovrapponga
      const confine = taglia || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0 || !/, 0\)$/.test(s.backgroundColor);
      for (const r of righe) {
        if (puntini || !confine) break;
        if (r.right > b.right + 1 || r.left < b.left - 1) guasti.add(`esce di lato: ${nome} da ${chi(a)}, ${Math.round(Math.max(r.right - b.right, b.left - r.left))} px`);
        const aria = r.height * .16;   // il riquadro del carattere è più alto delle lettere
        if (!scorre && !scorrevole && a !== document.body && b.height && (r.bottom - aria > b.bottom + 1 || r.top + aria < b.top - 1)) guasti.add(`esce in altezza: ${nome} da ${chi(a)}`);
      }
      if (scorre) scorrevole = true;
      if (taglia) dentro = { left: Math.max(dentro.left, b.left), right: Math.min(dentro.right, b.right), top: Math.max(dentro.top, b.top), bottom: Math.min(dentro.bottom, b.bottom) };
      if (a === radice || s.position === 'fixed') break;
    }
    // parole spezzate a metà
    if (!puntini) for (const m of n.textContent.matchAll(/[\p{L}\d.,]+/gu)) {
      campo.setStart(n, m.index); campo.setEnd(n, m.index + m[0].length);
      const alti = [...campo.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top));
      if (alti.length > 1 && Math.max(...alti) - Math.min(...alti) > 4) guasti.add(`parola spezzata: "${m[0]}" in ${nome}`);
    }
    for (const r of righe) {
      const aria = r.height * .16, q = { left: Math.max(r.left, dentro.left), right: Math.min(r.right, dentro.right), top: Math.max(r.top + aria, dentro.top), bottom: Math.min(r.bottom - aria, dentro.bottom) };
      if (q.right - q.left > 1 && q.bottom - q.top > 1) pezzi.push({ ...q, n, e, nome, piano: piano(e) });
    }
  }
  for (const e of radice.querySelectorAll('svg.ic')) if (visibile(e)) {
    const r = e.getBoundingClientRect(), c = e.closest('.foglio-corpo'), b = c ? c.getBoundingClientRect() : { top: -Infinity, bottom: Infinity };   // nel foglio conta solo la parte a vista
    const alto = Math.max(r.top + 2, b.top), basso = Math.min(r.bottom - 2, b.bottom);
    if (basso > alto) pezzi.push({ left: r.left + 2, right: r.right - 2, top: alto, bottom: basso, n: e, e, nome: 'icona ' + chi(e.parentElement), piano: piano(e) });
  }
  for (let i = 0; i < pezzi.length; i++) for (let k = i + 1; k < pezzi.length; k++) {
    const a = pezzi[i], b = pezzi[k];
    if (a.n === b.n || a.piano !== b.piano) continue;
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (x > 1 && y > 1) guasti.add(`uno sopra l'altro: ${a.nome} e ${b.nome}, ${Math.round(x)}x${Math.round(y)} px`);
  }
  for (const e of radice.querySelectorAll('a, button, summary, input, select, textarea')) {
    if (!visibile(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 43.9 || r.height < 43.9) guasti.add(`bersaglio piccolo: ${chi(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (e.matches('input:not([type="date"]):not([type="range"]):not([type="search"])') && e.value && e.scrollWidth > e.clientWidth + 1 && e.inputMode) guasti.add('numero tagliato: ' + chi(e) + ' ' + e.value);
  }
  return [...guasti];
}
// I testi ingranditi dal telefono: tutti i caratteri crescono, in qualunque unità siano scritti; le misure dei riquadri no.
function ingrandisci(volte) {
  document.documentElement.style.fontSize = volte * 100 + '%';
  const cresci = regole => { for (const r of regole) { if (r.style && /px$/.test(r.style.fontSize) && !r.selectorText.includes('.fig-')) r.style.fontSize = parseFloat(r.style.fontSize) * volte + 'px'; if (r.cssRules) cresci(r.cssRules); } };
  for (const foglio of document.styleSheets) cresci(foglio.cssRules);
}

// Un paio di settimane di vita: pasti di ogni tipo, pesate, sedute. Nomi lunghi veri, inventati.
function semina() {
  const oggi = giorno(), lunedi = lunediDi(oggi);
  Object.assign(D.profilo, { sesso: 'F', eta: 41, altezza: 168, peso: 71.5 }); D.modificati.profilo = 1;
  D.percorso.inizio = piuGiorni(lunedi, -35);
  D.alimenti.push({ id: 'lungo', nome: 'Fiocchi di latte cremosi senza lattosio, magri', marca: 'Latteria di prova', per100: { kcal: 1234, p: 12.5, c: 113.4, g: 104.2, fibre: 10.5, sale: 1.2 }, porzione: 150, unita: null, reparto: 'latticini', fonte: 'tabella', tag: ['latticini', 'pesce'], nota: 'Una nota lunga abbastanza da andare a capo almeno una volta', modificato: 1 });
  D.combo.push({ id: 'lunga', nome: 'Pancake proteici con fiocchi di latte, frutti di bosco e granella di nocciole', tipo: 'colazione', ingredienti: [{ alimento: 'lungo', grammi: 187.5 }, ...D.alimenti.slice(0, 4).map(a => ({ alimento: a.id, grammi: 100 }))], stima: null, modificato: 1 });
  D.settimana = { ...D.settimana, mer: { ...D.settimana.mer, colazione: 'lunga' } };
  for (let i = 1; i < 34; i++) {
    const data = piuGiorni(oggi, -i), pasti = {};
    for (const p of PASTI_GIORNO) if (i % 7 !== 3) pasti[p] = fotografaPasto(D, data, p, p === 'cena' && i % 3 === 0 ? { stato: 'voci', voci: [{ nome: 'Pizza fuori', kcal: 1150, p: null, c: null, g: null, fonte: 'stima' }] } : p === 'spuntino2' && i % 4 === 0 ? { stato: 'saltato' } : { stato: 'piano', combo: D.settimana[giornoSettimana(data)][p] });
    D.giorni[data] = { pasti, allenamento: null, peso: i % 7 === 0 ? 71.5 - (34 - i) / 20 : null, vita: i % 14 === 0 ? 101.5 : null, modificato: 1 };
  }
  for (let i = 1; i < 6; i++) D.allenamenti.push({ id: 'a' + i, data: piuGiorni(oggi, -i * 3), seduta: i % 2 ? 'seduta-a' : 'seduta-b', previste: [], serie: ['squat-manubrio', 'panca-manubri', 'plank'].flatMap(e => [1, 2, 3].map(n => ({ esercizio: e, n, carico: e === 'plank' ? null : 112.5, rip: 12, riserva: e === 'plank' ? null : 5 }))), cardioMinuti: 25, modificato: 1 });
  D.percorso.modifiche = [{ data: piuGiorni(oggi, -20), cosa: 'fabbisogno', da: null, a: 2150 }, { data: piuGiorni(oggi, -9), cosa: 'extraAllenamento', da: 300, a: 250 }];
  salva(); disegna();
}

// Al posto del servizio dell'assistente: le risposte sono scritte qui, nessuna richiesta esce
function fingi() {
  const voce = (nome, grammi, kcal) => ({ nome, alimento: '', grammi, kcal, p: 10, c: kcal / 4 - 20, g: 40 / 9, fibre: null, sale: null });
  const risposte = {
    pasto: { nome: 'Pasta e insalata', come: 'Ho stimato le quantità dal diametro del piatto e dalle posate.', margine: 35, voci: [voce('Tagliatelle fresche ai funghi porcini', 1250, 400), voce('Insalata condita', 100, 120), voce('Voce impossibile', 10, 5000)] },
    settimana: { nome: 'Piano di gennaio', nota: 'Due litri di acqua al giorno: qui non hanno posto.', alimenti: [{ id: 'pane', nome: 'Pane integrale di prova', marca: '', per100: { kcal: 250, p: 9, c: 48, g: 1.5, fibre: 4, sale: null }, porzione: 50, unita: null, reparto: 'cereali-pane', tag: [], fonte: 'stima' }],
      combo: [{ id: 'toast', nome: 'Toast del piano con verdure di stagione', tipo: 'pranzo', ingredienti: [{ alimento: 'pane', grammi: 60 }], stima: null }, { id: 'rotta', nome: 'Combo rotta', tipo: 'cena', ingredienti: [{ alimento: 'non-esiste', grammi: 60 }], stima: null }],
      pasti: [...GIORNI_SETTIMANA.map(giorno => ({ giorno, pasto: 'pranzo', combo: 'toast' })), { giorno: 'lun', pasto: 'cena', combo: 'rotta' }] }
  };
  window.__risposta = 'pasto';
  window.fetch = async () => { if (!window.__risposta) throw new TypeError('rete'); return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(risposte[window.__risposta]) }], usage: { input_tokens: 150000, output_tokens: 20000 } }), { status: 200 }); };
}

for (const largo of LARGHI) for (const carattere of CARATTERI) for (const tema of TEMI) for (const dati of PACCHETTO ? ['esempio', 'pacchetto'] : ['esempio'])
  test(`tutte le schermate a ${largo} px, caratteri al ${carattere}%, tema ${tema}, dati ${dati}`, async () => {
    const contesto = await nuovoContesto({ viewport: { width: largo, height: 740 }, colorScheme: tema === 'scuro' ? 'dark' : 'light', reducedMotion: 'reduce', hasTouch: true, isMobile: true, acceptDownloads: true });
    const p = await contesto.newPage(), guasti = [], errori = [];
    p.on('pageerror', e => errori.push(String(e)));
    await p.clock.setFixedTime(ADESSO);
    await p.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' });
    await senzaAvvio(p);
    await p.evaluate(semina);
    if (dati === 'pacchetto') {
      await vai(p, 'impostazioni');
      const [scelta] = await Promise.all([p.waitForEvent('filechooser'), p.click('#importa-pacchetto')]);
      await scelta.setFiles(PACCHETTO);
      await finestraAperta(p); await p.click('#conferma-pacchetto'); await finestraChiusa(p);
      await finche(p, async () => await magazzinoStato());
      await p.evaluate(() => document.getElementById('avvisi').replaceChildren());
    }
    await p.evaluate(ingrandisci, carattere / 100);
    let conto = 0;
    const guarda = async nome => { if (process.env.DICE) console.error(Date.now() % 1e6, nome);
      await p.evaluate(() => { document.querySelectorAll('#vista details, dialog details').forEach(d => { d.open = true; }); });
      await pausa(20);
      for (const g of await p.evaluate(misura)) guasti.push(nome + ': ' + g);
      if (!IMMAGINI) return;
      const alto = await p.evaluate(() => { const c = document.querySelector('dialog[open] .foglio-corpo'); return Math.min(6000, c ? c.scrollHeight + 260 : document.documentElement.scrollHeight); });
      await p.setViewportSize({ width: largo, height: Math.max(740, alto) });
      await p.screenshot({ path: path.join(IMMAGINI, `${largo}-${carattere}-${tema}-${dati}-${String(++conto).padStart(2, '0')}-${nome.replace(/[^\w]+/g, '-')}.png`) });
      await p.setViewportSize({ width: largo, height: 740 });
    };
    const foglio = async (nome, apre, poi) => {
      await p.evaluate(apre); await finestraAperta(p); await guarda(nome);
      if (poi) { await p.evaluate(poi); await guarda(nome + ', poi'); }
      await p.evaluate(() => { for (const f of [...fogliAperti].reverse()) f.close(); }); await finestraChiusa(p);
    };
    const chiediAss = async (scopo, nome, arrivo) => {   // materiale, risposta, che cosa si vede
      await p.evaluate(s => { window.__risposta = s; assApri({ scopo: s, pasto: 'pranzo' }); }, scopo); await finestraAperta(p); await guarda(nome + ', materiale');
      await p.fill('#ass-parole', 'Circa 100 g di pasta, poco olio'); await p.click('#ass-invia');
      await finche(p, id => document.getElementById(id), arrivo); await guarda(nome + ', anteprima');
    };
    const chiudiFogli = async () => { await p.evaluate(() => { for (const f of [...fogliAperti].reverse()) f.close(); }); await finestraChiusa(p); await p.evaluate(() => document.getElementById('avvisi').replaceChildren()); };
    const tocca = id => p.evaluate(i => document.getElementById(i).click(), id);

    // Oggi
    await vai(p, ''); await guarda('oggi');
    await p.evaluate(() => { for (const x of ['colazione', 'spuntino1']) document.getElementById('oggi-segna-' + x).click(); document.getElementById('avvisi').replaceChildren(); }); await guarda('oggi, pasti segnati');
    for (const i of [-1, -2, -3, 2]) { await p.evaluate(n => oggiVai(piuGiorni(giorno(), n)), i); await guarda('oggi, giorno ' + i); }
    await p.evaluate(() => oggiVai(giorno()));
    for (const pasto of ['colazione', 'pranzo', 'cena']) await foglio('pasto ' + pasto, `document.getElementById('oggi-apri-${pasto}').click()`, `(document.getElementById('oggi-altre') || document.body).click()`);
    await foglio('a modo mio', () => { document.getElementById('oggi-apri-colazione').click(); document.getElementById('oggi-mio').click(); }, () => document.getElementById('oggi-aggiungi').click());
    await foglio('stima a occhio', () => { document.getElementById('oggi-apri-pranzo').click(); document.getElementById('oggi-stima').click(); }, () => { document.getElementById('oggi-salva-pasto').click(); document.getElementById('oggi-libera-nome').value = 'Tagliatelle ai funghi'; document.getElementById('oggi-salva-pasto').click(); });
    await foglio('misure', () => document.getElementById('oggi-misura').click(), () => { document.getElementById('oggi-peso').value = '1'; document.getElementById('oggi-salva-misure').click(); });
    // Cibo
    await vai(p, 'cibo');
    for (const g of await p.evaluate(() => GIORNI_SETTIMANA)) { await p.evaluate(n => { ciboGiorno = n; disegna(); }, g); if (['mer', 'sab', 'dom'].includes(g)) await guarda('cibo, ' + g); }
    await p.evaluate(() => { for (const x of ['cibo-tutti-alimenti', 'cibo-tutte-combo']) ciboTutti.add(x); ciboGiorno = ''; disegna(); }); await guarda('cibo, elenchi interi');
    for (const t of ['spuntino', 'pranzo', 'cena', 'libero']) { await tocca('cibo-tipo-' + t); await guarda('cibo, combo ' + t); }
    await foglio('scegli una combo', () => ciboScegliCombo('mer', 'colazione'));
    await foglio('nuovo alimento', () => ciboFoglioAlimento(ciboBozzaAlimento()), () => document.getElementById('cibo-salva').click());
    await foglio('alimento', () => ciboFoglioAlimento(ciboBozzaAlimento(trovaRecord(D.alimenti, 'lungo'))));
    await foglio('combo', () => ciboFoglioCombo(ciboBozzaCombo(trovaRecord(D.combo, 'lunga'))), () => { const c = document.getElementById('cibo-ingrediente'); c.value = 'a'; c.dispatchEvent(new Event('input', { bubbles: true })); });
    await foglio('alimento che manca', () => ciboFoglioCombo(ciboBozzaCombo({ tipo: 'cena' })), () => { const c = document.getElementById('cibo-ingrediente'); c.value = 'marmellata di castagne'; c.dispatchEvent(new Event('input', { bubbles: true })); });
    await foglio('alimento sopra una combo', () => { ciboFoglioCombo(ciboBozzaCombo({ tipo: 'cena' })); ciboFoglioAlimento(ciboBozzaAlimento(), () => {}); }, () => document.getElementById('cibo-salva-qui').click());
    await foglio('combo a stima', () => ciboFoglioCombo({ ...ciboBozzaCombo({ tipo: 'cena' }), fissa: true }), () => document.getElementById('cibo-salva').click());
    await foglio('istruzione', () => document.querySelector('[id^="cibo-leggi-"]').click());
    // Piani: settimane salvate, archivio, confronto
    await p.evaluate(() => { D = { ...D }; const id = nuovaSettimana(D, { nome: 'Piano della nutrizionista, primo trimestre', origine: 'professionista', nota: 'Una nota lunga abbastanza da andare a capo', giorni: { lun: { pranzo: vivi(D.combo).find(c => c.tipo === 'pranzo').id } } }); window.__piano = id; const via = nuovaSettimana(D, { nome: 'Settimana messa via', origine: 'importata', giorni: { mar: {} } }); archivia(D, 'settimane', via); archivia(D, 'combo', D.combo[1].id); salva(); disegna(); }); await guarda('cibo, piani e archivio');
    await foglio('settimana salvata', () => pianiFoglioSettimana(window.__piano));
    await foglio('settimana, nome', () => pianiFoglioNome(null), () => { document.getElementById('piani-nome').value = ''; document.getElementById('piani-conferma').click(); });
    await foglio('settimane a confronto', () => pianiFoglioConfronto(window.__piano));
    await foglio('fuori da ogni settimana', () => pianiFoglioOrfani());
    await foglio('svuota l\'archivio', () => pianiFoglioSvuota());
    // Assistente, con risposte finte
    await p.evaluate(fingi); await p.evaluate(() => { assCambia({ chiave: 'chiave-di-prova-lunga-quanto-basta' }); disegna(); }); await guarda('cibo, assistente acceso');
    await vai(p, ''); await foglio('pasto, da una foto', () => document.getElementById('oggi-apri-cena').click());
    await chiediAss('pasto', 'assistente, pasto', 'ass-voci');
    await p.click('#ass-combo'); await p.evaluate(() => { const c = document.querySelector('#ass-voci input'); c.value = '0'; c.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('ass-registra').click(); }); await guarda('assistente, pasto con un errore');
    await chiudiFogli();
    await chiediAss('settimana', 'assistente, piano', 'ass-esito'); await p.click('#ass-salva-settimana'); await finche(p, () => document.getElementById('ass-usa')); await guarda('assistente, piano salvato'); await chiudiFogli();
    await foglio('assistente, etichetta', () => assApri({ scopo: 'etichetta' }), () => document.getElementById('ass-invia').click());
    // Palestra: catalogo, registro rapido, sedute
    await vai(p, 'palestra'); await guarda('palestra');
    await p.click('#pal-cat-altri'); await p.click('#pal-cat-attrezzi'); await p.click('#pal-cat-gruppo-gambe'); await guarda('catalogo, filtri aperti');
    await p.fill('#pal-cat-cerca', 'zzz'); await guarda('catalogo, nessun risultato'); await p.fill('#pal-cat-cerca', ''); await p.click('#pal-cat-gruppo-gambe'); await p.click('#pal-cat-altri'); await guarda('catalogo intero');
    await p.evaluate(() => { D.allenamenti.push({ id: 'oggi', data: giorno(), seduta: 'libera', rapida: true, previste: [], segnaGiorno: false, cardioMinuti: 0, modificato: 2, serie: [1, 2, 3].map(n => ({ esercizio: 'squat-manubrio', n, carico: 112.5, rip: 14 + n, riserva: null })) }); salva(); disegna(); });
    for (const id of ['squat-manubrio', 'plank', 'estensioni-dietro-testa']) await foglio('registro rapido ' + id, `palRapido('${id}')`, () => { for (const c of document.querySelectorAll('dialog input')) c.value = ''; document.getElementById('pal-rapido-segna').click(); });
    await foglio('le sedute', () => palScegli(), () => document.getElementById('pal-modifica-seduta-a').click());
    await foglio('sostituire un esercizio', () => { palScegli(); document.getElementById('pal-modifica-seduta-a').click(); document.getElementById('pal-mod-cambia-hip-thrust').click(); });
    await foglio('aggiungere un esercizio', () => { palScegli(); document.getElementById('pal-modifica-seduta-a').click(); document.getElementById('pal-mod-aggiungi').click(); }, () => document.getElementById('pal-agg-attrezzi').click());
    await p.evaluate(() => { D = { ...D, sedute: cambiaSeduta(D.sedute, 'seduta-a', ['pressa', ...eserciziSeduta(D.sedute, 'seduta-a')], giorno()) }; D.sedute = cambiaSeduta(D.sedute, 'seduta-a', partenzaSeduta('seduta-a'), giorno()); salva(); });
    await foglio('sedute a settimana', () => palFoglioSedute());
    await foglio('versioni di una seduta', () => { palScegli(); document.getElementById('pal-modifica-seduta-a').click(); });
    await vai(p, 'palestra/svolta-oggi'); await guarda('seduta libera');
    for (const id of await p.evaluate(() => Object.values(ESERCIZI).filter(e => e.pronto).map(e => e.id))) { await vai(p, 'palestra/' + id); await pausa(80); await guarda('scheda ' + id); }
    await vai(p, 'palestra/svolta-a1'); await guarda('seduta svolta');
    await p.evaluate(() => palInizia('seduta-a', false)); await finche(p, () => document.getElementById('pal-fatta'));
    for (let i = 0; i < 7; i++) {
      await guarda('seduta, esercizio ' + (i + 1));
      if (i === 1) await foglio('termina la seduta', () => palFoglioTermina());
      if (i < 2 || i === 6) { await tocca('pal-fatta'); await guarda(`seduta, esercizio ${i + 1}, recupero`); }
      await tocca('pal-dopo');
    }
    await guarda('seduta, fine');
    await p.evaluate(() => { D.sedutaInCorso = null; salva(); });
    // Percorso
    await vai(p, 'percorso'); await guarda('percorso');
    for (const n of [1, 5, 6, 8]) await foglio('tappa ' + n, `percFoglioTappa(${n})`);
    await foglio('profilo', () => percFoglioProfilo(true), () => document.getElementById('perc-salva').click());
    for (const [nome, apre] of [['fabbisogno', () => percFoglioFabbisogno(giorno())], ['kcal in più', () => percFoglioExtra()], ['traguardo', () => percFoglioTraguardo()], ['inizio', () => percFoglioInizio()], ['esclusi', () => percFoglioEsclusi()], ['misura', () => document.querySelector('[id^="perc-misura-"]').click()]]) await foglio(nome, apre);
    await p.evaluate(() => { D.modificati.profilo = 0; Object.assign(D.profilo, PROFILO_NEUTRO); disegna(); }); await guarda('percorso, da impostare');
    // Impostazioni, Guida, avvisi, riquadri
    await vai(p, 'impostazioni'); await guarda('impostazioni');
    await p.selectOption('#ass-modello', ''); await guarda('impostazioni, modello a mano');
    await p.evaluate(() => { assCambia({ chiave: '' }); window.__risposta = ''; sincChiave = 'chiavediprova'; disegna(); }); await p.click('#ass-salva-chiave'); await guarda('impostazioni, assistente spento e Dropbox da collegare');
    for (const [nome, voce] of [['in pausa', { rinnovo: 'x', approvato: true, sospeso: true }], ['collegato', { rinnovo: 'x', approvato: true, ultima: ADESSO.getTime() }], ['da ricollegare', { scaduto: true }]]) { await p.evaluate(v => { sincMetti(v); sincRidisegna(); }, voce); await guarda('Dropbox, ' + nome); }
    await p.evaluate(() => { sincMetti({ rinnovo: 'x', approvato: true }); sincGuasto = 'rete'; sincRidisegna(); }); await guarda('Dropbox, senza rete');
    await foglio('Dropbox, prima unione', () => sincConferma('12 alimenti nuovi, 3 combo aggiornate, percorso')); await foglio('Dropbox, scollega', () => sincChiediScollega());
    await p.evaluate(() => { sincDimentica(); sincGuasto = null; sincChiave = ''; });
    await vai(p, 'guida'); await guarda('guida');
    await p.evaluate(() => { avviso('Modifiche non salvate', { azione: { testo: 'Riprendi', fai() {} } }); striscia('Non salvato: esporta una copia.', [{ testo: 'Esporta', fai() {} }, { testo: 'Riprova', fai() {} }], info('salvataggio')); }); await guarda('avviso e striscia');
    await p.evaluate(() => { togliStriscia(); document.getElementById('avvisi').replaceChildren(); });
    for (const s of ['', 'cibo', 'percorso', 'palestra', 'palestra/squat-manubrio', 'impostazioni']) {
      await vai(p, s);
      for (const chiave of await p.evaluate(() => [...document.querySelectorAll('#vista [data-i]')].map(b => b.dataset.i))) {
        await p.evaluate(c => { const b = document.querySelector(`#vista [data-i="${c}"]`); b.scrollIntoView({ block: 'center' }); b.click(); }, chiave);
        for (const g of await p.evaluate(misura)) guasti.push(`"i" ${chiave}: ` + g);
        await p.evaluate(() => chiudiInfo());
      }
    }
    await contesto.close();
    assert.deepEqual(errori, []);
    assert.deepEqual([...new Set(guasti)], []);
  });

// ---------- la barra bassa ----------
const VOCI = { oggi: 'Oggi', cibo: 'Cibo', palestra: 'Palestra', percorso: 'Percorso' };
const PAGINA = pathToFileURL(path.join(RADICE, 'index.html')).href;
const barra = p => p.evaluate(() => ({ titolo: document.getElementById('titolo').textContent, attive: [...document.querySelectorAll('#barra-bassa [aria-current]')].map(a => a.textContent), giorno: oggiGuardato() === giorno() }));
async function porta(p, voce, dove) {
  await p.click('#vai-' + voce);
  await finche(p, ([v, t]) => document.querySelector('#barra-bassa [aria-current]').textContent === t && document.getElementById('titolo').textContent === (v === 'oggi' ? VISTE[''].titolo : t), [voce, VOCI[voce]]).catch(() => assert.fail(dove + ': la voce ' + voce + ' non porta alla sua schermata'));
  if (voce === 'oggi') assert.equal((await barra(p)).giorno, true, dove + ': Oggi mostra il giorno di oggi');
}
async function telefono(indirizzo) {
  const contesto = await nuovoContesto({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  const p = await contesto.newPage();
  await p.goto(indirizzo, { waitUntil: 'domcontentloaded' });
  return { contesto, p };
}
for (const [come, indirizzo] of [['da un file', PAGINA], ['da un sito', INDIRIZZO]]) test(`barra bassa, app aperta ${come}: ogni voce porta alla sua schermata, sempre`, async () => {
  const { contesto, p } = await telefono(indirizzo);
  await p.mouse.click(5, 300); await senzaAvvio(p);
  // il difetto trovato: con un altro giorno a schermo l'indirizzo è già quello di Oggi, e il tocco non faceva nulla
  await p.click('#oggi-prima'); assert.equal((await barra(p)).giorno, false);
  await porta(p, 'oggi', 'da un\'altra settimana');
  await p.click('#oggi-g-lun'); await p.evaluate(() => scrollTo(0, 300)); await porta(p, 'oggi', 'da un altro giorno');
  assert.equal(await p.evaluate(() => scrollY), 0, 'e torna in cima');
  // fogli chiusi in tre modi, poi subito un'altra voce
  for (const [modo, chiudi] of [['Chiudi', () => p.click('.foglio-chiudi')], ['tocco fuori', () => p.mouse.click(180, 8)], ['Indietro', () => p.goBack()]]) for (const [schermata, apre] of [['cibo', '#cibo-pasto-lun-pranzo'], ['percorso', '#perc-imposta']]) {
    await porta(p, schermata, modo);
    if (schermata === 'cibo') await p.evaluate(() => { ciboGiorno = 'lun'; disegna(); });
    await p.click(apre); await finestraAperta(p);
    await chiudi(); await finche(p, () => !document.querySelector('dialog'));
    await porta(p, 'oggi', 'dopo ' + modo);
  }
  // sotto-pagine e seduta, con Indietro, ricarica e rotazione
  await vai(p, 'palestra/plank'); await porta(p, 'oggi', 'da una scheda'); await p.goBack(); await finche(p, () => location.hash === '#palestra/plank'); await porta(p, 'palestra', 'dalla sotto-pagina'); await porta(p, 'oggi', 'dopo Indietro');
  await p.evaluate(() => palInizia('seduta-a', false)); await finche(p, () => document.getElementById('barra-bassa').hidden);
  await p.reload({ waitUntil: 'domcontentloaded' }); await senzaAvvio(p);
  await p.click('#indietro'); await finche(p, () => !document.getElementById('barra-bassa').hidden); await porta(p, 'oggi', 'uscendo dalla seduta');
  await p.setViewportSize({ width: 640, height: 360 }); await porta(p, 'cibo', 'girato'); await porta(p, 'oggi', 'girato');
  // indirizzo e schermata che non vanno d'accordo, comunque sia successo
  await porta(p, 'cibo', '-'); await p.evaluate(() => history.replaceState(history.state, '', '#')); await porta(p, 'oggi', 'indirizzo già di Oggi, a schermo Cibo');
  await p.evaluate(() => addEventListener('hashchange', e => e.stopImmediatePropagation(), { capture: true })); await porta(p, 'cibo', 'senza hashchange');
  await contesto.close();
});
test('barra bassa dentro un visualizzatore che non lascia cambiare l\'indirizzo', async () => {
  // una pagina data: in una cornice isolata: niente archivio, niente service worker, niente cambio di indirizzo
  const { contesto, p: fuori } = await telefono(INDIRIZZO + 'versione.json'), pagina = fs.readFileSync(path.join(RADICE, 'index.html'), 'utf8');
  for (const forma of ['srcdoc', 'data']) {
    await fuori.setContent('<iframe sandbox="allow-scripts" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>');
    await fuori.evaluate(([f, t]) => { const c = document.querySelector('iframe'); if (f === 'srcdoc') c.srcdoc = t; else c.src = 'data:text/html;charset=utf-8,' + encodeURIComponent(t); }, [forma, pagina]);
    const p = await (await fuori.waitForSelector('iframe')).contentFrame();
    await finche(p, () => document.querySelector('#vista > *') && !document.documentElement.dataset.avvio);
    for (const v of ['cibo', 'oggi', 'palestra', 'oggi', 'percorso', 'cibo', 'oggi']) await porta(p, v, forma);
    await p.click('#vai-palestra'); await p.evaluate(() => vaiA('palestra/plank')); await finche(p, () => document.getElementById('titolo').textContent === 'Plank');
    await p.click('#indietro'); await finche(p, () => document.getElementById('titolo').textContent === 'Palestra');
    await porta(p, 'oggi', forma);
  }
  await contesto.close();
});

// ---------- icone ----------
test('icone: ogni nome usato esiste, si disegna, e da sola ha un\'etichetta', async () => {
  const sorgenti = fs.readdirSync(path.join(RADICE, 'src')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(RADICE, 'src', f), 'utf8')).join('\n');
  const usate = [...sorgenti.matchAll(/\bicona\('([^']+)'/g), ...sorgenti.matchAll(/\bpulsante\((?:'(?:\\.|[^'])*'), '([^']+)'/g)].map(m => m[1]);
  const { contesto, p } = await telefono(INDIRIZZO);
  await p.mouse.click(5, 300); await senzaAvvio(p);
  const esito = await p.evaluate(usate => ({
    mancano: [...new Set([...usate, ...Object.values(ICONE_SEZIONI), ...PASTI_GIORNO, ...REPARTI, ...FONTI_ALIMENTO, ...CIBO_TIPI.map(t => t[2]), 'gambe', 'polpacci', 'glutei', 'petto', 'schiena', 'spalle', 'braccia', 'addome', 'manubri', 'bilanciere', 'cavi', 'sbarra', 'ruota', 'panca', 'macchina', 'corpo libero',
      'assistente', 'fotocamera', 'archivio', 'ripristina', 'settimana', 'nuvola', 'sincronizza', 'importa', 'esporta', 'aggiungi', 'modifica'])].filter(n => !ICONE[n]),
    vuote: Object.keys(ICONE).filter(n => { const s = icona(n); document.body.append(s); const b = s.firstChild.getBBox(); s.remove(); return !(b.width + b.height > 4 && b.x >= 1 && b.y >= 1 && b.x + b.width <= 23 && b.y + b.height <= 23); }),
    etichetta: [icona('cestino').getAttribute('aria-hidden'), icona('cestino', 'Elimina').getAttribute('role'), icona('cestino', 'Elimina').getAttribute('aria-label')]
  }), usate);
  assert.deepEqual(esito, { mancano: [], vuote: [], etichetta: ['true', 'img', 'Elimina'] });
  for (const s of ['', 'cibo', 'palestra', 'palestra/plank', 'percorso', 'impostazioni']) {
    await vai(p, s);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('a, button')].filter(b => b.checkVisibility() && !b.textContent.trim() && !b.getAttribute('aria-label')).map(b => b.outerHTML.slice(0, 80))), [], 'pulsanti senza nome in ' + s);
  }
  await contesto.close();
});
