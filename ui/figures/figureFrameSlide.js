/* figureFrameSlide.js
   ============================================================
   Figures Tab -- Moving a Weld on a Frame (TP12, Barry 9 December)
   ============================================================
   Role:
     Once an object's handle is welded to a frame (a weld template), a
     drag of that handle slides it along the frame instead of pulling
     it off:
       - the handle stays on the frame, jumping from one of the frame's
         points to the next (its span points, TP3), and the weld's place
         on the frame (the frame point's fraction along its span) follows;
       - brought within the weld snap radius of another frame's span, it
         is welded there instead, and the old weld to the first frame goes;
       - it never leaves the frame, so letting go away from it leaves the
         handle where it last was on the frame, still welded;
       - the frame itself never moves for it.
     Unwelding stays explicit: Delete on the weld disc, or an Alt-drag
     (which pulls the handle loose before the drag starts).

   How: the handle's snapPoint hook (figureLayers.js) asks frameSlideAt
   where the mouse should land; afterMove calls applyFrameSlide with that
   answer before the weld walk, so the frame's point is already on the
   handle and nothing tries to move the frame.

   Exports:
     frameSlideAt(tabState, layerIndex, h, at)   { x, y, frame, arm, t } or null
     applyFrameSlide(tabState, layerIndex, h, slide)
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { applyTransform } from "/draw/drawTransform.js";
import { armsOf, addAnchoredPoint, deletePoint, refreshPoints } from "./figurePoints.js";
import { nearestNailOnArm } from "./figureNails.js";
import { EPS, weldOf, createOrJoinWeld } from "./figureWeldModel.js";
import { isFrame } from "./figureWeldMove.js";


/* frameWeld(tabState, layerIndex, h) -> { mine, frameMember } or null
   The point on handle h of the layer, and the member of its weld that sits
   on a frame, when there is one. */
function frameWeld(tabState, layerIndex, h) {
  const figure = tabState.figure;
  const hp = tabState.instances?.[layerIndex]?.params?.points?.[h];
  if (!hp || isFrame(figure, layerIndex)) return null;
  const at = applyTransform(figure.layers[layerIndex]?.transform || null, hp);
  const mine = figure.points.find((p) => p.layer === layerIndex &&
    ((p.kind === "handle" && p.h === h) || Math.hypot(p.x - at.x, p.y - at.y) <= EPS) && weldOf(figure, p.n));
  if (!mine) return null;
  const member = weldOf(figure, mine.n).members.find((m) => isFrame(figure, m.layer));
  if (!member) return null;
  return { mine, frameMember: figure.points.find((p) => p.n === member.n) };
} // end frameWeld


/* ------------------------------------------------------------
   frameSlideAt(tabState, layerIndex, h, at) -> { x, y, frame, arm, t } or null
   Where a dragged handle welded to a frame lands for the mouse at `at`:
   the nearest point of another frame within the weld snap radius, else
   the nearest point of its own frame, however far the mouse is. null
   when the handle is not welded to a frame.
   ------------------------------------------------------------ */
// 14 December: a welded end point keeps its nail number on the frame (Barry: the weld does not slide, and a welded
// end point lengthens its arm and the frame's line). Off: the handle moves freely and the welds follow. Set true to
// restore the TP12 slide.
const FRAME_SLIDE = false;

/* frameSlideAt: resolve the frame slide constraint for a handle at the proposed position. */
export function frameSlideAt(tabState, layerIndex, h, at) {
  if (!FRAME_SLIDE) return null;
  const fw = frameWeld(tabState, layerIndex, h);
  if (!fw || !fw.frameMember) return null;
  const figure = tabState.figure;
  const own = fw.frameMember.layer;
  const nearestOn = (li) => {
    let best = null;
    for (const arm of armsOf(tabState.instances[li])) {
      const nail = nearestNailOnArm(arm, at.x, at.y, figure.layers[li].transform || null);
      if (nail && (!best || nail.d < best.d)) best = { ...nail, frame: li, arm: arm.id, f: nail.i / arm.steps };
    }
    return best;
  };
  const radius = uiState.figures.snapRadius;
  let other = null;
  figure.layers.forEach((layer, li) => {
    if (li === own || li === layerIndex || !isFrame(figure, li) || !layer.visible) return;
    const spot = nearestOn(li);
    if (spot && spot.d <= radius && (!other || spot.d < other.d)) other = spot;
  });
  const spot = other || nearestOn(own);
  return spot ? { x: spot.x, y: spot.y, frame: spot.frame, arm: spot.arm, f: spot.f } : null;
} // end frameSlideAt


/* ------------------------------------------------------------
   applyFrameSlide(tabState, layerIndex, h, slide)
   After the handle has moved to slide's spot: the frame's point goes
   there too (its fraction updated), or, on another frame, a point there
   joins the weld and the old frame point leaves it.
   ------------------------------------------------------------ */
export function applyFrameSlide(tabState, layerIndex, h, slide) {
  const fw = frameWeld(tabState, layerIndex, h);
  if (!fw || !fw.frameMember || !slide) return;
  const figure = tabState.figure;
  if (slide.frame === fw.frameMember.layer) {
    fw.frameMember.arm = slide.arm;
    fw.frameMember.f   = slide.f;
    fw.frameMember.nail = false;      // a place on the frame, not a nail
  } else {
    const fresh = addAnchoredPoint(figure, { layer: slide.frame, arm: slide.arm, f: slide.f, x: slide.x, y: slide.y, nail: false });   // a place on the frame, not a nail
    createOrJoinWeld(figure, fw.mine.n, fresh.n);
    deletePoint(figure, fw.frameMember.n);        // takes it out of the weld too
  }
  refreshPoints(tabState);
} // end applyFrameSlide

// end figureFrameSlide.js
