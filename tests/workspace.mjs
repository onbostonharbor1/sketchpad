// Browser acceptance checks. Keep the settings file private to this test.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({executablePath:process.env.PW_CHROMIUM || undefined});
const page = await browser.newPage({viewport:{width:1024,height:768}});
const errors = [];
page.on("pageerror", e => errors.push(e.message));
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(60000);
let settings = {}, saved;
await page.route("**/dispatch", async route => {
  const { requestName, payload } = route.request().postDataJSON();
  if (requestName === "saveFigure") saved = payload;
  if (["saveFigure", "writeThumbnail", "manifestMaintenance"].includes(requestName))
    return route.fulfill({json:{request:requestName,status:"ok"}});
  if (!["readSettings","writeSettings"].includes(requestName)) return route.continue();
  if (requestName === "writeSettings") settings = payload.settings;
  return route.fulfill({json:{request:requestName,status:"ok",settings}});
});
const tab = name => page.click("#" + name + "-tab");
const sub = name => page.locator("#subtabs button",{hasText:name}).first().click();
const tool = name => page.locator(".canvas-view-tools").getByText(name,{exact:true}).click();
const canvas = page.locator("#sharedCanvas");
try {
  await page.goto(process.env.SKETCHPAD_URL || "http://localhost:5173/",{waitUntil:"networkidle"});
  await sub("To Do");
  await page.locator("#homeChecklistList").getByText(/Thumbnail preview size/).first().waitFor({state:"attached"});
  assert.ok(await page.locator("#homeChecklistList input[type=checkbox]").count() >= 20);
  console.log("Home shows the acceptance list");

  await tab("utilities");
  await sub("Settings");
  await page.locator("summary",{hasText:"Drawing"}).first().click();
  const size = page.locator("#setting_previewSize");
  await size.fill("240");
  await size.press("Tab");
  await page.waitForFunction(() => window.uiState.settings.previewSize === 240);
  await page.reload({waitUntil:"networkidle"});
  await tab("draw");
  const tile = page.locator(".cat-thumb").first();
  await tile.hover();
  const picture = page.locator(".thumbnail-preview img");
  await picture.waitFor();
  assert.equal((await picture.boundingBox()).width,240);
  assert.equal(await page.locator(".thumbnail-preview figcaption").textContent(),await tile.getAttribute("alt"));
  await tab("utilities");
  assert.equal(await picture.count(),0);
  await sub("Settings");
  await page.locator("summary",{hasText:"Drawing"}).first().click();
  await size.locator("xpath=ancestor::tr").getByText("Reset").click();
  await page.waitForFunction(() => document.querySelector("#setting_previewSize").value === "300");
  assert.equal(settings.Drawing?.previewSize,undefined);
  console.log("Settings round trip, named preview and reset");

  await tab("figures");
  await page.click("#createFigureButton");
  const geometry = () => page.evaluate(() => {
    const state = uiState.figures.tabs[uiState.figures.activeSubtab];
    return state.figure.layers.map(l => l.params.points.slice(0,2));
  });
  await page.evaluate(async () => {
    const {insertLayer} = await import("/ui/figures/figureLayers.js");
    for (const points of [[{x:100,y:100},{x:300,y:300}],[{x:100,y:300},{x:300,y:100}]]) {
      insertLayer(uiState.figures.activeSubtab,"drawLine",{params:{points,steps:1}});
    }
  });
  const start = await geometry();
  await page.click('[aria-label="Layer details"]');
  await page.locator('.figure-layer-row[data-layer="0"]').press("Enter");
  await page.waitForSelector('.figure-layer-row[data-layer="0"][aria-pressed="true"]');
  await page.setViewportSize({width:768,height:768});
  assert.equal(await page.locator(".canvas-view-tools").getByText("Panel").count(),0);
  await tool("Fit");
  const box = await canvas.boundingBox();
  assert.ok(box.x+box.width <= 769 && box.y+box.height <= 769);
  await tool("+");
  assert.ok((await canvas.boundingBox()).width > box.width);
  await tool("Pan");
  await page.mouse.move(box.x+60,box.y+60);
  await page.mouse.down();
  await page.mouse.move(box.x+90,box.y+80);
  await page.mouse.up();
  assert.equal(Math.round((await canvas.boundingBox()).x-box.x),30);
  await tool("Pan");
  // Move a real endpoint under zoom and pan. Undo must restore the original geometry.
  for (const zoom of ["+", "Fit"]) {
    await tool(zoom);
    const b=await canvas.boundingBox();
    const scale=b.width/800;
    await page.mouse.move(b.x+100*scale,b.y+100*scale);
    await page.mouse.down();
    await page.mouse.move(b.x+140*scale,b.y+130*scale,{steps:8});
    await page.mouse.up();
    const moved=(await geometry())[0][0];
    assert.ok(Math.hypot(moved.x-140,moved.y-130)<3/scale, JSON.stringify(moved));
    await page.keyboard.press("Control+z");
    assert.deepEqual(await geometry(),start);
  }
  await tool("Fit");
  const r = await canvas.boundingBox();
  assert.ok(Math.abs(r.width-box.width)<1 && Math.abs(r.x-box.x)<1);
  assert.deepEqual(await geometry(),start);
  console.log("Layer keyboard selection, fit, zoom and pan preserve geometry");

  await page.mouse.click(r.x+r.width/4,r.y+r.height/4,{button:"right"});
  const weld = await page.evaluate(() => {
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return f.welds[0].members.map(m => f.points.find(p => p.n === m.n).f);
  });
  assert.deepEqual(weld,[.5,.5]);
  assert.deepEqual(await geometry(),start);
  await page.locator(".figure-document-tools").getByText("Nails").click();
  await page.locator("dialog canvas").waitFor();
  assert.match(await page.locator("dialog[open]").textContent(),/4 nails/);
  await page.keyboard.press("Escape");
  console.log("Exact crossing leaves both lines in place and adds no stitch ends");

  await page.reload({waitUntil:"networkidle"});
  await tab("figures");
  await page.click("#createFigureButton");
  await page.evaluate(async () => {
    const {createEmptyFigure} = await import("/ui/figures/figureModel.js");
    const {insertContainer, insertLayer} = await import("/ui/figures/figureLayers.js");
    const {enterContainer} = await import("/ui/figures/figureEditors.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    Object.assign(t.figure,{name:"Parent",category:"RootChecks"});
    for (const name of ["Inner","Deep"]) {
      insertContainer(tab,{...createEmptyFigure(name),category:"Children"},name);
      enterContainer(tab,0);
    }
    insertLayer(tab,"drawLine");
    t.savedSnapshot = "earlier";
  });
  await page.keyboard.press("Control+s");
  await page.waitForFunction(() => uiState.figures.tabs[uiState.figures.activeSubtab].savedSnapshot !== "earlier");
  assert.deepEqual([saved.category,saved.name],["RootChecks","Parent"]);
  assert.equal(saved.figure.layers[0].figure.layers[0].figure.layers[0].id,"drawLine");
  assert.deepEqual(await page.evaluate(async () => {
    const {hasUnsavedChanges} = await import("/ui/figures/figureModel.js");
    const {leaveContainer} = await import("/ui/figures/figureEditors.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const before = hasUnsavedChanges(t);
    leaveContainer(tab);
    leaveContainer(tab);
    return [before,hasUnsavedChanges(t)];
  }),[false,false]);
  assert.deepEqual(errors,[]);
  console.log("Ctrl+S saves the root and leaving both containers stays clean");
} finally {
  await browser.close();
}
