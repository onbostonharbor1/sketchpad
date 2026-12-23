# To Do

## Changes to check: controls

- [ ] **Controls tabs**: Draw, Figures and Gallery scripts show Standard, Shape and Vary. Standard keeps the same order, greyed where there is no such setting. (CT1)
- [ ] **Control macros**: Move X, Move Y, Scale and Rotate are now in Control Macro Defaults. (CT2)

## Changes to check: break apart and wedges

- [ ] **Break apart** of a Circular Parabola leaves the whole wedge family chosen. (BA8)
- [ ] **Bisectors** move, turn and size with the whole wedge family. (BA9)
- [ ] **Spread all** shows for one wedge or the family, and is greyed for a wedge taken out of its group. (BA10)

## Changes to check: the look

- [ ] **Quiet colours** (Utilities > Settings > Look): white and grey, tab colour as the accent; untick to go back. (LK1)
- [ ] **Flat tabs** (Utilities > Settings > Look): words with a line under the chosen one; untick for the folder tabs. (LK2)
- [ ] **One-line sliders**: arrows and limits show when the pointer is on the row. (LK3)
- [ ] **Flat buttons**: the "v" is now "⋯", and the layer marks are drawn pictures. (LK4)
- [ ] **Cards without frames**: bigger pictures, category names without underscores. (LK5)
- [ ] **Canvas**: white round it, and −, +, Fit are faint until the pointer is on them. (LK6)

## Version 1.2

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.
- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)
- [ ] **Picture frames**: test out and create system for creating them. This is probably a new tab within utility.
- [ ] **Bug wedges**: after a wedge family has been moved, Rotate and Scale still work about the original centre, not the family's new one. (BA11)
- [ ] **Bug Circular Parabola**: Break apart a Circular Parabola, right-click one wedge's number and choose Leave family. Change that wedge's Steps: the others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own. (FAM1)

## Parametrics

- [ ] Aswer the design questions, then build. Still open: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. (S2)
- [ ] The simplified-curve overlay: a parametric shown as its actual curve and as a simplified one. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves: stitch one curve's points to another layer's.

## Other version 1.2 chnanges

- [ ] Chained point counts: a group of counts where changing one changes all, held to the narrowest range. (TP9)
- [ ] Look at an Inverse Star's guide and rigid switches, and at the shared macro defaults and overrides, and say whether the background kinds offered are the ones you want.
- [ ] Decide whether to have group macros, and how a member's own setting works inside a group. Keep the guide kind separate from the group type. (VB3)
- [ ] Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)

## Added Items
