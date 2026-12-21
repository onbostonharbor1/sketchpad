/* tests/build503.mjs
   ============================================================
   Build 503 in the browser: Catalog, curve points, nesting, wedges,
   Compare Figures
   ============================================================
   Everything happens in an unsaved figure subtab; no file is written.

   1. Add to Catalog (Figures Commands) marks the figure (figure.catalog).
   2. A curve point: with Show > Curve points ticked, a right-click on one
      keeps it as a point of the figure (it is logged; a trial click is
      not), and it stays on the curve when the object's Steps change.
   3. Nesting: eight containers deep is allowed, nine is refused.
   4. Break apart of a Circular Parabola, and of a Multi: one wedge per
      node (per copy); the nails are where they were; a wedge's Color,
      Steps and Line width, and a resize, change its whole family (the
      resize about the family's centre); no welds are made; the figure
      passes the format check and draws the same after a save and reopen
      (a JSON round trip).
   5. Compare Figures opens, Swap works, Escape closes it.
   6. Each breakup gets a new family number, above every number used
      before, and two families are not taken for one.

   Run: npm run test:503 (Vite must be running)
   ============================================================ */

import { chromium } from "playwright";
import assert from "node:assert/strict";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1050 } });
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("dialog", async (dialog) => { pageErrors.push("pop-up box: " + dialog.message()); await dialog.dismiss(); });
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });

  // 1. Add to Catalog
  await page.click("#figures-tab");
  await page.getByRole("button", { name: "Catalog", exact: true }).click();
  await page.getByRole("button", { name: "Categories", exact: true }).click();
  await page.click("#createFigureButton");
  await page.click("#commandsButton");
  // Add to Catalog is a button (21 December): it says Add to Catalog, then, built again, Remove from Catalog.
  assert.equal(await page.textContent("#figCatalog"), "Add to Catalog");
  await page.click("#figCatalog", { timeout: 4000 });
  assert.equal(await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.catalog), true);
  await page.waitForFunction(() => document.getElementById("figCatalog")?.textContent === "Remove from Catalog", null, { timeout: 4000 });
  await page.click("#figCatalog");
  assert.equal(await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.catalog), undefined);
  await page.waitForFunction(() => document.getElementById("figCatalog")?.textContent === "Add to Catalog", null, { timeout: 4000 });
  await page.click("#figCatalog");
  assert.equal(await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.catalog), true);
  await page.waitForFunction(() => document.getElementById("figCatalog")?.textContent === "Remove from Catalog", null, { timeout: 4000 });   // the panel is built again
  await page.keyboard.press("Escape");
  await page.waitForSelector("#figCatalog", { state: "hidden", timeout: 3000 });
  console.log("ok   Add to Catalog marks the figure");

  // 2 and 3. A curve point kept by a right-click; the nesting limit.
  const curvePoint = await page.evaluate(async () => {
    const { insertLayer }  = await import("/ui/figures/figureLayers.js");
    const { weldAtClick }  = await import("/ui/figures/figureWelds.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { checkDepth }   = await import("/ui/figures/figureModel.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    insertLayer(tabId, "parabola");
    tabState.showCurvePoints = true;                     // Show > Curve points
    redrawFigure(tabId);
    const curveMarks = tabState.crossingMarks.marks.filter((m) => m.envelope !== undefined);
    const mark = curveMarks[Math.floor(curveMarks.length / 2)];
    if (!mark) return { problem: "no curve points shown" };

    // Catch what the click logs (the Log box of ui/debugLog.js), then put the log back.
    const realLog = uiState.debugLog;
    const caught = { on: true, timer: null, pending: [] };
    uiState.debugLog = caught;
    let trialLogged, keptLogged;
    try {
      weldAtClick(tabId, mark.x, mark.y, 5, { trial: true });
      trialLogged = caught.pending.some((line) => line.startsWith("weld click"));
      weldAtClick(tabId, mark.x, mark.y, 5);
      keptLogged = caught.pending.some((line) => line.includes("kept curve point"));
    } finally {
      clearTimeout(caught.timer);
      uiState.debugLog = realLog;
    }
    const point = tabState.figure.points.find((p) => p.kind === "envelope");
    if (!point) return { problem: "the curve point was not kept" };

    tabState.figure.layers[0].params.steps = 13;
    redrawFigure(tabId);
    const after = tabState.figure.points.find((p) => p.n === point.n);
    const stayed = !!after && Math.hypot(after.x - mark.x, after.y - mark.y) < 1e-6;

    checkDepth(tabState.figure, 8);                      // eight deep: allowed
    let nineRefused = false;
    try { checkDepth(tabState.figure, 9); } catch { nineRefused = true; }
    return { trialLogged, keptLogged, stayed, nineRefused };
  });
  assert.deepEqual(curvePoint, { trialLogged: false, keptLogged: true, stayed: true, nineRefused: true });
  console.log("ok   a curve point is kept by a right-click and stays on the curve; nine containers deep is refused");

  // 4. Wedges
  for (const key of ["circularParabola", "circularParabolaMulti"]) {
    const result = await page.evaluate(async (key) => {
      const { insertLayer, rebuildInstances } = await import("/ui/figures/figureLayers.js");
      const { breakApartLayer }    = await import("/ui/figures/figureBreakApart.js");
      const { redrawFigure }       = await import("/ui/figures/figureDraw.js");
      const { nailsOf }            = await import("/ui/figures/figureImage.js");
      const { sealedControlsInfo } = await import("/ui/figures/figureSealedControls.js");
      const { checkFigureFormat, createEmptyFigure } = await import("/ui/figures/figureModel.js");
      const tabId = uiState.figures.activeSubtab;
      const tabState = uiState.figures.tabs[tabId];
      tabState.figure = createEmptyFigure("test");
      tabState.instances = [];
      insertLayer(tabId, key);

      // nailPlaces: every nail, as sorted text, to compare before and after.
      const nailPlaces = () => nailsOf(tabState).nails.map((p) => p.x.toFixed(5) + "," + p.y.toFixed(5)).sort();
      const before = nailPlaces();
      const nodes = tabState.figure.layers[0].params.numNodes;
      breakApartLayer(tabId);
      const after = nailPlaces();

      const wedges = tabState.figure.layers.slice(1);
      if (!wedges.length) return { problem: "no wedges" };
      wedges[0].transform.tx += 30;                     // one wedge moved on its own
      const controls = sealedControlsInfo(tabId, 1);
      Object.assign(controls.parameters, { color: "#123456", steps: 14, lineWidth: 1.25, scale: 150 });
      controls.redrawHandler();

      // Every wedge took the settings, and was resized by 1.5 about the family's centre.
      const pivot = wedges[0].wedge.pivot;
      const familyChanged = wedges.every((layer, i) => {
        const p = layer.figure.layers[0].params;
        const startX = i === 0 ? 30 : 0;
        const wantX = 1.5 * startX - 0.5 * pivot.x;
        const wantY = -0.5 * pivot.y;
        return p.color === "#123456" && p.steps === 14 && p.lineWidth === 1.25
            && Math.abs(layer.transform.tx - wantX) < 1e-6 && Math.abs(layer.transform.ty - wantY) < 1e-6;
      });

      const drawn = nailPlaces();
      tabState.figure = JSON.parse(JSON.stringify(tabState.figure));     // as saved and opened again
      rebuildInstances(tabId);
      redrawFigure(tabId);
      return {
        wedges: wedges.length,
        expected: key === "circularParabola" ? nodes : nodes * nodes,    // a Multi has one copy per node
        nailsUnchanged: before.length > 0 && JSON.stringify(before) === JSON.stringify(after),
        familyChanged,
        problems: checkFigureFormat(tabState.figure),
        welds: tabState.figure.welds?.length || 0,
        reopenedSame: JSON.stringify(drawn) === JSON.stringify(nailPlaces())
      };
    }, key);
    assert.equal(result.wedges, result.expected, key + ": one wedge per node");
    assert.deepEqual(
      [result.nailsUnchanged, result.familyChanged, result.problems, result.welds, result.reopenedSame],
      [true, true, [], 0, true], key + ": " + JSON.stringify(result));
    console.log("ok   " + key + ": " + result.wedges + " wedges, nails unchanged, family changes together, no welds, reopens the same");
  }

  // 5. Compare Figures
  await page.evaluate(async () => {
    const { compareFigures }    = await import("/ui/figures/figureCompare.js");
    const { snapshotOfFigure }  = await import("/ui/figures/figureModel.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    tabState.savedSnapshot = snapshotOfFigure(tabState.figure);       // a "last saved version" to compare with
    compareFigures(tabId);
  });
  await page.getByText("Swap top and bottom", { exact: true }).click({ timeout: 3000 });
  await page.keyboard.press("Escape");
  await page.locator("#figureComparison").waitFor({ state: "detached", timeout: 2000 });
  console.log("ok   Compare Figures opens, swaps and closes");

  // 6. Family numbers
  const families = await page.evaluate(async () => {
    const { insertLayer }     = await import("/ui/figures/figureLayers.js");
    const { breakApartLayer } = await import("/ui/figures/figureBreakApart.js");
    const { nextBreakupNumber, siblings } = await import("/ui/figures/figureWedges.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    const firstWedge = tabState.figure.layers.find((l) => l.wedge);
    // The layer strip's Names key, twice: the strip is built again with wedges in it.
    document.querySelector('[aria-label="Names"]').click();
    document.querySelector('[aria-label="Names"]').click();
    insertLayer(tabId, "circularParabola");
    breakApartLayer(tabId);
    const secondWedge = tabState.figure.layers.at(-1);
    const emptied = JSON.parse(JSON.stringify(tabState.figure));
    emptied.layers = [];                                  // every wedge deleted: the counter still remembers
    return {
      first: firstWedge.wedge.source,
      second: secondWedge.wedge.source,
      next: nextBreakupNumber(emptied),
      mixed: siblings(tabState.figure, firstWedge).includes(tabState.figure.layers.length - 1)
    };
  });
  assert.ok(families.first < families.second && families.second < families.next && !families.mixed, JSON.stringify(families));
  console.log("ok   each breakup is a new family, numbered above every number used before");

  assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
  console.log("all passed");
} finally {
  await browser.close();
}
