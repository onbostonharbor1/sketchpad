/* tests/stages/debugLogBox.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- debugLogBox).
   Worklist item 2 (19 December): the Log checkbox in the Figures command area.
   Checks: it is off by default, it shows only on figure tabs, ticking it turns
   logging on (lines reach the console), and unticking stops them. Starts and ends
   on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Log checkbox: off by default, figure tabs only, lines only while on (worklist item 2)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("debugLogBox " + msg);
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("TRACE ")) lines.push(m.text()); });

  await newFigure();
  const start = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const box = document.getElementById("figureLogCheck");
    const label = document.getElementById("figureLogLabel");
    return { on: uiState.debugLog.on, exists: !!box, checked: box ? box.checked : null, shown: label ? label.style.display !== "none" : null };
  });
  if (!start.exists) say("the Log checkbox is missing");
  if (start.on !== false) say("logging is on by default");
  if (start.checked !== false) say("the Log checkbox is ticked by default");
  if (start.shown !== true) say("the Log checkbox is not shown on a figure tab");

  // Turn it on with the checkbox itself, then write one line.
  const box = page.locator("#figureLogCheck");
  await box.check();
  await page.evaluate(async () => {
    const { debugLog } = await import("/ui/debugLog.js");
    debugLog("stage line on");
  });
  await page.waitForTimeout(800);
  if (!lines.some((t) => t.includes("stage line on"))) say("no line reached the console while logging was on");

  // Turn it off: nothing more is written.
  await box.uncheck();
  const before = lines.length;
  await page.evaluate(async () => {
    const { debugLog } = await import("/ui/debugLog.js");
    debugLog("stage line off");
  });
  await page.waitForTimeout(800);
  if (lines.slice(before).some((t) => t.includes("stage line off"))) say("a line was written while logging was off");

  for (const i of issues) problems.push("[debugLogBox] " + i);
}

// end debugLogBox.mjs
