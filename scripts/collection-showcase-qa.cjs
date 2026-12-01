/* Validate the uncropped full-bleed composition, localised covers and restored interactive cards. */
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs/promises');
const pw=require('playwright'),root=path.join(__dirname,'..');
const engine=process.env.QA_ENGINE||'chromium',browser=engine==='edge'?pw.chromium:pw[engine];
const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');let p=path.resolve(root,'.'+u.pathname);
 if(!p.startsWith(path.resolve(root)+'/')&&p!==path.resolve(root))throw Error();
 if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 const bytes=await fs.readFile(p);res.setHeader('content-type',type[path.extname(p)]||'application/octet-stream');res.end(bytes);
 }catch(_){res.writeHead(404).end()}});
const widths=[320,390,680,681,768,1440,1920,3840];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const e=process.env.CHROMIUM_EXECUTABLE_PATH;
 const b=await browser.launch(engine==='edge'?{channel:'msedge'}:engine==='chromium'&&e?{executablePath:e}:{});
 try{
 for(const lang of ['en','hu','de','fr']){
  for(const width of widths){
   const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   const urls=[];
   p.on('request',req=>{if(/fep-studio-(?:mobile|desktop)-\d+\.(?:webp|avif)/.test(req.url()))urls.push(req.url())});
   await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await p.goto('http://127.0.0.1:'+server.address().port+(lang==='en'?'/':'/'+lang+'/'));
   await p.locator('.fep-showcase-art img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   const state=await p.locator('.fep-showcase-art').evaluate(el=>{
    const img=el.querySelector('.fep-studio-picture img'),rect=el.getBoundingClientRect(),wave=el.querySelector('clipPath'),h=el.closest('main').querySelector('h1');
    return {image:img.currentSrc,ratio:img.naturalWidth/img.naturalHeight,alt:img.alt,caption:el.parentNode.querySelector('figcaption').textContent,w:rect.width,x:rect.left,overflow:document.documentElement.scrollWidth-innerWidth,h:!!h?.offsetWidth,wave:!!wave&&wave.getAttribute("clipPathUnits")==="objectBoundingBox"&&getComputedStyle(el).clipPath.includes("#fep-studio-wave"),mainHeight:img.offsetHeight,mainWidth:img.offsetWidth,
      cards:[...document.querySelectorAll('.fep-restored-notecard')].map(c=>getComputedStyle(c).backgroundColor),
      quizCta:!!document.querySelector('.fep-home-actions a[href="#quiz"]'),quiz:!!document.querySelector('#startQuiz')};
   });
   const id=lang+' '+width;
   assert.ok(state.image.includes('fep-studio-'+(width<=680?'mobile':'desktop')+'-'),id+' correct composed orientation');
   assert.ok(Math.abs(state.mainWidth/state.mainHeight-(width<=680?1122/1402:1961/802))<0.018,id+' no cropping or deformation');
   assert.ok(state.alt.length>140,id+' all publications named in a localised description');
   assert.ok(/AI-assisted|mesterséges intelligenciával|Mit KI|l’IA/.test(state.caption),id+' AI-assisted product illustration disclosure');
   assert.deepEqual(state.cards,['rgb(247, 194, 179)','rgb(197, 213, 224)','rgb(246, 216, 121)'],id+' original card palettes');
   assert.ok(!state.quizCta&&state.quiz,id+' keep quiz, remove hero shortcut');
   assert.equal(await p.locator('#selected-books').count(),0,id+' no featured book block');
   assert.ok(await p.locator('.fep-showcase-intro .fep-home-actions #startQuiz').isVisible(),id+' check-in is the first action');
   assert.ok(await p.locator('.fep-home-collection-bridge a[href$="catalog/"]').isVisible(),id+' catalogue remains accessible after check-in');
   assert.equal(urls.length,1,id+' duplicate hero file request');
   assert.ok(Math.abs(state.w-width)<1&&state.wave&&Math.abs(state.x)<1,id+' full bleed');
   assert.ok(state.overflow<2&&state.alt&&state.caption&&state.h&&state.ratio>0,id+' geometry and description '+JSON.stringify(state));
   const first=p.locator('.fep-restored-notecard').first();
   await first.evaluate(c=>c.click());
   assert.equal(await first.getAttribute('aria-pressed'),'true',id+' original card flip');
   await p.close();
  }
 }
 console.log(engine+': 32 localized hero, responsive assets and flip-card checks passed.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
