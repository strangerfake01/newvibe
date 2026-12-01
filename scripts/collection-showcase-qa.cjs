/* Validate the uncropped full-bleed composition and its single responsive request. */
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs/promises');
const pw=require('playwright'),root=path.join(__dirname,'..');
const engine=process.env.QA_ENGINE||'chromium',browser=engine==='edge'?pw.chromium:pw[engine];
const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');let p=path.resolve(root,'.'+u.pathname);
 if(!p.startsWith(path.resolve(root)+'/')&&p!==path.resolve(root))throw Error();
 if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 const bytes=await fs.readFile(p);res.setHeader('content-type',type[path.extname(p)]||'application/octet-stream');res.end(bytes);
 }catch(_){res.writeHead(404).end()}});
const widths=[320,390,650,651,768,1440,1920,3840];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const e=process.env.CHROMIUM_EXECUTABLE_PATH;
 const b=await browser.launch(engine==='edge'?{channel:'msedge'}:engine==='chromium'&&e?{executablePath:e}:{});
 try{
 for(const lang of ['en','hu','de','fr']){
  for(const width of widths){
   const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   const urls=[];
   p.on('request',req=>{if(req.url().includes('fep-showcase-'))urls.push(req.url())});
   await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await p.goto('http://127.0.0.1:'+server.address().port+(lang==='en'?'/':'/'+lang+'/'));
   const state=await p.locator('.fep-showcase-art').evaluate(el=>{
    const img=el.querySelector('img'),rect=el.getBoundingClientRect(),wave=el.querySelector('svg').getBoundingClientRect(),h=el.closest('main').querySelector('h1');
    return {image:img.currentSrc,ratio:img.naturalWidth/img.naturalHeight,alt:img.alt,caption:el.parentNode.querySelector('figcaption').textContent,w:rect.width,x:rect.left,overflow:document.documentElement.scrollWidth-innerWidth,h:!!h?.offsetWidth,wave:wave.width};
   });
   const id=lang+' '+width;
   assert.ok(state.image.endsWith('fep-showcase-'+(width<=650?'mobile':'wide')+'.webp'),id+' art direction');
   assert.equal(urls.length,1,id+' duplicate hero file request');
   assert.ok(Math.abs(state.w-width)<1&&Math.abs(state.wave-width)<1&&Math.abs(state.x)<1,id+' full bleed');
   assert.ok(state.overflow<2&&state.alt&&state.caption&&state.h&&state.ratio>0,id+' geometry and description');
   await p.close();
  }
 }
 console.log(engine+': 32 full-bleed and responsive-asset checks passed.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
