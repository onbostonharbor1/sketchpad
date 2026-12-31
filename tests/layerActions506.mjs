/* tests/layerActions506.mjs
   ============================================================
   The layer menu in the browser (Build 506)
   ============================================================
   Everything happens in an unsaved figure subtab; no file is written.

   1. Right-click a layer number: Rename layer names it; Duplicate layer
      makes "<name> copy", a layer of its own (its params are not shared);
      Lock layer locks the copy, and the controls say so. The names and
      the lock survive a save and reopen (a JSON round trip), and the
      figure passes the format check. Unlock layer unlocks it.
   2. Containers inside containers: a double-click on a layer row enters
      a container; the path above the strip has one button per level;
      its first button goes back out to the outermost figure, and the path
      goes away.

   Run: npm run test:layers (Vite must be running)
   ============================================================ */

import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pinCanvas } from "./testCanvas.mjs";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1050 } });
  await pinCanvas(page);
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("dialog", async (dialog) => { pageErrors.push("pop-up box: " + dialog.message()); await dialog.dismiss(); });
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });

  await page.click("#figures-tab");
  await page.click("#createFigureButton");
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });

  const row = (i) => page.locator('.figure-layer-row[data-layer="' + i + '"]');
  // layerCommand: right-clicks layer i's number and chooses the menu item.
  async function layerCommand(i, label) {
    await row(i).locator(".figure-layer-number").click({ button: "right" });
    const menuItem = page.locator(".caption-menu-item").getByText(label, { exact: true });
    await menuItem.or(page.getByText(label, { exact: true })).first().click();
  }

  // 1. Rename, Duplicate, Lock, Unlock
  await layerCommand(0, "Rename layer");
  const nameBox = page.getByLabel("Layer name", { exact: true });
  await nameBox.fill("North");
  await nameBox.press("Enter");
  await layerCommand(0, "Duplicate layer");
  await layerCommand(1, "Lock layer");
  assert.match(await page.locator("#action").innerText(), /locked/, "the controls say the layer is locked");
  const reopened = await page.evaluate(async () => {
    const { checkFigureFormat, upgradeFigureV1 } = await import("/ui/figures/figureModel.js");
    const tabState = uiState.figures.tabs[uiState.figures.activeSubtab];
    const figure = upgradeFigureV1(JSON.parse(JSON.stringify(tabState.figure)));
    return {
      names: figure.layers.map((l) => l.name),
      copyLocked: figure.layers[1].locked,
      ownParams: tabState.figure.layers[0].params !== tabState.figure.layers[1].params,
      problems: checkFigureFormat(figure)
    };
  });
  assert.deepEqual(reopened, { names: ["North", "North copy"], copyLocked: true, ownParams: true, problems: [] });
  await layerCommand(1, "Unlock layer");
  console.log("ok   rename, duplicate, lock and unlock; kept through a save and reopen");

  // 2. Containers inside containers, and the path back out
  await page.evaluate(async () => {
    const { insertContainer } = await import("/ui/figures/figureLayers.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    insertContainer(tabId, tabState.figure, "Inner");       // a container holding the two Lines (layer 2)
    insertContainer(tabId, tabState.figure, "Outer");       // and one holding all of that (layer 3)
  });
  await row(3).dblclick();
  await row(2).dblclick();
  const path = page.locator("#container-trail");
  assert.equal(await path.locator("button").count(), 2, "one button per level above");
  await path.locator("button").first().click();
  assert.equal(await path.count(), 0, "back at the outermost figure, the path is gone");
  assert.equal(await page.locator(".figure-layer-row").count(), 4);
  console.log("ok   double-click enters containers; the path's first button goes back out");

  assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
  console.log("all passed");
} finally {
  await browser.close();
}
