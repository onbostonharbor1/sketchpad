/* figureSpread.js
   ============================================================
   Figures Tab -- Spread of a Wedge Family (Barry, 23 December, worklist item 51)
   ============================================================
   Role:
     The wedges of a broken-apart Circular Parabola (figureWedges.js) can be pulled apart like petals. Each wedge moves
     outward along its own direction, away from the original centre, by the same distance (its spread); at zero they
     are together again. Spread is a slider (figureSealedControls.js) and a handle on the canvas (a small ring at the
     outer middle of each wedge, figurePointer.js), and both come here. A wedge's direction is the line from its
     centre end to the middle of its two rim ends (wedge.ends), turned by the wedge's own transform. Each wedge keeps
     its spread in layer.wedge.spread, so a slider shows where it stands and a change moves each wedge by the difference.

     Spread reaches the whole family of the chosen wedge, and so do the handles.

   Exports:
     spreadOf(layer)                     the wedge's spread now (0 when it has none)
     outwardOf(layer)                    the wedge's direction on the canvas, a unit vector
     familyOfChosen(tabState)            the wedges a Spread change reaches, or [] when there is no family
     setFamilySpread(tabId, set, value)  every wedge of set takes the spread value
     showSpreadOnSlider(value)           the slider shows value
     spreadHandles(tabState)             [{ layer, x, y }]: where the handles are on the canvas, none when there is no family
     drawSpreadHandles(tabState)         the handles, on the canvas
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { newTransform, linearOf, applyTransform } from "/draw/drawTransform.js";
import { mapLayers } from "./figureCentroid.js";
import { holdUndo } from "./figureUndo.js";

const HANDLE_RADIUS = 7;      // px: the ring drawn at each wedge's tip
const HANDLE_COLOR  = "#e07000";


/* spreadOf: the wedge's spread, 0 when it has never been spread. */
export function spreadOf(layer) {
  return layer?.wedge?.spread || 0;
} // end spreadOf


/* mapVector: a vector in a layer's own coordinates as a vector on the canvas (its transform without the move). */
function mapVector(layer, vx, vy) {
  const linear = linearOf(layer.transform || newTransform());
  return { x: linear.a * vx + linear.c * vy, y: linear.b * vx + linear.d * vy };
} // end mapVector


/* tipOf: the middle of the wedge's two rim ends, in its own coordinates. */
function tipOf(layer) {
  const [, first, second] = layer.wedge.ends;
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
} // end tipOf


/* outwardOf: the wedge's outward direction on the canvas, a unit vector. */
export function outwardOf(layer) {
  const centre = layer.wedge.ends[0];
  const tip = tipOf(layer);
  const along = mapVector(layer, tip.x - centre.x, tip.y - centre.y);
  const length = Math.hypot(along.x, along.y) || 1;
  return { x: along.x / length, y: along.y / length };
} // end outwardOf


/* familyOfChosen: the wedges a Spread change reaches: every wedge of the chosen wedge's family, whether the family or
   one of its wedges is chosen (Barry, 23 December). [] when the chosen layer is not a wedge, has left its family, or
   has no other wedge left in it. */
export function familyOfChosen(tabState) {
  const figure = tabState.figure;
  const active = figure.layers[figure.activeLayer];
  if (!active || !active.wedge || !active.group) return [];
  const set = figure.layers.map((layer, i) => i).filter((i) => {
    const layer = figure.layers[i];
    return layer.wedge && layer.group === active.group && !layer.deleted && !layer.locked;
  });
  return set.length > 1 ? set : [];
} // end familyOfChosen


/* setFamilySpread: every wedge of set takes the spread value. Each moves along its own outward direction by the
   difference from its spread now; one undo step; welds on a wedge's ends follow (mapLayers). */
export function setFamilySpread(tabId, set, value) {
  const tabState = uiState.figures.tabs[tabId];
  holdUndo(tabId, () => {
    for (const i of set) {
      const layer = tabState.figure.layers[i];
      const difference = value - spreadOf(layer);
      if (Math.abs(difference) < 1e-9) continue;
      const direction = outwardOf(layer);
      const move = { a: 1, b: 0, c: 0, d: 1, e: difference * direction.x, f: difference * direction.y };
      mapLayers(tabId, new Map([[i, { ...(layer.transform || newTransform()) }]]), move);
      layer.wedge.spread = value;
    }
  });
} // end setFamilySpread


/* showSpreadOnSlider: the Spread slider and its readout show value, after a drag of a handle changed it. The slider's
   input is named tab-draw-spread (figureSealedControls.js builds it in the Draw action area). */
export function showSpreadOnSlider(value) {
  const input = document.getElementById("tab-draw-spread");
  if (!input) return;
  const shown = String(Math.round(value));
  input.value = shown;
  const wrap = input.closest(".ctrl-rangehdr-wrap");
  const readout = wrap ? wrap.querySelector(".ctrl-rangehdr-value") : null;
  if (readout) readout.textContent = shown;
} // end showSpreadOnSlider


/* spreadHandles: where each wedge's handle is on the canvas: the middle of its rim ends, through its transform. */
export function spreadHandles(tabState) {
  const figure = tabState.figure;
  return familyOfChosen(tabState).map((i) => {
    const layer = figure.layers[i];
    const spot = applyTransform(layer.transform || null, tipOf(layer));
    return { layer: i, x: spot.x, y: spot.y };
  });
} // end spreadHandles


/* drawSpreadHandles: a ring at each wedge's tip, on the main canvas. */
export function drawSpreadHandles(tabState) {
  const canvas = window.drawCanvas;
  const context = canvas?.getContext("2d");
  if (!context) return;
  context.save();
  context.lineWidth = 2;
  context.strokeStyle = HANDLE_COLOR;
  context.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const handle of spreadHandles(tabState)) {
    context.beginPath();
    context.arc(handle.x, handle.y, HANDLE_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
} // end drawSpreadHandles

// end figureSpread.js
