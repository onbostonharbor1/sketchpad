/* tests/stages/insertHelper.mjs
   ------------------------------------------------------------
   Helpers for the browser tests that insert an object from the Library (the panel the Insert key opens,
   ui/figures/figureLibrary.js; newGUI, 29 December 2026). The panel lists the groups; a click on a label shows
   the group's pictures in the flyout.

   Exports:
     insertObject(page, key)    opens the panel, finds the picture of the object `key` and clicks it
     libraryGroups(page)        opens the panel and returns [{ title, keys }] for every group; leaves it open
   ------------------------------------------------------------ */

/* openPanel: presses the Insert key unless the panel is open already (a second press closes it). */
async function openPanel(page) {
  if (!(await page.locator("#libraryPanel").isVisible())) {
    await page.click("#figureInsertPictures");
    await page.waitForTimeout(300);
  }
} // end openPanel


/* libraryGroups: opens the panel and reads the pictures of each group, label by label. The panel stays open. */
export async function libraryGroups(page) {
  await openPanel(page);
  const groups = [];
  const count = await page.locator("#libraryPanel .library-label").count();
  for (let i = 0; i < count; i++) {
    const label = page.locator("#libraryPanel .library-label").nth(i);
    await label.click();
    await page.waitForTimeout(150);
    const title = (await label.textContent()).replace("\u25B8", "").trim();
    const keys = await page.evaluate(() => [...document.querySelectorAll("#libraryFlyout .insert-cell")].map((c) => c.dataset.key));
    groups.push({ title, keys });
  }
  return groups;
} // end libraryGroups


/* insertObject: inserts the object `key` as a new layer, through the panel. */
export async function insertObject(page, key) {
  await openPanel(page);
  const count = await page.locator("#libraryPanel .library-label").count();
  for (let i = 0; i < count; i++) {
    await page.locator("#libraryPanel .library-label").nth(i).click();
    await page.waitForTimeout(150);
    const cell = page.locator('#libraryFlyout .insert-cell[data-key="' + key + '"]');
    if (await cell.count()) {
      await cell.click();
      await page.waitForTimeout(400);
      return;
    }
  }
  throw new Error("insertObject: the Library has no picture for " + key);
} // end insertObject
