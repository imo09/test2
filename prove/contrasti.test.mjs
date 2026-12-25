// Prova dei contrasti (Regola R6): legge i colori dai due blocchi dei temi in src/10-stile.css e misura le coppie dichiarate qui sotto.
// Soglie: 4,50 per i testi, 3,00 per segni e contorni dei controlli. Zero coppie sotto soglia, in tutti e due i temi.
// Chi cambia un colore o usa un ruolo su un fondo nuovo aggiorna questo elenco e rifà la prova.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RADICE, leggi } from './carica.mjs';

const TESTO = 4.5, SEGNO = 3;
const PIANI = ['fondo', 'carta', 'rialzo'];
const COPPIE = [
  // [ruolo, fondo su cui sta, soglia]
  ...PIANI.map(p => ['testo', p, TESTO]),
  ...PIANI.map(p => ['testo-2', p, TESTO]),
  ...PIANI.map(p => ['accento-testo', p, TESTO]),   // rimandi, pulsanti senza bordo, contorno dei controlli pieni d'accento
  ...PIANI.map(p => ['ok', p, TESTO]),
  ...PIANI.map(p => ['no', p, TESTO]),
  ['su-accento', 'accento', TESTO],                 // pulsante principale, segmento scelto, pallino dell'interruttore acceso
  ...['fig-arto', 'fig-bordo', 'fig-attrezzo'].map(r => [r, 'carta', SEGNO]),   // la figura animata
  ['fig-arto', 'fig-busto', SEGNO],
  ...PIANI.map(p => ['contorno', p, SEGNO])         // bordi di pulsanti, caselle, segmenti, interruttore; pallino spento
];

const CSS = leggi('src/10-stile.css');
const FOGLI_STILE = fs.readdirSync(path.join(RADICE, 'src')).filter(f => f.endsWith('.css')).sort();   // anche quelli delle schermate e della figura
const blocco = selettore => {
  const inizio = CSS.indexOf(selettore + ' {');
  assert.ok(inizio >= 0, 'in 10-stile.css manca il blocco ' + selettore);
  return CSS.slice(inizio, CSS.indexOf('}', inizio));
};
const ruoli = selettore => Object.fromEntries([...blocco(selettore).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const TEMI = { chiaro: ruoli(':root'), scuro: ruoli(':root[data-tema="scuro"]') };

const luce = esa => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(esa.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrasto = (a, b) => { const [chiaro, scuro] = [luce(a), luce(b)].sort((x, y) => y - x); return (chiaro + 0.05) / (scuro + 0.05); };
const it = n => n.toFixed(2).replace('.', ',');

test('i due temi hanno gli stessi ruoli, scritti come colori pieni', () => {
  assert.deepEqual(Object.keys(TEMI.chiaro).sort(), Object.keys(TEMI.scuro).sort());
  // un ruolo che rimanda a un'altra variabile sfugge alla misura (errore E3): ogni ruolo è un colore scritto per esteso
  for (const [tema, r] of Object.entries(TEMI)) for (const [nome, valore] of Object.entries(r)) assert.match(valore, /^#[0-9A-Fa-f]{6}$/, `${tema} --${nome}: ${valore}`);
});

// Misure, non colori: le scrive il codice o le dichiara il file che le usa.
const MISURE = new Set(['coperto', 'spessore', 'carattere', 'titoli', 'peso-titoli']);
const AMBIENTI_CSS = '19-stile-ambienti.css', RUOLI_AMBIENTE = ['accento', 'su-accento', 'accento-testo'];   // l'unico altro file che può scrivere dei colori, e solo questi tre ruoli
for (const f of FOGLI_STILE) test(`${f}: ogni variabile è un ruolo dichiarato, e fuori dai temi non ci sono colori scritti a mano`, () => {
  const testo = leggi('src/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of testo.matchAll(/var\(--([\w-]+)/g)) assert.ok(m[1] in TEMI.chiaro || MISURE.has(m[1]), 'ruolo non dichiarato: --' + m[1]);
  const togli = s => blocco(s).replace(/\/\*[\s\S]*?\*\//g, '');
  let fuori = f === '10-stile.css' ? testo.replace(togli(':root'), '').replace(togli(':root[data-tema="scuro"]'), '') : testo;
  if (f === AMBIENTI_CSS) fuori = fuori.replace(/^(?::root\[data-tema="scuro"\] )?\[data-ambiente="\w+"\] \{[^}]*\}$/gm, '');
  if (f !== '10-stile.css') assert.equal(/--[\w-]+\s*:/.test(fuori), false, 'i ruoli si dichiarano solo in 10-stile.css');
  assert.equal(/box-shadow\s*:(?!\s*0 0 0 )/.test(fuori), false, 'nessuna ombra: solo contorni');
  assert.deepEqual([...fuori.matchAll(/border-radius\s*:\s*([^;}]+)/g)].map(m => m[1].trim()).filter(v => v !== '50%' && v !== '0'), [], 'spigoli vivi: tondo è solo un punto');
  assert.equal(fuori.match(/#[0-9A-Fa-f]{3,8}\b/), null);
  // Un colore scritto con il nome (silver), con rgb() o reso tenue con la trasparenza sfuggirebbe alla misura.
  // Nelle proprietà che colorano si ammettono solo i ruoli, poche parole che non sono colori e il velo dichiarato qui.
  const OMBRE = ['rgb(0 0 0 / .55)'];   // il velo dietro la finestra
  const PAROLE = /^(none|transparent|currentColor|inherit|solid|dashed|inset|0|-?[\d.]+(px|%)?)$/;
  const guasti = [];
  for (const m of fuori.matchAll(/(?:^|[;{\s])(color|background|background-color|border(?:-\w+)*|outline|fill|stroke|box-shadow|caret-color|text-decoration(?:-color)?|accent-color)\s*:\s*([^;}]+)/g)) {
    let valore = m[2].replace(/var\(--[\w-]+\)/g, '').trim();
    for (const ombra of OMBRE) valore = valore.replace(ombra, '');
    if (/^border-(radius|width|style|collapse)/.test(m[1]) || m[1] === 'text-decoration' && /^(none|underline)$/.test(valore)) continue;
    for (const parola of valore.split(/[\s,]+/).filter(Boolean)) if (!PAROLE.test(parola)) guasti.push(`${m[1]}: ${m[2].trim()}`);
  }
  assert.deepEqual(guasti, [], 'colori scritti fuori dai ruoli');
  // trasparenze: solo tutto o niente (dissolvenze e segnaposto), mai un testo attenuato; nessun filtro sui colori
  for (const m of fuori.matchAll(/opacity\s*:\s*([^;}]+)/g)) assert.match(m[1].trim(), /^[01]$/, 'opacity: ' + m[1]);
  assert.equal(/[^-]filter\s*:|mix-blend-mode/.test(fuori), false, 'niente filtri');
});

// ---------- ambienti: l'accento di un'altra identità sui fondi di base ----------
const AMBIENTI = [...leggi('src/' + AMBIENTI_CSS).matchAll(/^(:root\[data-tema="scuro"\] )?\[data-ambiente="(\w+)"\] \{([^}]*)\}$/gm)]
  .map(([, scuro, nome, corpo]) => ({ nome, tema: scuro ? 'scuro' : 'chiaro', colori: Object.fromEntries([...corpo.matchAll(/--([\w-]+): (#[0-9A-Fa-f]{6});/g)].map(m => [m[1], m[2]])), altro: [...corpo.matchAll(/--([\w-]+):/g)].map(m => m[1]).filter(r => !RUOLI_AMBIENTE.includes(r)) }));
test('ambienti: quattro, nei due temi, e cambiano solo accento e titoli', () => {
  assert.deepEqual(AMBIENTI.map(a => a.nome + ' ' + a.tema).sort(), ['madia', 'maggese', 'ripresa', 'smalto'].flatMap(n => [n + ' chiaro', n + ' scuro']).sort());
  for (const a of AMBIENTI) { assert.deepEqual(Object.keys(a.colori), RUOLI_AMBIENTE, a.nome); assert.deepEqual(a.altro, a.tema === 'chiaro' ? ['titoli', 'peso-titoli'] : [], a.nome); }
});
for (const { nome, tema, colori } of AMBIENTI) for (const [sopra, sotto, fondo] of [...PIANI.map(p => ['accento-testo', p, TEMI[tema][p]]), ['su-accento', 'accento', colori.accento], ...PIANI.map(p => ['accento', p, TEMI[tema][p]])])
  test(`ambiente ${nome}, ${tema}: ${sopra} su ${sotto} almeno ${it(TESTO)}`, () => { const c = contrasto(colori[sopra], fondo); assert.ok(c >= TESTO, it(c)); });
