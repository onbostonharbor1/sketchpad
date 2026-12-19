/* tests/stages/alignmentGridOne.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- alignmentGridOne).
   Worklist item 3: a figure has one alignment grid. Inserting Template... >
   Guides > Alignment grid a second time shows the one there. (A saved template
   holding a grid is not tried here: its insert is worklist item 4.) Starts and
   ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "One alignment grid per figure (worklist item 3)";

import { pickTemplate } from "./figurePickers.mjs";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("alignmentGridOne " + msg);

  await newFigure();
  const count = () => page.evaluate(async () => {
    const st = (await import("/ui/uiState.js")).uiState;
    const f = st.figures.tabs[st.figures.activeSubtab].figure;
    return f.layers.filter((l) => l && !l.deleted && l.id === "alignmentGrid").length;
  });

  await pickTemplate(page, "alignmentGrid");
  await page.waitForTimeout(300);
  await pickTemplate(page, "alignmentGrid");
  await page.waitForTimeout(300);
  const afterTwo = await count();
  if (afterTwo !== 1) say("two inserts of the grid left " + afterTwo + " grids, expected 1");

  for (const i of issues) problems.push("[alignmentGridOne] " + i);
}

// end alignmentGridOne.mjs
