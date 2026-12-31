/* tests/stages/build665.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build665).
   Rose Family as a whole Draw object (Build 665, newGUI, 31 December 2026). Each check is of a property:
     - Draw > Categories lists Rose Family with a picture and a ">" button, and the flyout has its 14 saved settings
     - a saved setting opens in Draw with its own p and q, and the readout names the fraction and the loops
     - moving the Numerator slider changes the readout and the drawing
     - the centre handle moves the curve and takes the size handle along
   ------------------------------------------------------------ */

export const title = "Build 665: Rose Family in Draw";

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const say = (msg) => problems.push("[build665] " + msg);
  await page.click("#draw-tab");
  await page.waitForTimeout(800);
  await page.locator("#draw-tab").click();
  const categories = page.locator("#subtabs button", { hasText: "Categories" });
  if (await categories.count()) { await categories.first().click(); await page.waitForTimeout(500); }

  const card = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("#categories img")].filter((i) => /roseFamily/.test(i.src));
    return { pictures: imgs.length, loaded: imgs.every((i) => i.naturalWidth > 0) };
  });
  if (card.pictures < 1 || !card.loaded) say("Rose Family has no loaded picture in Draw > Categories: " + JSON.stringify(card));

  const flyout = await page.evaluate(async () => {
    const res = await fetch("/drawRegistry/parametrics/roseFamily/manifest.json", { cache: "no-store" });
    const list = await res.json();
    const missing = [];
    for (const e of list) {
      const pic = await fetch("/drawRegistry/parametrics/roseFamily/" + encodeURI(e.thumb), { cache: "no-store" });
      if (!(pic.headers.get("content-type") || "").startsWith("image/")) missing.push(e.title);
    }
    const dir = await (await fetch("/drawRegistry/directoryRegistry.json", { cache: "no-store" })).json();
    return { count: list.length, missing, inDirectory: dir.includes("roseFamily") };
  });
  if (flyout.count !== 14) say("the manifest has " + flyout.count + " saved settings, not 14");
  if (flyout.missing.length) say("saved settings without a picture: " + flyout.missing.join(", "));
  if (!flyout.inDirectory) say("roseFamily is not in drawRegistry/directoryRegistry.json, so Draw shows no > button");

  // Open the saved setting 20 Circles (p 10, q 7) as a Draw tab.
  await page.locator("#categories button", { hasText: ">" }).nth(3).click();
  await page.waitForTimeout(600);
  const pictures = page.locator("img[src*='roseFamily/images/thumb_']");
  const n = await pictures.count();
  let opened = false;
  for (let i = 0; i < n && !opened; i++) {
    const src = await pictures.nth(i).getAttribute("src");
    if (/20%20Circles|20 Circles/.test(src)) { await pictures.nth(i).click(); opened = true; }
  }
  if (!opened) { say("the flyout has no 20 Circles picture (" + n + " pictures)"); return; }
  await page.waitForTimeout(1500);

  const params = () => page.evaluate(() => { const t = uiState.draw.tabs[uiState.draw.activeSubtab]; return t ? { p: t.parameters.p, q: t.parameters.q, pts: t.parameters.points } : null; });
  const first = await params();
  if (!first || first.p !== 10 || first.q !== 7) say("20 Circles did not open with p 10 and q 7: " + JSON.stringify(first));
  await page.click("button:has-text('Shape')");
  await page.waitForTimeout(400);
  const readout = () => page.evaluate(() => [...document.querySelectorAll("#action *")].map((e) => e.children.length === 0 ? e.textContent : "").find((s) => /^k = /.test(s.trim())) || "");
  if (!/k = 10 \/ 7/.test(await readout()) || !/20 loops/.test(await readout())) say("the readout is not k = 10 / 7 and 20 loops: " + await readout());

  const ink = () => page.evaluate(() => { const c = window.drawCanvas, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && d[i] + d[i + 1] + d[i + 2] < 600) n++; return n; });
  const inkBefore = await ink();
  const slider = page.locator(".ctrl-field", { hasText: "Numerator" }).locator("input[type=range]").first();
  await slider.evaluate((el) => { el.value = "3"; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.waitForTimeout(800);
  const after = await params();
  const inkAfter = await ink();
  if (!after || after.p !== 3) say("the Numerator slider did not set p to 3: " + JSON.stringify(after));
  if (!/k = 3 \/ 7/.test(await readout())) say("the readout did not follow the slider: " + await readout());
  if (inkBefore === inkAfter) say("the drawing did not change with the Numerator");

  // Every control shows a hover text, on the label and on its row (Standard and Shape).
  for (const tab of ["Standard", "Shape"]) {
    await page.click("button:has-text('" + tab + "')");
    await page.waitForTimeout(300);
    const bare = await page.evaluate(() => [...document.querySelectorAll("#action .ctrl-field")]
      .filter((f) => f.offsetParent && !f.querySelector("#tab-draw-steps, [id$='-steps']"))
      .filter((f) => !f.title).map((f) => f.textContent.trim().slice(0, 24)));
    if (bare.length) say("controls on " + tab + " without a hover text: " + bare.join(", "));
  }

  // The centre handle moves the curve and takes the size handle.
  const moved = await page.evaluate(() => {
    const t = uiState.draw.tabs[uiState.draw.activeSubtab];
    const entry = t.drawRegistry;
    const before = structuredClone(t.parameters.points);
    t.parameters.points[0].x += 40;
    entry.update(t.parameters);
    return { before, after: structuredClone(t.parameters.points) };
  });
  const dx0 = moved.after[0].x - moved.before[0].x, dx1 = moved.after[1].x - moved.before[1].x;
  if (dx0 !== 40 || dx1 !== 40) say("the size handle did not follow the centre: " + JSON.stringify(moved));
}
