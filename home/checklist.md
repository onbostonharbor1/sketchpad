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

## 3. Home and Help
- [ ] BG1 Make an object fail to draw (or open a figure file that fails): its card gets a small red dot in the top right corner, in its own category (Draw, Figures, Gallery Scripts); hover over it: the error. Tick the error (error bar or Home > Errors): the dot goes (8 December, S6)
- [ ] BG2 While such an error is open, Home > Categories has an Errors frame with that item; click it: it opens. Tick the last one: the frame goes

## 4. Draw
- [ ] DF1 Draw > Categories shows the same categories and objects as before, with their pictures; open an object, Draw Commands > Show Script and Notes open its file (now drawRegistry/<category>/<name>.js); Reset Parameters works; Save as Pattern makes a pattern that runs (8 December: one folder per Draw category)
- [ ] DF2 An old pattern made from a Draw object (Patterns > circles > cycloid..., curve_stitch > inverseStar...) still runs
- [ ] LN1 Insert a Line in Figures, or open Line in Draw: it starts with Steps 15 (16 points, ends included). An old figure with a Line saved before still has its own count (one saved with Points 16 opens with Steps 15; one from before Points, Steps 1)
- [ ] NF1 Open an object in Draw, press Draw Commands: a "Do not use in Figures" box. Tick it, go to Figures: the object is not in Insert Object or Insert...; a figure already using it still opens. Untick: it is back. The tick is kept in drawRegistry/<category>/manifest.json
- [ ] AN1 Draw > open an object > caption v > Animate a setting...: a large overlay, the controls on the left. Choose a setting, From, To, Frames, press Start: the frames show one after another at the rate the slider sets, once, stopping on the last frame; the main display does not change (8 December, S18)
- [ ] AN2 Stop pauses; < Step and Step > move one frame; Start restarts from the first frame; a second setting moves together with the first
- [ ] AN3 Use these values (the button names them): the open object takes those values and the main display redraws; Ctrl+Z undoes it
- [ ] CN1 Every control label ends in one colon (Draw, Figures' layer panel, Gallery scripts, Ideabook hint scripts); buttons and headings have none (9 December)
- [ ] CN2 Parabola, Radiate, Circular Parabola, Inverse Star, Regular Polygon, Regular Pursuit, Boxes and Line all show Steps. An old figure (Figures > test) and a saved setting (Circular Parabola's 10 lobes) open with their own step counts
- [ ] CN3 Parametrics: Rotation (°) runs 0 to 360 and turns the drawing as before; Sweep and Animate on Rotation give the same pictures as moving the slider to those degrees

## 5. Figures
All of Figures, the Phase A4 lines (6 December) included; their steps are in docs/CHECKLIST_A4.md.
Layers and inserting
Undo
Points
Welds
Stepping
The image
- [ ] TW1 Weld a Line (Steps 6) to a Circular Parabola at a spoke and at the rim; resize, turn or move the Circular Parabola: the Line stretches and turns with it and both weld discs stay dark (8 December)
- [ ] GR1 While dragging a handle or a slider: grey rings at the crossings, moving with the drag; let go: each becomes a purple cross or a hollow purple ring
- [ ] DS1 Drag a handle (or move, turn or resize a layer by its centroid) so that a weld would come apart: the drag stops where every weld still holds, and a note says which weld ("Stopped: ...") until Tick; move the mouse back and the drag follows again. Alt-drag still pulls loose (8 December, D1)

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
- [ ] ST1 Utilities > Settings: every setting in its group, with its default in brackets and a ? whose hover text says what it does. Change one (Drawing time limit, Right-click weld reach, Other layers' strength): it takes effect at once and utilities/settings.json holds it; Reset takes it out of the file (8 December, S11)
- [ ] ST2 New objects: set Steps (or Line width): a new Parabola in Draw or Figures starts with it, and so does a new Line (Steps covers it now; Points is gone from Settings); objects without that setting are unchanged
- [ ] CN4 Gallery scripts with an angle (Lissajous δ, Rose phase, Golden and Nautilus 2 rotation, the harmonograph phases, Ribbon offsets, Curve Stitch and Oval Boat phase) show degrees (0 to 360, or -360 to 360) and draw as before (9 December)
- [ ] CN5 Ideabook hint scripts on a ring of nails show Steps (was Nails or Points) and no longer a second Steps slider that did nothing; those with two colours show Color 1 and Color 2
- [ ] CN6 Harmonograph, Rotary Harmonograph, Superformula, Maurer, Barnsley Fern, Lorenz, Hypocycloid (Many), Hypotrochoid 1 and Interactive, Rose Curve Interactive and Rose Curves (Many) show Scale (was Zoom, Scale Factor and so on) and work as before
- [ ] LG1 Utilities > Settings > Housekeeping > Keep logs for: set a number of days; Utilities > Tools > Stuff > Show Logs then offers the logs older than that, with Delete them (it asks first); an error log with an error not yet ticked is never offered. Empty: nothing offered (9 December)
- [ ] ST3 Canvas width or height changed: the canvas has the new size after Sketchpad is started again
- [ ] I6 Close (x) the overlay: back to the picture, nothing else changed; Run script works again
- [ ] Z1 Any script that writes its own text and returns nothing keeps that text; one that writes nothing still shows "(Script executed — no HTML returned)"

## 9. Help and tutorials (revised 4 December)

## 10. Decisions still yours
- [ ] Q4 Templates still to spec: draggable alignment marks, the simplified-curve overlay, the settings page

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] S4 Asset manager (a first Utilities > Artifacts list, with Flattened, exists)
- [ ] S7 Incorporate pursuit into draw registry
- [ ] S8 __Delete Pursuit__ (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention
- [ ] S16 Develop joined shapes algorithms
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
