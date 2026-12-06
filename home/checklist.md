# To Do

Shown on Home > To Do, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 4 December 2026: the dated sections are folded into the topics they belong to, ticked and stale lines are gone,
and the sections are numbered from 1. Ids are kept, so the Checking guide still matches. Lines an automated test
already checks are left out.

## 1. Starting up and the tests on the PC
- [ ] SP2 With Sketchpad running, double-click sketchpad.bat again: the second window says a port is in use (5173 and 5174) and stops; the first Sketchpad is unaffected
- [ ] SP3 With only the Node service left running (close the Vite window), run sketchpad.bat: the check names port 5174 and stops
- [ ] SP4 Close Sketchpad's windows the way you normally do, then start again: it starts; if it says a port is busy, find the stray node in Task Manager and note how you closed the window (Add item)
- [ ] T8 After an intended drawing change, the regression report shows approved, now, overlay, flicker and difference
- [ ] T9 npm run test:stage lists the stages that run alone; npm run test:stage -- batch runs one in well under a minute and ends in PASS

## 2. Every tab, menus and Commands
- [ ] D3 On each tab, Commands (top left): Rebuild & Validate shows its report, Help closes the panel and opens help. Figures still has its two radius boxes, Utilities its timings
- [ ] D4 Open the "v" menu on a Draw object, a pattern, a gallery script, a Home item and a utility: each has the items it had before, and Edit Manifest still works
- [ ] B1 A greyed caption button looks greyed (pale text and border) and does not light up when the mouse rests on it

## 3. Home and Help
- [ ] H1 Home > To Do: scroll well down, go to another tab, come back to To Do: it opens where you were
- [ ] H2 Home > Help: open a long tutorial and scroll halfway; open a reflection; go back to the tutorial: halfway again. Leave Home and come back: the same
- [ ] H3 Home > Errors and Home > Notes keep their places the same way (for the session; a reload starts at the top)

## 4. Draw
- [ ] D2 Draw > Linked Circles > v > Step through the drawing, press |<: only the first circle shows, in red, and the words say "circle at ..., radius 100"
- [ ] N9 Draw > Rose, Points 400, Stitch All pairs: a dense drawing well under 2 seconds; no red bar
- [ ] D5 Draw > Chords in Ellipse: Spacing and Closest at (°) sliders; raise Spacing: the nodes crowd toward the left (180°) and spread toward the right, and the inner curve smooths; Closest at moves the crowded place round; Spacing 0 is as before

## 5. Figures
- [ ] FG1d The weld mark on a handle reads as a + (larger than the handle's dot), not a white ring
- [ ] FG1e Move one welded member so the discs no longer meet: the weld mark turns red
- [ ] FG5a With layer 2 chosen, right-click layer 1's number: layer 1 is chosen and a menu opens beside it with Color..., Break apart and Delete layer (Keep this layer on top is gone); caption menu v > Layer... opens the same menu
- [ ] FG8 Color...: pick a color; the number's chip changes as you pick, or at the latest when the chooser closes, without clicking anything else
- [ ] FG6 Figures Commands (top left): an Editing section with Hit radius and Weld snap radius only; type 150 and press Tab: a red line names it and the box goes back
- [ ] FG9 Open Insert... with a layer chosen whose handles lie under the panel: the handles do not show through, resting on a picture shows it large, and clicking one inserts it
- [ ] FG12 Insert Object is a button: it opens Shapes ▸, Curves ▸, then groups by Draw category; resting on a group shows its objects beside it; clicking one inserts it. A group of one object is that object
- [ ] FG13 Insert...: the pictures in the same groups, each group a box that scrolls on its own
- [ ] W1 Tie a Parabola's corner (wiggle its corner handle 2 px), then drag the corner: both sides stay joined
- [ ] FG10 Points Mode: put a disc on layer 1; choose layer 2 and click a few pixels from that disc on layer 2's line: "Welded." and layer 2 moves so the two are one point (its handle, if the disc is at a line's end)
- [ ] FG11 Shift-click the same way: the disc is placed but not welded, and nothing moves
- [ ] N2 Step through the drawing in Figures, press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [ ] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [ ] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
- [ ] N6 With Show intersections on, move the point and loop sliders to their highest: drawn within about a second; no freeze
- [ ] N7 Two crossing lines or a rose over a polygon, Points Mode: purple rings with a cross at the crossings
- [ ] T6i Save image for Snagit, open the PNG in Snagit, resize and tile it as you normally do: the crosshair centres stay sharp

## 6. Templates and artifacts
- [ ] A1a Template...: two groups, Guides and Artifacts (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve, Bounding box, then any flattened ones); an artifact comes in as its own blue layer with italic number, not dimmed when another layer is chosen, and absent from Final and the Snagit image
- [ ] A1b Rectangle, then a Parabola: drop a Parabola corner on a rectangle corner: "Attached."; drag the rectangle corner: the Parabola follows; move Size %: it still follows
- [ ] A1c Drop a handle in the middle of a rectangle side: "Attached (slides)."; drag that handle: it slides along the side and round the corner onto the next side
- [ ] A1d Alt-drag an attached handle: "Pulled loose." and it moves freely; in normal mode right-click a weld mark: "Weld removed."
- [ ] A1e Circle / Ellipse: drop a handle on the rim, then slide it round; widen the circle: the handle stays on the rim. Try Keep a circle on and off (exploration: does the bead feel right?)
- [ ] A1f Line: set divisions to 5, drop handles on the markers and between them
- [ ] A1g Grid: attach a Line's two ends to two grid points; drag one end: the whole grid moves and the other end goes with it; drag a grid corner: the attached points follow
- [ ] A1h Polygon: change Sides: it re-forms as a regular polygon and the notice warns; anything attached is not re-placed
- [ ] A1i Bounding box (Artifacts group) on a figure with stitch layers: a scaffold rectangle around them; attach parabolas to its corners and reshape the box
- [ ] A1j Utilities > Artifacts: a card with six pictures (and Flattened, if you have made any); click one: it shows with its sliders and handles; Back to the artifacts returns
- [ ] A1k Artifacts do not appear in Draw's categories, the Insert... panel, Insert Object, or Patterns
- [ ] A2a Parabola button: its corner is joined (a weld mark there); drag the corner: both arms go together. Alt-drag the corner, or right-click its weld mark, to part them; Draw's Parabola and the Insert panel's are not joined
- [ ] A2b Template... > Guides > Alignment grid: grey lines over the whole canvas; its sliders change Horizontal spacing, Vertical spacing and Rotation; drag its red origin handle to move it
- [ ] A2c With the grid showing, drag a handle of another layer near an intersection: it snaps there while you drag; Snap: to lines snaps to the nearer line instead; Snap: off stops snapping
- [ ] A2d Hold Shift while dragging: the handle moves freely; the arrow keys nudge without snapping
- [ ] A2e A handle dragged onto a scaffold corner or outline lying under the grid still attaches (the scaffold wins over the grid)
- [ ] A2f Template... > Alignment grid again: the same grid is chosen, not a second one; the grid is not in Final or the Snagit image
- [ ] A2g Build a rectangle (Artifacts) with lines across its middle, then caption > Flatten into artifact... and give a name: a message gives the lines and attach points; the figure is unchanged
- [ ] A2h In another figure, Template... > Artifacts lists it at the end; insert it: one blue layer named by its name; drag a corner: lines that bisected the box still bisect it; Size % works; handles attach to its corners, ends and crossings and slide along its lines
- [ ] A2i Utilities > Artifacts: a second card, Flattened, with its picture; click it to try it
- [ ] A2j Flatten again under the same name: it asks before replacing
- [ ] A3a Template... > Artifacts > Curve: two end handles; Bulge bows it either way, Skew leans the bow toward one end, Points sets the markers, evenly spaced along it
- [ ] A3b Attach a Curve's two ends to two corners of a scaffold Rectangle, then drag the rectangle's corners: the curve follows and keeps its shape
- [ ] A3c Drop a Parabola end on one of the Curve's markers: "Attached."; drop one between markers: "Attached (slides)." and it slides along the curve
- [ ] A3d Flatten a figure that has a Curve in it: the flattened artifact's attach points include the curve's markers, not every small joint along it
- [ ] A3e With the alignment grid showing, drag a flattened artifact's corner near an intersection: it snaps; with Shift it does not
- [ ] A3f Points Mode on a flattened artifact's layer: discs go on its lines

## 7. Making categories (outside Figures)
- [ ] C1 Draw: ask me to give an object a new category (or change one's category value): after a restart, Draw shows the new category, and Patterns has a folder of the same name
- [ ] C2 Make a new folder in gallery/Ideabook (or gallery/Scripts) by hand with one picture (or script) in it: it appears as a category with its picture, with no manifest entry needed; delete it again
- [ ] C3 An empty new folder in Gallery or Patterns: no card for it and no error
- [ ] C4 Save as Pattern from an object in one of the newer Draw categories (Circles, say): it lands in Patterns > Circles
- [ ] C5 Figures > Save As... with a new category name: a new card appears in Figures > Categories

## 8. Patterns, Gallery and Utilities
- [ ] I1a In 3D, scans, ideas or generative (no hint scripts) the Run script button is greyed and does not light up under the mouse
- [ ] I5 On a picture with a hint script, Run script: an overlay opens, the drawing on the left and its sliders on the right, titled Hint script: and the picture's name; the sliders change the drawing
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
- [ ] HT1 Home > Help > Tutorials: read the revised ones (listed in the session report); each matches what you see on screen
- [ ] HT2 Home > Help > Build Documents: rebuilt; the Checking guide's ids match this list

## 10. Decisions still yours
- [ ] Q1 Undo / redo is next (S1): say go when ready
- [ ] Q4 Templates still to spec: draggable alignment marks, the simplified-curve overlay, the settings page
- [ ] Q6 Merge claude/batch-dec4 into claude1 when satisfied (tell me; I fast-forward)

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] S1 Undo / redo (open: how many steps; Draw tab as well as Figures?)
- [ ] S2 Parametrics: answer the design questions, then build. Green points are expected to become magic points here (lobe tips, cusps, middles; deferred from Phase A4)
- [ ] S3 Templates: Barry respecifies them after Phase A4 (A4 settles only that scaffolds attach by right-click); alignment marks (the alignment grid, scaffolds, flattening and the Curve are built)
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

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83
