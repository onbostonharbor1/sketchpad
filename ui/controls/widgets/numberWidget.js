/* controls/widgets/numberWidget.js
   ============================================================
   NUMBER WIDGET
   ============================================================
   Renders a plain <input type="number"> control.

   Spec entry:
     count: { widget: "number", label: "Copies", min: 1 }

   Behavior:
     - Updates info.parameters[key] on change
     - Calls info.redrawHandler() if defined
     - Enforces min (and max if provided)
   ============================================================ */

import { CONTROL_CLASSES } from "/ui/controls/shared/constants.js";
import { redraw } from "/ui/scriptRedraw.js";


/* numberInput: a number box with the control's (or a slider's) min, max and step, used by Number
   controls and by typing a slider's value (rangeWidget.js). */
export function numberInput(def, value, id) {
  const input = document.createElement("input");
  input.type = "number";
  input.id = id;
  input.className = CONTROL_CLASSES.NUMBER || "ctrl-number";
  for (const limit of ["min", "max", "step"]) {
    if (def[limit] !== undefined) input[limit] = def[limit];
  }
  input.value = value ?? (def.min ?? 1);
  return input;
} // end numberInput

/* ============================================================
   setNumberControl(field, label, def, value, info, key, tabId)
   A Number control: a number box bound to its parameter.
   ============================================================ */
export function setNumberControl(field, label, def, value, info, key, tabId) {

  const input = numberInput(def, value, tabId + "-" + key);

  /* -- Wire change handler ------------------------------------ */
  input.addEventListener("change", () => {
    let val = parseFloat(input.value);

    if (isNaN(val)) val = def.min ?? 1;
    if (def.min !== undefined && val < def.min) val = def.min;
    if (def.max !== undefined && val > def.max) val = def.max;

    input.value = val;
    info.parameters[key] = val;

    if (typeof info.redrawHandler === "function") {
      redraw(info);
    }
  });

  /* -- Assemble ----------------------------------------------- */
  label.htmlFor = input.id;
  field.appendChild(label);
  field.appendChild(input);

} // end setNumberControl
