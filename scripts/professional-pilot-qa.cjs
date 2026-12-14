const assert=require('node:assert/strict');
const pw=require('playwright');
const origin=process.env.QA_ORIGIN||'http://127.0.0.1:8138';
(async()=>{
 const b=await pw[process.env.QA_ENGINE||'chromium'].launch();
 try {
  for(const [lang,prefix] of [['en',''],['hu','/hu'],['de','/de'],['fr','/fr']]){
   const page=await b.newPage();
   let writes=0, trails=0;
   await page.route('**/*',r=>{
    const q=r.request(),url=q.url();
    if(url.includes('pilot-test.invalid')||url.includes('PILOT-SAMPLE'))trails++;
    if(q.method()!=='GET'&&q.method()!=='HEAD'){writes++;return r.abort();}
    return url.startsWith(origin+'/')?r.continue():r.abort();
   });
   await page.goto(origin+prefix+'/catalog/');
   await page.locator('#menuToggle').click();
   await page.locator('#siteMenu a[href="'+prefix+'/professionals/"]').click();
   assert.equal(new URL(page.url()).pathname,prefix+'/professionals/');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.locator('.pilot-card').count(),4);
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang+' overflow at '+width);
    assert(await page.locator('.fep-skip').evaluate(el=>el.getBoundingClientRect().bottom<=0),lang+' link above header');
    const footer=await page.locator('.fep-footer').evaluate(el=>{
     const mark=el.querySelector('.fep-footer-identity img').getBoundingClientRect();
     const arrow=el.querySelector('.fep-up-icon');
     const nav=[...el.querySelectorAll('.fep-footer-nav a')].map(a=>a.getBoundingClientRect());
     const fits=r=>r.left>=0 && r.right<=innerWidth+1;
     const overlap=(a,b)=>a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
     return getComputedStyle(el).display==='grid' && mark.width===30 && fits(mark) &&
      arrow.getBoundingClientRect().width===16 && getComputedStyle(arrow).fill==='none' &&
      nav.length===4 && nav.every((r,i)=>r.height>=44 && fits(r)&&nav.slice(i+1).every(other=>!overlap(r,other)));
    });
    assert(footer,lang+' footer layout at '+width);
    assert.equal(await page.locator('.pilot-card img.pilot-mockup').count(),lang==='fr'?0:4);
    assert(await page.locator('.pilot-card img').evaluateAll(imgs=>imgs.every(img=>{
     const {height,width}=img.getBoundingClientRect();
     if(img.classList.contains('pilot-mockup')){
      const w=Number(img.getAttribute('width')),h=Number(img.getAttribute('height'));
      return w===1120 && h===840 && width>=200 && Math.abs(height-width*h/w)<1;
     }
     return height>=230 && width>=200 && getComputedStyle(img).objectFit==='contain';
    })),lang+' cover presentation at '+width);
   }
   await page.locator('.fep-skip').focus();
   assert(await page.locator('.fep-skip').evaluate(el=>el.getBoundingClientRect().top>=0));
   await page.locator('a[data-pilot-select="ami-jo-volt"]').click();
   assert.equal(await page.locator('#pilot-product').inputValue(),'ami-jo-volt');
   await page.locator('[data-pilot-form] button').click();
   assert(!await page.locator('#pilot-draft').isVisible());
   await page.locator('[data-pilot-form] input').nth(0).fill('PILOT-SAMPLE');
   await page.locator('[data-pilot-form] input').nth(1).fill('sample@pilot-test.invalid');
   await page.locator('[data-pilot-form] input').nth(2).fill('Test role');
   await page.locator('[data-pilot-form] button').click();
   await page.locator('#pilot-draft').waitFor({state:'visible',timeout:5000}).catch(async cause=>{
    const verdict=await page.locator('[data-pilot-form]').evaluate(f=>Array.from(f.elements).map(el=>[el.tagName,el.validity?.valid,el.validationMessage]));
    throw new Error(lang+' draft not visible: '+JSON.stringify(verdict),{cause});
   });
   const target=new URL(await page.locator('#pilot-email-link').getAttribute('href'));
   assert.equal(target.protocol,'mailto:');assert.equal(target.pathname,'diofamuhelykozosseg@gmail.com');
   assert.match(target.searchParams.get('body'),/PILOT-SAMPLE[\s\S]*sample@pilot-test\.invalid[\s\S]*Ami jó volt/);
   assert.match(await page.locator('#pilot-message').inputValue(),/PILOT-SAMPLE/);
   assert.equal(writes,0);assert.equal(trails,0);assert(!page.url().includes('PILOT-SAMPLE'));
   await page.locator('[data-pilot-form] input').nth(0).fill('Changed');
   assert(!await page.locator('#pilot-draft').isVisible());
   await page.close();
  }
  console.log('Four locales: menus, responsive layout, validation, preselection, draft and no transmission.');
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exit(1);});
