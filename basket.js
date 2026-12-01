/* Session-only basket: no identity, prices, tracking or network requests. */
(function(){
"use strict";
if(window.FEPBasket)return;
const key="fep-basket-v1";let memory=[];
function sanitize(value){const out=new Map();if(!Array.isArray(value))return [];for(const x of value.slice(0,40)){if(!x||!/^[-a-z0-9]{1,120}$/.test(x.product)||!["pdf","print"].includes(x.format)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>99)continue;const k=x.product+"|"+x.format;const old=out.get(k);out.set(k,{product:x.product,format:x.format,quantity:x.format==="pdf"?1:Math.min(99,(old?old.quantity:0)+x.quantity)});}return [...out.values()].slice(0,20);}
function read(){try{const raw=sessionStorage.getItem(key);if(raw!==null)memory=sanitize(JSON.parse(raw));}catch(_){}return memory.map(x=>({...x}));}
function write(items){memory=sanitize(items);let persisted=false;try{sessionStorage.setItem(key,JSON.stringify(memory));persisted=true;}catch(_){}window.dispatchEvent(new Event("fep-basket-change"));return persisted;}
function add(item){const items=read();const k=items.findIndex(x=>x.product===item.product&&x.format===item.format);if(k<0&&items.length>=20)return false;if(k>=0){if(item.format==="print"&&items[k].quantity+item.quantity>99)return false;items[k].quantity=item.format==="pdf"?1:items[k].quantity+item.quantity;}else items.push(item);return write(items);}
window.FEPBasket={read,write,add};
const l=(document.documentElement.lang||"en").slice(0,2),prefix=l==="en"?"/":"/"+l+"/",name=({hu:"Kosár",en:"Cart",de:"Warenkorb",fr:"Panier"}[l]||"Cart");
const host=document.querySelector(".header-actions");if(host&&!host.querySelector(".fep-cart-link")){const a=document.createElement("a");a.className="fep-cart-link";a.href=prefix+"order/";a.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.5 11h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg><span></span>';const count=a.querySelector("span");function refresh(){const n=read().reduce((s,x)=>s+x.quantity,0);count.textContent=String(n);a.setAttribute("aria-label",name+" ("+n+")");}refresh();window.addEventListener("fep-basket-change",refresh);window.addEventListener("pageshow",refresh);host.insertBefore(a,host.querySelector(".menu-toggle")||null);}
})();
