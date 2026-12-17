/* draw/wedgeSlide.js
   ============================================================
   Draw -- the slide rule shared by Draw's Inverse Star and Figures' break apart (17 December)
   ------------------------------------------------------------
   Role:
     A break-apart wedge slides along its own bisector by a distance (its slide). One wedge
     is moved by a drag; with Rigid ticked every wedge takes the same slide, so the star
     moves as one. Draw (drawRegistry/curve_stitch/inverseStar.js, slideHandles) and Figures
     (ui/figures/figurePointer.js, dragWedge) both use this one function.

   Exports:
     slideWedge(slides, which, s, rigid)
   ============================================================ */

/* slideWedge(slides, which, s, rigid): the slides after wedge `which` is set to s.
   rigid: every wedge takes s. Otherwise only wedge `which` changes. Returns a new array. */
export function slideWedge(slides, which, s, rigid) {
  if (rigid) return slides.map(() => s);
  return slides.map((old, k) => (k === which ? s : old));
} // end slideWedge
