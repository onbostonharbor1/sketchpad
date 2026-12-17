# To Do

Shown on Home, To Do, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home, Help, Build Documents, Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 4 December 2026: the dated sections are folded into the topics they belong to, ticked and stale lines are gone,
and the sections are numbered from 1.

## 1. Starting up and the tests on the PC

## 2. Every tab, menus and Commands

## 3. Home and Help

## 4. Draw

## 5. Figures
- [x] Figures, Break apart on an object with a centre: the centre weld is locked. Alt-drag does not slide it and Delete does not remove it (GD3)
- [x] Figures, Break apart an object, then select one piece and open the layer menu: Rigid move is ticked. Move the piece: every piece welded to it moves by the same amount. Untick Rigid move: moving that piece moves it alone. Tick again to restore (RM1)
- [x] Figures, Regular Polygon, Break apart: each radial wedge is one piece, and the pieces weld where they share a radial (RP1)
- [x] Figures, a template (guide or frame) chosen, with objects welded to it: move, turn or resize the template with the box; the welded objects move, turn or stretch with it. A template has no weld of its own added (TM1)
- [x] Figures: a template is an ordinary object with a role. An object welded to a template moves, turns and resizes with it; the template also moves when the object does, as with any weld. A frame is not held back when something welded to it cannot follow. (TM2)
- [x] Figures: a frame (scaffold) with a Line welded to it. Move the Line by its box: the frame moves with it, and the weld stays met. Move the frame: the Line moves with it. A welded move that would pull a weld apart is stopped and the weld shows red, as for any object (TM3)
- [x] Draw, Inverse Star, caption menu: Break apart. The object is drawn as five wedges over the grey bisector guide. Drag a wedge's outer handle: it slides only along its bisector. With Rigid slide ticked, all wedges slide by the same amount; unticked, only the dragged wedge slides. Put together returns the star. Greyed for objects without Break apart (DB1)
- [x] Draw, Curves and Draw, Shapes: every curve and shape (Archimedean Spiral, Astroid, Cardioid, Epicycloid, Hypocycloid, Limacon, Lissajous, Rose, Superellipse, Polygon, Ellipse) draws as before, and its Size, Steps, Spacing, Outline, Stitch, Skip, Factor, Color and Line width work. One check of each is enough (RG1)
- [x] Figures, Commands panel, Break apart: with a layer chosen that has pieces, the button is enabled; it breaks that layer apart, the same as the layer menu. Greyed when the layer cannot break apart (FB1)
- [x] Draw: change a Square, Rotation or Line Size control on a Rectangle: the red handles move to the new corners, not left on the old ones (DR1)
- [x] Figures, a saved figure, caption menu, Edit Manifest: change the title or status, press OK: the figure's card in Figures, its category shows the new title. On an unsaved figure, Edit Manifest is shown greyed out, not hidden. The open figure's tab shows the new title at once (FM1)
- [x] Figures, Commands: Save, Save As..., Save as template... and Archive are buttons in the panel, under the Editing settings. Save and Save As... ask for a category and name the first time. Archive is greyed for an unsaved figure. Archive moves the saved file to the archive folder and closes the figure's tab; edits since the last save are named in the question first (FP1)
- [x] Figures: a note that is not an error (for example "Weld: layers 3, 2. Drag to slide it along a line; Delete removes it.") has no Tick and goes at your next mouse press or key press. A refusal or stop ("Stopped: ...", "Not moved: ...", "Locked: ...") keeps its Tick (FN1)

- [x] Figures, a Rectangle with a Parabola welded to one of its lines, Rectangular ticked: drag a parabola end point along the rectangle's line. The end slides along the line, the welded line lengthens or shortens, and the opposite line changes too, so it stays a rectangle. Built 15 December (PR1); browser test: test:weld-moves, side drag, ticked.
- [x] Same setup, Rectangular unticked: drag the parabola end point. The welded line lengthens or shortens and the opposite line stays where it was, so the rectangle is no longer a rectangle. Built 15 December (PR2); browser test: test:weld-moves, side drag, unticked.
- [x] Same setup, Rectangular ticked: drag the welded corner. The whole rectangle moves with the parabola. Unticked: only that corner point moves, freely. Built 15 December (PR3); browser test: test:weld-moves, corner drags.
- [x] Figures, Circular Parabola or Inverse Star with a welded rectangle corner: a weld that the solver cannot satisfy shows a broken-lock mark and nothing is refused. Not built yet (SV1)

## 6. Templates (respecified 9 December)
A template is a guide (grey, drawn against, never welded) or a weld template (blue, a frame: what is welded to it rides it).
Both come from Template...; your own are saved with Save as template... and kept in Utilities, Templates.

Stretching and sets of layers (TP1)

Riding a frame (TP2)
- [x] Template..., Artifacts, Rectangle, then a Line across it; right-click where the Line crosses each side: two square weld marks (TP5). Drag the rectangle's diamond, turn it, resize it, or move Size %: the Line rides along, both marks stay dark (TP2a)
- [x] Drag a corner of that rectangle with Rectangular ticked (the default): the corners stay at right angles and the opposite corner stays put, and the Line stretches with it. Untick Rectangular and the dragged corner moves alone. Square ticked makes the sides equal (TP2b)
- [x] Weld a Circular Parabola (or any object) to a rectangle or a circle template at one place only, then move or stretch the template: it rides just the same (TP2c)
- [x] Two templates overlapping: a right-click where they cross says "Two templates cannot be welded together." (TP2d)

Template points and guides (TP3)
- [x] A Rectangle template's controls: one Steps slider, the same count on all four sides, with Rectangular and Square tick boxes; each side's points show as small dots. A Circle / Ellipse has one Points slider, its dots spaced evenly round it (TP3a)
- [x] Weld a Line's end to a side between two dots, then change that side's points: the weld stays where it was (it may then sit between dots) (TP3b)
- [x] Template..., Guides: Rectangle, Polygon, Circle / Ellipse, Grid, Ruler, Alignment grid, Bounding box. A guide is grey and has the same controls; a right-click on it welds nothing (TP3c)
- [x] Drag another layer's handle near a template (guide or weld template): it jumps to the nearest dot; with the alignment grid showing, its Snap decides (to lines: anywhere on a side; off: no jump); Shift drags freely (TP3d)

Locked templates, marks, undo (TP4, TP5)
- [x] With another layer chosen, a template shows no handle rings and a press on its corner does nothing; choose the template (its letter) and its handles work (TP4a)
- [x] Delete a template layer: everything else stays where it is; the welds to it go (TP4b)
- [x] A weld to a template is a dark square; between two ordinary layers it is a dark disc. Ctrl+Z after riding, sliding or welding puts the whole figure back (TP5a)

Your own templates (TP6, TP10)
- [x] Build a small figure (a rectangle template and a line welded across it), then caption, Save as template...: asks a category and a name; the figure itself is unchanged (TP6a)
- [ ] In another figure, Template..., Templates lists it as "category: name"; insert it: one letter in the strip; choose it: its box moves, turns and stretches the whole of it; weld something to it: that rides it; it is not in Final or the Snagit image (TP6b)
- [ ] Utilities, Templates (it was Artifacts): Built-in (six pictures, click one to try it), then a card per category of your own with its picture; click one: Edit and Archive (TP10a)
- [ ] Edit: Figures opens it as its own figure with a note that figures holding a copy keep theirs; change it and Save: a figure that already had it is unchanged; Save As makes a variant (TP10b)
- [ ] Archive: it leaves the list (moved to that category's archive folder) (TP10c)
- [ ] Flattened artifacts you made before still insert from Template..., Artifacts and are listed under Flattened (TP10d)
- [ ] Utilities, Templates, Built-in: click a picture, then Edit: a new Figures figure opens holding that template as its layer. Change it, then Save as template...: it appears in the catalog under its category. Flattened artifacts: Edit does the same (TE1)

Template lines, sliding a weld (TP8, TP12)
- [ ] Tick Template lines (left, under See points): Show All and Final also draw the guides and templates; caption, Save image for Snagit... puts them in grey under the nails. Untick: as before (TP8a)
- [ ] A Line's end welded to a rectangle template: Alt-drag that end anywhere: it slides along the rectangle dot to dot, never leaves it, and the rectangle does not move; bring it near another template's side: it is welded there instead. Delete on the mark still unwelds (TP12a)

Kept from before (reworded)
- [ ] Rectangle template, then a Parabola: drop a Parabola corner on a rectangle corner: "Welded."; drag the rectangle's other corners or move Size %: the Parabola rides (A1b)
- [ ] Alt-drag an attached handle: it slides along its line and stays welded; a plain drag moves the welded group with it; click a weld mark and press Delete: "Weld removed." (A1d)
- [ ] Parabola button: its corner is joined (a weld disc there); drag the corner: both arms go together. Click its weld disc and press Delete to part them; Draw's Parabola and the Insert panel's are not joined (A2a)
- [ ] Template..., Guides, Alignment grid: grey lines over the whole canvas; its sliders change Horizontal spacing, Vertical spacing and Rotation; drag its red origin handle to move it (A2b)
- [ ] With the grid showing, drag a handle of another layer near an intersection: it snaps there while you drag; Snap: to lines snaps to the nearer line instead; Snap: off stops snapping (A2c)
- [ ] Hold Shift while dragging: the handle moves freely; the arrow keys nudge without snapping (A2d)
- [ ] A handle dragged onto a weld template's corner lying under the grid still welds (the corner wins over the grid) (A2e)
- [ ] Template..., Alignment grid again: the same grid is chosen, not a second one; the grid is not in Final or the Snagit image (A2f)
- [ ] Template..., Artifacts, Curve: two end handles; Bulge bows it either way, Skew leans the bow toward one end, Points sets the markers, evenly spaced along it (A3a)
- [ ] Attach a Curve's two ends to two corners of a Rectangle template, then drag the rectangle's corners: the curve rides and keeps its shape (A3b)

Still to spec (from Q4 and S4)
- [ ] TPo Draggable alignment marks; inside an inserted template, only the handles not held by its own welds should be grabbable (now all of them are, while it is chosen)

## 7. Making categories (outside Figures)

## 8. Patterns, Gallery and Utilities

## 9. Help and tutorials (revised 4 December)

## 10. Decisions still yours

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] Figures: a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there (BA2)
- [ ] Need to have magic points on all polygons. minimum is midpoints.
like to generalize so i can have multiple magic points that divide a
line segment into thirds or fourths or perhaps fifths
- [ ] Incorporate pursuit into draw registry (S7)
- [ ] **Delete Pursuit** (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention (S8)
- [ ] Develop joined shapes algorithms (S16)
- [ ] Chords in Ellipse, part 2: if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it), with Spacing (how tight) and Width (how far it takes to return to normal), the count unchanged; it would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look (S32)

## 12. Version 1.0
- [ ] Controls as macros. A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. Replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred). (VB2)
- [ ] Test frame capability
- [ ] Finish joined shapes scripts
- [ ] Welding where the visible curves (the stitching) cross, not only where the lines the points sit on cross
- [ ] Using an algorithm to define the placement of objects
- [ ] Creation of magic points: green points expected to become magic points (lobe tips, cusps, middles; the Phase 8b kinds removed in Phase A4). General strategy: a weld on a magic point keeps its relative position when the object changes, as S38's welds do when a Line's count changes
- [ ] Welding a Line to a crossing point: a right-click right on a purple crossing mark welds the two lines where they cross, and nothing moves; a Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents)
- [ ]
**Break apart**: 1) highlight everything in the weld group for inverse star.
**Break apart**: 2) study a container for subfigures; e.g., all elements in a wedge are in a container. A
container can be a diverse group of objects. It is mostly just a recursive figure.
- [ ] Controls as macros: a control may be { widget: "macro", type: "truncate" }, filled from one table (ui/controls/builders/conventions.js), any field written beside it overriding the table's (max: 15); groups become macros too (type: "style"); the starting value comes from the class defaults, so params list only differences. Replaces the name-only form (truncate: true), which nothing uses

## 13. Parametrics
- [ ] Parametrics: answer the design questions, then build (S2)
- [ ] Simplified-curve overlay (S12)
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] Chained point counts (parked here with parametrics): link a group of counts so changing one changes all (TP9)
- [ ] Templates respecified (TP1 to TP13) were built 9 December; their checks are in section 6. TP9 is the one left, above

## 14. Containers (17 December)

Built on claude/array-welds in stages 1 to 6 (commits 09e0c35 to 7f2c2f5, and the weld-target field after). Automated checks: npm run test:containers, and the stages containers and containersEdit (npm run test:stage -- containers). Hand checks, to do in the app:

- [ ] C1. Insert Object > Container > a saved figure: it appears as one layer, sealed, with its contents drawn where the figure puts them.
- [ ] C2. Insert the same saved figure twice: two containers. Changing one's contents does not change the other (each is a copy).
- [ ] C3. With a container selected, the three sliders (rotate, move, size) move the whole container. With another layer selected they do nothing to it.
- [ ] C4. Right-click the container's layer number > Enter container: its contents show alone. Add a line. Leave container: back in the figure, and the container holds the new line.
- [ ] C5. Undo inside a container takes back only the change made inside. Undo outside takes back the insert of the container.
- [ ] C6. Save while inside a container, then open the saved file: it holds the whole figure with the changes.
- [ ] C7. Enter a container, insert a second container there, enter that one. Leave twice: back at the outer figure.
- [ ] C8. Not built, so expect this to fail: a weld from outside to a point inside a container. Report it if it does anything other than refuse or ignore the click.
- [ ] C9. Select a container: its centroid and box show around its contents, and turn with it when it is rotated.

Not built yet (17 December; the design is in claude/DESIGN_containers.md):
- Template editing as a Utilities tab, the same as Figures (Barry, 17 December).
- Magic points on rectangle and polygon lines (Barry: on his to-do list).
- Welds from outside into a container's contents; the solver in figureSolver.js (solveNested) is not yet used by the live weld code.
- Weld target "translate" and "full": the field is stored and checked, but only "none" is applied.

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83


- [ ] Templates: look at the Curve template's implementation (utilities/artifacts/templates/templateCurve.js): its outline and attach points, and whether its markers belong in the object or the figure.
