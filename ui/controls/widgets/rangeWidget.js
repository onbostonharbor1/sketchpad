/* controls/widgets/rangeWidget.js
   ============================================================
   RANGE WIDGET
   ============================================================
   A slider for a number. A control with unit: "radians" is shown in
   degrees (its min, max and step are degrees) and kept in radians
   (shownValue and storedValue, shared/helpers.js). */

import { numberInput } from "./numberWidget.js";
import { CONTROL_CLASSES } from "../shared/constants.js";
import { buildDrawParameterData} from   "/ui/controls/builders/dataBuilder.js";
import { renderParameterControls } from "/ui/controls/rendering/renderer.js";
import { shownValue, storedValue, labelText } from "../shared/helpers.js";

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
  if (def.disabledWhen) {
    const rule = def.disabledWhen;
    input.greyWhen = () => info.parameters[rule.key] === rule.value;
    input.disabled = input.greyWhen();
    input.style.opacity = input.disabled ? "0.4" : "";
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


// Dispatch through the slider so unit conversion, redraw and undo stay shared.
// Keep the first displayed setting across control rebuilds for this object.
const initialRanges = new WeakMap();
function makeEditable(input, value, key, info, def) {
  const owner = info.parameters || info;
  if (!initialRanges.has(owner)) initialRanges.set(owner,new Map());
  const starts = initialRanges.get(owner);
  if (!starts.has(key)) starts.set(key, input.value);
  input.title = "Double-click to reset";
  input.addEventListener("dblclick",()=>{
    if (input.disabled) return;
    input.value = def.default === undefined ? starts.get(key) : shownValue(def,def.default);
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.dispatchEvent(new Event("change",{bubbles:true}));
  });
  value.title = "Enter a value (" + input.min + " to " + input.max + ")";
  value.tabIndex = 0;
  value.style.cursor = "pointer";
  value.setAttribute("role","button");
  value.onclick = () => {
    if (input.disabled) return;
    const editor = numberInput(input,input.value,input.id+"-edit");
    editor.setAttribute("aria-label", key);
    editor.required=true;
    let done=false;
    const finish=apply=>{
      if(done)return;
      done=true;
      editor.replaceWith(value);
      if(!apply || !editor.validity.valid || editor.valueAsNumber===input.valueAsNumber)return;
      input.value=editor.value;
      input.dispatchEvent(new Event("input",{bubbles:true}));
      input.dispatchEvent(new Event("change",{bubbles:true}));
    };
    editor.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==="Escape") {e.preventDefault();finish(false);value.focus();}
      if(e.key==="Enter" && editor.reportValidity()) {e.preventDefault();finish(true);value.focus();}
    };
    editor.onblur=()=>finish(true);
    value.replaceWith(editor);
    editor.focus();
    editor.select();
  };
  value.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); value.click(); }
  };
}
