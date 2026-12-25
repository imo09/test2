// MAGAZZINO: schede e foto del pacchetto personale, in IndexedDB (docs/contratti.md, punto 26).
// Tutte le funzioni restituiscono una promessa e non lanciano mai: se il browser non concede IndexedDB, chi legge riceve null
// e chi scrive riceve false. magazzinoDisponibile() dice se il magazzino c'è, così l'app può dichiararlo.
// Tre depositi: "schede" (per id esercizio), "immagini" (per id foto), "stato" (una voce sola, { nome }).

const DEPOSITI = ['schede', 'immagini', 'stato'];
let magazzinoAperto = null;   // la promessa dell'archivio aperto. Un'apertura fallita non si ricorda: la volta dopo si riprova

function apriMagazzino() {
  if (!magazzinoAperto) magazzinoAperto = new Promise((ok, no) => {
    const r = indexedDB.open('{{NOME}}-magazzino', 1);
    r.onupgradeneeded = () => { for (const d of DEPOSITI) r.result.createObjectStore(d); };
    r.onsuccess = () => {
      r.result.onclose = r.result.onversionchange = () => { r.result.close(); magazzinoAperto = null; };
      traslocaMagazzino(r.result).then(() => ok(r.result));
    };
    r.onerror = r.onblocked = () => no(r.error);
  }).catch(errore => { magazzinoAperto = null; throw errore; });
  return magazzinoAperto;
}

// Il magazzino con il nome di prima: schede e foto si copiano in una volta sola, si ricontano, e solo allora il vecchio si toglie. Se qualcosa va
// storto il vecchio resta e si riprova alla prossima apertura. Se qui c'è già un pacchetto vale questo. Non lancia mai.
async function traslocaMagazzino(nuovo) {
  const prima = NOME_DI_PRIMA + '-magazzino', attendi = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const conclusa = t => new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  const quanti = t => Promise.all(DEPOSITI.map(d => attendi(t.objectStore(d).count())));
  let vecchio = null;
  try {
    const r = indexedDB.open(prima, 1);
    r.onupgradeneeded = () => r.transaction.abort();   // non c'era: non lo si crea
    vecchio = await attendi(r);
    vecchio.onversionchange = () => vecchio.close();
    const di = vecchio.transaction(DEPOSITI, 'readonly'), letti = await Promise.all(DEPOSITI.map(async d => { const s = di.objectStore(d), [chiavi, valori] = await Promise.all([attendi(s.getAllKeys()), attendi(s.getAll())]); return chiavi.map((k, i) => [k, valori[i]]); }));
    if (!(await quanti(nuovo.transaction(DEPOSITI, 'readonly')))[2] && letti[2].length) {
      const a = nuovo.transaction(DEPOSITI, 'readwrite'), fine = conclusa(a);
      DEPOSITI.forEach((d, i) => { a.objectStore(d).clear(); for (const [k, v] of letti[i]) a.objectStore(d).put(v, k); });
      await fine;
      const arrivati = await quanti(nuovo.transaction(DEPOSITI, 'readonly'));
      if (arrivati.some((n, i) => n !== letti[i].length)) return;
    }
    vecchio.close(); vecchio = null;
    indexedDB.deleteDatabase(prima);
  } catch (e) { /* non c'era, o si riprova la prossima volta */ } finally { if (vecchio) vecchio.close(); }
}

// nelMagazzino('readonly', null, t => richiesta) -> il risultato della richiesta a operazione conclusa, oppure "altrimenti" se qualcosa va storto
async function nelMagazzino(modo, altrimenti, lavoro) {
  try {
    const archivio = await apriMagazzino();
    return await new Promise((ok, no) => {
      const t = archivio.transaction(DEPOSITI, modo);
      t.onerror = t.onabort = () => no(t.error);
      const richiesta = lavoro(t);
      t.oncomplete = () => ok(richiesta ? richiesta.result : true);
    });
  } catch (e) { return altrimenti; }
}

// magazzinoDisponibile() -> true o false
async function magazzinoDisponibile() { try { await apriMagazzino(); return true; } catch (e) { return false; } }

// magazzinoMetti(pacchetto) -> true se schede e foto sono al sicuro. Prende il posto del pacchetto di prima; se non riesce, quello di prima resta.
function magazzinoMetti(pacchetto) {
  return nelMagazzino('readwrite', false, t => {
    for (const d of DEPOSITI) t.objectStore(d).clear();
    for (const d of ['schede', 'immagini']) for (const [id, valore] of Object.entries(pacchetto[d] || {})) t.objectStore(d).put(valore, id);
    t.objectStore('stato').put({ nome: pacchetto.nome }, 'pacchetto');
  });
}

// magazzinoScheda('squat-manubrio') -> { dettagli, teoria, foto } oppure null
async function magazzinoScheda(idEsercizio) { return await nelMagazzino('readonly', null, t => t.objectStore('schede').get(idEsercizio)) || null; }

// magazzinoImmagine(idFoto) -> l'indirizzo "data:" da mettere in un elemento img, oppure null
async function magazzinoImmagine(idFoto) { return await nelMagazzino('readonly', null, t => t.objectStore('immagini').get(idFoto)) || null; }

// magazzinoStato() -> { nome, schede: 7, foto: 28 } oppure null se non c'è un pacchetto (o non c'è il magazzino)
async function magazzinoStato() {
  let schede, foto;
  const stato = await nelMagazzino('readonly', null, t => { schede = t.objectStore('schede').count(); foto = t.objectStore('immagini').count(); return t.objectStore('stato').get('pacchetto'); });
  return stato ? { nome: stato.nome, schede: schede.result, foto: foto.result } : null;
}

// magazzinoTutto() -> { nome, schede, immagini }, pronto per magazzinoMetti: serve ad "Annulla". Null se non c'è un pacchetto
async function magazzinoTutto() {
  const letti = {};
  const stato = await nelMagazzino('readonly', null, t => {
    for (const d of ['schede', 'immagini']) letti[d] = [t.objectStore(d).getAllKeys(), t.objectStore(d).getAll()];
    return t.objectStore('stato').get('pacchetto');
  });
  const insieme = ([chiavi, valori]) => Object.fromEntries(chiavi.result.map((k, i) => [k, valori.result[i]]));
  return stato ? { nome: stato.nome, schede: insieme(letti.schede), immagini: insieme(letti.immagini) } : null;
}

// magazzinoSvuota() -> true se è vuoto
function magazzinoSvuota() { return nelMagazzino('readwrite', false, t => { for (const d of DEPOSITI) t.objectStore(d).clear(); }); }
