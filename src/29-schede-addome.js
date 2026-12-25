// SCHEDE ESSENZIALI, ADDOME (contratto, punto 22). Stesse regole di 29-schede.js: solo testi, le chiavi non cambiano mai.
// avvertenza (facoltativa): una riga per chi dovrebbe evitare o limitare l'esercizio.
// Prova: prove/schede-volume2.test.mjs

for (const [id, nome, attrezzo, tipo] of [
  ['crunch', 'Crunch', 'corpo libero', 'mono'],
  ['reverse-crunch', 'Reverse crunch', 'corpo libero', 'mono'],
  ['sit-up', 'Sit-up', 'corpo libero', 'multi'],
  ['crunch-incrociato', 'Crunch incrociato', 'corpo libero', 'mono'],
  ['reverse-crunch-incrociato', 'Reverse crunch incrociato', 'corpo libero', 'mono'],
  ['side-plank', 'Side plank', 'corpo libero', 'tenuta'],
  ['ab-wheel', 'AB wheel', 'ruota', 'multi'],
  ['leg-raise', 'Leg raise', 'sbarra o appoggio per i gomiti', 'mono'],
  ['flessioni-anca-supino', 'Flessioni d\'anca da supino', 'corpo libero', 'mono']
]) if (!ESERCIZI[id]) ESERCIZI[id] = { id, nome, gruppo: 'addome', attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };

Object.assign(SCHEDE, {

  'crunch': {
    avvertenza: 'Non è una cura per il mal di schiena: se ne soffri, prima fatti valutare.',
    muscoli: { principali: ['retto dell\'addome'], secondari: ['obliqui'] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Sdraiati con le gambe piegate',
        testo: 'Schiena a terra, anche e ginocchia flesse. I piedi restano fermi sul pavimento per tutta la serie.' },
      { chiave: 'braccia', tipo: 'assetto', titolo: 'Decidi dove tenere le braccia',
        testo: 'Tese in avanti è il modo più leggero. Poi vengono le braccia incrociate sul petto e, più difficili, le mani dietro la testa.' },
      { chiave: 'testa', tipo: 'assetto', titolo: 'Lascia tranquillo il collo',
        testo: 'Tienilo nella sua curva naturale, con il mento lontano dal petto.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Arrotola il busto di poco',
        testo: 'Soffia fuori l\'aria, raccogli il bacino e solleva solo testa, spalle e scapole. La bassa schiena resta giù.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Srotolati con calma',
        testo: 'Spalle e testa si riappoggiano piano, mentre la pancia continua a lavorare.' }
    ],
    errori: [
      { chiave: 'mento-al-petto', passo: 'testa', titolo: 'Mani che tirano la testa',
        testo: 'Il mento si schiaccia sul petto e il collo perde la sua curva. Le mani sostengono e basta.' },
      { chiave: 'salita-di-anca', passo: 'salita', titolo: 'Salire con le anche',
        testo: 'La schiena si raddrizza e il busto sale tutto d\'un pezzo. Porta le braccia in avanti, è più leggero, e torna ad arrotolarti.' },
      { chiave: 'slancio', passo: 'discesa', titolo: 'Rimbalzare fra una ripetizione e l\'altra',
        testo: 'Lo strappo toglie lavoro alla pancia. Rallenta, soprattutto mentre torni giù.' }
    ]
  },

  'reverse-crunch': {
    muscoli: { principali: ['retto dell\'addome'], secondari: [] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Scegli dove sdraiarti',
        testo: 'Sul pavimento è più semplice. Su una panca inclinata la fatica cresce con la pendenza.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Porta su le cosce',
        testo: 'Sdraiato sulla schiena, piega le anche circa ad angolo retto e tieni flesse le ginocchia.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Stacca il bacino',
        testo: 'Arrotola soltanto la bassa schiena, così le ginocchia si avvicinano al busto. La parte alta resta appoggiata.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Manda le gambe verso il soffitto',
        testo: 'Vanno in alto, senza oscillare. Intanto soffia fuori l\'aria con forza.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riappoggia il bacino',
        testo: 'Prima di ripartire torna ogni volta con il fondo della schiena sul piano.' }
    ],
    errori: [
      { chiave: 'solo-gambe', passo: 'salita', titolo: 'Muovere solo le gambe',
        testo: 'Le cosce si avvicinano ma il bacino non si stacca. Il gesto comincia da lui.' },
      { chiave: 'schiena-alta', passo: 'salita', titolo: 'Arrotolarsi troppo',
        testo: 'Si solleva anche la parte alta della schiena. Fermati quando è salito il solo bacino.' },
      { chiave: 'gambe-indietro', passo: 'arrivo', titolo: 'Gambe spinte indietro',
        testo: 'Lo slancio prende il posto dei muscoli. Pensa ai piedi che salgono dritti.' }
    ]
  },

  'sit-up': {
    avvertenza: 'Evitalo se hai problemi ai dischi della schiena: sollecita la zona lombare.',
    muscoli: { principali: ['retto dell\'addome', 'flessori dell\'anca'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Apri le gambe a rana',
        testo: 'Sdraiato, piedi vicini, ginocchia in fuori, braccia incrociate sul petto. Metti un asciugamano sotto la bassa schiena.' },
      { chiave: 'avvio', tipo: 'movimento', titolo: 'Comincia come un crunch',
        testo: 'Raccogli il bacino e arrotola il busto dalle spalle. La bassa schiena non si stacca subito.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Sali fino a sederti',
        testo: 'Ora lavorano le anche: il busto si raddrizza e le spalle passano oltre il bacino.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Torna a terra piano',
        testo: 'Riappoggia la schiena e poi le spalle, frenando per tutta la corsa.' }
    ],
    errori: [
      { chiave: 'schiena-tesa', passo: 'avvio', titolo: 'Schiena che si alza rigida',
        testo: 'Tirano solo le anche e la zona lombare rischia di più. Allenati prima con il crunch.' },
      { chiave: 'lasciarsi-cadere', passo: 'discesa', titolo: 'Lasciarsi cadere',
        testo: 'Il busto ricade di colpo. Frenalo per tutta la strada, fino a terra.' }
    ]
  },

  'crunch-incrociato': {
    muscoli: { principali: ['retto dell\'addome'], secondari: ['obliqui'] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Preparati come per il crunch',
        testo: 'Sulla schiena, gambe piegate e piedi fermi a terra. Mani dietro la testa, gomiti larghi.' },
      { chiave: 'testa', tipo: 'assetto', titolo: 'Proteggi il collo',
        testo: 'Conserva la sua curva naturale. Prima tutte le ripetizioni da una parte, dopo quelle dall\'altra.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Solleva una spalla e gira appena',
        testo: 'Mentre soffi, punta un gomito al ginocchio del lato opposto. Da terra si alza una scapola sola.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Torna giù senza mollare',
        testo: 'La spalla e la testa si riappoggiano lentamente, con la pancia ancora attiva.' }
    ],
    errori: [
      { chiave: 'mento-al-petto', passo: 'testa', titolo: 'Collo piegato in avanti',
        testo: 'Le mani tirano e il mento finisce sul petto. Alleggerisci la presa.' },
      { chiave: 'slancio', passo: 'salita', titolo: 'Girarsi di scatto',
        testo: 'La spinta iniziale fa il lavoro al posto della pancia. Vai piano: bastano pochi gradi.' }
    ]
  },

  'reverse-crunch-incrociato': {
    avvertenza: 'È per chi ha già addominali allenati e sa controllare bene il bacino.',
    muscoli: { principali: ['retto dell\'addome', 'obliqui'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Porta su le cosce',
        testo: 'Sdraiato a terra o su una panca inclinata, anche ad angolo retto e ginocchia piegate.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Stacca il bacino e giralo appena',
        testo: 'Le cosce vengono verso il busto con una piccola rotazione. Si muove solo la bassa schiena.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Punta le gambe in alto',
        testo: 'Falle salire senza dondolare, mentre butti fuori l\'aria.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Rimetti dritto il bacino',
        testo: 'Riappoggialo e riportalo al centro prima della ripetizione seguente.' }
    ],
    errori: [
      { chiave: 'schiena-alta', passo: 'salita', titolo: 'Arrotolare tutta la schiena',
        testo: 'Si stacca anche la parte alta. Accorcia il movimento e fermati al bacino.' },
      { chiave: 'gambe-indietro', passo: 'arrivo', titolo: 'Gambe spinte indietro',
        testo: 'Così lavora lo slancio. Dirigi i piedi verso il soffitto.' }
    ]
  },

  'side-plank': {
    avvertenza: 'Se hai problemi alle spalle scegli un altro esercizio.',
    muscoli: { principali: ['obliqui', 'quadrato dei lombi'], secondari: ['medio gluteo'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Mettiti sul fianco',
        testo: 'Ti reggono un avambraccio, con il suo gomito, e i piedi uniti.' },
      { chiave: 'livello', tipo: 'assetto', titolo: 'Scegli piede o ginocchio',
        testo: 'Se è troppo duro, o la bassa schiena ti fa male, appoggia a terra il ginocchio invece del piede.' },
      { chiave: 'allineamento', tipo: 'movimento', titolo: 'Fai una linea sola',
        testo: 'Testa, spalle, busto e bacino uno di seguito all\'altro, senza curve di lato.' },
      { chiave: 'tenuta', tipo: 'movimento', titolo: 'Resisti alla gravità',
        testo: 'Tieni il bacino in alto finché riesci, senza che si inclini da un lato.' }
    ],
    errori: [
      { chiave: 'testa-giu', passo: 'allineamento', titolo: 'Testa che pende',
        testo: 'Il collo si piega verso il pavimento. Riportala sul prolungamento della schiena.' },
      { chiave: 'bacino-cade', passo: 'tenuta', titolo: 'Bacino che scende',
        testo: 'Il fianco cede e la schiena si piega di lato. Rialzalo, oppure passa al ginocchio.' }
    ]
  },

  'ab-wheel': {
    avvertenza: 'Non è un esercizio da cui iniziare: serve una pancia già allenata.',
    muscoli: { principali: ['addominali'], secondari: ['muscoli davanti del corpo'] },
    passi: [
      { chiave: 'livello', tipo: 'assetto', titolo: 'Chiediti se sei pronto',
        testo: 'Se sei agli inizi, rinforza prima gli addominali con esercizi più facili.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'In ginocchio, mani sulla ruota',
        testo: 'Appoggia le ginocchia a terra e afferra le due impugnature.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Allungati piano in avanti',
        testo: 'Braccia tese e bacino raccolto. Spalle, busto e bacino scendono insieme, su una stessa linea.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Torna indietro senza cedere',
        testo: 'Richiama la ruota verso di te con il bacino ancora bloccato.' }
    ],
    errori: [
      { chiave: 'troppo-presto', passo: 'livello', titolo: 'Cominciare da qui',
        testo: 'È fra i più impegnativi. Costruisci prima la forza, poi tornaci.' },
      { chiave: 'schiena-inarcata', passo: 'discesa', titolo: 'Pancia che cede',
        testo: 'Il bacino si sblocca e la bassa schiena si inarca. Vai meno lontano e tienilo raccolto.' }
    ]
  },

  'leg-raise': {
    muscoli: { principali: ['addominali'], secondari: ['flessori dell\'anca'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Trova un sostegno in alto',
        testo: 'Puoi restare appeso a una sbarra o alla spalliera, oppure usare l\'attrezzo che ti regge sui gomiti.' },
      { chiave: 'ginocchia', tipo: 'assetto', titolo: 'Regola la difficoltà',
        testo: 'Con le ginocchia piegate è più facile. Più le distendi, più le gambe pesano.' },
      { chiave: 'partenza', tipo: 'assetto', titolo: 'Lascia pendere le gambe',
        testo: 'Distese verso il basso, con i piedi che non toccano terra.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Alza le ginocchia',
        testo: 'Sali senza fretta e fermati quando le cosce sono orizzontali.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Aspetta un attimo, poi scendi',
        testo: 'Fermati un istante in alto e accompagna le gambe giù, senza fretta.' },
      { chiave: 'sosta', tipo: 'movimento', titolo: 'Fermati anche in basso',
        testo: 'Una breve pausa a gambe distese spegne il dondolio prima di risalire.' }
    ],
    errori: [
      { chiave: 'gambe-tese', passo: 'ginocchia', titolo: 'Gambe tese a ogni costo',
        testo: 'Con i muscoli dietro la coscia corti non riesci a tenerle a squadra. Piega le ginocchia quanto serve.' },
      { chiave: 'oscillazione', passo: 'sosta', titolo: 'Dondolare',
        testo: 'Il corpo prende slancio e la pancia lavora meno. Riparti solo da fermo.' }
    ]
  },

  'flessioni-anca-supino': {
    muscoli: { principali: ['trasverso dell\'addome', 'obliqui'], secondari: ['flessori dell\'anca'] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Schiaccia la bassa schiena a terra',
        testo: 'Sdraiato, gambe piegate e piedi giù. Porta in dentro la pancia e continua a respirare.' },
      { chiave: 'controllo', tipo: 'assetto', titolo: 'Blocca il bacino',
        testo: 'Le due ossa sporgenti davanti restano alla stessa altezza e la schiena non si solleva mai.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Stacca un piede',
        testo: 'Solleva una gamba sola, con il ginocchio piegato. Sotto la schiena non deve cambiare nulla.' },
      { chiave: 'distensione', tipo: 'movimento', titolo: 'Allunga la gamba',
        testo: 'Distendi il ginocchio poco per volta, fino quasi a toccare il pavimento.' }
    ],
    errori: [
      { chiave: 'apnea', passo: 'assetto', titolo: 'Trattenere il respiro',
        testo: 'La pancia può restare contratta mentre l\'aria entra ed esce. Respira con regolarità.' },
      { chiave: 'collo-teso', passo: 'assetto', titolo: 'Petto e collo che si irrigidiscono',
        testo: 'Aiutano la pancia al posto suo. Rilassali e riduci lo sforzo.' },
      { chiave: 'bacino-ruota', passo: 'salita', titolo: 'Bacino che gira',
        testo: 'Un fianco si abbassa insieme alla gamba. Riporta i due lati alla stessa altezza.' },
      { chiave: 'lombare-staccata', passo: 'distensione', titolo: 'Schiena che si solleva',
        testo: 'La gamba pesa troppo per la forza che hai adesso. Torna al livello prima, con il ginocchio piegato.' }
    ]
  }

});
