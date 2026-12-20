// Exercise the real thumbnail handlers. Catalog membership is mocked in the
// browser so this test never moves an existing drawing between lists on disk.
import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
try {
  const page=await browser.newPage();
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on("dialog",async d=>{errors.push(d.message());await d.dismiss();});
  page.on("pageerror",e=>errors.push(e.message));
  const url=process.env.SKETCHPAD_URL||"http://localhost:5173/";
  const container='[data-badge-key="file:/figures/aConstainer/aContainer.json"]';
  const categories=()=>page.getByRole("button",{name:"Categories",exact:true}).click();
  async function open(selector,name,count){
    await page.locator(selector).first().click();
    await page.waitForFunction(({name,count})=>{
      const {tabs,activeSubtab}=window.uiState.figures;
      const t=tabs[activeSubtab];
      return t?.figure?.name===name && t.instances.length===t.figure.layers.length &&
        Object.values(tabs).filter(x=>x.figure).length===count;
    },{name,count});
    console.log("Opened",name,"via",selector);
  }
  const close=()=>page.locator("#subtabs button.active span:last-child").click();
  await page.goto(url,{waitUntil:"networkidle",timeout:60000});
  // Raised command styles must leave both navigation rows unchanged.
  assert.ok(await page.evaluate(()=>{
    const tabs=[...document.querySelectorAll("#mainTabs button,#subtabs button")];
    const before=tabs.map(b=>getComputedStyle(b).background);
    const keys=[...document.styleSheets].find(s=>s.href?.includes("keys.css") ||
      s.ownerNode?.dataset?.viteDevId?.endsWith("keys.css"));
    if(!keys || tabs.length<=6)return false;
    keys.disabled=true;
    try {return tabs.every((b,i)=>getComputedStyle(b).background===before[i]);}
    finally {keys.disabled=false;}
  }));
  await page.click("#figures-tab");
  await page.locator(container).first().waitFor();
  // Re-evaluate the module via a second URL, as can happen on a Vite refresh.
  assert.ok(await page.evaluate(async()=>{
    const original=window.uiState;
    const duplicate=await import("/ui/uiState.js?second-load");
    return original===duplicate.uiState && original===window.uiState;
  }));
  await open(container,"aContainer",1);
  await categories();
  await open('[data-key="enclosedInEllipse"]',"enclosedInEllipse",2);
  await close();
  await page.locator("#subtabs button").filter({hasText:"aContainer"}).click();
  await close();
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator("#subtabs button").count(),2);
  await page.reload({waitUntil:"networkidle"});
  await page.click("#figures-tab");
  await open('.category-frame:has(.category-header:text-matches("Recent","i")) '+container,"aContainer",1);
  await page.route("**/figures/aConstainer/manifest.json",async route=>{
    const response=await route.fetch();
    const json=await response.json();
    for(const entry of json) if(entry.filename==="aContainer")entry.catalog=true;
    await route.fulfill({response,json});
  });
  await page.reload({waitUntil:"networkidle"});
  await page.click("#figures-tab");
  await page.getByRole("button",{name:"Catalog",exact:true}).click();
  await open(container,"aContainer",1);
  await page.unrouteAll();
  await page.reload({waitUntil:"networkidle"});
  await open(container,"aContainer",1);
  assert.deepEqual(errors,[]);
  await page.click("#figureInsert_parabola");
  await close();
  assert.equal(errors.length,1);
  assert.match(errors[0],/changes that are not saved/);
  console.log("Unchanged files closed cleanly and an edit prompted for confirmation");
} finally {await browser.close()}
