/* tests/stages/batchDec8.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- batchDec8).
   The 8 December worklist (hand checks in Home > To Do):
     - a layer welded at two places follows both (a Line stretches)
     - crossing marks are grey rings while a button is held
     - "Do not use in Figures" leaves an object out of the Insert lists
     - S6: an open error naming an item puts a badge on its card
     - S18: Animate's frames (frameValues)
     - S11: setting() reads uiState.settings, else the default
   Nothing here writes a repo file: the settings and the flag are set in
   uiState, not through the Node service.
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "8 December worklist";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec8 " + msg);

  /* ---- two-place follow ---- */
  await newFigure();
  const two = await page.evaluate(async () => {
    const { insertLayer, selectLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { chosenLayerCrossings } = await import("/ui/figures/figureMagic.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { propagateAfterChange, snapshotWeldMembers } = await import("/ui/figures/figureWeldMove.js");
    const { scaleTransformAbout } = await import("/draw/drawTransform.js");
    const { refreshPoints } = await import("/ui/figures/figurePoints.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    t.mouseHeld = true;
    insertLayer(tab, "circularParabola");
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 250, y: 330 }, pt2: { x: 470, y: 250 }, midpoint: { x: 360, y: 290 }, numPoints: 7, points: [] } });
    selectLayer(tab, 1);
    const first = chosenLayerCrossings(t)[0];
    weldAtClick(tab, first.x, first.y, 8);
    const rim = chosenLayerCrossings(t).reduce((a, c) => (c.x > a.x ? c : a));
    weldAtClick(tab, rim.x, rim.y, 8);
    const ends0 = JSON.stringify([t.instances[1].params.pt1, t.instances[1].params.pt2]);
    const snap = snapshotWeldMembers(t.figure, 0);
    Object.assign(t.figure.layers[0].transform, scaleTransformAbout(t.figure.layers[0].transform, 300, 300, 1.2));
    refreshPoints(t);
    propagateAfterChange(tab, 0, snap, null);
    // grey rings while held: every crossing untried
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    redrawFigure(tab);
    t.mouseHeld = false;
    return { welds: t.figure.welds.length, apart: unmetWelds(t.figure).size,
             moved: ends0 !== JSON.stringify([t.instances[1].params.pt1, t.instances[1].params.pt2]) };
  });
  if (two.welds !== 2 || two.apart !== 0 || !two.moved) say("two-place follow: the Line should stretch and keep both welds: " + JSON.stringify(two));

  /* ---- Do not use in Figures ---- */
  const flag = await page.evaluate(async () => {
    const { insertableGroups } = await import("/ui/figures/figureLayers.js");
    const has = () => insertableGroups().flatMap((g) => g.objects.map((o) => o.key)).includes("rose");
    const before = has();
    uiState.drawNotes.rose = { notInFigures: true };
    const flagged = has();
    delete uiState.drawNotes.rose;
    return { before, flagged, after: has() };
  });
  if (!flag.before || flag.flagged || !flag.after) say("Do not use in Figures did not hide Rose from Insert: " + JSON.stringify(flag));

  /* ---- S6 badge ---- */
  const badge = await page.evaluate(async () => {
    const { noteOpenError, forgetOpenError, itemOfLine } = await import("/ui/openErrors.js");
    const card = document.createElement("div");
    card.className = "item";
    card.dataset.badgeKey = "draw:rose";
    document.body.appendChild(card);
    noteOpenError("Badge test: pretend", "draw:rose");
    const on = card.classList.contains("has-badge");
    forgetOpenError("Badge test: pretend");
    const off = !card.classList.contains("has-badge");
    card.remove();
    const parsed = itemOfLine("2026-12-08 10:00:00  Draw tab, Rose: x  (ui/draw/drawRunner.js:92; item draw:rose)");
    return { on, off, parsed };
  });
  if (!badge.on || !badge.off || badge.parsed !== "draw:rose") say("badge: " + JSON.stringify(badge));

  /* ---- S18 frames ---- */
  const frames = await page.evaluate(async () => {
    const { frameValues } = await import("/ui/draw/drawAnimate.js");
    return frameValues({ min: 20, max: 400, step: 1 }, 20, 400, 4);
  });
  if (JSON.stringify(frames) !== "[20,147,273,400]") say("Animate frames: " + JSON.stringify(frames));

  /* ---- S11 settings ---- */
  const settings = await page.evaluate(async () => {
    const { setting, applyObjectDefaults } = await import("/ui/settings.js");
    const before = setting("weldReach");
    uiState.settings.weldReach = 55;
    uiState.settings.newSteps  = 33;
    const changed = setting("weldReach");
    const params = applyObjectDefaults({ numSteps: 20, lineWidth: 1 });
    const noRadius = applyObjectDefaults({ numSteps: 20 });
    delete uiState.settings.weldReach;
    delete uiState.settings.newSteps;
    return { before, changed, after: setting("weldReach"), steps: params.numSteps, radius: "radius" in noRadius };
  });
  if (settings.before !== 40 || settings.changed !== 55 || settings.after !== 40 || settings.steps !== 33 || settings.radius) {
    say("settings: " + JSON.stringify(settings));
  }

  for (const i of issues) problems.push("[" + title + "] " + i);
}
