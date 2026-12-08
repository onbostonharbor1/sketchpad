# To Do

Shown on Home > To Do, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 4 December 2026: the dated sections are folded into the topics they belong to, ticked and stale lines are gone,
and the sections are numbered from 1. Ids are kept, so the Checking guide still matches. Lines an automated test
already checks are left out.
6 December 2026 (Phase A4): points mode is gone, so its lines went; section 5 now holds all of Figures, undo and the
new way of working included (FG1e went: with joins and slides refused, a weld no longer comes apart in ordinary use);
section 6 is changed to attaching by right-click.

## 1. Starting up and the tests on the PC

## 2. Every tab, menus and Commands
6 December batch (S31, S34); steps in docs/CHECKLIST_dec6.md.
<<<<<<< HEAD
=======
- [x] SS1 Draw > any object > caption menu v > Show Script: the side panel shows its file (drawRegistry/...). Figures: Show Script is grey until the figure is saved, then shows the saved file. Notes (any tab) has only Open in VS Code
- [x] UN1 Draw > Parabola: drag a handle, press Ctrl+Z: it goes back; Ctrl+Y: it comes again. Move a slider, Ctrl+Z: the old value, and the slider shows it. Caption menu v > Edit > Undo and Redo do the same and are grey when there is nothing to do; Reset Parameters is one Ctrl+Z
- [x] UN2 Gallery > Scripts > Curve Stitch > Joined Parabolas (M×N): change Parabolas/Row, then Ctrl+Z; drag a shared point, then Ctrl+Z. The caption menu ends with Edit > Undo, Redo (only for scripts with sliders or handles)
- [ ] VS1 Go round every tab and subtab, open Help, Notes, an overlay and a menu: everything shows and hides as before (S13: one function does all showing and hiding now)
- [ ] VS2 Draw and Figures category lists and the sliders look as before after several tab switches (S14: they are index.html's own elements, reused)
- [ ] RT1 Leave and return to each tab: each comes back as it was left (S10: the never-used save hooks are gone)
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30

## 3. Home and Help

## 4. Draw
<<<<<<< HEAD
- [x] N6 Draw > Parametrics > Parametrics: tick Show Intersection Dots, then move Pointy-ness and Loops to their highest: drawn within about a second; no freeze (the time limit, not Figures)
=======
- [ ] N6 Draw > Parametrics > Parametrics: tick Show Intersection Dots, then move Pointy-ness and Loops to their highest: drawn within about a second; no freeze (the time limit, not Figures)
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30
- [x] SP1 Any curve or shape (Rose, Rectangle, Polygon ...): Spacing and Closest at (°) under Points. Raise Spacing: the points crowd toward Closest at and spread opposite it, the count the same; at 0 it is as before (S28)
- [x] TS1 Chords in Ellipse, Mode Taper (Both): move Taper smooth from 0 to 1. The tapers get longer and the place where each taper meets the steady chords loses its corner; 0 is as before. Then look for facets left in the inner curve: that decides S32's second part (S32)

## 5. Figures
All of Figures, the Phase A4 lines (6 December) included; their steps are in docs/CHECKLIST_A4.md.
Layers and inserting
Undo
Points
Welds
- [x] R4 Right-click a green point where another layer's line passes: it becomes a weld. Right-click a weld where a third layer's line passes: "Welded: layers 1, 2, 3."
<<<<<<< HEAD
- [x] R5 Right-click near a scaffold (Template... > Artifacts): the scaffold stays and the other layer comes to it, even when the other layer is the chosen one
- [ ] B1 Bend before refusing (S37): two Parabolas whose arms cross twice. Weld one crossing, then right-click the other: "Welded", and the joining Parabola's arm bends about its corner (its far end moves) instead of the layer shifting
- [ ] B2 Then slide either weld disc along a line, or drag a handle of either Parabola: the other one bends to follow; both discs stay dark (none red). The arrow keys on a disc do the same
- [ ] B3 A second weld on the same arm as the first (an arm crossing both arms of the other Parabola): refused, "Not welded: it would pull another weld apart, and bending the line does not help ..."; nothing moves
=======
- [ ] R5 Right-click near a scaffold (Template... > Artifacts): the scaffold stays and the other layer comes to it, even when the other layer is the chosen one
- [x] FG1d A weld shows as a dark disc; on a handle, the handle's red dot sits inside it
- [x] W1 Tie a Parabola's corner (wiggle its corner handle 2 px), then drag the corner: both sides stay joined
- [x] W2 Click a weld disc: a ring round it and the caption names its layers; Delete removes the weld, and nothing moves
- [x] W3 Drag a weld disc along one layer's line: it goes point to point along it and the other layer follows whole; drag it across the other way: it goes along the other line
- [x] B1 Bend before refusing (S37): two Parabolas whose arms cross twice. Weld one crossing, then right-click the other: "Welded", and the joining Parabola's arm bends about its corner (its far end moves) instead of the layer shifting
- [x] B2 Then slide either weld disc along a line, or drag a handle of either Parabola: the other one bends to follow; both discs stay dark (none red). The arrow keys on a disc do the same
- [x] B3 A second weld on the same arm as the first (an arm crossing both arms of the other Parabola): refused, "Not welded: it would pull another weld apart, and bending the line does not help ..."; nothing moves
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30
- [ ] L1 Line: Points slider (2 to 60): the line gets that many evenly spaced points; green points, the plus and welds use them; Final and the nail image show them. Size and Turn move the two ends about the middle; open the figure again and both sliders are back at 1 and 0 with the line where you left it (S38)
- [ ] L2 Weld to a Line's inner point, then change Points: the weld stays at the same fraction along the line (S38)
- [ ] SP2 Circular Parabola, Circular Parabola (Multi), Chords in Ellipse, Pursuit: the plus, green points and right-click welds work on their spokes, rims, rings and sides (S42)
- [ ] RS1 Click a layer's centroid, drag a corner square of its box: the layer grows or shrinks about its centroid, keeping its shape; welded layers follow; Ctrl+Z undoes it; a saved figure opens at the size it was saved (S41)
- [ ] J1 Insert a Parabola from Insert Object (its corner loose), right-click the corner: "Corner joined: layer N" (S39)
- [ ] J2 Drag one Parabola arm across the other (a bowtie), right-click where they cross: "Joined: two points of layer N"; drag either end and the join holds, the other arm bending (S39)
- [ ] G1 Choose another layer: the alignment grid stays readable, dimmed less than the other layers (S40)
- [x] P4 The small plus over a point is larger than before (S36)
- [x] OL1 Circular Parabola, Circular Parabola (Multi), Chords in Ellipse and Pursuit (temp) in a figure: right-click says there is nothing to weld; a handle dropped on another's handle welds and follows (S33; the tests check this too)
- [x] W5 A handle dropped on another layer's handle (an end-to-end join): dragging the joint reshapes both; the arrow keys nudge it 1 px
- [x] W6 A weld where one line's end meets the middle of another line: drag the end's handle along the other line and it slides along it
Stepping
- [x] N2 Step through the drawing in Figures, press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [x] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [x] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
The image
- [ ] T2 Save image for Snagit: the same nails as before; green points and weld discs are not in it; Final shows none of them either
- [ ] T6i Save image for Snagit, open the PNG in Snagit, resize and tile it as you normally do: the crosshair centres stay sharp

## 6. Templates and artifacts
- [ ] S3 Templates: Barry respecifies them after Phase A4 (A4 settles only that scaffolds attach by right-click); alignment marks (the alignment grid, scaffolds, flattening and the Curve are built)
- [ ] A1a Template...: two groups, Guides and Artifacts (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve, Bounding box, then any flattened ones); an artifact comes in as its own blue layer with italic number, not dimmed when another layer is chosen, and absent from Final and the Snagit image
- [ ] A1b Rectangle, then a Parabola: drop a Parabola corner on a rectangle corner: "Welded." (ends are weld points); drag the rectangle corner: the Parabola follows; move Size %: it still follows
- [ ] A1c Drag a Parabola corner near the middle of a rectangle side and right-click there: "Welded: layers 1, a." and the corner sits on the side's nearest point; drag the weld disc along the side: it goes point to point along the side and the corner follows
- [ ] A1d Alt-drag an attached handle: "Pulled loose." and it moves freely; click a weld disc and press Delete: "Weld removed."
- [ ] A1e Circle / Ellipse: drag a handle near the rim and right-click; drag the weld round the rim: it goes round point by point; widen the circle: the handle stays on the rim
- [ ] A1f Line: set divisions to 5; right-click a handle onto a marker; between markers it goes to the nearer one
- [ ] A1g Grid: attach a Line's two ends to two grid points by right-click; drag one weld along its row: it goes grid point to grid point and the grid stays; drag a grid corner: the attached points follow
- [ ] A1h Polygon: change Sides: it re-forms as a regular polygon and the notice warns; anything attached is not re-placed
- [ ] A1i Bounding box (Artifacts group) on a figure with stitch layers: a scaffold rectangle around them; attach parabolas to its corners and reshape the box
- [ ] A1j Utilities > Artifacts: a card with six pictures (and Flattened, if you have made any); click one: it shows with its sliders and handles; Back to the artifacts returns
- [ ] A1k Artifacts do not appear in Draw's categories, the Insert... panel, Insert Object, or Patterns
- [ ] A2a Parabola button: its corner is joined (a weld disc there); drag the corner: both arms go together. Alt-drag the corner, or click its weld disc and press Delete, to part them; Draw's Parabola and the Insert panel's are not joined
- [ ] A2b Template... > Guides > Alignment grid: grey lines over the whole canvas; its sliders change Horizontal spacing, Vertical spacing and Rotation; drag its red origin handle to move it
- [ ] A2c With the grid showing, drag a handle of another layer near an intersection: it snaps there while you drag; Snap: to lines snaps to the nearer line instead; Snap: off stops snapping
- [ ] A2d Hold Shift while dragging: the handle moves freely; the arrow keys nudge without snapping
- [ ] A2e A handle dragged onto a scaffold corner lying under the grid still welds (the corner wins over the grid)
- [ ] A2f Template... > Alignment grid again: the same grid is chosen, not a second one; the grid is not in Final or the Snagit image
- [ ] A2g Build a rectangle (Artifacts) with lines across its middle, then caption > Flatten into artifact... and give a name: a message gives the lines and attach points; the figure is unchanged
- [ ] A2h In another figure, Template... > Artifacts lists it at the end; insert it: one blue layer named by its name; drag a corner: lines that bisected the box still bisect it; Size % works; handles attach to its corners, ends and crossings and slide along its lines
- [ ] A2i Utilities > Artifacts: a second card, Flattened, with its picture; click it to try it
- [ ] A2j Flatten again under the same name: it asks before replacing
- [ ] A3a Template... > Artifacts > Curve: two end handles; Bulge bows it either way, Skew leans the bow toward one end, Points sets the markers, evenly spaced along it
- [ ] A3b Attach a Curve's two ends to two corners of a scaffold Rectangle, then drag the rectangle's corners: the curve follows and keeps its shape
- [ ] A3c Drag a Parabola end near one of the Curve's markers and right-click: it welds to the marker; drag the weld along the curve: marker to marker
- [ ] A3d Flatten a figure that has a Curve in it: the flattened artifact's attach points include the curve's markers, not every small joint along it
- [ ] A3e With the alignment grid showing, drag a flattened artifact's corner near an intersection: it snaps; with Shift it does not

## 7. Making categories (outside Figures)
- [ ] C1 Draw: ask me to give an object a new category (or change one's category value): after a restart, Draw shows the new category, and Patterns has a folder of the same name
- [ ] C2 Make a new folder in gallery/Ideabook (or gallery/Scripts) by hand with one picture (or script) in it: it appears as a category with its picture, with no manifest entry needed; delete it again
- [ ] C3 An empty new folder in Gallery or Patterns: no card for it and no error
- [ ] C4 Save as Pattern from an object in one of the newer Draw categories (Circles, say): it lands in Patterns > Circles
- [ ] C5 Figures > Save As... with a new category name: a new card appears in Figures > Categories

## 8. Patterns, Gallery and Utilities
- [ ] I6 Close (x) the overlay: back to the picture, nothing else changed; Run script works again
- [ ] I2 Spot-check a few hints in each Ideabook folder; the Notes item (caption menu v > Notes) shows what each guessed
- [ ] I3 Read gallery/Ideabook/scripts/ideabookRoutines.js: its header lists every routine; everything draws through drawLine
- [ ] I4 Read gallery/Ideabook/scripts/pursuitEngine.js: its header maps each Pursuit script to the setting that covers it
- [ ] G4 Gallery > Ideabook (and any long list of pictures): each card shows about six rows, then scrolls on its own; leave and come back: each card and the page keep their places
- [ ] G1a Utilities > Tools > Thumbnails > Thumbnail size: the slider "Picture size (pixels)" and the line "Pictures are drawn N by N pixels"; change it, open a list: pictures resize, and cards still stop at about six rows
- [ ] G1b Regenerate thumbnails, Thumbnail size and Thumbnails on or off each show their own instructions on the right, not "(Script executed — no HTML returned)"
- [ ] Z1 Any script that writes its own text and returns nothing keeps that text; one that writes nothing still shows "(Script executed — no HTML returned)"
- [ ] G2 Utilities > Tools > ManifestFiles > Check Missing Images: lists only the items that cannot have a picture
- [ ] G3 Pictures now show for Alternating Shapes, Joined Parabolas bands, the Combinations, voronoi and the animated scripts, and for names with & or , (such as Circular Parabola & Inner Star)
- [ ] GS1 Gallery > Scripts > Curve Stitch > Alternating Shapes, and Alternating Shapes, each defined: each draws; its sliders change it
- [ ] GS2 Gallery > Scripts > Curve Stitch > Joined Parabolas with a band, and Joined Parabolas with a linked band: each draws; its sliders change it
- [ ] CB1 Gallery > Scripts > Combinations > Framed Alternating Shapes: the shapes inside a slant frame
- [ ] CB2 Its Controls for list: Shapes shows the shapes' sliders, Frame the frame's; a slider in each changes only its own part
- [ ] CB3 Drag a shapes handle in the combination; then open Curve Stitch > Alternating Shapes: it is unchanged
- [ ] N11 Patterns and gallery scripts you know, including slow ones, run as before; none says "Drawing stopped"
- [ ] MD1 Draw > any object > Save as Pattern: open the new file in Patterns > caption v > Notes: its header has "Made: <day> <month> <year>, <time>" (S35)

## 9. Help and tutorials (revised 4 December)

## 10. Decisions still yours
- [ ] Q4 Templates still to spec: draggable alignment marks, the simplified-curve overlay, the settings page
- [ ] Q6 Merge claude/figures-redo (which holds claude/batch-dec4 too) into claude1 when satisfied (tell me; I fast-forward)

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] S4 Asset manager (a first Utilities > Artifacts list, with Flattened, exists)
- [ ] S6 Badges: problem items as a Home category
- [ ] S7 Incorporate pursuit into draw registry
- [ ] S8 __Delete Pursuit__ (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention
- [ ] S11 Settings page, part of Utilities (contents undecided)
- [ ] S16 Develop joined shapes algorithms
- [ ] S18 Add animation similar to sweep
- [ ] S32 Chords in Ellipse, part 2 (part 1, Taper smooth, built 6 December; TS1): if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it), with Spacing (how tight) and Width (how far it takes to return to normal), the count unchanged; it would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look

## 12. Version 1.0
- [ ] Test frame capability
- [ ] Finish joined shapes scripts
- [ ] Welding where the visible curves (the stitching) cross, not only where the lines the points sit on cross
- [ ] Using an algorithm to define the placement of objects
- [ ] Creation of magic points: green points expected to become magic points (lobe tips, cusps, middles; the Phase 8b kinds removed in Phase A4). General strategy (Barry, 6 December): a weld on a magic point keeps its relative position when the object changes, as S38's welds do when a Line's count changes
- [ ] Welding a Line to a crossing point: a right-click right on a purple crossing mark welds the two lines where they cross, and nothing moves; a Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home > Help > Build Documents)

## 13. Parametrics
- [ ] S2 Parametrics: answer the design questions, then build
- [ ] S12 Simplified-curve overlay
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83
