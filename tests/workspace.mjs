/* tests/workspace.mjs
   ============================================================
   The workspace in the browser (Builds 503 to 507)
   ============================================================
   The Node service's settings, save and picture requests are answered
   by the test itself (page.route), so no file of Barry's is written.

   1. Home > To Do shows the acceptance list.
   2. Settings: a changed preview size is kept across a reload and used
      by the hover preview (its size, and the picture's name under it);
      the preview is gone after a tab switch; Reset takes the setting out
      of the file.
   3. Figures, with two crossing Lines: a layer is chosen from the strip
      with the keyboard; Fit keeps the whole canvas in the window; zoom
      in makes it bigger; space + drag moves the view; a Line end is
      dragged to the right place at any zoom, and Undo puts it back; Fit
      brings the view back exactly; nothing moves the Lines themselves.
   4. A right-click where the Lines cross welds them at the middle of
      each (f 0.5) without moving them; Nails shows 4 nails.
   5. Ctrl+S inside two containers saves the outermost figure, with the
      line inside both; leaving both containers then leaves the figure
      saved, not changed.

   Run: npm run test:workspace (Vite must be running)
   ============================================================ */

import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
import { pinCanvas } from "./testCanvas.mjs";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
await pinCanvas(page);
const pageErrors = [];
page.on("pageerror", (err) => pageErrors.push(err.message));
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(60000);

// The Node service, as far as this test needs it: settings kept here, saves only recorded.
let settings = {};
let saved = null;
await page.route("**/dispatch", async (route) => {
  const { requestName, payload } = route.request().postDataJSON();
  if (requestName === "saveFigure") saved = payload;
  if (["saveFigure", "writeThumbnail", "manifestMaintenance"].includes(requestName)) {
    return route.fulfill({ json: { request: requestName, status: "ok" } });
  }
  if (!["readSettings", "writeSettings"].includes(requestName)) return route.continue();
  if (requestName === "writeSettings") settings = payload.settings;
  return route.fulfill({ json: { request: requestName, status: "ok", settings } });
});

const tab    = (name) => page.click("#" + name + "-tab");
const subtab = (name) => page.locator("#subtabs button", { hasText: name }).first().click();
const zoomIn  = () => page.click("#canvasZoomIn");
const zoomFit = () => page.click("#canvasZoomFit");
const canvas = page.locator("#sharedCanvas");

// lineEnds: the first two handles of every layer of the open figure.
const lineEnds = () => page.evaluate(() => {
  const tabState = uiState.figures.tabs[uiState.figures.activeSubtab];
  return tabState.figure.layers.map((layer) => layer.params.points.slice(0, 2));
});

try {
  await page.goto(URL, { waitUntil: "networkidle" });

  // 1. Home > To Do
  await subtab("To Do");
  // Compared with the file itself: Barry adds and removes checklist lines.
  const lines = fs.readFileSync(import.meta.dirname + "/../home/checklist.md", "utf8").split("\n")
    .filter((line) => /^\s*- \[ \] /.test(line));   // ticked lines are hidden until Show all
  const boxes = page.locator("#homeChecklistList input[type=checkbox]");
  await boxes.first().waitFor({ state: "attached" });
  assert.equal(await boxes.count(), lines.length);
  console.log("ok   Home shows the acceptance list");

  // 2. Settings and the hover preview
  await tab("utilities");
  await subtab("Settings");
  await page.locator("summary", { hasText: "Drawing" }).first().click();
  const sizeBox = page.locator("#setting_previewSize");
  await sizeBox.fill("240");
  await sizeBox.press("Tab");
  await page.waitForFunction(() => window.uiState.settings.previewSize === 240);
  await page.reload({ waitUntil: "networkidle" });
  await tab("draw");
  const tile = page.locator(".cat-thumb").first();
  await tile.hover();
  const preview = page.locator("#thumbnailPreviewImage");
  await preview.waitFor({ state: "visible" });
  assert.equal((await preview.boundingBox()).width, 240);
  assert.equal(await page.locator("#thumbnailPreviewName").textContent(), await tile.getAttribute("alt"));
  await tab("utilities");
  assert.equal(await preview.isVisible(), false, "the preview is gone after a tab switch");
  await subtab("Settings");
  await page.locator("summary", { hasText: "Drawing" }).first().click();
  await sizeBox.locator("xpath=ancestor::tr").getByText("Reset").click();
  await page.waitForFunction(() => document.querySelector("#setting_previewSize").value === "300");
  assert.equal(settings.Drawing?.previewSize, undefined);
  console.log("ok   Settings round trip, the preview at its size with its name, and Reset");

  // 3. Zoom, pan and dragging under them
  await tab("figures");
  await page.click("#createFigureButton");
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const crossing = [[{ x: 100, y: 100 }, { x: 300, y: 300 }], [{ x: 100, y: 300 }, { x: 300, y: 100 }]];
    for (const points of crossing) insertLayer(uiState.figures.activeSubtab, "drawLine", { params: { points, steps: 1 } });
  });
  const start = await lineEnds();
  await page.locator('.figure-layer-row[data-layer="0"]').press("Enter");
  await page.waitForSelector('.figure-layer-row[data-layer="0"][aria-pressed="true"]');

  await page.setViewportSize({ width: 768, height: 768 });
  await zoomFit();
  const fitted = await canvas.boundingBox();
  assert.ok(fitted.x + fitted.width <= 769 && fitted.y + fitted.height <= 769, "Fit keeps the canvas in the window");
  await zoomIn();
  assert.ok((await canvas.boundingBox()).width > fitted.width, "zoom in makes it bigger");

  // Space + drag over the canvas moves the view by the drag. The drag starts in the middle of the
  // canvas area, which the zoomed canvas covers (its box can run past the area, where it is cut off).
  const zoomed = await canvas.boundingBox();
  const area = await page.locator("#sketchpad-container").boundingBox();
  const middle = { x: area.x + area.width / 2, y: Math.min(area.y + area.height, 768) / 2 + area.y / 2 };
  await page.mouse.move(middle.x, middle.y);
  await page.keyboard.down("Space");
  await page.mouse.down();
  await page.mouse.move(middle.x + 30, middle.y + 20, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.up("Space");
  assert.equal(Math.round((await canvas.boundingBox()).x - zoomed.x), 30, "space + drag moved the view 30 px");
  assert.deepEqual(await lineEnds(), start, "panning moves the view, not the lines");

  // A Line end dragged under zoom, then at the fitted size; Undo puts it back each time.
  for (const zoom of [zoomIn, zoomFit]) {
    await zoom();
    const shown = await canvas.boundingBox();
    const scale = shown.width / 800;
    await page.mouse.move(shown.x + 100 * scale, shown.y + 100 * scale);
    await page.mouse.down();
    await page.mouse.move(shown.x + 140 * scale, shown.y + 130 * scale, { steps: 8 });
    await page.mouse.up();
    const moved = (await lineEnds())[0][0];
    assert.ok(Math.hypot(moved.x - 140, moved.y - 130) < 3 / scale, "the end went where it was dragged: " + JSON.stringify(moved));
    await page.keyboard.press("Control+z");
    assert.deepEqual(await lineEnds(), start);
  }
  await zoomFit();
  const refitted = await canvas.boundingBox();
  assert.ok(Math.abs(refitted.width - fitted.width) < 1 && Math.abs(refitted.x - fitted.x) < 1, "Fit comes back exactly");
  assert.deepEqual(await lineEnds(), start);
  console.log("ok   keyboard layer choice; Fit, zoom and space + drag; drags land true at any zoom");

  // 4. A weld at the crossing, then Nails
  await page.mouse.click(refitted.x + refitted.width / 4, refitted.y + refitted.height / 4, { button: "right" });
  const weldPlaces = await page.evaluate(() => {
    const figure = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return figure.welds[0].members.map((m) => figure.points.find((p) => p.n === m.n).f);
  });
  assert.deepEqual(weldPlaces, [0.5, 0.5], "welded at the middle of each Line");
  assert.deepEqual(await lineEnds(), start, "the Lines did not move");
  await page.click("#figureNailsKey");
  await page.locator("#nailPreviewCanvas").waitFor();
  assert.equal(await page.locator("#nailPreviewCount").textContent(), "4 nails");
  await page.keyboard.press("Escape");
  console.log("ok   a weld at the crossing leaves both Lines in place; Nails shows 4 nails");

  // 5. Saving from inside two containers
  await page.reload({ waitUntil: "networkidle" });
  await tab("figures");
  await page.click("#createFigureButton");
  await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { insertContainer, insertLayer } = await import("/ui/figures/figureLayers.js");
    const { enterContainer } = await import("/ui/figures/figureEditors.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    Object.assign(tabState.figure, { name: "Parent", category: "RootChecks" });
    for (const name of ["Inner", "Deep"]) {
      insertContainer(tabId, { ...createEmptyFigure(name), category: "Children" }, name);
      enterContainer(tabId, 0);
    }
    insertLayer(tabId, "drawLine");
    tabState.savedSnapshot = "earlier";               // as if saved before the line was added
  });
  await page.keyboard.press("Control+s");
  await page.waitForFunction(() => uiState.figures.tabs[uiState.figures.activeSubtab].savedSnapshot !== "earlier");
  assert.deepEqual([saved.category, saved.name], ["RootChecks", "Parent"], "the outermost figure is saved");
  assert.equal(saved.figure.layers[0].figure.layers[0].figure.layers[0].id, "drawLine", "with the line inside both containers");
  const unsaved = await page.evaluate(async () => {
    const { hasUnsavedChanges } = await import("/ui/figures/figureModel.js");
    const { leaveContainer } = await import("/ui/figures/figureEditors.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    const inside = hasUnsavedChanges(tabState);
    leaveContainer(tabId);
    leaveContainer(tabId);
    return { inside, afterLeaving: hasUnsavedChanges(tabState) };
  });
  assert.deepEqual(unsaved, { inside: false, afterLeaving: false });
  console.log("ok   Ctrl+S inside two containers saves the outermost figure; leaving them changes nothing");

  assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
  console.log("all passed");
} finally {
  await browser.close();
}
