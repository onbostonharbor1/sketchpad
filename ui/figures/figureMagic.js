/* figureMagic.js
   ============================================================
   Figures Tab -- Crossing Marks (Phase 8b; cut down in Phase A4)
   ============================================================
   Role:
     Marks where the chosen layer's lines cross the lines of the other
     visible layers: the places a right-click can weld (figureWelds.js
     weldAtClick). Only the chosen layer's crossings are marked, so a
     dense figure is not buried in marks (Barry, 2026-12-06).

   The mark: a small purple ring with a cross in it, as points mode
   used to show. Only infrastructure lines count -- the lines a
   layer's points sit on -- never the stitching, so two curves that
   visibly cross but whose lines do not get no mark (welding where
   stitching crosses is an After release item). Lines that merely
   meet at their ends (a corner, a weld) are not crossings, and nor
   are lines lying on top of each other. Guides and the alignment
   grid are left out. Worked out afresh on every redraw.

   History: Phase 8b's magic points (middles, crossings, lobe tips and
   cusps as named places to put a disc) were removed in Phase A4,
   since points now sit only on nails. "Creation of magic points" is
   on the To Do list for after release; git has the old code.

   Exports:
     chosenLayerCrossings(tabState)
     drawCrossingMarks(tabState)
   ============================================================ */

import { armsOf, armPoint } from "./figurePoints.js";
import { layersTopFirst } from "./figureNails.js";
import { findIntersections } from "/draw/intersections.js";

const MARK_SIZE = 5;                      // radius of the crossing mark
const INTERSECTION_COLOUR = "#a000c8";    // purple


// The arm as a list of canvas points. A straight arm is just its two
// ends; a list arm is its points from..to.
function polyline(arm, xform) {
  if (!arm.points) return [armPoint(arm, 0, xform), armPoint(arm, 1, xform)];
  const out = [];
  for (let i = arm.from; i <= arm.to; i++) out.push(armPoint(arm, i / arm.steps, xform));
  return out;
} // end polyline


/* ============================================================
   chosenLayerCrossings(tabState)
   ------------------------------------------------------------
   Every place where a line of the chosen layer crosses a line of
   another usable layer (figureNails.js layersTopFirst), guides left
   out: [{ x, y }]. Uses the grid search of draw/intersections.js,
   one pair of lines at a time; ends that only touch are dropped.
   ============================================================ */
export function chosenLayerCrossings(tabState) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const chosen    = figure.activeLayer;
  const layers    = layersTopFirst(tabState);
  if (!layers.includes(chosen)) return [];

  const others = layers.filter((li) => li !== chosen && figure.layers[li].role !== "guide");
  const found  = [];
  for (const arm of armsOf(instances[chosen])) {
    const pts = polyline(arm, figure.layers[chosen].transform || null);
    for (const li of others) {
      for (const other of armsOf(instances[li])) {
        const qts    = polyline(other, figure.layers[li].transform || null);
        const result = findIntersections([pts, qts], { mode: "between", countEnds: true, mergeDistance: 0 });
        for (const h of result.points) {
          // An end of either line touching the other is a meeting, not a crossing.
          const ends = [pts[0], pts[pts.length - 1], qts[0], qts[qts.length - 1]];
          if (ends.some((e) => Math.hypot(e.x - h.x, e.y - h.y) < 1e-6)) continue;
          if (!found.some((f) => Math.hypot(f.x - h.x, f.y - h.y) < 0.5)) found.push({ x: h.x, y: h.y });
        }
      }
    }
  }
  return found;
} // end chosenLayerCrossings


/* ============================================================
   drawCrossingMarks(tabState)
   ------------------------------------------------------------
   A small purple ring with a cross on each crossing of the chosen
   layer, on the main canvas.
   ============================================================ */
export function drawCrossingMarks(tabState) {
  const crossings = chosenLayerCrossings(tabState);
  if (!crossings.length) return;

  ctx.save();
  ctx.lineWidth   = 1.3;
  ctx.strokeStyle = INTERSECTION_COLOUR;
  ctx.fillStyle   = "#ffffff";
  const d = MARK_SIZE * 0.7;
  for (const c of crossings) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, MARK_SIZE, 0, 2 * Math.PI);
    ctx.fill();
    ctx.moveTo(c.x - d, c.y - d); ctx.lineTo(c.x + d, c.y + d);
    ctx.moveTo(c.x + d, c.y - d); ctx.lineTo(c.x - d, c.y + d);
    ctx.stroke();
  }
  ctx.restore();
} // end drawCrossingMarks

// end figureMagic.js
