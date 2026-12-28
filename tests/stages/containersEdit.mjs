/* tests/stages/containersEdit.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- containersEdit).
   Containers, stage 5 and 6 (17 December):
     - Enter a container: its contents are the figure on the tab; Leave
       writes the changes back and shows the outer figure as it was
     - undo is per editor: undo inside a container leaves the outer
       figure's steps alone, and the outer undo leaves the inside alone
     - save while inside writes the whole figure (rootFigureOf)
     - nesting: a container inside an open container, entered and left in
       turn (stage 6: there is no cycle to check, since a container is a copy)
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Containers, stages 5 and 6 (editing and nesting)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("containersEdit " + msg);

  await newFigure();
  const r = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { insertContainer, insertLayer } = await import("/ui/figures/figureLayers.js");
    const { enterContainer, leaveContainer, editorDepth, rootFigureOf } = await import("/ui/figures/figureEditors.js");
    const { undoFigure } = await import("/ui/figures/figureUndo.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const line = (y) => ({ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch",
      includeInOutput: true, visible: true, color: "#000000",
      params: { ...structuredClone(window.drawRegistry.drawLine.params),
        pt1: { x: 100, y }, pt2: { x: 200, y }, midpoint: { x: 150, y }, steps: 6, points: [{ x: 100, y }, { x: 200, y }] },
      transform: newTransform() });
    const saved = createEmptyFigure("saved");
    saved.layers.push(line(100)); saved.drawOrder = [0]; saved.activeLayer = 0;

    // The outer figure: one container, holding the saved figure (one line).
    insertContainer(tab, saved, "saved");
    const outerCount = t.figure.layers.length;
    const depth0 = editorDepth(t);

    // Enter it, and add a line inside.
    enterContainer(tab, 0);
    const depthIn = editorDepth(t);
    const insideCountBefore = t.figure.layers.length;
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 100, y: 150 }, pt2: { x: 200, y: 150 }, midpoint: { x: 150, y: 150 }, steps: 6, points: [{ x: 100, y: 150 }, { x: 200, y: 150 }] } });
    const insideCountAfter = t.figure.layers.length;
    const undoInside = undoFigure(tab);                 // undo the inside insert: inside only
    const insideAfterUndo = t.figure.layers.length;
    insertLayer(tab, "drawLine", { params: { ...structuredClone(window.drawRegistry.drawLine.params),
      pt1: { x: 100, y: 180 }, pt2: { x: 200, y: 180 }, midpoint: { x: 150, y: 180 }, steps: 6, points: [{ x: 100, y: 180 }, { x: 200, y: 180 }] } });

    // Save while inside: the whole figure, with the container holding both changes.
    const whole = rootFigureOf(t);
    const wholeOuter = whole.layers.length;
    const wholeInner = whole.layers[0].figure.layers.length;
    const depthStillIn = editorDepth(t);

    // Leave: the outer figure is shown again, and the container holds what was done inside.
    leaveContainer(tab);
    const depthOut = editorDepth(t);
    const outerAfterLeave = t.figure.layers.length;
    const containerInner = t.figure.layers[0].figure.layers.length;

    // Outer undo takes back the visit, which is one step of the outer figure (Build 593); a second removes the container.
    const undoVisit = undoFigure(tab);
    const innerAfterUndoVisit = t.figure.layers[0].figure.layers.length;
    const undoOuter = undoFigure(tab);
    const outerAfterUndo = t.figure.layers.length;

    // Nesting (stage 6): a container inside the saved figure, entered and left.
    const nested = createEmptyFigure("nested");
    nested.layers.push(line(300)); nested.drawOrder = [0]; nested.activeLayer = 0;
    // Redo the outer container so the outer figure holds one again.
    insertContainer(tab, saved, "saved");
    enterContainer(tab, 0);
    insertContainer(tab, nested, "nested");
    enterContainer(tab, 1);
    const depthNested = editorDepth(t);
    const innermostLines = t.figure.layers.length;
    const innermostIsNested = t.figure.name === "nested";
    redrawFigure(tab);
    const c = window.drawCanvas.getContext("2d");
    const d = c.getImageData(95, 295, 110, 10).data;
    // Ink: pixels darker than near-white (the canvas is painted white since Build 503, so every pixel is opaque).
    let ink = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) ink++;
    }
    leaveContainer(tab); leaveContainer(tab);
    const depthBack = editorDepth(t);
    // Build 503: nails come out of containers inside containers, through both transforms. The outer
    // container is turned a quarter and moved; the inner one moved and doubled; inside it, one hidden
    // single-step Line (hidden lines still give nails; excluded ones do not). Then: as a guide it gives
    // a template line, not nails; a design-only container, or an outer one left out of the output,
    // gives none.
    const { nailsOf, templateSegments } = await import("/ui/figures/figureImage.js");
    const outer = t.figure.layers[0];
    const inner = outer.figure.layers[1];
    outer.figure.layers[0].includeInOutput = false;
    outer.transform = { angle: Math.PI / 2, tx: 700, ty: 5 };
    inner.transform = { angle: 0, tx: 10, ty: 20, scale: 2 };
    inner.figure.layers[0].visible = false;
    inner.figure.layers[0].params.steps = 1;
    const nailPlaces = () => nailsOf(t).nails.map((p) => [Math.round(p.x), Math.round(p.y)]).sort();
    const nestedNails = nailPlaces();
    if (JSON.stringify(nestedNails) !== "[[80,215],[80,415]]") throw Error("nested export " + JSON.stringify(nestedNails));

    inner.figure.layers[0].role = "guide";
    const segments = templateSegments(t);
    const guideLine = segments.some(({ a, b }) =>
      Math.round(a.x) === 80 && Math.round(a.y) === 215 && Math.round(b.x) === 80 && Math.round(b.y) === 415);
    if (nailPlaces().length || !guideLine) throw Error("nested guide " + JSON.stringify(segments.slice(0, 3)));
    inner.figure.layers[0].role = "stitch";

    inner.designOnly = true;
    if (nailPlaces().length) throw Error("design-only container exported");
    inner.designOnly = false;
    outer.includeInOutput = false;
    if (nailPlaces().length) throw Error("excluded outer container exported");

    return { outerCount, depth0, depthIn, insideCountBefore, insideCountAfter, undoInside, insideAfterUndo,
             wholeOuter, wholeInner, depthStillIn, depthOut, outerAfterLeave, containerInner, undoOuter,
             outerAfterUndo, undoVisit, innerAfterUndoVisit, depthNested, innermostLines, innermostIsNested, ink, depthBack };
  });

  if (r.outerCount !== 1) say("the outer figure should hold one container, holds " + r.outerCount);
  if (r.depth0 !== 0) say("no editor should be open before entering: depth " + r.depth0);
  if (r.depthIn !== 1) say("entering should open one editor: depth " + r.depthIn);
  if (r.insideCountAfter !== r.insideCountBefore + 1) say("the inside insert did not land inside the container");
  if (!r.undoInside || r.insideAfterUndo !== r.insideCountBefore) say("undo inside did not take back the inside insert: " + JSON.stringify([r.undoInside, r.insideAfterUndo]));
  if (r.wholeOuter !== 1 || r.wholeInner !== r.insideCountBefore + 1) say("save inside did not write the whole figure: " + JSON.stringify([r.wholeOuter, r.wholeInner]));
  if (r.depthStillIn !== 1) say("saving inside closed the editor");
  if (r.depthOut !== 0) say("leaving did not close the editor: depth " + r.depthOut);
  if (r.outerAfterLeave !== 1) say("after leaving the outer figure should hold one container: " + r.outerAfterLeave);
  if (r.containerInner !== r.insideCountBefore + 1) say("leaving did not write the inside changes back into the container: " + r.containerInner);
  if (!r.undoVisit || r.innerAfterUndoVisit !== r.insideCountBefore) say("the outer undo should take back the visit: " + JSON.stringify([r.undoVisit, r.innerAfterUndoVisit]));
  if (!r.undoOuter || r.outerAfterUndo !== 0) say("a second outer undo should remove the container: " + JSON.stringify([r.undoOuter, r.outerAfterUndo]));
  if (r.depthNested !== 2) say("two entered containers should give depth 2: " + r.depthNested);
  if (!r.innermostIsNested || r.innermostLines !== 1) say("the innermost figure is not the nested container: " + JSON.stringify([r.innermostIsNested, r.innermostLines]));
  if (r.ink < 20) say("the nested container's line is not drawn where it belongs: ink " + r.ink);
  if (r.depthBack !== 0) say("leaving both did not return to the outer figure: depth " + r.depthBack);

  return issues;
}
