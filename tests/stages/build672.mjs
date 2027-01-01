/* tests/stages/build672.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build672).
   Worklist item 273 (Barry, 31 December 2026, Build 672, newGUI): the Template key opens the same panel as the Insert key:
   a label for each group, the group's pictures beside the panel, a click inserts and closes.
   ------------------------------------------------------------ */

export const title = "Build 672: the Template key shows its pictures as Insert does";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const say = (msg) => problems.push("[build672] " + msg);
  await newFigure();
  const open = () => page.evaluate(() => getComputedStyle(document.getElementById("libraryPanel")).display !== "none");
  const heading = () => page.evaluate(() => document.querySelector("#libraryPanel .library-heading")?.textContent || "");

  await page.click("#figureTemplateButton");
  await page.waitForTimeout(600);
  if (!(await open())) say("the Template key did not open the library panel");
  if (!/TEMPLATE/.test(await heading())) say("the panel heading is \"" + (await heading()) + "\", expected INSERT A TEMPLATE");
  const labels = await page.evaluate(() => [...document.querySelectorAll("#libraryPanel .library-label")].map((l) => l.textContent.replace(/\s*\u25B8$/, "").trim()));
  if (!labels.includes("Guides") || !labels.includes("Artifacts")) say("the groups are " + JSON.stringify(labels));

  await page.locator("#libraryPanel .library-label", { hasText: "Artifacts" }).hover();
  await page.waitForTimeout(500);
  const cells = await page.evaluate(() => [...document.querySelectorAll("#libraryFlyout button.insert-cell")].map((b) => ({
    name: b.getAttribute("aria-label"), picture: !!b.querySelector("img") })));
  if (cells.length < 5) say("the Artifacts flyout shows " + cells.length + " cells");
  if (!cells.some((c) => c.picture)) say("no cell of the Artifacts flyout has a picture");

  // Pressing Insert while the Template panel is open changes the panel to Insert's.
  await page.click("#figureInsertPictures");
  await page.waitForTimeout(400);
  if (!/OBJECT/.test(await heading())) say("Insert did not take the panel over from Template: " + (await heading()));
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(600);
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(400);
  if (await open()) say("a second press of the Template key did not close the panel");

  // A click on a picture inserts the template and closes the panel.
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(600);
  await page.locator("#libraryPanel .library-label", { hasText: "Guides" }).click();
  await page.waitForTimeout(400);
  await page.click("#libraryFlyout button[aria-label='Ruler']");
  await page.waitForTimeout(500);
  const hasRuler = await page.evaluate(() => {
    const figure = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return figure.layers.some((l) => l.id === "guideRuler");
  });
  if (!hasRuler) say("clicking Ruler did not insert the guide");
  if (await open()) say("the panel stayed open after an insert");

  // Escape closes it.
  await page.click("#figureTemplateButton");
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  if (await open()) say("Escape did not close the Template panel");
}
