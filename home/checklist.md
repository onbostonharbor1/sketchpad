# To Do

Changes to check come first, by area. Then things to add, then things for later and the decisions they wait on. Each line ends with its id, which Build changes and the Checking guide use (Home > Help > Build Documents). A ticked line has been checked.

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards.

## Changes to check: Draw, Home and browsing

- [ ] Help > Build Documents lists 13 documents: the six PDFs and two Markdown files named in D1 are gone, and Tutorials 1, 7 and 22 no longer send you to them. The Checking guide holds only the ids on this list (npm run check:guide says so). (H21)
- [ ] Gallery > Scripts > Generative > Strange Maps: pick Peter de Jong, Clifford, Popcorn and Gingerbread man and move a, b, c and d slowly (Popcorn and Gingerbread man want Orbits 20 or more). Spacing 1 shows the lace; Spacing 10 or more thins it to a count a template could use. Points and Connected both draw. Say what you would change. (G1)
- [ ] Gallery > Scripts > Generative > Fourier Smooth: Harmonics 1 gives a circle, more bring the corners back, 12 and up gives the star again. Try the three Sources. Then say whether you want the same smoothing on a Parametric curve's points (the shaper `fourierSmoothed` in draw/shapers.js is ready for it). (G2)
- [ ] Gallery > Scripts > Generative > Epicycles and Superformula: change the Seed, Circles, Largest speed and Falloff, and m, n1, n2, n3; raise Skip to see the curve as chords. Say which you would keep. (G3)
- [ ] Gallery > Scripts > Named parametric > Fourier Spectrum: with Curve Lissajous, A 3 and B 2, the bars show exactly four harmonics, two red at plus and minus 3 and two at plus and minus 2. Change Curve to Rose, Epicycloid and Limacon and watch which harmonics appear. Raise Ripple size and Noise: small bars appear and the curve roughens. Say what you would add. (G4)
- [ ] Gallery > Scripts > Named parametric > Fourier Filter: with a Lissajous (A 3, B 2), Ripple size 0.08 and Ripple frequency 20, Low-pass with To harmonic 5 leaves the clean Lissajous, High-pass from harmonic 15 shows only the ripple, Band-pass 18 to 22 picks out one band. Raise Skip to stitch the filtered curve with chords. Try a Rose and a Superellipse. Say whether this should be a button in Parametrics (the shaper `fourierFiltered` is ready). (G5)
- [ ] Gallery > Scripts > Named parametric > Fourier Epicycles and Fourier Hybrid: in Epicycles a Lissajous is drawn exactly by 4 Circles, a Rose by 2 or more, and Position walks the arm round the circles; in Hybrid the broad shape of Curve 1 takes the fine detail of Curve 2 above the Cutoff harmonic (try a Superellipse as Curve 1 with a Rose as Curve 2). Say which of the four Fourier scripts you would keep. (G6)
- [ ] Gallery > Scripts > Generative: Voronoi (Spiralize) still draws as before, and the new Voronoi Stitch appears in the same frame. In Voronoi Stitch try Style Corner stitch, Fan to centre and Both; Evenness 0 and 6; Reach 0.4; Cell gap 0 and 0.3; Colour by By cell and By size; Show sites. Say what you would change, and whether Voronoi (Spiralize) is the one you wanted to lose. (G7)


## Changes to check: controls, macros and settings


## Changes to check: Figures layout, layers and saving

- [ ] Open a saved figure from its card, in Figures: its subtab has no " *". Change something: " *" appears; save it: it goes. (H19)
- [ ] Open a saved figure, then click the Categories subtab: the left column holds only Figures Commands, Create Figure and Recent, none of the figure's sliders or Show boxes. Close the figure's tab the same way. (H20)

- [ ] Compare Figures: lay a saved and an unsaved version over each other, see-through, including the figure on screen over its last save. Change the opacity and swap top and bottom; neither drawing changes. Close it: dragging still works afterwards. (BR2, UI9)

## Changes to check: welds

- [ ] Insert a Parabola and a Line. Drag the Line's end onto nail 5 of the Parabola (Steps 20) with the mouse and right-click there to weld it. Select the Parabola and take Steps down to 10, by keyboard arrows one step at a time or by dragging: the weld and the Line's end are on the nearest nail, nail 3 of 10, however you got there, and Nails shows the cross there. Steps back to 20: nail 5. Click that nail: no second point. Ctrl+Z undoes the Steps change. A weld at a crossing that is not on a nail keeps its place when Steps changes. (W8)

## Changes to check: templates and frames

- [ ] Save a two-Line figure with Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit: it opens in Figures. Save a change: a new insert shows it, and one inserted before stays as it was. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change the frame's Steps: the Line's end stays at the same fraction of that side. (TP1, TP2, TP3)
- [ ] Insert a frame from Template... and a Line, and weld the Line's end to a side of the frame. Alt + drag that weld along the side: only the attached end slides. A second template cannot be welded to the first. (TP12)
- [ ] Insert a frame and a Line. Compare Show All with Show > Templates off and on, clicking Nails each time. Template lines show only when asked for and add no crosses. Show > Points shows the places you can weld to and does not change the image. (TP8)
- [ ] Weld a Line to two sides of a frame. Move the frame once: it moves once, and both ends follow. Move the Line: the unsealed frame follows, and no weld breaks. (TP2)

## Changes to check: containers

- [ ] Look at the dashed grey box round a sealed container and the Line's Rotate control, and decide whether they are what you wanted.
- [ ] Save a figure with one Line, Steps 1, as TestLine. In another figure, Figures Commands > Insert Figure... and insert TestLine. Check the sealed mark and the dashed grey box. Turn, move and resize the container: both crosses in Nails follow the line, and the box is not in the image. (CN1, CN3, CN7)
- [ ] Insert TestLine (a saved figure with one Line, Steps 1) twice in a new figure. Enter the first copy and add a Line. Leave and enter the second: only the first copy has the extra Line. (CN2)
- [ ] Nest containers two deep: insert TestLine (one Line, Steps 1) in a figure and save it as Outer; insert Outer in a new figure and save it as Board. Enter both containers from their layer menus. Add a Line, Undo and Redo it. Ctrl+S saves Board. Leave twice and reopen Board: Outer and TestLine are as they were. (CN4, CN5, CN6, O3)
- [ ] In Board (TestLine inside Outer inside Board), enter both containers. Inside the innermost one, Reset and Archive are greyed. Save and leave twice: the red dot on Save stays off. Change a Line: it comes back. (O10)
- [ ] Insert a saved figure as a container, put a Line's end near the container's top edge and right-click the edge. Move the container: the welded end follows. Enter it, add a longer Line and leave: the box grows and the end follows its edge. (CN8, CN9, CN10)
- [ ] A container can be moved, turned and resized evenly, never distorted. Its box can be welded to without showing its inside points. (CN13)
- [ ] Weld a Line to a container's box and set the container's Edge welds (layer menu). Translate: moving the Line moves the box, and a weld it cannot keep is shown broken. Full: two welds can turn and resize the box. The points inside stay private. (CN14)
- [ ] At most eight containers inside each other: try eight levels, a ninth insert, and an older file over the limit, losing no data. (CN12)
- [ ] Double-click nested containers, in the strip and on the canvas. Go straight back to the outer figure with the path above the controls. (CN15)

## Changes to check: break apart and wedges

- [ ] Break apart a Circular Parabola and every copy in a Multi. Each spoke stays with its curved rim. Compare with Draw. (BA1)
- [ ] The angle between a wedge's two radials stays fixed. One wedge moves and turns on its own; no skew, no uneven sizing, no separate change to a radial. (BA2)
- [ ] Break apart a Circular Parabola and a Multi. Wedges are never welded together, even where centres or rim ends meet. Move one: its neighbours stay. (BA3)
- [ ] Break apart makes each wedge a container. Its spoke and curved rim stay together through undo, save and reopen. (BA4)
- [ ] Points, colour, width and even size change on every wedge of the same breakup, in every copy, sized about the original centre. Moving and turning stay one wedge's own. (BA5)
- [ ] Break apart two objects. Delete one family and reopen the file: the other family still changes on its own, and each keeps its own breakup number. (BA7)
- [ ] Break apart a Circular Parabola, right-click one wedge's number and choose Leave family. Change that wedge's Steps: the others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own. (FAM1)
- [ ] In separate figures right-click the number of a Circular Parabola (Multi) and of a Regular Pursuit, and choose Break apart: each gives pieces you can edit. For the Multi, compare the curved rim with the original. (H16-5)
- [ ] Open an Inverse Star in Draw to compare against. In Figures compare the same star before and after Break apart: five nodes with no shortening, then seven nodes with Shorten 3. Expect two Parabolas per node and a centre guide. Hide the guide and compare the stitching at the tips and where it overlaps. (W4)
- [ ] Break apart a Regular Polygon: the original goes from the drawing, and each piece can be chosen. Undo and compare the outline with the original. (W5)

## Changes to check: the nail image

- [ ] A figure with one Line, Steps 1. Click Nails: two whole crosses. Save image for Snagit and compare the PNG with the preview. (O1)
- [ ] Insert a saved one-Line figure (Steps 1) as a container and hide it (its eye mark), then click Nails: both crosses are still there. Add another one-step Line away from the first: four crosses, the same after zoom, pan and Fit. (O2)
- [ ] Make a container holding a Line and a grey guide. Move, turn and resize the container, and compare Nails with Template lines on and off: the guide moves the same way and adds no nails. (O7)
- [ ] Compare Nails before and after deleting a layer: hidden stitches stay, deleted ones go, ends on one spot count once. Green points and lone weld marks add no nails. (O8)
- [ ] In Settings note the picture size and margin, then set size 500 and margin 300. Click Nails on a figure with one Line, Steps 1: a warning, and no image. Put both back. (O4)
- [ ] In Settings try a margin smaller than a cross's arm; put it back, then try a square design with Picture size 9000. Each time: a warning, and no part-made PNG. Put the settings back. (O9)
- [ ] Before approving the version, compare a design you have made with its Snagit PNG: the real nail places and margins at full size. (O6)

## Changes to check: files, logs and builds


## To add

- [ ] Finish the joined shapes scripts (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs).
- [ ] Work out the joined shapes algorithms. (S16)
- [ ] Finish bringing pursuit into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] Chords in Ellipse, part 2: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)
- [ ] Go through /docs and get rid of what is obsolete. On 22 December the Then-and-Next, V2, Architecture-Rethink and Rethink-From-Scratch PDFs, TIERS.md and FIGURE_FORMAT_V1.md went (the figure file format is now described only in ui/figures/figureModel.js); look at the 13 that are left in Help > Build Documents and say which more can go. (D1)

## Later, and the decisions it waits on

- [ ] Parametrics: answer the design questions, then build. Still open: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. (S2)
- [ ] The simplified-curve overlay: a parametric shown as its actual curve and as a simplified one. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves: stitch one curve's points to another layer's.
- [ ] Chained point counts: a group of counts where changing one changes all, held to the narrowest range. (TP9)
- [ ] Choose examples for the joined-shape scripts and algorithms, Figure 83 included, and say what a good join looks like. (S16)
- [ ] Play with Figure 83 (Gallery > Ideabook > scans).
- [ ] Test what frames can do.
- [ ] Look at an Inverse Star's guide and rigid switches, and at the shared macro defaults and overrides, and say whether the background kinds offered are the ones you want.
- [ ] Decide whether to have group macros, and how a member's own setting works inside a group. Keep the guide kind separate from the group type. (VB3)
- [ ] Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)
- [ ] Low priority. A Utilities template editor of its own, only if it can safely reuse Figures' editing, save and undo. Otherwise Edit goes on opening the template in Figures. (TP13)

## Added Items
