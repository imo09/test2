// SCHEDE ESSENZIALI, PETTORALI (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['panca-bilanciere', 'Panca con bilanciere', 'petto', 'bilanciere e panca', 'multi'],
  ['croci-manubri', 'Croci con manubri', 'petto', 'manubri e panca', 'mono'],
  ['chest-press', 'Chest press', 'petto', 'macchina', 'multi'],
  ['piegamenti', 'Piegamenti sulle braccia', 'petto', 'corpo libero', 'multi'],
  ['dip-parallele', 'Dip alle parallele', 'petto', 'corpo libero', 'multi'],
  ['panca-presa-stretta', 'Panca a presa stretta', 'braccia', 'bilanciere e panca', 'multi']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'panca-bilanciere': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    passi: [
      { chiave: 'scapole', tipo: 'assetto', titolo: 'Sistema le scapole',
        testo: 'Avvicinale e abbassale, con il petto aperto e il collo appoggiato. Restano così per tutta la serie.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Punta i piedi a terra',
        testo: 'Danno stabilità al busto. Il sedere tocca sempre la panca.' },
      { chiave: 'presa', tipo: 'assetto', titolo: 'Chiudi la mano sulla sbarra',
        testo: 'Il pollice la avvolge. Le mani sono larghe quanto basta ad avere, in basso, i polsi sopra i gomiti.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi verso i capezzoli',
        testo: 'Parti da sopra il collo, a braccia distese. I gomiti stanno a 45-60 gradi dal busto.' },
      { chiave: 'fondo', tipo: 'movimento', titolo: 'Tocca il petto',
        testo: 'Arrivaci ogni volta, piano, e riparti senza strappi.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Risali fin sopra il collo',
        testo: 'Percorri la stessa strada e distendi i gomiti, con le spalle ancora sulla panca.' }
    ],
    errori: [
      { chiave: 'gomiti-alti', passo: 'discesa', titolo: 'Gomiti all\'altezza delle spalle',
        testo: 'Le braccia si aprono a croce e la spalla è meno protetta. Portali più vicini ai fianchi.' },
      { chiave: 'rimbalzo', passo: 'fondo', titolo: 'Rimbalzo sul petto',
        testo: 'La sbarra riparte di scatto dal torace. Rallenta, o fermati un istante prima di spingere.' },
      { chiave: 'spalle-avanti', passo: 'spinta', titolo: 'Spalle che si staccano dalla panca',
        testo: 'Succede soprattutto mentre spingi. Tieni le scapole vicine fino in cima.' },
      { chiave: 'sedere-su', passo: 'spinta', titolo: 'Sedere che si solleva',
        testo: 'È il segno che il carico è troppo. Togli peso.' }
    ]
  },

  'croci-manubri': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    passi: [
      { chiave: 'scapole', tipo: 'assetto', titolo: 'Avvicina le scapole',
        testo: 'Come nella panca: petto aperto e piedi ben appoggiati al pavimento.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Apri le braccia',
        testo: 'Circa 60 gradi dal busto, con i gomiti un poco piegati.' },
      { chiave: 'chiusura', tipo: 'movimento', titolo: 'Disegna un arco verso l\'alto',
        testo: 'I manubri si avvicinano sopra il petto. Le scapole non si spostano.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Distendi i gomiti in cima',
        testo: 'Finisci a braccia lunghe, sopra il collo: così il petto si accorcia del tutto.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riapri con calma',
        testo: 'Torna alla posizione iniziale e piega di nuovo leggermente i gomiti.' }
    ],
    errori: [
      { chiave: 'gomiti-tesi', passo: 'partenza', titolo: 'Braccia rigide in apertura',
        testo: 'Con i gomiti bloccati il peso grava sui legamenti. Piegali di 20-30 gradi.' },
      { chiave: 'spalle-avanti', passo: 'chiusura', titolo: 'Spalle che seguono i manubri',
        testo: 'Le scapole si allargano e perdi la posizione. Muovi solo le braccia.' },
      { chiave: 'gomiti-piegati', passo: 'arrivo', titolo: 'Finire con i gomiti piegati',
        testo: 'La corsa resta incompleta. In alto distendi le braccia.' }
    ]
  },

  'chest-press': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    passi: [
      { chiave: 'sedile', tipo: 'assetto', titolo: 'Regola il sedile',
        testo: 'Le maniglie stanno all\'altezza dei capezzoli o appena sotto, mai vicino al collo.' },
      { chiave: 'scapole', tipo: 'assetto', titolo: 'Prepara schiena e gomiti',
        testo: 'Scapole vicine, gomiti sotto la linea delle spalle, avambracci nella direzione della spinta.' },
      { chiave: 'presa', tipo: 'assetto', titolo: 'Scegli le maniglie',
        testo: 'Orizzontali: è come la panca piana. Verticali: gomiti vicini ai fianchi e più lavoro per la parte alta del petto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi fino a distendere le braccia',
        testo: 'Le scapole restano vicine e le spalle non avanzano.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Torna indietro senza fretta',
        testo: 'Frena le maniglie fino alla posizione di partenza.' }
    ],
    errori: [
      { chiave: 'sedile-alto', passo: 'sedile', titolo: 'Sedile troppo alto',
        testo: 'Le maniglie finiscono sotto il petto. Abbassa la seduta.' },
      { chiave: 'sedile-basso', passo: 'sedile', titolo: 'Sedile troppo basso',
        testo: 'Le maniglie arrivano alle spalle. Alza la seduta.' },
      { chiave: 'gomiti-alti', passo: 'scapole', titolo: 'Gomiti all\'altezza delle spalle',
        testo: 'La spalla è meno protetta. Falli scendere un po\'.' },
      { chiave: 'spalle-avanti', passo: 'spinta', titolo: 'Spalle che partono in avanti',
        testo: 'Accompagnano le mani alla fine della spinta. Tieni vicine le scapole.' }
    ]
  },

  'piegamenti': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    passi: [
      { chiave: 'livello', tipo: 'assetto', titolo: 'Parti dalla versione giusta per te',
        testo: 'Ginocchia a terra se sei agli inizi, altrimenti appoggio sulle punte dei piedi.' },
      { chiave: 'mani', tipo: 'assetto', titolo: 'Trova il posto delle mani',
        testo: 'In basso gli avambracci devono essere verticali e le braccia a circa 60 gradi dal busto.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Irrigidisci il corpo',
        testo: 'Scapole vicine e basse, addominali contratti: busto e bacino si muovono come un pezzo solo.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Abbassati tutto insieme',
        testo: 'Le braccia vanno poco sotto l\'orizzontale. Resta giù un secondo.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi via il pavimento',
        testo: 'Risali a braccia distese senza contorcerti, poi fermati un secondo.' }
    ],
    errori: [
      { chiave: 'gomiti-alti', passo: 'mani', titolo: 'Gomiti larghi',
        testo: 'Sono alla stessa altezza delle spalle. Avvicinali ai fianchi e sposta le mani di conseguenza.' },
      { chiave: 'bacino-scende', passo: 'discesa', titolo: 'Bacino che arriva per primo',
        testo: 'La pancia cede e il corpo si piega. Contrai gli addominali, o appoggia le ginocchia.' },
      { chiave: 'discesa-corta', passo: 'discesa', titolo: 'Discesa a metà',
        testo: 'Risali troppo presto. Se non arrivi in basso, passa alla versione con le ginocchia a terra.' }
    ]
  },

  'dip-parallele': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    avvertenza: 'Non è per chi inizia né per spalle poco mobili: molte persone ne risentono.',
    passi: [
      { chiave: 'valutazione', tipo: 'assetto', titolo: 'Chiediti se sei pronto',
        testo: 'Servono esperienza, forza e spalle mobili. Inseriscilo solo ogni tanto.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Reggiti a braccia distese',
        testo: 'Mani sulle parallele, scapole vicine, addominali già contratti per non dondolare.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi fino alle braccia orizzontali',
        testo: 'Piega i gomiti e fermati quando la parte alta del braccio è parallela al pavimento.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Risali fino a distendere i gomiti',
        testo: 'Le scapole restano vicine, soprattutto mentre spingi.' }
    ],
    errori: [
      { chiave: 'corpo-oscilla', passo: 'partenza', titolo: 'Corpo che dondola',
        testo: 'Gli addominali sono rilassati. Contraili prima di scendere.' },
      { chiave: 'troppo-giu', passo: 'discesa', titolo: 'Scendere troppo',
        testo: 'La spalla va oltre la sua corsa naturale. Fermati con le braccia orizzontali.' },
      { chiave: 'spalle-avanti', passo: 'spinta', titolo: 'Spalle che scappano in avanti',
        testo: 'Le scapole si allargano durante la spinta. Tienile vicine.' }
    ]
  },

  'panca-presa-stretta': {
    muscoli: { principali: ['tricipite', 'gran pettorale, parte alta'], secondari: [] },
    passi: [
      { chiave: 'scapole', tipo: 'assetto', titolo: 'Prepara la posizione della panca',
        testo: 'Scapole vicine e piedi a terra, per dare stabilità e proteggere la spalla.' },
      { chiave: 'presa', tipo: 'assetto', titolo: 'Misura la presa sul busto',
        testo: 'Le mani sono larghe quanto il tuo torace, non di meno. Parti a braccia distese.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Porta la sbarra ai capezzoli',
        testo: 'Scende da sopra il collo con gli avambracci verticali. Se i gomiti si aprono appena, va bene.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi con polsi e gomiti in linea',
        testo: 'Torna in alto senza allontanare le scapole fra loro.' }
    ],
    errori: [
      { chiave: 'presa-troppo-stretta', passo: 'presa', titolo: 'Mani quasi a contatto',
        testo: 'I gomiti scappano in fuori e i polsi non stanno più sopra di loro. Allarga la presa fino alla misura del busto.' },
      { chiave: 'spalle-avanti', passo: 'spinta', titolo: 'Spalle che si sollevano',
        testo: 'Lasciano la panca mentre spingi. Riporta indietro le scapole prima di ripartire.' }
    ]
  }

});
