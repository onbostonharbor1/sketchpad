/* controls/shared/helpers.js
   ============================================================
   SHARED HELPER FUNCTIONS
   ============================================================ */

/**
 * Generate a unique dot ID for point picker overlays
 */
export function pointPickerDotId(tabId, key, index) {
  return tabId + "-" + key + "-dot" + index;
} // end pointPickerDotId

/**
 * Remove all point picker dots from a container
 */
export function removePointPickerDots(container, tabId, key) {
  const existing = container.querySelectorAll(`[id^="${tabId}-${key}-dot"]`);
  existing.forEach(el => el.remove());
} // end removePointPickerDots

/**
 * Validate and clamp numeric input
 */
export function validateNumeric(value, min, max) {
  let num = parseFloat(value);
  if (isNaN(num)) return min !== null ? min : 0;
  if (min !== null && num < min) return min;
  if (max !== null && num > max) return max;
  return num;
} // end validateNumeric


/* ------------------------------------------------------------
   Angles kept in radians, shown in degrees (Barry, 9 December)
   ------------------------------------------------------------
   A slider whose control says unit: "radians" shows degrees: its
   min, max and step are written in degrees, as they appear, and the
   value is kept in the parameter in radians, so the script's own
   arithmetic and every saved value are unchanged.
     shownValue(def, stored)   what the slider shows for a parameter value
     storedValue(def, shown)   what the parameter keeps for a slider value
   For any other control both return the value as it is, except that a control with roundShown: true shows
   its value on one of the slider's steps (22 December; the parameter itself is not rounded). */
export function shownValue(def, stored) {
  if (def?.roundShown && def.unit !== "radians") {
    const step = Number(def.step) || 1;
    return Number((Math.round(Number(stored) / step) * step).toFixed(6));
  }
  if (!def || def.unit !== "radians") return stored;
  const step    = Number(def.step) || 1;
  const degrees = Number(stored) * 180 / Math.PI;
  return Number((Math.round(degrees / step) * step).toFixed(6));   // on one of the slider's steps
} // end shownValue

/* storedValue: convert displayed degrees back to radians when the definition requires them. */
export function storedValue(def, shown) {
  if (!def || def.unit !== "radians") return shown;
  return Number(shown) * Math.PI / 180;
} // end storedValue


/* greyedReason(def, key, info): why a control with a disabledWhen rule is greyed, for its hover text
   (20 December, worklist item 14). The rule's own why, when it has one (for a rule on a parameter that
   has no control, such as a polygon's freed); otherwise said from the rule and the other control's label. */
export function greyedReason(def, key, info) {
  const rule = def.disabledWhen;
  if (rule.why) return rule.why;
  if (rule.key === key) {
    return rule.value === false ? "Once unticked, this cannot be ticked again." : "Once ticked, this cannot be unticked again.";
  }
  // The other control's definition, found where the renderer finds it (renderer.js: info.controls, else the object's).
  const otherControls = info.controls || info.drawRegistry?.controls || {};
  const otherLabel = otherControls[rule.key]?.label || rule.key;
  if (rule.value === false) return "Available when " + otherLabel + " is ticked.";
  if (rule.value === true)  return "Available when " + otherLabel + " is unticked.";
  return "Not available while " + otherLabel + " is " + rule.value + ".";
} // end greyedReason


/* showGreyed(input): greys a control out or not by its own rule (input.greyWhen). The whole row (input.greyRow:
   the label, a slider's minimum, value and maximum, and the control) is faded while it is greyed, by the class
   ctrl-greyed (css/parameterControls.css), 21 December. While it is greyed, hovering over it or its row shows why
   (input.greyReason); afterwards the control's own hover text (a slider's "Double-click to reset") comes back. */
export function showGreyed(input) {
  input.disabled = input.greyWhen();
  if (input.greyRow) input.greyRow.classList.toggle("ctrl-greyed", input.disabled);
  if (input.ownTitle === undefined) input.ownTitle = input.title;
  input.title = input.disabled ? input.greyReason : input.ownTitle;
  if (input.greyRow) input.greyRow.title = input.disabled ? input.greyReason : "";
} // end showGreyed


/* labelText: a control's label as shown beside it, ending in one colon
   (Barry, 9 December: the source labels carry none; a label that already
   ends in a colon or a question mark is left as it is). */
export function labelText(label) {
  const text = String(label);
  if (text === "" || /[:?]\s*$/.test(text)) return text;
  return text + ":";
} // end labelText
