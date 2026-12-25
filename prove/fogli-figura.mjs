// Fogli di controllo della figura: per ogni esercizio pronto un PNG con inizio, metà e fine di ogni fase e ogni errore, in chiaro e scuro.
// Uso: node prove/fogli-figura.mjs [cartella] [--esempi] [--solo id,id] [--misure]
//   --esempi  disegna anche gli scheletri di partenza scritti in docs/figura.md (esempio-<id>)
//   --solo    solo gli esercizi indicati; ne stampa anche i difetti
//   --misure  niente disegni: per ogni posa, angoli e punti in cm. Con --solo, per mettere a punto un esercizio
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { carica, leggi } from './carica.mjs';
import { FILE_FIGURA, STILI_FIGURA, esempiGuida } from './figura-comune.mjs';

const argomenti = process.argv.slice(2), quali = argomenti.includes('--solo') ? argomenti[argomenti.indexOf('--solo') + 1].split(',') : null, CARTELLA = argomenti.find((a, i) => !a.startsWith('--') && argomenti[i - 1] !== '--solo') || path.join(os.tmpdir(), 'tappa-fogli');
const prendi = carica(FILE_FIGURA()), F = prendi('Figura'), D = prendi('FiguraDisegno'), ANIMAZIONI = prendi('ANIMAZIONI');
let tutti = { ...ANIMAZIONI };
if (argomenti.includes('--esempi')) for (const [id, dati] of Object.entries(esempiGuida(prendi))) tutti['esempio-' + id] = dati;
if (quali) tutti = Object.fromEntries(quali.map(id => [id, tutti[id]]));

for (const [id, dati] of Object.entries(tutti)) if (!dati) { console.error('nessuna animazione: ' + id); process.exit(1); }
if (quali) for (const [id, dati] of Object.entries(tutti)) for (const d of prendi('controllaEsercizio')(dati)) console.log(`${id}: ${d.variante} / ${d.fase} / ${d.regola}: ${d.dettaglio}`);
if (argomenti.includes('--misure')) {
  const n = x => Math.round(x * 10) / 10;
  for (const [id, dati] of Object.entries(tutti)) for (const chiave of [undefined, ...(dati.errori || []).map(e => e.chiave)]) {
    const v = F.variante(dati, chiave), li = F.linea(v);
    for (const f of li.fasi) {
      const x = F.risolvi(v.dati, li.posa(f.fine - 1e-4));
      console.log(`\n${id} / ${v.chiave} / fine ${f.chiave}` + (x.guasti.length ? '  !! ' + x.guasti.join('; ') : ''));
      console.log('  angoli  ' + Object.entries(x.ang).filter(q => Math.abs(q[1]) >= 0.5).map(([k, q]) => `${k} ${Math.round(q)}`).join(', ') + `, tronco ${Math.round(x.dir.tilt)}, dorso ${Math.round(x.dir.tor)}`);
      console.log('  punti   ' + Object.entries(x.p).filter(([k]) => dati.asimmetrico || !k.endsWith('S')).map(([k, q]) => `${k} (${q.map(n).join(' ')})`).join(', '));
      const b = F.baricentro(v.dati, x); console.log(`  baricentro (${b.map(n).join(' ')})` + Object.values(x.mec.leve).map(l => `, leva ${n(l.gradi)} gradi, rullo a ${n(l.dove)} cm`).join(''));
    }
  }
  process.exit(0);
}

function riga(dati, chiave, vista) {
  const v = F.variante(dati, chiave, vista), li = F.linea(v), q = D.riquadro(dati, v.vista), giusta = chiave ? F.linea(F.variante(dati)) : null;
  const quadri = li.fasi.flatMap(f => [0, 0.5, 1].map(k => {
    const t = f.inizio + (f.fine - f.inizio) * (k === 1 ? 0.9999 : k);
    return `<figure><svg class="figura-svg" viewBox="${q.map(D.n).join(' ')}">${D.forme(li, t, q, giusta)}</svg><figcaption>${f.etichetta} ${['inizio', 'metà', 'fine'][k * 2]}</figcaption></figure>`;
  }));
  return `<h2 class="${chiave ? 'no' : 'ok'}">${chiave ? 'Errore: ' + v.errore.etichetta : 'Corretto' + (vista ? ', vista ' + vista : '')}</h2><div class="r">${quadri.join('')}</div>`;
}
const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
fs.mkdirSync(CARTELLA, { recursive: true });
const stile = (leggi('src/10-stile.css') + STILI_FIGURA.map(leggi).join('')).replace(/@font-face[^}]*\}/g, '');
for (const [id, dati] of Object.entries(tutti)) {
  const blocchi = [undefined, ...(dati.errori || []).map(e => e.chiave)].map(k => riga(dati, k)).concat([...new Set(Object.values(dati.passi || {}).map(x => x.vista))].filter(v => v && v !== dati.vista).map(v => riga(dati, undefined, v))).join('');
  for (const tema of ['chiaro', 'scuro']) {
    const p = await browser.newPage({ viewport: { width: 1700, height: 200 } });
    await p.setContent(`<!doctype html><html data-tema="${tema}"><style>${stile}body{padding:16px;background:var(--carta)}h2{font-size:17px;margin:10px 0 4px}.ok{color:var(--ok)}.no{color:var(--no)}.r{display:flex;gap:6px}figure{margin:0;flex:1 1 0;min-width:0}figcaption{font-size:12px;text-align:center}</style><body><h1>${id}</h1>${blocchi}</body></html>`);
    await p.screenshot({ path: path.join(CARTELLA, `${id}-${tema}.png`), fullPage: true });
    await p.close();
  }
  console.log(id);
}
await browser.close();
