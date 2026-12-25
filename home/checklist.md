# To Do

## Changes to check: controls

- [ ] **Rectangle in a saved template** comes in where it was saved, not at the default corners. (RC1)
- [ ] **Radiate Undo** takes back one move at a time. (RAD1)

## Version 1.2

- [ ] **Chained point counts**: a group of counts where changing one changes all, held to the narrowest range. (TP9)
- [ ] **Grouping macros**: Decide whether to have groupings of macros, and how a member's own setting works inside a grouping. Keep the guide kind separate from the group type. (VB3)
- [ ] **Reflection**: Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)

## Joined Shapes

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.

## Pursuit curves

- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)

## Picture Frames

- [ ] **Picture frames**: test out and create system for creating them. This is probably a tab within utilities

## Parametrics

- [ ] Answer the design questions, then build. Still open: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. (S2)
- [ ] The simplified-curve overlay: a parametric shown as its actual curve and as a simplified one. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves: stitch one curve's points to another layer's.

## Jitter, etc.

- [ ] what functions added to vary
- [ ] create nodes work

## Added Items
- [ ] **Drag to add a line or parabola**: drag from the Line or Parabola button into position on the canvas. Remove the pencil key. An end point or midpoint near an end point or midpoint of another object snaps to it and is welded, including the midpoint of a parabola (where its two lines join).
