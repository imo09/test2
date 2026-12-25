// ICONE: l'unico corredo dell'app (B18). A tratto, su una griglia di 24, un solo tracciato per icona, nel colore del testo che hanno accanto.
// L'elenco dei nomi, con il loro significato, sta in docs/interfaccia.md, sezione F.
//
//   icona('settimana')                  accanto a una parola: per i lettori di schermo non c'è
//   icona('fotocamera', 'Fotografa')    da sola: l'etichetta è il suo nome
// Un modulo aggiunge le sue con Object.assign(ICONE, { ... }), solo se qui manca davvero.

const ICONE = {
  // ---- comandi della cornice. L'ingranaggio è un ingranaggio vero, a otto denti (R3) ----
  ingranaggio: 'M10.3 4.9L10.6 2.4L13.4 2.4L13.7 4.9A7.3 7.3 0 0 1 15.8 5.8L17.8 4.2L19.8 6.2L18.2 8.2A7.3 7.3 0 0 1 19.1 10.3L21.6 10.6L21.6 13.4L19.1 13.7A7.3 7.3 0 0 1 18.2 15.8L19.8 17.8L17.8 19.8L15.8 18.2A7.3 7.3 0 0 1 13.7 19.1L13.4 21.6L10.6 21.6L10.3 19.1A7.3 7.3 0 0 1 8.2 18.2L6.2 19.8L4.2 17.8L5.8 15.8A7.3 7.3 0 0 1 4.9 13.7L2.4 13.4L2.4 10.6L4.9 10.3A7.3 7.3 0 0 1 5.8 8.2L4.2 6.2L6.2 4.2L8.2 5.8A7.3 7.3 0 0 1 10.3 4.9ZM12 9.1a2.9 2.9 0 1 0 0 5.8a2.9 2.9 0 0 0 0-5.8Z',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM12 11v5.2M12 7.7v.1',
  indietro: 'M14.5 5.5L8 12l6.5 6.5',
  avanti: 'M9.5 5.5L16 12l-6.5 6.5',
  freccia: 'M6.5 9.5L12 15l5.5-5.5',
  oggi: 'M5 6h14v14H5ZM5 10.5h14M8.5 3.5v4M15.5 3.5v4M9 15l2.2 2.2l3.8-4',
  cibo: 'M4.5 3.5v4.5a2.5 2.5 0 0 0 5 0v-4.5M7 3.5v17M17.5 20.5v-17c-2.6 1.6-3.8 4.6-3.8 9h3.8',
  palestra: 'M2.5 10v4M5.5 7v10M8.5 9v6M15.5 9v6M18.5 7v10M21.5 10v4M8.5 12h7',
  percorso: 'M6 16.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM18 3.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM8 18.5h7a3.2 3.2 0 0 0 0-6.5h-6a3.2 3.2 0 0 1 0-6.5h7',

  // ---- azioni ----
  aggiungi: 'M5 12h14M12 5v14',
  meno: 'M5 12h14',
  modifica: 'M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5ZM13.5 7l3.5 3.5',
  duplica: 'M8.5 8.5h11v11h-11ZM15.5 8.5v-4h-11v11h4',
  cestino: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7',
  archivio: 'M3.5 4.5h17v4.5h-17ZM5 9v10.5h14V9M10 13h4',
  ripristina: 'M4.5 5v5h5M4.9 10a7.8 7.8 0 1 1-.6 4',
  importa: 'M12 3.5v11.5M7.5 10.5l4.5 4.5l4.5-4.5M4.5 16v4h15v-4',
  esporta: 'M12 15V3.5M7.5 8l4.5-4.5l4.5 4.5M4.5 16v4h15v-4',
  cerca: 'M10.5 4.5a6 6 0 1 0 0 12a6 6 0 0 0 0-12ZM15 15l5 5',
  leggi: 'M12 6.5c-2-1.6-4.7-2-8-2v13.5c3.3 0 6 .4 8 2c2-1.6 4.7-2 8-2V4.5c-3.3 0-6 .4-8 2ZM12 6.5v13.5',
  fotocamera: 'M3.5 7.5h4l1.7-2.5h5.6l1.7 2.5h4v12h-17ZM12 9.7a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7Z',
  assistente: 'M11 4.5l1.9 5.1l5.1 1.9l-5.1 1.9l-1.9 5.1l-1.9-5.1l-5.1-1.9l5.1-1.9ZM18.5 3v4M16.5 5h4M18.5 17v4M16.5 19h4',
  sincronizza: 'M19.5 4.5v4.5h-4.5M4.5 19.5v-4.5h4.5M5 9.5a7.5 7.5 0 0 1 14-.5M19 14.5a7.5 7.5 0 0 1-14 .5',
  nuvola: 'M7.5 18.5a4 4 0 0 1-.5-8a5.3 5.3 0 0 1 10.2-.6a4.3 4.3 0 0 1-.7 8.6Z',
  avvia: 'M8 5.5L18.5 12L8 18.5Z',
  pausa: 'M8.5 6v12M15.5 6v12',
  salta: 'M5.5 6l8 6l-8 6ZM18 6v12',
  precedente: 'M18.5 6l-8 6l8 6ZM6 6v12',

  // ---- cose ----
  settimana: 'M3.5 5.5h17v13h-17ZM9.2 5.5v13M14.8 5.5v13M3.5 9.5h17',
  calendario: 'M5 6h14v14H5ZM5 10.5h14M8.5 3.5v4M15.5 3.5v4M9 14v.1M12 14v.1M15 14v.1M9 17v.1M12 17v.1',
  peso: 'M5.5 4.5h13a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-13a1.5 1.5 0 0 1-1.5-1.5v-12a1.5 1.5 0 0 1 1.5-1.5ZM8 11a4.2 4.2 0 0 1 8 0ZM12 11l1.5-2',
  energia: 'M12 3.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2.2-4.7c.3 1.7 1 2.5 1.8 2.7c-.5-3 0-6 1.5-8.5Z',
  escluso: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM6.4 6.4l11.2 11.2',
  vita: 'M3.5 8h17v8h-17ZM7 8v3.5M10.3 8v5M13.7 8v3.5M17 8v5',
  timer: 'M12 6.5a7 7 0 1 0 0 14a7 7 0 0 0 0-14ZM12 10v3.5l2.3 1.5M9.5 3.5h5',
  cardio: 'M12 19.5C6 15.5 4 12.5 4 9.5a4 4 0 0 1 8-1.5a4 4 0 0 1 8 1.5c0 3-2 6-8 10Z',
  bersaglio: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17ZM12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM12 12v.1',
  grafico: 'M4 4.5v15h16M7.5 15l3.5-4.5l3 2.5l5-6.5',
  storico: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM12 7.5v5l3.3 2',
  taratura: 'M4 7.5h8M16 7.5h4M14 5.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM4 16.5h3M11 16.5h9M9 14.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4Z',
  profilo: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM4.5 20c.5-4 3.5-6 7.5-6s7 2 7.5 6',
  soglie: 'M4 6h16M4 12h10M4 18h13M17 10v4M20 16v4',
  registro: 'M5 7h14M5 12h14M5 17h7',
  combo: 'M3.5 12h17a8.5 8.5 0 0 1-17 0ZM8.5 8.5c-1.2-1.5 1.2-2.5 0-4M13.5 8.5c-1.2-1.5 1.2-2.5 0-4',
  dati: 'M12 4c-4 0-7 1.1-7 2.5v11c0 1.4 3 2.5 7 2.5s7-1.1 7-2.5v-11C19 5.1 16 4 12 4ZM5 6.5C5 7.9 8 9 12 9s7-1.1 7-2.5M5 12c0 1.4 3 2.5 7 2.5s7-1.1 7-2.5',
  aspetto: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM12 4v16M12 8h3.9M12 12h8M12 16h6.9',
  pacchetto: 'M12 3.5l8 4v9l-8 4l-8-4v-9ZM4 7.5l8 4l8-4M12 11.5v9',

  // ---- i cinque pasti: alba, frutto, sole pieno, tazza, luna ----
  colazione: 'M3.5 18.5h17M7 18.5a5 5 0 0 1 10 0M12 7V10M5.3 11.3l1.7 1.7M18.7 11.3L17 13M9.5 6.5L12 4l2.5 2.5',
  spuntino1: 'M12 8c-2.5-1.8-6.5-.8-6.5 4c0 4.5 3 8.5 5 8.5c.6 0 1-.4 1.5-.4s.9.4 1.5.4c2 0 5-4 5-8.5c0-4.8-4-5.8-6.5-4ZM12 8c0-2 .8-3.7 2.5-4.5',
  pranzo: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5',
  spuntino2: 'M5 9.5h11v5.5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4ZM16 11h1.5a2.3 2.3 0 0 1 0 4.6H16M8.5 6.5v-2M12.5 6.5v-2',
  cena: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z',

  // ---- reparti ----
  'frutta-verdura': 'M8.5 9.5c3-2 6 1 5.5 4c-.6 2.5-5 5.5-10 7c1.2-5 2.5-9.5 4.5-11ZM14 10l5-1M13 9l1.5-5M13.7 9.5l4.3-4.5M8 13l2 2',
  'carne-uova': 'M12 3.5c-3.5 0-6 5.5-6 9.7a6 6 0 0 0 12 0c0-4.2-2.5-9.7-6-9.7ZM9 13.5a3 3 0 0 0 3 3',
  latticini: 'M9 3.5h6M9.5 3.5v4l-2 3.5v9.5h9V11l-2-3.5v-4M7.5 13.5h9',
  'cereali-pane': 'M12 20.5V9M12 9c-2-1.5-2-4 0-5.5c2 1.5 2 4 0 5.5ZM12 14c-3 0-4.5-1.5-4.5-4.5c3 0 4.5 1.5 4.5 4.5c0-3 1.5-4.5 4.5-4.5c0 3-1.5 4.5-4.5 4.5ZM12 19c-3 0-4.5-1.5-4.5-4.5c3 0 4.5 1.5 4.5 4.5c0-3 1.5-4.5 4.5-4.5c0 3-1.5 4.5-4.5 4.5Z',
  legumi: 'M4 6c1 8 6 13.5 14 14c2.5-2.5 2-5-.5-6C12 12 11 10.5 9.5 6C8.5 3.5 6 3.5 4 6ZM7.5 8.5v.1M10.3 13v.1M14.5 16.5v.1',
  dispensa: 'M7 3.5h10v3.5H7ZM8 7c-1.5 1-2 2-2 3.5v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8c0-1.5-.5-2.5-2-3.5M6 12h12M6 16.5h12',
  'dolci-frutta-secca': 'M12 4a8 8 0 1 0 8 8a3.5 3.5 0 0 1-4-4a3.5 3.5 0 0 1-4-4ZM9 10v.1M9.5 15v.1M14.5 14.5v.1',
  altro: 'M12 3.5l8.5 8.5l-8.5 8.5l-8.5-8.5ZM12 12v.1',

  // ---- da dove viene un valore ----
  etichetta: 'M4 4.5h7.5l8.5 8.5l-7 7l-9-9ZM8 8.5v.1',
  tabella: 'M4 5h16v14H4ZM4 9.7h16M4 14.3h16M10 5v14',
  stima: 'M4 10c2.7-3 5.3-3 8 0s5.3 3 8 0M4 16c2.7-3 5.3-3 8 0s5.3 3 8 0',

  // ---- gruppi muscolari: la parte del corpo ----
  gambe: 'M7.5 3.5h9M8 3.5l.5 8.5l-1 8h3l1.5-12l1.5 12h3l-1-8l.5-8.5',
  polpacci: 'M9 3.5c-2.5 3.5-2.5 7-.5 10.5l.5 4l-1 2.5h9M14.5 3.5c.5 4 .5 8-1 11.5l.3 2.5l3.2 3',
  glutei: 'M7 4c-3 4-3.5 9-1 12c2 2.3 5 1.5 6-1c1 2.5 4 3.3 6 1c2.5-3 2-8-1-12M12 9v6',
  petto: 'M12 7v9M12 8.5c-2.5-2-6-2-8 0c0 5 2 8 5 8c1.5 0 3-.5 3-2M12 8.5c2.5-2 6-2 8 0c0 5-2 8-5 8c-1.5 0-3-.5-3-2',
  schiena: 'M9.5 3.5c0 2-2 2.5-5 3.5l3 7v6.5h9V14l3-7c-3-1-5-1.5-5-3.5M12 7v13.5M8 9.5l2 2M16 9.5l-2 2',
  spalle: 'M12 3.5a2.7 2.7 0 1 0 0 5.4a2.7 2.7 0 0 0 0-5.4ZM4 20v-4.5a4.5 4.5 0 0 1 4.5-4.5h7a4.5 4.5 0 0 1 4.5 4.5v4.5M8 20v-4M16 20v-4',
  braccia: 'M5 19.5c5 1.5 11 1 14-2c1.5-4-2-7.5-6-6c-.8.3-1.5 1-2 1.5l-.5-4.5l2.5-1V4L8.5 3.5C7 7 5 14 5 19.5Z',
  addome: 'M7 4h10l-.8 8l.8 8H7l.8-8ZM12 4v16M7.6 9.3h8.8M7.6 14.7h8.8',

  // ---- attrezzi ----
  manubri: 'M4.5 8.5h3v7h-3ZM16.5 8.5h3v7h-3ZM7.5 12h9',
  bilanciere: 'M2 12h20M5 8v8M7.5 5.5v13M16.5 5.5v13M19 8v8',
  cavi: 'M6 20.5v-17h9M15 3.5a2 2 0 1 1 0 4a2 2 0 0 1 0-4ZM17 5.5v9M14 17.5l3-3l3 3Z',
  sbarra: 'M4 20.5v-16h16v16M8 4.5v5M16 4.5v5M8 9.5a4 4 0 0 0 8 0M12 13.5v5',
  ruota: 'M12 5.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13ZM12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM2.5 12H10M14 12h7.5',
  panca: 'M3.5 11.5h17v3h-17ZM6.5 14.5v5M17.5 14.5v5',
  macchina: 'M5 3.5v17M5 5h14v15.5M9 10h6M9 13h6M9 16h6M12 5v5',
  'corpo libero': 'M12 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM12 7v7M5 9.5h14M12 14l-4 6.5M12 14l4 6.5',

  // ---- stati e giudizi: sempre accanto alla parola ----
  fatto: 'M4.5 12.5L10 18L19.5 6.5',
  errore: 'M6 6L18 18M18 6L6 18',
  saltato: 'M7 12h10',
  sotto: 'M12 5.5v13M6.5 13l5.5 5.5l5.5-5.5',
  sopra: 'M12 18.5v-13M6.5 11L12 5.5l5.5 5.5',
  inCorso: 'M6 12v.1M12 12v.1M18 12v.1',
  manca: 'M9 9.2a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1-1.4 2.1M12 17.5v.1',
  rapido: 'M6 5.5l6 6l6-6M6 12.5l6 6l6-6',
  fermo: 'M5 9.5h14M5 14.5h14',
  minimo: 'M12 4v11M7 10.5l5 5l5-5M5 20h14'
};

function icona(nome, etichetta) {
  const stampo = document.createElement('template');
  stampo.innerHTML = `<svg class="ic" viewBox="0 0 24 24"><path d="${ICONE[nome] || ''}"/></svg>`;   // un nome che non c'è lascia il posto vuoto, non ferma la schermata
  const nodo = stampo.content.firstChild;
  if (etichetta) { nodo.setAttribute('role', 'img'); nodo.setAttribute('aria-label', etichetta); } else nodo.setAttribute('aria-hidden', 'true');
  return nodo;
}

// L'icona nella testata di una sezione, per id della sezione. La mette sezione() (50-interfaccia.js); un modulo aggiunge le sue con Object.assign.
const ICONE_SEZIONI = {
  'oggi-soglie': 'soglie', 'cibo-settimana': 'settimana', 'cibo-combo': 'combo', 'cibo-alimenti': 'cibo', 'cibo-importa': 'importa',
  'pal-settimana': 'settimana', 'pal-catalogo': 'palestra', 'pal-diario': 'storico', 'pal-storico': 'grafico', 'perc-andamento': 'grafico', 'perc-taratura': 'taratura', 'perc-storico': 'storico',
  aspetto: 'aspetto', aiuto: 'info', dati: 'dati', pacchetto: 'pacchetto',
  'piani-settimane': 'calendario', 'piani-archivio': 'archivio', assistente: 'assistente', sincronizza: 'nuvola'
};
