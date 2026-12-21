/* tests/recentAndNumbers.mjs
   ============================================================
   Recent frames and typing a slider's value (Build 503)
   ============================================================
   In a fresh browser (its own empty storage), so nothing of Barry's is
   read or written:

   1. Recent (Barry's BR1), ui/categories.js: a list that asks for Recent
      shows the six items opened last, newest first; opening one again
      moves it to the front; an item no longer in the list is left out;
      each list keeps its own (Draw's are not Gallery's), and a list that
      does not ask for Recent has none.
   2. Typing a slider's value (ui/controls/widgets/rangeWidget.js): a
      value off the slider's step, or outside its range, is refused (the
      number box stays open); Escape leaves the value as it was; Enter
      sets it; a double-click on the slider goes back to the value it
      first showed.

   Run: npm run test:recent (Vite must be running)
   ============================================================ */

import { chromium } from "playwright";
import assert from "node:assert/strict";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });

try {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("dialog", async (dialog) => { pageErrors.push("pop-up box: " + dialog.message()); await dialog.dismiss(); });
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });

  // 1. Recent
  const recent = await page.evaluate(async () => {
    const { renderCategories } = await import("/ui/categories.js");
    const samples = Array.from({ length: 8 }, (_, i) => ({ name: "Example" + i, badgeKey: "case" + i, onClick() {} }));

    // render: the list drawn as list "listName" (none: a list without Recent); returns the Recent frame's names.
    function render(listName, items = samples) {
      renderCategories("text", [{ title: "Samples", items }], listName);
      const frames = [...document.querySelectorAll("#text .category-frame")];
      const recentFrame = frames.find((frame) => frame.querySelector(".category-header").textContent.startsWith("Recent"));
      return recentFrame ? [...recentFrame.querySelectorAll("[data-key]")].map((item) => item.dataset.key) : [];
    }
    // open: clicks Example<i> in the Samples frame (the last frame).
    function open(i) {
      const frames = [...document.querySelectorAll("#text .category-frame")];
      frames[frames.length - 1].querySelector('[data-key="Example' + i + '"]').click();
    }

    render("draw");
    for (let i = 0; i < 8; i++) open(i);
    const sixNewest     = render("draw");
    open(4);
    const fourToFront   = render("draw");
    const fiveRemoved   = render("draw", samples.filter((item) => item.name !== "Example5"));
    const galleryBefore = render("galleryScripts");
    open(1);
    const galleryAfter  = render("galleryScripts");
    return { sixNewest, fourToFront, fiveRemoved, galleryBefore, galleryAfter, noRecent: render(), figures: render("figures") };
  });
  const names = (...numbers) => numbers.map((i) => "Example" + i);
  assert.deepEqual(recent, {
    sixNewest:     names(7, 6, 5, 4, 3, 2),
    fourToFront:   names(4, 7, 6, 5, 3, 2),
    fiveRemoved:   names(4, 7, 6, 3, 2),
    galleryBefore: [],
    galleryAfter:  names(1),
    noRecent:      [],
    figures:       []
  });
  console.log("ok   Recent: newest six, moved to the front, removed items left out, one list per tab");

  // 2. Typing a slider's value
  const slider = await page.evaluate(async () => {
    const { setRangeControl } = await import("/ui/controls/widgets/rangeWidget.js");
    const field = document.createElement("div");
    document.body.append(field);
    const redrawnWith = [];
    const info = { parameters: { size: 2 }, redrawHandler() { redrawnWith.push(info.parameters.size); } };
    setRangeControl(field, document.createElement("label"), { min: 1, max: 5, step: 0.5 }, 2, info, "size", "probe");

    // type: opens the number box, types raw and presses key; true when the box is still open (refused).
    function type(raw, key) {
      field.querySelector(".ctrl-readout").click();
      const numberBox = field.querySelector('input[type="number"]');
      numberBox.value = raw;
      numberBox.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      const stillOpen = field.contains(numberBox);
      if (stillOpen) numberBox.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      return stillOpen;
    }
    const offStepRefused = type("2.1", "Enter");
    const outsideRefused = type("7", "Enter");
    type("3", "Escape");
    type("3.5", "Enter");
    field.querySelector('input[type="range"]').dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    field.remove();
    return { offStepRefused, outsideRefused, redrawnWith };
  });
  assert.deepEqual(slider, { offStepRefused: true, outsideRefused: true, redrawnWith: [3.5, 2] });
  console.log("ok   slider: off-step and out-of-range refused, Escape keeps, Enter sets, double-click resets");

  assert.deepEqual(pageErrors, [], "page errors: " + pageErrors.join("; "));
  console.log("all passed");
} finally {
  await browser.close();
}
