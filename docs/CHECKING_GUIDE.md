# Checking guide

Up to date through Build 520. This guide covers exactly the items in `home/checklist.md` under "Changes to check", in the checklist's order, each under its id. It is not a history: earlier guides are in git. `npm run check:guide` compares the ids in the two files; each build adds an entry here for every line it adds there (CLAUDE.md, Commit hygiene).

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards. Say "pass", "fail" or what you would change; tick the checklist line when you have looked.

## Changes to check: Draw, Home and browsing

### H21. Obsolete documents gone

**Do:** Home > Help > Build Documents. Open Tutorials 1, 7 and 22 (Read / Try lines).

**See:** 13 documents. No Sketchpad-Then-and-Next, Sketchpad-V2-*, Architecture-Rethink, Rethink-From-Scratch, TIERS or FIGURE_FORMAT_V1. The tutorials name docs/BUILD_CHANGES.md, docs/DECISIONS.md and the header of ui/figures/figureModel.js instead. In a terminal, `npm run check:guide` says OK.

**Code:** docs/ and help/BuildDocs (made by `npm run help:builddocs`); `node/checkGuide.mjs`.

### G1. Strange Maps

**Do:** Gallery > Scripts > Generative > Strange Maps. Pick Peter de Jong, Clifford, Popcorn and Gingerbread man. Move a, b, c and d slowly. Popcorn and Gingerbread man want Orbits 20 or more. Try Spacing 1 and Spacing 10 or more. Try Draw as Points and Connected.

**See:** Spacing 1 shows the lace. Spacing 10 or more thins it to a count of points a template could use. Both Draw as choices draw. Say what you would change.

**Code:** `gallery/Scripts/Generative/strangeMaps.js`.

### G2. Fourier Smooth

**Do:** Gallery > Scripts > Generative > Fourier Smooth. Harmonics 1, then more, then 12 and up. Try the three Sources.

**See:** Harmonics 1 is a circle; more bring the corners back; 12 and up gives the star again. Say whether you want the same smoothing on a Parametric curve's points (the shaper `fourierSmoothed` in draw/shapers.js is ready).

**Code:** `gallery/Scripts/Generative/fourierSmooth.js`, `draw/shapers.js`.

### G3. Epicycles and Superformula

**Do:** Gallery > Scripts > Generative > Epicycles: change Seed, Circles, Largest speed and Falloff; raise Skip. Then Superformula: change m, n1, n2 and n3; raise Skip.

**See:** Epicycles draws one closed curve from a chain of turning circles; Skip shows it as chords. Superformula gives stars, flowers and rounded shapes. Say which you would keep.

**Code:** `gallery/Scripts/Generative/epicycles.js`, `gallery/Scripts/Generative/superformula.js`.

### G4. Fourier Spectrum

**Do:** Gallery > Scripts > Named parametric > Fourier Spectrum. Curve Lissajous, A 3, B 2. Then Curve Rose, Epicycloid and Limacon. Then raise Ripple size and Noise.

**See:** The bars under the curve show exactly four harmonics for the Lissajous: two red at plus and minus 3, two at plus and minus 2. Other curves show other bars (a Rose two). Ripple size adds small bars near the Ripple frequency; Noise adds many small ones. Say what you would add.

**Code:** `gallery/Scripts/Named parametric/fourierSpectrum.js`, `draw/fourierCurves.js`, `fourierTerms` in `draw/shapers.js`.

### G5. Fourier Filter

**Do:** Gallery > Scripts > Named parametric > Fourier Filter. Curve Lissajous, A 3, B 2, Ripple size 0.08, Ripple frequency 20. Filter Low-pass with To harmonic 5; High-pass with From harmonic 15; Band-pass 18 to 22. Raise Skip (chords). Try a Rose and a Superellipse.

**See:** Low-pass leaves the clean pretzel with the ripple gone. High-pass shows only the ripple, as a wavy ring filling the canvas. Band-pass shows the ripple with a little more shape. Skip stitches the filtered curve. Say whether this should be a button in Parametrics (the shaper `fourierFiltered` is ready).

**Code:** `gallery/Scripts/Named parametric/fourierFilter.js`, `fourierFiltered` in `draw/shapers.js`.

### G6. Fourier Epicycles and Fourier Hybrid

**Do:** Gallery > Scripts > Named parametric > Fourier Epicycles. Curve Lissajous, A 3, B 2, Circles 4, then 2, then 12; move Position; untick Show circles. Then Fourier Hybrid: Curve 1 Superellipse, Curve 2 Rose, change Cutoff harmonic and Detail; tick Show the two curves; raise Skip.

**See:** Four circles draw the Lissajous exactly; fewer give a rounder curve. Position shows the arm at one moment. In Hybrid the broad shape is Curve 1 and the fine detail above the Cutoff harmonic is Curve 2's. Say which of the four Fourier scripts you would keep.

**Code:** `gallery/Scripts/Named parametric/fourierEpicycles.js`, `gallery/Scripts/Named parametric/fourierHybrid.js`.

### G7. Voronoi and Voronoi Stitch

**Do:** Gallery > Scripts > Generative. Open Generative Voronoi (the spiral one): move Sites, Seed, Evenness, Depth. Then open Voronoi Stitch: Style Corner stitch, Fan to centre and Both; Evenness 0 and 6; Reach 0.4; Cell gap 0 and 0.3; Colour by By cell and By size; Show sites and Show cell outlines.

**See:** Both are in the Generative frame and draw. Voronoi is the same picture as before this build. In Voronoi Stitch every cell is stitched: corners give small parabolas, Fan gives rays to the cell's centre; Colour by size runs blue to red. Say what you would change, and whether the spiral Voronoi is the one you wanted to lose.

**Code:** `gallery/Scripts/Generative/voronoi.js`, `gallery/Scripts/Generative/voronoiStitch.js`, `draw/voronoiCells.js` (the cells, shared by both).

## Changes to check: Figures layout, layers and saving

### H19. No mark on a figure just opened

**Do:** Figures, click a saved figure's card (for example aConstainer > aContainer). Then change something, then Save.

**See:** The subtab reads "aContainer" with no " *" and the Save key has no red dot. After a change: " *" and the dot. After Save: both go.

**Code:** `openSavedFigure` in `ui/figures/figuresSave.js` (calls `updateSaveKey` once the snapshot is taken), `ui/figures/figuresNav.js`.

### H20. Categories after a figure

**Do:** Open a saved figure, then click the Categories subtab. Then reopen it, close its tab with the x, and look again.

**See:** The left column shows Figures Commands, Create Figure and (once you have opened a figure) Recent. None of the figure's Truncate, Shorten, Color, Steps or Show boxes.

**Code:** `switchToCategories` in `ui/figures/figuresNav.js`; Recent is drawn by `renderRecent` in `ui/categories.js`.

### BR2, UI9. Compare Figures

**Do:** Save a figure, then move one Line without saving. Figures Commands > Compare Figures: lay the saved and the unsaved versions over each other, including the figure on screen over its last save. Change the opacity and swap top and bottom. Close it and drag a handle.

**See:** Both Line positions are visible through the transparency. Neither drawing changes while you compare. After closing, dragging works as before.

**Code:** `ui/figures/figureCompare.js`.

## Changes to check: welds

### W8. A weld on a nail follows Steps

**Do:** Insert a Parabola and a Line. Drag the Line's end onto nail 5 of the Parabola (Steps 20) with the mouse, and right-click there to weld. Select the Parabola. Take Steps down to 10, once by keyboard arrows one step at a time, and once by dragging the slider. Put Steps back to 20. Click Nails. Click the nail. Ctrl+Z after a change of Steps. Then make a second weld where the Line crosses the Parabola's arm between two nails, and change Steps again.

**See:** At Steps 10 the weld and the Line's end are on nail 3 of 10 (the nearest nail to nail 5 of 20), by either route. Back at 20 they are on nail 5. Nails shows the cross at the weld. Clicking that nail adds no second point. Ctrl+Z puts the weld back on nail 5 of 20. The weld between nails stays where it is.

**Code:** `refreshPoints` and `fractionAfterStepsChange` in `ui/figures/figurePoints.js`; the weld partner follows through `propagateAfterChange` in `ui/figures/figureWeldMove.js`. Tutorial 7.20, task 10.

## Changes to check: templates and frames

### TP10. Save as template and Edit

**Do:** Save a two-Line figure with Figures Commands > Save as template... under a new name. Utilities > Templates, open it, Edit. Save a change in Figures. Insert the template into a new figure; look at one inserted before the change.

**See:** Edit opens it in Figures. A new insert shows the change; one inserted before is as it was.

**Code:** `ui/figures/figureTemplateCatalog.js`, `ui/utilities/utilitiesArtifacts.js`.

### TP1, TP2, TP3. A frame and a Line

**Do:** New figure: insert a frame from Template..., and a Line. Weld one end of the Line to a side. Move the sealed frame, and use Size. Unseal it, drag one corner, then change the frame's Steps.

**See:** The Line's end rides the frame when it is moved and resized, and stays at the same fraction of that side when the frame's Steps change.

**Code:** `ui/figures/figureTemplates.js`, `ui/figures/figureCentroid.js`, `rideFrame` in `ui/figures/figureWeldMove.js`.

### TP12. Sliding a weld along a frame

**Do:** Insert a frame from Template... and a Line, and weld the Line's end to a side of the frame. Alt + drag that weld along the side. Try to weld a second template to the first.

**See:** Only the attached end slides along the side. A second template cannot be welded to the first.

**Code:** `ui/figures/figureFrameSlide.js`.

### TP8. Template lines and Nails

**Do:** Insert a frame and a Line. Show All, with Show > Templates off and then on; click Nails each time. Turn Show > Points on.

**See:** Template lines show only when asked for and add no crosses to the Nails image. Show > Points shows the places you can weld to and does not change the image.

**Code:** `ui/figures/figureImage.js`, `ui/figures/figureNails.js`, `tabState.templateLines`.

### TP2. Two ends on a frame

**Do:** Weld a Line to two sides of a frame. Move the frame once. Then move the Line.

**See:** The frame moves once and both ends follow. The Line moves the unsealed frame with it and no weld breaks.

**Code:** `ui/figures/figureWeldMove.js` (`isFrame`, `attachedLayers`).

## Changes to check: containers

### (no id). Container box and Rotate

**Do:** Insert a saved figure as a container. Look at the dashed grey box round it, and at the Line's Rotate control.

**See:** Decide whether they are what you wanted. This is a decision, not a pass or fail.

**Code:** `ui/figures/figureContainers.js`.

### CN1, CN3, CN7. Insert a container

**Do:** Save a figure with one Line, Steps 1, as TestLine. In another figure: Figures Commands > Insert Figure... > TestLine. Look at the layer. Turn, move and resize the container. Click Nails.

**See:** One sealed layer with a dashed grey box. The three sliders act on the whole container. Both crosses in Nails follow the line and the box is not in the image.

**Code:** `ui/figures/figureInsertFigure.js`, `ui/figures/figureContainers.js`.

### CN2. Two copies of a container

**Do:** Insert TestLine twice in a new figure. Enter the first copy (right-click its number > Enter container) and add a Line. Leave. Enter the second.

**See:** Only the first copy has the extra Line.

**Code:** `ui/figures/figureEditors.js`.

### CN4, CN5, CN6, O3. Nested containers

**Do:** Insert TestLine in a figure, save it as Outer. Insert Outer in a new figure, save it as Board. Enter both containers from their layer menus. Add a Line, Undo, Redo. Ctrl+S. Leave twice. Reopen Board.

**See:** Ctrl+S saves Board. Undo and Redo act only inside the container you are in. After reopening, Outer and TestLine are as they were.

**Code:** `ui/figures/figureEditors.js`, `ui/figures/figureUndo.js`, `ui/figures/figuresSave.js`.

### O10. Innermost container

**Do:** In Board, enter both containers. Inside the innermost, look at Reset and Archive. Save, leave twice. Change a Line.

**See:** Reset and Archive are greyed inside the innermost container. After save and leaving twice the red dot on Save stays off. A change to a Line brings it back.

**Code:** `ui/figures/figuresNav.js` (`updateSaveKey`), `ui/figures/figureEditors.js`.

### CN8, CN9, CN10. Welding to a container's box

**Do:** Insert a saved figure as a container. Put a Line's end near the container's top edge and right-click the edge. Move the container. Enter it, add a longer Line and leave.

**See:** The Line's end welds to the box, and follows when the container moves. After you add a longer Line the box grows and the end follows its edge.

**Code:** `ui/figures/figureContainers.js`, `ui/figures/figureWelds.js`.

### CN13. Container moves evenly

**Do:** Move, turn and resize a container. Try to weld a Line to a point inside it, then to its box.

**See:** It is never distorted. Its box can be welded to without showing its inside points.

**Code:** `ui/figures/figureContainers.js`.

### CN14. Edge welds

**Do:** Weld a Line to a container's box and set the container's Edge welds (layer menu) to Translate. Move the Line. Then set Full, with two welds on opposite corners.

**See:** Translate: moving the Line moves the box, and a weld it cannot keep is shown broken. Full: two welds can turn and resize the box. The points inside stay private.

**Code:** `ui/figures/figureContainers.js`, `ui/figures/figureWeldMove.js`.

### CN12. Eight levels of containers

**Do:** Build containers inside each other to eight levels. Try a ninth insert. Open an older file that is over the limit.

**See:** Eight are allowed; a ninth is refused with a note; an older file over the limit opens and loses no data.

**Code:** `ui/figures/figureContainers.js`.

### CN15. Entering nested containers

**Do:** Double-click nested containers, in the strip and on the canvas. Use the path above the controls to go back.

**See:** Each double-click enters one level; the path takes you straight back to the outer figure.

**Code:** `ui/figures/figureEditors.js`, `ui/figures/figureLayerPanel.js`.

## Changes to check: break apart and wedges

### BA1. Break apart a Circular Parabola

**Do:** Break apart a Circular Parabola and every copy in a Multi (right-click the layer number > Break apart). Compare with Draw.

**See:** Each spoke stays with its curved rim, in every copy.

**Code:** `ui/figures/figureBreakApart.js`.

### BA2. Wedge angle

**Do:** Move and turn one wedge on its own. Change nothing else.

**See:** The angle between a wedge's two radials stays fixed. No skew, no uneven sizing, no separate change to a radial.

**Code:** `ui/figures/figureBreakApart.js`, `draw/wedgeSlide.js`.

### BA3. Wedges not welded

**Do:** Break apart a Circular Parabola and a Multi. Move one wedge.

**See:** Wedges are never welded together, even where centres or rim ends meet. Its neighbours stay.

**Code:** `ui/figures/figureBreakApart.js`.

### BA4. Wedges are containers

**Do:** Break apart. Undo, redo, save and reopen.

**See:** Each wedge is a container. Its spoke and curved rim stay together through undo, save and reopen.

**Code:** `ui/figures/figureBreakApart.js`.

### BA5. Changes reach every wedge

**Do:** After a break apart, change points, colour, line width and even size on one wedge. Then move and turn one.

**See:** The change reaches every wedge of the same breakup, in every copy, sized about the original centre. Moving and turning stay one wedge's own.

**Code:** `ui/figures/figureBreakApart.js`.

### BA7. Families stay apart

**Do:** Break apart two objects. Delete one family and reopen the file. Change a wedge of the other.

**See:** The other family still changes on its own and each keeps its own breakup number.

**Code:** `ui/figures/figureBreakApart.js`.

### FAM1. Leave family

**Do:** Break apart a Circular Parabola. Right-click one wedge's number > Leave family. Change that wedge's Steps, then another's. Ctrl+Z. Look at Leave family on a wedge already on its own.

**See:** The others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own.

**Code:** `ui/figures/figureLayerMenu.js`, `ui/figures/figureBreakApart.js`.

### H16-5. Break apart a Multi and a Regular Pursuit

**Do:** In separate figures right-click the layer number of a Circular Parabola (Multi) and of a Regular Pursuit, and choose Break apart. For the Multi, compare the curved rim with the original.

**See:** Each gives pieces you can edit.

**Code:** `ui/figures/figureBreakApart.js`.

### W4. Inverse Star

**Do:** Open an Inverse Star in Draw to compare against. In Figures compare the same star before and after Break apart: five nodes with no shortening, then seven nodes with Shorten 3. Hide the guide.

**See:** Two Parabolas per node and a centre guide. Compare the stitching at the tips and where it overlaps.

**Code:** `ui/figures/figureBreakApart.js`, `drawRegistry/curve_stitch/inverseStar.js`.

### W5. Regular Polygon

**Do:** Break apart a Regular Polygon. Choose each piece. Undo and compare the outline with the original.

**See:** The original goes from the drawing, and each piece can be chosen. After undo the outline matches the original.

**Code:** `ui/figures/figureBreakApart.js`, `drawRegistry/curve_stitch/regularPolygon.js`.

## Changes to check: the nail image

### O1. One Line, two crosses

**Do:** A figure with one Line, Steps 1. Click Nails. Save image for Snagit.

**See:** Two whole crosses. The PNG matches the preview.

**Code:** `ui/figures/figureImage.js`.

### O2. Hidden container

**Do:** Insert a saved one-Line figure (Steps 1) as a container and hide it (its eye mark). Click Nails. Add another one-step Line away from the first. Zoom, pan and Fit.

**See:** Both crosses are still there when hidden. With the second Line, four crosses, the same after zoom, pan and Fit.

**Code:** `ui/figures/figureImage.js`, `ui/figures/figureNails.js`.

### O7. Guide in a container

**Do:** Make a container holding a Line and a grey guide. Move, turn and resize the container. Compare Nails with Template lines on and off.

**See:** The guide moves the same way as the Line and adds no nails.

**Code:** `ui/figures/figureImage.js`, `ui/figures/figureTemplates.js`.

### O8. Nails and deleted layers

**Do:** Compare Nails before and after deleting a layer. Add a green point and a lone weld mark.

**See:** Hidden stitches stay; deleted ones go; ends on one spot count once. Green points and lone weld marks add no nails.

**Code:** `ui/figures/figureImage.js`, `ui/figures/figureNails.js`.

### O4. Margin too big

**Do:** Settings: note the picture size and margin, then set size 500 and margin 300. Click Nails on a figure with one Line, Steps 1. Put both back.

**See:** A warning, and no image.

**Code:** `ui/figures/figureImage.js`, `ui/settings.js`.

### O9. Margin too small, size too big

**Do:** Settings: try a margin smaller than a cross's arm; put it back. Then try a square design with Picture size 9000. Put the settings back.

**See:** Each time a warning, and no part-made PNG.

**Code:** `ui/figures/figureImage.js`, `ui/settings.js`.

### O6. Compare with the Snagit PNG

**Do:** Before approving the version, compare a design you have made with its Snagit PNG.

**See:** The real nail places and margins at full size are right.

**Code:** `ui/figures/figureImage.js`.
