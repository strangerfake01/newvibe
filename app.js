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
const get=id=>document.getElementById(id);
const card=get("quizCard"),session=get("quizSession"),result=get("quizResult");
if(!card || !session || !result)return;
let step=0,answers=[],scores=[0,0,0,0],selected=[];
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
 scores[choice]++;answers[step]=choice;
 if(step<selected.length-1){step++;render();get("quizQuestion").focus({preventScroll:true});return;}
 const maximum=Math.max(...scores),tied=scores.filter(score=>score===maximum).length>1;
 const winner=scores.indexOf(maximum);
 const message=reflections[lang][tied?4:winner];
 get("resultTitle").textContent=message[0];get("resultText").textContent=message[1];get("resultQuestion").textContent=message[2];
 card.hidden=true;result.hidden=false;showCheckin(result,"resultTitle");
}
function showCheckin(target,heading){
 target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:target===result?"start":"center"});
 get(heading).focus({preventScroll:true});
}
function start(){
 step=0;answers=[];scores=[0,0,0,0];selected=globalThis.fepCheckinBank.drawSix(lang);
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
 step--;const previous=answers[step];
 if(Number.isInteger(previous)) scores[previous]--;
 answers.length=step;render();get("quizQuestion").focus({preventScroll:true});
});
document.querySelectorAll('a[hreflang]').forEach(a=>a.addEventListener('click',()=>{
 const target=a.getAttribute("hreflang");
 if(locales.includes(target))try{localStorage.setItem("fep.language",target)}catch(_){}
}));
})();
