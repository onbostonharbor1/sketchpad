# To Do

Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home, Help, Build Documents, Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
An id in parentheses at the end of a line is the key to the Checking guide.

## 1. Templates

Your own templates

Template lines, sliding a weld

Kept from before

Automated, last recorded: TP2, TP3 and TP12 (the templates and templatesTP stages) were failing. Not re-run since.

## 2. Containers (17 December)

Automated, passed 17 December: test:containers 7 of 7; test:welds 15 of 15; test:weld-moves 4 of 4; the containers and containersEdit stages.


Not built yet:
- Template editing as a Utilities tab, the same as Figures (Barry, 17 December).
- Welds from outside into a container's contents. The solver in figureSolver.js (solveNested) is not yet used by the live weld code.
- Weld target "translate" and "full": the field is stored and checked, but only "none" is applied.
- Not built, so expect this to fail: a weld from outside to a point inside a container. Report it if it does anything other than refuse or ignore the click. (CN11)

## 3. Other changes

Checked in the app by Claude (one-off checks, not the saved tests): a rectangle turned into a polygon keeps its outline through the four corner handles; break apart works on a Circular Parabola, an Inverse Star and a Regular Polygon; after the centre handle moves, the object's midpoint is the same point. Not checked in the app: the container's dashed box, the Line's Rotate, and break apart on Regular Pursuit and Circular Parabola (Multi). Those are the hand checks below.


## 4. Open software tasks


## 5. Create Version 1


## 5. Object Creation

- [ ] Finish joined shapes scripts
- [ ] Incorporate pursuit into draw registry (S7)
- [ ] Develop joined shapes algorithms (S16)
- [ ] Play with figure 83
- [ ] Chords in Ellipse, part 2: if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it). Spacing (how tight) and Width (how far it takes to return to normal) set it, with the count unchanged. It would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look. (S32)

## 6. Parametrics

- [ ] Parametrics: answer the design questions, then build (S2)
- [ ] Simplified-curve overlay (S12)
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] Chained point counts: link a group of counts so changing one changes all, parked here with parametrics (TP9)

## 7. Other Changes

- [ ] Test frame capability

## 7. Version 1.1 Core Code Changes

- [ ] **Controls as macros.** A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. This replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred). (VB2)
- [ ] **Welding** where the visible curves (the stitching) cross, not only where the lines the points sit on cross.
- [ ] **Welding a Line to a crossing point:** a right-click on a purple crossing mark welds the two lines where they cross, and nothing moves. A Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents).
- [ ] **Break apart,**: keep the circular parabola's outer arc's curve in each piece. Each piece's rim is a straight line between its ends, so the pieces do not match the original stitch. Remaining: curved rims in draw/drawRegular.js (circularParabolaPieces), drawn the same in Figures and Draw (draw/drawVirtual.js), check Circular Parabola (Multi), a one-off check (ten pieces for five radials, rims follow the arc). Waits for Barry's go and his decision on whether straight rims are acceptable.
- [ ] **Break apart:** 1) highlight everything in the weld group for Inverse Star.
- [ ] **Break apart:** 2) study a container for subfigures, e.g., all elements in a wedge are in a container. A container can be a diverse group of objects. It is mostly just a recursive figure.
- [ ] **Break apart:** a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there.
- [ ] **Break part**, Break apart on a Circular Parabola (Multi), then on a Regular Pursuit: each splits into pieces. (H16-5)

## Added Items


