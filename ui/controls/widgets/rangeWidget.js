/* controls/widgets/rangeWidget.js
   ============================================================
   RANGE WIDGET
   ============================================================
   A slider for a number. A control with unit: "radians" is shown in
   degrees (its min, max and step are degrees) and kept in radians
   (shownValue and storedValue, shared/helpers.js). */

import { uiState } from "/ui/uiState.js";
import { numberInput } from "./numberWidget.js";
import { CONTROL_CLASSES } from "../shared/constants.js";
import { buildDrawParameterData} from   "/ui/controls/builders/dataBuilder.js";
import { renderParameterControls } from "/ui/controls/rendering/renderer.js";
import { shownValue, storedValue, labelText, greyedReason, showGreyed } from "../shared/helpers.js";

/* setRangeControlUnified: a slider, either with a header row (rangeHeader) or the plain kind. */
export function setRangeControlUnified(field, label, def, value, info, key, tabId) {

  if (def.rangeHeader === true) {
    setRangeHeaderControl(field, label, def, value, info, key, tabId);
  } else {
    setRangeControl(field, label, def, value, info, key, tabId);
  }

} // end setRangeControlUnified


/* ------------------------------------------------------------
   setRangeHeaderControl()

   DESCRIPTION
   -----------
   Alternate range control UI:
     - header line: "Label: <value>"
     - slider below (full width)
     - no min/max/readout row

   PURPOSE
   -------
   Match the "black-background" style UI shown in your reference.

   REQUIRED
   --------
   - info.parameters exists
   - info.onParamChange() exists
   - info.redrawHandler() exists

------------------------------------------------------------ */

export function setRangeHeaderControl(field, _label, def, value, info, key, tabId) {

  // ----------------------------------------------------------
  // FAIL-FAST: required structures
  // ----------------------------------------------------------
  if (!field) throw new Error("setRangeHeaderControl: field missing");
  if (!def) throw new Error("setRangeHeaderControl: def missing for key " + key);
  if (!info) throw new Error("setRangeHeaderControl: info missing for key " + key);
  if (!info.parameters) throw new Error("setRangeHeaderControl: info.parameters missing for key " + key);
  if (typeof info.redrawHandler !== "function") throw new Error("setRangeHeaderControl: info.redrawHandler is not a function");
  if (!tabId) throw new Error("setRangeHeaderControl: tabId missing");
  if (!key) throw new Error("setRangeHeaderControl: key missing");

  // NOTE (Option A):
  // info.onParamChange is OPTIONAL for interchangeability with setRangeControl().
  // If present, we call it; if missing, we do nothing.

  // ----------------------------------------------------------
  // Defaults (no ?? / no optional chaining)
  // ----------------------------------------------------------
  const min  = (def.min  !== undefined) ? def.min  : 0;
  const max  = (def.max  !== undefined) ? def.max  : 100;
  const step = (def.step !== undefined) ? def.step : 1;

  // ----------------------------------------------------------
  // Full-row wrapper: spans BOTH grid columns
  // ----------------------------------------------------------
  const wrap = document.createElement("div");
  wrap.className = "ctrl-rangehdr-wrap";
  wrap.style.gridColumn = "1 / -1";     // full width across the 2-col grid

  // ----------------------------------------------------------
  // Header row: label (left) + current value (right)
  // (NO external label element for this control type)
  // ----------------------------------------------------------
  const head = document.createElement("div");
  head.className = "ctrl-rangehdr-head";

  const lbl = document.createElement("div");
  lbl.className = "ctrl-rangehdr-label";
  lbl.textContent = labelText(def.label || key);

  const shown = shownValue(def, value);      // degrees for an angle kept in radians
  const val = document.createElement("div");
  val.className = "ctrl-rangehdr-value";
  val.textContent = String(shown);

  head.appendChild(lbl);
  head.appendChild(val);

  // ----------------------------------------------------------
  // Slider
  // ----------------------------------------------------------
  const input = document.createElement("input");
  input.type = "range";
  input.className = "ctrl-rangehdr";
  input.id = tabId + "-" + key;
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(shown);

  /* clampValue: v kept within the slider's range. */
  function clampValue(v) {
    const lo = parseFloat(input.min);
    const hi = parseFloat(input.max);
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  } // end clampValue

  /* applyValue: sets the slider, its readout and the parameter to a new value (kept in range), then redraws. */
  function applyValue(newVal) {

    const clamped = clampValue(newVal);

    input.value = String(clamped);

    val.textContent = String(clamped);
    info.parameters[key] = storedValue(def, clamped);

    if (typeof info.onParamChange === "function") {
      info.onParamChange();
    }

    info.redrawHandler();

    if (def.rebuildControls) {
      const data = buildDrawParameterData(info);
      renderParameterControls(info, data, tabId);
    }

  } // end applyValue
  makeEditable(input, val, key, info, def);

  input.addEventListener("input", () => {
    const newVal = parseFloat(input.value);
    applyValue(newVal);
  }); // end input.addEventListener

  // ----------------------------------------------------------
  // Slider row: optional buttons + range input
  // (reuses the SAME button classes as setRangeControl)
  // ----------------------------------------------------------
  const sliderRow = document.createElement("div");
  sliderRow.className = "ctrl-range-slider-row";

  if (!def.noButtons) {

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "ctrl-range-step-btn ctrl-range-step-dec";
    decBtn.textContent = "<";

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "ctrl-range-step-btn ctrl-range-step-inc";
    incBtn.textContent = ">";

    decBtn.addEventListener("click", () => {
      const s   = parseFloat(input.step);
      const cur = parseFloat(input.value);
      applyValue(cur - s);
    }); // end decBtn.addEventListener

    incBtn.addEventListener("click", () => {
      const s   = parseFloat(input.step);
      const cur = parseFloat(input.value);
      applyValue(cur + s);
    }); // end incBtn.addEventListener

    sliderRow.appendChild(decBtn);
    sliderRow.appendChild(input);
    sliderRow.appendChild(incBtn);

  } else {

    sliderRow.appendChild(input);

  }

  // ----------------------------------------------------------
  // Assemble
  // ----------------------------------------------------------
  wrap.appendChild(head);
  wrap.appendChild(sliderRow);

  field.appendChild(wrap);

} // end setRangeHeaderControl





/* setRangeControl: a slider with its minimum, maximum and current value shown. */
export function setRangeControl(field, label, def, value, info, key, tabId) {

  const wrapper = document.createElement("div");
  wrapper.className = "ctrl-range-wrapper";

  const row = document.createElement("div");
  row.className = "ctrl-range-values";

  const minSpan = document.createElement("span");
  minSpan.textContent = def.min ?? 0;

  const shown = shownValue(def, value);      // degrees for an angle kept in radians
  const readout = document.createElement("span");
  readout.className = "ctrl-readout";
  readout.textContent = shown;

  const maxSpan = document.createElement("span");
  maxSpan.textContent = def.max ?? 100;

  row.appendChild(minSpan);
  row.appendChild(readout);
  row.appendChild(maxSpan);

  const input = document.createElement("input");
  input.type = "range";
  input.min = def.min ?? 0;
  input.max = def.max ?? 100;
  input.step = def.step ?? 1;
  input.value = shown;
  input.id = tabId + "-" + key;
  input.className = "ctrl-range";

  // A slider with disabledWhen: { key, value } is greyed out while the parameter named by key holds value
  // (19 December: Sides while Regular is unticked). Same rule as a checkbox's (checkboxWidget.js).
  // While greyed, hovering says why (20 December): set once the slider's own hover text is in place, below.
  if (def.disabledWhen) {
    const rule = def.disabledWhen;
    input.greyWhen   = () => info.parameters[rule.key] === rule.value;
    input.greyReason = greyedReason(def, key, info);
    input.greyRow    = field;
  }

  /* clampValue: v kept within the slider's range. */
  function clampValue(v) {
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    if (v < min) return min;
    if (v > max) return max;
    return v;
  } // end clampValue

  /* applyValue: sets the slider, its readout and the parameter to a new value (kept in range), then redraws. */
  function applyValue(newVal) {

    const clamped = clampValue(newVal);

    // Set the slider value (range input expects a string)
    input.value = String(clamped);

    // Keep UI + model in sync using the same logic as dragging
    readout.textContent = clamped;
    info.parameters[key] = storedValue(def, clamped);

    // IMPORTANT:
    // Some scriptInfo objects do not define onParamChange().
    // ParameterControls must be generic; do not require it.
    if (typeof info.onParamChange === "function") {
      info.onParamChange();
    }

    info.redrawHandler();

    if (def.rebuildControls) {
      const data = buildDrawParameterData(info);
      renderParameterControls(info, data, tabId);
    }

  } // end applyValue
  makeEditable(input, readout, key, info, def);
  if (input.greyWhen) showGreyed(input);        // after makeEditable, so the slider's own hover text is kept for later

  input.addEventListener("input", () => {
    const newVal = parseFloat(input.value);
    applyValue(newVal);
  }); // end input.addEventListener

  wrapper.appendChild(row);

  // Slider row: optional buttons + range input
  const sliderRow = document.createElement("div");
  sliderRow.className = "ctrl-range-slider-row";

  if (!def.noButtons) {

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "ctrl-range-step-btn ctrl-range-step-dec";
    decBtn.textContent = "<";

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "ctrl-range-step-btn ctrl-range-step-inc";
    incBtn.textContent = ">";

    decBtn.addEventListener("click", () => {
      const step = parseFloat(input.step);
      const cur  = parseFloat(input.value);
      applyValue(cur - step);
    }); // end decBtn.addEventListener

    incBtn.addEventListener("click", () => {
      const step = parseFloat(input.step);
      const cur  = parseFloat(input.value);
      applyValue(cur + step);
    }); // end incBtn.addEventListener

    sliderRow.appendChild(decBtn);
    sliderRow.appendChild(input);
    sliderRow.appendChild(incBtn);

  } else {

    sliderRow.appendChild(input);

  }

  wrapper.appendChild(sliderRow);

  field.appendChild(label);
  field.appendChild(wrapper);

} // end setRangeControl




/* ------------------------------------------------------------
   setCheckboxControl()
------------------------------------------------------------ */


/* ------------------------------------------------------------
   Typing a value and resetting a slider (Build 503)
   ------------------------------------------------------------
   Every slider is made editable two ways:
     - double-click the slider: it goes back to its default (the
       control's own, or the shared one from conventions.js), or, when
       there is none, to the value it showed when the object's controls
       were first built;
     - click (or Enter on) the value above it: a number box opens in its
       place. Enter or leaving the box sets the slider; Escape leaves it
       as it was. A value outside the slider's range is refused.
   Both act by setting the slider and sending its input and change
   events, so the slider's own handling (degrees and radians, redraw,
   undo) does the rest, exactly as for a drag.
   The first values shown are kept in uiState.controlStarts, by the
   object's params, for as long as the object lives.
   ------------------------------------------------------------ */

/* moveSliderTo: sets the slider to a shown value and lets it report the change as a drag would. */
function moveSliderTo(slider, shown) {
  slider.value = shown;
  slider.dispatchEvent(new Event("input",  { bubbles: true }));
  slider.dispatchEvent(new Event("change", { bubbles: true }));
} // end moveSliderTo


/* firstShownValue: the value the slider showed when this object's controls were first built. */
function firstShownValue(slider, key, info) {
  const owner = info.parameters || info;
  const starts = uiState.controlStarts;
  if (!starts.has(owner)) starts.set(owner, new Map());
  const ownStarts = starts.get(owner);
  if (!ownStarts.has(key)) ownStarts.set(key, slider.value);
  return ownStarts.get(key);
} // end firstShownValue


/* makeEditable: double-click the slider to reset it; click the value text to type a number. */
function makeEditable(slider, valueText, key, info, def) {
  const startValue = firstShownValue(slider, key, info);

  slider.title = "Double-click to reset";
  slider.addEventListener("dblclick", () => {
    if (slider.disabled) return;
    moveSliderTo(slider, def.default === undefined ? startValue : shownValue(def, def.default));
  });

  valueText.title = "Enter a value (" + slider.min + " to " + slider.max + ")";
  valueText.tabIndex = 0;
  valueText.style.cursor = "pointer";
  valueText.setAttribute("role", "button");
  valueText.onclick = () => {
    if (slider.disabled) return;
    const numberBox = numberInput(slider, slider.value, slider.id + "-edit");   // the slider's min, max and step
    numberBox.setAttribute("aria-label", key);
    numberBox.required = true;

    let finished = false;
    const finish = (keep) => {
      if (finished) return;
      finished = true;
      numberBox.replaceWith(valueText);
      const changed = numberBox.validity.valid && numberBox.valueAsNumber !== slider.valueAsNumber;
      if (keep && changed) moveSliderTo(slider, numberBox.value);
    };
    numberBox.onkeydown = (event) => {
      event.stopPropagation();                         // not a Figures or Draw shortcut
      if (event.key === "Escape") { event.preventDefault(); finish(false); valueText.focus(); }
      if (event.key === "Enter" && numberBox.reportValidity()) { event.preventDefault(); finish(true); valueText.focus(); }
    };
    numberBox.onblur = () => finish(true);
    valueText.replaceWith(numberBox);
    numberBox.focus();
    numberBox.select();
  };
  valueText.onkeydown = (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); valueText.click(); }
  };
} // end makeEditable
