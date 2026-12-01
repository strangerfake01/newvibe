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
// A few early questions do not follow the nominal four-theme choice order.
const choiceThemes={q01:"0133",q02:"0112",q05:"0023",q06:"0213",q09:"0103",q12:"0023",q15:"0023"};
const depth={
 "hu": {
  "labels": [
   "segítség és tehermegosztás",
   "irány és apró lépések",
   "pihenés és saját tér",
   "kimondás és meghallgatás"
  ],
  "notes": [
   "Ebben a válaszban az kerül előtérbe, mi jut rád, és mi az, amit megoszthatnál.",
   "Ez a válasz arra hívja fel a figyelmet, hogyan találhatnál irányt anélkül, hogy mindent egyszerre kellene eldöntened.",
   "Ebben a válaszban a saját időd, a tempód vagy a nyugalom kap hangsúlyt.",
   "Ez a válasz helyet ad annak, amit megérezni, megfogalmazni vagy megosztani szeretnél."
  ],
  "steps": [
   "Válassz ki egyetlen dolgot, amiben jól jönne a segítség, és gondold át, kitől kérhetnéd.",
   "Írd le, mi az az egy dolog, amivel öt percre el tudnál kezdeni foglalkozni.",
   "Ha belefér, adj magadnak tíz percet, amikor nem kell semmit befejezned.",
   "Írj le egyetlen mondatot arról, ami most foglalkoztat. Nem kell megmutatnod senkinek."
  ],
  "common": "Ez tért vissza a válaszaidban: {a}.",
  "also": "Leginkább ez tért vissza: {a}. Mellette ez is megjelent: {b}.",
  "tie": "Több téma is ugyanolyan gyakran jelent meg: {a}. Nem kell közülük egyet választanod.",
  "mix": "Válassz ki egy választ, amelyik most is megszólít, és írj mellé egy mondatot: miért pont ez maradt veled?",
  "more": "A hat válaszod közelebbről",
  "step": "Ha jól esne egy kis következő lépés"
 },
 "en": {
  "labels": [
   "help and sharing the load",
   "direction and small steps",
   "rest and space for yourself",
   "finding words and being heard"
  ],
  "notes": [
   "This answer brings up what falls to you and what you might share with someone else.",
   "This answer brings up finding a direction without having to decide everything at once.",
   "This answer makes room for your own time, pace or quiet.",
   "This answer makes room for what you might want to notice, put into words or share."
  ],
  "steps": [
   "Pick one thing you could use a hand with and think of someone you could ask.",
   "Write down one thing you could give five minutes to.",
   "If you can, give yourself ten minutes when nothing needs to get finished.",
   "Write one sentence about what’s on your mind. You don’t have to show it to anyone."
  ],
  "common": "This came up again in your answers: {a}.",
  "also": "This came up most often: {a}. Another theme was {b}.",
  "tie": "These themes came up equally often: {a}. You don’t have to choose between them.",
  "mix": "Pick one answer that still speaks to you and write a sentence about why it stayed with you.",
  "more": "A closer look at your six answers",
  "step": "If a small next step would feel helpful"
 },
 "de": {
  "labels": [
   "Hilfe und Verantwortung teilen",
   "Orientierung und kleine Schritte",
   "Ruhe und Zeit für dich",
   "Worte finden und gehört werden"
  ],
  "notes": [
   "Hier geht es darum, was an dir hängt und was du mit anderen teilen könntest.",
   "In dieser Antwort geht es darum, eine Richtung zu finden, ohne gleich alles entscheiden zu müssen.",
   "Hier bekommen deine eigene Zeit, dein Tempo oder ein bisschen Ruhe Platz.",
   "In dieser Antwort ist Platz für das, was du wahrnehmen, in Worte fassen oder mit jemandem teilen möchtest."
  ],
  "steps": [
   "Such dir eine Sache aus, bei der du Unterstützung brauchen könntest, und überleg, wen du fragen möchtest.",
   "Schreib eine Sache auf, der du fünf Minuten widmen könntest.",
   "Wenn es sich ausgeht, nimm dir zehn Minuten, in denen nichts fertig werden muss.",
   "Schreib einen Satz darüber, was dich beschäftigt. Du musst ihn niemandem zeigen."
  ],
  "common": "Das ist in deinen Antworten wiedergekehrt: {a}.",
  "also": "Das kam am häufigsten vor: {a}. Daneben gab es auch dieses Thema: {b}.",
  "tie": "Diese Themen kamen gleich oft vor: {a}. Du musst dich nicht für eines entscheiden.",
  "mix": "Wähl eine Antwort, die dich noch beschäftigt, und schreib einen Satz darüber, warum sie dir geblieben ist.",
  "more": "Deine sechs Antworten im Detail",
  "step": "Falls dir ein kleiner nächster Schritt guttun würde"
 },
 "fr": {
  "labels": [
   "l’aide et le partage des responsabilités",
   "les repères et les petits pas",
   "le repos et le temps pour soi",
   "trouver les mots et être écouté"
  ],
  "notes": [
   "Cette réponse invite à regarder ce qui repose sur toi et ce que tu pourrais partager.",
   "Cette réponse évoque le besoin de trouver une direction sans devoir tout décider d’un coup.",
   "Cette réponse fait une place à ton rythme, à ton temps ou à un peu de calme.",
   "Cette réponse laisse de la place à ce que tu aimerais remarquer, dire ou partager."
  ],
  "steps": [
   "Choisis une chose pour laquelle un coup de main te ferait du bien et pense à quelqu’un à qui tu pourrais demander.",
   "Note une seule chose à laquelle tu pourrais consacrer cinq minutes.",
   "Si tu peux, prends dix minutes sans rien avoir à terminer.",
   "Écris une phrase sur ce qui t’occupe l’esprit. Tu n’as pas besoin de la montrer."
  ],
  "common": "Ce thème revient dans tes réponses : {a}.",
  "also": "Ce thème revient le plus souvent : {a}. Un autre apparaît aussi : {b}.",
  "tie": "Ces thèmes reviennent aussi souvent : {a}. Tu n’as pas à choisir entre eux.",
  "mix": "Choisis une réponse qui te parle encore et écris une phrase sur ce qui t’a marqué.",
  "more": "Tes six réponses, de plus près",
  "step": "Si un petit pas te ferait du bien"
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
 const wording=depth[lang], counts=[0,0,0,0];
 const responses=selected.map((question,index)=>{
  const choice=answers[index], theme=Number((choiceThemes[question.id]||"0123")[choice]);
  counts[theme]++;
  return {question,choice,theme};
 });
 const order=[0,1,2,3].filter(i=>counts[i]).sort((a,b)=>counts[b]-counts[a]);
 const leaders=order.filter(i=>counts[i]===counts[order[0]]);
 const tied=leaders.length>1, main=order[0];
 const message=reflections[lang][tied?4:main];
 get("resultTitle").textContent=message[0];
 get("resultText").textContent=message[1];
 const list=arr=>new Intl.ListFormat(lang,{style:"long",type:"conjunction"}).format(arr.map(i=>wording.labels[i]));
 const others=order.filter(i=>i!==main&&counts[i]===counts[order[1]]);
 const pattern=tied?wording.tie.replace("{a}",list(leaders)):
  others.length?wording.also.replace("{a}",list([main])).replace("{b}",list(others)):
  wording.common.replace("{a}",list([main]));
 get("resultPattern").textContent=pattern;
 get("resultQuestion").textContent=message[2];
 get("resultStep").textContent=tied?wording.mix:wording.steps[main];
 const details=get("resultDepth"), rows=get("resultAnswers");
 details.open=false;
 const entries=responses.map(({question,choice,theme})=>{
  const item=document.createElement("li"), heading=document.createElement("strong"), answer=document.createElement("p"), note=document.createElement("p");
  heading.textContent=question.prompt;
  answer.textContent=question.choices[choice];
  answer.className="fep-result-answer";
  note.textContent=wording.notes[theme];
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
