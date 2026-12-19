/* controls/widgets/checkboxWidget.js
   ============================================================
   CHECKBOX WIDGET
   ============================================================ */

import { CONTROL_CLASSES } from "../shared/constants.js";

/* refreshGreyedCheckboxes(): every checkbox with a disabledWhen rule is greyed out or not, by its own rule, after any
   checkbox changes. Each box checks its own object's parameters, so boxes of other layers are not affected. */
export function refreshGreyedCheckboxes() {
  for (const box of document.querySelectorAll("input.ctrl-check")) {
    if (box.greyWhen) box.disabled = box.greyWhen();
  }
}

/* setCheckboxControl: a checkbox control; ticking it sets the parameter and redraws. A control with
   disabledWhen: { key, value } is greyed out while the parameter named by key holds value (Square while Rectangular is unticked). */
export function setCheckboxControl(field, label, def, value, info, key, tabId) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = value === true;
  input.id = tabId + "-" + key;
  input.className = "ctrl-check";

  if (def && def.disabledWhen) {
    const rule = def.disabledWhen;
    input.greyWhen = () => info.parameters[rule.key] === rule.value;
    input.disabled = input.greyWhen();
  }

  input.addEventListener("change", () => {
    info.parameters[key] = input.checked;
    refreshGreyedCheckboxes();

    if (typeof info.onParamChange === "function") info.onParamChange();
    info.redrawHandler();
  });

  field.appendChild(label);
  field.appendChild(input);
} // end setCheckboxControl

/* ------------------------------------------------------------
   setSelectControl()
------------------------------------------------------------ */

