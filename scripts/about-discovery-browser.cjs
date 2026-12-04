const assert = require('node:assert/strict');
const {chromium,firefox,webkit} = require('playwright');
const source = process.env.FEP_ABOUT_ORIGIN || 'http://127.0.0.1:4222';
(async()=>{
 const engine = {chromium,firefox,webkit}[process.env.FEP_ABOUT_ENGINE||'chromium'];
 const browser = await engine.launch(process.env.FEP_CHROMIUM_PATH ? {executablePath:process.env.FEP_CHROMIUM_PATH,args:['--no-sandbox']} : {});
 try{
  const page=await browser.newPage();
  await page.route('**/*',r=>new URL(r.request().url()).origin===source?r.continue():r.abort());
  for(const lang of ['en','hu','de','fr']){
   const p=lang==='en'?'/':'/'+lang+'/';
   for(const width of [320,390,1440]){
    await page.setViewportSize({width,height:900});
    const response=await page.goto(source+p+'about/');
    assert.equal(response.status(),200);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('main h1').count(),1);
    const summary=page.locator('section[aria-labelledby="about-in-brief"]');
    assert(await summary.isVisible());
    assert.equal(await summary.locator('h3').count(),4);
    assert.equal(await summary.getByRole('link').nth(0).getAttribute('href'),p+'catalog/');
    assert.equal(await summary.getByRole('link').nth(1).getAttribute('href'),p+'order/');
    assert(await page.locator('.fep-alexandra-portrait img').first().evaluate(img=>img.complete&&img.naturalWidth>0));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang+' '+width);
   }
  }
  console.log('12 responsive checks, four localized profiles, portrait and linked destinations present.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
