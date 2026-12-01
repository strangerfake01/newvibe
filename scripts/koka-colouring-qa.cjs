'use strict';
const fs=require('node:fs/promises'), http=require('node:http'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright');
const catalog=require('../catalog.json');
const repo=path.resolve(__dirname,'..');
const engine=process.env.QA_ENGINE||'chromium';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const own=http.createServer(async(req,res)=>{
 try{let p=path.resolve(repo,'.'+new URL(req.url,'http://local').pathname);if(!p.startsWith(repo+'/')&&p!==repo)throw Error();if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'}).end(await fs.readFile(p))}
 catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
(async()=>{
 await new Promise(resolve=>own.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+own.address().port;
 const options=engine==='edge'?{channel:'msedge'}:engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{};
 const browser=await pw[engine==='edge'?'chromium':engine].launch(options);
 const newItems=catalog.products.filter(x=>x.slug.endsWith('-karacsonyi-szinezokartyak'));
 assert.equal(newItems.length,11);
 let cases=0;
 try{
 for(const lang of catalog.languages){
  const prefix=lang==='en'?'':'/'+lang;
  const ctx=await browser.newContext({viewport:{width:320,height:900},reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{localStorage.setItem('fep-analytics-v1','no');sessionStorage.setItem('fep-lang-manual','1')});
  let captured=[];
  await ctx.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url());
   if(url.origin===origin&&req.method()==='GET') return r.continue();
   if(url.hostname==='script.google.com'&&req.method()==='POST'){
    captured.push(JSON.parse(new URLSearchParams(req.postData()).get('payload')));
    return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Test interception only</title><p>No request was sent.</p>'});
   }
   return r.abort();
  });
  const p=await ctx.newPage();
  await p.goto(origin+prefix+'/catalog/');
  assert.equal(await p.locator('.fep-card').count(),catalog.products.length);
  for(const item of newItems){
   await p.evaluate(()=>sessionStorage.removeItem('fep-basket-v1'));
   assert.deepEqual(item.purchase_formats,[{id:'pdf',price:2999,delivery:'email'}]);
   const rel=prefix+'/products/'+item.slug+'.html';
   const pre=p.locator('.fep-preorder-compact[href*="'+item.slug+'"]');
   assert.equal(await pre.count(),1);
   const detail=p.locator('.fep-card-action[href="'+rel+'"]');
   await detail.click();
   assert.equal(new URL(p.url()).pathname,rel);
   assert.equal(await p.locator('h1').innerText(),item.titles[lang]);
   assert.equal(await p.locator('link[rel=alternate][hreflang]').count(),5);
   assert.equal(await p.locator('main a[href$=".pdf"]').count(),0);
   assert.equal(await p.locator('.brand-mark img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
   assert.match(await p.locator('.fep-footer-identity').textContent(),/Diófa Műhely Kóka/);
   for(const width of [320,390,768,1440,3840]){
    await p.setViewportSize({width,height:900});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,lang+' '+item.slug+' '+width);
    cases++;
   }
   await p.setViewportSize({width:320,height:900});
   await p.locator('#preorder .fep-order-form .button-secondary').click();
   await p.locator('.fep-cart-item').waitFor();
   assert.equal(await p.locator('.fep-cart-item').count(),1);
   assert.equal(await p.locator('.fep-cart-item select').first().inputValue(),item.slug);
   assert.equal(await p.locator('.fep-cart-item select').first().locator('option:checked').innerText(),item.titles[lang]);
   assert.equal(await p.locator('.fep-cart-item select').nth(1).inputValue(),'pdf');
   assert.equal(await p.locator('[data-physical]').isHidden(),true);
   const amounts=await p.locator('.fep-cart-amount').allTextContents();
   const value=x=>x.replace(/[^0-9]/g,'');
   assert.deepEqual(amounts.map(value),['2999','0','2999']);
   await p.locator('input[name=name]').fill('Local test');
   await p.locator('input[name=email]').fill('nobody@example.invalid');
   await p.locator('input[name=privacy]').check();
   await p.locator('button[type=submit]').click();
   await p.waitForURL(/script\.google\.com/);
   assert.deepEqual(captured.at(-1).items,[{product:item.slug,format:'pdf',quantity:1}]);
   assert.equal(captured.at(-1).shipping,'');
   assert.equal(captured.at(-1).locale,lang);
   assert.equal('phone' in captured.at(-1),false);
   await p.goto(origin+prefix+'/catalog/');
  }
  assert.equal(captured.length,newItems.length);
  await ctx.close();
 }
 console.log(engine+': '+cases+' responsive checks, 44 mocked digital order handoffs, no PDF or production requests');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>own.close());
