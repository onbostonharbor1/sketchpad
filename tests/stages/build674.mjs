/* tests/stages/build674.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build674).
   Worklist item 275 (Barry, 1 January 2027, Build 674, newGUI): the Recent list of the Gallery scripts page
   always has the last script run first, however it was opened (a card, Next, Prev).
   ------------------------------------------------------------ */

export const title = "Build 674: the Gallery scripts Recent list has the last script run first, whichever way it was opened";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build674] " + msg);
  await page.click("#gallery-tab");
  await page.waitForTimeout(800);
  await page.evaluate(() => sessionStorage.clear());
  await page.evaluate(() => localStorage.removeItem("sketchpad.recent.galleryScripts"));

  const showScripts = async () => {
    await page.evaluate(async () => (await import("/ui/gallery/galleryNav.js")).showScriptsCategories());
    await page.waitForTimeout(500);
  };
  const recentNames = () => page.evaluate(() =>
    [...document.querySelectorAll("#recent .recent-cards [data-key]")].map(el => el.dataset.key));

  // A card in the first category: opens it.
  await showScripts();
  const names = await page.evaluate(() => [...document.querySelectorAll("#text [data-key]")].map(el => el.dataset.key));
  if (names.length < 3) { say("fewer than three script cards on the page"); return; }
  const first = names[0];
  await page.evaluate((n) => document.querySelector('#text [data-key="' + n.replace(/"/g, '\\"') + '"]').click(), first);
  await page.waitForTimeout(1500);

  // Next twice, by the caption's Next button, then Prev once.
  const press = async (label) => {
    await page.evaluate((l) => [...document.querySelectorAll("#caption button")].find(b => b.textContent === l).click(), label);
    await page.waitForTimeout(1500);
  };
  await press("Next");
  await press("Next");
  await press("Prev");
  const shown = await page.evaluate(async () => {
    const g = await import("/ui/uiState.js");
    const e = g.uiState.gallery.activeItem;
    return e ? (e.title || e.filename) : null;
  });

  await showScripts();
  const recent = await recentNames();
  if (recent.length !== 3) say("Recent has " + recent.length + " scripts after three were run; expected 3: " + JSON.stringify(recent));
  if (recent[0] !== shown) say("Recent starts with " + recent[0] + "; the last script run was " + shown);
  if (recent[0] === first) say("the first card is still first in Recent after Next and Prev moved on");
}
