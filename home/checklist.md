# To Do

Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home, Help, Build Documents, Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
An id in parentheses at the end of a line is the key to the Checking guide.


## 1. Figures: rectangles and Insert Figure (17 December)


## 2. Templates (respecified 9 December)

Your own templates

Template lines, sliding a weld
- [ ] A Line's end welded to a rectangle template: Alt-drag that end: it slides along the rectangle dot to dot and never leaves it; the rectangle does not move. Drag it near another template's side: it welds there instead. Delete on the mark unwelds it. (TP12a)

Kept from before
- [ ] Parabola button: its corner is joined (a weld disc there). Drag the corner: both arms go together. Click the weld disc and press Delete to part them. Draw's Parabola and the Insert panel's are not joined. (A2a)
- [ ] Template..., Guides, Alignment grid: grey lines over the whole canvas. Its sliders change Horizontal spacing, Vertical spacing and Rotation; drag its red origin handle to move it. (A2b)
- [ ] With the grid showing, drag another layer's handle near an intersection: it snaps there while you drag. Snap: to lines snaps to the nearer line instead. Snap: off stops snapping. (A2c)
- [ ] Hold Shift while dragging: the handle moves freely. The arrow keys nudge without snapping. (A2d)
- [ ] A handle dragged onto a weld template's corner lying under the grid still welds: the corner wins over the grid. (A2e)
- [ ] Template..., Alignment grid again: the same grid is chosen, not a second one. The grid is not in Final or the Snagit image. (A2f)
- [ ] Template..., Artifacts, Curve: two end handles. Bulge bows it either way; Skew leans the bow toward one end; Points sets the markers, evenly spaced along it. (A3a)
- [ ] Attach a Curve's two ends to two corners of a Rectangle template, then drag the rectangle's corners: the curve rides and keeps its shape. (A3b)

Automated, last recorded: TP2, TP3 and TP12 (the templates and templatesTP stages) were failing. Not re-run since.

## 3. Open software tasks

- [ ] Magic points on all polygons. The minimum is midpoints. Generalize so there can be several magic points that divide a segment into thirds, fourths or fifths.
- [ ] Circular Parabola break apart: keep the outer arc's curve in each piece. Each piece's rim is a straight line between its ends, so the pieces do not match the original stitch. Remaining: curved rims in draw/drawRegular.js (circularParabolaPieces), drawn the same in Figures and Draw (draw/drawVirtual.js), check Circular Parabola (Multi), a one-off check (ten pieces for five radials, rims follow the arc). Waits for Barry's go and his decision on whether straight rims are acceptable.

## 4. Containers (17 December)

Automated, passed 17 December: test:containers 7 of 7; test:welds 15 of 15; test:weld-moves 4 of 4; the containers and containersEdit stages.

- [ ] Insert Object > Container > a saved figure: it appears as one layer, sealed, with its contents drawn where the figure puts them. (CN1)
- [ ] Insert the same saved figure twice: two containers. Changing one's contents does not change the other; each is a copy. (CN2)
- [ ] With a container selected, the three sliders (rotate, move, size) move the whole container. With another layer selected they do nothing to it. (CN3)
- [ ] Right-click the container's layer number > Enter container: its contents show alone. Add a line. Leave container: back in the figure, and the container holds the new line. (CN4)
- [ ] Undo inside a container takes back only the change made inside. Undo outside takes back the insert of the container. (CN5)
- [ ] Enter a container, insert a second container there, enter that one. Leave twice: back at the outer figure. (CN6)
- [ ] Select a container: a dashed grey box shows round its contents and turns with it when it is rotated. (CN7)
- [ ] Right-click the container's top side near a line's end: the line welds to it. (CN8)
- [ ] Move the container with a slider: the welded line end moves with it. (CN9)
- [ ] Change something inside the container: the box grows or shrinks, and the welded line stays welded. (CN10)

Not built yet:
- Template editing as a Utilities tab, the same as Figures (Barry, 17 December).
- Welds from outside into a container's contents. The solver in figureSolver.js (solveNested) is not yet used by the live weld code.
- Weld target "translate" and "full": the field is stored and checked, but only "none" is applied.
- Not built, so expect this to fail: a weld from outside to a point inside a container. Report it if it does anything other than refuse or ignore the click. (CN11)

## 5. Object Creation

- [ ] Finish joined shapes scripts
- [ ] Incorporate pursuit into draw registry (S7)
- [ ] Develop joined shapes algorithms (S16)
- [ ] Play with figure 83
- [ ] Chords in Ellipse, part 2: if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it). Spacing (how tight) and Width (how far it takes to return to normal) set it, with the count unchanged. It would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look. (S32)

## 6. Other changes

Checked in the app by Claude (one-off checks, not the saved tests): a rectangle turned into a polygon keeps its outline through the four corner handles; break apart works on a Circular Parabola, an Inverse Star and a Regular Polygon; after the centre handle moves, the object's midpoint is the same point. Not checked in the app: the container's dashed box, the Line's Rotate, and break apart on Regular Pursuit and Circular Parabola (Multi). Those are the hand checks below.

- [ ] Insert Object > Shapes > Polygon: it is regular. Drag a corner; change Sides: corners are added or removed at the end, and a moved polygon never goes back to regular. (H16-1)
- [ ] Template..., Artifacts, Line: it starts at (200, 200) with its middle computed. Change Rotate: the line turns. (H16-2)
- [ ] Insert Object > Shapes > Rectangle, untick Rect.: it becomes a polygon with the same corners, and its outline runs through all four corners. (H16-3)
- [ ] Insert Object > Container: a dashed grey box shows round its contents, dimmed. Final output shows no box. (H16-4)
- [ ] Figures, Break apart on a Circular Parabola (Multi), then on a Regular Pursuit: each splits into pieces. (H16-5)
- [ ] Inverse Star with Bisector guide ticked: drag its centre handle: the bisectors follow the centre. (H16-6)
- [ ] Figures, Break apart on an Inverse Star: the centre guide appears at the centre handle. (H16-7)
- [ ] Figures: Insert Object (left column) opens a panel of frames (Shapes, Curves, then the others). There is no Insert Object menu any more. Click Astroid: it is inserted. (W19-1)
- [ ] Figures: Template... (beneath Insert Object) opens a panel with frames Guides and Artifacts, then one frame per saved-template category. Click Ruler: a ruler guide is inserted. (W19-2)
- [ ] Figures: Insert a Rectangle template (Template..., Artifacts), then Rotate it with its sliders: its centre stays where it was. Scale it: the centre stays. (W19-3)
- [ ] Figures: the Show Templates checkbox is in place of Show All's guide hiding, Final's template hiding and Template lines. Unticked, a template still shows while you edit, and is hidden in Show All, Final and printing. Ticked, it shows in all of them. (W19-4)
- [ ] Figures: a line welded to a rectangle corner. Drag the rectangle's corner: only the welded end of the line moves; the line itself does not move. (W19-5)
- [ ] Figures: Insert Object, choose Parabola. Drag one corner handle a few pixels and back to where it started: no weld appears. Press the Parabola button instead: its corner is welded, and Delete removes that weld. (W19-6)


## 7. Version 1.0 Code

- [ ] **Controls as macros.** A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. This replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred). (VB2)
- [ ] Test frame capability
- [ ] **Welding** where the visible curves (the stitching) cross, not only where the lines the points sit on cross.
- [ ] **Welding a Line to a crossing point:** a right-click on a purple crossing mark welds the two lines where they cross, and nothing moves. A Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents).
- [ ] **Break apart:** 1) highlight everything in the weld group for Inverse Star.
- [ ] **Break apart:** 2) study a container for subfigures, e.g., all elements in a wedge are in a container. A container can be a diverse group of objects. It is mostly just a recursive figure.
- [ ] **Figures:** a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there.

## 8. Parametrics

- [ ] Parametrics: answer the design questions, then build (S2)
- [ ] Simplified-curve overlay (S12)
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] Chained point counts: link a group of counts so changing one changes all, parked here with parametrics (TP9)

## Added Items

- [ ] Templates: look at the Curve template's implementation (utilities/artifacts/templates/templateCurve.js): its outline and attach points, and whether its markers belong in the object or the figure.
