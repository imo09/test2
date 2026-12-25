// Tutte le prove con un comando solo:   node prove/tutte.mjs
// Prima rifà la build, poi esegue in fila tutti i file prove/*.test.mjs: prima quelli senza browser, poi quelli a schermo.
// Per saltare le prove a schermo, che durano qualche minuto:   node prove/tutte.mjs --veloci
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const QUI = import.meta.dirname, RADICE = path.join(QUI, '..');
const esegui = (...argomenti) => spawnSync(process.execPath, argomenti, { cwd: RADICE, stdio: 'inherit' }).status;
const aSchermo = f => f.includes('schermo');

if (esegui('build.mjs') !== 0) process.exit(1);
const veloci = process.argv.includes('--veloci');
const file = fs.readdirSync(QUI).filter(f => f.endsWith('.test.mjs')).sort((a, b) => aSchermo(a) - aSchermo(b) || a.localeCompare(b))
  .filter(f => !veloci || !aSchermo(f)).map(f => path.join('prove', f));
if (veloci) console.log('ATTENZIONE: prove a schermo saltate.');
process.exit(esegui('--test', '--test-concurrency=1', ...file));
