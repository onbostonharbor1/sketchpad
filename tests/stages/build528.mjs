/* tests/stages/build528.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build528).
   Build 528 (22 December), worklist item 43: a template is edited in a subtab of Utilities, with the editing of
   Figures (figureHost.js): the subtab, the layer strip, the tool row and the canvas are there; an insert and
   Undo work; Figures does not list the session; the subtab closes back to the template list.
   Starts on the Figures tab; ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 528: a template edited in a Utilities subtab";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems }) {
  const issues = [];
  const say = (msg) => issues.push("build528 " + msg);

  // The subtab Figures is on now: Categories when run alone, a figure an earlier stage left open in the full run.
  const figuresSubtab = await page.evaluate(() => document.querySelector("#subtabs .active")?.textContent.trim());

  await page.click("#utilities-tab");
  await page.waitForTimeout(600);
  const tabId = await page.evaluate(async () => {
    const { openSavedFigure } = await import("/ui/figures/figuresSave.js");
    return await openSavedFigure("test", "test.json", "templates", "utilities");
  });
  await page.waitForTimeout(800);
  if (!tabId) { say("the template did not open"); for (const i of issues) problems.push(i); return; }

  const look = () => page.evaluate(() => ({
    tab:     uiState.activeTab,
    labels:  [...document.querySelectorAll("#subtabs button")].map((b) => b.textContent.trim()),
    active:  document.querySelector("#subtabs .active")?.textContent.trim(),
    rows:    document.querySelectorAll("#figure-sidebar .figure-layer-row").length,
    tools:   !!document.getElementById("figureToolRow") && document.getElementById("figureToolRow").offsetParent !== null,
    canvas:  window.drawCanvas.offsetParent !== null,
    layers:  Object.values(uiState.figures.tabs).find((t) => t.host === "utilities")?.figure.layers.filter((l) => !l.deleted).length
  }));

  let s = await look();
  if (s.tab !== "utilities" || !s.labels.some((l) => l.startsWith("T test")) || !s.active?.startsWith("T test")) say("no editor subtab in Utilities: " + JSON.stringify(s.labels));
  if (s.rows < 1 || !s.tools || !s.canvas) say("the editor is missing its strip, tool row or canvas: " + JSON.stringify(s));

  // An insert from the caption, and Undo.
  const before = s.layers;
  await page.click("#figureInsert_drawLine");
  await page.waitForTimeout(400);
  s = await look();
  if (s.layers !== before + 1) say("the Line button inserted " + (s.layers - before) + " layers");
  await page.click("#figureUndoKey");
  await page.waitForTimeout(400);
  s = await look();
  if (s.layers !== before) say("Undo did not take the insert back: " + s.layers + " layers, not " + before);

  // Another Utilities subtab, then back.
  await page.locator("#subtabs button", { hasText: "Tools" }).click();
  await page.waitForTimeout(500);
  s = await look();
  if (s.tools || s.canvas) say("the editor's tools stayed on screen in another Utilities subtab");
  await page.locator("#subtabs button", { hasText: "T test" }).click();
  await page.waitForTimeout(600);
  s = await look();
  if (s.rows < 1) say("the editor did not come back");

  // Figures does not list it, and has its own subtab again.
  await page.click("#figures-tab");
  await page.waitForTimeout(600);
  s = await look();
  if (s.labels.some((l) => l.startsWith("T test"))) say("Figures lists the Utilities editor session");
  if (s.active !== figuresSubtab) say("Figures did not come back to its own subtab " + JSON.stringify(figuresSubtab) + ": " + s.active);

  // Close from Utilities: back to the Templates list.
  await page.click("#utilities-tab");
  await page.waitForTimeout(600);
  await page.evaluate(async (id) => {
    const { closeTab } = await import("/ui/figures/figuresNav.js");
    closeTab(id, { force: true });
  }, tabId);
  await page.waitForTimeout(800);
  s = await look();
  if (s.labels.some((l) => l.startsWith("T test")) || s.active !== "Templates") say("closing the editor did not return to Templates: " + JSON.stringify(s.labels) + " " + s.active);

  await page.click("#figures-tab");
  await page.waitForTimeout(500);
  for (const i of issues) problems.push(i);
} // end run
