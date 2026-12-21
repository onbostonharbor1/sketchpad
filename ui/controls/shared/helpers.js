/* controls/shared/helpers.js
   ============================================================
   SHARED HELPER FUNCTIONS
   ============================================================ */

/**
 * Generate a unique dot ID for point picker overlays
 */
export function pointPickerDotId(tabId, key, index) {
  return tabId + "-" + key + "-dot" + index;
}

/**
 * Remove all point picker dots from a container
 */
export function removePointPickerDots(container, tabId, key) {
  const existing = container.querySelectorAll(`[id^="${tabId}-${key}-dot"]`);
  existing.forEach(el => el.remove());
}

/**
 * Validate and clamp numeric input
 */
export function validateNumeric(value, min, max) {
  let num = parseFloat(value);
  if (isNaN(num)) return min !== null ? min : 0;
  if (min !== null && num < min) return min;
  if (max !== null && num > max) return max;
  return num;
}


/* ------------------------------------------------------------
   Angles kept in radians, shown in degrees (Barry, 9 December)
   ------------------------------------------------------------
   A slider whose control says unit: "radians" shows degrees: its
   min, max and step are written in degrees, as they appear, and the
   value is kept in the parameter in radians, so the script's own
   arithmetic and every saved value are unchanged.
     shownValue(def, stored)   what the slider shows for a parameter value
     storedValue(def, shown)   what the parameter keeps for a slider value
   For any other control both return the value as it is. */
export function shownValue(def, stored) {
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


/* labelText: a control's label as shown beside it, ending in one colon
   (Barry, 9 December: the source labels carry none; a label that already
   ends in a colon or a question mark is left as it is). */
export function labelText(label) {
  const text = String(label);
  if (text === "" || /[:?]\s*$/.test(text)) return text;
  return text + ":";
} // end labelText
