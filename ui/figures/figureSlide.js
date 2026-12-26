/* figureSlide.js
   ============================================================
   Figures Tab -- the slide of a wedge (Barry, 23 December, worklist item 51; rewritten 25 December)
   ============================================================
   Role:
     A wedge of a broken-apart object (figureWedges.js) has one movement: it slides outward along its own bisector,
     away from the original centre. At zero the wedges are together again; the slide never goes below zero. Slide is
     a slider (figureSealedControls.js) and a ring on the canvas (at the outer middle of each chosen wedge,
     figurePointer.js), and both come here. A wedge's bisector is the line from its centre end to the middle of its two
     rim ends (wedge.ends), turned by the wedge's own transform. Each wedge keeps its slide in layer.wedge.slide, so a
     slider shows where it stands and a change moves each wedge by the difference.

     A slide reaches the wedges chosen: the wedge alone, or every wedge of the group when the group row is chosen
     (wedgeSet, figureWedges.js). Every chosen wedge takes the same slide value. Layers welded to a wedge's ends ride it.

   Exports:
     slideOf(layer)                     the wedge's slide now (0 when it has none)
     outwardOf(layer)                   the wedge's bisector on the canvas, a unit vector pointing outward
     setSlide(tabId, set, value)        every wedge of set takes the slide value (not below zero)
     showSlideOnSlider(value)           the slider shows value
     slideHandles(tabState)             [{ layer, x, y }]: where the rings are on the canvas, one for each chosen wedge
     drawSlideHandles(tabState)         the rings, on the canvas
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { newTransform, linearOf, applyTransform } from "/draw/drawTransform.js";
import { mapLayers } from "./figureCentroid.js";
import { holdUndo } from "./figureUndo.js";
import { wedgeSet } from "./figureWedges.js";

const HANDLE_RADIUS = 7;      // px: the ring drawn at each wedge's tip
const HANDLE_COLOR  = "#e07000";


/* slideOf: the wedge's slide, 0 when it has never been slid. */
export function slideOf(layer) {
  return layer?.wedge?.slide || 0;
} // end slideOf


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


/* setSlide: every wedge of set takes the slide value (not below zero). Each moves along its own bisector by the
   difference from its slide now, with no turn and no change of size; one undo step; layers welded to a wedge's ends
   ride it (mapLayers). */
export function setSlide(tabId, set, requested) {
  const tabState = uiState.figures.tabs[tabId];
  const value = Math.max(0, requested);
  holdUndo(tabId, () => {
    for (const i of set) {
      const layer = tabState.figure.layers[i];
      const difference = value - slideOf(layer);
      if (Math.abs(difference) < 1e-9) continue;
      const direction = outwardOf(layer);
      const move = { a: 1, b: 0, c: 0, d: 1, e: difference * direction.x, f: difference * direction.y };
      mapLayers(tabId, new Map([[i, { ...(layer.transform || newTransform()) }]]), move);
      layer.wedge.slide = value;
    }
  });
} // end setSlide


/* showSlideOnSlider: the Slide slider and its readout show value, after a drag of a ring changed it. The slider's
   input is named tab-draw-slide (figureSealedControls.js builds it in the Draw action area). */
export function showSlideOnSlider(value) {
  const input = document.getElementById("tab-draw-slide");
  if (!input) return;
  const shown = String(Math.round(value));
  input.value = shown;
  const wrap = input.closest(".ctrl-rangehdr-wrap");
  const readout = wrap ? wrap.querySelector(".ctrl-rangehdr-value") : null;
  if (readout) readout.textContent = shown;
} // end showSlideOnSlider


/* slideHandles: where each chosen wedge's ring is on the canvas: the middle of its rim ends, through its transform.
   None unless the chosen layer is a wedge. */
export function slideHandles(tabState) {
  const figure = tabState.figure;
  const active = figure.layers[figure.activeLayer];
  if (!active || !active.wedge) return [];
  return wedgeSet(tabState, figure.activeLayer).map((i) => {
    const layer = figure.layers[i];
    const spot = applyTransform(layer.transform || null, tipOf(layer));
    return { layer: i, x: spot.x, y: spot.y };
  });
} // end slideHandles


/* drawSlideHandles: a ring at the tip of each chosen wedge, on the main canvas. */
export function drawSlideHandles(tabState) {
  const canvas = window.drawCanvas;
  const context = canvas?.getContext("2d");
  if (!context) return;
  context.save();
  context.lineWidth = 2;
  context.strokeStyle = HANDLE_COLOR;
  context.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const handle of slideHandles(tabState)) {
    context.beginPath();
    context.arc(handle.x, handle.y, HANDLE_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
} // end drawSlideHandles

// end figureSlide.js
