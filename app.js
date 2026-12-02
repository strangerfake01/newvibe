/* For Every Path · Hogy vagy? – shared, four-language, in-memory reflection.
 * The 30-item question bank and secure six-without-replacement draw live in checkin-bank.js.
 * No analytics, storage of answers, diagnosis, or external calls.
 */
(() => {
"use strict";
const lang = document.documentElement.lang.slice(0,2);
const locales=["en","hu","de","fr"];
if (!locales.includes(lang) || !globalThis.fepCheckinBank) return;
const reflections={
 "hu": [
  [
   "Nem kell mindent egyedül",
   "Ha sok minden van rajtad, nem kell még egy feladatot keresned. Néha az is elég, ha szólsz valakinek.",
   "Mi az, amiben ma jól jönne egy kis segítség?"
  ],
  [
   "Elég egy apró lépés",
   "Nem kell most látnod az egész utat. Kezdheted azzal, ami ma belefér.",
   "Mi lenne az a kis lépés, ami most jólesne?"
  ],
  [
   "Egy kis idő magadnak",
   "Nem kell mindennek hasznosnak lennie. Egy kis szünetnek önmagában is lehet helye.",
   "Mi esne jól, ha lenne tíz perced csak magadra?"
  ],
  [
   "Egy mondat magadnak",
   "Nem baj, ha még nem találod a pontos szavakat. Elég, ha azzal kezded, amit most ki tudsz mondani.",
   "Mi az az egy mondat, amit jólesne leírni?"
  ],
  [
   "Ami veled maradt",
   "Nem kell egyetlen válaszba sűrítened, hogyan vagy. Elég, ha észreveszed, mi maradt meg benned.",
   "Melyik kérdésnél maradtál volna még egy kicsit?"
  ]
 ],
 "en": [
  [
   "You don’t have to do it all alone",
   "When there’s a lot on your plate, you don’t need one more thing to do. Sometimes it’s enough to ask for a hand.",
   "What could you use a little help with today?"
  ],
  [
   "A small step is enough",
   "You don’t have to see the whole way forward. You can start with what feels manageable today.",
   "What small step would feel right just now?"
  ],
  [
   "A little time for yourself",
   "Not every moment has to be useful. A short break can be worthwhile just as it is.",
   "What would feel good if you had ten minutes to yourself?"
  ],
  [
   "One sentence for yourself",
   "It’s okay if the words aren’t quite there yet. Start with whatever you can say now.",
   "What’s one sentence you’d like to write down?"
  ],
  [
   "What stayed with you",
   "You don’t need to sum up how you feel in one answer. Just notice what stayed with you.",
   "Which question would you have liked to sit with a little longer?"
  ]
 ],
 "de": [
  [
   "Du musst nicht alles allein tragen",
   "Wenn gerade viel zusammenkommt, brauchst du nicht noch eine Aufgabe. Manchmal reicht es, jemanden um Hilfe zu bitten.",
   "Wobei würde dir heute ein bisschen Hilfe guttun?"
  ],
  [
   "Ein kleiner Schritt reicht",
   "Du musst noch nicht den ganzen Weg vor dir sehen. Fang ruhig mit dem an, was heute machbar ist.",
   "Welcher kleine Schritt würde sich jetzt gut anfühlen?"
  ],
  [
   "Ein bisschen Zeit für dich",
   "Nicht jeder Moment muss nützlich sein. Eine kleine Pause darf einfach eine Pause sein.",
   "Was täte dir gut, wenn du zehn Minuten nur für dich hättest?"
  ],
  [
   "Ein Satz für dich",
   "Es ist in Ordnung, wenn dir die richtigen Worte noch fehlen. Du kannst mit dem anfangen, was du jetzt sagen kannst.",
   "Welchen Satz würdest du gern aufschreiben?"
  ],
  [
   "Was bei dir geblieben ist",
   "Du musst nicht in einer einzigen Antwort erklären, wie es dir geht. Nimm einfach wahr, was hängen geblieben ist.",
   "Bei welcher Frage wärst du gern noch ein bisschen geblieben?"
  ]
 ],
 "fr": [
  [
   "Tu n’as pas à tout porter",
   "Quand tu as déjà beaucoup à faire, inutile d’ajouter une tâche. Parfois, il suffit de demander un coup de main.",
   "Dans quelle situation un coup de main te ferait-il du bien aujourd’hui ?"
  ],
  [
   "Un petit pas suffit",
   "Tu n’as pas besoin de voir tout le chemin. Tu peux commencer par ce qui est à ta portée aujourd’hui.",
   "Quel petit pas te ferait du bien maintenant ?"
  ],
  [
   "Un peu de temps pour toi",
   "Chaque moment n’a pas besoin d’être utile. Une petite pause peut simplement être une pause.",
   "Qu’est-ce qui te ferait du bien si tu avais dix minutes rien qu’à toi ?"
  ],
  [
   "Une phrase pour toi",
   "Ce n’est pas grave si les mots ne viennent pas tout de suite. Tu peux commencer par ce que tu arrives à dire maintenant.",
   "Quelle phrase aimerais-tu écrire ?"
  ],
  [
   "Ce qui reste avec toi",
   "Tu n’as pas à résumer ce que tu ressens en une seule réponse. Remarque simplement ce qui t’est resté.",
   "Sur quelle question aurais-tu aimé t’attarder un peu ?"
  ]
 ]
};
// Keep the question's role separate from the topic of the selected answer.
const roles=[
 "response","need","barrier","resource","need","resource","response","resource","barrier","response",
 "barrier","resource","response","need","barrier","resource","resource","resource","barrier","response",
 "need","resource","barrier","resource","barrier","response","need","barrier","barrier","resource"
];
const themeMap=[
 "2133","0112","0123","0123","0123","0213","0123","0123","0103","0123",
 "0123","0023","0123","0123","0023","0123","0123","0123","0123","0123",
 "0123","0123","0123","0123","0123","0123","0123","0123","0123","0123"
];
const analysisCopy={
 "hu": {
  "lenses": [
   "Figyeld meg azt a pillanatot, amikor a csendből újra feladat lesz, vagy valami egészen más kerül elő.",
   "Ennél a mondatnál azt érdemes megfigyelni, mit nevez meg a mai napból.",
   "Amit későbbre hagysz, annak gyakran egyszerűen nem marad helye a napban. Hol férne el egy kis része?",
   "Az elképzelt üres órából talán egy kisebb darab is használható lenne. Mi férne bele tíz percbe?",
   "Ez azt nevezi meg, mi könnyítene most a helyzeteden. Mitől lenne ebből egy konkrét kérés?",
   "Mi változna ma, ha úgy bánnál magaddal, mintha ez a mondat igaz lenne?",
   "Egy váratlan változásnál az első gondolat és a következő döntés között maradhat egy kis rés.",
   "Mikor volt utoljára ilyen pillanatod? Mi volt más akkor, mint most?",
   "Érdemes elválasztani azt, hogy kellene-e segítség, attól, hogy mi teszi nehézzé kérni.",
   "Ha ez az első reakciód, mi lehetne mellette egy másik lehetőség, amikor legközelebb elakadsz?",
   "A pihenés előtt álló akadályt nem mindig kell megszüntetni ahhoz, hogy tarts egy rövid szünetet.",
   "A határ akkor válik használhatóvá, ha meg tudod nevezni, kinek és melyik helyzetben szólna.",
   "Ezt a nap végén veszed észre. Segítene, ha holnap már korábban figyelnél rá?",
   "Ez az első mondatod; ha valaki figyelne rád, mit tennél még hozzá?",
   "Ez lehet egy hétköznapi jelzés arra, mikor érdemes megállni, mielőtt még egy kérést elvállalsz.",
   "Kinek lenne jó ezt elmondani? Az is lehet, hogy először magadnak mondanád ki.",
   "Mi az ebben a választásban, ami akkor is beleférne, ha nem szabadulna fel egy egész óra?",
   "Ez egy feltétel, ami megkönnyítheti a döntést. Tudsz teremteni belőle valamennyit a következő döntés előtt?",
   "Nem kell ezt rögtön minden helyzetben elengedned. Melyikben próbálnád ki először?",
   "A válaszod azt mutatja meg, mire figyelsz először egy új helyzetben. Mi férhet még mellé?",
   "Ami a hétköznapokból hiányzik, abból lehet, hogy egy apró, visszatérő alkalom is sokat jelentene.",
   "Ebben a helyzetben már van valami, ami könnyebbé teszi a nemet. Mit vihetnél át belőle egy nehezebb helyzetbe?",
   "Mit kérhetnél a másik embertől, mielőtt legközelebb belekezdtek egy ilyen beszélgetésbe?",
   "Lehet, hogy ez a reggeli választás nem igényel teljesen szabad napot. Mi lenne belőle öt perc?",
   "Mi lenne az az egy információ, megállapodás vagy kis engedmény, ami könnyítene ezen a változáson?",
   "Egy terv megszakadásakor más kérdés, mit lehet megtenni, és más, hogy kinek kell megtennie.",
   "Mi volna ennek a kapaszkodónak a legkisebb ma elérhető változata?",
   "A kevesebb itt nem elvont cél. Melyik egyetlen elvárást engedhetnéd ma egy kicsit lazábbra?",
   "A lezáráshoz olykor elég feljegyezni, mi maradt nyitva, hogy ne kelljen tovább fejben tartani.",
   "Elképzelheted ennek a lépésnek olyan kicsi változatát, amelyik a mai napodba is belefér."
  ],
  "quote": "„{a}”",
  "evidence": "Két válasz, amit érdemes egymás mellett olvasni: {a} és {b}",
  "mixed": "Többféle igény is megfér egymás mellett. A válaszokból nem kell egyetlen fő témát kiválasztanod: az alábbi két mondatnál érdemes megállni egy kicsit.",
  "overview": [
   "A válaszaidban visszatér, hogy mennyi minden jut rád, illetve hogy mit lenne jó megosztani. Érdemes megnézni, melyik részt tudná valóban átvenni valaki más.",
   "Több válaszodban az első lépés vagy a tájékozódás a fontos. Nem kell végleges döntést hoznod ahhoz, hogy tisztábban lásd, honnan indulj.",
   "A saját idő és a nyugalom többször felbukkan. Gondold végig, milyen szünet könnyítene a napodon anélkül, hogy újabb kötelesség lenne belőle.",
   "Többször előjön, hogy jó lenne valamit észrevenni, kimondani vagy valakivel megosztani. Nem kell kész mondat ahhoz, hogy időt adj ennek."
  ],
  "steps": [
   "Válassz egy konkrét feladatot, amelyet át lehet adni, és gondold át, kitől kérhetnéd.",
   "Írj le egy kérdést, amelyre elég lenne választ kapnod ahhoz, hogy elindulj.",
   "Ha belefér, válassz öt percet, amikor nem akarsz semmit behozni vagy befejezni.",
   "Kezdj egy fél mondattal: „Amit most szeretnék elmondani…” Nem kell megosztanod.",
   "Válaszd ki azt az egy mondatot, amelyik ma a leghasznosabbnak érződik. Miért éppen azt?"
  ],
  "fromBarrier": [
   "Egy olyan helyzetet válassz, amiben előre tisztázható, mi a te részed és mit vállalhat más.",
   "Ha nehéz megtenni az első lépést, kezdd egyetlen konkrét kéréssel vagy kérdéssel.",
   "Próbálj öt percet hagyni a következő döntés előtt, hogy ne a kapkodás adja meg a tempót.",
   "Ha nehéz megtalálni a szavakat, kezdd azzal, amit biztosan el tudsz mondani: „Most attól lenne könnyebb, ha…”"
  ],
  "example": [
   "Melyik feladatot nem kell egyedül továbbvinned?",
   "Jól jönne, ha valaki levenne rólad egy feladatot. Közben azt is írtad, hogy egy új helyzetben hamar megérzed a felelősséget, és ha borul a terv, a pluszfeladatokat is átveszed. Ebből két dolgot érdemes különválasztani: amit meg tudsz oldani, és amit valóban neked kell megoldanod.",
   "Ha ma egyetlen teendő lekerülhetne rólad, melyikkel lenne könnyebb a napod?",
   "Válassz egy átadható feladatot, és próbálj ki egy egyenes mondatot: „Át tudnád venni ezt ma?”"
  ],
  "specific": {
   "q01:0": "A megkönnyebbülés már ott van, csak hamar megjelenik mellette az új feladat. Mi történne, ha azt felírnád, de nem kezdenél bele rögtön?",
   "q05:0": "Most a feladat csökkenése segítene, nem még egy tanács. Mi az, amit valaki tényleg át tudna venni?",
   "q06:2": "Ezt a mondatot akkor is kipróbálhatod, ha még nem világos, mi legyen a következő lépés.",
   "q09:1": "A legnehezebb itt az első mondat megtalálása lehet. Egy megnevezett feladat könnyebben kérhető, mint általában a segítség.",
   "q20:0": "Az, hogy hamar észreveszed a felelősséget, még nem jelenti azt, hogy minden hozzád tartozik.",
   "q26:0": "Ha változik a terv, a többletfeladatok átvétele lehet az első reakció. Melyiket lehetne legközelebb megosztani vagy későbbre hagyni?"
  },
  "bridges": {
   "0:1": "A segítség és az elindulás itt összefügghet: ha kevesebb marad rajtad, egyszerűbb lehet kiválasztani, mivel foglalkozz először.",
   "1:0": "A segítség és az elindulás itt összefügghet: ha kevesebb marad rajtad, egyszerűbb lehet kiválasztani, mivel foglalkozz először.",
   "0:2": "A teher megosztása időt is adhat. Nem kell a felszabaduló percek helyére rögtön új feladatot tenned.",
   "2:0": "A teher megosztása időt is adhat. Nem kell a felszabaduló percek helyére rögtön új feladatot tenned.",
   "0:3": "A segítségkéréshez nem kell mindent részletesen elmondanod. Az is kiindulópont lehet, ha megnevezed, mi az, ami most sok.",
   "3:0": "A segítségkéréshez nem kell mindent részletesen elmondanod. Az is kiindulópont lehet, ha megnevezed, mi az, ami most sok.",
   "1:2": "Lehet, hogy előbb egy kevés nyugalom kell a következő lépéshez. A kettő nem zárja ki egymást.",
   "2:1": "Lehet, hogy előbb egy kevés nyugalom kell a következő lépéshez. A kettő nem zárja ki egymást.",
   "1:3": "Egy kimondott kérdés segíthet tisztábban látni, mi legyen a következő lépés.",
   "3:1": "Egy kimondott kérdés segíthet tisztábban látni, mi legyen a következő lépés.",
   "2:3": "A csend és a kimondás nem feltétlenül egyszerre könnyű. Félretehetsz magadnak egy kis időt, mielőtt eldöntöd, mit szeretnél megosztani.",
   "3:2": "A csend és a kimondás nem feltétlenül egyszerre könnyű. Félretehetsz magadnak egy kis időt, mielőtt eldöntöd, mit szeretnél megosztani."
  },
  "quiet": "Amikor csend lesz, a megkönnyebbülés mellé rögtön érkezik a következő teendő.",
  "ask": "A segítségkérésnél azt jelölted meg, hogy nehéz tudni, hol kezdd. Itt jól jöhet a választott mondatod: a bizonytalanság nem kudarc. Elég lehet most egyetlen feladatot megnevezni."
 },
 "en": {
  "lenses": [
   "Notice what takes the first moment of quiet: another task, a feeling, or something you hadn’t expected.",
   "Notice what this sentence puts into words about today.",
   "What gets put off may simply have no room in the day. Where might a small part of it fit?",
   "Could you use a smaller piece of that imaginary hour? What would fit into ten minutes?",
   "This names what would make things easier right now. How could you turn it into a specific request?",
   "What would change today if you treated yourself as if this line were true?",
   "After an unexpected change, there can be space between your first thought and your next decision.",
   "When did you last have a moment like this? What was different then?",
   "Needing help and finding it hard to ask are two separate things.",
   "If this is your first response, what else could you try the next time something doesn’t work?",
   "You may be able to take a short break even if what gets in the way isn’t resolved yet.",
   "A boundary becomes usable when you know who it’s for and when you’d use it.",
   "You notice this at the end of the day. Would it help to pay attention to it earlier tomorrow?",
   "This is your first sentence. If someone had time to listen, what would you add?",
   "This can be a cue to pause before taking on one more request.",
   "Who would you like to say this to? You might start by saying it to yourself.",
   "What part of this choice could fit even if a whole hour doesn’t open up?",
   "This is a condition that may make deciding easier. Can you arrange a little of it before your next decision?",
   "You don’t have to let this go everywhere at once. Where would you try it first?",
   "This shows what you notice first in a new situation. What else could you make room to notice?",
   "Something missing from everyday life might feel more reachable as a small, regular moment.",
   "Something already makes it easier to say no here. What could you take into a harder situation?",
   "What could you ask for before your next conversation like this gets underway?",
   "This morning choice might not need a day off. What would five minutes of it look like?",
   "What single piece of information, agreement or allowance would make this change easier?",
   "When a plan is interrupted, what can be done and who needs to do it are separate questions.",
   "What is the smallest version of this support you could reach today?",
   "Less doesn’t have to be abstract. Which one expectation could you ease a little today?",
   "Sometimes writing down what’s still open is enough to stop holding it all in your head.",
   "Picture a version of that step small enough to fit into the day you actually have."
  ],
  "quote": "“{a}”",
  "evidence": "Two answers worth reading side by side: {a} and {b}",
  "mixed": "Different needs can be present at the same time. There’s no need to pick a single theme; start with the two lines below.",
  "overview": [
   "Several answers touch on what you carry or what you could share. Notice which part someone else might actually take on.",
   "Several answers point to finding your bearings or taking a first step. You can get clearer on where to start without making a final decision.",
   "Time and quiet come up more than once. What kind of pause would ease your day without becoming another obligation?",
   "Several answers make room for noticing something, putting it into words, or sharing it. You don’t need polished words to give it some attention."
  ],
  "steps": [
   "Choose one task someone else could take on and think of whom you might ask.",
   "Write down one question whose answer would help you get started.",
   "If you can, pick five minutes when you won’t try to catch up or finish anything.",
   "Start with half a sentence: “What I’d like to say right now…” You don’t have to share it.",
   "Pick the one line that feels most useful today. Why that one?"
  ],
  "fromBarrier": [
   "Pick one situation where you can agree in advance which part is yours and what someone else can take on.",
   "If it’s hard to begin, start with one specific request or question.",
   "Try leaving five minutes before the next decision so you don’t have to move at the pace of the rush.",
   "If words are hard to find, start with what you can say: “What would make it easier right now is…”"
  ],
  "example": [
   "What’s one task you don’t have to carry alone?",
   "You said it would help if someone took a task off your plate. You also said you notice the responsibility early in new situations and take on extra tasks when plans change. It may help to separate what you can do from what actually has to be yours.",
   "If one thing could come off your plate today, which would make the day easier?",
   "Pick one task you can hand over and try a direct question: “Could you take this on today?”"
  ],
  "specific": {
   "q01:0": "The relief is already there; another task just appears soon after. What if you wrote it down without starting it straight away?",
   "q05:0": "Right now, less to do would help more than another piece of advice. What could someone actually take on?",
   "q06:2": "You can try this sentence even before you know what the next step is.",
   "q09:1": "Finding the first sentence may be the hardest part. It can be easier to ask for help with a named task than to ask for help in general.",
   "q20:0": "Noticing responsibility early doesn’t make every part of it yours.",
   "q26:0": "Taking on the extra tasks may be your first response when plans change. Which one could be shared or left until later next time?"
  },
  "bridges": {
   "0:1": "Help and getting started may be connected here: with less on your plate, choosing what comes first may feel easier.",
   "1:0": "Help and getting started may be connected here: with less on your plate, choosing what comes first may feel easier.",
   "0:2": "Sharing the load might also give you time. You don’t have to fill that time with a new task.",
   "2:0": "Sharing the load might also give you time. You don’t have to fill that time with a new task.",
   "0:3": "You don’t have to explain everything to ask for help. Naming what feels like too much can be a starting point.",
   "3:0": "You don’t have to explain everything to ask for help. Naming what feels like too much can be a starting point.",
   "1:2": "A little quiet might come before the next step. There’s room for both.",
   "2:1": "A little quiet might come before the next step. There’s room for both.",
   "1:3": "Saying one question out loud might make the next step clearer.",
   "3:1": "Saying one question out loud might make the next step clearer.",
   "2:3": "Quiet and finding words don’t always come easily at the same moment. You can take a little time before deciding what to share.",
   "3:2": "Quiet and finding words don’t always come easily at the same moment. You can take a little time before deciding what to share."
  },
  "quiet": "A quiet moment brings relief, then another thing to do.",
  "ask": "When it comes to asking for help, the hard part you named was where to begin. The line you chose fits here: uncertainty isn’t failure. Naming one task can be enough for now."
 },
 "de": {
  "lenses": [
   "Schau darauf, was im ersten stillen Moment auftaucht: eine Aufgabe, ein Gefühl oder etwas Unerwartetes.",
   "Achte darauf, was dieser Satz über deinen heutigen Tag in Worte fasst.",
   "Was du aufschiebst, hat vielleicht einfach keinen Platz im Tag. Wo könnte ein kleiner Teil davon Platz finden?",
   "Vielleicht ist auch ein kleiner Teil dieser freien Stunde nutzbar. Was ginge in zehn Minuten?",
   "Das benennt, was es dir gerade leichter machen würde. Wie ließe sich daraus eine konkrete Bitte machen?",
   "Was würde sich heute ändern, wenn du so mit dir umgingst, als wäre dieser Satz wahr?",
   "Bei einer Planänderung darf zwischen dem ersten Gedanken und der nächsten Entscheidung ein Moment liegen.",
   "Wann hattest du zuletzt so einen Moment? Was war damals anders?",
   "Unterstützung zu brauchen und darum zu bitten sind zwei verschiedene Dinge.",
   "Wenn das deine erste Reaktion ist, was könntest du beim nächsten Anlauf noch ausprobieren?",
   "Für eine kurze Pause musst du vielleicht nicht erst alles ausräumen, was dir im Weg steht.",
   "Eine Grenze wird greifbar, wenn du weißt, wem gegenüber und wann du sie setzen würdest.",
   "Das fällt dir am Ende des Tages auf. Wäre es hilfreich, morgen früher darauf zu achten?",
   "Das ist dein erster Satz. Was würdest du hinzufügen, wenn jemand Zeit zum Zuhören hätte?",
   "Das kann ein Signal sein, kurz innezuhalten, bevor du noch eine Bitte annimmst.",
   "Wem würdest du das gern sagen? Vielleicht sagst du es erst einmal dir selbst.",
   "Was davon wäre auch dann möglich, wenn keine ganze Stunde frei wird?",
   "Unter dieser Bedingung könnte dir Entscheiden leichter fallen. Kannst du vor der nächsten Entscheidung etwas davon schaffen?",
   "Du musst das nicht überall sofort loslassen. Wo würdest du es zuerst ausprobieren?",
   "Das zeigt, worauf du in einer neuen Situation zuerst achtest. Was könnte daneben noch Platz haben?",
   "Was im Alltag fehlt, könnte mit einem kleinen regelmäßigen Moment näher rücken.",
   "Hier fällt dir ein Nein schon leichter. Was davon kannst du in eine schwierigere Situation mitnehmen?",
   "Worum könntest du bitten, bevor ihr beim nächsten Mal so ein Gespräch beginnt?",
   "Dafür brauchst du vielleicht keinen ganzen freien Tag. Wie würden fünf Minuten davon aussehen?",
   "Welche einzelne Information, Absprache oder Erleichterung würde diese Veränderung einfacher machen?",
   "Wenn ein Plan unterbrochen wird, sind das Machbare und die Zuständigkeit zwei verschiedene Fragen.",
   "Was ist die kleinste Form dieses Halts, die heute erreichbar wäre?",
   "Weniger muss nicht abstrakt bleiben. Welche einzelne Erwartung könntest du heute etwas lockern?",
   "Manchmal reicht es, Offenes aufzuschreiben, damit du es nicht weiter im Kopf behalten musst.",
   "Stell dir den Schritt so klein vor, dass er in deinen heutigen Tag passt."
  ],
  "quote": "„{a}“",
  "evidence": "Zwei Antworten, die sich nebeneinander zu lesen lohnen: {a} und {b}",
  "mixed": "Mehrere Bedürfnisse können nebeneinander bestehen. Du musst kein einziges Thema auswählen. Vielleicht möchtest du bei den beiden Sätzen unten kurz verweilen.",
  "overview": [
   "In mehreren Antworten geht es darum, was du trägst oder teilen könntest. Schau, welchen Teil jemand anderer übernehmen könnte.",
   "In mehreren Antworten geht es um Orientierung oder den ersten Schritt. Um einen Anfang zu finden, brauchst du noch keine endgültige Entscheidung.",
   "Eigene Zeit und Ruhe kommen mehrmals vor. Welche Pause würde dir den Tag leichter machen, ohne eine neue Pflicht daraus zu machen?",
   "Mehrmals geht es darum, etwas wahrzunehmen, auszusprechen oder mit jemandem zu teilen. Du brauchst keine fertige Formulierung, um dir dafür Zeit zu nehmen."
  ],
  "steps": [
   "Nimm eine konkrete Aufgabe, die jemand übernehmen könnte, und überleg, wen du fragen könntest.",
   "Schreib eine Frage auf, deren Antwort dir beim Anfangen helfen würde.",
   "Wenn es sich ausgeht, nimm dir fünf Minuten, in denen du nichts aufholen oder abschließen musst.",
   "Fang mit einem halben Satz an: „Was ich gerade sagen möchte …“ Du musst ihn nicht teilen.",
   "Such den einen Satz aus, der dir heute am meisten hilft. Warum gerade dieser?"
  ],
  "fromBarrier": [
   "Wähl eine Situation, in der ihr vorher klären könnt, was dein Teil ist und was jemand anderer übernimmt.",
   "Wenn der Anfang schwerfällt, starte mit einer konkreten Bitte oder Frage.",
   "Lass dir vor der nächsten Entscheidung fünf Minuten, damit nicht die Hektik das Tempo vorgibt.",
   "Wenn dir die Worte fehlen, fang mit dem an, was du sagen kannst: „Gerade wäre es leichter, wenn …“"
  ],
  "example": [
   "Welche Aufgabe musst du nicht allein weitertragen?",
   "Es würde dir helfen, wenn dir jemand eine Aufgabe abnimmt. Du hast auch geschrieben, dass du in neuen Situationen schnell die Verantwortung spürst und bei Planänderungen zusätzliche Aufgaben übernimmst. Vielleicht hilft es, zu unterscheiden, was du tun könntest und was wirklich bei dir liegen muss.",
   "Welche einzelne Aufgabe würde dir den Tag leichter machen, wenn sie dir heute jemand abnimmt?",
   "Wähl eine Aufgabe, die du abgeben kannst, und probier eine direkte Frage: „Könntest du das heute übernehmen?“"
  ],
  "specific": {
   "q01:0": "Die Erleichterung ist schon da, doch bald taucht die nächste Aufgabe auf. Was wäre, wenn du sie aufschreibst, aber nicht gleich beginnst?",
   "q05:0": "Weniger Arbeit würde dir gerade mehr helfen als noch ein Rat. Was könnte jemand tatsächlich übernehmen?",
   "q06:2": "Du kannst diesen Satz ausprobieren, noch bevor klar ist, was der nächste Schritt sein soll.",
   "q09:1": "Am schwersten ist vielleicht der erste Satz. Um Hilfe bei einer konkreten Aufgabe zu bitten fällt oft leichter als eine allgemeine Bitte.",
   "q20:0": "Dass du Verantwortung schnell wahrnimmst, heißt nicht, dass sie ganz bei dir liegt.",
   "q26:0": "Wenn sich der Plan ändert, übernimmst du vielleicht zuerst die zusätzlichen Aufgaben. Welche ließe sich beim nächsten Mal teilen oder verschieben?"
  },
  "bridges": {
   "0:1": "Unterstützung und der Anfang könnten hier zusammenhängen: Mit weniger Aufgaben fällt es vielleicht leichter, den ersten Schritt zu wählen.",
   "1:0": "Unterstützung und der Anfang könnten hier zusammenhängen: Mit weniger Aufgaben fällt es vielleicht leichter, den ersten Schritt zu wählen.",
   "0:2": "Verantwortung zu teilen kann auch Zeit schaffen. Du musst die freien Minuten nicht gleich mit einer neuen Aufgabe füllen.",
   "2:0": "Verantwortung zu teilen kann auch Zeit schaffen. Du musst die freien Minuten nicht gleich mit einer neuen Aufgabe füllen.",
   "0:3": "Um Hilfe zu bitten, musst du nicht alles im Detail erklären. Du kannst damit anfangen, zu sagen, was gerade zu viel ist.",
   "3:0": "Um Hilfe zu bitten, musst du nicht alles im Detail erklären. Du kannst damit anfangen, zu sagen, was gerade zu viel ist.",
   "1:2": "Vielleicht kommt ein wenig Ruhe vor dem nächsten Schritt. Beides hat Platz.",
   "2:1": "Vielleicht kommt ein wenig Ruhe vor dem nächsten Schritt. Beides hat Platz.",
   "1:3": "Eine ausgesprochene Frage kann den nächsten Schritt klarer machen.",
   "3:1": "Eine ausgesprochene Frage kann den nächsten Schritt klarer machen.",
   "2:3": "Ruhe und Worte zu finden fallen nicht immer gleichzeitig leicht. Du kannst dir Zeit nehmen, bevor du entscheidest, was du teilen möchtest.",
   "3:2": "Ruhe und Worte zu finden fallen nicht immer gleichzeitig leicht. Du kannst dir Zeit nehmen, bevor du entscheidest, was du teilen möchtest."
  },
  "quiet": "In der Stille kommt erst Erleichterung, dann gleich die nächste Aufgabe.",
  "ask": "Beim Bitten um Hilfe ist für dich der Anfang schwierig. Dazu passt der Satz, den du gewählt hast: Unsicherheit ist kein Scheitern. Für jetzt kann es reichen, eine einzige Aufgabe zu benennen."
 },
 "fr": {
  "lenses": [
   "Observe ce qui arrive au premier moment de calme : une tâche, une émotion ou autre chose.",
   "Remarque ce que cette phrase met en mots à propos de ta journée.",
   "Ce que tu remets à plus tard manque peut-être simplement de place. Où pourrais-tu en glisser une petite partie ?",
   "Pourrais-tu prendre une petite partie de cette heure libre ? Que ferais-tu en dix minutes ?",
   "Tu nommes ce qui te faciliterait les choses. Comment en faire une demande concrète ?",
   "Qu’est-ce qui changerait aujourd’hui si tu te traitais comme si cette phrase était vraie ?",
   "Quand le programme change, tu peux laisser un instant entre ta première pensée et ta décision.",
   "Quand as-tu vécu un moment comme celui-ci pour la dernière fois ? Qu’est-ce qui était différent ?",
   "Avoir besoin d’aide et avoir du mal à la demander sont deux choses distinctes.",
   "Si c’est ton premier réflexe, que pourrais-tu essayer d’autre la prochaine fois ?",
   "Tu peux peut-être prendre une courte pause avant même d’avoir réglé ce qui t’en empêche.",
   "Une limite devient concrète quand tu sais à qui et dans quelle situation tu la poserais.",
   "Tu le remarques en fin de journée. Demain, serait-il utile d’y prêter attention plus tôt ?",
   "C’est ta première phrase. Si quelqu’un prenait le temps de t’écouter, qu’ajouterais-tu ?",
   "Cela peut te rappeler de faire une pause avant d’accepter une demande de plus.",
   "À qui aimerais-tu le dire ? Tu pourrais commencer par te le dire à toi-même.",
   "Quelle partie de ce choix serait possible même sans une heure entière ?",
   "C’est une condition qui peut faciliter une décision. Peux-tu en réunir une partie avant la prochaine ?",
   "Tu n’as pas à lâcher prise partout à la fois. Dans quelle situation commencerais-tu ?",
   "Ta réponse indique ce que tu remarques d’abord dans une nouvelle situation. À quoi d’autre pourrais-tu faire de la place ?",
   "Ce qui manque au quotidien pourrait trouver sa place dans un petit rendez-vous régulier.",
   "Ici, quelque chose facilite déjà le refus. Que pourrais-tu en reprendre dans une situation plus difficile ?",
   "Que pourrais-tu demander avant d’entamer la prochaine conversation de ce genre ?",
   "Ce choix du matin ne demande peut-être pas une journée libre. À quoi en ressembleraient cinq minutes ?",
   "Quelle information, quel accord ou quel aménagement faciliterait ce changement ?",
   "Quand un plan est interrompu, ce qu’on peut faire et qui doit le faire sont deux questions distinctes.",
   "Quelle serait la plus petite forme de ce soutien à ta portée aujourd’hui ?",
   "Faire moins peut être concret. Sur quelle attente pourrais-tu relâcher un peu la pression ?",
   "Parfois, noter ce qui reste en suspens suffit pour ne plus avoir à le garder en tête.",
   "Imagine ce geste dans une version assez petite pour tenir dans ta journée."
  ],
  "quote": "« {a} »",
  "evidence": "Deux réponses à lire côte à côte : {a} et {b}",
  "mixed": "Plusieurs besoins peuvent coexister. Inutile de choisir un seul thème : prends un instant pour relire les deux phrases ci-dessous.",
  "overview": [
   "Plusieurs réponses évoquent ce que tu portes ou pourrais partager. Repère ce qu’une autre personne pourrait vraiment prendre en charge.",
   "Plusieurs réponses parlent de repères ou d’un premier pas. Tu peux mieux voir par où commencer sans prendre de décision définitive.",
   "Le calme et le temps pour toi reviennent plusieurs fois. Quelle pause allégerait ta journée sans devenir une obligation de plus ?",
   "Plusieurs réponses font une place à ce que tu aimerais remarquer, dire ou partager. Pas besoin de mots parfaits pour y consacrer un moment."
  ],
  "steps": [
   "Choisis une tâche que quelqu’un pourrait prendre en charge, puis pense à qui la demander.",
   "Note une question dont la réponse t’aiderait à démarrer.",
   "Si tu peux, prends cinq minutes sans chercher à rattraper ni à terminer quoi que ce soit.",
   "Commence par une demi-phrase : « Ce que j’aimerais dire maintenant… » Tu n’as pas à la partager.",
   "Choisis la phrase qui te paraît la plus utile aujourd’hui. Pourquoi celle-là ?"
  ],
  "fromBarrier": [
   "Choisis une situation où vous pouvez clarifier d’avance ta part et ce qu’une autre personne peut prendre en charge.",
   "Si tu ne sais pas par où commencer, formule une seule demande ou question concrète.",
   "Essaie de te laisser cinq minutes avant la prochaine décision pour ne pas te laisser dicter le rythme par l’urgence.",
   "Si les mots manquent, commence par ce que tu peux dire : « Ce qui me faciliterait les choses maintenant, ce serait… »"
  ],
  "example": [
   "Quelle tâche pourrais-tu ne pas porter seul ?",
   "Cela t’aiderait que quelqu’un reprenne une tâche. Tu dis aussi que tu ressens vite la responsabilité dans une situation nouvelle et que tu prends les tâches supplémentaires quand le plan change. Cela vaut la peine de distinguer ce que tu peux faire de ce qui doit vraiment te revenir.",
   "Si une seule tâche pouvait t’être enlevée aujourd’hui, laquelle allégerait ta journée ?",
   "Choisis une tâche que tu peux confier à quelqu’un et demande simplement : « Est-ce que tu pourrais t’en charger aujourd’hui ? »"
  ],
  "specific": {
   "q01:0": "Le soulagement est déjà là ; une autre tâche arrive vite. Et si tu la notais sans t’y mettre tout de suite ?",
   "q05:0": "En ce moment, avoir moins à faire aiderait plus qu’un conseil de plus. Que pourrait reprendre quelqu’un ?",
   "q06:2": "Tu peux essayer cette phrase avant même de savoir quel sera le prochain pas.",
   "q09:1": "Le plus difficile est peut-être de trouver la première phrase. Demander de l’aide pour une tâche précise peut être plus simple qu’une demande générale.",
   "q20:0": "Repérer vite la responsabilité ne signifie pas que tout te revient.",
   "q26:0": "Prendre les tâches en plus peut être ton premier réflexe quand le plan change. La prochaine fois, laquelle pourrais-tu partager ou remettre à plus tard ?"
  },
  "bridges": {
   "0:1": "L’aide et le premier pas peuvent être liés : avec moins de tâches, il devient parfois plus facile de décider par quoi commencer.",
   "1:0": "L’aide et le premier pas peuvent être liés : avec moins de tâches, il devient parfois plus facile de décider par quoi commencer.",
   "0:2": "Partager la charge peut aussi libérer du temps. Rien ne t’oblige à remplir ces minutes d’une nouvelle tâche.",
   "2:0": "Partager la charge peut aussi libérer du temps. Rien ne t’oblige à remplir ces minutes d’une nouvelle tâche.",
   "0:3": "Pas besoin de tout expliquer pour demander de l’aide. Tu peux commencer par nommer ce qui te semble trop lourd.",
   "3:0": "Pas besoin de tout expliquer pour demander de l’aide. Tu peux commencer par nommer ce qui te semble trop lourd.",
   "1:2": "Un peu de calme peut précéder le prochain pas. Il y a de la place pour les deux.",
   "2:1": "Un peu de calme peut précéder le prochain pas. Il y a de la place pour les deux.",
   "1:3": "Dire une question à voix haute peut aider à voir plus clairement le prochain pas.",
   "3:1": "Dire une question à voix haute peut aider à voir plus clairement le prochain pas.",
   "2:3": "Le calme et les mots ne viennent pas toujours au même moment. Tu peux prendre un peu de temps avant de choisir quoi partager.",
   "3:2": "Le calme et les mots ne viennent pas toujours au même moment. Tu peux prendre un peu de temps avant de choisir quoi partager."
  },
  "quiet": "Le calme apporte un soulagement, puis une nouvelle tâche se présente.",
  "ask": "Pour demander de l’aide, ce qui coince, c’est de savoir par où commencer. La phrase que tu as choisie peut servir ici : l’incertitude n’est pas un échec. Nommer une seule tâche peut suffire pour l’instant."
 }
};
const get=id=>document.getElementById(id);
const card=get("quizCard"),session=get("quizSession"),result=get("quizResult");
if(!card || !session || !result)return;
let step=0,answers=[],selected=[];
function render(){
 const q=selected[step];if(!q)return;
 get("quizCount").textContent=`${step+1} / ${selected.length}`;
 const progress=get("quizProgress");
 progress.style.width=`${((step+1)/selected.length)*100}%`;
 progress.setAttribute("aria-valuenow",String(step+1));
 get("quizQuestion").textContent=q.prompt;
 const options=get("quizOptions");options.replaceChildren();
 q.choices.forEach((answer,i)=>{const btn=document.createElement("button");btn.type="button";btn.className="quiz-option";btn.textContent=answer;btn.addEventListener("click",()=>choose(i));options.append(btn)});
 get("quizBack").hidden=step===0;
}
function choose(choice){
 if(!Number.isInteger(choice)||choice<0||choice>3)return;
 answers[step]=choice;
 if(step<selected.length-1){step++;render();get("quizQuestion").focus({preventScroll:true});return;}
 renderResult();
 card.hidden=true;result.hidden=false;showCheckin(result,"resultTitle");
}
function renderResult(){
 const wording=analysisCopy[lang];
 const responses=selected.map((question,index)=>{
  const choice=answers[index], q=Number(question.id.slice(1))-1;
  return {question,choice,q,theme:Number(themeMap[q][choice]),role:roles[q]};
 }).sort((a,b)=>a.q-b.q);
 const counts=[0,0,0,0];
 responses.forEach(({theme})=>counts[theme]++);
 const order=[0,1,2,3].filter(i=>counts[i]).sort((a,b)=>counts[b]-counts[a]);
 const main=order[0], tied=counts[main]===counts[order[1]];
 // Like the positions in Hello It's Me, a wish and a habitual reaction carry different meanings.
 const find=(role,theme)=>responses.find(x=>x.role===role&&(theme===undefined||x.theme===theme));
 const directNeed=find("need",main)||find("need");
 const pairedBarrier=find("barrier",main)||find("barrier");
 const first=directNeed||find("response",main)||responses.find(x=>x.theme===main);
 const second=pairedBarrier&&pairedBarrier!==first?pairedBarrier:
  responses.find(x=>x!==first&&x.role!==first.role&&x.theme!==first.theme)||
  responses.find(x=>x!==first&&x.role!==first.role)||responses.find(x=>x!==first);
 const has=(id,choice)=>responses.some(x=>x.question.id===id&&x.choice===choice);
 // A named pattern uses only the answers that establish it. Optional evidence is
 // checked separately so changing one answer doesn't erase the remaining insight.
 const handingOff=has("q05",0)&&has("q20",0)&&has("q26",0);
 const quietThenTasks=has("q01",0);
 const uncertainHowToAsk=has("q09",1)&&has("q06",2);
 const contrast=Boolean(directNeed&&pairedBarrier&&directNeed.theme!==pairedBarrier.theme);
 const base=reflections[lang][tied?4:main];
 const pair=wording.bridges[main+":"+order[1]];
 get("resultTitle").textContent=handingOff?wording.example[0]:base[0];
 get("resultText").textContent=handingOff?wording.example[1]:
  tied?wording.mixed:pair&&counts[order[1]]>=2?pair:wording.overview[main];
 const quotes=x=>wording.quote.replace("{a}",x.question.choices[x.choice]);
 const directEvidence=[quietThenTasks?wording.quiet:"",uncertainHowToAsk?wording.ask:""].filter(Boolean);
 get("resultPattern").textContent=handingOff&&directEvidence.length?directEvidence.join(" "):
  wording.evidence.replace("{a}",quotes(first)).replace("{b}",quotes(second));
 get("resultQuestion").textContent=handingOff?wording.example[2]:base[2];
 get("resultStep").textContent=handingOff?wording.example[3]:
  contrast?wording.fromBarrier[pairedBarrier.theme]:wording.steps[tied&&directNeed?directNeed.theme:tied?4:main];
 const details=get("resultDepth"), rows=get("resultAnswers");
 details.open=false;
 const entries=responses.sort((a,b)=>selected.indexOf(a.question)-selected.indexOf(b.question)).map(({question,choice,q})=>{
  const item=document.createElement("li"), heading=document.createElement("strong"), answer=document.createElement("p"), note=document.createElement("p");
  heading.textContent=question.prompt;
  answer.textContent=question.choices[choice];
  answer.className="fep-result-answer";
  note.textContent=wording.specific[question.id+":"+choice]||wording.lenses[q];
  item.append(heading,answer,note);
  return item;
 });
 rows.replaceChildren(...entries);
}
function showCheckin(target,heading){
 target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:target===result?"start":"center"});
 get(heading).focus({preventScroll:true});
}
function start(){
 step=0;answers=[];
 for(const id of ["resultTitle","resultText","resultPattern","resultQuestion","resultStep","resultAnswers"])get(id).replaceChildren();
 get("resultDepth").open=false;selected=globalThis.fepCheckinBank.drawSix(lang);
 session.hidden=false;card.hidden=false;result.hidden=true;render();
 showCheckin(card,"quizQuestion");
}
get("startQuiz").addEventListener("click",()=>{
 if(session.hidden){start();return;}
 if(!card.hidden){showCheckin(card,"quizQuestion");return;}
 showCheckin(result,"resultTitle");
});
get("quizAgain").addEventListener("click",start);
get("quizBack").addEventListener("click",()=>{
 if(!step)return;
 step--;
 answers.length=step;render();get("quizQuestion").focus({preventScroll:true});
});
document.querySelectorAll('a[hreflang]').forEach(a=>a.addEventListener('click',()=>{
 const target=a.getAttribute("hreflang");
 if(locales.includes(target))try{localStorage.setItem("fep.language",target)}catch(_){}
}));
})();
