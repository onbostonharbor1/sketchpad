/* tests/stages/batchDec6.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- batchDec6).
   The 6 December batch (home/checklist.md, section 9):
     - S36 the small plus over a point is larger
     - S33 the objects with no lines (Circular Parabola, Circular
       Parabola (Multi), Chords in Ellipse, Pursuit): in a figure a
       right-click explains, and a handle dropped on a handle welds
     - S31 Figures' Show Script is greyed until the figure is saved
     - S28 a curve's Spacing moves its points along it, count unchanged
     - S32 Chords in Ellipse has Taper smooth; above 0 it draws
       differently
     - S34 Draw: a handle drag and a slider are each one undo step;
       Ctrl+Z and Ctrl+Y; the caption menu has Undo and Redo
     - S34 a Gallery script with sliders and handles: the same
     - To Do lines show **bold** and *italic* (Errors does not)
     - a saved figure with a template layer, opened before Figures has
       used any template, is not reported as using an unknown object
   It ends back on the Figures tab, where the stages start.
   ------------------------------------------------------------ */

import fs   from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const title = "6 December batch";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec6 " + msg);

  const at = async (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);
  const pull = async (x0, y0, x1, y1) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    await page.mouse.move(...a); await page.mouse.down();
    await page.mouse.move(...b, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(300);
  };
  const captionItems = async () => {
    await page.locator("#caption .caption-buttons button", { hasText: /^v$/ }).click();
    await page.waitForTimeout(400);
    const items = await page.evaluate(() => [...document.querySelectorAll(".caption-menu-item")]
      .map((e) => (e.classList.contains("disabled") ? "(grey) " : "") + e.innerText.trim()));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    if (await page.locator(".caption-menu-item").count()) { await page.mouse.click(5, 5); await page.waitForTimeout(200); }
    return items;
  };
  // A slider in #action changed as a person would: press, new value, let go.
  const slide = async (id, value) => {
    const box = await page.locator("#" + id).boundingBox();
    if (!box) { say("no slider #" + id); return; }
    await page.mouse.move(box.x + 3, box.y + box.height / 2);
    await page.mouse.down();
    await page.evaluate(([id, value]) => {
      const el = document.getElementById(id);
      el.value = String(value);
      el.dispatchEvent(new Event("input",  { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, [id, value]);
    await page.mouse.up();
    await page.waitForTimeout(400);
  };

  /* ---- Figures: S36, S33, S31 ---------------------------------- */
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "parabola", { params: { ...structuredClone(window.drawRegistry.parabola.params),
      line1_pt1: { x: 100, y: 400 }, line1_pt2: { x: 500, y: 400 }, line2_pt1: { x: 500, y: 400 }, line2_pt2: { x: 500, y: 700 },
      points: [], steps: 20, truncate: 0, shorten: 0 } });
  });
  await page.waitForTimeout(300);
  // The plus over the nail at (260, 400): 9 px to the right of it is now inside the plus.
  const p = await at(261, 401);
  await page.mouse.move(p[0], p[1]);
  await page.waitForTimeout(150);
  const plus = await page.evaluate(() => {
    const c = document.getElementById("nodes-layer").getContext("2d");
    return { arm: c.getImageData(269, 400, 1, 1).data[3], outside: c.getImageData(274, 400, 1, 1).data[3] };
  });
  if (!(plus.arm > 0)) say("S36: the plus does not reach 9 px from the nail");
  if (plus.outside > 0) say("S36: the plus reaches 14 px from the nail");

  // S31: an unsaved figure's Show Script is grey.
  const figItems = await captionItems();
  if (!figItems.includes("(grey) Show Script")) say("S31: Figures Show Script not grey on an unsaved figure: " + JSON.stringify(figItems));

  // S33: each object with no lines.
  for (const key of ["circularParabola", "circularParabolaMulti", "inEllipse", "regularPursuit"]) {
    await newFigure();
    const r = await page.evaluate(async (key) => {
      const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
      const { weldAtClick, weldHandleDrop } = await import("/ui/figures/figureWelds.js");
      const { applyTransform } = await import("/draw/drawTransform.js");
      const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
      insertLayer(tab, key);
      insertLayer(tab, key);
      const inst = t.instances;
      const h0 = applyTransform(t.figure.layers[0].transform, inst[0].params.points[0]);
      const message = weldAtClick(tab, h0.x, h0.y, 8).message;
      // S42 provides arms. Undo any crossing made by the first gesture so
      // the separate handle-drop check still starts with zero welds.
      if (t.figure.welds?.length) {
        const { undoFigure } = await import("/ui/figures/figureUndo.js");
        undoFigure(tab);
      }
      selectLayer(tab, 1);
      const target = t.instances[0].params.points[0], tr = t.figure.layers[1].transform;
      t.instances[1].params.points[0] = { x: target.x - (tr.tx || 0), y: target.y - (tr.ty || 0) };
      t.instances[1].update(t.instances[1].params);
      const drop = weldHandleDrop(tab, 1, 0, {});
      return { message, drop: drop && drop.message, welds: (t.figure.welds || []).length,
               bar: document.getElementById("errorBar")?.style.display === "block" };
    }, key);
    // S42 (7 December): these objects have lines now, so the right-click no
    // longer says there is nothing to weld; it must not raise an error.
    if (typeof r.message !== "string") say("S33 " + key + ": right-click gave no message");
    if (r.welds !== 1)                     say("S33 " + key + ": handle onto handle did not weld: " + r.drop);
    if (r.bar)                              say("S33 " + key + ": the error bar showed");
  }

  /* ---- S28: Spacing on a curve ---------------------------------- */
  const spaced = await page.evaluate(async () => {
    const e = window.drawRegistry.rose;
    const inst = Object.create(e); inst.params = structuredClone(e.params); inst.init();
    const { ringCurvePoints } = await import("/draw/ringShared.js");
    const before = ringCurvePoints(inst, true);
    inst.params.spacingStrength = 0.6;
    const after = ringCurvePoints(inst, true);
    return { controls: !!e.controls.spacing, n: [before.length, after.length],
             moved: before.some((q, i) => Math.hypot(q.x - after[i].x, q.y - after[i].y) > 1) };
  });
  if (!spaced.controls || spaced.n[0] !== spaced.n[1] || !spaced.moved) say("S28: rose spacing " + JSON.stringify(spaced));

  /* ---- Draw: S32 and S34 ---------------------------------------- */
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  await page.locator("#subtabs button", { hasText: "Categories" }).first().click();
  await page.waitForTimeout(600);
  await page.click('#text .item[data-key="Chords in Ellipse"]');
  await page.waitForTimeout(1500);
  if (!(await page.locator("#tab-draw-taperSmooth").count())) say("S32: no Taper smooth slider");
  const pixels = () => page.evaluate(() => {
    const c = window.drawCanvas, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 97) sum += d[i];
    return sum;
  });
  const flat = await pixels();
  await slide("tab-draw-taperSmooth", 1);
  if ((await pixels()) === flat) say("S32: Taper smooth 1 drew the same as 0");

  // S34 in Draw: that slider change is one step.
  const smoothNow = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.taperSmooth);
  if (Number(await smoothNow()) !== 1) say("S34: the slider did not set Taper smooth: " + await smoothNow());
  await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  if (Number(await smoothNow()) !== 0) say("S34: Ctrl+Z did not undo the Draw slider: " + await smoothNow());
  const shown = await page.evaluate(() => document.getElementById("tab-draw-taperSmooth")?.value);
  if (Number(shown) !== 0) say("S34: after undo the slider shows " + shown);
  await page.keyboard.press("Control+y"); await page.waitForTimeout(400);
  if (Number(await smoothNow()) !== 1) say("S34: Ctrl+Y did not redo the Draw slider: " + await smoothNow());

  // A handle drag in Draw (a Parabola) is one step; the caption menu has Undo and Redo.
  await page.locator("#subtabs button", { hasText: "Categories" }).first().click();
  await page.waitForTimeout(600);
  await page.click('#text .item[data-key="Parabola"]');
  await page.waitForTimeout(1500);
  const handle = () => page.evaluate(() => ({ ...uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.points[0] }));
  const h0 = await handle();
  let drawItems = await captionItems();
  if (!drawItems.includes("(grey) Undo") || !drawItems.includes("(grey) Redo")) say("S34: Draw caption Undo / Redo not grey at first: " + JSON.stringify(drawItems));
  await pull(h0.x, h0.y, h0.x + 40, h0.y + 30);
  const h1 = await handle();
  if (Math.abs(h1.x - h0.x - 40) > 2) say("S34: the Draw handle did not drag: " + JSON.stringify([h0, h1]));
  drawItems = await captionItems();
  if (!drawItems.includes("Undo")) say("S34: Draw caption Undo not offered after a drag: " + JSON.stringify(drawItems));
  await page.locator("#caption .caption-buttons button", { hasText: /^v$/ }).click();
  await page.waitForTimeout(400);
  await page.locator(".caption-menu-item", { hasText: /^Undo$/ }).click();
  await page.waitForTimeout(400);
  const h2 = await handle();
  if (Math.abs(h2.x - h0.x) > 0.01 || Math.abs(h2.y - h0.y) > 0.01) say("S34: caption Undo did not put the Draw handle back: " + JSON.stringify([h0, h2]));

  /* ---- S34: a Gallery script ------------------------------------- */
  await page.click("#gallery-tab");
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const { runScriptByPath } = await import("/ui/scriptRunner.js");
    await runScriptByPath("/gallery/Scripts/Curve Stitch/manyRowsColumns.js", "canvas", { enableControls: true });
  });
  await page.waitForTimeout(800);
  // The runner loads a fresh copy of the script each run, so its live
  // scriptInfo is read from the undo (scriptUndo.js scriptShowing).
  const script = () => page.evaluate(async () => {
    const { scriptShowing } = await import("/ui/scriptUndo.js");
    const info = scriptShowing();
    return info ? { steps: info.params.steps, p0: { ...info.params.points[0] } } : null;
  });
  const s0 = await script();
  if (!s0) { say("S34: the script is not known to the undo"); for (const i of issues) problems.push("[batchDec6] " + i); return; }
  const stepsId = await page.evaluate(() => [...document.querySelectorAll("#action input[type=range]")].find((i) => /-steps$/.test(i.id))?.id);
  if (!stepsId) say("S34: no Steps slider for the script");
  else {
    await slide(stepsId, s0.steps + 10);
    const s1 = await script();
    if (s1.steps !== s0.steps + 10) say("S34: the script slider did not change Steps: " + s1.steps);
    await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
    const s2 = await script();
    if (s2.steps !== s0.steps) say("S34: Ctrl+Z did not undo the script slider: " + s2.steps);
  }
  await pull(s0.p0.x, s0.p0.y, s0.p0.x + 30, s0.p0.y + 20);
  const s3 = await script();
  if (Math.abs(s3.p0.x - s0.p0.x - 30) > 2) say("S34: the script's handle did not drag: " + JSON.stringify([s0.p0, s3.p0]));
  await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  const s4 = await script();
  if (Math.abs(s4.p0.x - s0.p0.x) > 0.01) say("S34: Ctrl+Z did not put the script's handle back: " + JSON.stringify([s0.p0, s4.p0]));

  /* ---- To Do: **bold** and *italic* (6 December) ---------------- */
  const marked = await page.evaluate(async () => {
    const { renderTickList } = await import("/ui/home/homeTickList.js");
    const box = document.createElement("div");
    const items = [{ text: "a **bold** b *it* c 2 * 3 * 4 <i>x</i>", done: false }];
    const spec = { intro: "", items, showAll: false, canUntick: true, marks: true,
                   onShowAll() {}, onTick() {}, onPurge() {} };
    renderTickList(box, spec);
    const label = box.querySelector("li label");
    const plain = document.createElement("div");
    renderTickList(plain, { ...spec, marks: false });
    return { strong: label.querySelector("strong")?.textContent, em: label.querySelector("em")?.textContent,
             text: label.textContent, tags: label.querySelectorAll("i").length,
             plain: plain.querySelector("li label").querySelectorAll("strong").length };
  });
  if (marked.strong !== "bold" || marked.em !== "it") say("To Do marks: " + JSON.stringify(marked));
  if (!/2 \* 3 \* 4/.test(marked.text) || marked.tags !== 0) say("To Do marks changed plain text or let HTML in: " + JSON.stringify(marked));
  if (marked.plain !== 0) say("Errors (marks off) showed bold");

  /* ---- A saved figure with a template, opened first (6 December) ---- */
  // Barry's test1.json reported "templateRectangle is not in the draw
  // registry": the file was checked before the artifacts were registered.
  // A figure with a template Rectangle is written to a scratch category, the
  // artifacts are taken out of the registry (as on a fresh start), and the
  // file is opened.
  await page.click("#figures-tab");
  await page.waitForTimeout(800);
  await newFigure();
  const saved = await page.evaluate(async () => {
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    const tab = uiState.figures.activeSubtab;
    insertTemplate(tab, "artifact:templateRectangle");
    const copy = structuredClone(uiState.figures.tabs[tab].figure);
    copy.name = "template"; copy.category = "zzStageTest";
    return JSON.stringify(copy, null, 2);
  });
  const scratch = path.join(ROOT, "figures", "zzStageTest");
  fs.mkdirSync(scratch, { recursive: true });
  fs.writeFileSync(path.join(scratch, "template.json"), saved);
  try {
    const opened = await page.evaluate(async () => {
      for (const key of Object.keys(window.drawRegistry)) if (/^template|^guide|^alignmentGrid$/.test(key)) delete window.drawRegistry[key];
      const bar = document.getElementById("errorBar");
      const before = bar ? bar.textContent : "";
      const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
      const tabId = await openSavedFigure("zzStageTest", "template.json");
      const after = bar ? bar.textContent : "";
      const unknown = /not in the draw registry/;
      return { tabId, flagged: unknown.test(after) && !unknown.test(before), text: after, registered: !!window.drawRegistry.templateRectangle };
    });
    if (!opened.tabId) say("the template figure did not open");
    if (opened.flagged) say("opening a figure with a template reported it unknown: " + opened.text);
    if (!opened.registered) say("opening a figure with a template did not register the artifacts");
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }

  // Back to Figures, where the stages start.
  await page.click("#figures-tab");
  await page.waitForTimeout(800);

  for (const i of issues) problems.push("[batchDec6] " + i);
}
