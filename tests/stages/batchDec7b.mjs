/* tests/stages/batchDec7b.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- batchDec7b).
   The second 7 December batch (home/checklist.md, section 9):
     - an old weld already apart no longer blocks a new weld
       (figures/test/weldProblem.json, the three-way weld)
     - pivot-stretch: a Line welded once to a Circular Parabola welds
       again at the rim, both welds held
     - crossing marks: a cross only where a right-click welds, a
       hollow ring where it would be refused, and the reason
     - a Figures note stays until its Tick is pressed
     - Parametrics' pattern-variant list marks the chosen variant
     - See points: the checkbox, and Ctrl+right-click flips it without welding
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "7 December batch, second part";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec7b " + msg);

  /* ---- an old red weld does not block: Barry's weldProblem figure ---- */
  const three = await page.evaluate(async () => {
    const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
    await openSavedFigure("test", "weldProblem.json");
    await new Promise((r) => setTimeout(r, 800));
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const message = weldAtClick(tab, 326, 157, 8).message;
    const last = t.figure.welds[t.figure.welds.length - 1];
    return { message, layers: [...new Set(last.members.map((m) => m.layer))].sort() };
  });
  if (!/^Welded/.test(three.message) || three.layers.join() !== "0,1,2") say("the three-way weld in weldProblem.json: " + JSON.stringify(three));

  /* ---- pivot-stretch and the marks: a Line and a Circular Parabola ---- */
  await newFigure();
  const pivot = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    insertLayer(tab, "circularParabola");
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 250, y: 330 }, pt2: { x: 470, y: 250 }, midpoint: { x: 360, y: 290 }, steps: 6, points: [] } });
    selectLayer(tab, 1);
    t.mouseHeld = false;
    const first = chosenLayerCrossings(t)[0];
    const firstMessage = weldAtClick(tab, first.x, first.y, 8).message;
    redrawFigure(tab);
    const marks = t.crossingMarks.marks.map((m) => m.ok);   // after one weld: the rim still welds (a cross)
    const ends0 = [{ ...t.instances[1].params.pt1 }, { ...t.instances[1].params.pt2 }];
    const rim = chosenLayerCrossings(t).reduce((a, c) => (c.x > a.x ? c : a));
    const secondMessage = weldAtClick(tab, rim.x, rim.y, 8).message;
    const ends1 = [{ ...t.instances[1].params.pt1 }, { ...t.instances[1].params.pt2 }];
    // Welded at two places along it, the Line can neither shift, bend nor turn,
    // and the ring cannot bend: a third crossing is refused, and says why.
    const third = chosenLayerCrossings(t).find((c) => Math.hypot(c.x - rim.x, c.y - rim.y) > 20 && Math.hypot(c.x - first.x, c.y - first.y) > 20);
    const thirdMessage = third ? weldAtClick(tab, third.x, third.y, 8).message : "no third crossing";
    return { firstMessage, secondMessage, ends0, ends1, welds: t.figure.welds.length, apart: unmetWelds(t.figure).size, marks, thirdMessage };
  });
  if (!/^Welded/.test(pivot.firstMessage)) say("pivot: the first weld failed: " + pivot.firstMessage);
  if (!/^Welded/.test(pivot.secondMessage)) say("pivot: the second weld (at the rim) was refused: " + pivot.secondMessage);
  if (pivot.welds !== 2 || pivot.apart !== 0) say("pivot: expected two whole welds: " + JSON.stringify(pivot));
  const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) > 0.5;
  if (!(moved(pivot.ends0[0], pivot.ends1[0]) && moved(pivot.ends0[1], pivot.ends1[1]))) say("pivot: both ends of the Line should have moved: " + JSON.stringify(pivot));
  if (!/layer 2 cannot move/.test(pivot.thirdMessage)) say("pivot: a third weld's refusal does not say why: " + pivot.thirdMessage);
  if (!pivot.marks.includes(true)) say("pivot: no crossing mark with a cross: " + JSON.stringify(pivot.marks));

  // Two plain Lines crossing far from their ends: a hollow ring and the reason;
  // with Points raised to 3 the ring gets its cross.
  await newFigure();
  const lines = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const line = (a, b) => insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: a, pt2: b, midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, steps: 1, points: [] } });
    line({ x: 100, y: 100 }, { x: 500, y: 500 });
    line({ x: 100, y: 500 }, { x: 500, y: 100 });
    selectLayer(tab, 1);
    t.mouseHeld = false;
    redrawFigure(tab);
    const before = t.crossingMarks.marks.map((m) => m.ok);
    const message = weldAtClick(tab, 300, 300, 8).message;
    for (const i of [0, 1]) { t.instances[i].params.steps = 2; t.instances[i].update(t.instances[i].params); }
    redrawFigure(tab);
    const after = t.crossingMarks.marks.map((m) => m.ok);
    t.mouseHeld = true;
    redrawFigure(tab);
    const whileHeld = t.mouseHeld;
    t.mouseHeld = false;
    return { before, message, after, whileHeld };
  });
  if (lines.before.join() !== "false") say("two plain Lines: expected one hollow ring: " + JSON.stringify(lines.before));
  if (!/Raise its Points/.test(lines.message)) say("two plain Lines: the refusal does not say what to do: " + lines.message);
  if (lines.after.join() !== "true") say("two Lines with 3 Points: expected one ring with a cross: " + JSON.stringify(lines.after));

  /* ---- a note stays until Tick ---- */
  const note = await page.evaluate(async () => {
    const { showWeldNotice } = await import("/ui/figures/figurePointer.js");
    showWeldNotice("Stopped: a test note.");   // a stop keeps its Tick; a plain note does not (FN1)
    return document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "";
  });
  await page.waitForTimeout(4500);
  const stillThere = await page.evaluate(() => document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || "");
  await page.locator("#figureWeldNotice .alert-dismiss").click();
  const ticked = await page.evaluate(() => document.getElementById("figureWeldNotice")?.textContent || "");
  if (note !== "A test note." || stillThere !== "A test note.") say("the note did not stay: " + JSON.stringify({ note, stillThere }));
  if (ticked !== "") say("Tick did not clear the note: " + ticked);

  /* ---- Parametrics marks its chosen variant (in the controls widget alone) ---- */
  const variants = await page.evaluate(async () => {
    const { setAccordionControl } = await import("/ui/controls/widgets/accordionWidget.js");
    let chosen = "a";
    const field = document.createElement("div");
    setAccordionControl(field, null, { sections: [{ title: "Pick", items: [
      { label: "A", action() { chosen = "a"; }, chosen: () => chosen === "a" },
      { label: "B", action() { chosen = "b"; }, chosen: () => chosen === "b" }] }] },
      null, { parameters: {} }, "pick", "testTab");
    const rows = () => [...field.querySelectorAll(".ctrl-accordion-item")].map((r) => r.classList.contains("is-chosen"));
    const first = rows();
    field.querySelectorAll(".ctrl-accordion-item")[1].click();
    return { first, after: rows() };
  });
  if (variants.first.join() !== "true,false" || variants.after.join() !== "false,true") say("a list does not mark its chosen item: " + JSON.stringify(variants));

  /* ---- See points ---- */
  await newFigure();
  await page.click("#figureInsert_drawLine");
  await page.waitForTimeout(300);
  const box = await page.evaluate(() => { const r = window.drawCanvas.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await page.keyboard.down("Control");
  await page.mouse.click(box.x + 600, box.y + 600, { button: "right" });
  await page.keyboard.up("Control");
  await page.waitForTimeout(200);
  const seeOn = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return { on: !!t.seePoints, box: document.getElementById("figureSeePointsCheck").checked, welds: (t.figure.welds || []).length }; });
  await page.click("#figureSeePointsCheck");
  await page.waitForTimeout(200);
  const seeOff = await page.evaluate(() => !!uiState.figures.tabs[uiState.figures.activeSubtab].seePoints);
  if (!seeOn.on || !seeOn.box || seeOn.welds !== 0) say("Ctrl+right-click did not tick See points (or it welded): " + JSON.stringify(seeOn));
  if (seeOff) say("unticking See points did not turn it off");

  for (const i of issues) problems.push("[" + title + "] " + i);
}
