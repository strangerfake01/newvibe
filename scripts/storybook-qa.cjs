/* Validate the bookish art only in reserved CTA space, and the menu at both sizes. */
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs/promises');
const pw=require('playwright'),root=path.join(__dirname,'..'),engine=process.env.QA_ENGINE||'chromium';
const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');let p=path.resolve(root,'.'+u.pathname);
 if(!p.startsWith(path.resolve(root)+'/')&&p!==path.resolve(root))throw Error();
 if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 const bytes=await fs.readFile(p);res.setHeader('content-type',type[path.extname(p)]||'application/octet-stream');res.end(bytes);
 }catch(_){res.writeHead(404).end()}});
const testRoutes=['','catalog/','about/','products/egy-kis-ter.html','order/?product=egy-kis-ter'];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const e=process.env.CHROMIUM_EXECUTABLE_PATH,browser=engine==='edge'?pw.chromium:pw[engine];
 const b=await browser.launch(engine==='edge'?{channel:'msedge'}:engine==='chromium'&&e?{executablePath:e}:{});
 const origin=process.env.QA_ORIGIN||'http://127.0.0.1:'+server.address().port;
 try{
  for(const lang of ['en','hu','de','fr']){
   const prefix=lang==='en'?'/':'/'+lang+'/';
   const p=await b.newPage({viewport:{width:390,height:900},reducedMotion:'reduce'});
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   for(const route of testRoutes){
    await p.goto(origin+prefix+route);
    if(route.startsWith('products'))await p.locator('#preorder form').waitFor();
    if(route.startsWith('order')){
      await p.locator('#order-cart form').waitFor();
      if(lang==='hu'){
        assert.ok((await p.locator('.fep-cart-item select').nth(1).locator('option').allTextContents()).some(v=>v==='Nyomtatott kiadvány'),'quote-only format fits the native selector');
        assert.match(await p.locator('.fep-cart-summary').innerText(),/Árról érdeklődjön|Egyedi egyeztetés/,'quote terms remain in the summary');
      }
    }
    for(const width of [320,390,768,1440,3840]){
     await p.setViewportSize({width,height:900});
     const m=await p.evaluate((route)=>{
      const selector=route.startsWith('products')?'#preorder .fep-order-form':route===''?'.fep-home-actions':'.fep-art-action';
      const target=document.querySelector(selector);
      const art=target&&getComputedStyle(target,'::after');
      const decor=[...document.querySelectorAll('main img[aria-hidden="true"]')].filter(el=>el.getClientRects().length&&el.getAttribute('src')?.includes('svg-motion'));
      return {bg:getComputedStyle(document.body).backgroundColor,header:getComputedStyle(document.querySelector('.site-header')).backgroundColor,
       watercolor:!!art?.backgroundImage.includes('walnut-path-watercolor'),reserve:parseFloat(art?.height),
       noTextArt:![...document.querySelectorAll('main :is(h1,h2,p,label,button,a)')].some(el=>getComputedStyle(el).backgroundImage.includes('walnut-path-watercolor')),
       overflow:document.documentElement.scrollWidth-innerWidth,decor:decor.length,
       border:route.startsWith('catalog')?getComputedStyle(document.querySelector('.fep-card')).borderTopWidth:route.startsWith('products')?getComputedStyle(document.querySelector('#preorder')).borderTopWidth:null};
     },route);
     assert.notEqual(m.header,m.bg,lang+' '+route+' distinct header');
     assert.ok(m.watercolor&&m.reserve>=45&&m.noTextArt&&m.overflow<2,lang+' '+route+' '+width+' isolated artwork '+JSON.stringify(m));
     if(!route||route.startsWith('catalog')||route.startsWith('about')||route.startsWith('products'))assert.ok(m.decor>0,lang+' '+route+' original vector mounted');
     if(m.border!==null)assert.equal(m.border,'1px',lang+' '+route+' frame');
    }
   }
   for(const width of [320,390,1440]){
    await p.setViewportSize({width,height:900});
    await p.goto(origin+prefix);
    await p.locator('#menuToggle').evaluate(btn=>btn.click());
    const nav=await p.locator('#siteMenu').evaluate(el=>{
     const items=[...el.querySelectorAll('.fep-menu-link,.fep-category-disclosure summary')];
     const a=items[0].getBoundingClientRect(),z=items.at(-1).getBoundingClientRect();
     return {center:(a.top+z.bottom)/2,viewport:innerHeight,height:el.scrollHeight,reduced:getComputedStyle(document.querySelector('.fep-note-doodle')).animationName};
    });
    assert.ok(Math.abs(nav.center-nav.viewport/2)<100,lang+' '+width+' menu-centered '+JSON.stringify(nav));
    assert.equal(nav.reduced,'none',lang+' reduced motion');
    await p.locator('.fep-category-disclosure summary').evaluate(btn=>btn.click());
    assert.ok(await p.locator('.fep-category-disclosure').getAttribute('open')!==null,lang+' expandable menu');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#menuToggle').getAttribute('aria-expanded'),'false',lang+' Escape');
   }
   await p.close();
   const animated=await b.newPage({viewport:{width:390,height:900},reducedMotion:'no-preference'});
   await animated.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   await animated.goto(origin+prefix);
   await animated.waitForFunction(()=>matchMedia('(prefers-reduced-motion:no-preference)').matches);
   const note=animated.locator('.fep-restored-notecard').first();
   assert.equal(await note.evaluate(el=>getComputedStyle(el).animationName),'fep-note-floating',lang+' original cards float');
   assert.notEqual(await animated.locator('.fep-note-doodle').first().evaluate(el=>getComputedStyle(el).animationName),'none',lang+' old motion available');
   await animated.locator('#menuToggle').evaluate(btn=>btn.click());
   assert.equal(await animated.locator('#siteMenu').evaluate(el=>getComputedStyle(el).animationName),'menuIn',lang+' original menu entry');
   const pause=animated.locator('.fep-motion-toggle');
   await pause.evaluate(btn=>btn.click());
   assert.equal(await pause.getAttribute('aria-pressed'),'true',lang+' motion preference');
   assert.equal(await note.evaluate(el=>getComputedStyle(el).animationName),'none',lang+' all cards paused');
   assert.match(await animated.locator('.fep-motion-quiz').getAttribute('src'),/svg-still/,lang+' external SVG paused');
   await animated.keyboard.press('Escape');
   await animated.goto(origin+prefix+'products/egy-kis-ter.html');
   assert.match(await animated.locator('.fep-product-title-motif').getAttribute('src'),/svg-still/,lang+' pause persists on navigation');
   await animated.setViewportSize({width:320,height:900});
   assert.ok(await animated.evaluate(()=>document.documentElement.scrollWidth-innerWidth<2),lang+' 320px in paused state');
   await animated.locator('#menuToggle').evaluate(btn=>btn.click());
   await animated.locator('.fep-motion-toggle').evaluate(btn=>btn.click());
   assert.match(await animated.locator('.fep-product-title-motif').getAttribute('src'),/svg-motion/,lang+' animation resumes');
   assert.equal(await animated.locator('.fep-story-illustration').evaluate(el=>getComputedStyle(el).animationName),'fep-story-float',lang+' illustration animates');
   await animated.close();
  }
  console.log(engine+': 100 art/header/frame checks and 12 menu/motion checks passed.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
