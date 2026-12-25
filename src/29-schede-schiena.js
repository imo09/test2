// SCHEDE ESSENZIALI, SCHIENA (contratto, punto 22): stesso formato di src/29-schede.js, più il campo facoltativo `avvertenza` (una riga).
// Solo testi. Le chiavi non cambiano mai: le usano le animazioni e gli approfondimenti del pacchetto personale.
// Prova: prove/schede.test.mjs

for (const [id, nome, gruppo, attrezzo, tipo] of [
  ['trazioni', 'Trazioni alla sbarra', 'schiena', 'corpo libero', 'multi'],
  ['pull-down', 'Pull down ai cavi', 'schiena', 'cavo', 'mono']
]) {
  if (ESERCIZI[id]) throw new Error('Esercizio in catalogo due volte: ' + id);
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };
}

Object.assign(SCHEDE, {

  'trazioni': {
    muscoli: { principali: ['gran dorsale', 'grande rotondo', 'adduttori delle scapole'], secondari: ['bicipite'] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Afferra la sbarra',
        testo: 'Palmi in avanti o uno di fronte all\'altro. Prova a tenere il pollice dallo stesso lato delle dita.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Appenditi a braccia distese',
        testo: 'Petto in fuori, scapole vicine, schiena leggermente inarcata e addominali attivi per non dondolare.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Spingi i gomiti verso terra',
        testo: 'Le mani sono solo ganci: pensa ai gomiti che scendono, non a tirare.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Supera la sbarra con il mento',
        testo: 'Tanto basta: toccarla con il petto è più duro e non è necessario.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Torna giù frenando',
        testo: 'Distendi di nuovo i gomiti senza far oscillare il corpo.' }
    ],
    errori: [
      { chiave: 'presa-inversa', passo: 'presa', titolo: 'Palmi verso di te',
        testo: 'A braccia alte questa presa carica gomiti e avambracci. Girali in avanti.' },
      { chiave: 'anche-piegate', passo: 'assetto', titolo: 'Cosce sollevate in avanti',
        testo: 'Con le anche piegate la schiena perde la sua curva. Tieni le cosce in linea con il busto.' },
      { chiave: 'sbarra-dietro', passo: 'salita', titolo: 'Sbarra dietro la testa',
        testo: 'Forza la spalla senza far lavorare di più la schiena. Passa sempre davanti.' },
      { chiave: 'salita-corta', passo: 'arrivo', titolo: 'Salita incompleta',
        testo: 'Il mento resta sotto la sbarra. Fai meno ripetizioni, ma intere.' }
    ]
  },

  'pulley-basso': {
    muscoli: { principali: ['romboidi', 'trapezio medio', 'gran dorsale'], secondari: [] },
    passi: [
      { chiave: 'seduta', tipo: 'assetto', titolo: 'Siediti con il busto dritto',
        testo: 'Piedi sugli appoggi e schiena nella sua curva naturale. Rimani così per tutta la serie.' },
      { chiave: 'ginocchia', tipo: 'assetto', titolo: 'Piega le ginocchia quanto ti serve',
        testo: 'Se dietro le cosce sei rigido, piegale di più: il bacino resta dritto e la schiena non si curva.' },
      { chiave: 'tirata', tipo: 'movimento', titolo: 'Porta i gomiti dietro il busto',
        testo: 'Parti a braccia lunghe. L\'impugnatura arriva alla pancia e le scapole si avvicinano.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Riallunga le braccia',
        testo: 'Distendile del tutto a ogni ripetizione, con il busto fermo.' }
    ],
    errori: [
      { chiave: 'schiena-curva', passo: 'ginocchia', titolo: 'Bassa schiena che si arrotonda',
        testo: 'Il bacino rotola indietro perché le cosce tirano. Piega un po\' di più le ginocchia.' },
      { chiave: 'busto-avanti', passo: 'ritorno', titolo: 'Busto che segue il cavo',
        testo: 'Ti pieghi in avanti per allungarti. Muovi solo braccia e scapole.' }
    ]
  },

  'rematore-manubrio': {
    muscoli: { principali: ['romboidi', 'trapezio medio', 'gran dorsale'], secondari: ['bicipite'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Appoggia un ginocchio e una mano',
        testo: 'Vanno sulla panca, dalla stessa parte. L\'altra mano tiene il manubrio, a braccio disteso.' },
      { chiave: 'busto', tipo: 'assetto', titolo: 'Metti il busto quasi orizzontale',
        testo: 'Bacino e spalle sono alla stessa altezza. La gamba dal lato del manubrio sta indietro.' },
      { chiave: 'tirata', tipo: 'movimento', titolo: 'Manda il gomito verso il soffitto',
        testo: 'Pensa al braccio che sale, non alla mano che tira. Il busto non gira.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Scegli dove finisce il manubrio',
        testo: 'Verso la tasca lavora di più il gran dorsale. Accanto al busto lavorano di più romboidi e bicipite.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riabbassa fino al braccio disteso',
        testo: 'La schiena conserva la sua curva mentre il peso scende.' }
    ],
    errori: [
      { chiave: 'busto-alto', passo: 'busto', titolo: 'Busto troppo sollevato',
        testo: 'Da quasi in piedi la corsa si accorcia. Abbassa le spalle fino all\'altezza del bacino.' },
      { chiave: 'busto-ruota', passo: 'tirata', titolo: 'Busto che gira',
        testo: 'La spalla si apre verso l\'alto per aiutare il braccio. Usa un manubrio più leggero.' }
    ]
  },

  'pull-down': {
    muscoli: { principali: ['gran dorsale'], secondari: [] },
    passi: [
      { chiave: 'attrezzo', tipo: 'assetto', titolo: 'Scegli sbarra, corda o maniglie',
        testo: 'Vanno bene tutte. Con la corda la corsa si completa più facilmente, con due cavi separati ancora meglio.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Inclina bene il busto in avanti',
        testo: 'Ginocchia morbide, scapole vicine e basse, bassa schiena nella sua curva. Se è difficile, mettiti in ginocchio.' },
      { chiave: 'tirata', tipo: 'movimento', titolo: 'Porta le braccia in basso e indietro',
        testo: 'Spingi con i gomiti, che restano poco piegati, finché le mani arrivano accanto al busto.' },
      { chiave: 'ritorno', tipo: 'movimento', titolo: 'Lascia risalire le braccia',
        testo: 'Accompagna il cavo in alto e in avanti, fin dove le braccia si allungano, senza muovere il busto.' }
    ],
    errori: [
      { chiave: 'schiena-curva', passo: 'assetto', titolo: 'Schiena ingobbita',
        testo: 'Spalle chiuse e bacino girato sotto. Apri il petto, oppure lavora in ginocchio.' },
      { chiave: 'tirare-di-polso', passo: 'tirata', titolo: 'Tirare con le mani',
        testo: 'Senti soprattutto il retro delle braccia. Pensa a spingere indietro i gomiti.' }
    ]
  }

});
