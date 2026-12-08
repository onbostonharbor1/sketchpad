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
- [ ] VS1 Switch through every tab and back, open and close items: nothing looks different (S13: show and hide now done in one place, ui/visibility.js)
- [ ] VS2 Draw > Categories, open an object, switch tabs and come back: the category cards and the sliders are where they were (S14: #categories and #drawControls are written in index.html)
- [ ] RT1 Leave each tab somewhere (an open item, a scrolled list), go to another tab and back: each comes back as you left it (S10)
<<<<<<< HEAD
=======
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30

## 3. Home and Help

## 4. Draw
- [ ] PV1 Draw > Parametrics > Parametrics: in Select Pattern Variant the chosen variant is bold with a tick; choose the other and the tick moves (7 December)
<<<<<<< HEAD
=======
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30

## 5. Figures
All of Figures, the Phase A4 lines (6 December) included; their steps are in docs/CHECKLIST_A4.md.
Layers and inserting
Undo
Points
Welds
<<<<<<< HEAD
=======
- [x] R5 Right-click near a scaffold (Template... > Artifacts): the scaffold stays and the other layer comes to it, even when the other layer is the chosen one
>>>>>>> 8f8b0e03a019279a4fa554b3d50ff67474f04c30
- [x] L1 Line: Points slider (2 to 60): the line gets that many evenly spaced points; green points, the plus and welds use them; Final and the nail image show them. Size and Turn move the two ends about the middle; open the figure again and both sliders are back at 1 and 0 with the line where you left it (S38)
- [x] L2 Weld to a Line's inner point, then change Points: the weld stays at the same fraction along the line (S38)
- [ ] SP2 Circular Parabola, Circular Parabola (Multi), Chords in Ellipse, Pursuit: the plus, green points and right-click welds work on their spokes, rims, rings and sides (S42)
- [x] RS1 Click a layer's centroid, drag a corner square of its box: the layer grows or shrinks about its centroid, keeping its shape; welded layers follow; Ctrl+Z undoes it; a saved figure opens at the size it was saved (S41)
- [ ] J1 Insert a Parabola from Insert Object (its corner loose), right-click the corner: "Corner joined: layer N" (S39)
- [ ] J2 Drag one Parabola arm across the other (a bowtie), right-click where they cross: "Joined: two points of layer N"; drag either end and the join holds, the other arm bending (S39)
- [ ] G1 Choose another layer: the alignment grid stays readable, dimmed less than the other layers (S40)
- [ ] SE1 Tick See points (left panel, under Show All): a small dot in the layer's colour on every point of every visible layer's lines; green points, weld discs and handles stay on top. Untick: the dots go (7 December)
- [ ] SE2 Ctrl+right-click on the canvas: See points ticks; again: unticks; it never welds, and the tick box follows (7 December)
- [ ] R1 Open figures/test/weldProblem.json, right-click where pink, green and blue cross (upper left): "Welded: layers 2, 3, 1."; the red weld on the right stays red (an old weld already apart no longer blocks a new one)
- [ ] P1 Insert a Circular Parabola, then a Line across it (Points 7) crossing a spoke and the rim. Right-click the spoke crossing: welded. Right-click the rim crossing: welded; both ends of the Line moved, it turned and stretched about the first weld, both weld discs dark (pivot-stretch)
- [ ] P2 With that Line welded in two places, right-click a third crossing: refused, and the note names each layer and why it cannot move
- [ ] P3 A Parabola arm welded partway along whose corner is held is still refused (both ends must be free to turn and stretch)
- [ ] M1 Two Lines crossing, Points 2: a hollow purple ring (no cross) at the crossing; right-click it: "Not welded: layer N has no point near here ... Raise its Points, or drag an end onto the other line."
- [ ] M2 Raise Points on both to 3: the ring gets its cross, on the point where the weld will go (See points shows it); right-click: welded
- [ ] M3 While dragging a handle or a slider there are no crossing marks; let go and they come back for the new shape
- [ ] M4 Two Circular Parabola (Multi) layers crossing: after a quarter of a second the checking stops and the rest of the crossings show as grey hollow rings; a right-click on one still tries
- [ ] M5 A crossing that already has a weld disc has no mark
- [ ] N1 Any right-click weld or refusal: the note in the caption stays, with Tick in front; Tick clears it; the next note replaces it. A long note scrolls inside its box
- [ ] N2 A note arriving or going never moves the canvas: a drag started just as a note appears goes the way the mouse goes
- [ ] D1 Decide: a handle drag that cannot keep every weld (a layer welded to another in two places) goes ahead and leaves a weld red, while a right-click or slide is refused in the same case. Should a drag stop instead? (This is how the blue-green weld in weldProblem.json came apart)
Stepping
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
