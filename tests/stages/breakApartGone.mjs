/* tests/stages/breakApartGone.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- breakApartGone).
   Worklist item 6 (19 December): the Figures Commands panel has no Break apart
   button, and the separator that was beneath it is gone. The layer menu's Break
   apart is not affected. Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Figures Commands panel has no Break apart button (worklist item 6)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("breakApartGone " + msg);
  await newFigure();
  await page.click("#commandsButton"); await page.waitForTimeout(400);
  const got = await page.evaluate(() => {
    const panel = document.getElementById("offcanvasPanel") || document.body;
    return {
      breakApart: !!document.getElementById("figBreakApart"),
      save: !!document.getElementById("figSave"),
      seps: [...panel.querySelectorAll(".buttonSeparator")].length,
    };
  });
  if (got.breakApart) say("the Break apart button is still in the panel");
  if (!got.save) say("the Save button is missing, so the panel did not open");
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  for (const i of issues) problems.push("[breakApartGone] " + i);
}

// end breakApartGone.mjs
