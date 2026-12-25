// Banco delle prove a schermo: un browser vero guidato da Playwright, una copia della cartella servita da un piccolo
// server locale (il service worker non funziona da file://), e gli aiuti comuni. Lo usano schermo.test.mjs (dotazione
// comune) e ossatura-schermo.test.mjs (barra bassa, percorsi, pacchetto personale). La "pubblicazione di una versione nuova" è vera:
// nel banco si cambia versione.json e si rifà la build.
//
// Dove trovare Playwright e il browser, se non sono fra i pacchetti del progetto:
//   PLAYWRIGHT=/percorso/di/playwright/index.mjs   CHROME=/percorso/di/chrome   node prove/tutte.mjs
// Con IMMAGINI=/una/cartella i giri salvano alcune immagini delle schermate.
// Con SOLO=390-scuro si esegue un giro soltanto, mentre si lavora (il giro completo resta quello che conta).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { RADICE, CONF, leggi, carica, FILE_AIUTO } from './carica.mjs';

export const MISURE = [[320, 568], [360, 640], [390, 844], [1280, 800]];
export const TEMI = [['chiaro', 'light'], ['scuro', 'dark']];
export const NOME = CONF.nome, CHIAVE = NOME + '-dati', DA_PARTE = NOME + '-da-parte';
export const AIUTO = carica(FILE_AIUTO)('AIUTO');
const IMMAGINI = process.env.IMMAGINI, SOLO = process.env.SOLO;
const stile = leggi('src/10-stile.css');
export const ruolo = nome => ({ chiaro: stile.match(new RegExp(`:root \\{[^}]*--${nome}:\\s*(#\\w{6})`))[1], scuro: stile.match(new RegExp(`data-tema="scuro"\\] \\{[^}]*--${nome}:\\s*(#\\w{6})`))[1] });
export const rgb = esa => 'rgb(' + [1, 3, 5].map(i => parseInt(esa.slice(i, i + 2), 16)).join(', ') + ')';
export const pausa = ms => new Promise(ok => setTimeout(ok, ms));

// ---------- Playwright e browser ----------
async function trovaPlaywright() {
  // nell'ordine: il percorso indicato, i pacchetti del progetto, una cartella di strumenti comune
  for (const dove of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
    try { return await import(dove); } catch (e) { /* si prova il prossimo */ }
  }
  throw new Error('Playwright non trovato: le prove a schermo NON sono state eseguite. Indica il percorso con PLAYWRIGHT=...');
}
const { chromium } = await trovaPlaywright();
const chrome = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-background-networking'] });

export const nuovoContesto = opzioni => browser.newContext(opzioni);   // per le prove che non fanno i giri comuni

// ---------- banco: copia della cartella, build vera, server locale ----------
const BANCO = fs.mkdtempSync(path.join(os.tmpdir(), NOME + '-banco-'));
for (const v of ['src', 'font', 'icone', 'build.mjs', 'versione.json']) fs.cpSync(path.join(RADICE, v), path.join(BANCO, v), { recursive: true });
let versione = CONF.versione, pubblicazioni = 0;
export const inLinea = () => versione;
export const prossimaVersione = largo => '9.' + largo + '.' + (++pubblicazioni);
// pubblica({ versione }) cambia il numero; pubblica({ ritocco }) cambia solo il contenuto, lasciando il numero com'è;
// pubblica({ daCapo: true }) rimette nel banco i sorgenti e la versione veri
export function pubblica({ versione: nuova, ritocco, daCapo } = {}) {
  if (daCapo) { fs.cpSync(path.join(RADICE, 'src'), path.join(BANCO, 'src'), { recursive: true }); nuova = CONF.versione; }
  if (nuova) { fs.writeFileSync(path.join(BANCO, 'versione.json'), JSON.stringify({ ...CONF, versione: nuova })); versione = nuova; }
  if (ritocco) fs.appendFileSync(path.join(BANCO, 'src', '90-avvio.js'), `\n// ${ritocco}\n`);
  const esito = spawnSync(process.execPath, [path.join(BANCO, 'build.mjs')], { encoding: 'utf8' });
  assert.equal(esito.status, 0, esito.stderr);
}
pubblica();
export const costruito = f => fs.readFileSync(path.join(BANCO, f), 'utf8');
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((richiesta, risposta) => {
  let p = decodeURIComponent(new URL(richiesta.url, 'http://x').pathname);
  p = p.replace(/^\/cartella\//, '/');   // la stessa app anche sotto una cartella, per provare l'avviso sull'indirizzo condiviso
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(BANCO, path.normalize(p));
  if (!f.startsWith(BANCO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { risposta.writeHead(404); risposta.end(); return; }
  // come un servizio di pagine statiche: il browser può tenersi una copia per dieci minuti (è la condizione dell'errore E1)
  risposta.writeHead(200, { 'Content-Type': TIPI[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
  risposta.end(fs.readFileSync(f));
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
export const INDIRIZZO = `http://localhost:${server.address().port}/`;
test.after(async () => { await browser.close(); server.close(); fs.rmSync(BANCO, { recursive: true, force: true }); });

// ---------- un giro per ogni misura e per ogni tema ----------
// giri('dotazione comune', async ({ t, p, contesto, ascolta, largo, alto, tema, schema, immagine }) => { ... })
export function giri(nome, corpo) {
  for (const [largo, alto] of MISURE) for (const [tema, schema] of TEMI) test(`${nome} a ${largo} x ${alto}, tema ${tema}`, { skip: SOLO && SOLO !== `${largo}-${tema}` }, async t => {
    pubblica({ daCapo: true });   // ogni giro parte dalla versione vera, in un browser pulito
    const contesto = await browser.newContext({ viewport: { width: largo, height: alto }, colorScheme: schema, acceptDownloads: true });
    await contesto.addInitScript(SPIA);
    const errori = [];
    const ascolta = p => { p.on('console', m => { if (m.type() === 'error') errori.push(m.text()); }); p.on('pageerror', e => errori.push(String(e))); return p; };
    const p = ascolta(await contesto.newPage());
    const immagine = async titolo => { if (IMMAGINI) await p.screenshot({ path: path.join(IMMAGINI, `${titolo}-${largo}-${tema}.png`) }); };
    await corpo({ t, p, contesto, ascolta, largo, alto, tema, schema, immagine });
    await contesto.close();
    assert.deepEqual(errori, [], 'errori in console');
  });
}

// ---------- aiuti ----------
// Spia messa in pagina prima di ogni altro codice: annota se la schermata di avvio è mai comparsa
// e se il tema era già deciso quando il corpo della pagina non esisteva ancora (cioè prima del primo disegno).
const SPIA = () => {
  window.__spia = { avvii: [], temaSenzaCorpo: null };
  new MutationObserver(() => {
    const r = document.documentElement;
    if (!r) return;
    if (r.dataset.avvio) window.__spia.avvii.push(r.dataset.avvio);
    if (r.dataset.tema && window.__spia.temaSenzaCorpo === null) window.__spia.temaSenzaCorpo = document.body === null;
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-avvio', 'data-tema'] });
};
// finche(p, funzione, argomento): aspetta che la funzione, eseguita nella pagina, dia un valore vero (regge anche le ricariche)
export async function finche(p, funzione, argomento, ms = 8000) {
  const fine = Date.now() + ms;
  for (;;) {
    try { const v = await p.evaluate(funzione, argomento); if (v) return v; } catch (e) { /* pagina in ricarica */ }
    if (Date.now() > fine) assert.fail('atteso troppo: ' + funzione);
    await pausa(60);
  }
}
export const avvio = p => p.evaluate(() => document.documentElement.dataset.avvio || null);
export const senzaAvvio = p => finche(p, () => !document.documentElement.dataset.avvio && document.querySelector('#vista > *'));
export async function apri(p) {   // apre l'app e salta la schermata di avvio
  await p.goto(INDIRIZZO, { waitUntil: 'domcontentloaded' });
  await p.mouse.click(5, 5);
  await senzaAvvio(p);
}
export async function nuovaSessione(p) {   // come chiudere e riaprire l'app: la schermata di avvio può tornare
  await p.evaluate(() => sessionStorage.clear());
  await p.reload({ waitUntil: 'domcontentloaded' });
}
export async function vai(p, percorso) {   // cambia schermata e apre tutte le sezioni
  await p.evaluate(h => { location.hash = h; }, percorso);
  await finche(p, h => location.hash === h && document.querySelector('#vista > *'), percorso === '' ? '' : '#' + percorso);
  await p.evaluate(() => document.querySelectorAll('#vista details').forEach(d => { d.open = true; }));
  await pausa(30);
}
export async function scarico(p, azione) {
  const [s] = await Promise.all([p.waitForEvent('download'), azione()]);
  return { nome: s.suggestedFilename(), testo: fs.readFileSync(await s.path(), 'utf8') };
}
export async function importa(p, testo, pulsante = '#importa') {
  const [scelta] = await Promise.all([p.waitForEvent('filechooser'), p.click(pulsante)]);
  await scelta.setFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(testo) });
}
// la finestra è chiusa del tutto quando è sparita e ha restituito il suo passo di cronologia
export const finestraChiusa = p => finche(p, () => !document.querySelector('dialog') && !(history.state && history.state.finestra));
export const finestraAperta = p => finche(p, () => document.querySelector('dialog[open]') && history.state && history.state.finestra);
// l'avviso che comincia con queste parole c'è, sta su una riga e non è troncato
export async function avvisoIntero(p, inizio) {
  const a = await finche(p, t => { const s = [...document.querySelectorAll('.avviso > span')].find(s => s.textContent.startsWith(t)); return s && { intero: s.scrollWidth <= s.clientWidth, alto: s.parentElement.getBoundingClientRect().height }; }, inizio);
  assert.deepEqual([a.intero, a.alto <= 56], [true, true], 'avviso "' + inizio + '" su una riga, non troncato');
}
export const svuotaAvvisi = p => p.evaluate(() => document.getElementById('avvisi').replaceChildren());
export const guasta = p => p.evaluate(() => { window.__metti = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('pieno', 'QuotaExceededError'); }; });
export const ripara = p => p.evaluate(() => { Storage.prototype.setItem = window.__metti; });

// composta(p, dove): la schermata com'è adesso rispetta le regole che valgono ovunque.
//   1. nessuno scorrimento laterale (R8): la pagina non è più larga dello schermo, nessun elemento esce dai bordi, nessuna scritta tagliata nei pulsanti
//   2. bersagli di almeno 44 px per tutto ciò che si tocca
//   3. testi leggibili (R6), misurati sui colori davvero a schermo: almeno 4,50 sul fondo che hanno dietro, senza trasparenze
//   4. nessuna didascalia fissa (R4): accanto ai controlli ci sono solo etichette, pulsanti e collegamenti; il resto lo spiega la "i"
export async function composta(p, dove) {
  await p.evaluate(() => Promise.all([...document.querySelectorAll('dialog')].flatMap(d => d.getAnimations()).map(a => a.finished.catch(() => {}))));   // un foglio che sale non si misura a metà strada
  const guasti = await p.evaluate(() => {
    const largo = document.documentElement.clientWidth, guasti = [];
    const visibile = e => { const r = e.getBoundingClientRect(); return r.width && r.height && e.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }); };
    const luce = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const colore = s => { const n = s.match(/[\d.]+/g).map(Number); return { c: n.slice(0, 3), a: n.length > 3 ? n[3] : 1 }; };
    if (document.documentElement.scrollWidth > largo) guasti.push('pagina larga ' + document.documentElement.scrollWidth);
    for (const e of document.querySelectorAll('body *')) {
      if (!visibile(e)) continue;
      const r = e.getBoundingClientRect(), chi = `${e.tagName}#${e.id}.${e.className}`;
      if (r.right > largo + 0.5 || r.left < -0.5) guasti.push(`fuori dai bordi: ${chi} da ${Math.round(r.left)} a ${Math.round(r.right)}`);
      if (e.matches('.btn, .segmenti button') && e.scrollWidth > e.clientWidth + 1) guasti.push('scritta tagliata: ' + e.textContent);
      if (e.matches('a, button, summary, input') && (r.width < 43.9 || r.height < 43.9)) guasti.push(`bersaglio piccolo: ${chi} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      let opaco = 1, fondo = null;
      for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); opaco *= +s.opacity; if (!fondo) { const f = colore(s.backgroundColor); if (f.a > 0) fondo = f; } }
      const testo = colore(getComputedStyle(e).color);
      const [chiaro, scuro] = [luce(testo.c), luce((fondo || { c: [255, 255, 255] }).c)].sort((a, b) => b - a), rapporto = (chiaro + 0.05) / (scuro + 0.05);
      if (opaco < 1 || testo.a < 1 || (fondo && fondo.a < 1) || rapporto < 4.5) guasti.push(`poco leggibile: "${e.textContent.trim().slice(0, 30)}" ${rapporto.toFixed(2)}${opaco < 1 ? ' con trasparenza' : ''}`);
      if (e.closest('.campo, .riga, .sezione-corpo, .modulo') && !e.closest('.etichetta, label, button, a, summary, li, .errore, .riquadro, .segmenti, [id^="guida-"]')) guasti.push('didascalia fissa: "' + e.textContent.trim().slice(0, 40) + '"');
    }
    return guasti;
  });
  assert.deepEqual(guasti, [], dove);
}
