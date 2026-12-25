// PACCHETTO PERSONALE: il file .json con ciò che non può stare in una repo pubblica (docs/contratti.md, sezione F).
// Qui solo lettura e controllo, senza pagina. I dati si uniscono con unisciDati, schede e foto vanno nel magazzino.

const FOTO_AMMESSE = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=\s]+$/;

// apriPacchettoPersonale(testo) -> { tipo, versione, nome, dati, schede, immagini }, controllato e completo.
// "dati" è pronto per unisciDati e novitaUnione: gli elenchi ci sono tutti; di profilo, percorso e settimana ci sono solo i campi scritti nel file. Se il file non va bene lancia un errore
// il cui messaggio dice perché, con parole da mostrare a schermo.
function apriPacchettoPersonale(testo) {
  let p;
  try { p = JSON.parse(testo); } catch (e) { throw new Error('Questo file non si legge'); }
  if (eOggetto(p) && p.app) throw new Error('È una copia: usa Importa in Dati');
  if (!eTipo(p, 'pacchetto') || !Number.isFinite(p.versione)) throw new Error('Non è un pacchetto personale');
  if (p.versione > 1) throw new Error('Pacchetto nuovo: aggiorna l\'app');
  const { dati = {}, schede = {}, immagini = {} } = p;
  const controllate = { ...p, nome: typeof p.nome === 'string' && p.nome ? p.nome : 'Pacchetto personale' };
  try { controllate.dati = datiDelPacchetto(dati); } catch (e) { throw new Error('Pacchetto con dati non validi'); }
  try {
    pretendi(eOggetto(schede), 'schede');
    controllate.schede = Object.fromEntries(Object.entries(schede).map(([id, s]) => [id, controllaApprofondimento(s)]));
  } catch (e) { throw new Error('Pacchetto con schede non valide'); }
  if (!eOggetto(immagini) || !Object.values(immagini).every(i => typeof i === 'string' && FOTO_AMMESSE.test(i))) throw new Error('Pacchetto con foto non valide');
  return { ...controllate, immagini };
}

function controllaApprofondimento(s) {
  pretendi(eOggetto(s), 'scheda');
  const piena = { ...s };
  for (const parte of ['dettagli', 'teoria', 'foto']) {
    piena[parte] = s[parte] === undefined ? [] : s[parte];
    pretendi(Array.isArray(piena[parte]) && piena[parte].every(eOggetto), parte);
  }
  pretendi(piena.foto.every(f => typeof f.id === 'string' && f.id), 'foto senza id');
  return piena;
}

// Il pacchetto non dice quando sono stati cambiati profilo, percorso e settimana: vale il momento più recente fra i suoi record,
// o 1 se non ne ha. Così vincono su ciò che qui non è mai stato toccato (0) e perdono contro le modifiche fatte dopo.
// Alimenti, combo e settimane non prendono mai il posto di quelli dell'app: con valori diversi entrano come voci nuove (senzaSovrascrivere, in 30-archivio.js).
// Un campo cambiato a mano dopo quel giorno resta com'è (unisciPiano, in 30-archivio.js). Un campo che manca (per esempio percorso.inizio, o un giorno della settimana) lascia quello che c'è già nell'app.
function datiDelPacchetto(dati) {
  pretendi(eOggetto(dati), 'dati');
  // La settimana del pacchetto entra anche fra le salvate. Un pacchetto può portarne altre, con il loro nome e la loro origine, in "settimane".
  const sua = { ...ELENCHI_DATI.settimane.campi, id: 'pacchetto', nome: 'Settimana del pacchetto', origine: 'importata', giorni: dati.settimana, modificato: 1 };
  const conSua = dati.settimane === undefined && eOggetto(dati.settimana) && !settimanaVuota(dati.settimana);
  if (conSua) sua.id = 'se-' + codiceDi(improntaSettimana(dati.settimana));
  const pieni = controlla({ ...dati, alimenti: dati.alimenti || [], settimane: conSua ? [sua] : dati.settimane || [], settimanaInUso: conSua ? sua.id : dati.settimanaInUso });
  for (const nome of Object.keys(ELENCHI_DATI)) for (const r of pieni[nome]) r.modificato = r.modificato || 1;
  const momento = Math.max(1, ...Object.keys(ELENCHI_DATI).flatMap(nome => pieni[nome].map(r => r.modificato)));
  for (const parte of Object.keys(PARTI_DATI)) {
    pieni.modificati[parte] = dati[parte] ? pieni.modificati[parte] || momento : 0;
    pieni[parte] = { ...dati[parte] };
  }
  pieni.soloScritti = true;   // ciò che è scritto nel file è stato voluto, anche quando è uguale al valore di partenza dell'app
  return pieni;
}

// contenutoPacchetto(pacchetto) -> "12 alimenti, 5 combo, 7 schede, 28 foto"
function contenutoPacchetto({ dati, schede, immagini }) {
  const quanti = [[vivi(dati.alimenti).length, 'alimento', 'alimenti'], [vivi(dati.combo).length, 'combo', 'combo'],
    [Object.keys(schede).length, 'scheda', 'schede'], [Object.keys(immagini).length, 'foto', 'foto']];
  return quanti.filter(([n]) => n).map(q => conta(...q)).join(', ') || 'nessun alimento, scheda o foto';
}
