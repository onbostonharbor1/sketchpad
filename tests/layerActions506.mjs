// Integration probes for the new editor geometry. Everything lives in an unsaved tab.
import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
try {
  const page=await browser.newPage({viewport:{width:1400,height:1050}});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("dialog",async d=>{errors.push(d.message());await d.dismiss();});
  await page.goto(process.env.SKETCHPAD_URL||"http://localhost:5173/",{waitUntil:"networkidle",timeout:60000});


  await page.click("#figures-tab");
  await page.click("#createFigureButton");
  await page.evaluate(async()=>{
    const {insertLayer}=await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab,"drawLine");
  });
  const row=i=>page.locator('.figure-layer-row[data-layer="'+i+'"]');
  const command=async(i,label)=>{
    await row(i).locator(".figure-layer-number").click({button:"right"});
    await page.locator(".caption-menu-item").getByText(label,{exact:true}).or(
      page.getByText(label,{exact:true})).first().click();
  };
  await command(0,"Rename layer");
  const input=page.getByLabel("Layer name",{exact:true});
  await input.fill("North");
  await input.press("Enter");
  await command(0,"Duplicate layer");
  await command(1,"Lock layer");
  assert.match(await page.locator("#action").innerText(),/locked/);
  const saved=await page.evaluate(async()=>{
    const {checkFigureFormat,upgradeFigureV1}=await import("/ui/figures/figureModel.js");
    const t=uiState.figures.tabs[uiState.figures.activeSubtab];
    const f=upgradeFigureV1(JSON.parse(JSON.stringify(t.figure)));
    return [f.layers.map(l=>l.name),f.layers[1].locked,
      t.figure.layers[0].params!==t.figure.layers[1].params,checkFigureFormat(f)];
  });
  assert.deepEqual(saved,[["North","North copy"],true,true,[]]);
  await command(1,"Unlock layer");
  await page.evaluate(async()=>{
    const {insertContainer}=await import("/ui/figures/figureLayers.js");
    const id=uiState.figures.activeSubtab,t=uiState.figures.tabs[id];
    insertContainer(id,t.figure,"Inner");
    insertContainer(id,t.figure,"Outer");
  });
  await row(3).dblclick();
  await row(2).dblclick();
  const trail=page.locator("#container-trail");
  assert.equal(await trail.locator("button").count(),2);
  await trail.locator("button").first().click();
  assert.equal(await trail.count(),0);
  assert.equal(await page.locator(".figure-layer-row").count(),4);
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
