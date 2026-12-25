// SCHEDE ESSENZIALI, TRICIPITI (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['push-down-cavo-singolo', 'Push down al cavo singolo', 'braccia', 'cavo', 'mono'],
  ['estensioni-busto-piegato', 'Estensioni a busto piegato', 'braccia', 'manubrio e panca', 'mono'],
  ['french-press', 'French press con manubri', 'braccia', 'manubri e panca', 'mono'],
  ['french-press-cavo', 'French press al cavo', 'braccia', 'cavo', 'mono'],
  ['estensioni-dietro-testa', 'Estensioni dietro la testa', 'braccia', 'manubrio', 'mono'],
  ['dip-panche', 'Dip tra panche', 'braccia', 'corpo libero', 'multi']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'push-down': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Stai in piedi, gambe distese',
        testo: 'Sbarra o corda, come preferisci. Con la sbarra dritta è normale che i gomiti si aprano un po\'.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Porta i gomiti ai fianchi',
        testo: 'Piegali oltre l\'angolo retto: così il muscolo lavora per tutta la corsa.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi in basso con gli avambracci',
        testo: 'Le braccia restano accanto al busto, che può inclinarsi appena in avanti.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Distendi i gomiti',
        testo: 'Con la corda, alla fine allarga le mani verso l\'esterno.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Risali fino a gomiti ben piegati',
        testo: 'Torna oltre l\'angolo retto senza spostare le braccia.' }
    ],
    errori: [
      { chiave: 'ginocchia-piegate', passo: 'assetto', titolo: 'Ginocchia piegate',
        testo: 'Non alleggeriscono la schiena, perché il cavo ti tira verso l\'alto. Tieni le gambe distese.' },
      { chiave: 'gomiti-avanti', passo: 'spinta', titolo: 'Gomiti che si staccano in avanti',
        testo: 'Li usi per dare slancio al peso. Riduci il carico e lasciali ai fianchi.' },
      { chiave: 'gomiti-larghi', passo: 'spinta', titolo: 'Gomiti che si allargano',
        testo: 'Il gesto diventa una spinta di petto e braccia. Riavvicinali al busto.' }
    ]
  },

  'push-down-cavo-singolo': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Stai dritto, gambe distese',
        testo: 'In piedi davanti al cavo, una maniglia e un braccio per volta.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Palmo in su, gomito al fianco',
        testo: 'Piega il gomito oltre l\'angolo retto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Distendi il gomito girando la mano',
        testo: 'Scende solo l\'avambraccio, che intanto ruota. Il braccio non si sposta.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Finisci con il palmo dietro di te',
        testo: 'Gomito disteso. Se preferisci, puoi tenere la mano di taglio per tutta la corsa.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Risali e rigira il palmo',
        testo: 'Piega di nuovo il gomito oltre l\'angolo retto.' }
    ],
    errori: [
      { chiave: 'ginocchia-piegate', passo: 'assetto', titolo: 'Ginocchia piegate',
        testo: 'Non serve a scaricare la schiena. Resta con le gambe distese.' },
      { chiave: 'gomito-avanti', passo: 'spinta', titolo: 'Gomito che va in avanti',
        testo: 'Il braccio lascia il fianco per dare slancio. Usa meno peso.' },
      { chiave: 'gomito-largo', passo: 'spinta', titolo: 'Gomito che si apre',
        testo: 'Si allontana di lato e lavorano altri muscoli. Riportalo accanto al busto.' }
    ]
  },

  'estensioni-busto-piegato': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Porta il busto orizzontale',
        testo: 'Appoggiati a una panca. Il busto è parallelo al pavimento e ci resta.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Braccio lungo il fianco',
        testo: 'Gomito ad angolo retto, non più chiuso, e mano di taglio.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Distendi il gomito',
        testo: 'Il braccio rimane alto accanto al busto: si muove solo l\'avambraccio.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Gira il palmo verso l\'alto',
        testo: 'A braccio disteso la mano ha ruotato in dentro e il palmo guarda il soffitto.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Torna ad angolo retto',
        testo: 'Fermati lì: piegare di più non aggiunge lavoro.' }
    ],
    errori: [
      { chiave: 'busto-alto', passo: 'assetto', titolo: 'Busto che si raddrizza',
        testo: 'Se non è orizzontale l\'esercizio perde senso. Riporta le spalle in basso.' },
      { chiave: 'gomito-scende', passo: 'spinta', titolo: 'Gomito che cala',
        testo: 'Il braccio punta verso terra e la corsa diventa minima. Riportalo all\'altezza del busto.' },
      { chiave: 'mano-ferma', passo: 'arrivo', titolo: 'Mano sempre di taglio',
        testo: 'È l\'abitudine più diffusa. Ruotala mentre distendi il gomito.' }
    ]
  },

  'french-press': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Sdraiati con i piedi a terra',
        testo: 'Schiena sulla panca piana. Sollevare le gambe non serve.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Metti le braccia verticali',
        testo: 'I gomiti puntano al soffitto e sono piegati oltre l\'angolo retto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Distendi i gomiti',
        testo: 'Si alzano solo gli avambracci. Le braccia restano dritte e parallele.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Gira i palmi in cima',
        testo: 'Parti con i palmi che si guardano e ruotali verso i piedi mentre distendi le braccia.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Scendi accanto alle tempie',
        testo: 'I manubri passano ai lati della testa. Le braccia non si spostano.' }
    ],
    errori: [
      { chiave: 'piedi-su', passo: 'assetto', titolo: 'Gambe sollevate',
        testo: 'Da sdraiato la schiena non è sotto sforzo. Riporta i piedi sul pavimento.' },
      { chiave: 'braccia-spostate', passo: 'spinta', titolo: 'Braccia che vanno verso il busto',
        testo: 'L\'esercizio diventa una spinta. Tieni i gomiti sopra le spalle.' },
      { chiave: 'gomiti-larghi', passo: 'spinta', titolo: 'Gomiti che si aprono',
        testo: 'Anche così lavorano altri muscoli. Tienili alla stessa larghezza dall\'inizio alla fine.' },
      { chiave: 'palmi-fermi', passo: 'arrivo', titolo: 'Palmi che non girano',
        testo: 'Con i manubri puoi ruotare gli avambracci: fallo mentre distendi i gomiti.' }
    ]
  },

  'french-press-cavo': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Un piede avanti e uno indietro',
        testo: 'Piega appena il busto: il cavo ti scorre sopra il capo e la posizione è più stabile.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Porta le braccia orizzontali',
        testo: 'Sono parallele al pavimento, con i gomiti piegati oltre l\'angolo retto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi le mani in avanti',
        testo: 'Si muovono solo gli avambracci. I gomiti tengono la stessa distanza fra loro.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Distendi del tutto i gomiti',
        testo: 'Se usi la corda, porta le mani verso l\'esterno.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Piega di nuovo i gomiti',
        testo: 'Torna oltre l\'angolo retto, con le braccia sempre orizzontali.' }
    ],
    errori: [
      { chiave: 'braccia-scendono', passo: 'partenza', titolo: 'Braccia che si abbassano',
        testo: 'I gomiti calano verso il busto. Riportali all\'altezza delle spalle.' },
      { chiave: 'gomiti-larghi', passo: 'spinta', titolo: 'Gomiti che si allargano',
        testo: 'Il tricipite perde tensione. Tieni le braccia parallele.' }
    ]
  },

  'estensioni-dietro-testa': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'mobilita', tipo: 'assetto', titolo: 'Controlla le spalle',
        testo: 'Devi poter portare il braccio in verticale senza inarcare la schiena. Se non ci riesci, cambia esercizio.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'In piedi o seduto, peso leggero',
        testo: 'Qui il tricipite parte tutto allungato e solleva meno che negli altri esercizi.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Porta il gomito verso il soffitto',
        testo: 'Il manubrio è dietro la testa e il gomito è piegato oltre l\'angolo retto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Distendi il gomito',
        testo: 'Sale solo l\'avambraccio, il braccio resta verticale.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Gira il palmo in avanti',
        testo: 'Finisci a braccio disteso, con la mano ruotata.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Riabbassa dietro la testa',
        testo: 'Piega il gomito oltre l\'angolo retto senza spostarlo.' }
    ],
    errori: [
      { chiave: 'schiena-inarcata', passo: 'mobilita', titolo: 'Schiena che si inarca',
        testo: 'Compensa una spalla poco mobile. Scegli un altro esercizio per il tricipite.' },
      { chiave: 'gomiti-larghi', passo: 'spinta', titolo: 'Gomito che si apre',
        testo: 'Il braccio si allontana dalla testa. Tienilo verticale, o prendi un peso minore.' }
    ]
  },

  'dip-panche': {
    muscoli: { principali: ['tricipite brachiale'], secondari: [] },
    avvertenza: 'Spesso conviene un altro esercizio. Da evitare se la testa della spalla tende già a scivolare in avanti.',
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Mani su una panca, piedi sull\'altra',
        testo: 'Mani larghe come il busto e avambracci verticali. Più distendi le gambe, più è duro.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Sostieniti a braccia distese',
        testo: 'Avvicina le scapole prima di cominciare.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi fra le due panche',
        testo: 'Fermati quando il gomito è circa ad angolo retto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Risali senza aprire i gomiti',
        testo: 'Distendi le braccia tenendo le scapole vicine.' }
    ],
    errori: [
      { chiave: 'troppo-giu', passo: 'discesa', titolo: 'Scendere oltre l\'angolo retto',
        testo: 'La spalla viene spinta in avanti e rischia di farsi male. Accorcia la discesa.' },
      { chiave: 'gomiti-larghi', passo: 'spinta', titolo: 'Gomiti che si allargano',
        testo: 'Puntano in fuori mentre spingi. Tienili rivolti indietro.' }
    ]
  }

});
