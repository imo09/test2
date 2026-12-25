# La figura animata

Un solo motore (`src/26-figura.js`) disegna tutti gli esercizi. Un esercizio è un file di soli dati, `src/28-es-<id>.js`. Il motore tiene fermi gli appoggi, rifiuta le pose impossibili e controlla il realismo da solo.

## A. Scrivere un esercizio

1. Scegli nella sezione E lo scheletro della famiglia giusta e copialo in `src/28-es-<id>.js`, con l'id vero. **Un file per esercizio**, solo dati: il motore non si tocca. Se serve un attrezzo che non c'è, si registra nello stesso file (sezione D).
2. Usa le chiavi della scheda (`src/29-schede*.js`): le fasi sono **tutti** i passi di tipo movimento, nello stesso ordine; gli errori sono tutti quelli della scheda, animati in `errori` o dichiarati in `nonAnimati` con il motivo.
3. Scrivi prima i `vincoli` (sezione G), presi dalla scheda e misurati sulle foto della fonte: almeno due. Poi le pose.
4. Mettilo a punto: `node prove/fogli-figura.mjs CARTELLA --solo <id>` stampa i difetti e disegna il foglio (chiaro e scuro); `--solo <id> --misure` stampa, per la fine di ogni fase, tutti gli angoli, i punti in cm e il baricentro. CARTELLA sta fuori dalla repo.
5. **Guarda il foglio, sempre**: i controlli scoprono l'impossibile, non il brutto. Poi `node --test prove/figura.test.mjs`.

L'ordine dei file non conta: l'animazione si può registrare prima che l'esercizio entri in catalogo. Un id scritto male lo dice la prova (`animazioniSciolte`).

## B. Il formato

| Campo | Contenuto |
|---|---|
| `vista` | `'lato'` (guarda a destra), `'fronte'`, `'retro'` (da dietro), `'alto'` (in piedi si vedono busto e braccia, da sdraiati tutto il corpo e la panca) |
| `sdraiato` | `true` o `false`: che cosa mostrare dall'alto, se il busto è a mezza via (panca inclinata, crunch) |
| `ancora` | che cosa sta fermo e regge la figura, vedi C |
| `piedi` | `{ x, y, largo, punte, ... }`: caviglia in avanti, quota della suola (0 a terra), mezza distanza fra i piedi (cm), gradi delle punte in fuori. Il resto in C2 |
| `gambe` | `'piedi'` (di base: il piede ha il suo posto, la gamba si calcola) o `'libere'` (nell'aria: contano `anca`, `ginocchio`, `caviglia`, `apre`) |
| `braccia` | `'mani'` (le mani vanno a un punto, il gomito si calcola), `'appoggio'` (palmo piatto su una superficie), altrimenti contano gli angoli |
| `prese` | l'attrezzo a cui ci si tiene, per `id` o per `tipo` (`'sbarra-trazioni'`, `'leva'`, `'parallele'`, `'appoggio-gomiti'`): la mano va da sola sul punto di presa |
| `maniRif` | da dove si misurano le mani: `'mondo'`, `'spalle'` (dal punto fra le spalle, ma in verticale e orizzontale: per le braccia che pendono), `'torace'` (fra le spalle), `'bacino'` (fra le anche), `'testa'` (dal centro della testa: mani alla nuca o alle tempie) |
| `attrezzi`, `guide`, `segni` | vedi D |
| `vincoli` | che cosa rende credibile proprio questo esercizio, vedi G |
| `nonAnimati` | `[{ chiave, animato: false, motivo }]`: errori della scheda che nessuna vista mostra onestamente. Stanno fuori da `errori`, così i pulsanti della schermata non li offrono |
| `passi` | `{ chiave: { vista, fase } }`: passi della scheda da guardare da un altro punto. `vai('piano')` mostra l'esecuzione corretta da lì |
| `comune` | valori validi in tutte le pose |
| `pose` | `{ nome: { angolo: gradi } }`: solo ciò che cambia. Un angolo non scritto vale 0 |
| `fasi` | in ordine: `{ chiave, etichetta, posa, durata, tipo }`. La fase **arriva** alla sua posa, partendo da quella della fase prima. Dopo l'ultima si ricomincia. `tipo`: `'eccentrica'`, `'concentrica'`, `'tenuta'` (ferma davvero: al più il respiro), `'entrata'` (solo la prima fase, con `da`: la posa di partenza. Si vede una volta, poi il giro riparte dalla fase dopo). Facoltativo `passa: [{ posa, quando }]`, con `quando` fra 0 e 1 |
| `asimmetrico` | `true` se destra e sinistra fanno cose diverse (C2). Di lato si vedono anche il braccio e la gamba lontani, più chiari |
| `ferma` | la fase da mostrare a figura ferma |
| `errori` | `{ chiave, etichetta, fase, quando, evidenza, trascina, mostra, segni, pose, comune, fasi, vista, ammette, ancora, piedi, prese, attrezzi }`: solo le differenze dal corretto |

1. **Errori**: `pose` e `comune` riscrivono i soli valori indicati, `fasi` i campi di una fase (per esempio `{ risalita: { passa: [...] } }`), `vista` cambia il punto di vista. `fase` è quella in cui l'errore si vede meglio; `quando` (fra 0 e 1) il punto della fase, se non è la fine. Se l'errore nasce a metà corsa gli serve una sua posa intermedia.
   **Assetto sbagliato** (sedile troppo alto, panca troppo bassa, piede vicino): `ancora`, `piedi`, `prese` e `attrezzi: { <id o tipo>: { campo: valore } }` cambiano solo in quell'errore. Con `evidenza: ['attrezzo']` l'attrezzo spostato si accende e quello giusto resta tratteggiato.
2. **`evidenza`**: `coscia`, `gamba`, `piede`, `braccio`, `avambraccio`, `mano` (come è girata), `tronco`, `lombare`, `dorso` (schiena alta), `testa`, `attrezzo`. Ogni parte si accende da sola, solo quando è lei a essere diversa da quella giusta, che resta tratteggiata. Dev'essere una volta per giro. Si può essere più precisi:
   - **un lato solo**, con `asimmetrico: true`: `cosciaD`, `gambaD`, `piedeS`, `braccioS`, `avambraccioD`, `manoS`. L'altro lato, se si sposta, va in `trascina` (anche lì con il lato). Senza lato vale come sempre: si accende ogni lato che è diverso. Esempio: `evidenza: ['cosciaD', 'gambaD'], trascina: ['cosciaS', 'gambaS']`.
   - **un pezzo solo della panca**: `schienale` o `seduta`, quando l'errore cambia una `panca` inclinata in `attrezzi`. Esempio: `evidenza: ['schienale', 'braccio'], attrezzi: { panca: { inclinazione: 25 } }`. Una panca piana è un pezzo unico e si accende tutta.
   - `dorso` si accende in tutte le viste: di lato un tratto della schiena, nelle altre la linea fra collo e spalla, dal lato che cambia.
3. **`trascina`**: le parti che cambiano solo di conseguenza. Una parte che si scosta e non sta né qui né in `evidenza` è un difetto: chi guarda la prenderebbe per l'errore.
4. **`mostra`**: vincoli (sezione G) che l'errore **deve** rispettare nel suo momento: il ginocchio più interno della caviglia, il vuoto sotto le spalle. Così l'errore si vede davvero
5. **`ammette`**: le regole che quell'errore viola per natura, fra `appoggi`, `baricentro`, `carico`, `traiettoria`, `gravita`, `assetto`, `contatto`, `tenuta`. Le altre non si sospendono: un errore è un gesto sbagliato, non impossibile.

## C. Angoli, ancore e misure

Misure in cm su una persona di 175 cm, x in avanti, y in alto dal pavimento. In piedi a braccia distese tutto vale 0.

| Angolo | Verso positivo | Limiti |
|---|---|---|
| `caviglia` | la tibia va in avanti | da -50 a 38 |
| `ginocchio` | si piega (meno: oltre la linea dritta, solo negli errori) | da 0 a 145; negli errori da -8 |
| `anca` | coscia e busto si avvicinano | da -20 a 130 |
| `ginocchia` | in fuori (meno: in dentro) | da -30 a 45 |
| `tallone` | si alza, le dita restano a terra | da 0 a 80 |
| `apre` | la coscia nell'aria si allontana dall'altra (solo `gambe: 'libere'`) | da -25 a 45 |
| `lombare`, `toracica` | la schiena si arrotonda | da -30 a 45, da -20 a 35 |
| `collo` | mento verso il petto | da -60 a 50 |
| `piega` | il busto si piega di lato, verso destra | da -35 a 35 |
| `torsione` | il busto gira verso destra | da -45 a 45 |
| `bacinoPiega`, `bacinoGira` | il bacino si inclina o gira verso destra | da -30 a 30, da -60 a 60 |
| `colloPiega`, `colloGira` | la testa si piega o gira verso destra | da -40 a 40, da -70 a 70 |
| `scapole` | spalle verso le orecchie | da -15 a 30 |
| `protrazione` | spalle in avanti (meno: scapole vicine) | da -20 a 30 |
| `spalla` | il braccio si alza (con `piano: 90` il meno lo porta dietro) | da -60 a 180 |
| `piano` | direzione dell'alzata: 0 di lato, 30 piano scapolare, 90 in avanti | da -30 a 130 |
| `rotazione` | extrarotazione della spalla | da -70 a 90 |
| `gomito` | si piega | da 0 a 150 |
| `avambraccio` | pronazione (meno: supinazione, palmo verso l'alto) | da -80 a 80 |
| `polso` | verso il palmo | da -70 a 80 |

Altri valori di posa, non angoli articolari:

1. `maniX`, `maniY`, `maniZ`: posizione della mano (avanti, alto, distanza dal centro) nel riferimento `maniRif`. Con `'torace'` e `'bacino'` "alto" segue la colonna: da sdraiati `maniX` è l'altezza sopra il petto.
2. `gomiti`: 0 puntano verso i fianchi, 90 in fuori. `gomitiAvanti`: più in avanti con il più (di base -12).
3. `tronco`: inclinazione del bacino, con le ancore che non partono dai piedi o dalle ginocchia. 0 in piedi, -90 supino, 90 a pancia in giù. In alternativa `dorso`: si dà l'inclinazione della schiena alta e il bacino si ricava (le spalle restano a terra, il bacino si arrotola).
4. Con una sbarra o un bilanciere in mano il pollice sta parallelo all'asta: di `avambraccio` conta solo il segno (più: palmi in avanti, meno: verso di sé), i gradi li calcola il motore.
5. `bacinoX`, `bacinoY`, `piediX`, `piediY`: spostamenti: per gli errori in cui un appoggio si stacca, per un piede che fa il passo, per il corpo con l'ancora `libero`. `bacinoZ`: il bacino si sposta sopra il piede destro (più) o sinistro (meno), per chi sta su una gamba.
6. `punte`, `pianta`: gradi in più rispetto a quelli scritti in `piedi`. `dita`: dove guardano le dita del palmo appoggiato (0 avanti, 90 in fuori, 180 indietro).
7. `leva` (gradi: 0 pende dal perno, con il più va in avanti) e `carrello` (cm lungo la guida): vedi D.
8. **Dal gomito al resto.** Con le mani a un punto si può scrivere `gomito` (quanto è piegato) e lasciare al motore la misura che manca: con l'ancora `mani` l'altezza del corpo; nei piegamenti (`punta: true`, `braccia: 'appoggio'`, senza `tallone`) l'inclinazione del corpo; con `maniRif: 'mondo'` la `maniX` che non hai scritto (ruota) o la `maniY` che non hai scritto (bilanciere appeso alle braccia). È il modo più sicuro di avere braccia distese: `gomito: 6`, mai 0.
9. **Dove va il gomito.** `gomiti` e `gomitiAvanti`, oppure `rotazione` (gradi di rotazione della spalla) senza `gomiti`: il motore cerca il gomito che la rispetta. Con le braccia sopra la testa o davanti è più facile la seconda.

10. **Ginocchio oltre la linea dritta**, solo nelle pose di un errore: `ginocchio: -7`. Con l'ancora `piedi` e con `gambe: 'libere'` basta scriverlo: `pose: { giu: { caviglia: -16, ginocchio: -7, anca: 81 } }`.
11. **Dal ginocchio al carrello.** Con i piedi, o l'ancora, su un carrello si può scrivere `ginocchio` e il motore sposta il carrello quanto serve: vale sul `carrello` scritto nella posa. Va scritto in tutte le pose di quella variante, perché dove manca vale 0. Così si blocca il ginocchio nella pressa: `pose: { giu: { ginocchio: 79 }, su: { ginocchio: -7 } }`.

### C1. Ancore: che cosa regge il corpo

| `ancora.tipo` | Resta fermo | Si danno | Si ricava |
|---|---|---|---|
| `piedi` | piedi a terra | caviglia, ginocchio, anca | tutto il resto |
| `bacino` (`x`, `y`) | l'anca | `tronco` | gambe, con i piedi fermi |
| `schiena` (`x`, `y`, `quota`) | il punto della schiena sullo spigolo; `quota` da 0 (ultima costola) a 1 (spalle) | `tronco` | bacino e gambe |
| `avambracci` (`x`, `largo`) | gomiti, mani e punte dei piedi | caviglia, ginocchio, anca, colonna | inclinazione del corpo, talloni |
| `mani` (`sopra: true` se il corpo sta sopra le mani) | le mani sulla presa | `tronco`, `gomito`, angoli delle gambe | altezza del corpo, e di quanto si sposta perché il baricentro stia sulla verticale della presa. `bacinoX` lo fa dondolare |
| `libero` (`x`, `y`) | nulla di suo: lo tengono mani e piedi | `tronco`, `bacinoX`, `bacinoY` | braccia e gambe |
| `ginocchia` (`x`, `y`, `lato`, `stinco`) | uno o due ginocchi, a terra o su una panca | ginocchio, anca, colonna | tutto il resto |
| `fianco` (`x` del piede, `gomito`: x del gomito) | il piede sinistro e l'avambraccio sinistro | `piega`, `apre`, angoli del braccio destro | quanto sale il corpo. Si guarda di `lato`: il davanti è verso chi legge |

1. Con `piedi`, `portante: 'S'` fa partire il corpo dal piede sinistro invece che dal destro.
2. `su: '<id del carrello>'` nell'ancora o nei `piedi`: quella parte viaggia con il carrello.

Il centro del busto sta 9 cm sopra la superficie: su una panca alta 43 l'anca va a `y: 52`. La testa è più grossa: da supini serve `collo: 6`. Sul pavimento l'anca sta a `y: 9`.

Lunghezze utili (cm): coscia 42,9; tibia 43; caviglia 6,8 sopra la suola; braccio 32,6; dal gomito al centro della mano 35 (al polso 25,6); dall'anca alla base del collo 50,4; mezze spalle 22,7; mezze anche 9,6; testa di raggio 11. Una gamba arriva a 86 cm, un braccio a 67,5: più in là il motore dice quanto manca.

### C2. Destra e sinistra, piedi e contatti

1. **Valori del solo lato sinistro**: `sinistra: { gomito: 90, tallone: 40, maniX: 50 }` dentro una posa o in `comune`. Il destro usa i valori normali, e il sinistro li eredita dove non dice altro (anche `spalla` e `rotazione`: se un errore riguarda solo il destro, riscrivi il sinistro). Serve `asimmetrico: true`.
2. **Modi diversi**: `gambe`, `braccia`, `maniRif` e `prese` accettano `{ D: ..., S: ... }`.
3. **Il piede sinistro altrove**: `piedi: { x: 0, sinistra: { x: -84, y: 0 } }`. Il lato visto da vicino è sempre il destro: mettici ciò che conta.
4. Altri campi di `piedi`, anche in `sinistra`:

| Campo | Significato |
|---|---|
| `punta: true` | poggia solo l'avampiede, il tallone è libero. Se la posa non dice `tallone`, si alza quanto basta alla caviglia (tranne il piede da cui parte il corpo). Su un gradino `tallone` può scendere fino a -30 |
| `tacco: true` | poggia solo il tallone, in (`x`, `y`); la punta sta su da sola |
| `dorso: true` | il dorso delle dita su una panca piana alta `y`, suola in su: le dita restano ferme, la caviglia si alza e si abbassa quanto chiede `flessione`. `x` è all'incirca la caviglia: la piega delle dita sta 12 cm più indietro e le dita finiscono a 19, quindi la panca deve arrivare almeno fin lì. Esempio: `sinistra: { x: -63, y: 40, dorso: true, flessione: -46 }` |
| `pianta` | inclinazione della suola: 70 per la pedana del pulley, 90 per una pressa orizzontale, 135 per una pressa a 45 gradi |
| `flessione` | l'angolo di caviglia che `punta`, `tacco` e `dorso` cercano da soli |
| `mobile` | `['salita', 'discesa']`: le fasi in cui quel piede si stacca e fa il passo (`piediX`, `piediY`). In quelle fasi l'equilibrio si giudica solo all'inizio e alla fine |

5. **Che cosa regge davvero.** Ogni piede, ginocchio e palmo dichiarato fermo deve toccare il pavimento o un appoggio, e il baricentro deve cadere dentro l'area che racchiude tutti i contatti. Un cavo con `kg` sposta il punto in cui il peso preme: scrivilo quando il corpo si inclina contro il cavo.
6. **Palmo a terra**: `braccia: 'appoggio'`, `maniX` e `maniZ` dove sta il palmo, `maniY` la quota della superficie.

## D. Attrezzi, guide, segni

| `tipo` | Campi |
|---|---|
| `manubrio` | `dove: 'mani'` (uno per mano, orientato come la mano), `'manoD'`, `'manoS'` (uno solo), `'insieme'` (uno solo, retto da due mani: pende a piombo, `sotto` cm più in basso), `'torace'` o `'bacino'` con `x`, `y`; `kg`, `raggio`, `mezzo` (mezza lunghezza), `spessore` di una testa, `mesopiede: true` se il carico deve restare sopra il piede |
| `bilanciere` | `dove: 'mani'`, `'bacino'` o `'torace'` con `x`, `y`; `kg`, `disco` (raggio), `mezza` (mezza lunghezza); `sagomato: true` (le pieghe si vedono di fronte e dall'alto) |
| `sbarra` | `dove: 'mani'`; `mezza`: l'asta attaccata a un cavo |
| `maniglia` | `dove: 'mani'` (una per mano), `'manoD'`, `'manoS'`, `'insieme'` (una stretta per due mani: triangolo) |
| `corda` | `dove: 'mani'`; `lunga` (28): dal nodo a ogni mano. Sempre tesa verso la carrucola |
| `ruota` | `dove: 'mani'`; `raggio` (9), `mezza` (16). Con `maniRif: 'mondo'` e `maniY` uguale al raggio |
| `cavo` | `x`, `y`, `z` del punto da cui parte dalla carrucola: va da solo, dritto, a sbarra, maniglia o corda. `a: 'D'` o `'S'` se serve una mano sola (due cavi: due voci). `ruota: [dx, dy]` dove sta il centro della ruota (di base `[5, 0]`). `kg` per l'equilibrio. Di lato passa davanti al corpo se mano e carrucola (`z`) stanno tutte e due a più di 17 cm dal centro, dalla parte di chi guarda; altrimenti dietro |
| `telaio` | `punti: [[x, y], ...]`: montanti e basi, una linea spezzata. È solo disegno e si vede solo di lato |
| `panca` | `x` (cerniera), `altezza`, `seduta` (cm verso destra), `schienale` (cm verso sinistra), `inclinazione` (0 piana), `verso: 'destra'` (lo schienale sale a destra, per chi ci sta sopra a pancia in giù), `largo`, `z` (centro di lato), `gambe: [x, x]` |
| `blocco` | `x`, `y` (spigolo in alto a sinistra), `lungo`, `alto`, `largo` (mezza larghezza), `z`: sedili, cuscini, panca di traverso |
| `cuscino` | un piano con qualunque inclinazione: `x`, `y` (un capo della superficie), `gradi` (verso l'altro capo: 0 a destra, 90 in alto, 180 a sinistra), `lungo`, `spesso` (7), `largo` (17), `z`, `su` (carrello). La faccia buona guarda in alto; da 90 a 180 guarda a destra (schienali). `faccia: 'sotto'` la gira: pedana della pressa, cuscino sulle spalle, sostegno davanti al petto |
| `gradino` | `x` (bordo sinistro), `alto`, `lungo` (40), `largo` (28) |
| `scott` | panca Scott: `x`, `y` (bordo alto), `lungo` (40), `gradi` (-50), `largo` |
| `sbarra-trazioni` | `x`, `y`, `mezza` (60), `palo` (quanto più avanti sta il montante), `neutra: true`. **Presa**: a `maniZ` cm dal centro (32), pollici lungo la sbarra |
| `parallele` | `x`, `y`, `lungo` (60), `largo` (27, mezza distanza). **Presa**: a metà, pollici in avanti |
| `appoggio-gomiti` | la sedia per sollevare le gambe: `x`, `y` (capo vicino al busto), `lungo` (34), `largo` (24). **Presa**: i pomelli in fondo. Lo schienale è un `cuscino` a 90 gradi |
| `leva` | gira attorno al perno `x`, `y`; `braccio` (lunghezza), `da`, `a` (corsa in gradi), `gomito` (cm di pancia, solo disegno). **Con le mani**: `largo`, `maniglia` (`'orizzontale'`, `'verticale'`, `'avanti'`), `prese: 'leva'` e la posa `leva`. **Con le gambe**: `segue` (`'gamba'` o `'coscia'`), `parte` (`'davanti'`, `'dietro'`), `rullo` (raggio), `dove` (0-1, circa dove tocca): l'angolo si ricava |
| `carrello` | scorre su una guida da `x`, `y` con inclinazione `gradi`; `da`, `a` (corsa in cm), `id`. Ci stanno sopra i cuscini, i `piedi` e l'`ancora` con `su: '<id>'`; si muove con la posa `carrello` |
| `pacco` | il pacco pesi, solo di lato: `x`, `alto`, `segue` (`'cavo'`, `'leva'`, `'carrello'`), `corsa` (moltiplicatore). Le piastre salgono da sole |

Tutti accettano `id`: serve quando ce n'è più di uno dello stesso tipo. Senza `id` conta il primo di quel tipo. **Una macchina è una composizione**: `blocco` (sedile), `cuscino` (schienale), `telaio` (struttura), `leva` o `carrello`, `pacco`: gli scheletri `leva-con-le-mani`, `leva-con-le-gambe`, `rullo-sulle-cosce`, `prono`, `carrello` e `busto-su-carrello` coprono chest press, leg extension, calf da seduto, leg curl, pressa e hack squat. Il perno di una leva spinta con le gambe va sull'asse del ginocchio (o, per le cosce, all'altezza del ginocchio): altrimenti il rullo scivola e la regola `leva` lo dice.

1. Il pavimento c'è sempre. `panca`, `blocco`, `cuscino`, `gradino`, `scott` e `appoggio-gomiti` sono solidi: il corpo non può entrarci. Si disegnano di lato, di fronte (se `largo` è sotto 60) e dall'alto quando la persona è sdraiata.
2. **Guide**: `{ tipo: 'orizzontale' | 'verticale', snodo: 'spallaD', fasi, vista }` oppure con `y` / `x`; `{ tipo: 'raggio', gradi, vista: 'alto' }`.
3. **Segni**: `{ tipo: 'pollice', fasi, vista }`, una freccia che segue l'orientamento vero della mano (di lato, quando il pollice punta verso chi guarda, diventa un cerchio con il punto; verso l'altra parte, con la croce): `segni: [{ tipo: 'pollice', fasi: ['rotazione', 'arrivo'] }]`; `{ tipo: 'palmo', vista: 'fronte' }`, il pollice disegnato e una macchia chiara sul palmo quando guarda chi legge; `{ tipo: 'mani', vista: 'fronte' }`, un riquadro con la mano ingrandita sulla sbarra (palmo o dorso), e accanto quella giusta se è un errore; `{ tipo: 'freccia', snodo, da: [x, y], a: [x, y], fasi }`, in cm dallo snodo (di fronte x va in fuori, sui due lati se lo snodo è scritto senza `D`). In un errore `segni` sostituisce quelli dell'esercizio; `[]` li toglie.

### Un attrezzo proprio

Nel file dell'esercizio, prima di `registraEsercizio`. Il nome deve essere nuovo: se serve a più esercizi, lo registra uno solo.

```js
registraAttrezzo('tappeto', {
  campi: ['x', 'lungo'],                                                          // i campi accettati: gli altri sono un difetto
  solidi: a => [{ o: [a.x, 1.5], i: 0, l: a.lungo, s: 1.5, z: 30 }],              // dove ci si appoggia: origine, gradi, lunghezza, spessore, mezza larghezza (c: centro di lato)
  ingombro: a => [[a.x, 0, 0], [a.x + a.lungo, 0, 0]],                             // punti [x, y, z] che il riquadro deve contenere
  disegna: (a, K) => (K.vista === 'lato' ? [[-6, K.tubo('fig-barra', [a.x, 1, 0], [a.x + a.lungo, 1, 0])]] : [])
});
```

| Voce | A che cosa serve |
|---|---|
| `campi` | obbligatoria |
| `solidi(a, f)` | rettangoli su cui ci si appoggia e in cui non si entra. Il motore li disegna da sé |
| `prese(a, f, s, w)` | dove va la mano: `{ punto: [x, y, z], asse }`, con `s` 1 a destra e -1 a sinistra, `w('maniZ')` il valore scritto nella posa, `asse` la direzione dell'impugnatura |
| `punti(a, f)` | punti della superficie che non devono stare dentro il corpo |
| `ingombro(a, f, i)` | punti che il riquadro deve contenere |
| `disegna(a, K, f, i)` | elenco di `[ordine, forma]`. Di lato: -6 dietro a tutto, 0 il busto, 3 la gamba, 5 il braccio, 7 davanti alla mano. Nelle altre viste `K.prof(punto)`. `K` dà `vista`, `e` (da aggiungere alla classe: si accende se è l'errore), `tubo(classe, a, b)` in cm nello spazio, `P(punto)` sul disegno, `cerchio(classe, K.P(c), r)`, `via(classe, tracciato)`, `n` (arrotonda) |
| `controlla(a, f, giro, i)` | difetti suoi: elenco di `[regola, testo]`. `giro` è un oggetto che resta per tutta l'esecuzione |
| `inMano: true`, con `unoPerMano`, `asta`, `disegnaMosso(m, K)`, `puntiMosso(m)` | un attrezzo che le mani portano con sé (`dove`): `m.centro`, `m.asse` |

Classi già pronte per il disegno: `fig-struttura`, `fig-telaio`, `fig-barra`, `fig-attrezzo`, `fig-appoggio`, `fig-corda`, `fig-perno`, `fig-ruota`, `fig-piastra`. Nessun colore scritto a mano.

## E. Da dove partire

| Esercizio nuovo | Parti da |
|---|---|
| in piedi, manubri in mano (lento avanti in piedi, push down) | `curl-manubri`, `alzate-laterali` |
| in piedi, carico appeso alle braccia | `squat-manubrio` |
| sdraiato o seduto su una panca | `panca-manubri` |
| seduto a una macchina con cavo (pulley basso) | `lat-machine` |
| schiena appoggiata a uno spigolo | `hip-thrust` |
| a terra sugli avambracci | `plank` |
| in piedi, un piede su un gradino, poi su una gamba (step-up) | scheletro `una-gamba`, qui sotto |
| passo avanti o indietro (affondo, squat bulgaro con `y` e `punta`, semi-affondo) | scheletro `passo-avanti`, qui sotto |
| supino a terra, si alza il busto (crunch, sit-up) | scheletro `supino`, qui sotto |
| supino a terra, si alza il bacino (reverse crunch, gambe libere) | scheletro `bacino-che-sale`, qui sotto |
| busto che ruota (crunch incrociato; con `bacinoGira` il bacino) | scheletro `busto-che-ruota`, qui sotto |
| sul fianco (side plank) | scheletro `fianco`, qui sotto |
| appeso alla sbarra (trazioni, leg raise) | scheletro `appeso`, qui sotto |
| sulle parallele (dip) | scheletro `parallele`, qui sotto |
| mani a terra (piegamenti) | scheletro `mani-a-terra`, qui sotto |
| mani e piedi su due panche | scheletro `due-panche`, qui sotto |
| un ginocchio e una mano sulla panca (rematore, estensioni a busto piegato) | scheletro `ginocchio-su-panca`, qui sotto |
| prono, leva dietro le gambe (leg curl) | scheletro `prono`, qui sotto |
| macchina con leva mossa dalle mani (chest press) | scheletro `leva-con-le-mani`, qui sotto |
| macchina con leva mossa dalle gambe (leg extension) | scheletro `leva-con-le-gambe`, qui sotto |
| leva sulle cosce, piedi su un gradino (calf da seduto) | scheletro `rullo-sulle-cosce`, qui sotto |
| macchina con la pedana su un carrello (pressa) | scheletro `carrello`, qui sotto |
| macchina con lo schienale su un carrello (hack squat) | scheletro `busto-su-carrello`, qui sotto |
| cavo alto, in piedi (push down, pull down) | scheletro `cavo-alto`, qui sotto |
| cavo basso, seduto (pulley) | scheletro `cavo-basso`, qui sotto |
| cavo di lato, una mano (extrarotazioni, intrarotazioni) | scheletro `cavo-di-lato`, qui sotto |
| in ginocchio con la ruota | scheletro `ruota`, qui sotto |

Gli scheletri sono volutamente poveri: niente errori, vincoli da completare con quelli della fonte, tempi e misure da rifare sulle foto. Per vederli: `node prove/fogli-figura.mjs CARTELLA --esempi` (o `--esempi --solo esempio-appeso`).

Uno scheletro minimo, che passa già i controlli (la prova esegue da questa pagina questo e tutti gli altri):

```js
registraEsercizio('curl-manubri', {
  vista: 'lato',
  piedi: { largo: 12, punte: 8 },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 8 }],
  comune: { caviglia: 3, ginocchio: 6, anca: 3, piano: 60, spalla: 8 },
  pose: { giu: { gomito: 8 }, mezzo: { gomito: 80, avambraccio: -10 }, su: { gomito: 135, avambraccio: -80 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'mezzo', durata: 0.8, tipo: 'concentrica' },
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'su', durata: 0.9, tipo: 'concentrica' },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.4, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'arrivo'
});
```

### `una-gamba`: in piedi, un piede su un gradino, poi su una gamba (step-up)

```js
registraEsercizio('una-gamba', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, y: 40, largo: 9.6, punte: 6, sinistra: { x: -37, y: 0, mobile: ['salita', 'arrivo', 'discesa'] } },
  attrezzi: [{ tipo: 'gradino', x: -13, alto: 40, lungo: 46 }, { tipo: 'manubrio', dove: 'mani', kg: 6, raggio: 5.5, mezzo: 11 }],
  vincoli: [{ tipo: 'braccio-appeso', entro: 14 }, { tipo: 'angolo', nome: 'ginocchio', max: 8, fase: 'arrivo' }, { tipo: 'angolo', nome: 'tronco', max: 16 }],
  comune: { piano: 20, spalla: 6, gomito: 4 },
  pose: {
    giu:   { caviglia: 14, ginocchio: 100, anca: 94, bacinoZ: 0 },
    mezzo: { caviglia: 17, ginocchio: 56, anca: 54, bacinoZ: 8, sinistra: { piediX: -4, piediY: 34, tallone: 35 } },
    su:    { caviglia: 3, ginocchio: 5, anca: 4, bacinoZ: 9.6, sinistra: { piediX: 23, piediY: 47, tallone: 30 } }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.8, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'arrivo', etichetta: 'Arrivo', posa: 'su', durata: 0.5, tipo: 'tenuta' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'arrivo'
});
```

### `passo-avanti`: passo avanti o indietro (affondo, squat bulgaro con `y` e `punta`, semi-affondo)

```js
registraEsercizio('passo-avanti', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'piedi', portante: 'D' },
  piedi: { x: 0, largo: 10, punte: 4, sinistra: { x: -84, punta: true } },
  attrezzi: [{ tipo: 'manubrio', dove: 'mani', kg: 8, raggio: 5.5, mezzo: 11 }],
  vincoli: [{ tipo: 'inclina', parte: 'gamba', min: -5, max: 14, fase: 'discesa' }, { tipo: 'quota', punto: 'ginocchioS', min: 6, max: 14, fase: 'discesa' }, { tipo: 'braccio-appeso', entro: 12 }],
  comune: { piano: 0, spalla: 8, gomito: 4 },
  pose: { su: { caviglia: -12, ginocchio: 22, anca: 38, sinistra: { tallone: 48 } }, giu: { caviglia: 11, ginocchio: 97, anca: 90, sinistra: { tallone: 74 } } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 1.8, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

### `supino`: supino a terra, si alza il busto (crunch, sit-up)

```js
registraEsercizio('supino', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 9 },
  piedi: { x: 46, largo: 12 },
  braccia: 'mani', maniRif: 'testa',
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'lombare', entro: 3.5 }, { tipo: 'angolo', nome: 'collo', max: 14 }],
  comune: { tronco: -90, maniX: -3, maniY: 5, maniZ: 14, gomiti: 95, gomitiAvanti: 20 },
  pose: { giu: { collo: 8 }, su: { lombare: 10, toracica: 27, collo: 10 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `bacino-che-sale`: supino a terra, si alza il bacino (reverse crunch, gambe libere)

```js
registraEsercizio('bacino-che-sale', {
  vista: 'lato',
  ancora: { tipo: 'schiena', x: 0, y: 0, quota: 0.6 }, gambe: 'libere',
  vincoli: [{ tipo: 'contatto', parte: 'torace', entro: 1 }, { tipo: 'contatto', parte: 'testa', entro: 2 }],
  comune: { dorso: -90, collo: 6, ginocchio: 80, spalla: -4, piano: 90, avambraccio: 70 },
  pose: { giu: { anca: 88 }, su: { lombare: 38, toracica: 8, anca: 92, ginocchio: 70 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `busto-che-ruota`: busto che ruota (crunch incrociato; con `bacinoGira` il bacino)

```js
registraEsercizio('busto-che-ruota', {
  vista: 'lato', asimmetrico: true, sdraiato: true,
  ancora: { tipo: 'bacino', x: 0, y: 9 }, piedi: { x: 46, largo: 12 },
  braccia: 'mani', maniRif: 'testa',
  passi: { assetto: { vista: 'retro', fase: 'salita' } },
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'angolo', nome: 'torsione', max: -25, fase: 'salita' }, { tipo: 'angolo', nome: 'collo', max: 14 }],
  comune: { tronco: -90, maniX: -3, maniY: 5, maniZ: 14, gomiti: 95, gomitiAvanti: 20 },
  pose: { giu: { collo: 8 }, su: { lombare: 10, toracica: 26, torsione: -32, collo: 10 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `fianco`: sul fianco (side plank)

```js
registraEsercizio('fianco', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'fianco', x: 0, gomito: 133 },
  vincoli: [{ tipo: 'linea', entro: 3 }, { tipo: 'angolo', nome: 'piega', min: -3, max: 3 }],
  comune: { apre: -4.5, caviglia: 0, spalla: 2, piano: 0, gomito: 12, sinistra: { apre: -3 } },
  pose: { avvio: { piega: 18 }, linea: {}, respiro: { toracica: 1 } },
  fasi: [
    { chiave: 'allineamento', etichetta: 'Allineamento', da: 'avvio', posa: 'linea', durata: 1.6, tipo: 'entrata' },
    { chiave: 'tenuta', etichetta: 'Tenuta', posa: 'linea', durata: 3.6, tipo: 'tenuta', passa: [{ posa: 'respiro', quando: 0.45 }] }
  ],
  ferma: 'tenuta'
});
```

### `appeso`: appeso alla sbarra (trazioni, leg raise)

```js
registraEsercizio('appeso', {
  vista: 'lato',
  ancora: { tipo: 'mani' }, gambe: 'libere', prese: 'sbarra-trazioni',
  attrezzi: [{ tipo: 'sbarra-trazioni', x: 0, y: 212 }],
  vincoli: [{ tipo: 'angolo', nome: 'gomito', max: 12, fase: 'discesa' }, { tipo: 'quota', punto: 'testa', rispetto: 212, min: 4, fase: 'salita' }],
  comune: { avambraccio: 80, maniZ: 32, ginocchio: 75 },
  pose: {
    giu:   { gomito: 6, tronco: -4, anca: 6, scapole: 14, collo: -8, gomiti: 60, gomitiAvanti: 10 },
    mezzo: { gomito: 72, tronco: -12, anca: 2, scapole: 2, protrazione: -6, collo: -6, gomiti: 20, gomitiAvanti: -14 },
    su:    { gomito: 140, tronco: -20, anca: -4, scapole: -8, protrazione: -10, collo: 0, gomiti: 20, gomitiAvanti: 0 }
  },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.8, tipo: 'concentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.8, tipo: 'eccentrica', passa: [{ posa: 'mezzo', quando: 0.5 }] }
  ],
  ferma: 'salita'
});
```

### `parallele`: sulle parallele (dip)

```js
registraEsercizio('parallele', {
  vista: 'lato',
  ancora: { tipo: 'mani', sopra: true }, gambe: 'libere', prese: 'parallele',
  attrezzi: [{ tipo: 'parallele', x: 0, y: 118, lungo: 64, largo: 27 }],
  vincoli: [{ tipo: 'angolo', nome: 'gomito', max: 12, fase: 'spinta' }, { tipo: 'quota', punto: 'spallaD', rispetto: 'gomitoD', min: -3, max: 5, fase: 'discesa' }],
  comune: { gomiti: 25, gomitiAvanti: -60, ginocchio: 85, anca: 0 },
  pose: { su: { gomito: 6, tronco: 4, scapole: -8 }, giu: { gomito: 100, tronco: 30, collo: -14, anca: 8, scapole: 0 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.6, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

### `mani-a-terra`: mani a terra (piegamenti)

```js
registraEsercizio('mani-a-terra', {
  vista: 'lato',
  ancora: { tipo: 'piedi' }, piedi: { x: 0, largo: 9.6, punta: true }, braccia: 'appoggio',
  vincoli: [{ tipo: 'linea', entro: 3 }],
  comune: { caviglia: 15, collo: -6, maniX: 139, maniY: 0, maniZ: 32, gomiti: 45, gomitiAvanti: -30 },
  pose: { su: { gomito: 6 }, giu: { gomito: 95 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.5, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

### `due-panche`: mani e piedi su due panche

```js
registraEsercizio('due-panche', {
  vista: 'lato',
  ancora: { tipo: 'libero' }, piedi: { x: 88, y: 43, largo: 9, tacco: true }, braccia: 'appoggio',
  attrezzi: [{ tipo: 'panca', x: -9, altezza: 43, seduta: 4, schienale: 24, largo: 90, gambe: [-28, -10] }, { tipo: 'panca', x: 82, altezza: 43, seduta: 34, gambe: [86, 110] }],
  vincoli: [{ tipo: 'inclina', parte: 'braccio', min: 40, max: 95, fase: 'discesa' }, { tipo: 'avanti', punto: 'bacino', max: 14 }],
  comune: { maniX: -7, maniY: 43, maniZ: 27, dita: 90, rotazione: 0, bacinoX: 3 },
  pose: { su: { bacinoY: 51, tronco: -4 }, giu: { bacinoY: 35 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.2, tipo: 'eccentrica' },
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.5, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

### `ginocchio-su-panca`: un ginocchio e una mano sulla panca (rematore, estensioni a busto piegato)

```js
registraEsercizio('ginocchio-su-panca', {
  vista: 'lato', asimmetrico: true,
  ancora: { tipo: 'ginocchia', lato: 'S', x: 0, y: 43 },
  piedi: { x: -9, largo: 22, punte: 5 },
  braccia: { D: 'mani', S: 'appoggio' }, maniRif: { D: 'spalle' },
  attrezzi: [{ tipo: 'panca', x: 0, altezza: 43, seduta: 72, schienale: 50, z: -16, gambe: [-38, 58] }, { tipo: 'manubrio', dove: 'manoD', kg: 14, raggio: 6, mezzo: 12 }],
  vincoli: [{ tipo: 'busto-fermo', entro: 3 }, { tipo: 'angolo', nome: 'torsione', min: -5, max: 5 }, { tipo: 'braccio-appeso', lato: 'D', entro: 8, fase: 'ritorno' }],
  comune: { collo: -16, sinistra: { ginocchio: 110, anca: 88, maniX: 52, maniY: 43, maniZ: 18, gomiti: 20 } },
  pose: { giu: { maniX: 0, maniY: -66, maniZ: 23 }, su: { maniX: -22, maniY: -24, maniZ: 26, gomiti: 20, gomitiAvanti: -60, protrazione: -8 } },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'giu', durata: 2.2, tipo: 'eccentrica' }
  ],
  ferma: 'tirata'
});
```

### `prono`: prono, leva dietro le gambe (leg curl)

```js
registraEsercizio('prono', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 69 }, gambe: 'libere',
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'blocco', x: -35, y: 60, lungo: 96, alto: 8, largo: 20 }, { tipo: 'telaio', punti: [[-24, 52], [-24, 2]] }, { tipo: 'telaio', punti: [[46, 52], [46, 2]] }, { tipo: 'telaio', punti: [[-70, 2], [76, 2], [76, 44], [66, 44]] },
    { tipo: 'leva', x: -42.6, y: 67.5, braccio: 37, segue: 'gamba', parte: 'dietro', rullo: 6 }
  ],
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'angolo', nome: 'ginocchio', max: 95, fase: 'salita' }],
  comune: { tronco: 90, collo: -20, anca: 2, maniX: 66, maniY: 46, maniZ: 24, gomiti: 60, gomitiAvanti: 60, avambraccio: 60 },
  pose: { giu: { ginocchio: 6 }, su: { ginocchio: 90, caviglia: 10 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `leva-con-le-mani`: macchina con leva mossa dalle mani (chest press)

```js
registraEsercizio('leva-con-le-mani', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 54 }, piedi: { x: 44, largo: 18, punte: 10 }, prese: 'leva',
  attrezzi: [
    { tipo: 'blocco', x: -14, y: 45, lungo: 36, alto: 7, largo: 18 }, { tipo: 'cuscino', x: -10, y: 50, gradi: 98, lungo: 66, spesso: 7, largo: 16 },
    { tipo: 'telaio', punti: [[4, 38], [4, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [34, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [-44, 184], [26, 184]] },
    { tipo: 'leva', x: 26, y: 184, braccio: 87, largo: 36, maniglia: 'orizzontale', da: -14, a: 22 }, { tipo: 'pacco', x: -62, alto: 130, segue: 'leva' }
  ],
  vincoli: [{ tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'angolo', nome: 'scapole', max: -4 }, { tipo: 'inclina', parte: 'avambraccio', min: -115, max: -65 }],
  comune: { tronco: -8, scapole: -8, protrazione: -10, collo: 2, avambraccio: 80 },
  pose: { chiuso: { leva: -8, gomiti: 62, gomitiAvanti: -30 }, aperto: { leva: 18, gomiti: 60 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'aperto', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'chiuso', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'spinta'
});
```

### `leva-con-le-gambe`: macchina con leva mossa dalle gambe (leg extension)

```js
registraEsercizio('leva-con-le-gambe', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 64 }, gambe: 'libere',
  braccia: 'mani', maniRif: 'bacino',
  attrezzi: [
    { tipo: 'blocco', x: -14, y: 55, lungo: 50, alto: 8, largo: 18 }, { tipo: 'cuscino', x: -11, y: 60, gradi: 100, lungo: 58, largo: 16 },
    { tipo: 'telaio', punti: [[4, 47], [4, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [40, 2]] }, { tipo: 'telaio', punti: [[-44, 2], [-44, 56], [-14, 56]] },
    { tipo: 'leva', x: 42.9, y: 64, braccio: 37, segue: 'gamba', parte: 'davanti', rullo: 6 }, { tipo: 'pacco', x: -60, alto: 120, segue: 'leva' }
  ],
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'coscia', dove: 0.4, entro: 4 }, { tipo: 'angolo', nome: 'ginocchio', min: 8, fase: 'salita' }],
  comune: { tronco: -10, anca: 80, maniX: 8, maniY: -4, maniZ: 24, gomiti: 30, gomitiAvanti: -60 },
  pose: { giu: { ginocchio: 98 }, su: { ginocchio: 12, caviglia: -8 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `rullo-sulle-cosce`: leva sulle cosce, piedi su un gradino (calf da seduto)

```js
registraEsercizio('rullo-sulle-cosce', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 58 }, piedi: { x: 30, y: 14, largo: 10, punta: true },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'blocco', x: -16, y: 49, lungo: 30, alto: 7, largo: 18 }, { tipo: 'telaio', punti: [[-2, 42], [-2, 2], [88, 2], [88, 78]] }, { tipo: 'gradino', x: 38, alto: 14, lungo: 20, largo: 22 },
    { tipo: 'leva', x: 88, y: 78, braccio: 54, segue: 'coscia', parte: 'davanti', rullo: 5, dove: 0.8 }
  ],
  vincoli: [{ tipo: 'busto-fermo', entro: 2 }, { tipo: 'quota', punto: 'talloneD', max: 9, fase: 'discesa' }],
  comune: { maniX: 34, maniY: 82, maniZ: 14, gomiti: 20 },
  pose: { giu: { tallone: -16 }, su: { tallone: 24 } },
  fasi: [
    { chiave: 'salita', etichetta: 'Salita', posa: 'su', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'salita'
});
```

### `carrello`: macchina con la pedana su un carrello (pressa)

```js
registraEsercizio('carrello', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 42 }, piedi: { x: 38, y: 104, pianta: 135, largo: 16, punte: 10, su: 'slitta' },
  braccia: 'mani', maniRif: 'bacino',
  attrezzi: [
    { tipo: 'cuscino', x: 0, y: 31.7, gradi: 152, lungo: 86, largo: 18 }, { tipo: 'cuscino', x: 0, y: 32, gradi: 12, lungo: 22, largo: 18 }, { tipo: 'telaio', punti: [[-60, 2], [-60, 50]] }, { tipo: 'telaio', punti: [[-66, 2], [90, 2], [80, 146]] }, { tipo: 'telaio', punti: [[0, 26], [0, 2]] },
    { tipo: 'carrello', id: 'slitta', x: 42, y: 108, gradi: 45, da: 0, a: 40 },
    { tipo: 'cuscino', x: 55, y: 87, gradi: 135, lungo: 52, spesso: 5, largo: 28, faccia: 'sotto', su: 'slitta' }
  ],
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 2 }, { tipo: 'contatto', parte: 'torace', entro: 2 }, { tipo: 'angolo', nome: 'ginocchio', min: 5 }],
  comune: { tronco: -64, collo: 10, maniX: 4, maniY: -6, maniZ: 26, gomiti: 30 },
  pose: { giu: { carrello: 0 }, su: { carrello: 17 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'su', durata: 1.8, tipo: 'concentrica' },
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' }
  ],
  ferma: 'spinta'
});
```

### `busto-su-carrello`: macchina con lo schienale su un carrello (hack squat)

```js
registraEsercizio('busto-su-carrello', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 92, su: 'slitta' }, piedi: { x: 32, y: 8, largo: 16, punte: 14 },
  braccia: 'mani', maniRif: 'torace',
  attrezzi: [
    { tipo: 'gradino', x: 16, alto: 8, lungo: 46, largo: 32 }, { tipo: 'telaio', punti: [[-56, 176], [-56, 2], [16, 2]] },
    { tipo: 'carrello', id: 'slitta', x: -26, y: 120, gradi: -70, da: -4, a: 48 },
    { tipo: 'cuscino', x: -4.5, y: 77.6, gradi: 110, lungo: 76, largo: 18, su: 'slitta' }, { tipo: 'cuscino', x: -28, y: 143, gradi: 20, lungo: 18, spesso: 5, z: 17, largo: 6, su: 'slitta', faccia: 'sotto' },
    { tipo: 'cuscino', x: -28, y: 143, gradi: 20, lungo: 18, spesso: 5, z: -17, largo: 6, su: 'slitta', faccia: 'sotto' }
  ],
  vincoli: [{ tipo: 'contatto', parte: 'bacino', entro: 1 }, { tipo: 'contatto', parte: 'torace', entro: 1.5 }, { tipo: 'ginocchia-in-linea', entro: 4 }],
  comune: { tronco: -20, collo: 14, maniX: 22, maniY: 2, maniZ: 24, gomiti: 20, ginocchia: 6 },
  pose: { su: { carrello: 0 }, giu: { carrello: 36 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'giu', durata: 2.6, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'su', durata: 1.8, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

### `cavo-alto`: cavo alto, in piedi (push down, pull down)

```js
registraEsercizio('cavo-alto', {
  vista: 'lato',
  piedi: { largo: 13, punte: 8 },
  attrezzi: [
    { tipo: 'telaio', punti: [[62, 2], [62, 208], [42, 208]] }, { tipo: 'telaio', punti: [[40, 2], [92, 2]] }, { tipo: 'pacco', x: 78, alto: 150, segue: 'cavo' },
    { tipo: 'cavo', x: 36, y: 204 }, { tipo: 'sbarra', dove: 'mani', mezza: 24 }
  ],
  vincoli: [{ tipo: 'gomiti-fermi', entro: 3 }, { tipo: 'busto-fermo', entro: 3 }, { tipo: 'angolo', nome: 'gomito', max: 10, fase: 'spinta' }],
  comune: { caviglia: 6, ginocchio: 10, anca: 12, collo: -4, scapole: -4, piano: 85, spalla: 14, avambraccio: 78 },
  pose: { su: { gomito: 98 }, giu: { gomito: 6 } },
  fasi: [
    { chiave: 'spinta', etichetta: 'Spinta', posa: 'giu', durata: 1.4, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'su', durata: 2.2, tipo: 'eccentrica' }
  ],
  ferma: 'spinta'
});
```

### `cavo-basso`: cavo basso, seduto (pulley)

```js
registraEsercizio('cavo-basso', {
  vista: 'lato',
  ancora: { tipo: 'bacino', x: 0, y: 40 }, piedi: { x: 89, y: 34, pianta: 70, largo: 12 },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [
    { tipo: 'panca', x: 0, altezza: 31, seduta: 48, schienale: 22, largo: 34, gambe: [-14, 40] }, { tipo: 'cuscino', x: 81.7, y: 14, gradi: 70, lungo: 44, spesso: 4, largo: 24, faccia: 'sotto' },
    { tipo: 'telaio', punti: [[-26, 2], [126, 2], [126, 150]] }, { tipo: 'cavo', x: 116, y: 60 }, { tipo: 'maniglia', dove: 'insieme' }
  ],
  vincoli: [{ tipo: 'angolo', nome: 'tronco', min: -8, max: 8 }, { tipo: 'angolo', nome: 'lombare', min: -10, max: 4 }, { tipo: 'avanti', punto: 'gomitoD', rispetto: 'spallaD', max: -5, fase: 'tirata' }],
  comune: { maniZ: 10, gomiti: 12, lombare: -4, toracica: 3 },
  pose: { avanti: { maniX: 62, maniY: 70, protrazione: 6 }, dietro: { maniX: 16, maniY: 66, tronco: -3, protrazione: -14, scapole: -6, gomitiAvanti: -55, gomiti: 30 } },
  fasi: [
    { chiave: 'tirata', etichetta: 'Tirata', posa: 'dietro', durata: 1.5, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'avanti', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'tirata'
});
```

### `cavo-di-lato`: cavo di lato, una mano (extrarotazioni, intrarotazioni)

```js
registraEsercizio('cavo-di-lato', {
  vista: 'alto', asimmetrico: true,
  piedi: { largo: 13, punte: 8 },
  attrezzi: [{ tipo: 'cavo', x: 22, y: 101, z: -95, a: 'D' }, { tipo: 'maniglia', dove: 'manoD' }],
  passi: { assetto: { vista: 'fronte', fase: 'rotazione' } },
  vincoli: [{ tipo: 'gomiti-fermi', entro: 2 }, { tipo: 'angolo', nome: 'gomito', min: 85, max: 95 }],
  comune: { caviglia: 3, ginocchio: 5, anca: 3, spalla: 4, piano: 30, gomito: 90, sinistra: { spalla: 6, gomito: 6, rotazione: 0 } },
  pose: { dentro: { rotazione: -45 }, fuori: { rotazione: 35 } },
  fasi: [
    { chiave: 'rotazione', etichetta: 'Rotazione', posa: 'fuori', durata: 1.6, tipo: 'concentrica' },
    { chiave: 'ritorno', etichetta: 'Ritorno', posa: 'dentro', durata: 2.4, tipo: 'eccentrica' }
  ],
  ferma: 'rotazione'
});
```

### `ruota`: in ginocchio con la ruota

```js
registraEsercizio('ruota', {
  vista: 'lato',
  ancora: { tipo: 'ginocchia', x: 0 },
  braccia: 'mani', maniRif: 'mondo',
  attrezzi: [{ tipo: 'ruota', dove: 'mani', raggio: 9, mezza: 20 }],
  vincoli: [{ tipo: 'angolo', nome: 'lombare', min: 2, max: 20 }, { tipo: 'angolo', nome: 'gomito', max: 14 }],
  comune: { maniY: 9, maniZ: 16, avambraccio: 80, lombare: 10, toracica: 6, rotazione: -63 },
  pose: { avvio: { ginocchio: 86, anca: 48, gomito: 6, collo: -14 }, lungo: { ginocchio: 46, anca: 30, gomito: 6, collo: -16 } },
  fasi: [
    { chiave: 'discesa', etichetta: 'Discesa', posa: 'lungo', durata: 2.6, tipo: 'eccentrica' },
    { chiave: 'risalita', etichetta: 'Risalita', posa: 'avvio', durata: 2, tipo: 'concentrica' }
  ],
  ferma: 'discesa'
});
```

## F. Montare la figura in una schermata

```js
const figura = montaFigura(elemento, 'squat-manubrio', {
  quandoCambia: ({ variante, fase, inMoto }) => { ... },   // a ogni cambio di fase, di variante o di moto
  errore: 'talloni-su', fase: 'fondo', ferma: true         // tutti facoltativi
});
```

| Comando | Effetto |
|---|---|
| `avvia()`, `pausa()` | moto |
| `vai('fondo')` | si ferma sulla fine di quella fase; con la chiave di un passo di `ANIMAZIONI[id].passi` mostra quel passo dalla sua vista |
| `errore('talloni-su', fase)` | mostra un errore; resta in moto o fermo, com'era |
| `corretto(fase)` | torna all'esecuzione corretta |
| `stato()` | `{ variante: 'corretto' o chiave dell'errore, fase, inMoto }` |
| `smonta()` | ferma tutto e toglie la figura |

1. La figura scrive da sé "Corretto" o "Errore: ..." sopra il disegno, il punto di vista accanto (se l'esercizio ne ha più di uno) e il nome della fase sotto. Pulsanti e testi della scheda sono della schermata.
2. Con "riduci movimento" parte ferma sulla fase `ferma`; `avvia()` la muove solo se lo chiede chi guarda.
3. Fuori vista o in una scheda nascosta si ferma e poi riprende. Se `disegna()` la toglie dalla pagina si spegne da sola.
4. Senza animazione, o con una posa fuori limite, mostra "Figura non disponibile" e i comandi non fanno nulla.
5. L'elenco di fasi ed errori per i pulsanti: `ANIMAZIONI[id].fasi` e `ANIMAZIONI[id].errori`. Prima si guarda `ESERCIZI[id].pronto`.

## G. Che cosa controlla

`controllaEsercizio(id)` guarda 37 istanti per fase, nel corretto e in ogni errore, e restituisce `[{ variante, fase, regola, dettaglio }]`, con la misura peggiore di ogni difetto.

| Regola | Scopre |
|---|---|
| `dati`, `tempi` | chiavi o valori sbagliati; discesa del carico più veloce della salita |
| `limiti`, `lunghezze`, `scatti` | angoli impossibili, ossa che si allungano, movimenti a strappi |
| `appoggi`, `pavimento`, `panca` | appoggi che scivolano o che poggiano sul vuoto, mani e piedi che non arrivano, corpo o attrezzo dentro il pavimento o un appoggio |
| `baricentro`, `carico`, `traiettoria` | baricentro fuori dall'area dei contatti (o dalla verticale della presa, per chi è appeso), peso lontano dal piede, giri inutili del carico |
| `simmetria` | destra diversa da sinistra |
| `tenuta` | una fase di tipo tenuta in cui un punto si muove più di 1 cm |
| `spalla` | snodo della spalla fuori dalla sagoma del busto: il braccio nascerebbe dal collo |
| `visibile`, `mostra` | errore che nella sua vista non si distingue dal corretto, o che non fa vedere ciò che dichiara |
| `evidenza`, `errore-puro` | rosso su una parte che non cambia o che si accende più volte; parte che cambia senza essere dichiarata |
| `attraversa` | attrezzo dentro il corpo, dentro un appoggio o dentro l'altro manubrio; avambraccio o mano dentro testa, busto o gambe |
| `presa` | mano staccata dall'attrezzo o storta rispetto all'impugnatura, corda troppo corta |
| `leva` | leva oltre la sua corsa, rullo che non tocca o che scivola lungo la gamba (perno fuori asse) |
| `carrello` | carrello oltre la guida, che si muove da solo, o corpo che si sposta rispetto a lui |
| `attrezzo` | la ruota non tocca terra; le regole degli attrezzi propri |
| `cavo` | cavo che si allenta, arriva alla carrucola o passa dentro il corpo |
| `proporzioni` | persona più grande in una vista che in un'altra |
| `gravita`, `assetto`, `contatto` | i vincoli dichiarati dall'esercizio, qui sotto |

I controlli generali dicono se una posa è possibile, non se è quella della fonte. Perciò **ogni esercizio dichiara i vincoli della fonte**, presi dalla scheda e misurati sulle foto prima di scrivere le pose: quanto è piegato il gomito, a che quota arriva, dove sta il carico, com'è l'assetto di scapole e bacino.

`vincoli: [{ tipo, entro, fase }]`; con `fase` vale solo alla fine di quella fase, senza vale sempre (tranne che nell'entrata):

| `tipo` | `entro` | Regola |
|---|---|---|
| `polsi-sopra` | gradi dell'avambraccio dalla verticale (panca) | `gravita` |
| `carico-appeso` | gradi fra spalle e carico dalla verticale (squat) | `gravita` |
| `gomiti-fermi` | cm del gomito rispetto alla spalla (curl) | `assetto` |
| `busto-fermo` | gradi del busto | `assetto` |
| `linea` | cm del bacino dalla linea spalle-caviglie (plank) | `assetto` |
| `tibie-verticali` | gradi (hip thrust) | `assetto` |
| `ginocchia-in-linea` | cm fuori dallo spazio fra la linea anca-caviglia e la direzione del piede (squat) | `assetto` |
| `contatto` | cm di vuoto fra `parte` (`bacino`, `lombare`, `torace`, `testa`, `schiena`, `tallone`, `mano`, oppure `coscia`, `gamba`, `braccio`, `avambraccio` con `dove` da 0 a 1) e l'appoggio o il pavimento; con `almeno` il vuoto minimo | `contatto` |
| `angolo` | invece di `entro`: `nome` (un angolo della sezione C, `tronco` o `dorso`), `min`, `max` in gradi | `assetto` |
| `quota`, `avanti`, `largo` | invece di `entro`: `punto`, `rispetto` (un altro punto o un numero), `min`, `max`: distanza in cm in alto, in avanti, in fuori dal centro | `assetto` |
| `inclina` | invece di `entro`: `parte` (`coscia`, `gamba`, `braccio`, `avambraccio`, `piede`), `min`, `max`: gradi dalla verticale visti di lato; 0 in piedi, con il più il capo alto va in avanti | `assetto` |
| `braccio-appeso` | gradi fra la verticale e la linea spalla-mano (manubri che pendono) | `gravita` |
| `carico-su-anca` | cm del carico dalla piega fra bacino e coscia (hip thrust) | `assetto` |

Con `lato: 'S'` un vincolo guarda il lato sinistro (di base il destro; `polsi-sopra` e `braccio-appeso` guardano entrambi).

I punti sono quelli dello scheletro: `bacino`, `l5`, `d12`, `collo`, `testa` e, con `D` o `S` in fondo, `spalla`, `gomito`, `polso`, `mano`, `anca`, `ginocchio`, `caviglia`, `tallone`, `avampiede`, `punta`.

Le tolleranze stanno in `FIGURA.tolleranze`, in cima a `src/26-figura.js`: non si allargano per far passare un esercizio, si corregge la posa.

## H. Errori frequenti di chi scrive

| Messaggio | Di solito è |
|---|---|
| mancano N cm (mano o piede) | il punto è oltre la portata: usa `gomito: 6` al posto della misura a occhio, o avvicina il piede. Una gamba tesa va calcolata a 84-85 cm, non a 86 |
| `scatti` insieme a "mancano" | è lo stesso difetto: un arto che arriva a fine corsa si raddrizza di colpo |
| `rotazione` o `piano` fuori limite con le mani a un punto | il gomito punta dalla parte sbagliata: togli `gomiti` e scrivi `rotazione` (0, 20, -60). Con il braccio dietro la schiena vale il limite di 60 gradi di estensione |
| mano storta rispetto all'asta | cambia `maniZ` o la rotazione della spalla; il segno di `avambraccio` decide solo se i palmi vanno in avanti o verso di sé |
| `limiti`: ancaS oltre -20 | passo troppo lungo in piedi: piega di più il ginocchio dietro o accorcia il passo |
| `baricentro` su una gamba | manca `bacinoZ` (circa 9,6 verso il piede che regge), oppure il busto è troppo avanti |
| `cavo` che si allenta | concentrica ed eccentrica scambiate, oppure la mano va verso la carrucola alla fine della salita |
| si accendono tutte e due le braccia | il sinistro eredita i valori del destro: riscrivili in `sinistra` |
| schienale che si vede ma la schiena ci sta dentro | il primo punto del `cuscino` non è sulla superficie: la superficie sta 9,1 cm dietro il centro del busto, misurati di traverso |

## I. Limiti noti

1. Le mani sono blocchi unici e i piedi hanno una sola piega: niente dita aperte, niente piede ruotato sul bordo.
2. Lo sterno e il bacino girano, ma il busto resta una sagoma sola: una torsione oltre i 30 gradi si legge meglio da `'retro'` o da `'alto'`.
3. L'impugnatura si legge dall'orientamento del manubrio o dal pollice, non dalle dita.
4. Fra le parti del corpo si controllano solo avambracci e mani contro testa, busto e gambe. Il resto si guarda sul foglio.
5. Di lato, senza `asimmetrico`, si disegnano solo il braccio e la gamba vicini.
6. Hip thrust: con le proporzioni della tabella la mano arriva ben oltre l'anca, quindi il braccio è quasi disteso solo con una presa larga. Di lato non si nota.
7. Una leva o un carrello soli per esercizio si muovono con la posa; le leve con `segue` possono essere più d'una.
8. Un cavo va dalla carrucola alla mano: niente cavigliere, niente rinvii.
9. Curl: di lato la rotazione del palmo si legge dal manubrio che cambia forma; per renderla evidente aggiungi il segno `pollice`.
10. La sagoma del busto segue le spalle: di fronte la linea fra collo e spalla sale con `scapole`, dall'alto i lati vanno avanti e indietro con `protrazione`. Da supini, con le scapole vicine (`protrazione` sotto zero), il petto è fino a 3 cm più alto.

## J. Da dove vengono i numeri

1. **Riscontrati in rete**: lunghezze degli arti, larghezza delle spalle e tronco come frazioni della statura (Drillis e Contini, 1966, riportati da Winter: copie secondarie concordi, fra cui PMC6928058); masse di piede, gamba, coscia, braccio, avambraccio e mano (Winter); baricentro della coscia (PMC9602786).
2. **Riscontrati con un elenco secondario dei valori AAOS**: spalla -60/180 e -70/90 di rotazione, gomito 150, avambraccio 80 e 80, polso -70/80, anca -20, ginocchio 135, caviglia -50 e 20. Per l'estensione dell'anca altri elenchi danno 30: si tiene il valore più prudente. Il collo (-60/50) segue uno dei due elenchi, l'altro dà 45 e 45.
3. **Oltre i valori AAOS, di proposito**: caviglia a 38 (sotto carico, a ginocchio piegato, uno studio misura in media 39, PubMed 28108266), ginocchio a 145 e anca a 130 in accosciata (stime).
4. **A memoria, non riscontrati**: masse di tronco e testa, baricentri di gamba, braccio e avambraccio. Una copia in rete attribuita a Winter dà baricentri un poco diversi (0,42-0,47). Servono solo alla prova dell'equilibrio.
5. **Stime nostre**: spessori, divisione della colonna e suoi limiti, larghezza delle anche, scapole, protrazione, ginocchia, tallone, flessione laterale e rotazione di busto, bacino e collo, `apre`, limiti del polso e del tallone sotto carico (`limitiAppoggio`), ginocchio oltre la linea dritta negli errori (`limitiErrore`), sagoma del busto, vincoli e tolleranze.
