/* tests/stages/insertPanel.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- insertPanel).
   The Library panel the Insert key opens (newGUI, worklist items 238 to 240; before, worklist item 2 of 19 December):
   the panel lists the groups, Shapes first; the pictures of a group show in the flyout beside it, at the size the
   Categories tab uses (uiState.thumbnails.size), with no large preview; the old side panel (#offcanvasPanel) is not used;
   the panel goes after an insert, and also on Escape and on a click outside it. Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Library panel: groups, flyout pictures at the Categories size, closes (worklist 238 to 240)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("insertPanel " + msg);
  const open = () => page.evaluate(() => ({
    panel: document.getElementById("libraryPanel").style.display !== "none",
    flyout: document.getElementById("libraryFlyout").style.display !== "none"
  }));

  await newFigure();
  await page.click("#figureInsertPictures");
  await page.waitForTimeout(300);
  let s = await open();
  if (!s.panel || s.flyout) say("the Insert key should open the panel alone: " + JSON.stringify(s));
  const labels = await page.locator("#libraryPanel .library-label").allTextContents();
  if (!labels[0] || !labels[0].startsWith("Shapes")) say("Shapes should be the first group: " + JSON.stringify(labels));

  await page.locator("#libraryPanel .library-label").first().hover();
  await page.waitForTimeout(700);
  s = await open();
  if (!s.flyout) say("holding the mouse over a label should show its pictures");
  const seen = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const img = document.querySelector("#libraryFlyout .insert-cell img");
    return {
      preview: !!document.getElementById("insertPreview"),
      cells: document.querySelectorAll("#libraryFlyout .insert-cell").length,
      imgWidth: img ? img.width : null,
      categorySize: uiState.thumbnails.size,
      offcanvas: document.getElementById("offcanvasPanel").classList.contains("show")
    };
  });
  if (seen.preview) say("the large preview (#insertPreview) is back");
  if (seen.cells === 0) say("the flyout shows no pictures");
  if (seen.imgWidth !== seen.categorySize) say("pictures are " + seen.imgWidth + " px, the Categories size is " + seen.categorySize + " px");
  if (seen.offcanvas) say("the old side panel opened");

  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  s = await open();
  if (s.panel || s.flyout) say("Escape should close the panel and the flyout: " + JSON.stringify(s));

  await page.click("#figureInsertPictures");
  await page.waitForTimeout(300);
  await page.mouse.click(700, 500);
  await page.waitForTimeout(200);
  s = await open();
  if (s.panel) say("a click outside should close the panel");

  await page.click("#figureInsertPictures");
  await page.waitForTimeout(300);
  await page.locator("#libraryPanel .library-label").first().click();
  await page.waitForTimeout(300);
  await page.locator("#libraryFlyout .insert-cell").first().click();
  await page.waitForTimeout(500);
  s = await open();
  const layers = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.length);
  if (layers !== 1) say("a picture should insert one layer: " + layers);
  if (s.panel || s.flyout) say("the panel should be gone after an insert: " + JSON.stringify(s));

  for (const i of issues) problems.push("[insertPanel] " + i);
}

// end insertPanel.mjs
