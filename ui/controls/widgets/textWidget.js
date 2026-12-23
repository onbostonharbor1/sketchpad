/* controls/widgets/textWidget.js
   ============================================================
   TEXT WIDGET
   ============================================================ */

import { CONTROL_CLASSES } from "../shared/constants.js";

import { showElement } from "/ui/visibility.js";
/* setDefaultControl: a text box (or the input type the control names), the control used when no other fits. */
export function setDefaultControl(field, label, def, value, info, key, tabId) {
  const input = document.createElement("input");
  input.type = def.type || "text";
  input.value = value;
  input.id = tabId + "-" + key;
  input.className = "ctrl-text";

  input.addEventListener("input", () => {
    const newVal =
      input.type === "number" ? parseFloat(input.value) : input.value;
    info.parameters[key] = newVal;
    if (typeof info.onParamChange === "function") info.onParamChange();
    info.redrawHandler();
  });

  field.appendChild(label);
  field.appendChild(input);
} // end setDefaultControl

/* ------------------------------------------------------------
   point picker helpers (local to parameterControls.js)
------------------------------------------------------------ */


/* setStaticTextControl: a display-only block of text in the Action panel: no label, no stored parameter, no redraw. */
export function setStaticTextControl(field, label, def, value, info, key, tabId) {

  // ----------------------------------------------------------
  // staticText
  //
  // Display-only block of text in the Action panel.
  //
  // - No label
  // - No parameter storage
  // - No redraw
  // - Text must be provided in-memory
  //
  // Text source:
  //   - def.text     : string
  //   - def.getText  : function(info, key, def) -> string
  // ----------------------------------------------------------

  let text;

  if (typeof def.text === "string") {
    text = def.text;
  } else if (typeof def.getText === "function") {
    text = def.getText(info, key, def);
  } else {
    throw new Error(
      "setStaticTextControl: def.text or def.getText required for key " + key
    );
  }

  // Force this control row to behave like a block, not a label+input flex row.
  showElement(field, true, "block");

  const box = document.createElement("div");
  box.className = "ctrl-static-text";
  box.id = tabId + "-" + key;

  // Make it expand to full available width (fixes the "one word per line" collapse).
  showElement(box, true, "block");
  box.style.width = "100%";
  box.style.boxSizing = "border-box";

  // Preserve your explicit newlines, wrap normally.
  box.style.whiteSpace = "pre-wrap";
  box.style.wordBreak = "normal";
  box.style.overflowWrap = "break-word";

  box.textContent = text;

  // IMPORTANT: no label appended. This control is text-only.
  field.appendChild(box);

} // end setStaticTextControl

/* ------------------------------------------------------------
   setAccordionControl()

   PURPOSE
   -------
   Renders a Bootstrap accordion in the Action panel.

   UPDATED
   -------
   - Default is CLOSED (def.startOpen defaults to false)
   - Supports a simple clickable list, like a categories frame:

       sections: [
         {
           title: "Draw Registry",
           items: [
             { label: "Linked Circles", action: fn },
             { label: "Mystic Rose",    action: fn }
           ]
         }
       ]

   - If section.controls exists, it renders nested parameter controls
     (original behavior). If section.items exists, it renders a list.
     If both exist, items render first, then controls.

   FAIL-FAST
   ---------
   - def.sections must be non-empty array
   - section.title must be non-empty string
   - section.items (if present) must be array of {label, action}
------------------------------------------------------------ */


