// Prove delle schede essenziali: formato del contratto (punto 22), limiti di numero, legami fra errori e passi, regole dei testi.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carica, leggi, RADICE } from './carica.mjs';

// 29-schede.js dichiara SCHEDE e va caricato per primo; gli altri file (29-schede-<gruppo>.js) vi aggiungono le loro e registrano gli esercizi nel catalogo.
const ALTRI = fs.readdirSync(path.join(RADICE, 'src')).filter(f => /^29-schede-.*\.js$/.test(f)).sort();
const FILE = ['29-schede.js', ...ALTRI], BASE = ['27-catalogo.js', '29-schede.js'];
const idDi = file => JSON.parse(carica(file)('JSON.stringify(Object.keys(SCHEDE))'));
const prendi = carica([...BASE, ...ALTRI]);
const SCHEDE = JSON.parse(prendi('JSON.stringify(SCHEDE)')), ESERCIZI = JSON.parse(prendi('JSON.stringify(ESERCIZI)'));
const SEDUTA_A = ['squat-manubrio', 'panca-manubri', 'lat-machine', 'hip-thrust', 'alzate-laterali', 'curl-manubri', 'plank'];
const CHIAVE = /^[a-z]+(-[a-z]+)*$/;
const testoPieno = t => typeof t === 'string' && t.trim() === t && t.length > 0;

test('29-schede.js: tutte e sole le schede della seduta A', () => {
  assert.deepEqual(idDi(BASE).sort(), [...SEDUTA_A].sort());
});

test('id unici: nessun file riscrive la scheda di un altro', () => {
  // Object.assign sostituirebbe in silenzio: si contano le chiavi scritte a inizio riga nei sorgenti
  const scritti = FILE.flatMap(f => [...leggi('src/' + f).matchAll(/^  '([a-z-]+)': \{/gm)].map(m => m[1]));
  assert.deepEqual(scritti.filter((id, i) => scritti.indexOf(id) !== i), []);
  assert.deepEqual([...scritti].sort(), Object.keys(SCHEDE).sort());
});

test('ogni scheda ha il suo esercizio in catalogo, completo', () => {
  for (const id of Object.keys(SCHEDE)) {
    const e = ESERCIZI[id];
    assert.ok(e && e.id === id, id + ': non in catalogo');
    for (const campo of ['nome', 'gruppo', 'attrezzo']) assert.ok(testoPieno(e[campo]), id + ': ' + campo);
    assert.ok(['multi', 'mono', 'tenuta'].includes(e.tipo), id + ': tipo');
    assert.equal(typeof e.pronto, 'boolean', id + ': pronto');
  }
  const nomi = Object.values(ESERCIZI).map(e => e.nome);
  assert.equal(new Set(nomi).size, nomi.length, 'nomi doppi in catalogo');
});

for (const [id, s] of Object.entries(SCHEDE)) {
  test(id + ': formato', () => {
    assert.match(id, CHIAVE);
    assert.deepEqual(Object.keys(s).filter(k => k !== 'avvertenza').sort(), ['errori', 'muscoli', 'passi']);
    if ('avvertenza' in s) assert.ok(testoPieno(s.avvertenza) && s.avvertenza.length <= 140, 'avvertenza: una riga');
    assert.deepEqual(Object.keys(s.muscoli).sort(), ['principali', 'secondari']);
    assert.ok(s.muscoli.principali.length > 0, 'almeno un muscolo principale');
    for (const m of [...s.muscoli.principali, ...s.muscoli.secondari]) assert.ok(testoPieno(m));
    for (const p of s.passi) {
      assert.deepEqual(Object.keys(p).sort(), ['chiave', 'testo', 'tipo', 'titolo']);
      assert.ok(['assetto', 'movimento'].includes(p.tipo), p.chiave + ': tipo');
    }
    for (const e of s.errori) assert.deepEqual(Object.keys(e).sort(), ['chiave', 'passo', 'testo', 'titolo']);
    for (const v of [...s.passi, ...s.errori]) {
      assert.match(v.chiave, CHIAVE);
      assert.ok(testoPieno(v.titolo) && testoPieno(v.testo), v.chiave + ': testi');
      assert.ok(v.titolo.length <= 45, v.chiave + ': titolo troppo lungo');
      assert.ok(v.testo.length <= 140, v.chiave + ': testo troppo lungo (' + v.testo.length + ')');
    }
  });

  test(id + ': da 4 a 6 passi, prima l\'assetto poi il movimento', () => {
    assert.ok(s.passi.length >= 4 && s.passi.length <= 6);
    const tipi = s.passi.map(p => p.tipo);
    assert.ok(tipi.includes('assetto') && tipi.includes('movimento'));
    assert.ok(tipi.lastIndexOf('assetto') < tipi.indexOf('movimento'));
  });

  test(id + ': da 2 a 4 errori, ognuno su un passo esistente', () => {
    assert.ok(s.errori.length >= 2 && s.errori.length <= 4);
    const passi = s.passi.map(p => p.chiave);
    for (const e of s.errori) assert.ok(passi.includes(e.passo), e.chiave + ' punta a ' + e.passo);
  });

  test(id + ': chiavi senza doppioni', () => {
    const chiavi = [...s.passi, ...s.errori].map(v => v.chiave);
    assert.equal(new Set(chiavi).size, chiavi.length);
  });
}

test('testi: niente lineetta lunga, punto mediano, riferimenti di pagina o immagini', () => {
  const sorgente = FILE.map(f => leggi('src/' + f)).join('\n');
  assert.doesNotMatch(sorgente, /[\u2012-\u2015\u00b7\u2022\u2027\u22c5]/);
  assert.doesNotMatch(JSON.stringify(SCHEDE), /\bpp?\.\s*\d|\bpag|\bfig\.|\bvol\./i);
  assert.ok(!sorgente.includes('data:' + 'image'));
});
