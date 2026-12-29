/* figureWeldNames.js
   ============================================================
   Figures Tab -- Weld Words (28 December 2026, worklist items 231 and 232)
   ============================================================
   Role:
     Says in words which points a weld joins and whether it is met. Used by
     Place mode's readout (ui/placeMode.js) and the Show welds panel
     (figureWeldPanel.js), so both name a point the same way. Words only: no
     drawing, no moving, no mouse.

   A point is named as the layer menu names a layer, "Layer 2 · Regular
   Polygon", then where on it the point is: "nail 7 of line 1" for a green
   point or a weld on a nail, "handle 3" for a point on the object's own handle.

   How a weld was made is kept on it as weld.how, a short code set where the weld is made
   (createOrJoinWeld, figureWeldModel.js); howWords turns the code into words.

   Exports:
     howWords(how)
     layerWords(figure, layerIndex)
     pointWords(tabState, point)
     weldWords(tabState, weld)
     weldStateWords(figure, weld)
   ============================================================ */

import { layerLabel, layerName } from "./figureModel.js";
import { pointByN, weldIsMet } from "./figureWeldModel.js";
import { armsOf, nailNumberOf } from "./figurePoints.js";
import { setting } from "/ui/settings.js";


// The codes of weld.how and what the panel says for each.
const HOW_WORDS = {
  "right-click":      "a right-click",
  "handle drop":      "a handle dropped on a handle",
  "parabola corner":  "the Parabola button's corner weld",
  "drag insert":      "a dragged insert",
  "centroid move":    "a move or turn that ended with a handle on another handle",
  "tied starts":      "two lines tied at their starts",
  "same object":      "two points of one object joined",
  "frame slide":      "a slide along a frame",
  "break apart":      "Break apart"
};


/* howWords: how a weld was made, in words ("unknown" for a weld with no code: one made before it was kept). */
export function howWords(how) {
  if (!how) return "unknown";
  return HOW_WORDS[how] || how;
} // end howWords


/* layerWords: "Layer 2 · Regular Polygon". */
export function layerWords(figure, layerIndex) {
  return "Layer " + layerLabel(figure, layerIndex) + " · " + layerName(figure, layerIndex);
} // end layerWords


/* pointWords: one point in words: its layer, then "nail 7 of line 1" or "handle 3". */
export function pointWords(tabState, point) {
  const figure = tabState.figure;
  const layer  = layerWords(figure, point.layer);
  if (point.kind === "handle") return layer + ", handle " + (point.h + 1);

  const instance = tabState.instances[point.layer];
  const arms     = instance ? armsOf(instance) : [];
  const armIndex = arms.findIndex((arm) => arm.id === point.arm);
  if (armIndex < 0) return layer + ", a point on a line that has gone";
  return layer + ", nail " + nailNumberOf(point, arms[armIndex]) + " of line " + (armIndex + 1);
} // end pointWords


/* weldWords: all the points of a weld, as pointWords gives them, joined with " with ". */
export function weldWords(tabState, weld) {
  const words = [];
  for (const member of weld.members) {
    const point = pointByN(tabState.figure, member.n);
    if (point) words.push(pointWords(tabState, point));
  }
  return words.join(" with ");
} // end weldWords


/* weldStateWords: "met" when the weld's points coincide (to the solver's tolerance), else "broken". */
export function weldStateWords(figure, weld) {
  return weldIsMet(figure, weld, setting("solverTolerance")) ? "met" : "broken";
} // end weldStateWords
