// Prove del pacchetto personale (docs/contratti.md, sezione F): formati buoni e cattivi, e magazzino che non c'è.
// Tutto finto: nessun contenuto riservato entra nelle prove.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTORE_DATI, carica } from './carica.mjs';

const m = carica([...MOTORE_DATI, '32-magazzino.js', '34-pacchetto.js']);
const apri = p => m('apriPacchettoPersonale')(typeof p === 'string' ? p : JSON.stringify(p));
const motivo = p => { try { apri(p); } catch (e) { return e.message; } return 'accettato'; };
const piatto = v => JSON.parse(JSON.stringify(v));
const FOTO = 'data:image/webp;base64,UklGRg==';
const T = 1700000000000;
const BUONO = {
  tipo: 'bis-pacchetto', versione: 1, nome: 'Pacchetto di prova',
  dati: { profilo: { peso: 70 }, percorso: { sedute: 2 }, alimenti: [{ id: 'mela', nome: 'Mela', per100: { kcal: 50 }, modificato: T }], combo: [{ id: 'k', nome: 'Una mela', tipo: 'spuntino', ingredienti: [{ alimento: 'mela', grammi: 150 }] }], settimana: { lun: { spuntino1: 'k' } } },
  schede: { plank: { dettagli: [{ passo: 'appoggio', perche: 'Prova.', riferimenti: '' }], foto: [{ id: 'f1', passo: null, etichetta: 'neutra', didascalia: 'Finta', riferimenti: '' }] } },
  immagini: { f1: FOTO }
};

test('pacchetto buono: completo, controllato, con il suo contenuto a parole', () => {
  const p = apri(BUONO);
  assert.deepEqual([p.nome, m('contenutoPacchetto')(p), piatto(p.immagini)], ['Pacchetto di prova', '1 alimento, 1 combo, 1 scheda, 1 foto', { f1: FOTO }]);
  assert.deepEqual([piatto(p.schede.plank.teoria), p.dati.alimenti[0].porzione, p.dati.combo[0].modificato], [[], 100, 1]);
});

test('i dati del pacchetto entrano con l\'unione; ciò che manca nel file resta com\'è, le modifiche fatte dopo restano', () => {
  const p = apri(BUONO), miei = m('datiNuovi')(false), unisci = m('unisciDati');
  miei.percorso.inizio = '2026-01-05';
  miei.settimana.mar = { pranzo: 'mia' };
  assert.equal(m('novitaUnione')(miei, p.dati), '1 alimento nuovo, 1 combo nuova, 1 settimana salvata nuova, profilo, percorso, settimana tipo');
  const u = unisci(miei, p.dati);
  assert.deepEqual([u.profilo.peso, u.profilo.altezza, u.percorso.sedute, u.percorso.inizio, u.settimana.lun.spuntino1, u.settimana.mar.pranzo, u.sedute.length],
    [70, miei.profilo.altezza, 2, '2026-01-05', 'k', 'mia', miei.sedute.length]);
  assert.deepEqual(piatto(m('controlla')(piatto(u))), piatto(u), 'il risultato è una forma completa');
  assert.equal(m('novitaUnione')(u, p.dati), '', 'importarlo due volte non porta altro');
  u.profilo.peso = 68; u.modificati.profilo = T + 1;   // modifica fatta a mano dopo il pacchetto
  assert.equal(unisci(u, p.dati).profilo.peso, 68);
  const nuovo = apri({ ...BUONO, dati: { ...BUONO.dati, alimenti: [{ ...BUONO.dati.alimenti[0], modificato: T + 2 }] } });
  assert.equal(m('novitaUnione')(u, nuovo.dati), 'profilo', 'un pacchetto più recente porta le sue novità, e si nomina solo ciò che cambia davvero');
});

test('un pacchetto non sovrascrive: valori diversi entrano come voci nuove, quelle dell\'app restano, due importazioni non raddoppiano', () => {
  const vivi = m('vivi'), unisci = m('unisciDati'), oggi = m('giorno')().split('-').reverse().join('/');
  const prima = unisci(m('datiNuovi')(false), apri(BUONO).dati);
  const altro = { ...BUONO, dati: { alimenti: [{ id: 'mela', nome: 'Mela', per100: { kcal: 60 }, modificato: T + 9 }], combo: [BUONO.dati.combo[0], { id: 'k2', nome: 'Due mele', tipo: 'spuntino', ingredienti: [{ alimento: 'mela', grammi: 300 }] }], settimana: { lun: { spuntino1: 'k2' } } } };
  assert.equal(m('novitaUnione')(prima, apri(altro).dati), '1 alimento nuovo, 1 combo nuova, 1 settimana salvata nuova, settimana tipo');
  let u = unisci(prima, apri(altro).dati);
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(piatto(vivi(u.alimenti).map(a => [a.nome, a.per100.kcal])), [['Mela', 50], [`Mela (${oggi})`, 60]]);
    assert.equal(u.combo.find(c => c.id === 'k').ingredienti[0].alimento, 'mela', 'la combo di prima usa ancora la mela di prima');
    assert.equal(u.combo.find(c => c.id === 'k2').ingredienti[0].alimento, u.alimenti[1].id, 'quella nuova usa la mela del suo pacchetto');
    assert.deepEqual([vivi(u.settimane).length, u.settimana.lun.spuntino1, u.adattato], [2, 'k2', undefined]);
    assert.equal(m('novitaUnione')(u, apri(altro).dati), '');
    u = unisci(u, apri(altro).dati);
  }
  // stesso nome ma un altro id: stessi valori non entrano, valori diversi sì
  const conNome = (id, kcal) => apri({ ...BUONO, dati: { alimenti: [{ id, nome: 'mela', per100: { kcal } }], combo: [{ id: 'c' + id, nome: 'Con ' + id, tipo: 'cena', ingredienti: [{ alimento: id, grammi: 10 }] }] } }).dati;
  const v = unisci(prima, conNome('x', 50)), w = unisci(prima, conNome('y', 70));
  assert.deepEqual([vivi(v.alimenti).length, v.combo.find(c => c.id === 'cx').ingredienti[0].alimento, vivi(w.alimenti).length], [1, 'mela', 2]);
});

test('la settimana del pacchetto entra anche fra le salvate, con il nome e l\'origine che porta', () => {
  assert.deepEqual(piatto(apri(BUONO).dati.settimane.map(s => [s.nome, s.origine])), [['Settimana del pacchetto', 'importata']]);
  const p = apri({ ...BUONO, dati: { combo: BUONO.dati.combo, settimane: [{ id: 'n', nome: 'Piano di prova', origine: 'professionista', giorni: { lun: { cena: 'k' } } }] } });
  const u = m('unisciDati')(m('datiNuovi')(), p.dati);
  assert.deepEqual([u.settimane.map(s => s.nome).join(), u.settimanaInUso], ['Settimana di esempio,Piano di prova', 'es-settimana'], 'senza "settimana" entra senza andare in uso');
});

test('un pacchetto più recente cambia il piano passando dallo storico; uno più vecchio non tocca ciò che è stato cambiato dopo', () => {
  const GIORNO = 86400000, oggi = m('giorno')(), fa = n => m('giorno')(new Date(Date.now() - n * GIORNO));
  let miei = m('datiNuovi')(false);
  miei = m('cambiaPercorso')(miei, { deficit: 0.18 }, fa(5));
  miei.modificati.percorso = Date.now() - 5 * GIORNO;
  const porta = quando => apri({ ...BUONO, dati: { percorso: { deficit: 0.1, sedute: 3 }, alimenti: [{ ...BUONO.dati.alimenti[0], modificato: quando }] } }).dati;
  const u = m('unisciDati')(miei, porta(Date.now()));
  assert.equal(u.percorso.deficit, 0.1);
  assert.deepEqual(piatto(u.percorso.modifiche), [{ data: fa(5), cosa: 'deficit', da: 0.15, a: 0.18 }, { data: oggi, cosa: 'deficit', da: 0.18, a: 0.1 }]);
  assert.equal(m('datiAllora')(u, fa(1)).percorso.deficit, 0.18, 'l\'obiettivo di ieri resta quello di ieri');
  assert.equal(m('novitaUnione')(miei, porta(Date.now())), '1 alimento nuovo, percorso');
  const v = m('unisciDati')(miei, porta(Date.now() - 20 * GIORNO));
  assert.deepEqual([v.percorso.deficit, v.percorso.modifiche.length], [0.18, 1]);
  assert.equal(m('novitaUnione')(miei, porta(Date.now() - 20 * GIORNO)), '1 alimento nuovo');
  assert.equal(u.soloScritti, undefined, 'nessun campo di servizio resta nei dati');
});

test('pacchetti parziali: ogni parte è facoltativa', () => {
  const base = { tipo: 'bis-pacchetto', versione: 1 };
  const p = apri(base);
  assert.deepEqual([p.nome, m('contenutoPacchetto')(p), m('novitaUnione')(m('datiNuovi')(), p.dati)], ['Pacchetto personale', 'nessun alimento, scheda o foto', '']);
  assert.equal(m('contenutoPacchetto')(apri({ ...base, schede: BUONO.schede })), '1 scheda');
  assert.equal(motivo({ ...base, dati: { combo: BUONO.dati.combo } }), 'accettato');
});

test('pacchetti cattivi: ognuno con il suo motivo, corto quanto un avviso', () => {
  const casi = [
    ['non sono dati', 'Questo file non si legge'], ['', 'Questo file non si legge'],
    ['null', 'Non è un pacchetto personale'], ['[]', 'Non è un pacchetto personale'], [{ ...BUONO, tipo: 'altro' }, 'Non è un pacchetto personale'], [{ ...BUONO, versione: undefined }, 'Non è un pacchetto personale'],
    [{ app: 'bis', dati: {} }, 'È una copia: usa Importa in Dati'],
    [{ ...BUONO, versione: 2 }, 'Pacchetto nuovo: aggiorna l\'app'],
    [{ ...BUONO, dati: 5 }, 'Pacchetto con dati non validi'], [{ ...BUONO, dati: { alimenti: [{ nome: 'senza id' }] } }, 'Pacchetto con dati non validi'], [{ ...BUONO, dati: { settimana: [] } }, 'Pacchetto con dati non validi'],
    [{ ...BUONO, schede: [] }, 'Pacchetto con schede non valide'], [{ ...BUONO, schede: { plank: { teoria: 'testo' } } }, 'Pacchetto con schede non valide'], [{ ...BUONO, schede: { plank: { foto: [{}] } } }, 'Pacchetto con schede non valide'],
    [{ ...BUONO, immagini: { f1: 'foto.webp' } }, 'Pacchetto con foto non valide'], [{ ...BUONO, immagini: { f1: 'data:image/svg+xml;base64,PHN2Zz4=' } }, 'Pacchetto con foto non valide'], [{ ...BUONO, immagini: [] }, 'Pacchetto con foto non valide']
  ];
  for (const [p, atteso] of casi) { assert.equal(motivo(p), atteso, JSON.stringify(p).slice(0, 80)); assert.ok(atteso.length <= 34, atteso); }
});

test('magazzino senza IndexedDB: nessuna eccezione, null a chi legge, false a chi scrive', async () => {
  const chiuso = { open() { throw new Error('negato'); } };
  for (const ambiente of [{}, { indexedDB: undefined }, { indexedDB: chiuso }]) {
    const q = carica(['32-magazzino.js'], ambiente);
    assert.deepEqual([await q('magazzinoDisponibile')(), await q('magazzinoMetti')(BUONO), await q('magazzinoScheda')('plank'), await q('magazzinoImmagine')('f1'), await q('magazzinoStato')(), await q('magazzinoTutto')(), await q('magazzinoSvuota')()],
      [false, false, null, null, null, null, false]);
  }
});
