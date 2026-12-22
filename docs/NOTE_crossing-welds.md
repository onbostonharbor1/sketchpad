# Welding a Line to a Crossing Point

20 December update. A right-click at a marked intersection of two unambiguous infrastructure arms creates fractional anchors without moving either arm. A third Line can attach at the weld. Only actual stitch ends contribute nails. Right-click a marked intersection of adjacent stitches on the curve to create an envelope anchor. Interior crossings are excluded. Changing Steps leaves the anchor at its original local position. An anchor alone adds no nail. If a protected layer cannot follow a drag, it stays in place and the broken lock identifies the separated weld. The original 6 December proposal follows.

Status on 14 December 2026 (`punch-list`): still not built. Right-clicking a purple crossing mark does not weld at the exact
crossing; `weldAtClick` still joins the nearest nails (`figureWelds.js`). What has changed around it since 6 December: the crossing marks were made truthful (7 December: a cross
only where a right-click would weld, grey rings while a drag or slider is held), S37's bend is built, a Line starts with 16
points (S38, so two Lines can be welded at the nearest points), and (14 December, built but not yet run) a weld is one shared
point that a plain drag moves alone. The text below is as written on 6 December; where it says "once built" or "S38 gives", read "built".

## Why

R3 (To Do section 5) is right as built: a right-click where two plain Lines cross shows a message, because a Line's only
points (nails) are its two ends and the stitching can't be welded. But Barry once added a Line whose end sat on a
crossing point, and the Phase A4 model has no way to do that.

## The idea

Let a crossing itself be a place to weld. A right-click right on a purple crossing mark welds the two lines at the
exact crossing, and nothing moves: both lines already pass through that spot, so neither layer has to come to the other.
Each member of the weld is an anchored point at its fraction along its own line, even though no nail is there.

A right-click anywhere else works as now, on the nearest nails.

## Barry's case, step by step

1. Choose one of the two crossing layers. Its crossings get purple marks.
2. Right-click the mark. The two lines are welded at the exact crossing. This works even for two plain Lines, since no
   nail is needed.
3. Drag the new Line's end near the weld disc and right-click the disc. This already works ("right-click a weld where
   another layer's line passes" adds that layer): the Line's nearest nail is its end, which is a handle, so the end
   moves onto the weld. Three layers are now held at the crossing.

## A small extra

Let a handle dropped on a weld disc join it, the same as a handle dropped on a handle. Step 3 becomes a plain drop. It
fits "ends are weld points". Today `findDropTarget` (`figureWelds.js`) finds handles only.

## What the template gets

The crossing weld and its disc are markers. The new Line's end is a stitch end, so the image (which always uses stitch
ends) puts a nail exactly at the crossing. That is what a nail board needs.

## Things to know

- **Magic points.** This brings back one of the deferred magic points, the crossing, ahead of the rest. Lobe tips,
  cusps and middles stay with the After release item "Creation of magic points".
- **Not the stitching item.** It is not the same as the After release item "Welding where the visible curves (the
  stitching) cross". That one is about the stitching; this one is about the lines the points sit on.
- **After the weld.** It behaves like any weld. Drag one of the lines and the others follow by the follow rule (and
  S37's bend, once built). The spot is then simply where they are held, not a recomputed crossing. Before A4 a weld on
  a crossing recorded a `feature` and followed the crossing when an object changed; that is not proposed here, since
  "where they are held" matches every other weld.
- **Sliding.** The weld's points sit between nails. Sliding steps along a line onto the nails: the first step lands on
  the neighbouring nail in the drag's direction. Once moved off, the exact crossing is gone; Undo brings it back.
- **Choosing.** Only the chosen layer's crossings are marked, so one of the two crossing layers must be chosen first.
  Choosing the new Line won't show where the other two cross.
- **R3 changes.** Two plain Lines can now be welded, but only right on their crossing mark. Off the mark, the message
  stays. R3's wording in To Do, and Tutorial 7, change with it.
- **Refusals.** As for any join: a weld that would pull another weld apart is refused.
- **Lines with their own points.** To Do item S38 gives a Line its own number of points. Two such Lines
  crossing can already be welded at their nearest points, as any two lines with nails can. The crossing weld still
  matters for a Line left at its two ends, and wherever the exact crossing falls between points.

## Where it touches the code

- `figureMagic.js`: `chosenLayerCrossings` already finds the crossings for the marks, but returns only `{ x, y }`. It
  would also give each crossing's two layers, arms and fractions.
- `figureWelds.js`: `weldAtClick` tries a crossing mark first (within a few pixels) and makes a weld of two anchored
  points that moves nothing. `findDropTarget` for the small extra.
- `figureNails.js` and `figurePointer.js`: `stepAlong` starts from a nail number; a weld point between nails needs its
  first step to land on a neighbouring nail.
- Figure format: no new fields. Anchored points already carry their fraction `t` (the field list in `figureModel.js`).
- Tests: the interaction stage gains a weld at the crossing of two Lines, then a third Line's end joined to it.
- Help: Tutorial 7 and the Overview figures page, when built.

## Cost

About the size of S37, or smaller: fractions at the crossing, a weld that moves nothing, the first slide step off it,
and the optional drop onto a weld disc.
