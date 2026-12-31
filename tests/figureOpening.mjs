/* tests/figureOpening.mjs
   ============================================================
   Opening figures from their pictures (Builds 503 and 506)
   ============================================================
   Uses the real figures aConstainer/weldNotAtPoint (it stands in for aContainer, which was archived) and enclosedInEllipse. The
   Catalog mark is added by the test to the manifest as it is read
   (page.route), so no drawing is moved between lists on disk.

   1. The raised-key style (css/keys.css) does not change the tabs or
      subtabs.
   2. Loading uiState.js a second time (as a Vite refresh can) gives the
      same uiState, not a second one.
   3. A figure opens from its picture, with every layer built; a second
      figure opens in a second subtab; closing unchanged figures asks
      nothing.
   4. After a reload, the figure opens from Recent (the left column).
   5. A figure marked for the Catalog opens from Catalog, and from
      Categories after the mark is gone.
   6. Closing a figure with a change asks first ("changes that are not
      saved"), the one pop-up box left, as it needs an answer.

   Run: npm run test:opening (Vite must be running)
   ============================================================ */

import { chromium } from "playwright";
import assert from "node:assert/strict";
import { installFixtures } from "./stages/savedFixtures.mjs";
import { pinCanvas } from "./testCanvas.mjs";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const CONTAINER = '[data-badge-key="file:/figures/aConstainer/weldNotAtPoint.json"]';
installFixtures();   // the saved figures and template the test opens by name
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

try {
  const page = await browser.newPage();
  await pinCanvas(page);
  page.setDefaultTimeout(8000);
  const messages = [];                // page errors and pop-up boxes, in order
  page.on("dialog", async (dialog) => { messages.push(dialog.message()); await dialog.dismiss(); });
  page.on("pageerror", (err) => messages.push(err.message));

  const showCategories = () => page.getByRole("button", { name: "Categories", exact: true }).click();
  const closeSubtab    = () => page.locator("#subtabs button.active span:last-child").click();

  // openFigure: clicks the picture, then waits until the figure is shown with all its layers built
  // and openCount figures are open.
  async function openFigure(selector, name, openCount) {
    await page.locator(selector).first().click();
    await page.waitForFunction(({ name, openCount }) => {
      const { tabs, activeSubtab } = window.uiState.figures;
      const tabState = tabs[activeSubtab];
      const open = Object.values(tabs).filter((t) => t.figure).length;
      return tabState?.figure?.name === name && tabState.instances.length === tabState.figure.layers.length && open === openCount;
    }, { name, openCount });
    console.log("ok   opened " + name + " via " + selector);
  }

  // Figures lists a saved figure only when its manifest names it: the fixture's entry is added as the manifest is read.
  await page.route("**/figures/aConstainer/manifest.json", async (route) => {
    const response = await route.fetch();
    const entries = await response.json();
    entries.push({ filename: "enclosedInEllipse", path: "enclosedInEllipse.json", title: "enclosedInEllipse", status: "new" });
    await route.fulfill({ response, json: entries });
  });

  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });

  // 1. The key style leaves the tabs and subtabs alone.
  const tabsUnchanged = await page.evaluate(() => {
    const tabButtons = [...document.querySelectorAll("#mainTabs button, #subtabs button")];
    const withKeys = tabButtons.map((b) => getComputedStyle(b).background);
    const keySheet = [...document.styleSheets].find((sheet) =>
      sheet.href?.includes("keys.css") || sheet.ownerNode?.dataset?.viteDevId?.endsWith("keys.css"));
    if (!keySheet || tabButtons.length <= 6) return false;
    keySheet.disabled = true;
    try {
      return tabButtons.every((b, i) => getComputedStyle(b).background === withKeys[i]);
    } finally {
      keySheet.disabled = false;
    }
  });
  assert.ok(tabsUnchanged, "keys.css does not change the tabs or subtabs");

  // 2. One uiState, however often it is loaded.
  await page.click("#figures-tab");
  await page.locator(CONTAINER).first().waitFor();
  const oneState = await page.evaluate(async () => {
    const first = window.uiState;
    const again = await import("/ui/uiState.js?second-load");
    return first === again.uiState && first === window.uiState;
  });
  assert.ok(oneState, "a second load of uiState.js gives the same uiState");

  // 3. Open two, close both unchanged.
  await openFigure(CONTAINER, "weldNotAtPoint", 1);
  await showCategories();
  await openFigure('[data-badge-key="file:/figures/aConstainer/enclosedInEllipse.json"]', "enclosedInEllipse", 2);
  await closeSubtab();
  await page.locator("#subtabs button").filter({ hasText: "weldNotAtPoint" }).click();
  await closeSubtab();
  assert.deepEqual(messages, [], "closing unchanged figures asks nothing");
  assert.equal(await page.locator("#subtabs button").count(), 2);

  // 4. Recent, after a reload.
  await page.reload({ waitUntil: "networkidle" });
  await page.click("#figures-tab");
  await openFigure("#recent " + CONTAINER, "weldNotAtPoint", 1);

  // 5. Catalog: the manifest as read says weldNotAtPoint is in the Catalog.
  await page.route("**/figures/aConstainer/manifest.json", async (route) => {
    const response = await route.fetch();
    const entries = await response.json();
    for (const entry of entries) if (entry.filename === "weldNotAtPoint") entry.catalog = true;
    await route.fulfill({ response, json: entries });
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.click("#figures-tab");
  await page.getByRole("button", { name: "Catalog", exact: true }).click();
  await openFigure(CONTAINER, "weldNotAtPoint", 1);
  await page.unrouteAll();
  await page.reload({ waitUntil: "networkidle" });
  await page.click("#figures-tab");                  // a reload starts on Home
  await openFigure(CONTAINER, "weldNotAtPoint", 1);
  assert.deepEqual(messages, []);

  // 6. A change, then close: asked first.
  await page.click("#figureInsert_parabola");
  await closeSubtab();
  assert.equal(messages.length, 1);
  assert.match(messages[0], /changes that are not saved/);
  console.log("ok   unchanged figures close without a question; a changed one asks first");
  console.log("all passed");
} finally {
  await browser.close();
}
