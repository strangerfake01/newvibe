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
 panel.hidden=true;
 if(v==="yes")start();
 else if(was==="yes"||loaded){
  if(window.dataLayer){(function(){window.dataLayer.push(arguments);})("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});}
  document.cookie.split(";").forEach(c=>{const n=c.split("=")[0].trim();if(/^(_ga|_gid|_gat|_gac|_gcl)/.test(n)){for(const d of ["", "; domain="+location.hostname, "; domain=.foreverypath.com"]){document.cookie=n+"=; Max-Age=0; path=/"+d;}}});
  location.reload();
 }
}
const panel=document.createElement("section");panel.hidden=true;panel.setAttribute("aria-label",copy[0]);
panel.style.cssText="position:fixed;bottom:52px;left:12px;right:12px;max-width:560px;margin:auto;padding:18px;background:#fff;color:#222;border:1px solid #999;border-radius:5px;z-index:2147483646;font:15px/1.5 system-ui;box-shadow:0 3px 18px #0002";
const title=document.createElement("strong");title.textContent=copy[0];panel.append(title);
const p=document.createElement("p");p.textContent=copy[1];panel.append(p);
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;b.style.cssText="padding:10px 12px;margin:4px;border:1px solid #555;background:#fff;color:#222;border-radius:4px;font:inherit;cursor:pointer";return b;}
panel.append(button(copy[2],()=>set("yes")),button(copy[3],()=>set("no")));
const settings=button(copy[4],()=>{panel.hidden=!panel.hidden;});
settings.style.cssText+=";position:fixed;bottom:5px;left:5px;z-index:2147483645;font-size:12px";
document.body.append(panel,settings);
if(choice==="yes")start();else if(choice!=="no")panel.hidden=false;
})();