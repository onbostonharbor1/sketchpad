/* tests/stages/build677.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build677).
   Worklist item 278 (Barry, 1 January 2027, Build 677, newGUI): in Patterns and Gallery scripts the Left arrow
   does Prev and the Right arrow does Next; a key pressed in a slider is ignored; in other tabs the arrows do
   not navigate.
   ------------------------------------------------------------ */

export const title = "Build 677: Left and Right arrows do Prev and Next in Patterns and Gallery scripts only";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build677] " + msg);
  const caption = () => page.evaluate(() => (document.querySelector("#caption, .caption-title, #captionBar") || document.body).innerText.slice(0, 200));

  // Patterns: show the first pattern of the first category with at least two.
  await page.click("#patterns-tab");
  await page.waitForTimeout(800);
  const cat = await page.evaluate(async () => {
    const { manifest } = await import("/ui/manifest.js");
    const map = manifest.getCategoryMap("patterns");
    const category = Object.keys(map).find((c) => map[c].length > 2);
    const nav = await import("/ui/patterns/patternsNav.js");
    const display = await import("/ui/patterns/patternsDisplay.js");
    nav.addPatternSubtab(category);
    await display.showSelectedPattern(category, 1);
    return category;
  });
  await page.waitForTimeout(1200);
  const index = () => page.evaluate(() => uiState.patterns.activeItem);

  await page.mouse.click(5, 5);                       // focus on the page, not a control
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(1200);
  if ((await index()) !== 2) say("Right arrow in Patterns: item is " + (await index()) + "; expected 2 (category " + cat + ")");
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(1200);
  if ((await index()) !== 1) say("Left arrow in Patterns: item is " + (await index()) + "; expected 1");

  // Gallery scripts: the arrows navigate; a key in a slider does not; a drag lets the slider go.
  await page.click("#gallery-tab");
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const { getGalleryCache } = await import("/ui/gallery/gallery.js");
    const map = getGalleryCache().Scripts;
    const category = Object.keys(map).find((c) => map[c].length > 2);
    const results = await import("/ui/gallery/galleryResults.js");
    await results.showGalleryResultsScripts(category, 0);
  });
  await page.waitForTimeout(1500);
  const shown = () => page.evaluate(() => uiState.gallery.activeItem && uiState.gallery.activeItem.filename);
  const first = await shown();
  await page.mouse.click(5, 5);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(1500);
  const second = await shown();
  if (second === first) say("Right arrow in a Gallery script did not go to the next script");
  const slider = await page.$("#action input[type=range]:not(:disabled)");
  if (slider) {
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(800);
    if ((await shown()) !== second) say("Right arrow inside a slider navigated");
    const box = await slider.boundingBox();
    await page.mouse.move(box.x + 5, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.up();
    const still = await page.evaluate(() => document.activeElement && document.activeElement.type);
    if (still === "range") say("the slider kept focus after a drag");
  } else {
    say("no slider found in the Gallery script");
  }

  // Other tabs: the arrows do not navigate.
  const before = await shown();
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  await page.mouse.click(5, 5);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(600);
  if ((await shown()) !== before || (await index()) !== 1) say("Right arrow in Draw changed a Patterns or Gallery item");
}
