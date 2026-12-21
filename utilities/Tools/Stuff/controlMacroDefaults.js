/* ===========================================================
   controlMacroDefaults.js  - Utilities/Tools/Stuff script (runPattern)
   -----------------------------------------------------------
   PURPOSE
   -------
   Utilities > Tools > Stuff > Control Macro Defaults (Build 503).
   One row per control macro (Line width, Steps, Color, Opacity,
   Rotation, Size, Shorten, Truncate; ui/controls/builders/conventions.js):
   its min, max, step and default in boxes (Color: its default colour).
   Apply checks the numbers and saves them in Settings (saveMacro,
   ui/settings.js); Reset puts the macro back as written in the code.
   The row says "Saved", or why the numbers cannot be used.

   A control already on the page keeps its old numbers until its panel
   is built again (a tab switch or a new object), because every control
   is filled from the table when its panel is built.
=========================================================== */

import { macros, CONVENTIONS } from "/ui/controls/builders/conventions.js";
import { saveMacro }           from "/ui/settings.js";

const NUMBERS = ["min", "max", "step", "default"];


/* macroRow: the form for one macro: its name, a box for each number it has, Apply, Reset and the result. */
function macroRow(name) {
  const row = document.createElement("form");
  row.style.cssText = "display:flex; gap:10px; align-items:center; flex-wrap:wrap; padding:10px; border-bottom:1px solid #ddd";

  const heading = document.createElement("strong");
  heading.style.width = "105px";
  heading.textContent = name;
  row.append(heading);

  const boxes = {};
  for (const key of NUMBERS) {
    if (!(key in CONVENTIONS[name])) continue;          // a colour has only a default
    const box = document.createElement("input");
    box.type = name === "color" ? "color" : "number";
    box.step = "any";
    box.required = true;
    box.style.width = "80px";
    box.value = CONVENTIONS[name][key];
    boxes[key] = box;
    const label = document.createElement("label");
    label.append(key + " ", box);
    row.append(label);
  }

  // Both buttons submit the form; Reset skips the boxes' checks and sends no numbers.
  for (const action of ["Apply", "Reset"]) {
    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = action;
    button.formNoValidate = action === "Reset";
    row.append(button);
  }
  const result = document.createElement("output");
  row.append(result);

  row.onsubmit = async (event) => {
    event.preventDefault();
    const reset = !!event.submitter?.formNoValidate;
    const values = {};
    if (!reset) {
      for (const [key, box] of Object.entries(boxes)) values[key] = name === "color" ? box.value : box.valueAsNumber;
    }
    try {
      await saveMacro(name, values);
      for (const [key, box] of Object.entries(boxes)) box.value = CONVENTIONS[name][key];
      result.textContent = "Saved";
    } catch (err) {
      result.textContent = err.message;
    }
  };
  return row;
} // end macroRow


/* runPattern: the page: a title, then a row for each control macro, in #text. */
export function runPattern() {
  const page = document.getElementById("text");
  page.replaceChildren();
  const title = document.createElement("h2");
  title.textContent = "Control Macro Defaults";
  page.append(title);
  const alphabetical = [...macros].sort((a, b) => a.localeCompare(b));      // color, lineWidth, opacity, ... (21 December)
  for (const name of alphabetical) page.append(macroRow(name));
} // end runPattern
