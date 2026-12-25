// SCHEDE ESSENZIALI DEGLI ESERCIZI (contratto, punto 22): che cosa fare e che cosa evitare, in poche righe.
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni (fasi ed errori) e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

const SCHEDE = {

  'squat-manubrio': {
    muscoli: { principali: ['quadricipiti', 'glutei', 'ischiocrurali'], secondari: ['stabilizzatori del bacino'] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Tieni il manubrio fra le gambe',
        testo: 'Reggilo con due mani, a braccia distese, e lascialo scendere dritto in mezzo ai piedi.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Sistema i piedi',
        testo: 'Aprili come le spalle, o appena di più, e gira un poco le punte verso fuori.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Siediti all\'indietro',
        testo: 'Prendi aria, manda il sedere dietro e piega le gambe. Le ginocchia vanno nella direzione dei piedi.' },
      { chiave: 'fondo', tipo: 'movimento', titolo: 'Arriva appena sotto la linea del ginocchio',
        testo: 'Le cosce passano di poco l\'orizzontale. Schiena nella sua curva naturale, piante dei piedi tutte a terra.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Torna in piedi senza slancio',
        testo: 'Distendi anche, ginocchia e caviglie nello stesso momento. Guarda il pavimento qualche passo davanti a te.' }
    ],
    errori: [
      { chiave: 'ginocchia-dentro', passo: 'discesa', titolo: 'Ginocchia che si chiudono',
        testo: 'Cadono una verso l\'altra. Spingile in fuori, sopra i piedi.' },
      { chiave: 'talloni-su', passo: 'fondo', titolo: 'Talloni che si alzano',
        testo: 'Il peso scivola sulle punte. Fermati alla profondità che riesci a tenere con il piede intero a terra.' },
      { chiave: 'schiena-curva', passo: 'fondo', titolo: 'Bassa schiena che si arrotonda',
        testo: 'In fondo il bacino si gira sotto e la curva lombare sparisce. Scendi solo fin dove la conservi.' },
      { chiave: 'busto-avanti', passo: 'risalita', titolo: 'Busto troppo inclinato',
        testo: 'Il petto va troppo verso il pavimento. Distendi anche e ginocchia insieme, senza lasciarlo cadere.' }
    ]
  },

  'panca-manubri': {
    muscoli: { principali: ['gran pettorale'], secondari: [] },
    passi: [
      { chiave: 'scapole', tipo: 'assetto', titolo: 'Blocca le scapole',
        testo: 'Da sdraiato avvicinale fra loro e portale verso i fianchi, con il petto aperto. Non si muovono più.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Pianta i piedi',
        testo: 'Piante ferme sul pavimento e sedere a contatto con la panca, dalla prima all\'ultima ripetizione.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Gomiti verso i fianchi, sotto i polsi',
        testo: 'Fra braccio e busto lascia 45-60 gradi, non 90. Gli avambracci sono verticali, con i manubri ai lati del petto.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Spingi verso l\'alto',
        testo: 'I manubri salgono, un poco verso la testa. Puoi ruotarli leggermente, ma non se una spalla ti fa male: prima falla vedere.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Chiudi in linea con il collo',
        testo: 'In cima i pesi stanno sopra il collo e le spalle toccano ancora la panca.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi per la stessa strada',
        testo: 'Riporta i manubri ai lati del petto senza lasciarli cadere e senza perdere le scapole.' }
    ],
    errori: [
      { chiave: 'piedi-sollevati', passo: 'piedi', titolo: 'Piedi staccati da terra',
        testo: 'Il busto perde stabilità. Riporta tutta la pianta sul pavimento.' },
      { chiave: 'gomiti-alti', passo: 'partenza', titolo: 'Gomiti all\'altezza delle spalle',
        testo: 'Le braccia si aprono a 90 gradi, a croce con il busto, e la spalla soffre. Avvicinale ai fianchi.' },
      { chiave: 'spalle-avanti', passo: 'spinta', titolo: 'Spalle che si staccano',
        testo: 'Per spingere più in alto le spalle lasciano la panca. Muovi solo le braccia.' },
      { chiave: 'troppa-rotazione', passo: 'spinta', titolo: 'Manubri ruotati troppo',
        testo: 'Una torsione forzata fa perdere la posizione delle spalle. Bastano pochi gradi, o nessuno.' }
    ]
  },

  'lat-machine': {
    muscoli: { principali: ['gran dorsale', 'grande rotondo', 'adduttori delle scapole'], secondari: ['trapezio inferiore', 'bicipite'] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Scegli l\'impugnatura',
        testo: 'Sbarra con i palmi in avanti, mani larghe circa come le spalle. Se sei agli inizi va benissimo il triangolo.' },
      { chiave: 'seduta', tipo: 'assetto', titolo: 'Fissa le gambe e apri il petto',
        testo: 'Cosce ferme sotto i cuscini. Porta le scapole vicine e basse prima di tirare.' },
      { chiave: 'tirata', tipo: 'movimento', titolo: 'Porta i gomiti verso terra',
        testo: 'La sbarra scende davanti al viso e si ferma sotto il mento. Inclinati appena, quanto serve a farla passare.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Accompagna la sbarra in alto',
        testo: 'Lasciala risalire piano, finché le braccia sono di nuovo lunghe sopra la testa.' }
    ],
    errori: [
      { chiave: 'presa-inversa', passo: 'presa', titolo: 'Palmi girati verso di te',
        testo: 'Sulla sbarra dritta questa impugnatura affatica i gomiti. Usa i palmi in avanti o il triangolo.' },
      { chiave: 'schienata', passo: 'tirata', titolo: 'Tirare con la schiena',
        testo: 'Ti butti all\'indietro per aiutarti: la corsa si accorcia e il dorso lavora meno. Togli peso e resta sotto la sbarra.' },
      { chiave: 'sbarra-dietro', passo: 'tirata', titolo: 'Sbarra dietro la nuca',
        testo: 'Falla scendere sempre davanti al viso.' }
    ]
  },

  'hip-thrust': {
    muscoli: { principali: ['grande gluteo'], secondari: ['ischiocrurali', 'quadricipiti'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Appoggia la schiena alta alla panca',
        testo: 'La panca, di traverso, ti sostiene alle scapole. Con problemi alla schiena evitalo; se inizi ora c\'è il ponte, da sdraiati a terra.' },
      { chiave: 'carico', tipo: 'assetto', titolo: 'Metti il peso sul bacino',
        testo: 'Va subito sotto le ossa sporgenti dei fianchi, con qualcosa di morbido in mezzo.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Appoggia bene i piedi',
        testo: 'Ginocchia piegate e piante intere sul pavimento, ferme per tutta la serie.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Alza il bacino',
        testo: 'Immagina che qualcuno ti sollevi dai fianchi, fino a distendere le anche. Le gambe seguono.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Abbassati piano',
        testo: 'Percorri tutta la corsa e riparti prima che il sedere tocchi il pavimento.' }
    ],
    errori: [
      { chiave: 'spinta-piedi', passo: 'spinta', titolo: 'Spingere con i piedi',
        testo: 'Così lavorano troppo le cosce. Pensa ai fianchi che salgono, non alle gambe che premono.' },
      { chiave: 'sedere-a-terra', passo: 'discesa', titolo: 'Sedersi a ogni ripetizione',
        testo: 'Riposare sul pavimento interrompe il lavoro. Fermati poco prima e risali.' }
    ]
  },

  'alzate-laterali': {
    muscoli: { principali: ['deltoide anteriore', 'deltoide mediale'], secondari: ['trapezio superiore'] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Mettiti in piedi, braccia giù',
        testo: 'Un manubrio per mano accanto alle cosce. Il busto non si muove durante la serie.' },
      { chiave: 'piano', tipo: 'assetto', titolo: 'Porta le braccia un poco avanti',
        testo: 'Non esattamente di lato: circa 30 gradi verso il davanti. Tieni questa direzione dall\'inizio alla fine.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Alza le braccia',
        testo: 'Allontanale dai fianchi con i gomiti morbidi, mai bloccati.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Gira i pollici in su',
        testo: 'Dopo il primo tratto ruota tutto il braccio dalla spalla, non solo il polso. Fermati a metà: i palmi al soffitto sono già troppo.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Fermati all\'altezza delle spalle',
        testo: 'Con le braccia orizzontali lavorano soprattutto le spalle: non serve salire oltre.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riabbassa lentamente',
        testo: 'Guida i manubri fino alle cosce, senza dondolare.' }
    ],
    errori: [
      { chiave: 'braccia-di-lato', passo: 'piano', titolo: 'Braccia tutte di lato',
        testo: 'La spalla si muove meno bene. Porta i manubri un po\' davanti al corpo.' },
      { chiave: 'pollici-giu', passo: 'rotazione', titolo: 'Pollici verso il basso',
        testo: 'È il gesto di chi versa da una caraffa e stringe i tendini nella spalla. Gira i pollici dalla parte opposta.' },
      { chiave: 'corsa-corta', passo: 'arrivo', titolo: 'Movimento troppo corto',
        testo: 'Ti fermi dopo il primo tratto. Scegli un peso che riesci a portare fino alle spalle.' },
      { chiave: 'busto-oscilla', passo: 'discesa', titolo: 'Busto che dondola',
        testo: 'Lo slancio fa il lavoro al posto delle spalle. Rallenta, o prendi manubri più leggeri.' }
    ]
  },

  'curl-manubri': {
    muscoli: { principali: ['bicipite brachiale'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Lascia scendere le braccia',
        testo: 'Gomiti accanto al busto, distesi ma non forzati. I palmi guardano le cosce o dietro di te.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega i gomiti',
        testo: 'Sale l\'avambraccio, tutto il resto è fermo: gomito accanto al busto e schiena dritta.' },
      { chiave: 'rotazione', tipo: 'movimento', titolo: 'Gira i palmi a metà salita',
        testo: 'Quando l\'avambraccio è orizzontale, ruotalo fino ad avere il palmo verso l\'alto.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Porta il manubrio di fronte alla spalla',
        testo: 'Piega il gomito fin dove arriva, senza spostarlo in avanti.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Distendi e rigira il palmo',
        testo: 'Riapri il gomito e intanto riporta la mano com\'era all\'inizio.' }
    ],
    errori: [
      { chiave: 'gomito-avanti', passo: 'salita', titolo: 'Gomito che si sposta',
        testo: 'Va in avanti o si allarga, e la spalla aiuta il braccio. Tienilo accanto al busto.' },
      { chiave: 'schiena-oscilla', passo: 'salita', titolo: 'Schiena che dà lo slancio',
        testo: 'Ti inclini per far partire il peso. Riduci il carico e resta dritto.' }
    ]
  },

  'plank': {
    muscoli: { principali: ['addominali'], secondari: ['muscoli della schiena'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Appoggia gli avambracci',
        testo: 'A pancia in giù, gomiti e avambracci sul pavimento, piedi vicini. Se è troppo, comincia con le ginocchia a terra.' },
      { chiave: 'spalle', tipo: 'assetto', titolo: 'Spingi via il pavimento',
        testo: 'Lascia che le scapole si allontanino fra loro. Se hai problemi alle spalle, tienile nella posizione normale.' },
      { chiave: 'allineamento', tipo: 'movimento', titolo: 'Fai una linea dritta',
        testo: 'Testa, spalle, busto e bacino alla stessa altezza. Raccogli il bacino, come per appiattire la bassa schiena.' },
      { chiave: 'tenuta', tipo: 'movimento', titolo: 'Resta fermo',
        testo: 'Non far scendere il bacino. La fatica dei muscoli è normale; un dolore alla schiena o alle articolazioni no: lì fermati.' }
    ],
    errori: [
      { chiave: 'bacino-cade', passo: 'allineamento', titolo: 'Bacino che scende',
        testo: 'La pancia cede e la bassa schiena si inarca. Raccogli di nuovo il bacino, oppure appoggia le ginocchia.' },
      { chiave: 'testa-su', passo: 'allineamento', titolo: 'Testa fuori linea',
        testo: 'Lo sguardo va in avanti e il collo si piega. Riporta la testa sul prolungamento della schiena.' }
    ]
  }

};
