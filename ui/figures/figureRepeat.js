/* ui/figures/figureRepeat.js
   ============================================================
   Figures Tab -- Live Repeat of a layer (worklist 68)
   ============================================================
   Role:
     A layer can be drawn again and again: in rows and columns, round
     a centre, or mirrored. There is one layer and one set of
     settings; the copies are drawn from it each time, so dragging a
     handle or moving a slider changes all of them. The copies' nails
     go into the nail image with the rest. Handles, welds and green
     points are on the original only.

     The setting is kept on the layer, as layer.repeat
     { kind, count, rows, gapX, gapY, x, y, axis }, and saved with the
     figure; no repeat, no field. Its controls are on the Vary tab.

   Exports:
     REPEAT_KINDS
     copyMaps(repeat)                              one canvas map per copy, the original left out
     withRepeatControls(tabId, layerIndex, info)   the info with the Repeat controls added
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { commitArmedUndo } from "./figureUndo.js";
import { redrawFigure } from "./figureDraw.js";
import { renderLayerPanel } from "./figureLayerPanel.js";

export const REPEAT_KINDS = ["repeatRows", "repeatAround", "repeatMirror"];

// What a repeat starts with. x and y, the centre or the mirror lines, start at the canvas's middle.
const START = { count: 3, rows: 2, gapX: 150, gapY: 150, axis: "leftRight" };


/* copyMaps: the maps { a, b, c, d, e, f } (canvas space) that put the copies where they go. */
export function copyMaps(repeat) {
  const maps = [];
  if (!repeat) return maps;
  const shift = (e, f) => ({ a: 1, b: 0, c: 0, d: 1, e, f });
  if (repeat.kind === "repeatRows") {
    for (let row = 0; row < repeat.rows; row++) {
      for (let column = 0; column < repeat.count; column++) {
        if (row || column) maps.push(shift(column * repeat.gapX, row * repeat.gapY));
      }
    }
  }
  if (repeat.kind === "repeatAround") {
    for (let i = 1; i < repeat.count; i++) {
      const turn = 2 * Math.PI * i / repeat.count;
      const cos = Math.cos(turn), sin = Math.sin(turn);
      maps.push({ a: cos, b: sin, c: -sin, d: cos,
                  e: repeat.x - (cos * repeat.x - sin * repeat.y), f: repeat.y - (sin * repeat.x + cos * repeat.y) });
    }
  }
  if (repeat.kind === "repeatMirror") {
    const leftRight = { a: -1, b: 0, c: 0, d: 1,  e: 2 * repeat.x, f: 0 };
    const topBottom = { a: 1,  b: 0, c: 0, d: -1, e: 0,            f: 2 * repeat.y };
    if (repeat.axis !== "topBottom") maps.push(leftRight);
    if (repeat.axis !== "leftRight") maps.push(topBottom);
    if (repeat.axis === "both")      maps.push({ a: -1, b: 0, c: 0, d: -1, e: 2 * repeat.x, f: 2 * repeat.y });
  }
  return maps;
} // end copyMaps


/* settingsOf: the layer's repeat settings as the controls show them, with the starting values for what it has not got. */
function settingsOf(layer) {
  const middle = { x: Math.round(window.drawCanvas.width / 2), y: Math.round(window.drawCanvas.height / 2) };
  return { kind: "none", ...START, ...middle, ...(layer.repeat || {}) };
} // end settingsOf


// The controls: key in the panel, key in layer.repeat, and the definition.
const CONTROLS = [
  ["repeat", "kind", { widget: "select", label: "Repeat", showsGroup: true, tab: "vary", options: [
      { value: "none", label: "No" }, { value: "repeatRows", label: "Rows" },
      { value: "repeatAround", label: "Around a centre" }, { value: "repeatMirror", label: "Mirrored" }] }],
  ["repeatCount", "count", { widget: "range", label: "Copies", min: 2, max: 24, step: 1, tab: "vary",
      belongsToGroup: ["repeatRows", "repeatAround"], help: "In Rows, how many across." }],
  ["repeatRows", "rows", { widget: "range", label: "Rows", min: 1, max: 12, step: 1, tab: "vary", belongsToGroup: "repeatRows" }],
  ["repeatGapX", "gapX", { widget: "range", label: "Across", min: -400, max: 400, step: 5, tab: "vary", belongsToGroup: "repeatRows",
      help: "From one copy to the next, across." }],
  ["repeatGapY", "gapY", { widget: "range", label: "Down", min: -400, max: 400, step: 5, tab: "vary", belongsToGroup: "repeatRows",
      help: "From one row to the next." }],
  ["repeatAxis", "axis", { widget: "select", label: "Mirror", tab: "vary", belongsToGroup: "repeatMirror", options: [
      { value: "leftRight", label: "Left to right" }, { value: "topBottom", label: "Top to bottom" }, { value: "both", label: "Both" }] }],
  ["repeatX", "x", { widget: "range", label: "Centre X", min: 0, max: 1200, step: 5, tab: "vary",
      belongsToGroup: ["repeatAround", "repeatMirror"] }],
  ["repeatY", "y", { widget: "range", label: "Centre Y", min: 0, max: 1200, step: 5, tab: "vary",
      belongsToGroup: ["repeatAround", "repeatMirror"] }]
];


/* withRepeatControls: info with the Repeat controls added; a change to one writes layer.repeat and redraws. */
export function withRepeatControls(tabId, layerIndex, info) {
  const layer  = uiState.figures.tabs[tabId].figure.layers[layerIndex];
  const object = info.drawRegistry;
  let changed  = null;    // the layer.repeat key just set

  const parameters = {};
  for (const key of Object.keys(info.parameters)) {
    Object.defineProperty(parameters, key, { enumerable: true, get: () => info.parameters[key], set: (v) => { info.parameters[key] = v; } });
  }
  const controls = { ...(object.controls || object.params) };
  for (const [key, field, def] of CONTROLS) {
    controls[key] = def;
    Object.defineProperty(parameters, key, {
      enumerable: true,
      get: () => settingsOf(layer)[field],
      set: (value) => {
        const next = { ...settingsOf(layer), [field]: value };
        if (next.kind === "none") delete layer.repeat;
        else layer.repeat = next;
        changed = field;
      }
    });
  }

  return {
    drawRegistry: { ...object, params: parameters, controls },
    parameters,
    redrawHandler: () => {
      if (!changed) { info.redrawHandler(); return; }
      const field = changed;
      changed = null;
      commitArmedUndo(tabId, "repeat:" + layerIndex);
      redrawFigure(tabId);
      if (field === "kind") renderLayerPanel(tabId);    // the controls for the kind chosen
    },
    onParamChange: info.onParamChange
  };
} // end withRepeatControls
