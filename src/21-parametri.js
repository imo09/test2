// PARAMETRI: tutte le soglie e i numeri dei motori, ognuno con la sua fonte. Nei file 22, 23 e 24 non ci sono soglie scritte a mano:
// restano solo le quantità di definizione (100 grammi, 7 giorni). Motore: non tocca la pagina (prove in prove/percorso.test.mjs).
//
// valore: numero, coppia { min, max } o piccolo oggetto     fonte: da dove viene, in parole da mostrare a chi usa l'app
// provvisorio: true se è una scelta dell'app o se la fonte non lo dice proprio così     nota: un'avvertenza da mostrare accanto al numero
// "Project Nutrition, p. 25" indica la pagina stampata del libro.
const FONTE_PROGRAMMA = 'scelta dell\'app: programma di partenza, con le indicazioni di ACSM 2009 per chi inizia (2-3 sedute, 8-12 ripetizioni) e OMS 2020 per il cardio';
const PARAMETRI = {
  // ---------- energia degli alimenti ----------
  kcalPerGrammo: { valore: { p: 4, c: 4, g: 9 }, unita: 'kcal/g', fonte: 'Project Nutrition, pp. 46, 63, 79' },
  kcalFibre: { valore: 2, unita: 'kcal/g', fonte: 'Regolamento UE 1169/2011, allegato XIV (da ricontrollare)', provvisorio: true },
  scartoKcal: { valore: 0.15, fonte: 'scelta dell\'app: scarto ammesso fra kcal dichiarate e kcal dai macronutrienti', provvisorio: true },
  scartoKcalMinimo: { valore: 15, unita: 'kcal', fonte: 'scelta dell\'app: sotto questo scarto non si avvisa', provvisorio: true },
  kcalMassime: { valore: 950, unita: 'kcal per 100 g', fonte: 'scelta dell\'app: 100 g di soli grassi danno 900 kcal (Project Nutrition, p. 79), più un margine per arrotondamenti e tabelle', provvisorio: true },
  kcalPerKj: { valore: 0.239, unita: 'kcal/kJ', fonte: 'conversione di unità: 1 kcal vale 4,184 kJ' },
  tolleranzaSomma: { valore: 2, unita: 'g', fonte: 'scelta dell\'app: arrotondamenti dei macronutrienti su 100 g', provvisorio: true },

  // ---------- margine per fonte del dato ----------
  margineEtichetta: { valore: 0.10, fonte: 'scelta dell\'app, da verificare', provvisorio: true },
  margineTabella: { valore: 0.15, fonte: 'scelta dell\'app, da verificare', provvisorio: true },
  margineStima: { valore: 0.25, fonte: 'scelta dell\'app, da verificare', provvisorio: true },
  quotaMisurata: { valore: { min: 0.70, max: 0.80 }, fonte: 'Project Nutrition, p. 320' },

  // ---------- soglie giornaliere ----------
  proteine: { valore: { min: 1.6, max: 2.2 }, unita: 'g/kg', fonte: 'scelta dell\'app per chi fa pesi mentre dimagrisce; per chi non fa sport Project Nutrition, p. 330, indica 0,8-1 g/kg', provvisorio: true,
    nota: 'Con una malattia dei reni la quantità di proteine si decide con il medico.' },
  carboidrati: { valore: { min: 2.3, max: 3 }, unita: 'g/kg', fonte: 'Project Nutrition, p. 330: almeno 2,3-2,6 g/kg per chi è sedentario; il massimo è una scelta dell\'app', provvisorio: true },
  grassi: { valore: { min: 0.45, max: 0.8 }, unita: 'g/kg', fonte: 'scelta dell\'app; Project Nutrition, p. 330, indica il 20-30% delle kcal', provvisorio: true },
  grassiMinimi: { valore: 30, unita: 'g', fonte: 'Project Nutrition, p. 330: mai sotto 25-30 g al giorno; si usa il valore più prudente' },
  fibre: { valore: { min: 25 }, unita: 'g', fonte: 'EFSA (25 g); Project Nutrition, p. 58 (25-35 g)' },
  sale: { valore: { max: 5 }, unita: 'g', fonte: 'OMS: meno di 5 g al giorno per gli adulti' },
  saleMolto: { valore: 8, unita: 'g', fonte: 'scelta dell\'app: oltre questa quantità il segno passa da "un po\' alto" a "sopra"', provvisorio: true },
  tolleranzaMacro: { valore: 3, unita: 'g', fonte: 'scelta dell\'app', provvisorio: true },
  tolleranzaFibre: { valore: 1, unita: 'g', fonte: 'scelta dell\'app', provvisorio: true },
  tolleranzaKcal: { valore: 0.05, fonte: 'scelta dell\'app: scarto ammesso sotto la soglia minima', provvisorio: true },
  fasciaObiettivo: { valore: { sotto: 0.10, sopra: 0.05 }, fonte: 'scelta dell\'app: entro il 10% sotto e il 5% sopra l\'obiettivo una giornata, o una media, è in linea', provvisorio: true },

  // ---------- peso e altezza ----------
  classiImc: { valore: { sottopeso: 18.5, sovrappeso: 25, obesita: 30 }, unita: 'kg/m2', fonte: 'OMS: classi di peso degli adulti; sotto 18,5 sottopeso, da 25 sovrappeso, da 30 obesità',
    nota: 'Il rapporto fra peso e altezza non distingue muscolo e grasso.' },
  limitiCampi: { valore: { eta: { min: 18, max: 100 }, altezza: { min: 120, max: 230 }, peso: { min: 30, max: 300 }, vita: { min: 40, max: 250 }, fabbisogno: { min: 1000, max: 6000 }, extra: { min: 0, max: 800 } },
    fonte: 'scelta dell\'app: servono solo a fermare gli errori di battitura', provvisorio: true },

  // ---------- fabbisogno e obiettivo ----------
  metabolismoBase: { valore: { peso: 10, altezza: 6.25, eta: 5, M: 5, F: -161 }, fonte: 'Project Nutrition, p. 23, terza formula (Mifflin-St Jeor)' },
  attivita: { valore: 1.2, fonte: 'scelta dell\'app: vita sedentaria, allenamento contato a parte', provvisorio: true },
  vitaQuotidiana: { valore: { sedentaria: 1.2, inPiedi: 1.3, inMoto: 1.4 }, fonte: 'scelta dell\'app, da confermare; l\'allenamento si conta a parte', provvisorio: true },
  fabbisognoAltezza: { valore: { M: { min: 700, max: 750 }, F: { min: 600, max: 650 } }, unita: 'kcal/m2', fonte: 'Project Nutrition, p. 24, quinta formula: da tenere più in conto per chi è in sovrappeso' },
  dimagrimentoAltezza: { valore: { M: { min: 570, max: 620 }, F: { min: 520, max: 570 } }, unita: 'kcal/m2', fonte: 'Project Nutrition, p. 330' },
  distanzaFormule: { valore: 0.15, fonte: 'scelta dell\'app: oltre questa distanza fra le due formule si mostra il confronto', provvisorio: true },
  erroreFormule: { valore: { min: 0.20, max: 0.30 }, fonte: 'Project Nutrition, p. 23' },
  deficit: { valore: { min: 0.10, max: 0.20 }, fonte: 'Project Nutrition, p. 25' },
  deficitPartenza: { valore: 0.15, fonte: 'Project Nutrition, p. 330' },
  deficitNormopeso: { valore: 0.10, fonte: 'scelta dell\'app: il deficit di Project Nutrition, pp. 330-331, è per chi è in sovrappeso e finisce al ritorno nella norma', provvisorio: true },
  passoDeficit: { valore: 0.05, fonte: 'scelta dell\'app: gradino con cui si allenta il deficit', provvisorio: true },
  kcalPerKg: { valore: 7000, unita: 'kcal/kg', fonte: 'Project Nutrition, p. 25 (il calo reale varia anche del 60%)' },
  taglio: { valore: { min: 50, max: 100 }, unita: 'kcal', fonte: 'Project Nutrition, p. 25' },
  giorniFraTagli: { valore: { min: 7, max: 21 }, unita: 'giorni', fonte: 'Project Nutrition, p. 25' },
  attesaTaglio: { valore: { giorni: 14, pesate: 2 }, fonte: 'scelta dell\'app, dentro i 7-21 giorni di Project Nutrition, p. 25; a p. 327 due settimane ferme sono normali', provvisorio: true },
  sogliaMinimaQuota: { valore: 0.75, fonte: 'scelta dell\'app: quota del fabbisogno calcolato dalla formula', provvisorio: true },
  sogliaMinimaKcal: { valore: { M: 1500, F: 1200 }, unita: 'kcal', fonte: 'linea guida AHA/ACC/TOS 2013: 1.500-1.800 kcal per gli uomini e 1.200-1.500 per le donne; si usa il valore più basso' },
  giornoBasso: { valore: 0.75, fonte: 'scelta dell\'app: quota della soglia minima sotto cui un solo giorno merita un avviso', provvisorio: true },
  extraAllenamento: { valore: 300, unita: 'kcal', fonte: 'scelta dell\'app; Project Nutrition, p. 320, indica 400-600 kcal in più, ma togliendole agli altri giorni', provvisorio: true },

  // ---------- percorso e verifica ----------
  settimaneDeficit: { valore: 7, unita: 'settimane', fonte: 'scelta dell\'app, più breve per prudenza: Project Nutrition, p. 331, indica 8-12 settimane per chi non fa sport; a p. 326 sono 4-8 per chi è già allenato', provvisorio: true },
  settimanePausa: { valore: 1, unita: 'settimane', fonte: 'scelta dell\'app: Project Nutrition indica circa due settimane a p. 331 e 7-14 giorni a p. 326', provvisorio: true },
  settimanePercorso: { valore: { min: 18, max: 26 }, unita: 'settimane', fonte: 'Project Nutrition, p. 331: durata della dieta fino al ritorno nella norma' },
  settimaneTendenza: { valore: { min: 3, max: 4 }, unita: 'settimane', fonte: 'scelta dell\'app: almeno 3 settimane di pesate, si guardano le ultime 4; Project Nutrition, p. 25: il calo va a onde', provvisorio: true },
  giorniTendenza: { valore: 14, unita: 'giorni', fonte: 'scelta dell\'app: distanza minima fra prima e ultima pesata', provvisorio: true },
  settimaneAcqua: { valore: 2, unita: 'settimane', fonte: 'scelta dell\'app: Project Nutrition, p. 25, dice che il calo dei primi tempi è soprattutto acqua e glicogeno', provvisorio: true },
  giorniCompleti: { valore: 5, unita: 'giorni su 7', fonte: 'scelta dell\'app', provvisorio: true },
  caloMinimo: { valore: 0.2, unita: 'kg a settimana', fonte: 'scelta dell\'app', provvisorio: true },
  caloMassimo: { valore: 0.01, unita: 'quota del peso a settimana', fonte: 'Project Nutrition, p. 25: 0,5-1% per chi ha già poco grasso; chi ne ha di più può scendere più in fretta, qui vale per tutti per prudenza', provvisorio: true },
  caloVita: { valore: 1, unita: 'cm', fonte: 'scelta dell\'app: calo della vita che conta come progresso a peso fermo', provvisorio: true },
  scartoFabbisogno: { valore: 0.05, fonte: 'scelta dell\'app: sotto questa differenza il fabbisogno non si ritocca', provvisorio: true },
  giorniFoto: { valore: 28, unita: 'giorni', fonte: 'Project Nutrition, p. 17: ogni 21-30 giorni' },
  giorniPesata: { valore: 7, unita: 'giorni', fonte: 'Project Nutrition, p. 318: una volta a settimana, stesso giorno, ora e condizioni' },

  // ---------- allenamento ----------
  sedutePerSettimana: { valore: { min: 2, max: 4 }, fonte: 'OMS 2020: almeno 2 giorni; ACSM 2009: 2-3 sedute per chi inizia' },
  giorniSedute: { valore: { 2: ['lun', 'gio'], 3: ['lun', 'mer', 'ven'], 4: ['lun', 'mer', 'ven', 'sab'] }, fonte: 'scelta dell\'app: un giorno di riposo fra due sedute, finché la settimana lo permette', provvisorio: true },
  settimaneProgramma: { valore: 12, unita: 'settimane', fonte: 'scelta dell\'app: programma di partenza, non una prescrizione', provvisorio: true },
  settimanaLeggera: { valore: 8, unita: 'settimana', fonte: 'scelta dell\'app: facoltativa, insieme alla pausa del deficit', provvisorio: true },
  quotaLeggera: { valore: 0.5, fonte: 'scelta dell\'app: circa metà delle serie, arrotondata per eccesso; con 3 serie se ne fanno 2, un terzo in meno', provvisorio: true },
  faseRiadattamento1: { valore: { nome: 'Riadattamento', da: 1, a: 2, serie: 2, ripMin: 12, ripMax: 15, riserva: 4, sedute: 3, cardio: { min: 90, max: 120 } }, fonte: FONTE_PROGRAMMA, provvisorio: true },
  faseRiadattamento2: { valore: { nome: 'Riadattamento', da: 3, a: 4, serie: 3, ripMin: 10, ripMax: 12, riserva: 3, sedute: 3, cardio: { min: 90, max: 120 } }, fonte: FONTE_PROGRAMMA, provvisorio: true },
  faseCostruzione: { valore: { nome: 'Costruzione', da: 5, a: 8, serie: 3, ripMin: 8, ripMax: 12, riserva: 2, sedute: 3, cardio: { min: 105, max: 150 } }, fonte: FONTE_PROGRAMMA, provvisorio: true,
    nota: 'Se 2 ripetizioni di riserva sono poche per tenere bene il movimento, lasciane 3.' },
  faseConsolidamento: { valore: { nome: 'Consolidamento', da: 9, a: 12, serie: 3, ripMin: 8, ripMax: 12, riserva: 2, sedute: 4, cardio: { min: 200, max: null } },
    fonte: 'scelta dell\'app, con ACSM 2026 (circa 10 serie a settimana per grande gruppo muscolare) e ACSM 2009 (oltre 250 minuti di attività per perdere peso)', provvisorio: true,
    nota: 'Le 10 serie a settimana per gruppo sono un punto d\'arrivo: l\'app ne propone 3 per esercizio e non controlla il totale.' },
  recupero: { valore: 90, unita: 'secondi', fonte: 'ACSM 2009: 1-2 minuti, si usa il centro' },
  tenuta: { valore: { min: 20, max: 40 }, unita: 'secondi', fonte: 'scelta dell\'app: durata delle tenute', provvisorio: true },
  aumentoCarico: { valore: { min: 0.02, max: 0.10 }, fonte: 'ACSM 2009' },
  serieOltre: { valore: 2, unita: 'serie', fonte: 'scelta dell\'app: il limite va superato in due serie, non in una sola', provvisorio: true },
  ripetizioniOltre: { valore: 1, unita: 'ripetizioni', fonte: 'ACSM 2009: 1-2 oltre il limite alto' },
  passoCarico: { valore: 1, unita: 'kg', fonte: 'scelta dell\'app: dipende dagli attrezzi della palestra', provvisorio: true },
  passoAttrezzo: { valore: { manubri: 1, bilanciere: 2.5, cavi: 2.5, macchina: 5 }, unita: 'kg', fonte: 'scelta dell\'app: di quanto cambia il carico con ogni attrezzo, da adattare alla palestra', provvisorio: true },
  caricoPartenza: { valore: { manubri: 6, bilanciere: 20, cavi: 10, macchina: 20 }, unita: 'kg', fonte: 'scelta dell\'app: da dove partono più e meno la prima volta, da adattare alla palestra', provvisorio: true },
  cardioSalute: { valore: { min: 150, max: 300 }, unita: 'minuti a settimana', fonte: 'OMS 2020: 150-300 minuti di attività moderata' }
};
const FASI_PROGRAMMA = ['faseRiadattamento1', 'faseRiadattamento2', 'faseCostruzione', 'faseConsolidamento'];

// parametro('kcalPerKg') -> 7000     Un nome sbagliato si ferma subito, invece di dare un conto senza senso.
function parametro(chiave) {
  if (!Object.hasOwn(PARAMETRI, chiave)) throw new Error('parametro sconosciuto: ' + chiave);
  return PARAMETRI[chiave].valore;
}
function fonteParametro(chiave) { parametro(chiave); return PARAMETRI[chiave].fonte; }
// spiegaFonte('sale', 'fibre') -> 'Fonte: OMS: meno di 5 g ... .'     Testo pronto per la "i": fonti senza doppioni, avviso se un valore è provvisorio, note.
function spiegaFonte(...chiavi) {
  chiavi.forEach(parametro);
  const voci = chiavi.map(k => PARAMETRI[k]), note = voci.map(v => v.nota).filter(Boolean);
  const dette = [...new Set(voci.map(v => v.fonte + (v.provvisorio ? ' (provvisorio)' : '')))];
  return [(dette.length > 1 ? 'Fonti: ' : 'Fonte: ') + dette.join('; ') + '.', ...new Set(note)].join(' ');
}

// ---------- date: testo aaaa-mm-gg, contate in giorni interi, così l'ora legale non sposta nulla ----------
const GIORNI_SETTIMANA = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const GIORNI_CONTATI = new Map();   // le stesse date tornano migliaia di volte in una schermata: si leggono una volta sola
function numeroGiorno(data) {
  if (!GIORNI_CONTATI.has(data)) { if (GIORNI_CONTATI.size > 5000) GIORNI_CONTATI.clear(); GIORNI_CONTATI.set(data, leggiGiorno(data)); }
  return GIORNI_CONTATI.get(data);
}
function leggiGiorno(data) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data || '');
  const ms = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
  return m && new Date(ms).toISOString().slice(0, 10) === data ? ms / 864e5 : null;
}
function dataValida(data) { return numeroGiorno(data) !== null; }
// piuGiorni('2026-12-31', 1) -> '2027-01-01'
function piuGiorni(data, n) { return new Date((numeroGiorno(data) + n) * 864e5).toISOString().slice(0, 10); }
// giorniFra('2026-12-31', '2027-01-02') -> 2
function giorniFra(da, a) { return numeroGiorno(a) - numeroGiorno(da); }
// giornoSettimana('2026-12-24') -> 'gio'     lunediDi('2026-12-24') -> '2026-12-21'
function giornoSettimana(data) { return GIORNI_SETTIMANA[(numeroGiorno(data) + 3) % 7]; }
function lunediDi(data) { return piuGiorni(data, -((numeroGiorno(data) + 3) % 7)); }
