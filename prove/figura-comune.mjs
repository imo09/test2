// Aiuti comuni a figura.test.mjs e fogli-figura.mjs: i file da caricare e gli scheletri di partenza scritti in docs/figura.md.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { RADICE, leggi } from './carica.mjs';

// Nello stesso ordine della build: prima le animazioni, poi le schede (29-schede.js per primo), che registrano gli altri esercizi in catalogo.
const nudo = f => f.replace(/\.js$/, '');
export const FILE_FIGURA = () => ['26-figura.js', '27-catalogo.js', ...fs.readdirSync(path.join(RADICE, 'src')).filter(f => /^(28-es-|29-schede).*\.js$/.test(f)).sort((a, b) => (nudo(a) < nudo(b) ? -1 : 1))];
export const STILI_FIGURA = ['src/12-stile-figura.css', 'src/12b-stile-figura-attrezzi.css'];
// I blocchi della guida che iniziano con registraEsercizio o registraAttrezzo sono dati veri: si eseguono, così la guida non può restare indietro.
export function esempiGuida(prendi) {
  const esempi = {}, registraAttrezzo = prendi('registraAttrezzo'), Figura = prendi('Figura');
  for (const m of leggi('docs/figura.md').matchAll(/```js\n(registra(?:Esercizio|Attrezzo)\([\s\S]*?)```/g))
    vm.runInNewContext(m[1], { registraAttrezzo: (t, d) => Figura.ATTREZZI[t] || registraAttrezzo(t, d), registraEsercizio: (id, dati) => { esempi[id] = dati; } });
  return esempi;
}
