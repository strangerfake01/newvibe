// Four-language end-to-end DOMless smoke for the embedded 30/6 adult reflection.
// A small Node VM test; no browser, network, external dependency or private PDF required.
"use strict";
const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const bank=require("../checkin-bank.js");
const source=fs.readFileSync("app.js","utf8");
const langs=["en","hu","de","fr"];
const strings={
 en:["When words are hard to find","Try another six questions"],
 hu:["Amikor a szavak nehezen jönnek","Másik hat kérdés"],
 de:["Wenn die Worte fehlen","Sechs neue Fragen"],
 fr:["Quand les mots manquent","Six autres questions"]
};
function element(id){
 return {
  id,hidden:false,textContent:"",style:{},attrs:{},href:"",
  children:[],listeners:{},focused:false,
  setAttribute(k,v){this.attrs[k]=String(v)},
  getAttribute(k){return this.attrs[k]},
  addEventListener(k,fn){this.listeners[k]=fn},
  click(){assert.ok(this.listeners.click,"click bound for "+id);this.listeners.click()},
  focus(){this.focused=true},
  scrollIntoView(){},
  replaceChildren(...nodes){this.children=nodes;this.textContent=""},
  append(...nodes){this.children.push(...nodes)}
 };
}
for(const lang of langs){
 const prefix=lang==="en"?"":lang+"/";
 const html=fs.readFileSync(prefix+"index.html","utf8");
 assert.ok(html.includes('<html lang="'+lang+'">'));
 assert.equal((html.match(/<h1\b/g)||[]).length,1,lang+" one H1");
 assert.ok(html.indexOf("fep-home-hero")<html.indexOf('id="quiz"'),lang+" hero before quiz");
 assert.ok(html.indexOf('id="quiz"')<html.indexOf("fep-home-collection-bridge"),lang+" quiz before catalogue");
 assert.ok(html.includes(strings[lang][0])&&html.includes(strings[lang][1]),lang+" text");
 assert.equal((html.match(/class="fep-card"/g)||[]).length,0,lang+" catalogue not duplicated");
 if(lang!=="en") assert.ok(!html.includes('href="../catalog/"')&&!html.includes('href="../about/"')&&!html.includes('href="../products/'),lang+" no English-site fallback on local home links");
 const scriptsBase=lang==="en"?"":"../";
 assert.ok(html.includes('src="'+scriptsBase+'checkin-bank.js?v=1"'),lang+" bank script exists");
 assert.ok(html.includes('src="'+scriptsBase+'app.js?v=19"'),lang+" app script exists");
 assert.ok(html.indexOf('src="'+scriptsBase+'checkin-bank.js?v=1"')<html.indexOf('src="'+scriptsBase+'app.js?v=19"'),lang+" bank loaded first");
 const ids=["quizSession","quizCard","quizResult","startQuiz","quizAgain","quizBack","quizCount","quizProgress","quizQuestion","quizOptions","resultTitle","resultText","resultQuestion","resultPattern","resultStep","resultDepth","resultAnswers"];
 for(const id of ids) assert.ok(html.includes('id="'+id+'"'),lang+" required control "+id);
 const dom=Object.fromEntries(ids.map(id=>[id,element(id)]));
 dom.quizSession.hidden=true;dom.quizCard.hidden=true;dom.quizResult.hidden=true;
 const settings=new Map();
 let drawn=bank.questions[lang].slice(0,6);
 const context={
  document:{
   documentElement:{lang},
   getElementById(id){return dom[id]||null},
   querySelectorAll(selector){assert.equal(selector,"a[hreflang]");return []},
   createElement(type){assert.ok(["button","li","p","strong"].includes(type));return element(type)}
  },
  globalThis:{fepCheckinBank:{drawSix:locale=>{assert.equal(locale,lang);return drawn}}},
  localStorage:{setItem(k,v){settings.set(k,v)}},
  matchMedia(){return {matches:false}},
  console
 };
 vm.runInNewContext(source,context,{filename:"app.js"});
 dom.startQuiz.click();
 assert.equal(dom.quizSession.hidden,false,lang+" quiz session opens on start");
 assert.equal(dom.quizCard.hidden,false,lang+" question visible on start");
 assert.equal(dom.quizCount.textContent,"1 / 6");
 assert.equal(dom.quizOptions.children.length,4);
 const shown=[];
 for(let i=0;i<6;i++){
  shown.push(dom.quizQuestion.textContent);
  assert.equal(dom.quizCount.textContent,(i+1)+" / 6",lang+" progress");
  assert.ok(dom.quizOptions.children.every(x=>typeof x.textContent==="string"&&x.textContent.trim().length>2));
  if(i===2){
    dom.startQuiz.click();
    assert.equal(dom.quizCount.textContent,"3 / 6",lang+" hero action resumes without losing progress");
    dom.quizBack.click();
    assert.equal(dom.quizCount.textContent,"2 / 6",lang+" backtracks");
    dom.quizOptions.children[1].click();
    assert.equal(dom.quizCount.textContent,"3 / 6",lang+" returns forward");
  }
  dom.quizOptions.children[0].click();
 }
 assert.equal(new Set(shown).size,6,lang+" no duplicate question");
 assert.equal(dom.quizResult.hidden,false,lang+" result visible");
 assert.equal(dom.quizCard.hidden,true,lang+" question hidden after finish");
 assert.ok(dom.resultTitle.textContent.length>3&&dom.resultText.textContent.length>20,lang+" result copy");
 assert.ok(!html.includes("quizProductLink")&&!html.includes("fep-home-result-links"),lang+" reflection has no sales actions");

 assert.ok(dom.resultPattern.textContent.length>20&&dom.resultStep.textContent.length>20,lang+" pattern and practical next step");
 assert.equal(dom.resultAnswers.children.length,6,lang+" every answer represented");
 assert.equal(dom.resultAnswers.children[1].children[1].textContent,bank.questions[lang][1].choices[1],lang+" corrected back answer");
 assert.equal(dom.resultDepth.open,false,lang+" details start closed");
 dom.quizAgain.click();
 assert.equal(dom.resultAnswers.children.length,0,lang+" restart clears previous responses");
 const tied=[2,3,0,1,1,3];
 for(const choice of tied)dom.quizOptions.children[choice].click();
 assert.equal(dom.resultAnswers.children[0].children[1].textContent,bank.questions[lang][0].choices[2],lang+" exact selected wording");
 assert.ok(!dom.resultPattern.textContent.includes("{"),lang+" tie has fully localized wording");
 assert.ok(dom.resultTitle.textContent!==dom.resultAnswers.children[0].children[0].textContent,lang+" reflects rather than scores");
 assert.equal(settings.size,0,lang+" no recorded quiz answers");
 dom.quizAgain.click();
 assert.equal(dom.quizCount.textContent,"1 / 6",lang+" restarts fresh six");
 assert.equal(dom.quizCard.hidden,false);
 assert.equal(dom.quizResult.hidden,true);
 const exampleIds=["q05","q06","q09","q20","q26","q01"];
 drawn=exampleIds.map(id=>bank.questions[lang].find(q=>q.id===id));
 function finish(choices){
  dom.quizAgain.click();
  choices.forEach(i=>dom.quizOptions.children[i].click());
  const notes=dom.resultAnswers.children.map(li=>li.children[2].textContent);
  assert.equal(new Set(notes).size,6,lang+" six distinct answer notes");
  assert.deepEqual(dom.resultAnswers.children.map(li=>li.children[1].textContent),drawn.map((q,i)=>q.choices[choices[i]]));
  assert.ok([dom.resultText,dom.resultStep,dom.resultQuestion,dom.resultPattern].every(el=>el.textContent.length>15&&!el.textContent.includes("{")));
  assert.equal(settings.size,0);
  return [dom.resultText.textContent,dom.resultPattern.textContent];
 }
 const exact=finish([0,2,1,0,0,0]);
 const noQuiet=finish([0,2,1,0,0,1]);
 assert.equal(noQuiet[0],exact[0],lang+" unrelated change keeps the grounded summary");
 assert.notEqual(noQuiet[1],exact[1],lang+" removed evidence is no longer asserted");
 const other=finish([3,3,3,3,3,3]);
 assert.notEqual(other[0],exact[0],lang+" a different answer set yields a different story");
 if(lang==="hu"){
  assert.match(exact[0],/pluszfeladatokat/);
  assert.match(exact[1],/bizonytalanság nem kudarc/);
  assert.match(exact[1],/megkönnyebbülés/);
  assert.doesNotMatch(noQuiet[1],/megkönnyebbülés/);
 }
 for(let n=0;n<4096;n++)finish(Array.from({length:6},(_,i)=>(n>>(i*2))&3));

}
console.log("Four localized interactive homepages: starts, 6 random questions, back/forward, results, restart and privacy OK");
