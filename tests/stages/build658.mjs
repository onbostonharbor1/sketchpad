/* tests/stages/build658.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build658).
   Worklist item 254, the icon bar (Build 658, newGUI, 29 December 2026). Each check is of the property the item names:
     - the bar is outside the canvas: its box and the canvas box do not overlap, and the drawing area starts at the
       top of the canvas container (nothing lies over the canvas)
     - the groups: Move, Weld, Nail, Pan, Place (with captions); then Insert, Template, Sweep, Save, Undo, Redo, Nails; then zoom out,
       zoom in, Fit; each button has a picture
     - the keys are no longer under Commands, and the tool palette and zoom keys no longer float over the canvas
     - a tool button chooses its tool; Place enters Place mode and shows Done; Done leaves it
     - the labels cannot be selected
     - another tab has only the view group
   ------------------------------------------------------------ */

export const title = "Build 658: the icon bar";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build658] " + msg);

  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  await newFigure();
  await page.waitForTimeout(800);

  const seen = await page.evaluate(() => {
    const box = (element) => {
      const r = element.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const visible = (id) => { const e = document.getElementById(id); return !!e && e.offsetParent !== null; };
    const bar       = document.getElementById("iconBar");
    const container = document.getElementById("sketchpad-container");
    const canvas    = document.querySelector("#sketchpad canvas");
    const names = (id) => [...document.querySelectorAll("#" + id + " button")].map((b) => b.id);
    return {
      bar: box(bar), container: box(container), canvas: canvas ? box(canvas) : null,
      tools: names("toolPalette"), actions: names("iconActions"), view: names("canvasViewTools"),
      pictures: [...bar.querySelectorAll("button")].filter((b) => b.offsetParent !== null && !b.querySelector("svg")).map((b) => b.id),
      underCommands: !!document.querySelector("#buttonExtras #figureToolRow"),
      floating: ["toolPalette", "canvasViewTools"].filter((id) => document.getElementById(id).closest("#sketchpad-container")),
      selectable: getComputedStyle(bar).userSelect,
      shown: { move: visible("toolMove"), insert: visible("figureInsertPictures"), zoom: visible("canvasZoomFit") }
    };
  });

  if (seen.bar.right > seen.container.left + 0.5) say("the icon bar overlaps the canvas container: bar right " + seen.bar.right + ", container left " + seen.container.left);
  if (seen.canvas && Math.abs(seen.canvas.top - seen.container.top) > 1) say("the canvas does not start at the top of its container: " + seen.canvas.top + " against " + seen.container.top);
  if (seen.tools.join(",") !== "toolMove,toolWeld,toolNail,toolPan,toolPlace") say("the tools are " + seen.tools.join(", "));
  if (seen.actions.join(",") !== "figureInsertPictures,figureTemplateButton,figureSweepKey,figureSaveKey,figureUndoKey,figureRedoKey,figureNailsKey") say("the action keys are " + seen.actions.join(", "));
  if (seen.view.slice(0, 3).join(",") !== "canvasZoomOut,canvasZoomIn,canvasZoomFit") say("the view keys are " + seen.view.join(", "));
  if (seen.pictures.length) say("buttons with no picture: " + seen.pictures.join(", "));
  if (seen.underCommands) say("the picture keys are still under Commands");
  if (seen.floating.length) say("still floating over the canvas: " + seen.floating.join(", "));
  if (seen.selectable !== "none") say("the bar's labels can be selected (user-select " + seen.selectable + ")");
  if (!seen.shown.move || !seen.shown.insert || !seen.shown.zoom) say("a group is not shown on a figure: " + JSON.stringify(seen.shown));

  // A tool button chooses its tool.
  await page.click("#toolWeld");
  const weld = await page.evaluate(() => uiState.figuresTool);
  if (weld !== "weld") say("the Weld button did not choose Weld: " + weld);
  await page.click("#toolMove");

  // Place and Done.
  await page.click("#toolPlace");
  await page.waitForTimeout(400);
  const placing = await page.evaluate(() => ({ on: uiState.canvasView.place !== null, done: getComputedStyle(document.getElementById("canvasPlaceDone")).display !== "none" }));
  if (!placing.on || !placing.done) say("the Place tool did not enter Place mode with Done shown: " + JSON.stringify(placing));
  await page.click("#canvasPlaceDone");
  await page.waitForTimeout(300);
  const left = await page.evaluate(() => uiState.canvasView.place === null);
  if (!left) say("Done did not leave Place mode");

  // Another tab keeps only the view group.
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  const draw = await page.evaluate(() => ({
    tools:   getComputedStyle(document.getElementById("toolPalette")).display !== "none",
    actions: document.getElementById("iconActions").children.length,
    // The zoom keys show when the drawing area does (Draw's category list has none).
    zoom:    document.getElementById("sketchpad-wrapper").offsetParent === null || document.getElementById("canvasZoomFit").offsetParent !== null
  }));
  if (draw.tools || draw.actions) say("Draw shows figure tools in the icon bar: " + JSON.stringify(draw));
  if (!draw.zoom) say("Draw has no zoom keys in the icon bar");
  await page.click("#figures-tab");
}
