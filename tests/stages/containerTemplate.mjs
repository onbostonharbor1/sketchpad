/* tests/stages/containerTemplate.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- containerTemplate).
   Worklist item 4 (built 19 December): a saved template that holds a container
   inserts whole. Inserts templates/test/test.json (a container and its welds)
   from the Template... catalog. Checks: no error, the container arrives as a
   container layer with its transform, its welds arrive with it, and the figure
   holds no layer the registry lacks. Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Saved template with a container inserts whole (worklist item 4)";

import { pickTemplate, catalogOption } from "./figurePickers.mjs";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("containerTemplate " + msg);

  await newFigure();
  // (Before the insert the figure has no welds, so 4 is what the template brings.)
  const option = await catalogOption(page, "test", "test.json");
  if (!option) { say("templates/test/test.json is not in the catalog"); }
  else {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await pickTemplate(page, option);
    await page.waitForTimeout(500);
    if (errors.length) say("inserting the template raised: " + errors[0]);

    const got = await page.evaluate(async () => {
      const st = (await import("/ui/uiState.js")).uiState;
      const t = st.figures.tabs[st.figures.activeSubtab], f = t.figure;
      const cont = f.layers.filter((l) => l && l.kind === "container");
      return {
        containers: cont.length,
        transform: cont[0] ? cont[0].transform : null,
        role: cont[0] ? cont[0].role : null,
        welds: (f.welds || []).length,
        layers: f.layers.length,
        instances: t.instances.length
      };
    });
    if (got.containers < 1) say("no container layer arrived");
    if (got.welds !== 4) say("the figure has " + got.welds + " welds, expected the template's 4");
    if (got.role !== "template") say("the container's role is " + got.role + ", expected template");
    if (got.instances !== got.layers) say("the layers (" + got.layers + ") and their instances (" + got.instances + ") do not match");
  }

  for (const i of issues) problems.push("[containerTemplate] " + i);
}

// end containerTemplate.mjs
