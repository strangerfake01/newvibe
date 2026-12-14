/* Run against a static replica or the exact live site. Never submits a real order. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,firefox,webkit}=require('playwright');
let origin=process.env.QA_ORIGIN;
let before=process.env.QA_BASELINE;
const servers=[];
async function serve(root){
 const http=require('node:http'), mimes={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
 const s=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/')&&f!==root){res.writeHead(403).end();return}if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)}catch(_){res.writeHead(404).end()}});
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));servers.push(s);return 'http://127.0.0.1:'+s.address().port;
}
const target=process.env.QA_OUTPUT||'/tmp/fep-design-qa';
const widths=[320,360,390,430,768,1024,1280,1440,1920,2560,3840];
const locales={en:'/',hu:'/hu/',de:'/de/',fr:'/fr/'};
const catalog=require('../catalog.json');
const product=catalog.products.map(p=>p.slug);
const defs={chromium:[chromium,process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}:{ }],firefox:[firefox,{}],webkit:[webkit,{}],edge:[chromium,{channel:'msedge'}]};
const engine=process.env.QA_ENGINE||'chromium';
const [type,opts]=defs[engine];const errors=[];const a11y=[];let count=0;
function check(expect,msg){if(!expect)errors.push(msg)}
async function screenshots(page,base,tag,paths){
 for(const [name,url] of paths){
  for(const w of [390,1440]){
   await page.setViewportSize({width:w,height:960});
   await page.goto(base+url,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>document.fonts.ready.then(()=>true));
   if(name==='checkout')await page.locator('#order-cart form').waitFor();
   await page.screenshot({path:path.join(target,tag+'-'+name+'-'+w+'.png'),animations:'disabled'});
  }
 }
}
(async()=>{
 fs.mkdirSync(target,{recursive:true});
 if(!origin)origin=await serve(path.resolve(__dirname,'..'));
 if(process.env.QA_BASELINE_DIR)before=await serve(path.resolve(process.env.QA_BASELINE_DIR));
 const b=await type.launch(opts);
 try{
 const c=await b.newContext({reducedMotion:'reduce',locale:'en-GB'});
 let tracking=0;
 await c.route(/googletagmanager|google-analytics/,r=>{tracking++;return r.fulfill({status:200,body:'/* test stub */'})});
 // Published routes remain crawlable. CI maps their absolute links back to the local preview.
 if(origin.startsWith('http:'))await c.route('https://www.foreverypath.com/**',r=>r.fulfill({status:302,headers:{location:origin+new URL(r.request().url()).pathname}}));
 await c.addInitScript(()=>sessionStorage.setItem('fep-lang-manual','1'));
 const p=await c.newPage();
 const shots=[['home','/'],['catalogue','/hu/catalog/'],['portrait','/de/about/'],['product','/fr/products/helyed-van-koztunk.html'],['checkout','/hu/order/?product=helyed-van-koztunk']];
 if(before&&engine==='chromium')await screenshots(p,before,'before',shots);
 if(engine==='chromium'&&!process.env.QA_SKIP_SHOTS)await screenshots(p,origin,'after',shots);
 for(const [lang,prefix] of Object.entries(locales)){
  const routes=['','catalog/','about/','order/',...product.map(x=>'products/'+x+'.html')];
  for(const route of routes){
   await p.setViewportSize({width:390,height:900});
   await p.goto(origin+prefix+route+(route==='order/'?'?product=helyed-van-koztunk':''),{waitUntil:'domcontentloaded'});
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   if(route==='catalog/'&&await p.locator('.fep-catalog-actions').count()){
    const cover=p.locator('.fep-visual').first();
    if(await p.locator('.fep-visual--tall').count()){
     const flush=await cover.evaluate(el=>{
      const img=el.querySelector('img'), x=el.getBoundingClientRect(), y=img.getBoundingClientRect();
      return getComputedStyle(el).paddingTop==='0px'&&getComputedStyle(img).objectFit==='cover'&&Math.abs(x.width-y.width)<1&&Math.abs(x.height-y.height)<1;
     });
     check(flush,lang+' photo fills the allotted frame');
    }
    check(await p.locator('.fep-concept-card-note').count()===0,lang+' cover notices stay off cards');
    for(const width of [320,1440]){
     await p.setViewportSize({width,height:900});
     const rows=await p.locator('.fep-catalog-actions').evaluateAll(nodes=>nodes.map(el=>{
      const [a,b]=[...el.children].map(c=>c.getBoundingClientRect());
      const side=el.clientWidth>=260;
      return Math.abs(a.width-b.width)<1&&
       (side?Math.abs(a.top-b.top)<1&&Math.abs(b.left-a.right-25)<1:Math.abs(a.left-b.left)<1&&b.top>a.bottom)&&
       getComputedStyle(el.firstElementChild).borderRadius==='10px';
     }));
     check(rows.length===product.length&&rows.every(Boolean),lang+' equal catalogue actions and responsive divider @ '+width);
     if(await p.locator('.fep-card-quick').count()){
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const data=await p.locator('.fep-catalog-grid').evaluateAll(grids=>{
       const widths=[], groups=new Map(), gaps=[];let info=0, covers=0, invalid=0;
       grids.forEach((g,i)=>[...g.querySelectorAll(':scope > .fep-card')].forEach(card=>{
        const r=card.getBoundingClientRect(), k=i+'/'+Math.round(r.top);
        widths.push(r.width);(groups.get(k)??groups.set(k,[]).get(k)).push(r.height);
        const block=card.querySelector('.fep-card-quick');
        if(!block)return;
        info++;
        const actions=card.querySelector('.fep-catalog-actions');
        gaps.push(actions.getBoundingClientRect().top-block.getBoundingClientRect().bottom);
        if(block.querySelectorAll('li').length!==3||!block.querySelector('p')?.textContent.trim())invalid++;
        const image=card.querySelector('img[src$="-cover.webp"]');
        if(image&&getComputedStyle(image).objectFit==='contain')covers++;
       }));
       return {equalWidth:widths.length>0&&widths.every(w=>Math.abs(w-widths[0])<1),rowsFit:[...groups.values()].every(h=>h.every(v=>Math.abs(v-h[0])<1)),info,covers,invalid,maxGap:Math.max(...gaps)};
      });
      check(data.equalWidth&&data.rowsFit,lang+' aligned card widths and natural rows @ '+width);
      const coverCount=11+await p.locator('.fep-card img[src="/assets/ami-jo-volt-cover.webp"]').count();
      check(data.info===coverCount&&data.covers===coverCount&&!data.invalid,lang+' original covers and rich facts @ '+width);
      check(data.maxGap<=(width<600?36:92),lang+' bounded compact information-to-action gap @ '+width+' '+JSON.stringify(data));
     } else if (await p.locator('script[src*="catalogue-card-layout"]').count()) {
      await p.waitForFunction(()=>document.querySelector('.fep-catalog')?.style.getPropertyValue('--fep-card-shared-height'),{},{timeout:5000});
      const imgs=await p.locator('.fep-card img[src$="-cover.webp"]').evaluateAll(xs=>xs.length===11&&xs.every(x=>getComputedStyle(x).objectFit==='contain'));
      check(imgs,lang+' original covers are not clipped @ '+width);
     }
    }
   }
   if(route==='products/ami-jo-volt.html'){
    const enquiry=p.locator('#preorder .fep-preorder-action');
    await enquiry.waitFor();
    check(await enquiry.getAttribute('href')===prefix+'order/?product=ami-jo-volt&format=pdf',lang+' journal links to localized PDF enquiry');
   }else if(route.startsWith('products/'))await p.locator('#preorder form').waitFor();
   if(route==='order/')await p.locator('#order-cart form').waitFor();
   for(const width of widths){
    await p.setViewportSize({width,height:900});
    const v=await p.evaluate(()=>{
     const overflow=document.documentElement.scrollWidth-innerWidth;
     const suspects=overflow>1?[...document.querySelectorAll('main *,footer *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+.75).slice(0,12).map(e=>[e.className||e.tagName,e.getBoundingClientRect().right.toFixed(1)]):[];
     const header=document.querySelector('.site-header');
     const nodes=[...document.querySelectorAll('.site-header :is(.brand,.lang,.menu-toggle,.fep-cart-link),main :is(h1,h2,.button,input,select,iframe),footer a')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0);
     return {lang:document.documentElement.lang,n:document.querySelectorAll('h1').length,header:header?.getBoundingClientRect().height,overflow,suspects,cart:!!header?.querySelector('.fep-cart-link'),menu:!!header?.querySelector('.menu-toggle svg'),outside:nodes.filter(e=>{let r=e.getBoundingClientRect();return r.left<-.75||r.right>innerWidth+.75||e.matches('h1,h2,.button')&&e.scrollWidth>e.clientWidth+3&&!e.matches('a,button')}).map(e=>e.className||e.tagName)};
    });count++;
    const key=engine+' '+prefix+route+' '+width;
    check(v.lang===lang&&v.n===1,key+' language/H1');
    check(v.cart&&v.menu&&v.header<134,key+' header');
    if([320,1440,3840].includes(width)){
     const sizes=await p.locator('main :is(h1,h2)').evaluateAll(els=>els.map(e=>[e.tagName,parseFloat(getComputedStyle(e).fontSize)]));
     check(sizes.every(([t,size])=>size<=(t==='H1'?42:29)+.01),key+' bounded editorial titles '+JSON.stringify(sizes));
    }
    if(width<=480){
     const compact=await p.locator('.site-header').evaluate(el=>{
      const wordmark=el.querySelector('.brand>span:not(.brand-mark)');
      const b=el.querySelector('.brand').getBoundingClientRect(), a=el.querySelector('.header-actions').getBoundingClientRect(), h=el.getBoundingClientRect();
      return h.height<=56&&Math.abs((b.top+b.bottom)-(a.top+a.bottom))<2&&b.right<=a.left&&wordmark.getBoundingClientRect().right<=a.left&&el.querySelector('.brand small').getBoundingClientRect().right<=a.left&&a.right<=innerWidth;
     });
     check(compact,key+' compact one-row wordmark and controls');
    }
    check(v.overflow<2&&v.outside.length===0,key+' overflow '+JSON.stringify(v));
    if(process.env.QA_CHECK_BRAND_WRAP==='1') {
     const f=await p.locator('.fep-footer-identity > strong').evaluate(el=>{
      const r=document.createRange();r.selectNodeContents(el);
      const fragments=[...r.getClientRects()];
      return el.textContent==='For Every Path · Diófa Műhely\u00a0Kóka' && fragments.length===1 && fragments[0].right<=innerWidth+.5;
     });
     check(f,key+' complete footer brand fits on one line');
    }
   }
   if(engine==='chromium'&&process.env.QA_AXE_PATH){
    await p.setViewportSize({width:390,height:900});
    await p.addScriptTag({path:process.env.QA_AXE_PATH});
    const out=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
    a11y.push(...out.violations.map(v=>({route:prefix+route,id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})));
   }
  }
  await p.setViewportSize({width:390,height:900});
  await p.goto(origin+prefix,{waitUntil:'domcontentloaded'});
  const consent=p.locator('.fep-consent-panel');
  if(await consent.isVisible())await consent.locator('button').nth(1).click();
  const floating=p.locator('.fep-consent-settings'),settings=p.locator('footer .fep-footer-settings'), contact=p.locator('.fep-contact summary'), contactPanel=p.locator('.fep-contact-panel');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});
   const y=await contact.boundingBox();
   check(!(await floating.isVisible())&&y&&y.height>=40&&y.x+y.width<=width,lang+' only contact floats after choosing @ '+width);
   await contact.focus();await p.keyboard.press('Enter');
   check(await contactPanel.isVisible(),lang+' opens contact by keyboard');
   check(await contactPanel.locator('h2').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)===15),lang+' discreet contact name');
   await p.keyboard.press('Tab');
   check(await contactPanel.locator('button').evaluate(e=>e===document.activeElement),lang+' reaches close control with Tab');
   await p.keyboard.press('Tab');
   check(await contactPanel.locator('a').first().evaluate(e=>e===document.activeElement),lang+' reaches WhatsApp with Tab');
   const r=await contactPanel.boundingBox();
   check(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height,lang+' contact within viewport '+width);
   check(await contactPanel.locator('a').nth(0).getAttribute('href')==='https://wa.me/36301601960'&&
         await contactPanel.locator('a').nth(1).getAttribute('href')==='mailto:diofamuhelykozosseg@gmail.com',lang+' verified contact links');
   await p.keyboard.press('Escape');
   check(!(await contactPanel.isVisible())&&await contact.evaluate(el=>el===document.activeElement),lang+' Escape restores contact focus');
   await contact.click();await contactPanel.locator('button').click();
   check(!(await contactPanel.isVisible()),lang+' close contact button');
   // Put the footer in view before emulating a human tap. Otherwise browser
   // scroll restoration and the site's smooth scrolling can race hit testing.
   await settings.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await settings.click();
   await consent.waitFor({state:'visible'});
   check(!(await contactPanel.isVisible())&&await consent.isVisible(),lang+' privacy settings can be reopened independently');
   const reject=consent.locator('button').nth(1);
   await reject.focus();
   await p.keyboard.press('Enter');
   check(!(await floating.isVisible()),lang+' rejection does not restore floating settings');
  }
  await p.setViewportSize({width:390,height:900});
  const menu=p.locator('.menu-toggle');
  await menu.focus();await p.keyboard.press('Enter');
  check(await p.locator('#siteMenu').isVisible(),lang+' keyboard menu');
  const closedTop=await p.locator('#siteMenu .eyebrow').evaluate(el=>el.getBoundingClientRect().top);
  await p.locator('#siteMenu .fep-category-disclosure summary').click();
  const expandedTop=await p.locator('#siteMenu .eyebrow').evaluate(el=>el.getBoundingClientRect().top);
  check(closedTop>=60&&closedTop<=100&&Math.abs(expandedTop-closedTop)<1,lang+' mobile menu starts near the top and stays put');

  await p.keyboard.press('Escape');
  check(!(await p.locator('#siteMenu').isVisible()),lang+' menu Escape');
  const focus=await p.evaluate(()=>document.activeElement?.id);
  check(focus==='menuToggle',lang+' return menu focus');
  const checkin=p.locator('#startQuiz');await checkin.click();
  check(await p.locator('#quizCard').isVisible(),lang+' quiz start');
  for(let n=0;n<6;n++)await p.locator('.quiz-option').nth(1).click();
  const result=p.locator('#quizResult');
  check(await result.isVisible()&&!(await p.locator('#quizCard').isVisible()),lang+' result replaces questions');
  check(await p.evaluate(()=>document.activeElement?.id)==='resultTitle',lang+' result receives focus');
  if(await p.locator('.fep-result-kicker').count()){
   check(await result.locator('a').count()===0,lang+' no sales links in the reflection');
   const r=await result.boundingBox();
   check(r&&Math.abs(r.x+r.width/2-195)<2,lang+' result aligned to the center of the grid');
  }
  const detail=result.locator('#resultDepth');
  if(await detail.count()){
   check(await detail.locator('li').count()===6,lang+' all six answers have a reflection');
   check(!(await detail.locator('li').first().isVisible()),lang+' deeper reflection optional');
   await detail.locator('summary').click();
   check(await detail.locator('li').last().isVisible(),lang+' expanded reflection');
   check(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth),lang+' expanded reflection fits mobile');
  }
  await p.locator('#quizAgain').click();
  check(await p.locator('#quizCount').textContent()==='1 / 6'&&!(await result.isVisible()),lang+' restart resets the questions');
  const note=p.locator('.fep-restored-notecard').first();
  await note.click();check(await note.getAttribute('aria-pressed')==='true',lang+' flip card');
  await p.evaluate(()=>sessionStorage.removeItem('fep-basket-v1'));
  await p.goto(origin+prefix+'products/helyed-van-koztunk.html',{waitUntil:'domcontentloaded'});
  const form=p.locator('#preorder form');await form.waitFor();await form.locator('button[type=submit]').click();
  check((await p.locator('.fep-cart-link').innerText()).trim()==='1',lang+' add item');
  const to=lang==='fr'?'hu':'fr';
  const switcher=p.locator('.language-switcher a[hreflang="'+to+'"]');
  check((await switcher.getAttribute('href')).includes('/products/helyed-van-koztunk.html'),lang+' localized product link');
  await p.goto(origin+locales[to]+'products/helyed-van-koztunk.html');
  check((await p.locator('.fep-cart-link').innerText()).trim()==='1',lang+' cart survives locale');
  await p.locator('.fep-cart-link').click();
  await p.locator('.fep-cart-item').waitFor();
  check(await p.locator('.fep-cart-item select').first().inputValue()==='helyed-van-koztunk',lang+' selected item checkout');
  check(await p.locator('.fep-consent-panel').count()===0,lang+' checkout stays analytics-free');
  await p.locator('.fep-footer-settings-link').click();
  await consent.waitFor();
  check(await consent.isVisible(),lang+' checkout footer opens localized privacy choice');
  await p.keyboard.press('Escape');
  check(!(await consent.isVisible()),lang+' privacy close via Escape');
 }
 check(tracking===0,'no analytics requests without consent');
 // Fresh session verifies first choice, acceptance, reload, and revocation without contacting GTM.
 await p.evaluate(()=>localStorage.removeItem('fep-analytics-v1'));
 await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
 const consentPanel=p.locator('.fep-consent-panel'), floatingControl=p.locator('.fep-consent-settings'), footerControl=p.locator('footer .fep-footer-settings');
 check(await floatingControl.isVisible()&&await consentPanel.isVisible(),'initial consent is available');
 await consentPanel.locator('button').first().click();
 await p.waitForFunction(()=>localStorage.getItem('fep-analytics-v1')==='yes');
 check(!(await floatingControl.isVisible()),'acceptance also hides floating settings');
 await p.reload({waitUntil:'domcontentloaded'});
 check(!(await floatingControl.isVisible())&&!(await consentPanel.isVisible()),'saved choice retains footer-only access after reload');
 // Pointer opening is exercised at four sizes above. Use keyboard after
 // reload so scroll restoration cannot replay a pointer against a moving footer.
 await footerControl.focus();
 await p.keyboard.press('Enter');
 await consentPanel.waitFor({state:'visible'});
 const reject=consentPanel.locator('button').nth(1);
 await reject.focus();
 await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.keyboard.press('Enter')]);
 check(await p.evaluate(()=>localStorage.getItem('fep-analytics-v1')==='no'),'footer can withdraw analytics consent');
 check(!(await floatingControl.isVisible())&&!(await consentPanel.isVisible()),'no floating settings after withdrawal');

 fs.writeFileSync(path.join(target,engine+'.json'),JSON.stringify({engine,count,errors,a11y},null,2));
 console.log(JSON.stringify({engine,count,errors:errors.slice(0,40),errorCount:errors.length,a11y:a11y.slice(0,40),a11yCount:a11y.length},null,2));
 assert.equal(errors.length,0);
 assert.equal(a11y.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>servers.forEach(s=>s.close()));
