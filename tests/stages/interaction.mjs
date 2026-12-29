/* tests/stages/interaction.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- interaction).
   Phase A4, the Figures interaction redo (PHASES.md "Phase A4"):
     - no Points Mode checkbox
     - template layers show as letters, after the numbered layers
     - the chosen layer's crossings are worked out
     - the small plus over a nail; a click on a nail of another layer
       marks a green point and chooses that layer
     - arrow keys and dragging move a green point along its line;
       Delete removes it
     - right-click at a crossing: the top layer stays, the other
       shifts so its nail lands on the weld point
     - dragging the weld point slides it along the line the drag
       follows; the other layer follows
     - two layers welded at two places (S37): a join, a slide or a
       drag that a shift would spoil bends an arm about its held end
       instead; a join that cannot bend is refused
     - a press on another layer's handle chooses that layer and drags
     - a weld is selected by a click and removed with Delete
     - right-click on empty canvas explains, and changes nothing
   ------------------------------------------------------------ */

export const title = "Phase A4 interaction";

/* run: t is { page, problems, newFigure, plainParabola } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("A4 " + msg);

  // Canvas pixels to page pixels.
  const at = async (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);
  const click = async (x, y, opts = {}) => { const p = await at(x, y); await page.mouse.click(p[0], p[1], opts); await page.waitForTimeout(200); };
  const pull  = async (x0, y0, x1, y1) => {
    const a = await at(x0, y0), b = await at(x1, y1);
    await page.mouse.move(...a); await page.mouse.down();
    await page.mouse.move(...b, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(250);
  };
  // A Parabola from its first end, corner and second end (its handles come from these).
  const parabola = (a, corner, b) => page.evaluate(async ([a, corner, b]) => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "parabola", { params: { ...structuredClone(window.drawRegistry.parabola.params),
      line1_pt1: a, line1_pt2: corner, line2_pt1: { ...corner }, line2_pt2: b, points: [],
      steps: 20, truncate: 0, shorten: 0 } });       // set, not taken from the registry, which other stages may have changed
  }, [a, corner, b]);
  const state = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab], f = t.figure;
    return {
      active:  f.activeLayer,
      selected: t.selectedPoint,
      points:  f.points.map((p) => ({ n: p.n, layer: p.layer, kind: p.kind, arm: p.arm, t: p.t, x: p.x, y: p.y })),
      welds:   (f.welds || []).map((w) => w.members.map((m) => m.layer)),
      tx:      f.layers.map((l) => [l.transform.tx, l.transform.ty]),
      note:    document.querySelector("#figureWeldNotice .figureWeldNoticeText")?.textContent || ""
    };
  });
  const near = (a, b, tol = 0.6) => Math.abs(a - b) <= tol;

  await newFigure();

  // No Points Mode checkbox any more.
  if (await page.locator("#figureModeCheck").count()) say("the Points Mode checkbox is still there");

  // Two parabolas (20 steps each). P1 (layer 0): arm1 along y = 400, x 100..500,
  // nails every 20 (its middle handle at 300); arm2 down x = 500, y 400..700,
  // nails every 15. P2 (layer 1): arm1 down x = 303, y 200..600, nails every 20;
  // arm2 along y = 600, x 303..703, nails every 20. They cross at (303, 400)
  // and at (500, 600).
  await parabola({ x: 100, y: 400 }, { x: 500, y: 400 }, { x: 500, y: 700 });
  await parabola({ x: 303, y: 200 }, { x: 303, y: 600 }, { x: 703, y: 600 });
  await page.waitForTimeout(300);

  // Template layers: a template Line is shown as "a", after the numbers.
  await page.evaluate(async () => {
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    insertTemplate(uiState.figures.activeSubtab, "artifact:templateLine");
  });
  await page.waitForTimeout(300);
  // With names shown (the default since Build 507) a sealed template's ■ is the bright mark at the end of its row.
  const strip = await page.evaluate(() => [...document.querySelectorAll("#figure-sidebar .figure-layer-number")].map((e) => e.textContent));
  if (JSON.stringify(strip) !== JSON.stringify(["1", "2", "a"])) say("strip labels " + JSON.stringify(strip));
  const sealedMark = await page.evaluate(() =>
    !!document.querySelector('#figure-sidebar .figure-layer-row[data-layer="2"] .figure-layer-mark.on[aria-label^="Sealed"]'));
  if (!sealedMark) say("the template row's Sealed mark is not on");
  // Delete it (no question asked: undo brings it back), and choose layer 2 again.
  await page.evaluate(async () => {
    const { deleteLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    deleteLayer(uiState.figures.activeSubtab);
    selectLayer(uiState.figures.activeSubtab, 1);
  });
  await page.waitForTimeout(300);

  // Crossings of the chosen layer (2) with layer 1.
  const crossings = await page.evaluate(async () => {
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    return chosenLayerCrossings(uiState.figures.tabs[uiState.figures.activeSubtab]).map((c) => [Math.round(c.x), Math.round(c.y)]);
  });
  const hasCross = (x, y) => crossings.some((c) => Math.abs(c[0] - x) <= 1 && Math.abs(c[1] - y) <= 1);
  if (!hasCross(303, 400) || !hasCross(500, 600)) say("crossings " + JSON.stringify(crossings));

  // The small plus over a nail of layer 1 (at (260, 400)), on the nodes canvas.
  const p260 = await at(261, 401);
  await page.mouse.move(p260[0], p260[1]);
  await page.waitForTimeout(150);
  const plusShown = await page.evaluate(() => {
    const c = document.getElementById("nodes-layer");
    const px = c.getContext("2d").getImageData(260, 400, 1, 1).data;
    return px[3] > 0;
  });
  if (!plusShown) say("no plus over the nail at (260, 400)");

  // A click on that nail: a green point on layer 1, selected; layer 1 chosen.
  await click(261, 401);
  let s = await state();
  const green = s.points.find((p) => p.layer === 0 && p.kind === "anchored");
  if (!green || !near(green.x, 260) || !near(green.y, 400)) say("green point not made at (260, 400): " + JSON.stringify(s.points));
  if (s.active !== 0) say("clicking layer 1's nail did not choose it: active " + s.active);
  if (!green || s.selected !== green.n) say("the new green point is not selected");

  // Arrow right: one nail along (to 280); Shift+arrow left: ten back, stopping at
  // the line's end (100).
  await page.keyboard.press("ArrowRight"); await page.waitForTimeout(150);
  s = await state();
  let g = s.points.find((p) => p.n === green.n);
  if (!g || !near(g.x, 280)) say("arrow right did not step to (280, 400): " + JSON.stringify(g));
  await page.keyboard.press("Shift+ArrowLeft"); await page.waitForTimeout(150);
  g = (await state()).points.find((p) => p.n === green.n);
  if (!g || !near(g.x, 100)) say("Shift+arrow left did not stop at the end (100): " + JSON.stringify(g));

  // Drag it along its line to about (395, 403): it lands on the nail at 400.
  // The green point is first moved off the arm's end: at (100, 400) a press
  // lands on the arm's handle, and a handle takes precedence (15 December).
  await page.keyboard.press("ArrowRight"); await page.waitForTimeout(150);
  await pull(120, 400, 395, 403);
  g = (await state()).points.find((p) => p.n === green.n);
  if (!g || !near(g.x, 400) || !near(g.y, 400)) say("drag did not slide the green point to (400, 400): " + JSON.stringify(g));

  // Delete removes it.
  await click(400, 400);
  await page.keyboard.press("Delete"); await page.waitForTimeout(150);
  s = await state();
  if (s.points.some((p) => p.n === green.n)) say("Delete did not remove the green point");

  // Right-click at the first crossing with layer 2 chosen: layer 2 stays; layer 1's
  // nail at (300, 400) comes to layer 2's nail at (303, 400) by shifting layer 1.
  await page.evaluate(async () => { const { selectLayer } = await import("/ui/figures/figureLayers.js"); selectLayer(uiState.figures.activeSubtab, 1); });
  await page.waitForTimeout(200);
  // Just outside the purple mark exercises the nearest-nail join, including its bend.
  await click(297, 400, { button: "right" });
  s = await state();
  if (s.welds.length !== 1) say("right-click at (303, 400) made " + s.welds.length + " welds; note: " + s.note);
  if (!near(s.tx[0][0], 3) || !near(s.tx[0][1], 0)) say("layer 1 did not shift by (3, 0): " + JSON.stringify(s.tx[0]));
  if (!near(s.tx[1][0], 0) || !near(s.tx[1][1], 0)) say("layer 2 moved: " + JSON.stringify(s.tx[1]));
  if (!/Welded/.test(s.note)) say("weld note: " + s.note);

  // The second crossing (S37, bend before refusing): layer 1's arm2 is now at
  // x = 503 with nails every 15 from y = 400. Shifting layer 1 would pull the
  // first weld apart, so its arm2 bends instead: the corner is held, so the far
  // end moves. Of the nails near (503, 600) the one at 595 (t = 13/20) moves it
  // least, to y = 400 + 200 / 0.65 = 707.69.
  const params = (li) => page.evaluate((li) => structuredClone(uiState.figures.tabs[uiState.figures.activeSubtab].instances[li].params), li);
  const apart  = () => page.evaluate(async () => {
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    return unmetWelds(uiState.figures.tabs[uiState.figures.activeSubtab].figure).size;
  });
  const before2 = await state();
  await click(497, 600, { button: "right" });
  s = await state();
  let p1 = await params(0);
  if (s.welds.length !== 2) say("the second join did not bend and weld: " + JSON.stringify(s.welds) + " note: " + s.note);
  if (JSON.stringify(s.tx) !== JSON.stringify(before2.tx)) say("the bending join shifted a layer: " + JSON.stringify(s.tx));
  if (!near(p1.line2_pt2.x, 500) || !near(p1.line2_pt2.y, 707.69)) say("layer 1's far end did not bend to (500, 707.69): " + JSON.stringify(p1.line2_pt2));
  if (!near(p1.line1_pt2.x, 500) || !near(p1.line1_pt2.y, 400)) say("layer 1's corner moved: " + JSON.stringify(p1.line1_pt2));
  if (!/Welded/.test(s.note)) say("bending join note: " + s.note);

  // Slide the first weld along layer 1's line (horizontal) to the nail nearest
  // (345, 402), x = 343. Layer 2 is welded at two places, so instead of following
  // whole it bends its arm1 about its corner, held at (303, 600) by arm2's weld: its
  // first end goes from (303, 200) to (383, 200) (2 x (343, 400) - (303, 600)).
  // No layer shifts, and both welds stay whole.
  // 14 December: only Alt-drag slides a weld; a plain drag moves its points together.
  await page.keyboard.down("Alt");
  await pull(303, 400, 345, 402);
  await page.keyboard.up("Alt");
  s = await state();
  const p2 = await params(1);
  if (JSON.stringify(s.tx) !== JSON.stringify(before2.tx)) say("the slide shifted a layer: " + JSON.stringify(s.tx));
  if (!near(p2.line1_pt1.x, 383) || !near(p2.line1_pt1.y, 200)) say("layer 2's arm1 did not bend to (383, 200): " + JSON.stringify(p2.line1_pt1));
  if (await apart()) say("the slide left a weld apart");
  const weldPt = s.points.find((p) => p.layer === 1 && p.arm === "arm1");
  if (!weldPt || !near(weldPt.x, 343) || !near(weldPt.y, 400)) say("weld point not at (343, 400): " + JSON.stringify(weldPt));

  // A press on a handle of the other layer chooses it and drags: choose layer 1,
  // then drag layer 2's far end (703, 600) down 50. The second weld, half way
  // along that arm, moves down 25; layer 1 bends its arm2 again (far end to
  // y = 400 + 225 / 0.65 = 746.15) instead of shifting.
  await page.evaluate(async () => { const { selectLayer } = await import("/ui/figures/figureLayers.js"); selectLayer(uiState.figures.activeSubtab, 0); });
  await page.waitForTimeout(200);
  const endBefore = (await params(1)).points[4];
  await pull(703, 600, 703, 650);
  s = await state();
  const endAfter = (await params(1)).points[4];
  p1 = await params(0);
  if (s.active !== 1) say("pressing layer 2's handle did not choose layer 2: active " + s.active);
  if (!(Math.abs(endAfter.y - endBefore.y - 50) < 2)) say("the other layer's handle did not drag: " + JSON.stringify([endBefore, endAfter]));
  if (JSON.stringify(s.tx) !== JSON.stringify(before2.tx)) say("the drag shifted a layer: " + JSON.stringify(s.tx));
  if (!(Math.abs(p1.line2_pt2.y - 746.15) < 2)) say("layer 1's arm2 did not bend with the drag: " + JSON.stringify(p1.line2_pt2));
  if (await apart()) say("the drag left a weld apart");

  // Click a weld disc to select it; Delete removes that weld and its points.
  // Then the other one.
  for (const left of [1, 0]) {
    const wp = (await state()).points.find((p) => p.layer === 1 && p.kind === "anchored");   // a weld point on layer 2
    if (!wp) { say("no weld point left to select: " + JSON.stringify(await state())); break; }
    await click(wp.x, wp.y);
    s = await state();
    if (s.selected === null) say("clicking the weld disc did not select it");
    if (!/Weld: layers/.test(s.note)) say("selected weld note: " + s.note);
    await page.keyboard.press("Delete"); await page.waitForTimeout(200);
    s = await state();
    if (s.welds.length !== left) say("Delete left " + JSON.stringify({ welds: s.welds, points: s.points.length }));
  }
  if (s.points.length !== 0) say("points left after deleting both welds: " + s.points.length);

  // Right-click on empty canvas: a message, no change.
  await click(420, 60, { button: "right" });
  s = await state();
  if (!/Nothing to weld/.test(s.note) || s.welds.length !== 0) say("empty right-click: " + s.note);

  // S37 and the second 7 December batch: layer 2's arm1 runs diagonally (300,
  // 300) to (600, 600), crossing layer 1's arm1 at (400, 400) and its arm2 at
  // (500, 500). Weld the first crossing (layer 2 shifts by (-5, -5)), then
  // right-click the second. Layer 2 cannot come: its arm would have to bend
  // about the first weld with its corner held. Until 7 December that was
  // refused; now each layer is tried as the one that stays, so layer 2 stays
  // and layer 1's arm2 bends about its corner to meet it. Both welds hold and
  // layer 2 does not change.
  await newFigure();
  await parabola({ x: 100, y: 400 }, { x: 500, y: 400 }, { x: 500, y: 700 });
  await parabola({ x: 300, y: 300 }, { x: 600, y: 600 }, { x: 800, y: 600 });
  await page.evaluate(async () => { const { selectLayer } = await import("/ui/figures/figureLayers.js"); selectLayer(uiState.figures.activeSubtab, 0); });
  await page.waitForTimeout(300);
  await click(400, 400, { button: "right" });
  s = await state();
  if (s.welds.length !== 1) say("diagonal: the first join failed: " + s.note);
  const before3 = await state();
  const p3 = await params(1);
  await click(500, 500, { button: "right" });
  s = await state();
  if (s.welds.length !== 2 || !/^Welded/.test(s.note)) say("diagonal: the second join did not weld by bending layer 1: " + JSON.stringify(s.welds) + " " + s.note);
  if (JSON.stringify(s.tx) !== JSON.stringify(before3.tx)) say("diagonal: the join shifted a layer: " + JSON.stringify(s.tx));
  if (JSON.stringify(await params(1)) !== JSON.stringify(p3)) say("diagonal: the join changed layer 2, which should have stayed");
  if (await apart()) say("diagonal: a weld came apart");

  for (const i of issues) problems.push("[interaction] " + i);
}
