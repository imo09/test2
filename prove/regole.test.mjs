// Regole di testo e di costruzione, controllate sul sorgente e sul risultato della build (scheda S72, Regole R7 e R11).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { RADICE, CONF, leggi } from './carica.mjs';

const TESTUALI = ['.js', '.mjs', '.css', '.html', '.md', '.json', '.webmanifest', '.svg', '.txt'];
function elenco(cartella) {
  const qui = path.join(RADICE, cartella);
  if (!fs.existsSync(qui)) return [];
  return fs.readdirSync(qui, { withFileTypes: true }).flatMap(v =>
    v.isDirectory() ? elenco(path.join(cartella, v.name)) : TESTUALI.includes(path.extname(v.name)) ? [path.join(cartella, v.name)] : []);
}
const RISULTATO = ['index.html', 'sw.js', 'manifest.webmanifest'];
const SORGENTE = [...elenco('src'), ...elenco('icone'), 'build.mjs', 'LEGGIMI.md'].filter(f => fs.existsSync(path.join(RADICE, f)));
const PROVE = elenco('prove'), DOCUMENTI = elenco('docs');
const RICETTE = elenco('../ricette');   // le schede delle ricette, quando stanno accanto a questa cartella
const righe = f => leggi(f).split('\n').map((riga, i) => ({ riga, dove: `${f}:${i + 1}` }));

test('nessuna lineetta lunga o media, nessun punto mediano', () => {
  const vietati = /[\u2012\u2013\u2014\u2015\u00b7]/;
  const trovati = [...SORGENTE, ...PROVE, ...DOCUMENTI, ...RICETTE, ...RISULTATO, 'versione.json'].flatMap(righe).filter(r => vietati.test(r.riga)).map(r => r.dove);
  assert.deepEqual(trovati, []);
});

test('il nome dello studio è sempre minuscolo', () => {
  const trovati = [...SORGENTE, ...PROVE, ...DOCUMENTI, ...RICETTE, ...RISULTATO, 'versione.json'].flatMap(righe)
    .filter(r => (r.riga.match(/nautargo/gi) || []).some(parola => parola !== 'nautargo')).map(r => r.dove);
  assert.deepEqual(trovati, []);
});

test('il nome dello studio è sempre in grassetto nei testi', () => {
  // forme ammesse: <b>...</b> nella pagina, el('b', ...) nel codice, **...** nei documenti; a parte, gli indirizzi dei siti
  const ammesse = /<b>nautargo<\/b>|el\('b', \{ testo: 'nautargo' \}\)|\*\*nautargo\*\*|\bnautargo\.com\b/g;
  const trovati = [...SORGENTE, ...DOCUMENTI, ...RICETTE, ...RISULTATO, 'versione.json'].flatMap(righe).filter(r => /nautargo/.test(r.riga.replace(ammesse, ''))).map(r => r.dove);
  assert.deepEqual(trovati, []);
  assert.ok(leggi('index.html').includes('<b>nautargo</b>'), 'la firma è nella schermata di avvio');
});

test('la versione è scritta a mano in un solo punto: versione.json', () => {
  const numero = new RegExp('(?<![\\d.])' + CONF.versione.replaceAll('.', '\\.') + '(?![\\d.])');   // il numero intero, non un pezzo di un altro numero
  const scritta = [...SORGENTE, ...PROVE, ...RICETTE].flatMap(righe).filter(r => numero.test(r.riga)).map(r => r.dove);
  assert.deepEqual(scritta, [], 'numero di versione trovato fuori da versione.json');
  // nel sorgente dell'app nessun numero a tre parti che somigli a una versione (le migliaia all'italiana, come 1.234.567, non contano)
  const numeri = elenco('src').flatMap(righe).filter(r => (r.riga.match(/\b\d+\.\d+\.\d+\b/g) || []).some(n => !/^\d{1,3}(\.\d{3})+$/.test(n))).map(r => r.dove);
  assert.deepEqual(numeri, []);
});

test('la build porta nome e versione in pagina, manifest e service worker', () => {
  const pagina = leggi('index.html'), sw = leggi('sw.js'), manifest = JSON.parse(leggi('manifest.webmanifest'));
  assert.ok(pagina.includes(`<title>${CONF.nome}</title>`));
  assert.ok(pagina.includes(`versione ${CONF.versione}</span>`), 'versione nella schermata di avvio');
  assert.ok(pagina.includes(`testo: 'versione ${CONF.versione}'`), 'versione in fondo alle Impostazioni');
  assert.equal(manifest.name, CONF.nome);
  assert.equal(manifest.version, CONF.versione);
  assert.match(sw, new RegExp(`const MEMORIA = '${CONF.nome}-${CONF.versione.replaceAll('.', '\\.')}-[0-9a-f]{8}';`), 'nome della memoria nel service worker');
  for (const f of RISULTATO) assert.equal(leggi(f).match(/\{\{[A-Z_]+\}\}/), null, f + ': segnaposto non sostituito');
});

test('il risultato è quello dei sorgenti di adesso', () => {
  // l'impronta nel service worker è calcolata sulla pagina: se non coincide, la build non è stata rifatta
  const attesa = createHash('sha256').update(fs.readFileSync(path.join(RADICE, 'index.html'))).digest('hex').slice(0, 8);
  assert.ok(leggi('sw.js').includes(`-${attesa}'`), 'rifai la build: node build.mjs');
});

// un nome, non una risorsa; poi le sole destinazioni dei contratti (punto 51) e la pagina del consenso di Dropbox, che si apre al posto dell'app
// La Console si mostra solo come collegamento che chi usa l'app tocca: la pagina non la chiama mai.
const LEGAMI = ["href: 'https://platform.claude.com'"];
const AMMESSI = ['http://www.w3.org/', 'https://api.anthropic.com', 'https://api.dropboxapi.com', 'https://content.dropboxapi.com', 'https://www.dropbox.com/oauth2/authorize'];
test('niente dalla rete: nessun indirizzo esterno e regola CSP nella pagina', () => {
  const esterni = [...elenco('src'), 'index.html', 'sw.js', 'manifest.webmanifest'].flatMap(righe)
    .filter(r => /https?:\/\/|\/\/[a-z0-9-]+\.[a-z]{2,}\//i.test([...LEGAMI, ...AMMESSI].reduce((riga, a) => riga.replaceAll(a, ''), r.riga))).map(r => r.dove);
  assert.deepEqual(esterni, []);
  const csp = leggi('index.html').match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.match(csp, /default-src 'none'/);
  assert.deepEqual(csp.match(/connect-src ([^;]+)/)[1].split(' ').sort(), ['https://api.anthropic.com', 'https://api.dropboxapi.com', 'https://content.dropboxapi.com'], 'le sole destinazioni');
  assert.equal((csp.match(/https?:/g) || []).length, 3, 'nessun\'altra fonte esterna');
  // chi chiama la rete: i due moduli dichiarati, e nessun altro
  const chiamano = elenco('src').filter(f => /(?<![\w.])fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\(/.test(leggi(f)) && !f.includes('servizio'));
  assert.deepEqual(chiamano.map(f => path.basename(f)).sort(), ['36-assistente.js', '38-dropbox.js']);
  assert.equal(/unsafe-inline|unsafe-eval|\*/.test(csp), false, 'la regola non ha aperture generiche');
  assert.equal((csp.match(/'sha256-/g) || []).length, 3, 'due script e uno stile, riconosciuti dalla loro impronta');
});

test('caratteri: quelli dichiarati sono tutti dentro la pagina, e ogni file ha la sua licenza', () => {
  const pagina = leggi('index.html'), facce = pagina.match(/@font-face \{[^}]*\}/g), licenze = leggi('font/OFL.txt') + leggi('font/LEGGIMI.txt');
  assert.deepEqual(facce.map(f => f.match(/font-family: "([^"]+)"; font-weight: (\d+)/).slice(1).join(' ')).sort(), ['Epilogue 400', 'Epilogue 600', 'Epilogue 800', 'Graduate 400', 'Overlock 900', 'Sansita 700', 'Young Serif 400']);
  for (const f of facce) assert.match(f, /src: url\(data:font\/woff2;base64,d09GMg[A-Za-z0-9+/=]+\) format\("woff2"\)/, 'un carattere vero, incorporato');   // d09GMg: la firma dei woff2
  assert.equal(/url\((?!data:)/.test(pagina.match(/<style>[\s\S]*<\/style>/)[0]), false, 'nessun altro indirizzo nello stile');
  const file = fs.readdirSync(path.join(RADICE, 'font')).filter(f => f.endsWith('.woff2'));
  assert.equal(file.length, facce.length, 'nessun file di troppo');
  for (const f of facce) assert.ok(licenze.split(f.match(/font-family: "([^"]+)"/)[1]).length > 2, 'nominato nell\'elenco e nella licenza');
});

test('i colori stanno solo nei temi: codice senza colori, barra di sistema e manifest uguali al fondo chiaro', () => {
  const fondo = leggi('src/10-stile.css').match(/--fondo:\s*(#[0-9A-Fa-f]{6})/)[1];
  for (const f of elenco('src').filter(f => f.endsWith('.js'))) assert.equal(leggi(f).match(/#[0-9A-Fa-f]{6}\b/), null, f);
  assert.deepEqual(leggi('src/00-pagina.html').match(/#[0-9A-Fa-f]{6}\b/g), [fondo]);
  const manifest = JSON.parse(leggi('manifest.webmanifest'));
  assert.equal(manifest.background_color, fondo);
  assert.equal(manifest.theme_color, fondo);
});

test('pagina in italiano, con le icone dichiarate presenti', () => {
  assert.match(leggi('index.html'), /<html lang="it">/);
  const manifest = JSON.parse(leggi('manifest.webmanifest'));
  for (const i of manifest.icons) assert.ok(fs.existsSync(path.join(RADICE, i.src)), i.src);
  // l'icona "maskable" è un file a parte, a tutto campo (errore E16)
  assert.equal(manifest.icons.filter(i => i.purpose === 'maskable').length, 1);
  for (const f of leggi('sw.js').match(/const FILE = \[([^\]]+)\]/)[1].split(',').map(s => s.trim().slice(1, -1)).filter(f => f !== './')) assert.ok(fs.existsSync(path.join(RADICE, f)), f);
});

// ---------- la repo è pubblica ----------

// tutti i file della cartella, tranne ciò che non si pubblica
function tutti(cartella = '.') {
  return fs.readdirSync(path.join(RADICE, cartella), { withFileTypes: true }).filter(v => !['.git', 'node_modules'].includes(v.name))
    .flatMap(v => v.isDirectory() ? tutti(path.join(cartella, v.name)) : [path.join(cartella, v.name)]);
}

test('nessuna immagine nella repo, fuori dalle icone dell\'app', () => {
  const fuori = tutti().filter(f => !f.startsWith('icone' + path.sep));
  assert.deepEqual(fuori.filter(f => /\.(png|jpe?g|webp|gif|avif|heic|bmp|tiff?|pdf)$/i.test(f)), [], 'file di immagini');
  // un'immagine dentro il testo: "data:image" seguito dal suo contenuto. Restano ammessi la parola nel codice che le controlla e i segnaposto di pochi caratteri delle prove
  const dentro = fuori.filter(f => TESTUALI.includes(path.extname(f))).flatMap(righe).filter(r => /data:image[^\s'"`)]{100,}/i.test(r.riga)).map(r => r.dove);
  assert.deepEqual(dentro, [], 'immagini incorporate');
});

// L'elenco sta fuori dalla repo, una voce per riga (# per le note). Dove: RISERVATI=/percorso, oppure accanto alla cartella dell'app.
// parolaRiservata(t) -> riga => true se ne contiene una; null se l'elenco non c'è, e allora la prova lo dice
function parolaRiservata(t) {
  const dove = process.env.RISERVATI || path.join(RADICE, '..', CONF.nome + '-riservati.txt');
  if (!fs.existsSync(dove)) { assert.ok(!process.env.RISERVATI, 'il file indicato da RISERVATI non c\'è'); t.diagnostic('elenco assente: controllate solo le immagini'); return null; }
  const voci = fs.readFileSync(dove, 'utf8').split('\n').map(v => v.trim()).filter(v => v && !v.startsWith('#'));
  const cerca = voci.map(v => new RegExp('(?<![\\p{L}\\d])' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d])', 'iu'));
  return riga => cerca.some(c => c.test(riga));
}
// si dice dove, non che cosa: anche il resoconto di una prova può finire in pubblico
test('nessuna parola riservata: marche, dati di persone', t => {
  const riservata = parolaRiservata(t);
  if (!riservata) return;
  // nella pagina costruita i caratteri incorporati sono lettere a caso: si saltano
  const senzaCaratteri = r => ({ ...r, riga: r.riga.replace(/base64,[A-Za-z0-9+/=]+/g, '') });
  const file = tutti().filter(f => TESTUALI.includes(path.extname(f)));
  assert.ok(file.includes('index.html'), 'anche la pagina costruita');
  assert.deepEqual(file.flatMap(righe).map(senzaCaratteri).filter(r => riservata(r.riga)).map(r => r.dove), []);
});

test('nessuna parola riservata nei messaggi dei commit non ancora pubblicati', t => {
  const riservata = parolaRiservata(t);
  if (!riservata) return;
  const git = spawnSync('git', ['log', '--format=%h%x00%B%x01', 'origin/main..HEAD'], { cwd: RADICE, encoding: 'utf8' });
  if (git.error || git.status !== 0) { t.skip('git o origin/main non ci sono'); return; }
  const commit = git.stdout.split('\x01').map(c => c.trim().split('\0')).filter(([codice]) => codice);
  assert.deepEqual(commit.filter(([, messaggio]) => riservata(messaggio)).map(([codice]) => codice), []);
});

test('nessun nome globale dichiarato in due file di src/', () => {
  // I file diventano un solo script. Due "function" con lo stesso nome non danno errore: vince l'ultima, in silenzio.
  // Le parole candidate si leggono dalle righe di dichiarazione; se sono davvero nomi del file lo dice il motore, che rifiuta di dichiararle un'altra volta.
  const dichiarato = (testo, nome) => { try { new vm.Script(testo + '\nlet ' + nome + ';'); return false; } catch (e) { return /already been declared/.test(e.message); } };
  const di = {};
  for (const f of fs.readdirSync(path.join(RADICE, 'src')).filter(f => f.endsWith('.js'))) {
    const testo = leggi('src/' + f), candidate = new Set([...testo.matchAll(/^(?:async )?(?:function\*?|const|let|var|class) .*/gm)].flatMap(m => m[0].match(/[\p{L}_$][\p{L}\d_$]*/gu)));
    for (const nome of candidate) { try { new vm.Script('let ' + nome + ';'); } catch (e) { continue; } if (dichiarato(testo, nome)) (di[nome] ||= []).push(f); }
  }
  assert.ok(Object.keys(di).length > 300 && di.finestra && di.fogliAperti, 'i nomi si leggono davvero');
  assert.deepEqual(Object.entries(di).filter(([, file]) => file.length > 1), []);
});
