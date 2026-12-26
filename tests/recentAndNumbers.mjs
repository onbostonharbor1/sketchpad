/* tests/recentAndNumbers.mjs
   ============================================================
   Typing a slider's value (Build 503; Recent went on 25 December)
   ============================================================
   In a fresh browser (its own empty storage), so nothing of Barry's is
   read or written:

   Typing a slider's value (ui/controls/widgets/rangeWidget.js): a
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

  // Typing a slider's value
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
