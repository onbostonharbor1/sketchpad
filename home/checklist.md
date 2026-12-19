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

## 6. Templates (respecified 9 December)
A template is a guide (grey, drawn against, never welded) or a weld template (blue, a frame: what is welded to it rides it).
Both come from Template...; your own are saved with Save as template... and kept in Utilities, Templates.

Your own templates (TP6, TP10)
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

Everything still to be coded, in no particular order. A line goes when it is built. (BA2)
- [ ] Need to have magic points on all polygons. minimum is midpoints.
like to generalize so i can have multiple magic points that divide a
line segment into thirds or fourths or perhaps fifths


## 12. Containers (17 December)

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
  
## 13. Object Creation
- [ ] Finish joined shapes scripts
- [ ] Incorporate pursuit into draw registry (S7)
- [ ] Develop joined shapes algorithms (S16)
- [ ] Play with figure 83
- [ ] Chords in Ellipse, part 2: if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it), with Spacing (how tight) and Width (how far it takes to return to normal), the count unchanged; it would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look (S32)

## 14. Version 1.0 Code
- [ ] Controls as macros. A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. Replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred). (VB2)
- [ ] Test frame capability
- [ ] Welding where the visible curves (the stitching) cross, not only where the lines the points sit on cross
- [ ] Using an algorithm to define the placement of objects
- [ ] Creation of magic points: green points expected to become magic points (lobe tips, cusps, middles; the Phase 8b kinds removed in Phase A4). General strategy: a weld on a magic point keeps its relative position when the object changes, as S38's welds do when a Line's count changes
- [ ] Welding a Line to a crossing point: a right-click right on a purple crossing mark welds the two lines where they cross, and nothing moves; a Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents)
**Break apart**: 1) highlight everything in the weld group for inverse star.
**Break apart**: 2) study a container for subfigures; e.g., all elements in a wedge are in a container. A
container can be a diverse group of objects. It is mostly just a recursive figure.
- [ ] Figures: a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there.
      
## 14. Parametrics
- [ ] Parametrics: answer the design questions, then build (S2)
- [ ] Simplified-curve overlay (S12)
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] Chained point counts (parked here with parametrics): link a group of counts so changing one changes all (TP9)
- [ ] Templates respecified (TP1 to TP13) were built 9 December; their checks are in section 6. TP9 is the one left, above


## 15. Rectangle and containers (17 December)

Automated checks (test:figures 16 of 16; test:containers 7 of 7; test:welds 15 of 15; test:weld-moves 4 of 4; containers and containersEdit stages PASS):
- The Ruler re-shows when re-inserted, like the other templates.
- The rectangle stores its two opposite corners and its rotation; the four corners are rebuilt on opening. Older saves open.
- An unticked Rectangular keeps the shape a rectangle, whose corners move alone (18 December: no quadrilateral).
- A container has a bounding box of four sides, 100 points each, that follows its contents.
- A right-click on the box makes a box point and welds a nearby line to it.
- Moving the container (its sliders) carries the welded line end with it.

- 18 December: Polygon is made regular, then its corners are its handles; Sides adds or removes corners at the end of the list.
- 18 December: Line is two ends; colour, width and steps come from StringThing's defaults; Rotate turns the ends.

Hand checks for Barry in the app (not yet done):
- H16-1: insert a Polygon: it is regular; drag a corner; change Sides: corners are added or removed at the end, and a moved polygon never goes back to regular.
- H16-2: insert a Line from the template: it starts at (200, 200) with its middle computed, and takes its colour, width and steps from the defaults.
- H15-1: insert a rectangle, untick Rectangular: it stays a rectangle, and a dragged corner moves alone.
- H15-2: save a figure with a rotated rectangle, close it, open it: the rectangle is the same.
- H15-3: insert a container, right-click on its top side near a line's end: the line welds to it.
- H15-4: move the container with a slider: the welded line end moves with it.
- H15-5: change something inside the container: the box grows or shrinks, and the welded line stays welded.
- H15-6: Commands > Insert Figure... (above Archive): the saved figures show by category; a click places one as a container.

Known failures, unchanged from before these changes: TP2, TP3, TP12 (templates and templatesTP stages).
Done 17 December: Insert Figure... in the Commands panel (above Archive), one card per category. Not done: category accordions (later revision); template editing in Utilities (cheaper route: open as a figure subtab); saved-figure icons (pictures show as names until an icon is made).

## Added Items



- [ ] Templates: look at the Curve template's implementation (utilities/artifacts/templates/templateCurve.js): its outline and attach points, and whether its markers belong in the object or the figure.
