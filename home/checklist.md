# To Do

Changes to check come first, by area. Then things to add, then things for later and the decisions they wait on. Each line ends with its id, which Build changes and the Checking guide use (Home > Help > Build Documents). A ticked line has been checked.

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards.

## Changes to check: Figures layout, layers and saving

- [ ] Compare Figures: lay a saved and an unsaved version over each other, see-through, including the figure on screen over its last save. Change the opacity and swap top and bottom; neither drawing changes. Close it: dragging still works afterwards. (BR2, UI9)

## Changes to check: templates and frames

- [ ] Insert a frame and a Line. Compare Show All with Show > Templates off and on, clicking Nails each time. Template lines show only when asked for and add no crosses. Show > Points shows the places you can weld to and does not change the image. (TP8)

## Changes to check: containers


## Changes to check: break apart and wedges

- [ ] Points, colour, width and even size change on every wedge of the same breakup, in every copy, sized about the original centre. Moving and turning stay one wedge's own. (BA5)
- [ ] Break apart a Circular Parabola, right-click one wedge's number and choose Leave family. Change that wedge's Steps: the others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own. (FAM1)

## Changes to check: the nail image

- [ ] Insert a saved one-Line figure (Steps 1) as a container and hide it (its eye mark), then click Nails: both crosses are still there. Add another one-step Line away from the first: four crosses, the same after zoom, pan and Fit. (O2)
- [ ] Make a container holding a Line and a grey guide. Move, turn and resize the container, and compare Nails with Template lines on and off: the guide moves the same way and adds no nails. (O7)
- [ ] Compare Nails before and after deleting a layer: hidden stitches stay, deleted ones go, ends on one spot count once. Green points and lone weld marks add no nails. (O8)

## Version 1.2

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.
- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)
- [ ] **Picture frames**: test out and create system for creating them. This is probably a new tab within utility.
- [ ] **Utilities template editor** of its own, only if it can safely reuse Figures' editing, save and undo. Otherwise Edit goes on opening the template in Figures. (TP13)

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
