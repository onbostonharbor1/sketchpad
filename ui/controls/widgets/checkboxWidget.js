/* controls/widgets/checkboxWidget.js
   ============================================================
   CHECKBOX WIDGET
   ============================================================ */

import { greyedReason, showGreyed } from "../shared/helpers.js";
import { redraw } from "/ui/scriptRedraw.js";
import { rebuildControls } from "../rendering/rebuild.js";

/* refreshGreyedCheckboxes(): every checkbox and slider with a disabledWhen rule is greyed out or not, by its own rule,
   after any checkbox change and after each drag (interactor.js). Each control checks its own object's parameters, so
   controls of other layers are not affected. A greyed control is shown faded (19 December: Regular, Sides), and
   hovering over it says why (20 December; showGreyed). */
export function refreshGreyedCheckboxes() {
  for (const box of document.querySelectorAll("input.ctrl-check, input.ctrl-range")) {
    if (!box.greyWhen) continue;
    showGreyed(box);
  }
} // end refreshGreyedCheckboxes

/* setCheckboxControl: a checkbox control; ticking it sets the parameter and redraws. With showsGroup: true, ticking it also
   shows or hides the controls that belong to group "on" (groupFilter.js). A control with
   disabledWhen: { key, value } is greyed out while the parameter named by key holds value (Square while Rectangular is unticked). */
export function setCheckboxControl(field, label, def, value, info, key, tabId) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = value === true;
  input.id = tabId + "-" + key;
  input.className = "ctrl-check";

  if (def && def.disabledWhen) {
    const rule = def.disabledWhen;
    input.greyWhen   = () => info.parameters[rule.key] === rule.value;
    input.greyReason = greyedReason(def, key, info);
    input.greyRow    = field;
    showGreyed(input);
  }

  input.addEventListener("change", () => {
    info.parameters[key] = input.checked;
    refreshGreyedCheckboxes();

    // If this control has showsGroup flag, trigger a full rebuild (the controls of its group "on" show or hide)
    if (def && def.showsGroup === true) {
      rebuildControls(info, tabId);
    }

    if (typeof info.onParamChange === "function") info.onParamChange();
    redraw(info);
  });

  field.appendChild(label);
  field.appendChild(input);
} // end setCheckboxControl

/* ------------------------------------------------------------
   setSelectControl()
------------------------------------------------------------ */

