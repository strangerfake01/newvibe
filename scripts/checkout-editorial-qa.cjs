"use strict";

// No order is submitted, and external carrier or analytics requests are blocked.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const engines = require("playwright");
const root = path.resolve(__dirname, "..");
const languages = ["en", "hu", "de", "fr"];
const widths = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560, 3840];
const enginesToRun = (process.env.FEP_ENGINES || "chromium,firefox,webkit").split(",");
const type = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"};
const server = http.createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.resolve(root, "." + pathname);
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    const bytes = await fs.readFile(file);
    res.writeHead(200, {"Content-Type":type[path.extname(file)] || "application/octet-stream"}).end(bytes);
  } catch { res.writeHead(404).end(); }
});

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const local = "http://127.0.0.1:" + server.address().port;
  const base = new URL(process.env.FEP_BASE_URL || local).origin;
  const screenDir = process.env.FEP_SCREEN_DIR;
  let renders = 0, workflows = 0;
  try {
    for (const name of enginesToRun) {
      const shortcut = process.env.FEP_CHROMIUM_PATH || process.env.CHROMIUM_EXECUTABLE_PATH;
      const browser = await engines[name].launch({headless:true,...(name==="chromium"&&shortcut?{executablePath:shortcut}:{})});
      try {
        for (const lang of languages) {
          const prefix = lang === "en" ? "" : "/" + lang;
          const context = await browser.newContext({viewport:{width:390,height:900},reducedMotion:"reduce",hasTouch:true});
          await context.addInitScript(() => { if (window===window.top) localStorage.setItem("fep-analytics-v1","no"); });
          await context.route("**/*", route => {
            const req = route.request();
            if (new URL(req.url()).origin !== base || req.method() !== "GET") return route.abort();
            return route.continue();
          });
          const p = await context.newPage();
          const pageErrors = [];
          p.on("pageerror", e => pageErrors.push(e.message));
          await p.goto(base + prefix + "/order/?product=helyed-van-koztunk&format=print", {waitUntil:"domcontentloaded"});
          await p.locator(".fep-cart-item").waitFor();
          const row = p.locator(".fep-cart-item");
          assert.equal(await row.locator("select").first().inputValue(), "helyed-van-koztunk");
          assert.equal(await row.locator("select").nth(1).inputValue(), "print");
          assert.equal(await p.locator("[data-physical]").isVisible(), true);
          assert.equal(await p.locator("[aria-labelledby=order-billing-title]").count(), 1);
          const shipping = p.locator("select[name=shipping]");
          await shipping.selectOption("gls_pickup");
          assert.equal(await p.locator(".fep-pickup-selector iframe").count(),0,"GLS not loaded before interaction");
          await p.locator(".fep-pickup-selector button").click();
          assert.match(await p.locator(".fep-pickup-selector iframe").getAttribute("src"), /pickup-map\.html\?language=.*type=parcel-shop$/);
          assert.equal(await p.locator(".fep-pickup-selector iframe").getAttribute("sandbox"), "allow-scripts");
          await shipping.selectOption("mpl_pickup");
          assert.equal(await p.locator(".fep-pickup-selector iframe").count(),0);
          assert.equal(await p.locator('.fep-pickup-selector a[href*="posta.hu"]').isVisible(), true);
          await shipping.selectOption("mpl_home");
          assert.match(await p.locator(".fep-cart-summary").innerText(),/\d/u,"shipping choice preserves totals");
          for (const width of widths) {
            await p.setViewportSize({width,height:900});
            const metrics = await p.evaluate(() => {
              const q = s => document.querySelector(s), css = e => getComputedStyle(e);
              const add = q(".fep-cart-add").getBoundingClientRect();
              const item = q(".fep-cart-item").getBoundingClientRect();
              const sum = q(".fep-cart-summary").getBoundingClientRect();
              const field = q('input[name="email"]');
              return {
                overflow:document.documentElement.scrollWidth-innerWidth,
                before:add.top-item.bottom,after:sum.top-add.bottom,
                fieldBg:css(field).backgroundColor,fieldFont:parseFloat(css(field).fontSize),
                fieldBorder:parseFloat(css(field).borderTopWidth),fieldHeight:field.getBoundingClientRect().height,
                fieldRadius:parseFloat(css(field).borderTopLeftRadius),
                surfaceRadius:parseFloat(css(document.body).getPropertyValue("--radius")),
                headerHeight:q(".site-header").getBoundingClientRect().height
              };
            });
            const label = name+" "+lang+" @ "+width+" "+JSON.stringify(metrics);
            assert.ok(metrics.overflow<=1,label+" horizontal overflow");
            assert.ok(metrics.before>=20 && metrics.after>=20,label+" dividers touch add action");
            assert.equal(metrics.fieldBg,"rgba(0, 0, 0, 0)",label+" non-paper input");
            assert.ok(metrics.fieldFont>=16 && metrics.fieldHeight>=44,label+" field sizing");
            assert.ok(metrics.fieldBorder===1 && metrics.fieldRadius===metrics.surfaceRadius,label+" input outline");
            assert.ok(metrics.headerHeight>0,label+" common header present");
            if (screenDir&&lang==="hu"&&name==="chromium"&&[390,1440].includes(width)) {
              await fs.mkdir(screenDir,{recursive:true});
              await p.evaluate(() => window.scrollTo(0,0));
              await p.screenshot({path:path.join(screenDir,"checkout-hu-"+width+".png"),fullPage:true});
            }
            renders++;
          }
          await p.locator(".fep-cart-add").click();
          assert.equal(await row.count(),2);
          await row.last().locator(".fep-cart-remove").click();
          assert.equal(await row.count(),1);
          const orderLanguage = lang==="de"?"fr":"de";
          const href = await p.locator('.language-switcher a[hreflang="'+orderLanguage+'"]').getAttribute("href");
          assert.equal(new URL(href,base).pathname,"/"+orderLanguage+"/order/");
          await p.goto(base+new URL(href,base).pathname,{waitUntil:"domcontentloaded"});
          await p.locator(".fep-cart-item").waitFor();
          assert.equal(await p.locator(".fep-cart-item select").first().inputValue(),"helyed-van-koztunk","basket survives same-origin locale route");
          assert.deepEqual(pageErrors,[]);
          await context.close();
          workflows++;
        }
      } finally { await browser.close(); }
    }
  } finally { await new Promise(resolve=>server.close(resolve)); }
  console.log("CHECKOUT_EDITORIAL_QA", JSON.stringify({engines:enginesToRun,renders,workflows,ordersSubmitted:0}));
})().catch(err=>{console.error(err);process.exitCode=1;});
