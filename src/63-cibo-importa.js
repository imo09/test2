// CIBO, IMPORTAZIONE DA UN ASSISTENTE ESTERNO (scheda S60): le istruzioni da copiare e la lettura della risposta.
// Qui non si tocca la pagina: la schermata sta in 62-cibo.js, il formato è descritto in docs/importazione.md.
// Questa strada non chiama nessuno (per quella diretta c'è 36-assistente.js): chi la usa copia l'istruzione, la dà all'assistente che preferisce e incolla qui la risposta.

const CIBO_NOMI_GIORNI = { lun: 'Lunedì', mar: 'Martedì', mer: 'Mercoledì', gio: 'Giovedì', ven: 'Venerdì', sab: 'Sabato', dom: 'Domenica' };
// I nomi dei pasti valgono per tutte le schermate: Oggi usa questi
const CIBO_NOMI_PASTI = { colazione: 'Colazione', spuntino1: 'Spuntino mattina', pranzo: 'Pranzo', spuntino2: 'Spuntino pomeriggio', cena: 'Cena' };
const CIBO_NOMI_VALORI = { kcal: 'kcal', p: 'proteine', c: 'carboidrati', g: 'grassi', fibre: 'fibre', sale: 'sale' };

// ---------- istruzioni ----------

const CIBO_ESEMPIO_ALIMENTO = `{
      "id": "pane-integrale",
      "nome": "Pane integrale",
      "marca": "",
      "per100": { "kcal": 245, "p": 9, "c": 41, "g": 3.2, "fibre": 7, "sale": 1.1 },
      "porzione": 50,
      "unita": { "nome": "fetta", "grammi": 25 },
      "reparto": "cereali-pane",
      "fonte": "etichetta",
      "tag": []
    }`;
const CIBO_ESEMPIO_COMBO = `{
      "id": "pane-e-uova",
      "nome": "Pane e uova",
      "tipo": "colazione",
      "ingredienti": [ { "alimento": "pane-integrale", "grammi": 50 }, { "alimento": "uovo", "grammi": 120 } ],
      "stima": null
    }`;
const CIBO_ESEMPIO_PIATTO = `{
      "id": "piatto-fuori",
      "nome": "Nome del piatto",
      "tipo": "libero",
      "ingredienti": [],
      "stima": { "kcal": 750, "p": 30, "c": 90, "g": 28, "fibre": 5, "sale": 3 }
    }`;

function ciboInvolucro({ alimento, combo, settimana, nomeSettimana }) {
  return `{
  "tipo": "bis-importazione",
  "versione": 1,
  "alimenti": [${alimento ? '\n    ' + alimento + '\n  ' : ''}],
  "combo": [${combo ? '\n    ' + combo + '\n  ' : ''}],${nomeSettimana ? '\n  "nomeSettimana": "' + nomeSettimana + '",\n  "origine": "assistente",' : ''}
  "settimana": {${settimana ? '\n    ' + settimana + '\n  ' : ''}}
}`;
}

const CIBO_REGOLE_ALIMENTO = [
  'per100: valori per 100 g, o per 100 ml se è un liquido. Mai per porzione. kcal in chilocalorie, non in kJ. p proteine, c carboidrati, g grassi, fibre e sale in grammi. Se l\'etichetta riporta il sodio, sale = sodio x 2,5.',
  'porzione: grammi della porzione tipo. unita: nome e peso in grammi di un pezzo (fetta, vasetto), oppure null.',
  'reparto: uno fra ' + REPARTI.join(', ') + '.',
  'fonte: "etichetta" se hai letto i valori sulla confezione, "tabella" se vengono da una tabella di composizione degli alimenti, "stima" in ogni altro caso.',
  'tag: metti "pesce" se contiene pesce, altrimenti un elenco vuoto.'
];
const CIBO_REGOLE_COMBO = [
  'tipo della combo: uno fra ' + TIPI_COMBO.join(', ') + '. "libero" vale per un pasto fuori casa.',
  'ingredienti: per ognuno l\'id di un alimento e i grammi, pesati come dice il nome dell\'alimento (a secco, cotto, sgocciolato).',
  'Usa gli alimenti che ho già, con il loro id. Se ne serve uno che non ho, aggiungilo in "alimenti".'
];

const ciboRigaValori = v => NUTRIENTI.slice(0, 4).map(k => `${k} ${eNumero(v[k]) ? numero(v[k], 1).replace(',0', '') : '?'}`).join(', ');
function ciboElencoPerAssistente(dati, conCombo) {
  const esclusi = (dati.percorso || {}).esclusi || [];
  const alimenti = vivi(dati.alimenti).filter(a => !(a.tag || []).some(t => esclusi.includes(t)));
  const combo = vivi(dati.combo).filter(c => !comboEsclusa(c, dati.alimenti, esclusi));
  return [
    conCombo && ['Combo che ho già (id - nome - tipo - valori della combo):', ...(combo.length ? combo.map(c => `${c.id} - ${c.nome} - ${c.tipo} - ${ciboRigaValori(totaleCombo(c, dati.alimenti))}`) : ['nessuna'])],
    ['Alimenti che ho già (id - nome - valori per 100 g):', ...(alimenti.length ? alimenti.map(a => `${a.id} - ${a.nome}${a.marca ? ', ' + a.marca : ''} - ${ciboRigaValori(a.per100)}`) : ['nessuno'])]
  ].filter(Boolean).map(b => b.join('\n')).join('\n\n');
}

// ciboIstruzione('etichetta', dati, data) -> il testo da copiare. "combo" e "settimana" portano anche l'elenco di ciò che c'è già,
// perché l'assistente possa nominarlo. Del profilo escono l'obiettivo di kcal, il minimo e le soglie del giorno, e solo nella settimana.
const CIBO_ISTRUZIONI = [
  ['etichetta', 'Da un\'etichetta'], ['piatto', 'Un piatto fuori casa'], ['combo', 'Una combo'], ['settimana', 'Una settimana intera']
];
function ciboIstruzione(quale, dati, data) {
  const esclusi = (dati.percorso || {}).esclusi || [];
  const senza = esclusi.length ? 'Non usare: ' + esclusi.join(', ') + '.' : '';
  let compito, regole, forma, elenco = '';
  if (quale === 'etichetta') {
    compito = 'Ti allego la foto di una o più etichette nutrizionali. Trascrivi i valori: un elemento in "alimenti" per ogni prodotto.';
    regole = [...CIBO_REGOLE_ALIMENTO, 'Lascia vuoti "combo" e "settimana".'];
    forma = ciboInvolucro({ alimento: CIBO_ESEMPIO_ALIMENTO });
  } else if (quale === 'piatto') {
    compito = 'Ti descrivo, o ti allego in foto, un piatto mangiato fuori casa. Stima i valori del piatto intero: un elemento in "combo".';
    regole = ['stima: valori dell\'intero piatto, non per 100 g. kcal in chilocalorie; p proteine, c carboidrati, g grassi, fibre e sale in grammi.',
      'È sempre una stima: scegli valori centrali, non i più bassi. Se la quantità non si capisce, chiedimela prima di rispondere.',
      'Scrivi nel nome del piatto anche la quantità su cui hai fatto la stima.', 'Lascia vuoti "ingredienti", "alimenti" e "settimana".'];
    forma = ciboInvolucro({ combo: CIBO_ESEMPIO_PIATTO });
  } else if (quale === 'combo') {
    compito = 'Ti descrivo un pasto. Trasformalo in una combo: ingredienti con i grammi.';
    regole = [...CIBO_REGOLE_COMBO, ...CIBO_REGOLE_ALIMENTO, senza, 'Lascia vuota "settimana".'];
    forma = ciboInvolucro({ alimento: CIBO_ESEMPIO_ALIMENTO, combo: CIBO_ESEMPIO_COMBO });
    elenco = ciboElencoPerAssistente(dati, false);
  } else {
    const quando = settimanaPiena(dati, data), somma = settimanaTipo(dati, quando).giorni.reduce((n, g) => n + (g.obiettivo || 0), 0) / 7, soglie = somma ? soglieDelGiorno(dati, quando) : null, g = n => numero(n, 0);
    compito = 'Prepara una settimana tipo: sette giorni, cinque pasti al giorno (' + PASTI_GIORNO.join(', ') + ').' + (somma ? ` In media circa ${numero(somma, 0)} kcal al giorno.` : ' Prima chiedimi quante kcal al giorno.') + ' Se invece ti do il piano di un professionista, trascrivilo com\'è: kcal, minimi e soglie scritti qui sotto non valgono.';
    regole = ['settimana: per ogni giorno (' + GIORNI_SETTIMANA.join(', ') + ') e per ogni pasto l\'id di una combo.',
      'nomeSettimana: un nome breve che la faccia riconoscere. origine: "professionista" se trascrivi il piano di un nutrizionista o di un medico, altrimenti "assistente".',
      'A colazione vanno combo di tipo colazione, a spuntino1 e spuntino2 di tipo spuntino, a pranzo e a cena del loro tipo oppure libero.',
      'Usa prima le combo che ho già, con il loro id. Se ne servono altre, aggiungile in "combo".',
      somma ? `Nessun giorno sotto ${g(sogliaMinima(dati, data))} kcal: niente digiuni e niente giorni di compenso.` : '',
      soglie ? `In ogni giorno: proteine ${g(soglie.p.min)}-${g(soglie.p.max)} g, carboidrati ${g(soglie.c.min)}-${g(soglie.c.max)} g, grassi ${g(soglie.g.min)}-${g(soglie.g.max)} g, fibre almeno ${g(soglie.fibre.min)} g, sale al massimo ${g(soglie.sale.max)} g.` : '',
      ...CIBO_REGOLE_COMBO, ...CIBO_REGOLE_ALIMENTO, senza];
    forma = ciboInvolucro({ alimento: CIBO_ESEMPIO_ALIMENTO, combo: CIBO_ESEMPIO_COMBO, nomeSettimana: 'Settimana di primavera',
      settimana: '"lun": { "colazione": "pane-e-uova", "spuntino1": "...", "pranzo": "...", "spuntino2": "...", "cena": "..." }' });
    elenco = ciboElencoPerAssistente(dati, true);
  }
  const comuni = [
    'Rispondi con un solo blocco JSON valido, completo, senza commenti. I numeri senza virgolette, con il punto per i decimali.',
    'Non inventare. Un valore che non leggi si scrive null, se riguarda fibre o sale. Se mancano kcal, proteine, carboidrati o grassi chiedimeli, oppure stimali e scrivi "fonte": "stima".',
    'Basta un valore stimato perché la fonte dell\'alimento sia "stima".',
    'id: minuscolo, con trattini al posto degli spazi, diverso per ogni elemento.'
  ];
  return [compito, 'Formato, con valori di esempio da sostituire:\n' + forma,
    'Regole:\n' + [...comuni, ...regole].filter(Boolean).map((r, i) => `${i + 1}. ${r}`).join('\n'), elenco].filter(Boolean).join('\n\n') + '\n';
}

// ---------- lettura ----------

// ciboApriImportazione(testo) -> il contenuto del file, con i tre campi sempre presenti. Trova il JSON anche in mezzo ad altre parole.
// Se non va bene lancia un errore il cui messaggio dice perché, con parole da mostrare a schermo.
function ciboApriImportazione(testo) {
  const t = String(testo || '').replace(/^\uFEFF/, '').trim();
  if (!t) throw new Error('Non c\'è nessun testo');
  if (t.length > 2e6) throw new Error('Testo troppo lungo');
  const blocco = /```[a-z]*\s*([\s\S]*?)```/i.exec(t);
  let p;
  for (const prova of [t, blocco && blocco[1], t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)]) {
    if (!prova) continue;
    try { p = JSON.parse(prova); break; } catch (e) { /* si prova il modo successivo */ }
  }
  if (p === undefined) throw new Error(t.includes('{') ? 'Non si legge: forse è incompleto' : 'Qui non ci sono dati da importare');
  if (eOggetto(p) && p.app) throw new Error('È una copia: va in Impostazioni');
  if (eTipo(p, 'pacchetto')) throw new Error('Pacchetto: va in Impostazioni');
  if (!eTipo(p, 'importazione')) throw new Error('Manca il tipo bis-importazione');
  if (!(Number(p.versione) >= 1)) throw new Error('Manca la versione del formato');
  if (Number(p.versione) >= 2) throw new Error('Formato nuovo: aggiorna l\'app');
  const alimenti = p.alimenti ?? [], combo = p.combo ?? [], settimana = p.settimana ?? {};
  if (!Array.isArray(alimenti)) throw new Error('"alimenti" non è un elenco');
  if (!Array.isArray(combo)) throw new Error('"combo" non è un elenco');
  if (!eOggetto(settimana)) throw new Error('"settimana" non è come serve');
  if (!alimenti.length && !combo.length && !Object.keys(settimana).length) throw new Error('Il file è vuoto');
  const nomeSettimana = ciboPulito(p.nomeSettimana, 60), nota = ciboPulito(p.nota, 300);
  return { alimenti, combo, settimana, ...(nomeSettimana && { nomeSettimana }), ...(ORIGINI_SETTIMANA.includes(p.origine) && { origine: p.origine }), ...(nota && { nota }) };
}

// ciboNuovoId('al', elenco) -> un id che nell'elenco non c'è
function ciboNuovoId(prefisso, elenco = []) {
  for (;;) {
    const id = prefisso + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    if (!elenco.some(x => x.id === id)) return id;
  }
}

const ciboPulito = (t, massimo = 80) => typeof t === 'string' ? t.trim().replace(/\s+/g, ' ').slice(0, massimo).trim() : '';
const ciboValori = v => Object.fromEntries(NUTRIENTI.map(k => [k, eNumero(v[k]) ? v[k] : null]));
// un problema a parole, con il nome del valore davanti quando il testo da solo non lo dice
function ciboMotivo({ campo, testo }) {
  const valore = CIBO_NOMI_VALORI[campo.split('.').pop()];
  return valore && testo.startsWith('Serve') ? valore + ': ' + testo.charAt(0).toLowerCase() + testo.slice(1) : testo;
}

// ciboPreparaImportazione(arrivo, dati, adesso) -> che cosa succederebbe, voce per voce. Non cambia nulla.
//   { nuovi, aggiornati, posti, scartati, uguali, vuota, settimana, dati }
//   nuovi: [{ genere, nome, dettaglio, avvisi }]     aggiornati: sempre vuoto, perché nulla di ciò che c'è viene sovrascritto     posti: [{ giorno, pasto, nome }], i pasti che il file mette in una settimana
//   settimana: { id, nome, giorni, vuoti, nuova } o null: la settimana salvata che ne viene. Non va mai in uso da sola: è un gesto a parte (pianiUsa)
//   scartati: [{ genere, nome, motivi }]     uguali: quante voci sono già così     vuota: non entra nulla
//   dati: solo ciò che entra, nella forma che vuole unisciDati
// Chi è già nell'app si riconosce dal nome (e dalla marca, per un alimento), anche con la data in coda. Con gli stessi valori non entra
// un'altra volta; con valori diversi entra come voce nuova, con la data in coda al nome, e quella dell'app resta com'è. L'id del file da solo non basta: un assistente
// può aver chiamato "yogurt" un altro yogurt, e un elemento non deve mai prendere il posto di un altro.
function ciboPreparaImportazione(arrivo, dati, adesso = Date.now()) {
  const nuovi = [], aggiornati = [], scartati = [], posti = [], entrano = { alimenti: [], combo: [], settimane: [] };
  let uguali = 0;
  const legami = { alimenti: new Map(), combo: new Map() }, perduti = { alimenti: new Map(), combo: new Map() };   // id del file -> id nell'app, oppure nome di chi è stato scartato
  const visti = { alimenti: [], combo: [] };   // { nome, marca, id, entra }: il nome nel file e l'id nell'app, perché chi entra può aver cambiato nome

  // Un elemento del file: trova il suo gemello nell'app, lo prova, decide dove va.
  const accogli = (genere, elenco, r, costruisci, dettaglio) => {
    const idFile = typeof r.id === 'string' ? r.id : '', nome = ciboPulito(r.nome), marca = ciboPulito(r.marca).toLowerCase();
    const chiamato = nome || idFile || 'senza nome';
    const diMarca = x => genere !== 'alimento' || String(x.marca || '').trim().toLowerCase() === marca;
    const stessoNome = vivi(dati[elenco]).filter(x => nomeUguale(x.nome, nome));
    const mio = stessoNome.find(x => x.id === idFile) || stessoNome.find(diMarca) || null;
    const scarta = motivi => {
      scartati.push({ genere, nome: chiamato, motivi: [...new Set(motivi)] });
      if (idFile && !legami[elenco].has(idFile)) { if (mio) legami[elenco].set(idFile, mio.id); else perduti[elenco].set(idFile, chiamato); }
    };
    if (idFile && (legami[elenco].has(idFile) || perduti[elenco].has(idFile))) { scarta(['Lo stesso id compare già nel file']); return; }
    const gemello = visti[elenco].find(x => x.entra && nomeUguale(x.nome, nome) && diMarca(x));
    if (gemello) { scarta(['Compare due volte nel file']); if (idFile) { perduti[elenco].delete(idFile); legami[elenco].set(idFile, gemello.id); } return; }

    const { record, motivi, avvisi } = costruisci(r, mio, { id: ciboNuovoId(genere === 'combo' ? 'co' : 'al', [...dati[elenco], ...entrano[elenco]]), nome });
    if (motivi.length) { scarta(motivi); return; }
    const simili = omonimi(elenco, dati[elenco], record), pari = [mio, ...simili].find(x => x && stessiValori(elenco, x, record)), id = pari ? pari.id : record.id;
    if (idFile) legami[elenco].set(idFile, id);
    visti[elenco].push({ nome, marca, id, entra: !pari });
    if (pari) { uguali++; return; }
    delete record.esempio;   // ciò che arriva da fuori non è più un dato di esempio
    delete record.nota;      // la nota parla della voce di prima
    record.nome = nomeLibero([...(mio ? [mio] : []), ...simili, ...entrano[elenco]], nome, giorno(adesso));
    record.modificato = adesso;
    entrano[elenco].push(record);
    if (record.nome !== nome) avvisi.unshift('C\'è già con altri valori: quella resta, questa entra con la data nel nome');
    nuovi.push({ genere, nome: record.nome, dettaglio: dettaglio(record, mio), avvisi: [...new Set(avvisi)] });
  };
  const divide = problemi => ({ motivi: problemi.filter(p => p.livello === 'errore').map(ciboMotivo), avvisi: problemi.filter(p => p.livello !== 'errore').map(ciboMotivo) });
  const tutte = (elenco, arrivati, genere, fai) => arrivati.forEach((r, i) => eOggetto(r) ? fai(r) : scartati.push({ genere, nome: 'voce ' + (i + 1), motivi: ['Non è una voce leggibile'] }));

  tutte('alimenti', arrivo.alimenti, 'alimento', r => accogli('alimento', 'alimenti', r, (r, mio, base) => {
    const valori = eOggetto(r.per100) ? r.per100 : {}, ha = campo => r[campo] !== undefined && r[campo] !== null;
    const prova = {
      marca: '', porzione: 100, unita: null, reparto: 'altro', tag: [], ...mio, ...base, per100: valori, fonte: r.fonte,
      ...(ha('marca') && { marca: ciboPulito(r.marca) }), ...(ha('porzione') && { porzione: r.porzione }), ...(ha('reparto') && { reparto: r.reparto }),
      ...(eOggetto(r.unita) && { unita: { nome: ciboPulito(r.unita.nome, 20), grammi: r.unita.grammi } }),
      ...(Array.isArray(r.tag) && { tag: r.tag.map(t => ciboPulito(t, 30).toLowerCase()).filter(Boolean) })
    };
    const { motivi, avvisi } = divide(controllaAlimento(prova, [...dati.alimenti.filter(a => a !== mio), ...entrano.alimenti]));
    if (!mio && !ha('porzione')) avvisi.push('Porzione non indicata: vale 100 g');
    const record = { ...prova, per100: ciboValori(valori), fonte: FONTI_ALIMENTO.includes(r.fonte) ? r.fonte : 'stima', reparto: REPARTI.includes(prova.reparto) ? prova.reparto : 'altro' };
    return { record, motivi, avvisi };
  }, (a, mio) => `${numero(a.per100.kcal, 0)} kcal per 100 g, ${a.fonte}` + (mio && mio.per100.kcal !== a.per100.kcal ? ` (l'altra ${eNumero(mio.per100.kcal) ? numero(mio.per100.kcal, 0) : '-'})` : '')));

  // cerca(elenco, chi) -> { id } di un elemento usabile, oppure { motivo }
  const cerca = (elenco, chi) => {
    if (legami[elenco].has(chi)) return { id: legami[elenco].get(chi) };
    const visto = visti[elenco].find(x => nomeUguale(x.nome, chi));
    if (visto) return { id: visto.id };
    if (perduti[elenco].has(chi)) return { motivo: `Usa "${perduti[elenco].get(chi)}", che è stato scartato` };
    const qui = [...entrano[elenco], ...vivi(dati[elenco])], suo = qui.find(x => x.id === chi) || qui.find(x => nomeUguale(x.nome, chi));
    return suo ? { id: suo.id } : { motivo: `"${ciboPulito(String(chi), 40) || '?'}" non si trova` };
  };
  const alimentiDopo = unisci(dati.alimenti, entrano.alimenti);

  tutte('combo', arrivo.combo, 'combo', r => accogli('combo', 'combo', r, (r, mio, base) => {
    const persi = [], grezzi = Array.isArray(r.ingredienti) ? r.ingredienti : [];
    const ingredienti = grezzi.map(i => {
      const { id, motivo } = eOggetto(i) ? cerca('alimenti', i.alimento) : { motivo: 'Un ingrediente non si legge' };
      if (motivo) persi.push(motivo);
      return { alimento: id || '?', grammi: eOggetto(i) ? i.grammi : null };
    });
    const prova = { ...mio, ...base, tipo: r.tipo, ingredienti, stima: eOggetto(r.stima) ? r.stima : null };
    const { motivi, avvisi } = divide(controllaCombo(prova, alimentiDopo, [...dati.combo.filter(c => c !== mio), ...entrano.combo], (dati.percorso || {}).esclusi));
    return { record: { ...prova, stima: prova.stima && ciboValori(prova.stima) }, motivi: [...persi, ...motivi.filter(m => !(persi.length && m === 'Alimento non trovato'))], avvisi };
  }, c => { const t = totaleCombo(c, alimentiDopo); return `${numero(t.kcal, 0)} kcal, ${c.tipo}`; }));

  // La settimana entra sempre e solo fra le salvate: quella in uso non cambia. Se il file la dà intera (con un nome, o con tutti e sette i giorni) è così
  // com'è, e un posto che manca resta vuoto. Se nomina solo qualche pasto, gli altri sono quelli della settimana in uso.
  const comboDopo = unisci(dati.combo, entrano.combo), dopo = { ...dati, alimenti: alimentiDopo, combo: comboDopo };
  const giorniFile = GIORNI_SETTIMANA.filter(g => eOggetto(arrivo.settimana[g])), intera = giorniFile.length === 7 || !!arrivo.nomeSettimana && giorniFile.length > 0;
  const settimana = Object.fromEntries(GIORNI_SETTIMANA.map(g => [g, intera ? {} : { ...(dati.settimana || {})[g] }]));
  for (const [g, pasti] of Object.entries(arrivo.settimana)) {
    const male = (nome, motivo) => scartati.push({ genere: 'pasto', nome, motivi: [motivo] });
    if (!GIORNI_SETTIMANA.includes(g)) { male(ciboPulito(g, 40), 'Non è un giorno della settimana'); continue; }
    if (!eOggetto(pasti)) { male(CIBO_NOMI_GIORNI[g], 'Non è un elenco di pasti'); continue; }
    for (const [pasto, chi] of Object.entries(pasti)) {
      const dove = CIBO_NOMI_GIORNI[g] + ', ' + (PASTI_GIORNO.includes(pasto) ? CIBO_NOMI_PASTI[pasto].toLowerCase() : ciboPulito(pasto, 40));
      if (!PASTI_GIORNO.includes(pasto)) { male(dove, 'Non è uno dei cinque pasti'); continue; }
      if (chi === null) continue;
      const { id, motivo } = cerca('combo', chi);
      if (motivo) { male(dove, motivo); continue; }
      const combo = trovaRecord(comboDopo, id);
      if (!comboProponibili(dopo, pasto).includes(combo)) { male(dove, comboEsclusa(combo, alimentiDopo, (dati.percorso || {}).esclusi) ? `"${combo.nome}" contiene un alimento escluso` : `"${combo.nome}" è di tipo ${combo.tipo}`); continue; }
      settimana[g][pasto] = id;
      posti.push({ giorno: g, pasto, nome: combo.nome });
    }
  }
  let salvata = null;
  if (posti.length) {
    const salvate = dati.settimane || [], impronta = improntaSettimana(settimana), vuoti = 35 - GIORNI_SETTIMANA.reduce((n, g) => n + Object.values(settimana[g]).filter(Boolean).length, 0);
    const gia = vivi(salvate).find(s => improntaSettimana(s.giorni) === impronta && (!arrivo.origine || s.origine === arrivo.origine));
    if (gia) { uguali++; salvata = { id: gia.id, nome: gia.nome, giorni: gia.giorni, vuoti, nuova: false }; }
    else {
      const nome = nomeLibero(vivi(salvate), arrivo.nomeSettimana || 'Settimana importata', giorno(adesso)), origine = arrivo.origine || 'assistente';
      salvata = { id: ciboNuovoId('se', salvate), nome, giorni: copiaDi(settimana), vuoti, nuova: true };
      entrano.settimane.push({ id: salvata.id, nome, origine, giorni: copiaDi(settimana), nota: arrivo.nota || '', modificato: adesso });
      nuovi.push({ genere: 'settimana', nome, dettaglio: conta(posti.length, 'pasto', 'pasti') + (intera ? '' : ' dal file, gli altri come adesso') + (origine === 'professionista' ? ', da un professionista' : ''), avvisi: vuoti ? [conta(vuoti, 'pasto è vuoto', 'pasti sono vuoti')] : [] });
    }
  }
  return {
    nuovi, aggiornati, posti, scartati, uguali, vuota: !nuovi.length, settimana: salvata,
    dati: { ...entrano, sedute: [], allenamenti: [], giorni: {}, profilo: {}, percorso: {}, settimana: {}, modificati: { profilo: 0, percorso: 0, settimana: 0 } }
  };
}
