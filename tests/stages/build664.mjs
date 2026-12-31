/* tests/stages/build664.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build664).
   Barry, 31 December 2026: the icon bar's zoom keys on Home vanish after a visit to another tab and back, and
   come back on a refresh (Build 664, newGUI). The property: after Home > another tab > Home, the zoom keys have a size.
   ------------------------------------------------------------ */

export const title = "Build 664: Home keeps its icon bar after a tab switch";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build664] " + msg);
  const zoomWidth = () => page.evaluate(() => document.getElementById("canvasZoomIn").getBoundingClientRect().width);
  await page.click("#home-tab");
  await page.waitForTimeout(600);
  if (!((await zoomWidth()) > 0)) say("Home shows no zoom keys at first");
  for (const tab of ["patterns", "figures", "draw"]) {
    await page.click("#" + tab + "-tab");
    await page.waitForTimeout(500);
    await page.click("#home-tab");
    await page.waitForTimeout(600);
    if (!((await zoomWidth()) > 0)) say("Home lost its zoom keys after a visit to " + tab);
  }
}
