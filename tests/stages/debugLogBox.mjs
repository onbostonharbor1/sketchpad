/* tests/stages/debugLogBox.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- debugLogBox).
   Worklist item 3 (19 December): the debug log switch is a Utilities > Tools > Stuff command,
   "Debug log on or off". Checks: the command is listed under Stuff; it is off by default;
   there is no Log checkbox in Figures; ticking it in the command turns logging on (lines reach
   the console); unticking stops them. Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Debug log on or off: a Stuff command, off by default, lines only while on (worklist item 3)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("debugLogBox " + msg);
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("TRACE ")) lines.push(m.text()); });

  // The old checkbox must be gone from Figures.
  await newFigure();
  const inFigures = await page.evaluate(() => !!document.getElementById("figureLogCheck"));
  if (inFigures) say("the Log checkbox is still in the Figures command area");

  // Open the Stuff command the way Utilities shows it: its module, then its controls.
  await page.click("#utilities-tab");
  await page.waitForTimeout(800);
  await page.locator("#subtabs button", {hasText:"Tools"}).click();
  await page.getByText("Debug log on or off",{exact:true}).first().waitFor();
  const listed = await page.evaluate(() => document.body.innerText.includes("Debug log on or off"));
  if (!listed) say("the command is not listed under Utilities > Tools > Stuff");

  const start = await page.evaluate(async () => {
    const mod = await import("/utilities/Tools/Stuff/debugLogOnOff.js");
    mod.runPattern();
    const { uiState } = await import("/ui/uiState.js");
    const box = document.querySelector("#action input[type='checkbox'], #tab-tools input[type='checkbox']");
    return { on: uiState.debugLog.on, exists: !!box, checked: box ? box.checked : null };
  });
  if (!start.exists) say("the command shows no checkbox");
  if (start.on !== false) say("logging is on by default");
  if (start.checked !== false) say("the checkbox is ticked by default");

  // Tick it: logging is on and a line reaches the console.
  const box = page.locator("#action input[type='checkbox'], #tab-tools input[type='checkbox']").first();
  await box.check();
  await page.evaluate(async () => {
    const { debugLog } = await import("/ui/debugLog.js");
    debugLog("stage line on");
  });
  await page.waitForTimeout(800);
  if (!lines.some((t) => t.includes("stage line on"))) say("no line reached the console while logging was on");

  // Untick it: nothing more is written.
  await box.uncheck();
  const before = lines.length;
  await page.evaluate(async () => {
    const { debugLog } = await import("/ui/debugLog.js");
    debugLog("stage line off");
  });
  await page.waitForTimeout(800);
  if (lines.slice(before).some((t) => t.includes("stage line off"))) say("a line was written while logging was off");

  await page.click("#figures-tab");
  await page.waitForTimeout(800);
  for (const i of issues) problems.push("[debugLogBox] " + i);
}

// end debugLogBox.mjs
