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
       follows; the other layer follows whole
     - two layers welded at two places: a join or slide that would
       pull a weld apart is refused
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
      numSteps: 20, truncate: 0, shorten: 0 } });       // set, not taken from the registry, which other stages may have changed
  }, [a, corner, b]);
  const state = () => page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab], f = t.figure;
    return {
      active:  f.activeLayer,
      selected: t.selectedPoint,
      points:  f.points.map((p) => ({ n: p.n, layer: p.layer, kind: p.kind, arm: p.arm, t: p.t, x: p.x, y: p.y })),
      welds:   (f.welds || []).map((w) => w.members.map((m) => m.layer)),
      tx:      f.layers.map((l) => [l.transform.tx, l.transform.ty]),
      note:    document.getElementById("figureWeldNotice")?.textContent || ""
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

  // Template layers: a scaffold Line is shown as "a", after the numbers.
  await page.evaluate(async () => {
    const { insertTemplate } = await import("/ui/figures/figureTemplates.js");
    insertTemplate(uiState.figures.activeSubtab, "artifact:scaffoldLine");
  });
  await page.waitForTimeout(300);
  const strip = await page.evaluate(() => [...document.querySelectorAll("#figure-sidebar .figure-layer-number")].map((e) => e.textContent));
  if (JSON.stringify(strip) !== JSON.stringify(["1", "2", "a"])) say("strip labels " + JSON.stringify(strip));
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
  await pull(100, 400, 395, 403);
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
  await click(303, 400, { button: "right" });
  s = await state();
  if (s.welds.length !== 1) say("right-click at (303, 400) made " + s.welds.length + " welds; note: " + s.note);
  if (!near(s.tx[0][0], 3) || !near(s.tx[0][1], 0)) say("layer 1 did not shift by (3, 0): " + JSON.stringify(s.tx[0]));
  if (!near(s.tx[1][0], 0) || !near(s.tx[1][1], 0)) say("layer 2 moved: " + JSON.stringify(s.tx[1]));
  if (!/Welded/.test(s.note)) say("weld note: " + s.note);

  // The second crossing: layer 1's arm2 is now at x = 503 with nails every 15 from
  // y = 400, so its nearest nail to (503, 600) is at 595: joining would shift layer 1
  // down 5 and pull the first weld apart. Refused, and nothing changes.
  const before2 = await state();
  await click(503, 600, { button: "right" });
  s = await state();
  if (s.welds.length !== 1) say("the second join was not refused: " + JSON.stringify(s.welds));
  if (JSON.stringify(s.tx) !== JSON.stringify(before2.tx)) say("the refused join moved something: " + JSON.stringify(s.tx));
  if (!/pull another weld apart/.test(s.note)) {
    const why = await page.evaluate(() => { const t = uiState.figures.tabs[uiState.figures.activeSubtab];
      return { canvas: [window.drawCanvas.width, window.drawCanvas.height], hit: uiState.figures.hitRadius,
               arms: t.instances.map((i) => (i.infrastructure ? i.infrastructure() : []).map((a) => [a.id, a.steps, a.from, a.to, a.a, a.b])),
               welds: t.figure.welds, points: t.figure.points.map((p) => [p.n, p.layer, p.kind, p.arm, p.t, Math.round(p.x), Math.round(p.y)]) }; });
    say("refusal note: " + s.note + " " + JSON.stringify(why));
  }

  // Slide the weld along layer 1's line (horizontal): to the nail nearest (345, 402),
  // x = 343. Layer 1 stays; layer 2 follows whole, by (40, 0).
  await pull(303, 400, 345, 402);
  s = await state();
  const weldPt = s.points.find((p) => p.layer === 1);
  if (!near(s.tx[1][0], 40) || !near(s.tx[1][1], 0)) say("layer 2 did not follow the slide by (40, 0): " + JSON.stringify(s.tx[1]));
  if (!near(s.tx[0][0], 3)) say("layer 1 moved during its own slide: " + JSON.stringify(s.tx[0]));
  if (!weldPt || !near(weldPt.x, 343) || !near(weldPt.y, 400)) say("weld point not at (343, 400): " + JSON.stringify(weldPt));

  // Slide it down layer 2's line (vertical) one nail: layer 1 shifts down 20.
  await pull(343, 400, 344, 421);
  s = await state();
  if (!near(s.tx[0][1], 20) || !near(s.tx[1][0], 40)) say("vertical slide: " + JSON.stringify(s.tx));

  // A press on a handle of the other layer chooses it and drags: choose layer 1,
  // then drag layer 2's far end, now at (703 + 40, 600).
  await page.evaluate(async () => { const { selectLayer } = await import("/ui/figures/figureLayers.js"); selectLayer(uiState.figures.activeSubtab, 0); });
  await page.waitForTimeout(200);
  const endBefore = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].instances[1].params.points[4]);
  await pull(743, 600, 743, 650);
  s = await state();
  const endAfter = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].instances[1].params.points[4]);
  if (s.active !== 1) say("pressing layer 2's handle did not choose layer 2: active " + s.active);
  if (!(Math.abs(endAfter.y - endBefore.y - 50) < 2)) say("the other layer's handle did not drag: " + JSON.stringify([endBefore, endAfter]));

  // Click the weld disc to select it; Delete removes the weld and its points.
  const wp = (await state()).points.find((p) => p.layer === 1);
  if (!wp) { say("no weld point left to select: " + JSON.stringify(await state())); for (const i of issues) problems.push("[interaction] " + i); return; }
  await click(wp.x, wp.y);
  s = await state();
  if (s.selected === null) say("clicking the weld disc did not select it");
  if (!/Weld: layers/.test(s.note)) say("selected weld note: " + s.note);
  await page.keyboard.press("Delete"); await page.waitForTimeout(200);
  s = await state();
  if (s.welds.length !== 0 || s.points.length !== 0) say("Delete left " + JSON.stringify({ welds: s.welds, points: s.points.length }));

  // Right-click on empty canvas: a message, no change.
  await click(60, 60, { button: "right" });
  s = await state();
  if (!/Nothing to weld/.test(s.note) || s.welds.length !== 0) say("empty right-click: " + s.note);

  for (const i of issues) problems.push("[interaction] " + i);
}
