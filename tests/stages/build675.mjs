/* tests/stages/build675.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build675).
   Worklist item 276 (Barry, 1 January 2027, Build 675, newGUI): Home's Recent holds the items last opened in any
   tab, newest first, and each card opens its item in its own tab.
   Opens one object in Draw, one pattern in Patterns and one script in Gallery, goes Home, and checks the cards
   and the click on each.
   ------------------------------------------------------------ */

export const title = "Build 675: Home's Recent lists the items opened in Draw, Patterns and Gallery, and each opens in its tab";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build675] " + msg);
  await page.click("#home-tab");
  await page.waitForTimeout(800);
  await page.evaluate(() => localStorage.removeItem("sketchpad.recent.all"));

  // Draw: the first object of the registry, opened as its list opens it.
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  const drawName = await page.evaluate(async () => {
    const nav = await import("/ui/draw/drawNav.js");
    const key = Object.keys(window.drawRegistry).find((k) => window.drawRegistry[k].name);
    const entry = window.drawRegistry[key];
    nav.addDrawSubtab({ name: entry.name, entry });
    return entry.name;
  });
  await page.waitForTimeout(500);

  // Patterns: the first pattern of the first category.
  await page.click("#patterns-tab");
  await page.waitForTimeout(800);
  const pat = await page.evaluate(async () => {
    const { manifest } = await import("/ui/manifest.js");
    const map = manifest.getCategoryMap("patterns");
    const category = Object.keys(map).find((c) => map[c].length > 0);
    const display = await import("/ui/patterns/patternsDisplay.js");
    const nav = await import("/ui/patterns/patternsNav.js");
    nav.addPatternSubtab(category);
    await display.showSelectedPattern(category, 0);
    return { category, filename: map[category][0].filename, name: map[category][0].title || map[category][0].filename };
  });
  await page.waitForTimeout(800);

  // Gallery: the first script of the first category.
  await page.click("#gallery-tab");
  await page.waitForTimeout(800);
  const scr = await page.evaluate(async () => {
    const { getGalleryCache } = await import("/ui/gallery/gallery.js");
    const map = getGalleryCache().Scripts;
    const category = Object.keys(map).find((c) => map[c].length > 0);
    const results = await import("/ui/gallery/galleryResults.js");
    await results.showGalleryResultsScripts(category, 0);
    return { category, filename: map[category][0].filename, name: map[category][0].title || map[category][0].filename };
  });
  await page.waitForTimeout(1500);

  const homeNames = async () => {
    await page.click("#home-tab");
    await page.waitForTimeout(1000);
    return page.evaluate(() => [...document.querySelectorAll("#recent .recent-cards [data-key]")].map((el) => el.dataset.key));
  };
  const names = await homeNames();
  const wanted = [scr.name, pat.name, drawName];
  if (JSON.stringify(names.slice(0, 3)) !== JSON.stringify(wanted)) {
    say("Home's Recent starts " + JSON.stringify(names.slice(0, 3)) + "; expected " + JSON.stringify(wanted));
  }

  const clickCard = (name) => page.evaluate((n) => {
    const card = [...document.querySelectorAll("#recent .recent-cards [data-key]")].find((el) => el.dataset.key === n);
    if (card) card.click();
    return !!card;
  }, name);
  const activeTab = () => page.evaluate(() => uiState.activeTab);

  // The script: Gallery opens in Results on that script.
  if (!(await clickCard(scr.name))) say("no card for the script");
  await page.waitForTimeout(2500);
  if ((await activeTab()) !== "gallery") say("a click on the script's card did not open the Gallery tab: " + (await activeTab()));
  const shown = await page.evaluate(() => uiState.gallery.activeItem && uiState.gallery.activeItem.filename);
  if (shown !== scr.filename) say("Gallery shows " + shown + "; expected " + scr.filename);

  // The pattern.
  await homeNames();
  if (!(await clickCard(pat.name))) say("no card for the pattern");
  await page.waitForTimeout(2500);
  if ((await activeTab()) !== "patterns") say("a click on the pattern's card did not open the Patterns tab: " + (await activeTab()));
  const cat = await page.evaluate(() => uiState.patterns.activeCategory);
  if (cat !== pat.category) say("Patterns shows category " + cat + "; expected " + pat.category);

  // The Draw object.
  await homeNames();
  if (!(await clickCard(drawName))) say("no card for the Draw object");
  await page.waitForTimeout(2000);
  if ((await activeTab()) !== "draw") say("a click on the object's card did not open the Draw tab: " + (await activeTab()));
}
