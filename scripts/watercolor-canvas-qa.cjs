const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs/promises');
const pw=require('playwright'),root=path.join(__dirname,'..'),engine=process.env.QA_ENGINE||'chromium';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.avif':'image/avif','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');let p=path.resolve(root,'.'+u.pathname);
 if(!p.startsWith(path.resolve(root)+'/')&&p!==path.resolve(root))throw Error();
 if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 const bytes=await fs.readFile(p);res.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');res.end(bytes);
 }catch(_){res.writeHead(404).end()}});
const special={home:'',catalog:'catalog/',about:'about/',order:'order/?product=egy-kis-ter'};
const products={
 'helyed-van-koztunk':'belonging','egy-kis-ter':'room','lepesrol-lepesre-2027':'steps','tanari-hataridonaplo-2027-szines':'teacher-colour','tanari-hataridonaplo-2027-letisztult':'teacher-classic','veled-a-mindennapokban':'diary','mesek-a-vilag-korul':'world-tales','mesek-a-vilag-korul-szinezo':'colouring','na-most-mit-csinaljak':'childhood','karacsonyi-tortenetek':'christmas'
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const e=process.env.CHROMIUM_EXECUTABLE_PATH,browser=engine==='edge'?pw.chromium:pw[engine];
 const b=await browser.launch(engine==='edge'?{channel:'msedge'}:engine==='chromium'&&e?{executablePath:e}:{});
 const origin='http://127.0.0.1:'+server.address().port;
 try{
  for(const lang of ['en','hu','de','fr']){
   const prefix=lang==='en'?'/':'/'+lang+'/';
   const p=await b.newPage({viewport:{width:390,height:900},reducedMotion:'reduce'});
   const artRequests=new Set();
   p.on('response',r=>{if(/\/assets\/(watercolor\/|walnut-path-watercolor-)/.test(r.url())&&r.ok())artRequests.add(r.url())});
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   const routes=[...Object.entries(special).map(([v,k])=>[k,v]),...Object.entries(products).map(([k,v])=>['products/'+k+'.html',v])];
   if(lang==='en')routes.push(['helyed-van-koztunk.html','belonging']);
   for(const [route,theme] of routes){
    await p.goto(origin+prefix+route);
    if(theme==='order')await p.locator('#order-cart form').waitFor();
    if(route.startsWith('products'))await p.locator('#preorder form').waitFor();
    const file=theme==='home'?'walnut-path-watercolor-680.webp':theme+'.webp';
    for(const width of [320,390,1440]){
     await p.setViewportSize({width,height:900});
     const m=await p.evaluate(()=>{
      const body=document.body, canvas=getComputedStyle(body,'::before'),menu=document.querySelector('.site-menu');
      const menuStyle=menu&&getComputedStyle(menu), menuInner=menu?.querySelector('.site-menu-inner');
      const order=body.dataset.watercolor==="order"?[...document.querySelectorAll("#order-cart,#order-cart input:not([type=checkbox]),#order-cart textarea,#order-cart select")].map(el=>getComputedStyle(el).backgroundColor):[];
      const cta=document.querySelector('.fep-home-actions,.fep-art-action,.fep-preorder-final>.fep-order-form');
      return {order,topic:body.dataset.watercolor,image:canvas.backgroundImage,place:canvas.position,
       width:parseFloat(canvas.width),height:parseFloat(canvas.height),overflow:document.documentElement.scrollWidth-innerWidth,
       interaction:canvas.pointerEvents,menuAlpha:menuStyle?.backgroundColor,menuImage:menu&&getComputedStyle(menu,"::before").backgroundImage,innerColor:menuInner&&getComputedStyle(menuInner).backgroundColor,cta:cta&&getComputedStyle(cta,'::after').content};
     });
     const id=lang+' '+route+' '+width;
     assert.equal(m.topic,theme,id+' topic');
     assert.ok(m.image.includes(file)&&m.place==='fixed'&&m.interaction==='none'&&m.width>=width-1&&m.height>=899,id+' viewport canvas '+JSON.stringify(m));
     assert.ok(m.overflow<2,id+' overflow '+JSON.stringify(m));
     if(m.menuAlpha!==undefined){
      assert.match(m.menuAlpha,/^rgba\(245, 240, 231, 0\.93\)$/,id+' transparent paper menu');
      assert.ok(m.menuImage.includes(file),id+' menu uses the page painting');
      if(m.innerColor)assert.equal(m.innerColor,'rgba(0, 0, 0, 0)',id+' no opaque inner sheet');
     }
     if(theme==='order')assert.ok(m.order.length>1&&m.order.every(c=>c==='rgba(0, 0, 0, 0)'),id+' uninterrupted checkout watercolor '+JSON.stringify(m.order));
     if(m.cta)assert.equal(m.cta,'none',id+' avoid duplicate image');
    }
    await p.waitForFunction(f=>performance.getEntriesByType('resource').some(r=>r.name.endsWith(f)),file);
    assert.ok([...artRequests].some(u=>u.endsWith(file)),lang+' '+route+' requested artwork');
   }
   await p.setViewportSize({width:390,height:900});
   await p.goto(origin+prefix);
   await p.locator('#menuToggle').evaluate(btn=>btn.click());
   assert.equal(await p.locator('#menuToggle').getAttribute('aria-expanded'),'true',lang+' menu opens');
   assert.equal(await p.locator('.fep-motion-toggle').count(),0,lang+' no animation control');
   const close=p.locator('#menuClose');
   assert.deepEqual(await close.evaluate(el=>{const s=getComputedStyle(el);return [s.borderTopWidth,s.backgroundColor,s.outlineStyle,el.offsetWidth]}),['0px','rgba(0, 0, 0, 0)','none',44],lang+' no box around X and 44px target');
   assert.equal(await p.locator('.fep-note-doodle').first().evaluate(el=>getComputedStyle(el).animationName),'none',lang+' honours reduced motion');
   await p.keyboard.press('Escape');
   assert.equal(await p.locator('#menuToggle').getAttribute('aria-expanded'),'false',lang+' menu keyboard closes');
   await p.emulateMedia({reducedMotion:'no-preference'});
   const motion=await p.locator('.fep-note-doodle').first().evaluate(el=>{const s=getComputedStyle(el);return [s.animationName,parseFloat(s.animationDuration),s.animationIterationCount]});
   assert.ok(motion[0]!=='none'&&motion[1]>0&&motion[1]<=5&&motion[2]==='1',lang+' present, finite artwork movement');
   await p.close();
  }
  console.log(engine+': 171 responsive watercolor backgrounds across 57 pages, menu and control checks passed.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
