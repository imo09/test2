// SCHEDE ESSENZIALI, GAMBE (contratto, punto 22). Stesse regole di 29-schede.js: solo testi, le chiavi non cambiano mai.
// avvertenza (facoltativa): una riga per chi dovrebbe evitare o limitare l'esercizio.
// Prova: prove/schede-volume2.test.mjs

for (const [id, nome, attrezzo, tipo] of [
  ['affondo', 'Affondo', 'manubri', 'multi'],
  ['squat-bulgaro', 'Squat bulgaro', 'manubri e panca', 'multi'],
  ['stacco', 'Stacco da terra', 'bilanciere', 'multi'],
  ['step-up', 'Step-up', 'manubri e gradino', 'multi'],
  ['hack-squat', 'Hack squat', 'macchina', 'multi'],
  ['pressa', 'Pressa', 'macchina', 'multi'],
  ['leg-extension', 'Leg extension', 'macchina', 'mono'],
  ['stacco-gambe-tese', 'Stacco a gambe tese', 'bilanciere o manubri', 'mono'],
  ['leg-curl', 'Leg curl da sdraiato', 'macchina', 'mono']
]) if (!ESERCIZI[id]) ESERCIZI[id] = { id, nome, gruppo: 'gambe', attrezzo, tipo, get pronto() { return id in ANIMAZIONI && id in SCHEDE; } };

Object.assign(SCHEDE, {

  'affondo': {
    muscoli: { principali: ['glutei', 'quadricipiti', 'ischiocrurali'], secondari: ['adduttori', 'abduttori'] },
    passi: [
      { chiave: 'passo', tipo: 'assetto', titolo: 'Fai un passo lungo',
        testo: 'Un piede avanti e uno dietro, più distanti di quando cammini. Agli inizi tieni un sostegno a portata di mano.' },
      { chiave: 'carico', tipo: 'assetto', titolo: 'Tieni i manubri lungo i fianchi',
        testo: 'Spalle indietro, non trascinate in avanti dal peso. In alternativa c\'è il bilanciere dietro le spalle.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi dritto',
        testo: 'Piega le gambe con il busto eretto. Davanti la tibia resta verticale, con il ginocchio sopra la caviglia.' },
      { chiave: 'fondo', tipo: 'movimento', titolo: 'Sfiora terra con il ginocchio dietro',
        testo: 'Ci arriva vicino, senza appoggiarsi.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Risali con la gamba davanti',
        testo: 'È lei che spinge. Le braccia pendono ferme, senza dondolare.' }
    ],
    errori: [
      { chiave: 'spalle-avanti', passo: 'carico', titolo: 'Spalle tirate in avanti',
        testo: 'Il peso dei manubri ti incurva. Riavvicina le scapole e gira un poco le braccia in fuori.' },
      { chiave: 'busto-avanti', passo: 'discesa', titolo: 'Busto che cade in avanti',
        testo: 'Ti sbilanci sulla gamba davanti. Pensa a scendere in verticale.' },
      { chiave: 'ginocchio-avanti', passo: 'discesa', titolo: 'Ginocchio oltre la punta',
        testo: 'Il tallone tende ad alzarsi e i glutei lavorano meno. Riporta la tibia in verticale.' },
      { chiave: 'ginocchio-dentro', passo: 'discesa', titolo: 'Ginocchio che va in dentro',
        testo: 'Si vede bene allo specchio. Riportalo sulla linea della caviglia.' }
    ]
  },

  'squat-bulgaro': {
    avvertenza: 'Chiede equilibrio: se inizi adesso, scegli prima qualcosa di più facile.',
    muscoli: { principali: ['glutei', 'quadricipiti'], secondari: ['adduttori', 'abduttori'] },
    passi: [
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Metti un piede sulla panca',
        testo: 'È dietro di te e tocca con il dorso. Fra la panca e l\'altro piede lascia lo spazio di due piedi e mezzo.' },
      { chiave: 'busto', tipo: 'assetto', titolo: 'Raddrizza il busto',
        testo: 'Non lo inclini mai durante la serie. I manubri pendono ai lati.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi fino all\'angolo retto',
        testo: 'Davanti anca e ginocchio arrivano a 90 gradi. L\'altro ginocchio passa vicino al pavimento.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Premi il pavimento con la gamba davanti',
        testo: 'Quella sulla panca aiuta il meno possibile. A fine serie scambia le gambe.' }
    ],
    errori: [
      { chiave: 'busto-avanti', passo: 'discesa', titolo: 'Buttarsi in avanti',
        testo: 'Il peso scappa oltre il piede. Scendi in verticale e tieni il ginocchio sopra la caviglia.' },
      { chiave: 'spinta-dietro', passo: 'risalita', titolo: 'Spingere con il piede sulla panca',
        testo: 'Toglie lavoro alla gamba che stai allenando. Usalo solo per l\'equilibrio.' }
    ]
  },

  'stacco': {
    avvertenza: 'Imparalo con qualcuno che ti corregge: prima il gesto, poi il peso.',
    muscoli: { principali: ['ischiocrurali', 'glutei', 'erettori spinali'], secondari: [] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'Piedi e mani al loro posto',
        testo: 'Piedi larghi come le spalle. Le mani stanno appena più in fuori delle gambe, tutte e due con il dorso in avanti.' },
      { chiave: 'bilanciere', tipo: 'assetto', titolo: 'Abbassati e accosta il bilanciere',
        testo: 'Portalo contro le tibie solo dopo essere sceso. Se i dischi sono piccoli, mettilo su due rialzi.' },
      { chiave: 'schiena', tipo: 'assetto', titolo: 'Rendi solida la schiena',
        testo: 'Bassa schiena nella sua curva, scapole ferme. Prendi aria fino a riempire la pancia.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Spingi via il pavimento',
        testo: 'A respiro bloccato, distendi anche e ginocchia insieme. Il bilanciere sale strisciando sulle gambe.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Finisci in piedi',
        testo: 'Ginocchia distese e corpo dritto. La velocità è la stessa dall\'inizio alla fine.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riporta giù con controllo',
        testo: 'La schiena resta come all\'inizio e lo sguardo segue la linea del busto.' }
    ],
    errori: [
      { chiave: 'bilanciere-presto', passo: 'bilanciere', titolo: 'Bilanciere alle tibie da in piedi',
        testo: 'Le caviglie non possono più piegarsi e il busto si inclina troppo. Prima scendi, poi accostalo.' },
      { chiave: 'bilanciere-lontano', passo: 'bilanciere', titolo: 'Bilanciere lontano dalle gambe',
        testo: 'Resta avanti rispetto alle tibie. Avvicinalo prima di sollevare.' },
      { chiave: 'schiena-curva', passo: 'schiena', titolo: 'Bassa schiena arrotondata',
        testo: 'Hai perso la curva naturale. Ritrovala prima di staccare il peso da terra.' },
      { chiave: 'bacino-prima', passo: 'salita', titolo: 'Sedere che sale per primo',
        testo: 'Le gambe si distendono e la schiena resta indietro da sola. Pensa a sprofondare con i piedi.' }
    ]
  },

  'step-up': {
    muscoli: { principali: ['grande gluteo', 'medio gluteo', 'quadricipiti'], secondari: [] },
    passi: [
      { chiave: 'gradino', tipo: 'assetto', titolo: 'Scegli il gradino',
        testo: 'Con il piede sopra, l\'anca è piegata almeno ad angolo retto. Uno più alto impegna di più il gluteo.' },
      { chiave: 'appoggio', tipo: 'assetto', titolo: 'Appoggia un piede',
        testo: 'L\'altro resta a terra. I manubri pendono lungo i fianchi.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Sali con la gamba sul gradino',
        testo: 'Usa poco la spinta del piede a terra. Visto di fronte, il ginocchio sta sopra la caviglia.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Trova l\'equilibrio in cima',
        testo: 'Distendi del tutto la gamba e resta su un piede solo, con l\'altro sollevato.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi lentamente',
        testo: 'Frena con la gamba sul gradino finché l\'altro piede tocca terra. Poi continua o cambia lato.' }
    ],
    errori: [
      { chiave: 'busto-avanti', passo: 'salita', titolo: 'Busto troppo inclinato',
        testo: 'Ti pieghi sulla coscia per salire. Resta più dritto e lascia fare alla gamba.' },
      { chiave: 'ginocchio-dentro', passo: 'salita', titolo: 'Ginocchio che va in dentro',
        testo: 'Può succedere salendo e scendendo. Tienilo sopra il piede.' },
      { chiave: 'piede-anticipato', passo: 'arrivo', titolo: 'Secondo piede su troppo presto',
        testo: 'La gamba davanti non ha finito il suo lavoro. Aspetta di essere in piedi e in equilibrio.' },
      { chiave: 'estensione-incompleta', passo: 'arrivo', titolo: 'Gamba non distesa',
        testo: 'Ti fermi in cima ancora piegato. Completa la salita prima di tornare giù.' }
    ]
  },

  'hack-squat': {
    muscoli: { principali: ['quadricipiti'], secondari: ['glutei', 'ischiocrurali'] },
    passi: [
      { chiave: 'macchina', tipo: 'assetto', titolo: 'Guarda che macchina hai',
        testo: 'Meglio quella che si muove su più piani e segue l\'inclinazione del busto. Lascia stare il vecchio tipo a un solo binario.' },
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Appoggiati e sistema i piedi',
        testo: 'Spalle e schiena contro l\'imbottitura. Metti i piedi avanti, appena oltre la larghezza delle spalle, e apri un poco le punte.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Scendi appena sotto le ginocchia',
        testo: 'Il sedere arriva poco più in basso di loro. La schiena non lascia mai l\'appoggio.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Spingi con i talloni',
        testo: 'Restano a contatto con la pedana per tutta la salita.' }
    ],
    errori: [
      { chiave: 'piedi-paralleli', passo: 'assetto', titolo: 'Piedi paralleli',
        testo: 'Le punte guardano dritte davanti. Aprile leggermente.' },
      { chiave: 'schiena-staccata', passo: 'discesa', titolo: 'Schiena che si stacca',
        testo: 'In basso perdi il contatto con l\'imbottitura. Scendi solo finché riesci a tenerlo.' },
      { chiave: 'talloni-su', passo: 'risalita', titolo: 'Talloni che si alzano',
        testo: 'Spingi di punta e lavorano i polpacci. Riporta il peso dietro.' }
    ]
  },

  'pressa': {
    avvertenza: 'Con il mal di schiena non è più sicura dello squat: il bacino deve restare appoggiato.',
    muscoli: { principali: ['quadricipiti'], secondari: ['glutei', 'ischiocrurali'] },
    passi: [
      { chiave: 'macchina', tipo: 'assetto', titolo: 'Orizzontale o a 45 gradi',
        testo: 'La prima impegna di più il davanti della coscia, la seconda chiede più lavoro alle anche.' },
      { chiave: 'piedi', tipo: 'assetto', titolo: 'Metti i piedi sulla pedana',
        testo: 'Punte un poco aperte. Se li allarghi lavorano di più glutei e dietro della coscia, se li stringi il quadricipite.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Avvicina le ginocchia al busto',
        testo: 'Piega anche e ginocchia insieme. Fermati un attimo prima che il fondo della schiena si sollevi.' },
      { chiave: 'spinta', tipo: 'movimento', titolo: 'Premi con i talloni',
        testo: 'La pedana si allontana e i talloni non se ne staccano mai.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Distendi senza bloccare',
        testo: 'Le gambe si allungano, ma le ginocchia non scattano all\'indietro.' }
    ],
    errori: [
      { chiave: 'bacino-staccato', passo: 'discesa', titolo: 'Bacino che si arrotola',
        testo: 'Sei sceso troppo: il sedere si alza e la bassa schiena si curva sotto il peso. Accorcia la discesa.' },
      { chiave: 'ginocchia-bloccate', passo: 'arrivo', titolo: 'Ginocchia spinte all\'indietro',
        testo: 'Vanno oltre la linea dritta. Fermati appena prima.' },
      { chiave: 'corsa-corta', passo: 'arrivo', titolo: 'Mezze ripetizioni pesanti',
        testo: 'Tanto carico e poco movimento. Togli peso e usa tutta la corsa che controlli.' }
    ]
  },

  'leg-extension': {
    avvertenza: 'Se hai un problema al ginocchio, la corsa va ridotta con l\'aiuto di un professionista.',
    muscoli: { principali: ['quadricipiti'], secondari: [] },
    passi: [
      { chiave: 'seduta', tipo: 'assetto', titolo: 'Regola sedile e cuscinetto',
        testo: 'Con la schiena appoggiata, il bordo del sedile arriva alla piega delle ginocchia. Il cuscinetto preme alle caviglie o un poco più su.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Distendi le ginocchia',
        testo: 'Parti ad angolo retto. I piedi stanno come viene naturale, senza tirare le punte verso di te.' },
      { chiave: 'arrivo', tipo: 'movimento', titolo: 'Fermati poco prima della fine',
        testo: 'Le gambe restano piegate di circa 10 gradi: non cercare la distensione completa.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Riabbassa con controllo',
        testo: 'Torna piano all\'angolo retto, senza rimbalzare.' }
    ],
    errori: [
      { chiave: 'caviglia-tirata', passo: 'salita', titolo: 'Punte tirate verso di te',
        testo: 'Mette in tensione il dietro della gamba e può farti arrotolare il bacino. Rilassa i piedi.' },
      { chiave: 'estensione-completa', passo: 'arrivo', titolo: 'Ginocchia del tutto distese',
        testo: 'Negli ultimi gradi il ginocchio è più sollecitato. Fermati prima.' },
      { chiave: 'slancio', passo: 'discesa', titolo: 'Palleggiare con il cuscinetto',
        testo: 'Lo lanci e lo riprendi. Accompagnalo in tutte e due le direzioni.' }
    ]
  },

  'stacco-gambe-tese': {
    avvertenza: 'Se non sai piegare le anche a schiena ferma, impara prima quel gesto senza peso.',
    muscoli: { principali: ['ischiocrurali', 'glutei'], secondari: [] },
    passi: [
      { chiave: 'presa', tipo: 'assetto', titolo: 'In piedi, mani larghe come le spalle',
        testo: 'Ginocchia distese o un poco piegate, secondo quanto sei flessibile. Vanno bene bilanciere o manubri.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Manda indietro il sedere',
        testo: 'Il busto si inclina dalle anche. Tibie e braccia restano verticali, la schiena conserva la sua curva.' },
      { chiave: 'fondo', tipo: 'movimento', titolo: 'Fermati dove la schiena tiene',
        testo: 'Il busto può arrivare quasi orizzontale. Se la curva lombare cambia prima, la tua discesa finisce lì.' },
      { chiave: 'risalita', tipo: 'movimento', titolo: 'Risali aprendo le anche',
        testo: 'Rifai la stessa strada. Si muovono le anche, non la schiena.' }
    ],
    errori: [
      { chiave: 'ginocchia-bloccate', passo: 'presa', titolo: 'Ginocchia spinte all\'indietro',
        testo: 'Tese non vuol dire forzate. Sbloccale appena.' },
      { chiave: 'schiena-curva', passo: 'fondo', titolo: 'Schiena che si arrotonda',
        testo: 'Vuoi scendere più di quanto permettono le gambe. Fletti meglio le ginocchia, oppure fermati prima.' }
    ]
  },

  'leg-curl': {
    avvertenza: 'Sconsigliato se hai i muscoli dietro la coscia molto corti, come capita a chi sta spesso seduto.',
    muscoli: { principali: ['ischiocrurali'], secondari: [] },
    passi: [
      { chiave: 'assetto', tipo: 'assetto', titolo: 'Sdraiati a pancia in giù',
        testo: 'Le rotule stanno appena fuori dal piano. Meglio se la macchina ti tiene le anche leggermente piegate.' },
      { chiave: 'cuscinetto', tipo: 'assetto', titolo: 'Regola il cuscinetto',
        testo: 'Si appoggia dietro la gamba, appena più su dei talloni.' },
      { chiave: 'salita', tipo: 'movimento', titolo: 'Piega le ginocchia ad angolo retto',
        testo: 'Porta i talloni in su e fermati a circa 90 gradi.' },
      { chiave: 'discesa', tipo: 'movimento', titolo: 'Torna giù lentamente',
        testo: 'Riapri le ginocchia con controllo. Il resto del corpo non si sposta.' }
    ],
    errori: [
      { chiave: 'anche-tese', passo: 'assetto', titolo: 'Anche del tutto distese',
        testo: 'Sulla panca piatta, con anche e ginocchia in linea, il gesto è meno favorevole. Cerca una macchina che le pieghi un poco.' },
      { chiave: 'chiusura-eccessiva', passo: 'salita', titolo: 'Talloni fino al sedere',
        testo: 'Forzi la chiusura del ginocchio. L\'angolo retto basta.' },
      { chiave: 'slancio', passo: 'discesa', titolo: 'Colpi e strappi',
        testo: 'Il corpo si muove per aiutare le gambe. Rallenta o togli peso.' }
    ]
  }

});
