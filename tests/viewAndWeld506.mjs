/* tests/viewAndWeld506.mjs
   ============================================================
   Build 506 in the browser: handles under zoom, curve points, container
   edge welds, a frame's Line followers
   ============================================================
   Everything happens in unsaved tabs; no file is written. Each drag is
   made twice: once zoomed in and moved (zoom in, then space + drag), and
   once at the fitted size.

   1. Draw: a Line's end is dragged by the mouse to the right place.
   2. Figures, a curve point (Show > Curve points): a right-click keeps it
      (logged; a trial click is not); a Line welded to it stays welded
      when the curve's Steps change, and the figure passes the format
      check after a save and reopen.
   3. A container with a Line welded to a corner of its box, dragged by
      the corner's weld. With the weld target none (the default, Barry 17
      December: only the container's own sliders move it), the container
      stays where it is and the weld breaks (an open padlock); nothing is
      refused. With translate, the container moves whole and the weld
      holds.
   4. Edge welds: the container is welded to a second, locked Line; the
      first Line is moved. With translate, the container can only shift,
      so the weld to the locked Line breaks (one open padlock); with
      full, it turns and resizes to keep both welds.
   5. An unsealed Rectangle template with a Line welded across two of its
      corners: dragging the corner moves the Line's end with it, and
      both welds hold.

   Run: npm run test:view-weld (Vite must be running)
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

  // drag: presses at canvas point p (canvas pixels) and drags it by (dx, dy) canvas pixels.
  async function drag(p, dx, dy) {
    const { left, top, shown } = await page.evaluate(() => {
      const canvas = window.drawCanvas;
      const box = canvas.getBoundingClientRect();
      return { left: box.left, top: box.top, shown: box.width / canvas.width };
    });
    await page.mouse.move(left + shown * p.x, top + shown * p.y);
    await page.mouse.down();
    await page.mouse.move(left + shown * (p.x + dx), top + shown * (p.y + dy), { steps: 6 });
    await page.mouse.up();
  }

  // setView: the fitted size, or (fitted false) zoomed in once and moved by space + drag.
  async function setView(fitted) {
    await page.click("#canvasZoomFit");
    if (fitted) return;
    await page.click("#canvasZoomIn");
    const area = await page.locator("#sketchpad-container").boundingBox();
    const start = { x: area.x + area.width / 2, y: area.y + 200 };
    await page.mouse.move(start.x, start.y);
    await page.keyboard.down("Space");
    await page.mouse.down();
    await page.mouse.move(start.x + 22, start.y + 14, { steps: 4 });
    await page.mouse.up();
    await page.keyboard.up("Space");
  }

  // 1. Draw
  await page.click("#draw-tab");
  await page.locator('#text .item[data-key="Line"]').first().click({ timeout: 7000 });
  const lineEnd = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.points[0]);
  for (const fitted of [false, true]) {
    await setView(fitted);
    const before = await lineEnd();
    await drag(before, 32, 18);
    const after = await lineEnd();
    assert.ok(Math.hypot(after.x - before.x - 32, after.y - before.y - 18) < 3, JSON.stringify({ before, after }));
  }
  console.log("ok   Draw: a Line end goes where it is dragged, zoomed and moved, and fitted");

  // 2. A curve point kept, with a Line welded to it
  await page.click("#figures-tab");
  await page.click("#createFigureButton");
  const curvePoint = await page.evaluate(async () => {
    const { insertLayer }    = await import("/ui/figures/figureLayers.js");
    const { weldAtClick }    = await import("/ui/figures/figureWelds.js");
    const { redrawFigure }   = await import("/ui/figures/figureDraw.js");
    const { addHandlePoint } = await import("/ui/figures/figurePoints.js");
    const { createOrJoinWeld, unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { checkFigureFormat, upgradeFigureV1 } = await import("/ui/figures/figureModel.js");
    const tabId = uiState.figures.activeSubtab;
    const tabState = uiState.figures.tabs[tabId];
    insertLayer(tabId, "parabola");
    tabState.showCurvePoints = true;
    redrawFigure(tabId);
    const curveMarks = tabState.crossingMarks.marks.filter((m) => m.envelope !== undefined);
    const mark = curveMarks[Math.floor(curveMarks.length / 2)];
    if (!mark) return { problem: "no curve points shown" };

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

    // A Line from the curve point, welded to it; then the curve's Steps change.
    insertLayer(tabId, "drawLine", { params: { points: [{ x: point.x, y: point.y }, { x: 650, y: 550 }], steps: 1 } });
    createOrJoinWeld(tabState.figure, point.n, addHandlePoint(tabState.figure, 1, 0, point.x, point.y).n);
    tabState.figure.layers[0].params.steps = 13;
    redrawFigure(tabId);
    const after = tabState.figure.points.find((p) => p.n === point.n);

    const reopened = upgradeFigureV1(JSON.parse(JSON.stringify(tabState.figure)));
    return {
      trialLogged,
      keptLogged,
      stayed: !!after && Math.hypot(after.x - mark.x, after.y - mark.y) < 1e-6,
      problems: checkFigureFormat(reopened),
      apart: unmetWelds(reopened).size
    };
  });
  assert.deepEqual(curvePoint, { trialLogged: false, keptLogged: true, stayed: true, problems: [], apart: 0 });
  console.log("ok   a curve point is kept, stays on the curve when Steps change, and holds its weld");

  for (const fitted of [false, true]) {
    await setView(fitted);
    const view = fitted ? "fitted" : "zoomed and moved";

    // 3. A container with a Line welded to a corner of its box, dragged by the corner's weld.
    for (const weldTarget of ["none", "translate"]) {
      const corner = await page.evaluate(async (weldTarget) => {
        const { insertLayer, insertContainer } = await import("/ui/figures/figureLayers.js");
        const { createEmptyFigure }            = await import("/ui/figures/figureModel.js");
        const { addBoxPoint, addHandlePoint }  = await import("/ui/figures/figurePoints.js");
        const { createOrJoinWeld }             = await import("/ui/figures/figureWeldModel.js");
        const { redrawFigure }                 = await import("/ui/figures/figureDraw.js");
        const tabId = uiState.figures.activeSubtab;
        const tabState = uiState.figures.tabs[tabId];
        // The container's contents: one Line, made in a figure of its own.
        tabState.figure = createEmptyFigure("Outer");
        tabState.instances = [];
        tabState.brokenKeys = new Set();
        insertLayer(tabId, "drawLine", { params: { points: [{ x: 200, y: 200 }, { x: 400, y: 380 }], steps: 1 } });
        const inside = tabState.figure;
        tabState.figure = createEmptyFigure("Board");
        tabState.instances = [];
        insertContainer(tabId, inside, "Box");
        tabState.figure.layers[0].weldTarget = weldTarget;
        const boxCorner = addBoxPoint(tabState.figure, 0, 0, 0);
        insertLayer(tabId, "drawLine", { params: { points: [{ x: boxCorner.x, y: boxCorner.y }, { x: 550, y: 320 }], steps: 1 } });
        const lineEnd = addHandlePoint(tabState.figure, 1, 0, boxCorner.x, boxCorner.y);
        createOrJoinWeld(tabState.figure, boxCorner.n, lineEnd.n);
        redrawFigure(tabId);
        return { x: boxCorner.x, y: boxCorner.y };
      }, weldTarget);
      await drag(corner, 35, 20);
      const moved = await page.evaluate(() => {
        const tabState = uiState.figures.tabs[uiState.figures.activeSubtab];
        return { transform: tabState.figure.layers[0].transform, broken: tabState.brokenKeys?.size || 0, welds: tabState.figure.welds.length };
      });
      const { tx, ty } = moved.transform;
      if (weldTarget === "none") {
        assert.ok(tx === 0 && ty === 0 && moved.broken === 1 && moved.welds === 1,
                  view + ", none: the container stayed and the weld broke, not refused: " + JSON.stringify(moved));
      } else {
        assert.ok(Math.hypot(tx - 35, ty - 20) < 3 && moved.broken === 0,
                  view + ", translate: the container moved whole with its corner and the weld held: " + JSON.stringify(moved));
      }
    }

    // 4. Edge welds: translate cannot keep a second weld to a locked Line; full can.
    const edge = await page.evaluate(async (full) => {
      const { addBoxPoint, addHandlePoint } = await import("/ui/figures/figurePoints.js");
      const { createOrJoinWeld, unmetWelds } = await import("/ui/figures/figureWeldModel.js");
      const { snapshotWeldMembers, propagateAfterChange } = await import("/ui/figures/figureWeldMove.js");
      const { insertLayer } = await import("/ui/figures/figureLayers.js");
      const tabId = uiState.figures.activeSubtab;
      const tabState = uiState.figures.tabs[tabId];
      const figure = tabState.figure;
      figure.layers[0].weldTarget = full ? "full" : "translate";
      const secondCorner = addBoxPoint(figure, 0, 1, 0);
      insertLayer(tabId, "drawLine", { params: { points: [{ x: secondCorner.x, y: secondCorner.y }, { x: 610, y: 220 }], steps: 1 } });
      figure.layers[2].locked = true;
      createOrJoinWeld(figure, secondCorner.n, addHandlePoint(figure, 2, 0, secondCorner.x, secondCorner.y).n);
      const before = snapshotWeldMembers(figure, 1);
      figure.layers[1].transform.ty += 40;                // the first Line moved down 40 px
      propagateAfterChange(tabId, 1, before);
      return { apart: unmetWelds(figure).size, padlocks: tabState.brokenKeys.size };
    }, fitted);
    assert.deepEqual(edge, fitted ? { apart: 0, padlocks: 0 } : { apart: 1, padlocks: 1 },
                     view + " (" + (fitted ? "full" : "translate") + "): " + JSON.stringify(edge));

    // 5. A Line welded across two corners of an unsealed Rectangle template
    const templateCorner = await page.evaluate(async () => {
      const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
      const { createEmptyFigure }        = await import("/ui/figures/figureModel.js");
      const { addHandlePoint }           = await import("/ui/figures/figurePoints.js");
      const { createOrJoinWeld }         = await import("/ui/figures/figureWeldModel.js");
      const tabId = uiState.figures.activeSubtab;
      const tabState = uiState.figures.tabs[tabId];
      tabState.figure = createEmptyFigure("Frame");
      tabState.instances = [];
      insertLayer(tabId, "templateRectangle");
      tabState.figure.layers[0].sealed = false;
      const corners = tabState.instances[0].params.points.slice(0, 2).map(({ x, y }) => ({ x, y }));
      insertLayer(tabId, "drawLine", { params: { points: structuredClone(corners), steps: 1 } });
      corners.forEach(({ x, y }, i) => {
        const templatePoint = addHandlePoint(tabState.figure, 0, i, x, y);
        const linePoint     = addHandlePoint(tabState.figure, 1, i, x, y);
        createOrJoinWeld(tabState.figure, templatePoint.n, linePoint.n);
      });
      selectLayer(tabId, 0);
      return corners[0];
    });
    await drag(templateCorner, 25, 20);
    const frame = await page.evaluate(async () => {
      const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
      const tabState = uiState.figures.tabs[uiState.figures.activeSubtab];
      const firstHandle = tabState.figure.points.find((p) => p.kind === "handle");
      return { corner: { x: firstHandle.x, y: firstHandle.y }, apart: unmetWelds(tabState.figure).size };
    });
    const dragged = Math.hypot(frame.corner.x - templateCorner.x - 25, frame.corner.y - templateCorner.y - 20) < 3;
    assert.ok(dragged && frame.apart === 0, view + ": the corner moved and both welds held: " + JSON.stringify(frame));
    console.log("ok   " + view + ": container corner (none, translate), edge welds (" + (fitted ? "full" : "translate") + "), template corner with its Line");
  }

  assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
  console.log("all passed");
} finally {
  await browser.close();
}
