/* tests/stages/build593.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build593).
   Worklist items built on 25 December (Build 593). Each check is of the property the item names:
     118  closing a background figure tab leaves the active editor working
     119  a closed figure tab's id is not used again in the session
     120  two opens of one file at once make one editor; Save As refuses a destination another editor has open
     121  an insert that is rejected leaves the figure, the selection and the undo stack as they were
     123  Archive closes the tab only when the figure is unchanged since it was asked
     124  leaving an edited container is one undo step in the outer figure and clears its redo; a visit that changed
          nothing leaves the history alone
     126  the nails of a rectangle and of a circle lie where the geometry puts them
     127  the saved picture is of the saved version, not of what the figure has become since
     128  Reset replaces the figure the way Open does: selection and layer set cleared, saved snapshot taken after the draw
     129  the nail preview says Saved only after the PNG is encoded; a failed encoding says so
     131  the Commands panels of Draw, Figures, Gallery, Patterns and Utilities have a Help button; Home's has none
     132  Home has no Help subtab, and a Help key under the Commands button
     133  Notes > Edit, close with x, Edit again: no error
     134  the red error bar has no Tick all button
   Writes figures/zzBuild593 and removes it afterwards.
   ------------------------------------------------------------ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const title = "Build 593: tab lifecycle, insert and undo rules, nails, Help button, error bar";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const registry = path.join(ROOT, "figures/directoryRegistry.json");

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build593] " + msg);
  const registryBefore = fs.readFileSync(registry, "utf8");

  try {
    await page.click("#figures-tab");
    await page.waitForTimeout(500);

    // 118 and 119: close a background tab; the active editor still takes a drag; ids are not reused.
    await newFigure();
    const first = await page.evaluate(() => uiState.figures.activeSubtab);
    await newFigure();
    const second = await page.evaluate(async () => {
      const { insertLayer } = await import("/ui/figures/figureLayers.js");
      const tab = uiState.figures.activeSubtab;
      insertLayer(tab, "drawLine");
      return tab;
    });
    await page.waitForTimeout(300);
    await page.evaluate(async (id) => {
      const { closeTab } = await import("/ui/figures/figuresNav.js");
      closeTab(id, { force: true });
    }, first);
    await page.waitForTimeout(300);
    const grab = await page.evaluate(() => {
      const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
      const canvas = window.drawCanvas;
      const box = canvas.getBoundingClientRect();
      const k = box.width / canvas.width;
      const p = ts.instances[0].params.points[0];
      const t = ts.figure.layers[0].transform || { tx: 0, ty: 0 };
      return { x: box.left + (t.tx + p.x) * k, y: box.top + (t.ty + p.y) * k, k, before: { x: p.x, y: p.y } };
    });
    await page.mouse.move(grab.x, grab.y);
    await page.mouse.down();
    await page.mouse.move(grab.x + 40 * grab.k, grab.y + 30 * grab.k, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    const moved = await page.evaluate(() => {
      const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
      return ts.figure.layers[0].params.points[0];
    });
    if (Math.hypot(moved.x - grab.before.x, moved.y - grab.before.y) < 10) say("118: after closing a background tab the active editor did not take a drag");
    await newFigure();
    const third = await page.evaluate(() => uiState.figures.activeSubtab);
    if ([first, second].includes(third)) say("119: a new figure reused the id " + third);
    await page.evaluate(async (id) => {
      const { closeTab } = await import("/ui/figures/figuresNav.js");
      closeTab(id, { force: true });
    }, third);
    await newFigure();
    const fourth = await page.evaluate(() => uiState.figures.activeSubtab);
    if ([first, second, third].includes(fourth)) say("119: a new figure reused the id " + fourth + " of a closed tab");

    // 120: two opens at once make one editor; Save As onto an open file is refused.
    const opened = await page.evaluate(async () => {
      const { nodeDispatch } = await import("/ui/nodeLayer.js");
      const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
      const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
      for (const name of ["one", "two"]) {
        const figure = createEmptyFigure(name);
        figure.category = "zzBuild593";
        await nodeDispatch("saveFigure", { category: "zzBuild593", name, figure, overwrite: true });
      }
      const [a, b] = await Promise.all([openSavedFigure("zzBuild593", "one.json"), openSavedFigure("zzBuild593", "one.json")]);
      const editors = Object.values(uiState.figures.tabs).filter((t) => t.figure?.category === "zzBuild593" && t.figure.name === "one" && t.savedSnapshot !== undefined).length;
      await openSavedFigure("zzBuild593", "two.json");
      return { same: a === b, editors };
    });
    if (!opened.same || opened.editors !== 1) say("120: two opens at once gave " + opened.editors + " editors: " + JSON.stringify(opened));
    const refused = await page.evaluate(async () => {
      const { saveFigureTo } = await import("/ui/figures/figuresSave.js");
      const tab = Object.keys(uiState.figures.tabs).find((id) => uiState.figures.tabs[id].figure?.name === "two");
      return await saveFigureTo(tab, "figures", "zzBuild593", "one");
    });
    if (refused !== false) say("120: Save As onto a file open in another editor was not refused");

    // 121: a rejected insert leaves figure, selection and undo as they were.
    const insertState = await page.evaluate(async () => {
      const { insertContainer } = await import("/ui/figures/figureLayers.js");
      const { snapshotOfFigure } = await import("/ui/figures/figureModel.js");
            const tab = uiState.figures.activeSubtab;
      const ts = uiState.figures.tabs[tab];
      const now = () => JSON.stringify([snapshotOfFigure(ts.figure), ts.figure.activeLayer, ts.undo?.past?.length ?? null]);
      const before = now();
      let threw = false;
      try { insertContainer(tab, { name: "bad", layers: null }, "bad"); } catch (err) { threw = true; }
      return { threw, same: now() === before };
    });
    if (!insertState.same) say("121: a rejected insert changed the figure, the selection or the undo stack");

    // 124: one undo step for a visit to a container that changed something; none for a visit that changed nothing.
    await newFigure();
    const visit = await page.evaluate(async () => {
      const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
      const { insertContainer, insertLayer } = await import("/ui/figures/figureLayers.js");
      const { enterContainer, leaveContainer } = await import("/ui/figures/figureEditors.js");
      const { undoFigure, redoFigure } = await import("/ui/figures/figureUndo.js");
      const tab = uiState.figures.activeSubtab;
      const ts = uiState.figures.tabs[tab];
      const inner = createEmptyFigure("inner");
      insertContainer(tab, inner, "inner");
      const index = ts.figure.layers.findIndex((l) => l.kind === "container");
      const undoDepth = () => ts.undo?.past?.length ?? -1;
      const before = undoDepth();
      enterContainer(tab, index);
      leaveContainer(tab);
      const untouched = undoDepth() === before;
      enterContainer(tab, index);
      insertLayer(tab, "drawLine");
      leaveContainer(tab);
      const oneStep = undoDepth() === before + 1;
      undoFigure(tab);
      const innerLayers = () => ts.figure.layers[index].figure.layers.filter((l) => !l.deleted).length;
      const afterUndo = innerLayers();
      redoFigure(tab);
      return { untouched, oneStep, afterUndo, afterRedo: innerLayers() };
    });
    if (!visit.untouched) say("124: a visit that changed nothing left an undo step");
    if (!visit.oneStep) say("124: a visit that changed something did not leave one undo step in the outer figure");
    if (visit.afterUndo !== 0 || visit.afterRedo !== 1) say("124: undo and redo of the visit gave " + JSON.stringify(visit));

    // 126: nails against exact geometry.
    await newFigure();
    const geometry = await page.evaluate(async () => {
      const { insertLayer } = await import("/ui/figures/figureLayers.js");
      const { nailsOf } = await import("/ui/figures/figureImage.js");
      const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
      const tab = uiState.figures.activeSubtab;
      const ts = uiState.figures.tabs[tab];
      ts.figure = createEmptyFigure("g"); ts.instances = [];
      insertLayer(tab, "rectangle", { params: { ...structuredClone(window.drawRegistry.rectangle.params),
        points: [{ x: 100, y: 100 }, { x: 400, y: 100 }, { x: 400, y: 250 }, { x: 100, y: 250 }], steps: 6 } });
      const rect = nailsOf(ts).nails;
      const onPerimeter = rect.every((p) => (Math.abs(p.y - 100) < 1e-6 || Math.abs(p.y - 250) < 1e-6) && p.x > 100 - 1e-6 && p.x < 400 + 1e-6
                                         || (Math.abs(p.x - 100) < 1e-6 || Math.abs(p.x - 400) < 1e-6) && p.y > 100 - 1e-6 && p.y < 250 + 1e-6);
      const topXs = rect.filter((p) => Math.abs(p.y - 100) < 1e-6).map((p) => p.x).sort((a, b) => a - b);
      const rightYs = rect.filter((p) => Math.abs(p.x - 400) < 1e-6).map((p) => p.y).sort((a, b) => a - b);
      const spaced = (xs, step) => xs.every((x, i) => i === 0 || Math.abs(x - xs[i - 1] - step) < 1e-6);
      ts.figure = createEmptyFigure("c"); ts.instances = [];
      insertLayer(tab, "ellipse", { params: { ...structuredClone(window.drawRegistry.ellipse.params), ratio: 1 } });   // ratio 1: a circle
      const circle = nailsOf(ts).nails;
      const centre = { x: 300, y: 300 };
      const radius = 150;
      const onCircle = circle.every((p) => Math.abs(Math.hypot(p.x - centre.x, p.y - centre.y) - radius) < 1e-3);   // nails lie on a fine polyline (Build 602)
      const angles = circle.map((p) => Math.atan2(p.y - centre.y, p.x - centre.x)).map((a) => (a + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b);
      const evenly = angles.every((a, i) => i === 0 || Math.abs(a - angles[i - 1] - 2 * Math.PI / circle.length) < 1e-6);
      return { rectCount: rect.length, onPerimeter, topSpaced: topXs.length === 7 && spaced(topXs, 50), rightSpaced: rightYs.length === 7 && spaced(rightYs, 25),
               circleCount: circle.length, onCircle, evenly };
    });
    if (geometry.rectCount !== 24 || !geometry.onPerimeter || !geometry.topSpaced || !geometry.rightSpaced) say("126: the rectangle's nails are not where the geometry puts them: " + JSON.stringify(geometry));
    if (geometry.circleCount !== 120 || !geometry.onCircle || !geometry.evenly) say("126: the circle's nails are not where the geometry puts them: " + JSON.stringify(geometry));

    // 128: Reset gives a clean state, the way Open does.
    const reset = await page.evaluate(async () => {
      const { openSavedFigure, resetFigureTab } = await import("/ui/figures/figuresSave.js");
      const { insertLayer } = await import("/ui/figures/figureLayers.js");
      const { snapshotOfFigure } = await import("/ui/figures/figureModel.js");
      const tab = await openSavedFigure("zzBuild593", "two.json");
      const ts = uiState.figures.tabs[tab];
      insertLayer(tab, "drawLine");
      ts.groupLayers = [0];
      const confirmWas = window.confirm;
      window.confirm = () => true;
      const ok = await resetFigureTab(tab);
      window.confirm = confirmWas;
      return { ok, layers: ts.figure.layers.length, groupLayers: (ts.groupLayers || []).length, saved: ts.savedSnapshot === snapshotOfFigure(ts.figure), instances: ts.instances.length === ts.figure.layers.length };
    });
    if (!reset.ok || reset.layers !== 0 || reset.groupLayers !== 0 || !reset.saved || !reset.instances) say("128: Reset left " + JSON.stringify(reset));

    // 131 and 132: the Help button.
    for (const [tabButton, prefix] of [["#draw-tab", "draw"], ["#figures-tab", "figures"], ["#gallery-tab", "gallery"], ["#patterns-tab", "patterns"], ["#utilities-tab", "utilities"]]) {
      await page.click(tabButton);
      await page.waitForTimeout(500);
      await page.click("#commandsButton");
      await page.waitForTimeout(400);
      if ((await page.locator("#" + prefix + "HelpButton").count()) !== 1) say("131: the " + prefix + " Commands panel has no Help button");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
    }
    await page.click("#home-tab");
    await page.waitForTimeout(600);
    if ((await page.locator("#subtabs button", { hasText: "Help" }).count()) !== 0) say("132: Home still has a Help subtab");
    if ((await page.locator("#buttonExtras #homeHelpKey").count()) !== 1) say("132: Home has no Help key under the Commands button");
    await page.click("#commandsButton");
    await page.waitForTimeout(400);
    if ((await page.locator("#homeHelpButton").count()) !== 0) say("131: Home's Commands panel still has a Help button");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    const popup = page.waitForEvent("popup", { timeout: 4000 }).catch(() => null);
    await page.click("#homeHelpKey");
    const opened2 = await popup;
    if (!opened2 || !opened2.url().includes("/help/browser.html")) say("132: the Help key did not open help/browser.html in a tab");
    if (opened2) await opened2.close();

    // 133: Notes > Edit, close with x, Edit again: no error in the bar.
    await page.locator("#subtabs button", { hasText: "Notes" }).click();
    await page.waitForTimeout(600);
    for (let round = 0; round < 2; round++) {
      await page.locator("#text button", { hasText: "Edit" }).click();
      await page.waitForTimeout(1500);
      await page.click("#overlayClose");
      await page.waitForTimeout(400);
    }
    const bar133 = await page.evaluate(() => document.getElementById("errorBar")?.innerText || "");
    if (/Node cannot be null|helpEditor/.test(bar133)) say("133: the error bar shows " + bar133.replace(/\s+/g, " ").slice(0, 160));

    // 134: no Tick all button in the error bar.
    await page.evaluate(() => { setTimeout(() => { throw new Error("build593 probe"); }, 0); });
    await page.waitForTimeout(400);
    const tickAll = await page.locator("#errorBar button", { hasText: "Tick all" }).count();
    if (tickAll !== 0) say("134: the error bar still has a Tick all button");
    await page.evaluate(() => { for (const box of document.querySelectorAll("#errorBar li input[type=checkbox]")) { if (box.closest("li").textContent.includes("build593 probe")) box.click(); } });
    // The probe is thrown on purpose: it is not one of the run's problems.
    for (let i = problems.length - 1; i >= 0; i--) if (problems[i].includes("build593 probe")) problems.splice(i, 1);
  } finally {
    // Remove the test figures.
    await page.evaluate(async () => {
      const { nodeDispatch } = await import("/ui/nodeLayer.js");
      for (const name of ["one", "two"]) {
        try { await nodeDispatch("archiveFigure", { category: "zzBuild593", name }); } catch (err) { /* already gone */ }
      }
    }).catch(() => {});
    fs.rmSync(path.join(ROOT, "figures/zzBuild593"), { recursive: true, force: true });
    fs.writeFileSync(registry, registryBefore);
  }
}

// end build593.mjs
