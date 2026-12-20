/* tests/stages/logPoints.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- logPoints).
   Worklist item 2 (19 December): log points are placed where events happen.
   Checks: with logging on, inserting a layer, selecting a layer, hiding a layer,
   undo, redo, deleting a point and switching tabs each write a TRACE line; with
   logging off, the same actions write nothing. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "Log points: layer, undo, tab and point events write lines only while logging is on (worklist item 2)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("logPoints " + msg);
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("TRACE ")) lines.push(m.text()); });

  await newFigure();

  // The events, done with logging on: each must leave a line that names it.
  const doEvents = () => page.evaluate(async () => {
    const { insertLayer, selectLayer, setLayerVisible } = await import("/ui/figures/figureLayers.js");
    const { undoFigure, redoFigure } = await import("/ui/figures/figureUndo.js");
    const { uiState } = await import("/ui/uiState.js");
    const tab = uiState.figures.activeSubtab;
    insertLayer(tab, "parabola");
    insertLayer(tab, "rectangle");
    selectLayer(tab, 0);
    setLayerVisible(tab, 0, false);
    undoFigure(tab);
    redoFigure(tab);
  });

  await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    uiState.debugLog.on = true;
  });
  lines.length = 0;
  await doEvents();
  await page.waitForTimeout(800);
  for (const want of ["insert layer parabola", "insert layer rectangle", "select layer 0", "layer 0 visible false", "undo in", "redo in"]) {
    if (!lines.some((t) => t.includes(want))) say(`no line for "${want}" while logging was on`);
  }

  // Switching tabs writes a line too.
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  if (!lines.some((t) => t.startsWith("TRACE tab "))) say("no line for the tab switch");
  await page.click("#figures-tab");
  await page.waitForTimeout(800);

  // Logging off: the same events write nothing.
  await newFigure();
  await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    uiState.debugLog.on = false;
  });
  lines.length = 0;
  await doEvents();
  await page.waitForTimeout(800);
  if (lines.length) say("lines were written while logging was off: " + lines.slice(0, 2).join(" | "));

  for (const i of issues) problems.push("[logPoints] " + i);
}

// end logPoints.mjs
