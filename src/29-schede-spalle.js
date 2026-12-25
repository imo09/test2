// SCHEDE ESSENZIALI, SPALLE (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['tirate-al-mento', 'Tirate al mento', 'spalle', 'bilanciere', 'multi'],
  ['alzate-frontali', 'Alzate frontali', 'spalle', 'manubri', 'mono'],
  ['alzate-posteriori', 'Alzate posteriori su panca', 'spalle', 'manubri e panca', 'mono']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'lento-avanti-manubri': {
    muscoli: { principali: ['deltoide anteriore', 'deltoide mediale'], secondari: ['trapezio superiore'] },
    avvertenza: 'Con un mal di schiena che dura o ritorna, la versione in piedi va valutata caso per caso.',
    passi: [
      { chiave: 'posizione', tipo: 'assetto', titolo: 'Scegli se stare in piedi o seduto',
        testo: 'In piedi è meglio, se la schiena sta bene. Se ti siedi, tieni i piedi sotto la panca e conserva la curva della bassa schiena.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Parti con le braccia ai fianchi',
        testo: 'Gomiti piegati e proprio sotto i polsi, avambracci verticali, palmi rivolti l\'uno verso l\'altro.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Manda i manubri sopra la testa',
        testo: 'Finiscono sopra il capo, non davanti al viso. Le braccia restano circa 30 gradi in avanti.' },
      { chiave: 'spalle', tipo: 'movimento', titolo: 'Lascia salire anche le spalle',
        testo: 'Oltre l\'orizzontale le scapole si alzano insieme alle braccia. È giusto così: non trattenerle.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Distendi del tutto i gomiti',
        testo: 'In cima le braccia sono lunghe e i due manubri sono paralleli.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riporta le braccia ai fianchi',
        testo: 'Scendi piano fino al punto di partenza, senza fermarti a metà strada.' }
    ],
    errori: [
      { chiave: 'piedi-avanti', passo: 'posizione', titolo: 'Seduto con i piedi in avanti',
        testo: 'Il bacino si gira sotto e la schiena perde la sua curva. Riporta i piedi verso la panca.' },
      { chiave: 'partenza-alta', passo: 'partenza', titolo: 'Partire con i gomiti già alti',
        testo: 'Con le braccia già orizzontali perdi metà della corsa. Comincia dai fianchi.' },
      { chiave: 'spalle-bloccate', passo: 'spalle', titolo: 'Spalle tenute giù a forza',
        testo: 'Le scapole non seguono il braccio e la spalla ha meno spazio. Falle salire.' },
      { chiave: 'gomiti-piegati', passo: 'arrivo', titolo: 'Gomiti che restano piegati',
        testo: 'Ti fermi prima della fine. Scegli un peso che riesci a portare fino in cima.' }
    ]
  },

  'tirate-al-mento': {
    muscoli: { principali: ['deltoide'], secondari: ['trapezio superiore'] },
    avvertenza: 'Sconsigliato: con il lento avanti e le alzate laterali alleni i muscoli di questo esercizio, e la spalla rischia meno.',
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Prendi la sbarra e lasciala scendere',
        testo: 'Sei in piedi, mani vicine fra loro, braccia lunghe. Il bilanciere tocca le cosce.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Fai salire la sbarra verso il mento',
        testo: 'Il bilanciere viene su davanti al corpo mentre pieghi i gomiti.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Ferma i gomiti sotto le spalle',
        testo: 'La salita finisce prima che i gomiti superino la linea delle spalle.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riaccompagna la sbarra alle cosce',
        testo: 'Riapri le braccia lentamente, fino a distenderle.' }
    ],
    errori: [
      { chiave: 'gomiti-alti', passo: 'arrivo', titolo: 'Gomiti sopra le spalle',
        testo: 'È il modo più comune e il più scomodo per la spalla, che sale girata in dentro. Fermati prima.' },
      { chiave: 'discesa-corta', passo: 'discesa', titolo: 'Braccia ancora piegate in basso',
        testo: 'Riparti prima di aver finito la discesa. Torna ogni volta con il bilanciere alle cosce.' }
    ]
  },

  'alzate-frontali': {
    muscoli: { principali: ['deltoide anteriore'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Lascia le braccia lungo i fianchi',
        testo: 'In piedi o seduto cambia poco. Conta che il busto resti immobile.' },
      { chiave: 'rotazione', tipo: 'assetto', titolo: 'Decidi come girare le mani',
        testo: 'Se la spalla ti dà noia, tieni i palmi uno di fronte all\'altro oppure i pollici in su.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Alza le braccia davanti a te',
        testo: 'Gomiti appena piegati. Con le braccia così lunghe basta un peso leggero.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Fermati quando sono orizzontali',
        testo: 'Le mani arrivano davanti alle spalle, non più su.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riabbassa senza slancio',
        testo: 'Riporta i manubri ai fianchi con calma.' }
    ],
    errori: [
      { chiave: 'pollici-giu', passo: 'rotazione', titolo: 'Pollici in basso con la spalla che duole',
        testo: 'Le braccia girate in dentro premono sui tendini già irritati. Gira i pollici verso l\'alto.' },
      { chiave: 'busto-oscilla', passo: 'salita', titolo: 'Busto che si butta indietro',
        testo: 'Il peso parte con una spinta della schiena. Prendi manubri più leggeri e resta fermo.' }
    ]
  },

  'alzate-posteriori': {
    muscoli: { principali: ['deltoide posteriore'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Sdraiati a pancia in giù',
        testo: 'Le braccia pendono dalla panca, dritte verso il pavimento e in linea con le spalle.' },
      { chiave: 'rotazione', tipo: 'assetto', titolo: 'Orienta le mani',
        testo: 'Palmi che si guardano, oppure pollici un poco verso l\'alto se cerchi più sicurezza per la spalla.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Apri le braccia di lato',
        testo: 'Gomiti poco piegati e sempre alla stessa altezza delle spalle, senza farli scivolare verso i fianchi.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Richiudi lentamente',
        testo: 'Le braccia tornano a pendere seguendo la stessa strada.' }
    ],
    errori: [
      { chiave: 'pollici-giu', passo: 'rotazione', titolo: 'Pollici verso il basso',
        testo: 'Senti lavorare di più, ma dentro la spalla la pressione aumenta. Tieni i palmi uno di fronte all\'altro.' },
      { chiave: 'gomiti-ai-fianchi', passo: 'salita', titolo: 'Gomiti che vanno verso il busto',
        testo: 'Il lavoro passa ai muscoli della schiena. Tienili in linea con le spalle.' }
    ]
  }

});
