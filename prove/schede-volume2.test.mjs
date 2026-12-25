// Prove delle schede di addome, gambe e polpacci: stesso formato di prove/schede.test.mjs, più il campo facoltativo "avvertenza".
import test from 'node:test';
import assert from 'node:assert/strict';
import { carica, leggi } from './carica.mjs';

const FILE = ['29-schede-addome.js', '29-schede-gambe.js', '29-schede-polpacci.js'];
const prima = JSON.parse(carica(['27-catalogo.js', '29-schede.js'])('JSON.stringify(Object.keys(SCHEDE))'));
const prendi = carica(['27-catalogo.js', '29-schede.js', ...FILE]);
const tutte = JSON.parse(prendi('JSON.stringify(SCHEDE)')), ESERCIZI = JSON.parse(prendi('JSON.stringify(ESERCIZI)'));
const SCHEDE = Object.fromEntries(Object.entries(tutte).filter(([id]) => !prima.includes(id)));
const ATTESE = ['crunch', 'reverse-crunch', 'sit-up', 'crunch-incrociato', 'reverse-crunch-incrociato', 'side-plank', 'ab-wheel', 'leg-raise', 'flessioni-anca-supino',
  'affondo', 'squat-bulgaro', 'stacco', 'step-up', 'hack-squat', 'pressa', 'leg-extension', 'stacco-gambe-tese', 'leg-curl', 'calf-seduto'];
const CHIAVE = /^[a-z]+(-[a-z]+)*$/;
const testoPieno = t => typeof t === 'string' && t.trim() === t && t.length > 0;

test('ci sono tutte e sole le 19 schede, e quelle di prima restano', () => {
  assert.deepEqual(Object.keys(SCHEDE).sort(), [...ATTESE].sort());
  for (const id of prima) assert.ok(id in tutte);
});

for (const [id, s] of Object.entries(SCHEDE)) {
  test(id + ': in catalogo', () => {
    const e = ESERCIZI[id];
    assert.ok(e, 'manca');
    assert.match(id, CHIAVE);
    assert.ok(testoPieno(e.nome) && testoPieno(e.attrezzo));
    assert.ok(['addome', 'gambe', 'polpacci'].includes(e.gruppo));
    assert.ok(['multi', 'mono', 'tenuta'].includes(e.tipo));
    assert.equal(e.pronto, false, 'senza animazione non è pronto');
  });

  test(id + ': formato', () => {
    assert.deepEqual(Object.keys(s).filter(k => k !== 'avvertenza').sort(), ['errori', 'muscoli', 'passi']);
    if ('avvertenza' in s) assert.ok(testoPieno(s.avvertenza) && s.avvertenza.length <= 110, 'avvertenza: una riga');
    assert.deepEqual(Object.keys(s.muscoli).sort(), ['principali', 'secondari']);
    assert.ok(s.muscoli.principali.length > 0);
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

  test(id + ': passi ed errori', () => {
    assert.ok(s.passi.length >= 4 && s.passi.length <= 6);
    const tipi = s.passi.map(p => p.tipo), passi = s.passi.map(p => p.chiave);
    assert.ok(tipi.includes('assetto') && tipi.includes('movimento'));
    assert.ok(tipi.lastIndexOf('assetto') < tipi.indexOf('movimento'));
    assert.ok(s.errori.length >= 2 && s.errori.length <= 4);
    for (const e of s.errori) assert.ok(passi.includes(e.passo), e.chiave + ' punta a ' + e.passo);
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
