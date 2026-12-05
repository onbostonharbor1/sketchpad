# To Do

Shown on Home > To Do, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 3 December 2026: open lines brought up to date with the changes of 2 December; lines an automated test already
checks were removed (the test suite covers them); section 19 is new.

## 0. Setting up

## 1. Every tab still works

## 2. Home

## 3. Home > Help

## 4. Errors

## 5. Lists from the folders (manifests are only notes now)

## 6. Draw

## 7. Curve library and shape palette

## 8. Figures
- [ ] FG1d The weld mark on a handle reads as a + (larger than the handle's dot), not a white ring
- [ ] FG1e Move one welded member so the discs no longer meet: the weld mark turns red

## 9. Patterns, Gallery and Utilities
- [ ] I1a In 3D, scans, ideas or generative (no hint scripts) the Run script button is greyed
- [ ] I2 Spot-check a few hints in each Ideabook folder; the Notes item (caption menu v > Notes) shows what each guessed
- [ ] I3 Read gallery/Ideabook/scripts/ideabookRoutines.js: its header lists every routine; everything draws through drawLine
- [ ] I4 Read gallery/Ideabook/scripts/pursuitEngine.js: its header maps each Pursuit script to the setting that covers it
- [ ] G1a Utilities > Tools > Thumbnails > Thumbnail size: the slider "Picture size (pixels)" and the line "Pictures are drawn N by N pixels"; change it, open a list: pictures resize
- [ ] G1b Regenerate thumbnails, Thumbnail size and Thumbnails on or off each show their own instructions on the right, not "(Script executed — no HTML returned)"
- [ ] G2 Utilities > Tools > ManifestFiles > Check Missing Images: lists only the items that cannot have a picture
- [ ] G3 Pictures now show for Alternating Shapes, Joined Parabolas bands, the Combinations, voronoi and the animated scripts, and for names with & or , (such as Circular Parabola & Inner Star)
- [ ] GS1 Gallery > Scripts > Curve Stitch > Alternating Shapes, and Alternating Shapes, each defined: each draws; its sliders change it
- [ ] GS2 Gallery > Scripts > Curve Stitch > Joined Parabolas with a band, and Joined Parabolas with a linked band: each draws; its sliders change it

## 10. Codespace (the iPad)

## 11. Tests to run on the PC (each should end in PASS, "0 failed" or "tests passed")
- [ ] T8 After an intended drawing change, the regression report shows approved, now, overlay, flicker and difference

## 12. Reading

## 13. Decisions still yours
- [ ] Q1 Undo / redo is next (S1): say go when ready
- [ ] Q4 Templates beyond guide layers, draggable alignment marks, the simplified-curve overlay, the settings page: each needs your spec
- [ ] Q5 Merge claude/tier-a into claude1 when satisfied (tell me; I fast-forward)

## 14. Added 6 November: stepping in Figures, intersections, time limit
- [ ] N2 Press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [ ] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [ ] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
- [ ] N6 With Show intersections on, move the point and loop sliders to their highest: drawn within about a second; no freeze
- [ ] N7 Figures, two crossing lines or a rose over a polygon, Points Mode: purple rings with a cross at the crossings
- [ ] N8 npm run test:intersections: 11 tests passed, including "20,000 points: ... crossings in ... ms" (tens of ms)
- [ ] N9 Draw > Rose, Points 400, Stitch All pairs: a dense drawing well under 2 seconds; no red bar
- [ ] N11 Patterns and gallery scripts you know, including slow ones, run as before; none says "Drawing stopped"

## 15. Added 6 November: tutorials and the help PDF

## 16. Combinations (6 November)
- [ ] CB1 Gallery > Scripts > Combinations > Framed Alternating Shapes: the shapes inside a slant frame
- [ ] CB2 Its Controls for list: Shapes shows the shapes' sliders, Frame the frame's; a slider in each changes only its own part
- [ ] CB3 Drag a shapes handle in the combination; then open Curve Stitch > Alternating Shapes: it is unchanged

## 17. Start-up port check (16 November)
- [ ] SP2 With it running, double-click sketchpad.bat again: the second window says a port is in use (5173 and 5174) and stops; the first Sketchpad is unaffected
- [ ] SP3 With only the Node service left running (close the Vite window), run sketchpad.bat: the check names port 5174 and stops
- [ ] SP4 Close Sketchpad's windows the way you normally do, then start again: it starts; if it says a port is busy, find the stray node in Task Manager and note how you closed the window (Add item)

## 18. Changed 27 and 28 November
- [ ] Z1 Any script that writes its own text and returns nothing (Regenerate thumbnails, Thumbnail size, Thumbnails on or off) keeps that text; one that writes nothing still shows "(Script executed — no HTML returned)"

## 19. Changed 2 December
- [ ] FG5a With layer 2 chosen, right-click layer 1's number: layer 1 is chosen and a menu opens beside it (Color..., Keep this layer on top, Break apart, Delete layer); Color... opens the color chooser and the number's chip changes color as you pick; caption menu v > Layer... opens the same menu
- [ ] FG6 Figures Commands (top left): an Editing section with Hit radius and Weld snap radius only; type 150 and press Tab: a red line names it and the box goes back
- [ ] T6i Open that PNG in Snagit, resize and tile it as you normally do: the crosshair centres stay sharp
- [ ] W1 Tie a Parabola's corner (wiggle its corner handle 2 px), then drag the corner: both sides stay joined (Welding walk-through, Walk-through 3)

## 20. Changed 3 December

- [ ] D2 Draw > Linked Circles > v > Step through the drawing, press |<: only the first circle shows, in red, and the words say "circle at ..., radius 100"
- [ ] D3 On each tab, Commands (top left): Rebuild & Validate shows its report, Help closes the panel and opens help. Figures still has its two radius boxes, Utilities its timings
- [ ] D4 Open the "v" menu on a Draw object, a pattern, a gallery script, a Home item and a utility: each has the items it had before, and Edit Manifest still works

## 21. Open software tasks

Everything still to be coded, in no particular order. Tick a line when it is built.

- [ ] S1 Undo / redo (open: how many steps; Draw tab as well as Figures?)
- [ ] S2 Parametrics: answer the design questions in Added Items, then build
- [ ] S3 Templates: alignment grids (built 4 December, section 23), alignment marks, scaffolding with one-way attachment and release; does an object placed on a template follow it when the template moves? (Scaffolds with two-way attachment built in Phase A1, section 22)
- [ ] S4 Asset manager (with templates; a first Utilities > Artifacts list came with Phase A1)
- [ ] S5 Nail review before output: nails too close to hammer (needs a size to measure against now that Snagit does the sizing)
- [ ] S6 Badges: problem items as a Home category
- [ ] S7 Incorporate pursuit into draw registry
- [ ] S8 Delete Pursuit (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention
- [ ] S9 Update tutorials and help (menus changed in Phase 15, Home > To Do, Save image for Snagit replacing Print template)
- [ ] S10 Restore cleanup (separate from undo)
- [ ] S11 Settings page, part of Utilities (contents undecided)
- [ ] S12 Simplified-curve overlay
- [ ] S13 Show/hide held in state
- [ ] S14 Fixed containers
- [ ] S15 Ellipse reshaping of points: compact them so the curve is smoother, perhaps built into the circular algorithm with a slider (points get nearer toward the centre, then expand back) Design (4 December): a pure shaper respace(points, strength, centre) in draw/shapers.js: same number of points laid along the curve by distance, the gap growing smoothly (cosine) from smallest at centre to largest opposite it; strength 0 is equal spacing. Works on any point array (closed or open). Controls by name in conventions.js ("spacing": Strength, Centre), so any ring-based object adds one word. Show or cap by the smallest gap (nails, S5). Later: spacing from the curve's own bend. Tests in test:shapers
- [ ] S16 Develop joined shapes algorithms
- [ ] S17 Stringify Parametrics
- [ ] S18 Add animation similar to sweep
- [ ] S19 Side panel bug: where the canvas runs under a side panel (Insert..., Commands), the canvas takes the mouse (its z-index, 2010, is above the panel's); hover and clicks there do nothing and the active layer's handles show through. Fix: lower #interaction-layer's z-index in css/overlay.css to just above its neighbouring canvases
- [ ] S20 Remove Keep this layer on top from the layer menu (stacking shows only in Show All, Final and the image, and barely matters there); keep drawOrder in the figure data so saved figures draw the same. When done, FG7 and FG5a list three items (T12a and T12b, its checks, dropped 4 December)
- [ ] S21 Keep the reading place: one helper, keepScroll(element, key) in ui/uiUtilities.js, writes each long view's scroll position through to a declared uiState.scroll map and restores it when the view is rebuilt. Home > Help keys it by page path (each page keeps its own place); then To Do, Errors, Notes, and the Draw, Patterns and Gallery category lists. For the session only
- [ ] S22 Points mode: click to place a point; if it is within the hit radius of a point on another visible layer, they are welded and become one point (the active layer's point moves onto the other: its handle if at an arm's end, else the layer shifts). Shift-click places without welding. Right-click a weld mark removes it. (Today a right-click weld leaves the two points apart, so the lines never meet.)
- [ ] S23 Bug (from I1a): in Gallery > Ideabook categories with no hint scripts (3D, scans, ideas, generative), the Run script button is not greyed, and its mouse-over still responds
- [ ] S24 Category cards: each card holds about 6 rows of pictures (to be adjusted) and has its own scrolling list when it has more
- [ ] S25 Gallery hint scripts in an overlay: Run script opens #overlayContainer over the image area, the drawing on the left and its sliders in a column on the right, Close at the top (no Prev or Next inside; Close returns to the picture). The canvas moves into the overlay while it is open, as Utilities > Artifacts does
- [ ] S26 Figures Insert Object as a menu with pull-offs, grouped: Shapes, Curves, then the other objects by their Draw category (a one-object category sits on the top level). The Insert... picture panel uses the same groups, each a card with its own scrolling list (S24). Grouping only; trimming and combining are yours
- [ ] S27 Curve (scaffold artifact): two end handles that attach to a framework; Bulge and Skew sliders shape it (a Bezier whose control points are worked out from the ends); a Points slider sets the nails, spaced evenly along its length; every nail an attach point and the curve an outline. Later, if wanted: a middle handle the curve passes through (curve fitting), free control handles

## 22. Phase A1: scaffold artifacts (3 December)

- [ ] A1a Figures > Template...: two groups, Guides and Artifacts (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Bounding box); an artifact comes in as its own blue layer with italic number, not dimmed when another layer is chosen, and absent from Final and the Snagit image
- [ ] A1b Rectangle, then a Parabola: drop a Parabola corner on a rectangle corner: "Attached."; drag the rectangle corner: the Parabola follows; move Size %: it still follows
- [ ] A1c Drop a handle in the middle of a rectangle side: "Attached (slides)."; drag that handle: it slides along the side and round the corner onto the next side
- [ ] A1d Alt-drag an attached handle: "Pulled loose." and it moves freely; in normal mode right-click a weld mark: "Weld removed."
- [ ] A1e Circle / Ellipse: drop a handle on the rim, then slide it round; widen the circle: the handle stays on the rim. Try Keep a circle on and off (exploration: does the bead feel right?)
- [ ] A1f Line: set divisions to 5, drop handles on the markers and between them
- [ ] A1g Grid: attach a Line's two ends to two grid points; drag one end: the whole grid moves and the other end goes with it; drag a grid corner: the attached points follow
- [ ] A1h Polygon: change Sides: it re-forms as a regular polygon and the notice warns; anything attached is not re-placed
- [ ] A1i Bounding box (Artifacts group) on a figure with stitch layers: a scaffold rectangle around them; attach parabolas to its corners and reshape the box
- [ ] A1j Utilities > Artifacts: one card with five pictures; click one: it shows with its sliders and handles; Back to the artifacts returns
- [ ] A1k Artifacts do not appear in Draw's categories, the Insert... panel, Insert Object, or Patterns

## 23. Templates: joined parabola, alignment grid, flatten (4 December)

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

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83
