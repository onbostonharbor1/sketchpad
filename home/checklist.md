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
- [x] SP2 With Sketchpad running, double-click sketchpad.bat again: the second window says a port is in use (5173 and 5174) and stops; the first Sketchpad is unaffected
- [x] SP3 With only the Node service left running (close the Vite window), run sketchpad.bat: the check names port 5174 and stops
- [x] SP4 Close Sketchpad's windows the way you normally do, then start again: it starts; if it says a port is busy, find the stray node in Task Manager and note how you closed the window (Add item)
- [x] T8 After an intended drawing change, the regression report shows approved, now, overlay, flicker and difference
- [x] T9 npm run test:stage lists the stages that run alone; npm run test:stage -- batch runs one in well under a minute and ends in PASS

## 2. Every tab, menus and Commands
- [x] D3 On each tab, Commands (top left): Rebuild & Validate shows its report, Help closes the panel and opens help. Figures still has its two radius boxes, Utilities its timings
- [x] D4 Open the "v" menu on a Draw object, a pattern, a gallery script, a Home item and a utility: each has the items it had before, and Edit Manifest still works
- [x] B1 A greyed caption button looks greyed (pale text and border) and does not light up when the mouse rests on it

## 3. Home and Help
- [x] H1 Home > To Do: scroll well down, go to another tab, come back to To Do: it opens where you were
- [x] H2 Home > Help: open a long tutorial and scroll halfway; open a reflection; go back to the tutorial: halfway again. Leave Home and come back: the same
- [x] H3 Home > Errors and Home > Notes keep their places the same way (for the session; a reload starts at the top)

## 4. Draw
- [x] D2 Draw > Linked Circles > v > Step through the drawing, press |<: only the first circle shows, in red, and the words say "circle at ..., radius 100"
- [x] N9 Draw > Rose, Points 400, Stitch All pairs: a dense drawing well under 2 seconds; no red bar
- [x] D5 Draw > Chords in Ellipse: Spacing and Closest at (°) sliders; raise Spacing: the nodes crowd toward the left (180°) and spread toward the right, and the inner curve smooths; Closest at moves the crowded place round; Spacing 0 is as before

## 5. Figures
All of Figures, the Phase A4 lines (6 December) included; their steps are in docs/CHECKLIST_A4.md.
Layers and inserting
- [ ] FG5a With layer 2 chosen, right-click layer 1's number: layer 1 is chosen and a menu opens beside it with Color..., Break apart and Delete layer; caption menu v > Layer... opens the same menu
- [ ] FG8 Color...: pick a color; the number's chip changes as you pick, or at the latest when the chooser closes, without clicking anything else
- [ ] FG6 Figures Commands (top left): an Editing section with Hit radius and Weld snap radius only; type 150 and press Tab: a red line names it and the box goes back
- [ ] FG9 Open Insert... with a layer chosen whose handles lie under the panel: the handles do not show through, resting on a picture shows it large, and clicking one inserts it
- [ ] FG12 Insert Object is a button: it opens Shapes ▸, Curves ▸, then groups by Draw category; resting on a group shows its objects beside it; clicking one inserts it. A group of one object is that object
- [ ] FG13 Insert...: the pictures in the same groups, each group a box that scrolls on its own
- [ ] T1 Template layers show as a, b ... in the strip, after the numbered layers; delete a and insert another template: it is a again
Undo
- [ ] U1 Insert a layer, press Ctrl+Z: it goes; Ctrl+Y: it comes back. Caption menu v > Edit > Undo and Redo do the same and are greyed when there is nothing to do
- [ ] U2 Drag a handle, slide a slider, change a layer's color, move a layer by its diamond: each is one Ctrl+Z, and after undoing a slider it shows its old value
- [ ] U3 Layer menu > Delete layer: no question; the caption says "Ctrl+Z brings it back", and it does. Break apart, then Ctrl+Z: one step
- [ ] U4 Save As a new name, then Ctrl+Z: the change is undone but the name stays
Points
- [ ] P1 No Points Mode tick box under Show All
- [ ] P2 Rest the mouse on a Parabola's arm: a small plus marks the point (nail) under it
- [ ] P3 Click that point on a layer that is not chosen: a green point appears, selected (black ring), that layer becomes the chosen one, and the caption says "Green point on layer N"
- [ ] P4 Arrow keys move the green point one point along its line; Shift moves ten; on a circle or ring it goes round past the end
- [ ] P5 Drag the green point: it goes point to point along its line, with the plus showing where it is; Delete removes it; Escape or a click on empty canvas deselects it
- [ ] P6 The other layers' handles show as pale red rings; press one and drag: that layer becomes the chosen one and the handle moves in the same motion
- [ ] X1 Purple rings with a cross mark where the chosen layer's lines cross the other layers' lines, and only the chosen layer's
Welds
- [ ] R1 Two Parabolas whose arms cross: right-click the crossing: "Welded: layers 1, 2." The chosen layer stays; the other shifts so the two points meet (the weld may be a few pixels off where you clicked)
- [ ] R2 Weld two layers at one crossing, then right-click a second crossing of the same two: "Not welded: it would pull another weld apart." and nothing moves (unless the points already meet there)
- [ ] R3 Right-click empty canvas, and where two plain Lines cross: a message explains (the stitching can't be welded; a Line's only points are its two ends)
- [ ] R4 Right-click a green point where another layer's line passes: it becomes a weld. Right-click a weld where a third layer's line passes: "Welded: layers 1, 2, 3."
- [ ] R5 Right-click near a scaffold (Template... > Artifacts): the scaffold stays and the other layer comes to it, even when the other layer is the chosen one
- [ ] FG1d A weld shows as a dark disc; on a handle, the handle's red dot sits inside it
- [ ] W1 Tie a Parabola's corner (wiggle its corner handle 2 px), then drag the corner: both sides stay joined
- [ ] W2 Click a weld disc: a ring round it and the caption names its layers; Delete removes the weld, and nothing moves
- [ ] W3 Drag a weld disc along one layer's line: it goes point to point along it and the other layer follows whole; drag it across the other way: it goes along the other line
- [ ] W4 Two layers welded at two places: dragging either weld is refused with a message, and the arrow keys too
- [ ] W5 A handle dropped on another layer's handle (an end-to-end join): dragging the joint reshapes both; the arrow keys nudge it 1 px
- [ ] W6 A weld where one line's end meets the middle of another line: drag the end's handle along the other line and it slides along it
Stepping
- [ ] N2 Step through the drawing in Figures, press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [ ] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [ ] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
- [ ] N6 With Show intersections on, move the point and loop sliders to their highest: drawn within about a second; no freeze
The image
- [ ] T2 Save image for Snagit: the same nails as before; green points and weld discs are not in it; Final shows none of them either
- [ ] T6i Save image for Snagit, open the PNG in Snagit, resize and tile it as you normally do: the crosshair centres stay sharp

## 6. Templates and artifacts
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
- [x] I1a In 3D, scans, ideas or generative (no hint scripts) the Run script button is greyed and does not light up under the mouse
- [x] I5 On a picture with a hint script, Run script: an overlay opens, the drawing on the left and its sliders on the right, titled Hint script: and the picture's name; the sliders change the drawing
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

## 9. Help and tutorials (revised 4 December)
- [x] HT1 Home > Help > Tutorials: read the ones revised on 6 December (7 and 23 above all, then 1, 3, 5, 14 and 20); each matches what you see on screen
- [x] HT2 Home > Help > Build Documents: rebuilt; the Checking guide's ids match this list

## 10. Decisions still yours
- [ ] Q4 Templates still to spec: draggable alignment marks, the simplified-curve overlay, the settings page
- [ ] Q6 Merge claude/figures-redo (which holds claude/batch-dec4 too) into claude1 when satisfied (tell me; I fast-forward)

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] S2 Parametrics: answer the design questions, then build
- [ ] S3 Templates: Barry respecifies them after Phase A4 (A4 settles only that scaffolds attach by right-click); alignment marks (the alignment grid, scaffolds, flattening and the Curve are built)
- [ ] S33 Check the objects with no lines to put points on (6 December): Circular Parabola, Circular Parabola (Multi), Chords in Ellipse, Boxes (temp) and Pursuit (temp). In Figures they can be welded only handle onto handle: no green points, no right-click welds. Barry thinks they are fine; check
- [ ] S34 Undo in Draw and gallery scripts (discussed 6 December): make figureUndo.js one shared undo module, each tab supplying how to copy and how to put back; Draw and scripts with scriptInfo copy params (sliders and handles write only there; manyRowsColumns keeps everything in params). One stack per open object or script; Ctrl+Z, Ctrl+Y and caption Undo / Redo on every tab. A script keeping state outside params comes back only partly. Check whether Patterns are edited the same way
- [ ] S35 The date a file was made, in the script files Sketchpad creates (Barry, 6 December: when made, only script files; it is for him, nothing in the system uses it). Today the only one is Save as Pattern's .js (patterns/<category>/<name><stamp>.js; the stamp in its name has month, day and time but no year). Suggested: a Made: line in the file's header, which the Notes popup shows. Not saved figures, flattened artifacts or Draw's saved settings (JSON, not scripts), nor the lists
- [ ] S36 The small plus over a point (P2) a little larger (Barry, 6 December): PLUS_ARM 7 and PLUS_HALO 8 in ui/figures/figureWeldMarks.js; perhaps 10 and 11, the size the old weld mark was
- [ ] S37 Bend before refusing (Barry, 6 December: a second weld between two layers was refused; welding a parabola's two arms into another's corner must work). When bringing a layer's point onto a weld point by shifting the layer would pull another weld apart, bend the arm instead: move the arm's end that is not held (not in a weld, not a tied corner) so the point lands exactly, the arm pivoting and stretching about its held end. Refuse only if both ends are held, or the arm is a ring or curve. Applies wherever a weld moves (right-click joins, slides, drags), so two welds reshape instead of locking. Pick the nearby point that moves the free end least. Follow rule becomes: handle moves; else the layer shifts; else the arm bends. Do it first among the Figures items
- [ ] S4 Asset manager (a first Utilities > Artifacts list, with Flattened, exists)
- [ ] S5 Nail review before output: nails too close to hammer (needs a size to measure against now that Snagit does the sizing); Spacing (D5) can crowd nodes, so it should show the smallest gap
- [ ] S6 Badges: problem items as a Home category
- [ ] S7 Incorporate pursuit into draw registry
- [ ] S8 Delete Pursuit (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention
- [ ] S10 Restore cleanup (separate from undo)
- [ ] S11 Settings page, part of Utilities (contents undecided)
- [ ] S12 Simplified-curve overlay
- [ ] S13 Show/hide held in state
- [ ] S14 Fixed containers
- [ ] S16 Develop joined shapes algorithms
- [ ] S17 Stringify Parametrics
- [ ] S18 Add animation similar to sweep
- [ ] S28 Spacing for the curve library and shapes: give makeRingObject the spacing group, so every curve gets Spacing and Closest at (Chords in Ellipse has it now)
- [ ] S29 Gallery > Scripts: a script with sliders puts them in the left panel with the pictures; consider the same overlay as the Ideabook hint scripts
- [ ] S30 Timings: time the drawing too (Draw redraw, each figure layer, flattening, thumbnails, a script's run, at the places that start the time-limit clock); test ?instrument at start-up, the slowest-first summary, and that unticking stops recording; a hand check of a real session (cold, warm, and on the iPad). Correct 127.0.0.1 to localhost in ui/instrument.js and anywhere else it is given as the address
- [ ] S31 Show Script on the caption menu on every tab, Draw included (drawRegistry/<object>.js); the Notes popup keeps only Open in VS Code
- [ ] S32 Smooth the inner curve of Chords in Ellipse without changing the number of nodes (5 December). (1) Taper smoothness: the chord span eases in and out of the taper along an S-curve instead of straight ramps, and the end shrinks one node at a time, not two; this removes the corners where the taper hands over (renderPattern, draw/drawEllipse.js); 0 = today. (2) If facets remain: local crowding opposite the start point (Rotation moves it), Spacing (how tight) and Width (how far it takes to return to normal), the count unchanged (the rest gives a little room). Replaces today's whole-loop Spacing; Closest at goes

## 12. After release
- [ ] Test frame capability
- [ ] Finish joined shapes scripts
- [ ] Integrate parametrics
- [ ] Welding where the visible curves (the stitching) cross, not only where the lines the points sit on cross
- [ ] Using an algorithm to define the placement of objects
- [ ] Creation of magic points: green points expected to become magic points (lobe tips, cusps, middles; the Phase 8b kinds removed in Phase A4)
- [ ] Welding a Line to a crossing point: a right-click right on a purple crossing mark welds the two lines where they cross, and nothing moves; a Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home > Help > Build Documents)
- [ ] Change the existing Line object so it has its own points (Barry, 6 December: in curve stitch a line is a series of points, not just two ends; a change to the existing object, not a new one). `drawRegistry/drawLine.js` gets a slider for its number of evenly spaced points (nails) between and including its ends; in Final it shows them. It already has Color and Line width. A saved Line has no count, so a missing count means 2, its ends only, and old figures draw as today; the object keeps its name. Open: scale and rotation sliders would be a second way to move the ends, fighting the handles and welds (a figure layer already rotates by its centroid), so drop them or make them one-shot moves of the ends; changing the count moves the inner points, so a weld on one either stops the change or keeps its fraction and slides (welds on the ends are safe). R3's message changes with it. Related ideas: a parabola as two such Lines joined point to point; one "path that gives N points" for line, arc and Bezier

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83
