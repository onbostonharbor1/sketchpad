# To Do

## Changes to check: 27 December

- [ ] **Weld on a spoke tip resizes the object**: The object's radius changes to meet the weld; a weld that would pull another weld apart is refused with a note; welds are found about 20 px around the click. (B604)
- [ ] **Spokes weld starts then tips; no crash on a rim nail**: The starts weld first, then the tips, and one Undo takes both back. The rim weld gives no red error. (B606)
- [ ] **Centroid drop welds; disc over the centroid; cursors**: A dashed ring shows the handle it would weld to; on release the two sit together and weld. The weld disc shows over the diamond. The cursor is a resize arrow over corners and side squares and a hand over a handle or point. (B607)
- [ ] **Layers welded at two spots move together; Alt-drag a weld**: The other layer takes the same move and the welds stay. A layer with one shared spot, a locked layer and a template layer are left alone. The Alt-drag slides the weld with no crash. (B608, B609)
- [ ] **Home Scrapbook subtab**: Scrapbook lists the ticked items in frames by status; Categories lists the rest. The eight old favorites are in Scrapbook. An open error puts a red dot on the subtab holding the item, and each view has its own Errors frame. (B605)
- [ ] **Even spacing on library curves**: At 0 the points are as before, bunched at the cusps; at 1 they are evenly spaced along the curve. (B610)
- [ ] **Vary tab: Spacing bias, Jitter, Jitter mode, seed and spread**: The ranges are small (Jitter 0 to 4, Spacing bias -0.1 to 0.2): the change is sensed more than seen. Shake is gone. At 0 every curve draws as before. Bell leaves most points near home and sends a few further. (B611, B614)
- [ ] **Curve Chooser**: Only the chosen curve's settings show. The single-curve objects still work. (B612)
- [ ] **Harmonographs**: The first two carry their real titles and draw as before; the third has two pendulums on each axis with decay. (B617, B618)
- [ ] **Voronoi V2 handles and nine Turtletoy scripts**: A dragged site redraws its cells at once; changing Seed lays the handles out again. Each turtletoy script draws and its header names the author, address and licence. (B619)
- [ ] **Differential growth and flow field scripts**: Each draws a loop or flow lines and reruns after a drag. No two lines cross in the growth scripts. Nail spacing above 0 gives evenly spaced nails. (B620, B621)
- [ ] **Mesh scripts**: The mesh redraws at each drag; differentialMesh grows from a small grid or a loop without tangling. (B622)
- [ ] **Sand Spline and Convex Hull**: Sand Spline scatters dots about a curve. The hull and its strings follow each drag. (B623)
- [ ] **Branching Growth**: A tree of circles grows from each seed without overlaps and stays on the canvas; Marks changes what is drawn. (B625)
- [ ] **Helper files out of the Generative list**: No engine or helper file (repulsion, verlet, meshes and the Engine files) appears; they live in the lib folder. No error says a module has no runPattern(). (B626)
- [ ] **Docs brought up to date**: Parametrics matches the code after Build 623; Gallery Scripts covers the scripts with their attribution; the tutorials name Even spacing, the Vary tab and the Curve Chooser. (B624)

## Changes to check: 25 December cleanup


## Changes to check: controls


## Version 1.2

- [ ] **Cursor over every grab point in Figures** (the rest of the mouse-over, after the first step of handles, magic points and the bounding box's squares and corners): a weld disc (a sliding one gets its own look), the centroid, the rotation handle, `not-allowed` over a locked or pinned handle, and `grabbing` during a drag. The hover must give the answer the press would: one hit-test function used by both, in the press's priority order. It must be quick on a layer with hundreds of nails and skip work during a drag. (Barry 27 December)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)

## Joined Shapes

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.

## Pursuit curves

- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] **Break aprt**: needs definition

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

## Features: keep or drop

One line per feature, from the feature list of 25 December. Say which to drop.

## Features: Home


## Features: Draw


## Features: Draw objects


## Features: Figures


## Features: Patterns and Gallery


## Features: Utilities


## Features: App-wide


## Features: found in the full sweep

Added 25 December after going through the menus, tabs, keys and commands.


## Open issues


## Added Items
