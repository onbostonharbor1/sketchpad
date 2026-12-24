/* tests/stages/worklist548.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- worklist548).
   The worklist builds of 23 December (548 on):
     - Draw has Undo and Redo keys under Commands; none on Categories
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Build 548 on: worklist items";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("worklist548 " + msg);

  await page.evaluate(async () => {
    (await import("/ui/setUI.js")).setUI("draw");
    const nav = await import("/ui/draw/drawNav.js");
    nav.addDrawSubtab({ name: "Polygon", entry: window.drawRegistry.polygon });
  });
  await page.waitForTimeout(600);

  const sides = () => page.evaluate(() => uiState.draw.tabs[uiState.draw.activeSubtab].drawRegistry.params.sides);
  const before = await sides();
  await page.locator("#action .ctrl-tab[data-tab=shape]").click();
  await page.locator("#tab-draw-sides").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  const changed = await sides();
  if (changed === before) say("the Sides slider did not change the polygon");

  await page.locator("#drawUndoKey").click();
  await page.waitForTimeout(300);
  if (await sides() !== before) say("the Undo key did not put Sides back: " + await sides());
  await page.locator("#drawRedoKey").click();
  await page.waitForTimeout(300);
  if (await sides() !== changed) say("the Redo key did not bring the change back: " + await sides());

  await page.evaluate(async () => (await import("/ui/draw/drawNav.js")).switchTab("tab-categories"));
  await page.waitForTimeout(300);
  if (await page.locator("#drawToolRow").count()) say("the tool row shows on Categories");

  await page.evaluate(async () => {
    (await import("/ui/draw/drawNav.js")).deleteTab("tab-polygon");
    (await import("/ui/setUI.js")).setUI("figures");
  });
  await page.waitForTimeout(600);
  if (await page.locator("#drawToolRow").count()) say("the Draw tool row followed into Figures");
  if (!await page.locator("#figureToolRow .tool-key").count()) say("the Figures tool row is gone");
} // end run
