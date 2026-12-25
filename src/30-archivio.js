// ARCHIVIO SUL DISPOSITIVO (Regola R10). Solo questo file legge e scrive i dati dell'app.
// Due promesse: ogni salvataggio dichiara il suo esito; dati salvati che non si leggono non vengono mai sovrascritti in silenzio.
// L'archivio è localStorage: basta per dati di testo. Le schede e le foto del pacchetto personale, più pesanti, stanno nel
// magazzino (32-magazzino.js).

const SCHEMA = 1;                                   // sale di uno ogni volta che cambia la forma dei dati
const CHIAVE_DATI = '{{NOME}}-dati';
const CHIAVE_DA_PARTE = '{{NOME}}-da-parte';        // qui finiscono, intatti, i dati che non si sono letti
const POSTI_DA_PARTE = [CHIAVE_DA_PARTE, CHIAVE_DA_PARTE + '-2'];   // due posti: un secondo incidente non cancella ciò che si è salvato dal primo
const CHIAVE_COPIA = '{{NOME}}-ultima-copia';       // quando è stata esportata l'ultima copia da questo dispositivo

// Il nome che l'app aveva prima. Le voci salvate allora le sposta il codice in testa alla pagina (00-pagina.html), il magazzino si sposta da sé
// (32-magazzino.js); qui restano ciò che non si è potuto spostare e i file: copie, pacchetti e importazioni di allora si aprono come quelli di adesso.
const NOME_DI_PRIMA = 'tappa';
const CHIAVE_DATI_PRIMA = NOME_DI_PRIMA + '-dati';
const POSTI_DI_PRIMA = [NOME_DI_PRIMA + '-da-parte', NOME_DI_PRIMA + '-da-parte-2'];   // le copie di allora che hanno trovato presi i due posti
// eTipo(file, 'pacchetto') -> true se è un 'bis-pacchetto', o uno con il nome di prima. Il tipo è parte del formato: non cambia con versione.json
const eTipo = (p, cosa) => eOggetto(p) && ['bis', NOME_DI_PRIMA].some(nome => p.tipo === nome + '-' + cosa);

// ---------- forma dei dati dell'app (docs/contratti.md, sezione D) ----------
// Il resto dell'app (Impostazioni, importazione, schede aperte insieme) conosce i dati solo attraverso queste funzioni:
// PREFERENZE, controlla, datiNuovi, riassuntoDati, unisciDati, novitaUnione. In più: vivi, togliEsempi.

// Preferenze: per ognuna i valori ammessi; il primo è il predefinito. Le prime tre sono della dotazione comune.
const PREFERENZE = {
  tema: ['auto', 'chiaro', 'scuro'],
  avvio: ['tempo', 'tocco', 'no'],
  aiuti: [true, false]
};

// Gli ambienti a scelta (docs/contratti.md, punto 65), scheda per scheda: null = nessuno, cioè l'identità di base. L'aspetto sta in 19-stile-ambienti.css e 53-ambienti.js.
const AMBIENTI = { cibo: [null, 'madia', 'maggese'], palestra: [null, 'ripresa'], percorso: [null, 'smalto'] };

const CHIAVI_GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const CAMPI_NUTRIENTI = ['kcal', 'p', 'c', 'g', 'fibre', 'sale'];

// Gli elenchi di record: campi con il loro valore di partenza, e le parole per dirlo a schermo (uno, tanti, desinenze).
const ELENCHI_DATI = {
  alimenti: { parole: ['alimento', 'alimenti', 'o', 'i'], campi: { marca: '', per100: null, porzione: 100, unita: null, reparto: 'altro', fonte: 'stima', tag: [] } },
  combo: { parole: ['combo', 'combo', 'a', 'e'], campi: { tipo: 'libero', ingredienti: [], stima: null } },
  sedute: { parole: ['seduta', 'sedute', 'a', 'e'], campi: { esercizi: [] } },
  allenamenti: { parole: ['allenamento', 'allenamenti', 'o', 'i'], campi: { seduta: null, serie: [], cardioMinuti: 0 } },
  settimane: { parole: ['settimana salvata', 'settimane salvate', 'a', 'e'], campi: { origine: 'mia', giorni: {}, nota: '' } }
};
// Da dove viene una settimana salvata. Un'origine che non si riconosce vale 'mia'.
const ORIGINI_SETTIMANA = ['mia', 'assistente', 'professionista', 'importata'];
// Le parti che non sono elenchi. Il momento della loro ultima modifica sta a parte, in dati.modificati: 0 = mai toccata.
const PARTI_DATI = { profilo: 'profilo', percorso: 'percorso', settimana: 'settimana tipo' };

const eOggetto = o => !!o && typeof o === 'object' && !Array.isArray(o);
const copiaDi = o => JSON.parse(JSON.stringify(o));
const vivi = elenco => elenco.filter(r => !r.eliminato);   // gli elenchi mostrati a schermo saltano gli eliminati
function pretendi(vero, motivo) { if (!vero) throw new Error(motivo); }

// un valore che manca resta null: a schermo è un trattino, non uno zero
function pienoNutrienti(v) { return { ...v, ...Object.fromEntries(CAMPI_NUTRIENTI.map(n => [n, Number.isFinite(v && v[n]) ? v[n] : null])) }; }

function controllaRecord(nome, r) {
  pretendi(eOggetto(r) && typeof r.id === 'string' && r.id, nome + ': record senza id');
  const partenza = ELENCHI_DATI[nome].campi, pieno = { ...copiaDi(partenza), ...r, modificato: Number(r.modificato) || 0 };
  for (const [campo, valore] of Object.entries(partenza)) {
    if (Array.isArray(valore)) pretendi(Array.isArray(pieno[campo]), `${nome}: "${campo}" non è un elenco`);
  }
  if (r.eliminato) return pieno;   // di un eliminato contano solo id e momento
  if (nome === 'allenamenti') pretendi(FORMA_DATA.test(r.data), 'allenamento senza data');
  else pretendi(typeof r.nome === 'string' && r.nome, nome + ': record senza nome');
  if (nome === 'alimenti') {
    pieno.per100 = pienoNutrienti(r.per100);
    if (!(pieno.porzione > 0)) pieno.porzione = partenza.porzione;
  }
  if (nome === 'combo') {
    for (const i of pieno.ingredienti) pretendi(eOggetto(i) && typeof i.alimento === 'string' && Number.isFinite(i.grammi), 'combo: ingrediente non valido');
    if (pieno.stima) pieno.stima = pienoNutrienti(pieno.stima);
  }
  if (nome === 'settimane') {
    pretendi(eOggetto(pieno.giorni) && Object.values(pieno.giorni).every(eOggetto), 'settimana salvata non valida');
    pieno.giorni = Object.fromEntries(CHIAVI_GIORNI.map(g => [g, { ...pieno.giorni[g] }]));
    if (!ORIGINI_SETTIMANA.includes(pieno.origine)) pieno.origine = 'mia';
  }
  if (nome === 'sedute' && !Array.isArray(pieno.versioni)) delete pieno.versioni;
  if (nome === 'sedute') for (const e of pieno.esercizi) pretendi(eOggetto(e) && typeof e.esercizio === 'string', 'seduta: esercizio non valido');
  if (nome === 'allenamenti') for (const s of pieno.serie) pretendi(eOggetto(s) && typeof s.esercizio === 'string', 'allenamento: serie non valida');
  return pieno;
}

// allenamento: true o false se lo ha detto chi usa l'app; null = non detto, e allora decide il calendario delle sedute
const FORMA_DATA = /^\d{4}-\d{2}-\d{2}$/;
function controllaGiorno(data, g) {
  pretendi(FORMA_DATA.test(data) && eOggetto(g), 'giorno non valido');
  const pieno = { pasti: {}, allenamento: null, peso: null, vita: null, ...g, modificato: Number(g.modificato) || 0 };
  pretendi(eOggetto(pieno.pasti), 'giorno senza pasti');
  for (const pasto of Object.values(pieno.pasti)) pretendi(eOggetto(pasto) && typeof pasto.stato === 'string' && (pasto.stato !== 'voci' || Array.isArray(pasto.voci) && pasto.voci.every(eOggetto)), 'pasto non valido');
  return pieno;
}

// controlla(dati) -> gli stessi dati, completi e in ordine. Lancia un errore se non sono dati che l'app può usare.
// Ciò che non conosce (un campo in più, scritto a mano o da una versione più nuova) lo conserva: non butta via nulla.
// Due record con lo stesso id diventano uno, il più recente. L'ordine dei campi non cambia rileggendo.
function controlla(d) {
  pretendi(eOggetto(d) && [...Object.keys(ELENCHI_DATI), 'giorni', ...Object.keys(PARTI_DATI)].some(parte => parte in d), 'forma non riconosciuta');
  const imp = { ...d.imp };
  for (const [nome, ammessi] of Object.entries(PREFERENZE)) if (!ammessi.includes(imp[nome])) imp[nome] = ammessi[0];
  imp.ambienti = { ...(eOggetto(imp.ambienti) ? imp.ambienti : {}) };
  for (const [scheda, ammessi] of Object.entries(AMBIENTI)) if (!ammessi.includes(imp.ambienti[scheda])) imp.ambienti[scheda] = null;
  const pieno = { ...d, schema: SCHEMA, imp, modificati: { ...d.modificati } };
  for (const parte of Object.keys(PARTI_DATI)) {
    pretendi(d[parte] === undefined || eOggetto(d[parte]), parte + ' non valido');
    pieno.modificati[parte] = Number(pieno.modificati[parte]) || 0;
  }
  pieno.profilo = { ...copiaDi(PROFILO_NEUTRO), ...d.profilo };
  pieno.percorso = { ...copiaDi(PERCORSO_PARTENZA), ...d.percorso };
  if (!FORMA_DATA.test(pieno.percorso.inizio)) pieno.percorso.inizio = giorno();   // chi non ha ancora un inizio parte da oggi
  pretendi(Array.isArray(pieno.percorso.esclusi), 'esclusi non è un elenco');
  const { modifiche } = pieno.percorso, seduta = d.sedutaInCorso;
  pretendi(modifiche === undefined || Array.isArray(modifiche) && modifiche.every(m => eOggetto(m) && FORMA_DATA.test(m.data) && typeof m.cosa === 'string'), 'storico non valido');
  pretendi(seduta === undefined || seduta === null || eOggetto(seduta) && FORMA_DATA.test(seduta.data) && [seduta.esercizi, seduta.serie].every(e => Array.isArray(e) && e.every(x => eOggetto(x) && typeof x.esercizio === 'string')), 'seduta in corso non valida');
  pieno.settimana = { ...d.settimana };
  for (const g of CHIAVI_GIORNI) {
    pretendi(pieno.settimana[g] === undefined || eOggetto(pieno.settimana[g]), 'settimana non valida');
    pieno.settimana[g] = { ...pieno.settimana[g] };
  }
  for (const nome of Object.keys(ELENCHI_DATI)) {
    pretendi(d[nome] === undefined || Array.isArray(d[nome]), nome + ' non è un elenco');
    pieno[nome] = unisci([], (d[nome] || []).map(r => controllaRecord(nome, r)));
  }
  // Dati di prima delle settimane salvate: quella in uso entra nell'elenco con il suo nome, così da subito non si può perdere.
  if (d.settimane === undefined && !settimanaVuota(pieno.settimana)) pieno.settimane = [primaSettimana(pieno)];
  pieno.settimanaInUso = d.settimane === undefined ? (pieno.settimane[0] || { id: null }).id : pieno.settimane.some(s => s.id === d.settimanaInUso) ? d.settimanaInUso : null;
  pretendi(d.giorni === undefined || eOggetto(d.giorni), 'registro non valido');
  pieno.giorni = Object.fromEntries(Object.entries(d.giorni || {}).map(([data, g]) => [data, controllaGiorno(data, g)]));
  return pieno;
}

// ---------- settimane, combo e alimenti che non si perdono (docs/contratti.md, punti 53 e 54) ----------
// Un record eliminato è in archivio: resta intero e si ripristina (31-piani.js). Chi svuota l'archivio lascia solo id, momento e
// "svuotato: true", perché l'altro dispositivo non lo riporti indietro.

const settimanaVuota = giorni => !Object.values(giorni || {}).some(g => Object.values(g || {}).some(Boolean));
// improntaSettimana(giorni) -> un testo uguale per due settimane con le stesse combo negli stessi posti
function improntaSettimana(giorni) {
  return CHIAVI_GIORNI.map(g => Object.entries((giorni || {})[g] || {}).filter(([, id]) => id).map(([pasto, id]) => pasto + '=' + id).sort().join()).join(';');
}
// codiceDi('testo') -> un codice breve, sempre lo stesso per lo stesso testo: due dispositivi danno così lo stesso id alla stessa cosa
function codiceDi(testo) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const x of testo) { a = Math.imul(a ^ x.codePointAt(0), 2654435761); b = Math.imul(b ^ x.codePointAt(0), 1597334677); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

// nomeSenzaData('Pane (25/12/2026, 2)') -> 'Pane'
const nomeSenzaData = nome => String(nome || '').replace(/ \(\d{2}\/\d{2}\/\d{4}(, \d+)?\)$/, '');
// nomeLibero(elenco, 'Pane', '2026-12-25') -> 'Pane' se in elenco nessuno si chiama così, altrimenti 'Pane (25/12/2026)', poi 'Pane (25/12/2026, 2)'
function nomeLibero(elenco, nome, data) {
  const preso = n => elenco.some(x => nomeUguale(x.nome, n)), base = nomeSenzaData(nome), quando = data.split('-').reverse().join('/');
  if (!preso(nome)) return nome;
  for (let n = 1; ; n++) { const prova = `${base} (${quando}${n > 1 ? ', ' + n : ''})`; if (!preso(prova)) return prova; }
}

// stessiValori('alimenti', mio, arrivato) -> true se dicono la stessa cosa: per 100 g un alimento; tipo, ingredienti e stima una combo; i posti
// una settimana. Un valore che chi arriva non conosce non è una differenza. Nome, porzione, reparto e fonte non contano.
function stessiValori(nome, mio, arrivato) {
  const pari = (a, b) => !a || !b ? !a === !b : CAMPI_NUTRIENTI.every(k => !Number.isFinite(b[k]) || a[k] === b[k]);
  if (nome === 'alimenti') return pari(mio.per100, arrivato.per100);
  if (nome === 'combo') return mio.tipo === arrivato.tipo && improntaCombo(mio) === improntaCombo(arrivato) && pari(mio.stima, arrivato.stima);
  return improntaSettimana(mio.giorni) === improntaSettimana(arrivato.giorni);
}
// chi può essere lo stesso elemento arrivato un'altra volta: stesso nome, anche con la data in coda, e per un alimento stessa marca
const stessaMarca = (a, b) => nomeUguale('m' + (a.marca || ''), 'm' + (b.marca || ''));
const omonimi = (nome, elenco, r) => vivi(elenco).filter(x => nomeUguale(nomeSenzaData(x.nome), nomeSenzaData(r.nome)) && (nome !== 'alimenti' || stessaMarca(x, r)));

const eSettimanaEsempio = giorni => improntaSettimana(giorni) === improntaSettimana(SETTIMANA_ESEMPIO);
function primaSettimana({ settimana, modificati }) {
  const giorni = copiaDi(settimana), comune = { ...ELENCHI_DATI.settimane.campi, giorni };
  return eSettimanaEsempio(settimana) ? { ...comune, id: 'es-settimana', nome: 'Settimana di esempio', origine: 'importata', esempio: true, modificato: 1 }
    : { ...comune, id: 'se-' + codiceDi(improntaSettimana(settimana)), nome: 'La mia settimana', modificato: modificati.settimana || 1 };
}

// un esempio ritoccato è di chi usa l'app
const origineDa = madre => madre && !madre.esempio && madre.origine || 'mia';
// conservaSettimana(dati, adesso) -> l'elenco delle settimane, con dentro quella in uso se nessuna salvata (archivio compreso) ha gli stessi posti.
function conservaSettimana(dati, adesso) {
  const { settimana, settimane } = dati, impronta = improntaSettimana(settimana);
  if (settimanaVuota(settimana) || settimane.some(s => !s.svuotato && improntaSettimana(s.giorni) === impronta)) return settimane;
  const madre = settimane.find(s => s.id === dati.settimanaInUso) || {}, base = 'se-' + codiceDi(impronta);
  let id = base;
  for (let n = 2; settimane.some(s => s.id === id); n++) id = base + '-' + n;
  return [...settimane, { ...ELENCHI_DATI.settimane.campi, id, nome: nomeLibero(vivi(settimane), madre.nome || 'La mia settimana', giorno(adesso)),
    origine: origineDa(madre), giorni: copiaDi(settimana), modificato: adesso }];
}

// Dopo un'unione una delle due settimane in uso non lo è più. Se dice qualcosa che quella rimasta non dice, non si butta:
// una settimana diversa entra fra le salvate; la stessa appena ritoccata (almeno metà dei posti uguali) va in archivio come "versione
// precedente", una sola per settimana, così sincronizzare spesso non riempie l'elenco.
function conservaPerdente(insieme, lato, sempre) {
  if (settimanaVuota(lato.settimana)) return insieme.settimane;
  const posti = giorni => CHIAVI_GIORNI.flatMap(g => Object.entries((giorni || {})[g] || {}).filter(([, id]) => id).map(([p, id]) => g + p + id));
  const suoi = posti(lato.settimana), rimasti = new Set(posti(insieme.settimana)), uguali = suoi.filter(p => rimasti.has(p)).length;
  if (uguali === suoi.length) return insieme.settimane;
  const quando = lato.modificati.settimana || 1, { settimane } = insieme, impronta = improntaSettimana(lato.settimana);
  if (settimane.some(s => s.svuotato && s.modificato >= quando && s.id.startsWith('se-' + codiceDi(impronta)))) return settimane;   // tolta apposta, dopo
  if (sempre || uguali < Math.max(suoi.length, rimasti.size) / 2) return conservaSettimana({ ...insieme, settimana: lato.settimana, settimanaInUso: lato.settimanaInUso }, quando);
  if (settimane.some(s => !s.svuotato && improntaSettimana(s.giorni) === impronta)) return settimane;
  const madre = settimane.find(s => s.id === lato.settimanaInUso) || {}, base = 'se-prima-' + (madre.id || 'nessuna').replace(/^se-prima-/, '');
  const c = settimane.find(s => s.id === base), id = c && !c.eliminato ? base + '-' + codiceDi(impronta) : base;   // se è stata ripristinata non si tocca
  return unisci(settimane, [{ ...ELENCHI_DATI.settimane.campi, id, nome: (madre.nome || 'La mia settimana').replace(/, versione precedente$/, '') + ', versione precedente',
    origine: origineDa(madre), giorni: copiaDi(lato.settimana), eliminato: true, modificato: quando }]);
}

// Lo stesso per alimenti e combo: quando due versioni dello stesso elemento hanno valori diversi resta la più recente, e l'altra va in archivio come
// "versione precedente", intera e ripristinabile. L'id viene dai valori: la stessa versione non entra due volte, nemmeno da due dispositivi, e una
// tolta svuotando l'archivio non torna. Fuori restano gli esempi mai toccati e le versioni precedenti già in archivio.
// versioniPrecedenti('combo', miei, altri) -> i record da aggiungere
const VERSIONE_PRECEDENTE = ', versione precedente';
function versioniPrecedenti(nome, miei, altri) {
  const loro = new Map((altri[nome] || []).map(r => [r.id, r])), escono = [];
  for (const mio of miei[nome] || []) {
    const altro = loro.get(mio.id);
    if (!altro) continue;
    const [resta, perde] = altro.modificato > mio.modificato ? [altro, mio] : [mio, altro];
    if (resta.svuotato || perde.svuotato || perde.esempio || !perde.nome || perde.eliminato && perde.id.includes('-prima-') || stessiValori(nome, resta, perde)) continue;
    const { id, nome: suo, eliminato: _e, modificato, ...valori } = perde, base = suo.endsWith(VERSIONE_PRECEDENTE) ? suo.slice(0, -VERSIONE_PRECEDENTE.length) : suo;
    escono.push({ ...valori, id: id + '-prima-' + codiceDi(JSON.stringify(nome === 'alimenti' ? valoriInFila(perde.per100) : [perde.tipo, improntaCombo(perde), valoriInFila(perde.stima)])), nome: base + VERSIONE_PRECEDENTE, eliminato: true, modificato });
  }
  return escono;
}
const valoriInFila = v => v ? CAMPI_NUTRIENTI.map(k => v[k] ?? null) : null;

// usatiNeiDati(dati) -> { combo, alimenti }: gli id che qualcuno nomina ancora (settimane anche in archivio, registro, combo anche in archivio)
function usatiNeiDati(dati) {
  const pasti = Object.values(dati.giorni).flatMap(g => Object.values(g.pasti));
  const combo = new Set([dati.settimana, ...dati.settimane.filter(s => !s.svuotato).map(s => s.giorni)].flatMap(s => Object.values(s || {}).flatMap(g => Object.values(g || {}))).concat(pasti.map(p => p.combo)).filter(Boolean));
  const alimenti = new Set([...dati.combo.filter(c => !c.svuotato).flatMap(c => c.ingredienti), ...pasti.flatMap(p => p.voci || [])].map(i => i.alimento).filter(Boolean));
  return { combo, alimenti };
}
// Un elemento svuotato qui ma ancora nominato dall'altra parte torna in archivio, intero: mai un buco.
function riprendiSvuotati(insieme, lati) {
  for (const nome of ['combo', 'alimenti']) {
    const usati = usatiNeiDati(insieme)[nome];
    insieme[nome] = insieme[nome].map(r => {
      const pieno = r.svuotato && usati.has(r.id) && lati.flatMap(l => l[nome] || []).find(x => x.id === r.id && !x.svuotato);
      return pieno ? { ...pieno, eliminato: true, modificato: r.modificato + 1 } : r;
    });
  }
}

// senzaSovrascrivere(miei, altri) -> ciò che porta un pacchetto, pronto per l'unione senza prendere il posto di nulla. Un alimento, una combo o una
// settimana che c'è già (stesso id o stesso nome) con gli stessi valori non entra due volte; con valori diversi entra come voce nuova, con la
// data in coda al nome, e ciò che nel pacchetto la nominava segue la voce nuova. Id sempre uguali: importare due volte non raddoppia.
function senzaSovrascrivere(miei, altri) {
  const verso = { alimenti: new Map(), combo: new Map(), settimane: new Map() }, dopo = { ...altri, adattato: true };
  const segui = (nome, id) => verso[nome].get(id) || id;
  const posti = giorni => Object.fromEntries(Object.entries(giorni || {}).map(([g, pasti]) => [g, Object.fromEntries(Object.entries(pasti).map(([p, id]) => [p, segui('combo', id)]))]));
  const riscrivi = { alimenti: r => r, combo: r => ({ ...r, ingredienti: r.ingredienti.map(i => ({ ...i, alimento: segui('alimenti', i.alimento) })) }), settimane: r => ({ ...r, giorni: posti(r.giorni) }) };
  for (const nome of Object.keys(verso)) {
    const entrano = dopo[nome] = [];
    for (const r of altri[nome] || []) {
      const mio = miei[nome].find(x => x.id === r.id);
      if (r.eliminato) { entrano.push(mio && !mio.svuotato ? { ...mio, eliminato: true, modificato: r.modificato } : r); continue; }
      const nuovo = riscrivi[nome](r), pari = x => stessiValori(nome, x, r) || stessiValori(nome, x, nuovo);
      if (mio && mio.svuotato) { entrano.push(nuovo); continue; }
      if (mio && pari(mio)) { if (mio.eliminato) entrano.push(nuovo); continue; }
      if (mio && mio.eliminato && r.modificato <= mio.modificato) continue;   // messo in archivio dopo: resta lì
      const simili = omonimi(nome, miei[nome], r), gemello = simili.find(pari);
      if (gemello) { verso[nome].set(r.id, gemello.id); continue; }
      const { id: _i, nome: _n, modificato: _m, ...valori } = nuovo, id = mio ? r.id + '-' + codiceDi(JSON.stringify(valori)) : r.id;
      const gia = mio && miei[nome].find(x => x.id === id);
      if (mio) verso[nome].set(r.id, id);
      if (gia && !gia.svuotato) continue;
      entrano.push({ ...nuovo, id, nome: nomeLibero([...simili, ...omonimi(nome, entrano, r)], r.nome, giorno()), modificato: gia ? Math.max(r.modificato, gia.modificato + 1) : r.modificato });
    }
  }
  return Object.assign(dopo, { settimana: posti(altri.settimana), settimanaInUso: segui('settimane', altri.settimanaInUso) });
}

// datiNuovi() -> i dati della prima apertura, con alimenti, combo e settimana di esempio (25-esempi.js).
// datiNuovi(false) -> senza esempi, per chi ricomincia (errore E14). I modelli di seduta non sono esempi: ci sono sempre.
function datiNuovi(conEsempi = true) {
  return controlla(copiaDi({
    profilo: PROFILO_NEUTRO, percorso: PERCORSO_PARTENZA, sedute: SEDUTE_MODELLO,
    alimenti: conEsempi ? ALIMENTI_ESEMPIO : [], combo: conEsempi ? COMBO_ESEMPIO : [], settimana: conEsempi ? SETTIMANA_ESEMPIO : {}
  }));
}

// riassuntoDati(dati) -> poche parole che dicono quanto c'è dentro: i giorni del registro, cioè ciò che non si può rifare
function riassuntoDati(dati) { return conta(vivi(Object.values(dati.giorni)).length, 'giorno segnato', 'giorni segnati'); }

// unisciDati(miei, altri) -> i due insieme: le preferenze restano le mie; elenchi record per record, registro giorno per giorno,
// profilo e percorso campo per campo (unisciPiano), settimana tipo per intero. Vince sempre la modifica più recente, a parità la mia.
// Un'eliminazione è una modifica. Un pacchetto (soloScritti) non sovrascrive alimenti, combo e settimane: senzaSovrascrivere.
// Ciò che perde con valori diversi si conserva in archivio: versioniPrecedenti e, per la settimana in uso, conservaPerdente. La seduta in corso resta la mia; se non ne ho, entra l'altra, a meno che sia già nel diario.
function unisciDati(miei, altri) {
  if (altri.soloScritti && !altri.adattato) altri = senzaSovrascrivere(miei, altri);
  const { soloScritti, adattato, ...resto } = altri, insieme = { ...resto, ...miei, modificati: { ...miei.modificati } };
  for (const nome of Object.keys(ELENCHI_DATI)) insieme[nome] = unisci(miei[nome] || [], altri[nome] || []);
  for (const nome of ['alimenti', 'combo']) insieme[nome] = unisci(insieme[nome], versioniPrecedenti(nome, miei, altri));
  insieme.sedute = unisciSedute(insieme.sedute, miei.sedute, altri.sedute);
  for (const parte of Object.keys(PARTI_DATI)) insieme.modificati[parte] = Math.max(miei.modificati[parte], altri.modificati[parte]);
  Object.assign(insieme, unisciPiano(miei, altri), unisciSettimana(miei, altri, insieme.combo));
  for (const lato of [miei, altri]) insieme.settimane = conservaPerdente(insieme, lato, soloScritti);
  const elenco = dati => Object.entries(fissaPiano(dati, insieme.settimana)).map(([id, g]) => ({ id, modificato: g.modificato, g }));
  insieme.giorni = Object.fromEntries(unisci(elenco(miei), elenco(altri)).map(({ id, g }) => [id, g]));
  riprendiSvuotati(insieme, [miei, altri]);
  if (!insieme.settimane.some(s => s.id === insieme.settimanaInUso)) insieme.settimanaInUso = null;
  const loro = altri.sedutaInCorso;
  if (!miei.sedutaInCorso && loro && !insieme.allenamenti.some(a => a.id === loro.id)) insieme.sedutaInCorso = loro;
  return insieme;
}

// Da quando vale un campo di profilo o percorso, come testo che si confronta: il giorno scritto nello storico, altrimenti quello
// dell'ultima modifica della parte. '' se è ancora il valore di partenza, che non deve mai vincere su una scelta. L'inizio messo
// dall'app alla prima apertura conta come valore di partenza: è scelto solo se lo dice lo storico, o il pacchetto che lo porta.
function valeDa(dati, parte, campo) {
  const valore = dati[parte][campo], riga = storicoDi(dati).filter(m => m.cosa === campo).at(-1);
  if (dati.soloScritti) return campo in dati[parte] ? giorno(dati.modificati[parte]) : '';
  if (riga && stessoValore(riga.a, valore)) return riga.data;
  if (campo === 'inizio' || stessoValore(valore, { ...PROFILO_NEUTRO, ...PERCORSO_PARTENZA }[campo])) return '';
  return giorno(dati.modificati[parte]);
}
const storicoDi = dati => [...(dati.percorso.modifiche || [])].sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);

// unisciPiano(miei, altri) -> { profilo, percorso }: nessun campo si perde, gli storici si sommano. Se fra due inizi nessuno è stato
// scelto a mano vale il più vecchio, così il percorso non riparte da capo su un dispositivo nuovo. Se l'unione cambia deficit,
// fabbisogno, extra, sedute o traguardo e nessuno dei due storici lo racconta, si aggiunge una riga con la data di oggi:
// gli obiettivi dei giorni passati restano quelli di allora.
function unisciPiano(miei, altri) {
  const uniti = {}, daSegnare = {};
  for (const parte of ['profilo', 'percorso']) {
    uniti[parte] = { ...altri[parte], ...miei[parte] };
    for (const campo of Object.keys(uniti[parte])) {
      const mio = miei[parte][campo], loro = altri[parte][campo];
      if (campo === 'modifiche' || !(campo in altri[parte]) || stessoValore(mio, loro)) continue;
      const da = valeDa(miei, parte, campo), a = valeDa(altri, parte, campo);
      const vinceLoro = da !== a ? a > da : campo === 'inizio' ? loro < mio : altri.modificati[parte] > miei.modificati[parte];
      if (vinceLoro) uniti[parte][campo] = loro;
      if (vinceLoro && (da || Object.keys(miei.giorni).length) && ['deficit', 'fabbisogno', 'extraAllenamento', 'sedute', 'traguardo'].includes(campo)) daSegnare[campo] = loro;
    }
  }
  if (!miei.percorso.modifiche && !altri.percorso.modifiche && !Object.keys(daSegnare).length) return uniti;
  // due righe per la stessa voce nello stesso giorno: resta la mia
  const righe = new Map([...storicoDi(altri), ...storicoDi(miei)].map(m => [m.data + ' ' + m.cosa, m]));
  uniti.percorso.modifiche = storicoDi({ percorso: { modifiche: [...righe.values()] } });
  for (const [campo, valore] of Object.entries(daSegnare)) {
    const ultima = uniti.percorso.modifiche.filter(m => m.cosa === campo).at(-1), parte = VOCI_PERCORSO[campo];
    if (ultima && stessoValore(ultima.a, valore)) continue;
    uniti[parte][campo] = miei[parte][campo];
    Object.assign(uniti, cambiaPercorso(uniti, { [campo]: valore }, giorno()));
  }
  return uniti;
}

// unisciSettimana -> { settimana, settimanaInUso }: la settimana tipo più recente, per intero, e l'id di quella da cui viene. Un giorno che non c'è (un pacchetto può portarne solo alcuni), o una settimana del tutto
// vuota, non cancella ciò che c'è dall'altra parte; non tornano però le combo eliminate.
function unisciSettimana(miei, altri, combo) {
  const [prima, seconda] = altri.modificati.settimana > miei.modificati.settimana ? [altri, miei] : [miei, altri], nuova = prima.settimana, vecchia = seconda.settimana;
  const via = new Set(combo.filter(c => c.eliminato).map(c => c.id)), vuota = !Object.values(nuova).some(g => Object.keys(g).length);
  const rimasti = g => Object.fromEntries(Object.entries(g || {}).filter(([, id]) => !via.has(id)));
  const settimana = Object.fromEntries(CHIAVI_GIORNI.map(g => [g, vuota || !nuova[g] ? rimasti(vecchia[g]) : nuova[g]]));
  const { settimanaInUso = seconda.settimanaInUso } = vuota ? seconda : prima;   // chi non lo dice (qualche pasto importato) non lo cambia
  return { settimana, settimanaInUso: settimanaInUso || null };
}

// novitaUnione(miei, altri) -> che cosa porterebbe l'unione, a parole: "2 alimenti nuovi, 1 combo aggiornata, profilo". Vuoto se non porta nulla.
function novitaUnione(miei, altri) {
  if (altri.soloScritti && !altri.adattato) altri = senzaSovrascrivere(miei, altri);
  const dette = [];
  const confronta = (mieiRecord, altriRecord, [uno, tanti, o, i]) => {
    const mie = new Map(mieiRecord.map(r => [r.id, r])), quanti = { nuov: 0, aggiornat: 0, eliminat: 0 };
    for (const r of altriRecord) {
      const mio = mie.get(r.id), avevo = mio && !mio.eliminato;
      if (mio && r.modificato <= mio.modificato) continue;
      if (!r.eliminato) quanti[avevo ? 'aggiornat' : 'nuov']++; else if (avevo) quanti.eliminat++;
    }
    for (const [come, n] of Object.entries(quanti)) if (n) dette.push(conta(n, `${uno} ${come}${o}`, `${tanti} ${come}${i}`));
  };
  for (const [nome, { parole }] of Object.entries(ELENCHI_DATI)) confronta(miei[nome] || [], altri[nome] || [], parole);
  const giorni = dati => Object.entries(dati.giorni).map(([id, g]) => ({ ...g, id }));
  confronta(giorni(miei), giorni(altri), ['giorno', 'giorni', 'o', 'i']);
  // le altre parti si dicono solo se l'unione le cambia davvero
  const uniti = unisciDati(miei, altri), diverso = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => !stessoValore(a[k], b[k]));
  const cambiati = diverso(miei.percorso, uniti.percorso), inizio = uniti.percorso.inizio;
  if (diverso(miei.profilo, uniti.profilo).length) dette.push(PARTI_DATI.profilo);
  if (cambiati.some(k => k !== 'inizio' && k !== 'modifiche')) dette.push(PARTI_DATI.percorso);
  if (cambiati.includes('inizio')) dette.push('inizio del percorso ' + inizio.split('-').reverse().join('/'));
  if (cambiati.join() === 'modifiche') dette.push('storico del piano');
  if (CHIAVI_GIORNI.some(g => diverso(miei.settimana[g], uniti.settimana[g]).length)) dette.push(PARTI_DATI.settimana);
  if (!miei.sedutaInCorso && uniti.sedutaInCorso) dette.push('una seduta in corso');
  // le versioni sostituite si contano solo se l'unione porta altro: da sole vogliono dire che le mie sono le più recenti
  const precedenti = ['alimenti', 'combo'].reduce((n, nome) => n + versioniPrecedenti(nome, miei, altri).filter(v => !(miei[nome] || []).some(x => x.id === v.id)).length, 0);
  if (dette.length && precedenti) dette.push(conta(precedenti, 'versione precedente in archivio', 'versioni precedenti in archivio'));
  return dette.join(', ');
}

// Un pasto segnato "come da piano" rimanda alla settimana tipo. Se la settimana cambia, il passato non deve cambiare con lei:
// fissaPiano(dati, nuova) -> i giorni, dove quei pasti nominano la combo di allora se la settimana nuova ne ha un'altra.
function fissaPiano(dati, nuova) {
  return Object.fromEntries(Object.entries(dati.giorni).map(([data, g]) => {
    const [a, m, d] = data.split('-').map(Number), chiave = CHIAVI_GIORNI[(new Date(a, m - 1, d).getDay() + 6) % 7], pasti = { ...g.pasti };
    for (const [pasto, p] of Object.entries(pasti)) {
      const allora = (dati.settimana[chiave] || {})[pasto];
      if (p.stato === 'piano' && !p.combo && allora && allora !== nuova[chiave][pasto]) pasti[pasto] = { ...p, combo: allora };
    }
    return [data, { ...g, pasti }];
  }));
}

// togliEsempi(dati) -> i dati senza alimenti, combo e settimana di esempio, che vanno in archivio, e senza i loro posti nella settimana tipo.
// Restano gli alimenti di esempio usati da una combo propria. Il registro continua a nominare ciò che è stato mangiato.
function togliEsempi(dati, adesso = Date.now()) {
  const via = r => ({ ...r, eliminato: true, modificato: adesso });
  const combo = dati.combo.map(c => c.esempio && !c.eliminato ? via(c) : c), vive = new Set(vivi(combo).map(c => c.id));
  const usati = new Set(vivi(combo).flatMap(c => c.ingredienti.map(i => i.alimento)));
  const alimenti = dati.alimenti.map(a => a.esempio && !a.eliminato && !usati.has(a.id) ? via(a) : a);
  const tolte = new Set(dati.combo.filter(c => !vive.has(c.id)).map(c => c.id)), settimana = { ...dati.settimana };
  let cambiata = false;
  for (const g of CHIAVI_GIORNI) settimana[g] = Object.fromEntries(Object.entries(settimana[g]).filter(([, id]) => { cambiata = cambiata || tolte.has(id); return !tolte.has(id); }));
  const settimane = dati.settimane.map(s => s.esempio && !s.eliminato ? via(s) : s), inUso = settimane.find(s => s.id === dati.settimanaInUso);
  return { ...dati, alimenti, combo, settimana, settimane, settimanaInUso: inUso && !inUso.eliminato ? inUso.id : null, giorni: fissaPiano(dati, settimana), modificati: { ...dati.modificati, settimana: cambiata ? adesso : dati.modificati.settimana } };
}
// quantiEsempi(dati) -> quanti ne toglierebbe
function quantiEsempi(dati) {
  const dopo = togliEsempi(dati);
  return ['alimenti', 'combo', 'settimane'].reduce((n, nome) => n + vivi(dati[nome]).length - vivi(dopo[nome]).length, 0);
}

// ---------- lettura e scrittura: DA TENERE ----------

let fermo = false;   // true quando i dati salvati non si leggono: finché resta true non si scrive nulla

// leggiArchivio() -> { esito, dati, ... }
//   'nuovo'        non c'era niente: dati di partenza
//   'ok'           dati letti
//   'illeggibile'  c'è qualcosa ma non si capisce. Resta dov'è; dati è null; in più:
//                    grezzo     il testo così com'è
//                    daParte    true solo se la copia messa da parte esiste davvero
//                    pieni      true se la copia non si è fatta perché i due posti tengono già dati di altri incidenti, che non si toccano
//                    piuNuovi   true se i dati sono stati scritti da una versione più nuova dell'app
//   'chiuso'       il browser non concede l'archivio (per esempio in certe finestre anonime)
function leggiArchivio() {
  let grezzo;
  try { grezzo = localStorage.getItem(CHIAVE_DATI) ?? localStorage.getItem(CHIAVE_DATI_PRIMA); }   // la voce di prima c'è solo se non si è potuta spostare
  catch (e) { return { esito: 'chiuso', dati: datiNuovi() }; }
  if (grezzo === null) return { esito: 'nuovo', dati: datiNuovi() };
  let piuNuovi = false;
  try {
    const letti = JSON.parse(grezzo);
    piuNuovi = !!letti && letti.schema > SCHEMA;   // scritti da una versione più nuova: non si provano nemmeno a usare
    if (!piuNuovi) return { esito: 'ok', dati: controlla(letti) };
  } catch (e) { /* il testo non si legge, oppure non ha la forma giusta */ }
  fermo = true;
  return { esito: 'illeggibile', dati: null, grezzo, piuNuovi, ...mettiDaParte(grezzo) };
}

// mettiDaParte(grezzo) -> { daParte, pieni }. Usa il primo posto libero, o quello che tiene già lo stesso testo; non sovrascrive mai una copia diversa.
function mettiDaParte(grezzo) {
  try {
    const posto = POSTI_DA_PARTE.find(k => localStorage.getItem(k) === grezzo) || POSTI_DA_PARTE.find(k => localStorage.getItem(k) === null);
    if (!posto) return { daParte: false, pieni: true };
    localStorage.setItem(posto, grezzo);
    return { daParte: localStorage.getItem(posto) === grezzo, pieni: false };
  } catch (e) { return { daParte: false, pieni: false }; }   // manca lo spazio: l'originale resta comunque intatto, e chi chiama sa che la copia non c'è
}

// salvaArchivio(dati) -> true se ha scritto, false se non ci è riuscito. Chi chiama deve guardare la risposta.
function salvaArchivio(dati) {
  if (fermo) return false;
  try { localStorage.setItem(CHIAVE_DATI, JSON.stringify(dati)); return true; }
  catch (e) { return false; }
}

// sbloccaArchivio(): solo dopo la scelta esplicita di ricominciare. La copia messa da parte resta.
function sbloccaArchivio() { fermo = false; }

// datiDaParte() -> [{ posto, grezzo }]: i due posti, più le copie rimaste con il nome di prima. togliDaParte(posto) ne libera uno, rimettiDaParte lo riempie di nuovo.
function datiDaParte() { try { return [...POSTI_DA_PARTE, ...POSTI_DI_PRIMA].map(posto => ({ posto, grezzo: localStorage.getItem(posto) })).filter(c => c.grezzo !== null); } catch (e) { return []; } }
function togliDaParte(posto) { try { localStorage.removeItem(posto); } catch (e) { /* resta dov'è */ } }

function rimettiDaParte(posto, grezzo) { try { if (localStorage.getItem(posto) === null) localStorage.setItem(posto, grezzo); else mettiDaParte(grezzo); } catch (e) { /* manca lo spazio */ } }

// Dati scritti ancora con il nome di prima da una scheda rimasta aperta: quando ci sono tutte e due le voci si uniscono, e la vecchia si
// toglie solo dopo che i dati uniti sono salvati. Se non si leggono, finiscono fra quelli messi da parte. unisciAvanzo(dati) -> i dati, uniti se serve.
function unisciAvanzo(dati) {
  try {
    const avanzo = localStorage.getItem(CHIAVE_DATI_PRIMA);
    if (avanzo === null || localStorage.getItem(CHIAVE_DATI) === null) return dati;
    let uniti = null;
    try { uniti = unisciDati(dati, controlla(JSON.parse(avanzo))); } catch (e) { /* si mettono da parte così come sono */ }
    if (uniti ? !salvaArchivio(uniti) : !mettiDaParte(avanzo).daParte) return dati;
    localStorage.removeItem(CHIAVE_DATI_PRIMA);
    return uniti || dati;
  } catch (e) { return dati; }
}

// ---------- promemoria della copia (B23): il momento dell'ultima esportazione vale per questo dispositivo, quindi sta fuori dai dati ----------
const GIORNI_COPIA = { registro: 7, attesa: 30 };   // si ricorda solo a chi ha almeno 7 giorni nel registro, e dopo 30 giorni dall'ultima copia
function segnaCopia(quando = Date.now()) { try { localStorage.setItem(CHIAVE_COPIA, String(quando)); } catch (e) { /* senza archivio non c'è nulla da ricordare */ } }
function ultimaCopia() { try { return Number(localStorage.getItem(CHIAVE_COPIA)) || null; } catch (e) { return null; } }
// copiaVecchia(dati) -> true se conviene esportarne una
function copiaVecchia(dati, adesso = Date.now()) {
  return vivi(Object.values(dati.giorni)).length >= GIORNI_COPIA.registro && adesso - (ultimaCopia() || 0) > GIORNI_COPIA.attesa * 86400000;
}

// ---------- copia di sicurezza e unione (Buona prassi B22, scheda S49) ----------

// pacchetto(dati) -> il testo del file .json da scaricare: si legge anche fuori dall'app
function pacchetto(dati, quando = new Date()) {
  return JSON.stringify({ app: '{{NOME}}', versione: '{{VERSIONE}}', esportato: quando.toISOString(), dati }, null, 2);
}

// apriPacchetto(testo) -> i dati contenuti, controllati. Se il file non va bene lancia un errore il cui messaggio dice perché,
// con parole da mostrare a schermo. Accetta anche i dati senza involucro, come il file scaricato dalla schermata di recupero.
function apriPacchetto(testo) {
  let p;
  try { p = JSON.parse(testo); } catch (e) { throw new Error('Questo file non si legge'); }
  if (p && p.app && p.app !== '{{NOME}}' && p.app !== NOME_DI_PRIMA) throw new Error('È la copia di un\'altra app');
  if (eTipo(p, 'pacchetto')) throw new Error('È un pacchetto personale');
  if (eOggetto(p) && p.tipo) throw new Error('Non è una copia: prova da Cibo');   // la risposta di un assistente ha la sua strada, con i suoi controlli
  const dati = p && p.app ? p.dati : p;
  if (dati && dati.schema > SCHEMA) throw new Error('Copia più nuova: aggiorna l\'app');
  try { return controlla(dati); } catch (e) { throw new Error('Questo file non è una copia'); }
}

// unisci(miei, altri) -> un elenco solo: a parità di id vince la modifica più recente, il resto si somma.
// Vale per qualsiasi elenco di oggetti con "id" e "modificato". Un eliminato resta in elenco con "eliminato: true", quindi vince anche lui se è più recente.
function unisci(miei, altri) {
  const tutti = new Map(miei.map(v => [v.id, v]));
  for (const v of altri) {
    const mio = tutti.get(v.id);
    if (!mio || v.modificato > mio.modificato) tutti.set(v.id, v);
  }
  return [...tutti.values()];
}
