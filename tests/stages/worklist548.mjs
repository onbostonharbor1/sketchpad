/* tests/stages/worklist548.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- worklist548).
   The worklist builds of 23 December (548 on):
     - Draw has Undo and Redo keys under Commands; none on Categories
     - (59) the pencil key: press and drag draws a Line; an end on a handle is welded
     - (62) Sweep in Figures leaves the figure as it was until a picture is clicked; a click is one undo step
     - (63) Random: pictures with several settings at once, the figure still unchanged
     - (65) the Nails preview counts nails closer than a nail at the chosen width
     - (66) Wave and shake on the Vary tab move a curve's points; at 0 the picture is as before
     - (68) Live Repeat: copies of a layer in rows, round a centre and mirrored, in the nails too; one Undo each
     - (69) the strip widens the left column; a double-click puts it back
     - (73) Move X in Draw translates an object that has no Move setting of its own
     - a saved rectangle (two corners, no points) comes into a figure where it was saved
     - Radiate keeps its moved handles when it is rebuilt: one Undo takes back one step
     - Use in figure starts a figure holding the object with its settings
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 548 on: worklist items";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("worklist548 " + msg);

  await page.evaluate(async () => {
    (await import("/ui/setUI.js")).setUI("draw");
    const nav = await import("/ui/draw/drawNav.js");
    nav.addDrawSubtab({ name: "Polygon", entry: window.drawRegistry.polygon });
  });
  await page.waitForTimeout(600);

  const sides = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.sides);
  const before = await sides();
  await page.locator("#action .ctrl-tab[data-tab=shape]").click();
  await page.locator("#tab-draw-sides").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  const changed = await sides();
  if (changed === before) say("the Sides slider did not change the polygon");

  await page.locator("#drawUndoKey").click();
  await page.waitForTimeout(300);
  if (await sides() !== before) say("the Undo key did not put Sides back: " + await sides());
  await page.locator("#drawRedoKey").click();
  await page.waitForTimeout(300);
  if (await sides() !== changed) say("the Redo key did not bring the change back: " + await sides());

  await page.locator("#drawUseInFigureButton").click();
  await page.waitForTimeout(900);
  const layer = await page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return t?.figure ? { count: t.figure.layers.length, id: t.figure.layers[0]?.id, sides: t.figure.layers[0]?.params.sides,
                         chip: t.figure.layers[0]?.color, lines: t.figure.layers[0]?.params.color, tab: uiState.activeTab } : null;
  });
  if (!layer || layer.count !== 1 || layer.id !== "polygon") say("Use in figure did not make a one-layer figure: " + JSON.stringify(layer));
  else {
    if (layer.sides !== changed) say("Use in figure did not carry Sides: " + layer.sides);
    if (layer.chip !== layer.lines) say("the layer chip is not the object's colour: " + layer.chip + " / " + layer.lines);
  }
  await page.evaluate(async () => (await import("/ui/setUI.js")).setUI("draw"));
  await page.waitForTimeout(600);

  await page.evaluate(async () => (await import("/ui/draw/drawNav.js")).switchTab("tab-categories"));
  await page.waitForTimeout(300);
  if (await page.locator("#drawToolRow").count()) say("the tool row shows on Categories");

  await page.evaluate(async () => {
    (await import("/ui/draw/drawNav.js")).deleteTab("tab-polygon");
    (await import("/ui/setUI.js")).setUI("figures");
  });
  await page.waitForTimeout(600);
  if (await page.locator("#drawToolRow").count()) say("the Draw tool row followed into Figures");
  if (!await page.locator("#figureToolRow .tool-key").count()) say("the Figures tool row is gone");

  // Draw a Line from a corner of the polygon to open canvas.
  const figure = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const r = window.drawCanvas.getBoundingClientRect(), k = r.width / window.drawCanvas.width;
    const line = t.figure.layers.find((l) => l.id === "drawLine" && !l.deleted);
    const corner = t.instances[0].params.points[0];
    return { layers: t.figure.layers.filter((l) => !l.deleted).length, welds: (t.figure.welds || []).length,
             ends: line ? line.params.points.slice(0, 2) : null, corner, client: { x: r.left + corner.x * k, y: r.top + corner.y * k }, k };
  });
  let f = await figure();
  await page.locator("#figureLineKey").click();
  await page.mouse.move(f.client.x + 2, f.client.y + 1);
  await page.mouse.down();
  await page.mouse.move(f.client.x + 150 * f.k, f.client.y + 60 * f.k, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  let g = await figure();
  if (g.layers !== f.layers + 1 || !g.ends) say("press and drag did not add a Line: " + JSON.stringify(g));
  else {
    const off = Math.hypot(g.ends[0].x - f.corner.x, g.ends[0].y - f.corner.y);
    if (off > 0.5 || g.welds !== 1) say("the Line's first end was not welded to the corner: off " + off + ", welds " + g.welds);
    if (Math.hypot(g.ends[1].x - f.corner.x - 150, g.ends[1].y - f.corner.y - 60) > 3) say("the far end is not where it was released: " + JSON.stringify(g.ends[1]));
  }
  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(500);
  g = await figure();
  if (g.layers !== f.layers || g.welds !== 0) say("one Undo did not take the drawn Line and its weld out: " + JSON.stringify(g));

  // Sweep the polygon's Sides in Figures.
  const state = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    const l = t.figure.layers[0];
    return JSON.stringify([l.params.sides, l.params.points.map((p) => [p.x.toFixed(2), p.y.toFixed(2)]), l.transform]);
  });
  const was = await state();
  await page.locator("#figureSweepKey").click();
  await page.locator("#sweepSetting").selectOption("sides");
  await page.locator("#sweepGo").click();
  await page.waitForTimeout(800);
  if (await page.locator(".sweep-cell").count() < 2) say("Sweep in Figures made no pictures");
  if (await state() !== was) say("Sweep's pictures changed the figure: " + was + " -> " + await state());
  await page.locator(".sweep-cell").last().click();
  await page.waitForTimeout(500);
  if (await state() === was) say("a click on a Sweep picture did not change the layer");
  const swept = await state();
  await page.locator("#sweepRandom").click();
  await page.waitForTimeout(1000);
  const captions = await page.locator(".sweep-cell figcaption").allTextContents();
  if (captions.length !== 9) say("Random made " + captions.length + " pictures, not 9");
  if (new Set(captions).size < 2 || !captions[0].includes(",")) say("Random did not vary several settings: " + captions.join(" | "));
  if (await state() !== swept) say("Random's pictures changed the figure");
  await page.locator(".offcanvas.show .btn-close").click();
  await page.waitForTimeout(500);
  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(500);
  if (await state() !== was) say("one Undo did not put the swept layer back: " + was + " -> " + await state());

  // The Nails preview: at half an inch wide the polygon's nails crowd; at 40 inches they do not.
  await page.locator("#figureNailsKey").click();
  await page.waitForTimeout(800);
  const heading = async (width) => {
    await page.locator("#nailPreviewWidth").fill(String(width));
    await page.locator("#nailPreviewWidth").dispatchEvent("change");
    await page.waitForTimeout(300);
    return page.locator("#nailPreviewCount").textContent();
  };
  const narrow = await heading(0.5), wide = await heading(40);
  if (!/ \d+ closer than 0\.125 in/.test(narrow)) say("crowded nails are not reported: " + narrow);
  if (/closer/.test(wide)) say("nails far apart are reported as close: " + wide);
  await page.locator("#nailPreviewClose").click();

  // Wave and shake, on a rose in Draw.
  await page.evaluate(async () => {
    (await import("/ui/setUI.js")).setUI("draw");
    (await import("/ui/draw/drawNav.js")).addDrawSubtab({ name: "Rose", entry: window.drawRegistry.rose });
  });
  await page.waitForTimeout(700);
  const picture = () => page.evaluate(() => window.drawCanvas.toDataURL());
  const plain = await picture();
  await page.locator("#action .ctrl-tab[data-tab=vary]").click();
  for (const id of ["wave", "shake"]) {
    const before = await picture();
    await page.locator("#tab-draw-" + id).fill("5");        // fill: a range slider takes the value and reports it
    await page.waitForTimeout(400);
    if (await picture() === before) say(id + " did not change the rose");
    await page.locator("#tab-draw-" + id).fill("0");
    await page.waitForTimeout(400);
  }
  if (await picture() !== plain) say("wave and shake at 0 do not give back the plain rose");
  await page.evaluate(async () => {
    (await import("/ui/draw/drawNav.js")).deleteTab("tab-rose");
    (await import("/ui/setUI.js")).setUI("figures");
  });
  await page.waitForTimeout(500);

  // Live Repeat, on a Line in a new figure.
  await page.evaluate(async () => {
    (await import("/ui/figures/figuresNav.js")).openNewFigureTab();
    (await import("/ui/figures/figureLayers.js")).insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(600);
  const nails = () => page.evaluate(async () => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return (await import("/ui/figures/figureImage.js")).nailsOf(t).nails.length;
  });
  const single = await nails();
  await page.locator("#action .ctrl-tab[data-tab=vary]").click();
  const repeats = {};
  for (const kind of ["repeatRows", "repeatAround", "repeatMirror"]) {
    await page.locator("#tab-draw-repeat").selectOption(kind);
    await page.waitForTimeout(600);
    repeats[kind] = await nails();
    if (!(repeats[kind] > single)) say(kind + " added no nails: " + single + " -> " + repeats[kind]);
    if (!await page.locator("#tab-draw-" + (kind === "repeatMirror" ? "repeatAxis" : "repeatCount")).count()) say(kind + " shows no settings");
  }
  await page.locator("#tab-draw-repeat").dispatchEvent("pointerdown");    // as a mouse on the control does: the undo copy
  await page.locator("#tab-draw-repeat").selectOption("none");
  await page.waitForTimeout(600);
  if (await nails() !== single) say("Repeat: No does not give back the one layer");
  await page.locator("#figureUndoKey").click();
  await page.waitForTimeout(600);
  if (await nails() !== repeats.repeatMirror) say("one Undo did not bring the mirrored copy back");

  // The left column, dragged wider and put back.
  const width = () => page.evaluate(() => document.getElementById("control").offsetWidth);
  const strip = await page.locator("#controlResizer").boundingBox();
  await page.mouse.move(strip.x + 3, 400);
  await page.mouse.down();
  await page.mouse.move(450, 400, { steps: 4 });
  await page.mouse.up();
  if (Math.abs(await width() - 450) > 2) say("the strip did not widen the column: " + await width());
  await page.locator("#controlResizer").dblclick();
  if (await width() !== 300) say("a double-click did not put the column back: " + await width());

  // Draw: Move X on an object with no translate setting of its own shifts every handle.
  await page.evaluate(async () => {
    (await import("/ui/setUI.js")).setUI("draw");
    (await import("/ui/draw/drawNav.js")).addDrawSubtab({ name: "Circular Parabola", entry: window.drawRegistry.circularParabola });
  });
  await page.waitForTimeout(600);
  const handles = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.points.map((p) => [p.x, p.y]));
  const atStart = await handles();
  await page.locator("#action .ctrl-tab[data-tab=standard]").click();
  await page.locator("#tab-draw-translateX").fill("40");
  await page.waitForTimeout(500);
  const shifted = await handles();
  if (shifted.some((p, i) => Math.abs(p[0] - atStart[i][0] - 40) > 0.01 || Math.abs(p[1] - atStart[i][1]) > 0.01)) say("Move X 40 did not translate the handles: " + JSON.stringify(shifted));
  await page.evaluate(async () => (await import("/ui/setUI.js")).setUI("figures"));
  await page.waitForTimeout(600);

  // A rectangle handed over as it is saved: two opposite corners and no points.
  const corners = await page.evaluate(async () => {
    (await import("/ui/figures/figuresNav.js")).openNewFigureTab();
    const id = uiState.figures.activeSubtab;
    (await import("/ui/figures/figureLayers.js")).insertLayer(id, "rectangle", { params: { a: { x: 500, y: 600 }, b: { x: 700, y: 750 }, rotate: 0 } });
    return uiState.figures.tabs[id].instances[0].params.points.map((q) => [q.x, q.y]);
  });
  if (String(corners[0]) !== "500,600" || String(corners[2]) !== "700,750") say("a saved rectangle did not come in at its corners: " + JSON.stringify(corners));

  // Radiate in Draw: two moves, one Undo.
  await page.evaluate(async () => {
    (await import("/ui/setUI.js")).setUI("draw");
    (await import("/ui/draw/drawNav.js")).addDrawSubtab({ name: "Radiate", entry: window.drawRegistry.radiate });
  });
  await page.waitForTimeout(600);
  await page.locator("#action .ctrl-tab[data-tab=standard]").click();
  const firstX = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.points[0].x);
  const x0 = await firstX();
  for (const value of ["40", "80"]) {
    await page.locator("#tab-draw-translateX").dispatchEvent("pointerdown");
    await page.locator("#tab-draw-translateX").fill(value);
    await page.waitForTimeout(1800);
  }
  await page.locator("#drawUndoKey").click();
  await page.waitForTimeout(600);
  if (Math.abs(await firstX() - x0 - 40) > 0.01) say("one Undo on Radiate did not take back one step: " + x0 + " -> " + await firstX());
  await page.evaluate(async () => (await import("/ui/setUI.js")).setUI("figures"));
  await page.waitForTimeout(600);
} // end run
