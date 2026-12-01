(() => {
"use strict";
const key="fep-analytics-v1", id="GTM-ND5FWJ9P";
const lang=(document.documentElement.lang||"en").slice(0,2);
const t=({en:["Optional analytics","We use Google Tag Manager for optional website analytics. Accept only if you agree. You can change your choice at any time.","Accept analytics","Reject analytics","Privacy settings"],hu:["Opcionális analitika","A Google Tag Managert opcionális látogatottságméréshez használjuk. Csak akkor fogadd el, ha hozzájárulsz. Döntésed bármikor módosíthatod.","Analitika elfogadása","Analitika elutasítása","Adatvédelmi beállítások"],de:["Optionale Analyse","Wir verwenden Google Tag Manager für optionale Website-Analysen. Stimmen Sie nur zu, wenn Sie einverstanden sind. Ihre Auswahl ist jederzeit änderbar.","Analyse akzeptieren","Analyse ablehnen","Datenschutzeinstellungen"],fr:["Analyse facultative","Nous utilisons Google Tag Manager pour les statistiques facultatives du site. Acceptez uniquement si vous y consentez. Vous pouvez modifier votre choix à tout moment.","Accepter les statistiques","Refuser les statistiques","Paramètres de confidentialité"]})[lang]||null;
const copy=t||["Optional analytics","Google Tag Manager is optional.","Accept analytics","Reject analytics","Privacy settings"];
let choice=null, loaded=false;
try {choice=localStorage.getItem(key);} catch(e){}
function start(){
 if(loaded)return;
 loaded=true;
 window.dataLayer=window.dataLayer||[];
 function gtag(){window.dataLayer.push(arguments);}
 gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
 const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+id;document.head.appendChild(s);
}
function set(v){
 const was=choice;
 choice=v;try{localStorage.setItem(key,v);}catch(e){}
 renderSettings(false);
 if(v==="yes")start();
 else if(was==="yes"||loaded){
  if(window.dataLayer){(function(){window.dataLayer.push(arguments);})("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});}
  document.cookie.split(";").forEach(c=>{const n=c.split("=")[0].trim();if(/^(_ga|_gid|_gat|_gac|_gcl)/.test(n)){for(const d of ["", "; domain="+location.hostname, "; domain=.foreverypath.com"]){document.cookie=n+"=; Max-Age=0; path=/"+d;}}});
  location.reload();
 }
}
const panel=document.createElement("section");panel.hidden=true;panel.setAttribute("aria-label",copy[0]);
panel.className="fep-consent-panel";
const title=document.createElement("strong");title.textContent=copy[0];panel.append(title);
const p=document.createElement("p");p.textContent=copy[1];panel.append(p);
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;b.className="fep-consent-action";return b;}
panel.append(button(copy[2],()=>set("yes")),button(copy[3],()=>set("no")));
const floating=button(copy[4],()=>toggleSettings(floating));
floating.classList.add("fep-consent-settings");
const footerSettings=button(copy[4],()=>toggleSettings(footerSettings));
footerSettings.className="fep-footer-settings";
panel.id="fep-consent-options";
for(const control of [floating,footerSettings]){
 control.setAttribute("aria-controls",panel.id);
}
const footer=document.querySelector(".fep-footer-nav")||document.querySelector("footer");
if(footer)footer.append(footerSettings);
document.body.append(panel,floating);
let opener=null;
const undecided=()=>choice!=="yes"&&choice!=="no";
function renderSettings(show){
 panel.hidden=!show;
 floating.hidden=!undecided();
 for(const control of [floating,footerSettings])control.setAttribute("aria-expanded",String(show));
 if(!show&&opener&&!opener.hidden)opener.focus({preventScroll:true});
 if(!show)opener=null;
}
function toggleSettings(source){
 if(!panel.hidden&&opener===source){renderSettings(false);return;}
 opener=source;
 renderSettings(true);
 panel.querySelector("button")?.focus({preventScroll:true});
}
function fromLink(){
 if(location.hash!=="#privacy-settings")return;
 // Consume this request once so withdrawing consent does not reopen on reload.
 history.replaceState(history.state,"",location.pathname+location.search);
 toggleSettings(footerSettings);
}
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&!panel.hidden&&!event.target.closest?.(".fep-contact[open]")){event.preventDefault();renderSettings(false);}
});
window.addEventListener("hashchange",fromLink);
renderSettings(undecided());
if(choice==="yes")start();
fromLink();
})();
