/* tests/stages/build664.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build664).
   Build 664 kept Home's zoom keys after a tab switch. Worklist item 272 (Barry, 31 December 2026, Build 671) took them
   off Home. The property now: Home, at first and after a visit to another tab, shows no icon bar and no zoom keys.
   ------------------------------------------------------------ */

export const title = "Build 671: Home shows no zoom keys, at first or after a tab switch";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build664] " + msg);
  const zoomShown = () => page.evaluate(() => {
    const key = document.getElementById("canvasZoomIn");
    return !!key && key.getBoundingClientRect().width > 0;
  });
  await page.click("#home-tab");
  await page.waitForTimeout(600);
  if (await zoomShown()) say("Home shows zoom keys at first");
  for (const tab of ["patterns", "figures", "draw"]) {
    await page.click("#" + tab + "-tab");
    await page.waitForTimeout(500);
    await page.click("#home-tab");
    await page.waitForTimeout(600);
    if (await zoomShown()) say("Home shows zoom keys after a visit to " + tab);
  }
}
