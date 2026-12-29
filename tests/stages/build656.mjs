/* tests/stages/build656.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build656).
   newGUI, worklist items 235 to 242 (29 December 2026): the strip under the tabs runs to the right border;
   Undo and Redo are pictures (no words); there is no Search commands box (Ctrl+K still opens the search);
   the Library pane is gone from the left column; the controls are in the left column; the Weld tab is the
   fourth control tab and holds the welds summary, the selected weld and the Show button. Starts and ends on Figures.
   ------------------------------------------------------------ */

export const title = "newGUI: strip, icons, no search box, Weld tab (items 235 to 242)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build656 " + msg);
  await newFigure();
  await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    insertLayer(uiState.figures.activeSubtab, "drawLine");
  });
  await page.waitForTimeout(500);

  const seen = await page.evaluate(() => {
    const bar = document.getElementById("tabs").getBoundingClientRect();
    const strip = getComputedStyle(document.getElementById("tabs"), "::after");
    return {
      barRight: Math.round(bar.right),
      windowWidth: document.documentElement.clientWidth,
      stripLeft: strip.left, stripRight: strip.right,
      undoWords: document.getElementById("undoButton").textContent.trim(),
      undoPicture: !!document.querySelector("#undoButton svg"),
      redoPicture: !!document.querySelector("#redoButton svg"),
      searchBox: !!document.getElementById("topSearch"),
      libraryPane: !!document.getElementById("libraryPane"),
      controlsLeft: document.getElementById("action").closest("#control") !== null && document.getElementById("interface-controls").closest("#control") !== null,
      tabs: [...document.querySelectorAll(".ctrl-tab")].map((b) => b.textContent),
      weldInTab: !!document.querySelector('.ctrl-panel[data-tab="weld"] #weldInfo'),
      inspectorWelds: !!document.querySelector("#inspector #weldPanel, #inspector #inspectorWeldsToggle")
    };
  });
  if (Math.abs(seen.barRight - seen.windowWidth) > 20) say("the tab bar does not reach the right border: " + seen.barRight + " of " + seen.windowWidth);
  if (seen.stripLeft !== "0px" || seen.stripRight !== "0px") say("the strip is not full width: " + seen.stripLeft + " " + seen.stripRight);
  if (seen.undoWords !== "" || !seen.undoPicture || !seen.redoPicture) say("Undo and Redo should be pictures: " + JSON.stringify(seen));
  if (seen.searchBox) say("the Search commands box is still there");
  if (seen.libraryPane) say("the Library pane is still in the left column");
  if (!seen.controlsLeft) say("the controls are not in the left column");
  if (JSON.stringify(seen.tabs) !== '["Standard","Shape","Vary","Weld"]') say("control tabs: " + JSON.stringify(seen.tabs));
  if (!seen.weldInTab || seen.inspectorWelds) say("the welds are not in the Weld tab only: " + JSON.stringify(seen));

  await page.keyboard.press("Control+k");
  await page.waitForTimeout(300);
  const search = await page.evaluate(() => getComputedStyle(document.getElementById("commandInput")).display !== "none" &&
    document.getElementById("commandInput").offsetParent !== null);
  if (!search) say("Ctrl+K did not open the command search");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);

  await page.click(".ctrl-tab[data-tab=weld]");
  await page.waitForTimeout(300);
  const weld = await page.evaluate(() => ({
    summary: document.getElementById("weldSummary").textContent,
    selected: document.getElementById("weldSelected").textContent,
    shown: getComputedStyle(document.querySelector('.ctrl-panel[data-tab="weld"]')).display !== "none"
  }));
  if (!weld.shown) say("the Weld tab does not show");
  if (!/^0 welds · 0 broken · 0 pinned$/.test(weld.summary)) say("the weld summary: " + weld.summary);
  if (!/^No weld selected/.test(weld.selected)) say("the selected weld line: " + weld.selected);
  await page.click("#inspectorWeldsToggle");
  await page.waitForTimeout(300);
  const listShown = await page.evaluate(() => getComputedStyle(document.getElementById("weldPanel")).display !== "none");
  if (!listShown) say("Show did not open the welds list");
  await page.click("#inspectorWeldsToggle");
  await page.click(".ctrl-tab[data-tab=standard]");

  problems.push(...issues);
  return issues;
}
