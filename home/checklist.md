# To Do

Every item awaits Barry’s review. Sections 1–5 keep the mainline requests, including work still open and work that may already be available. Sections 6–11 cover the branch changes and follow-up decisions. Checking a review step does not close the original request.

Use temporary names for test documents. See Home > Help > Build Documents > Checking guide for the original IDs and Build changes for builds 25–27.

## 1. Mainline — Templates and Containers

- [ ] Template editing as a Utilities tab, the same as Figures (Barry, 17 December).
- [ ] Welds from outside into a container's contents. The solver in figureSolver.js (solveNested) is not yet used by the live weld code.
- [ ] Weld target "translate" and "full": the field is stored and checked, but only "none" is applied.
- [ ] Not built, so expect this to fail: a weld from outside to a point inside a container. Report it if it does anything other than refuse or ignore the click. (CN11)
- [ ] Review your own templates, template lines and sliding a weld using TP10, TP8 and TP12 below. Decide whether the results meet the original requirements.
- [ ] Review the sealed container’s dashed box and the Line’s Rotate control using CN1 and V6 below.

## 2. Mainline — Object Creation

- [ ] Finish joined shapes scripts
- [ ] Incorporate pursuit into draw registry (S7)
- [ ] Develop joined shapes algorithms (S16)
- [ ] Play with figure 83
- [ ] Chords in Ellipse, part 2: if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it). Spacing (how tight) and Width (how far it takes to return to normal) set it, with the count unchanged. It would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look. (S32)

## 3. Mainline — Parametrics

- [ ] Parametrics: answer the design questions, then build (S2)
- [ ] Simplified-curve overlay (S12)
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] Chained point counts: link a group of counts so changing one changes all, parked here with parametrics (TP9)

## 4. Mainline — Other Changes

- [ ] Test frame capability

## 5. Mainline — Version 1.1 Core Code Changes

- [ ] **Controls as macros.** A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. This replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred). (VB2)
- [ ] **Welding** where the visible curves (the stitching) cross, not only where the lines the points sit on cross.
- [ ] **Welding a Line to a crossing point:** a right-click on a purple crossing mark welds the two lines where they cross, and nothing moves. A Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents).
- [ ] **Break apart,**: keep the circular parabola's outer arc's curve in each piece. Each piece's rim is a straight line between its ends, so the pieces do not match the original stitch. Remaining: curved rims in draw/drawRegular.js (circularParabolaPieces), drawn the same in Figures and Draw (draw/drawVirtual.js), check Circular Parabola (Multi), a one-off check (ten pieces for five radials, rims follow the arc). Waits for Barry's go and his decision on whether straight rims are acceptable.
- [ ] **Break apart:** 1) highlight everything in the weld group for Inverse Star.
- [ ] **Break apart:** 2) study a container for subfigures, e.g., all elements in a wedge are in a container. A container can be a diverse group of objects. It is mostly just a recursive figure.
- [ ] **Break apart:** a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there.
- [ ] **Break part**, Break apart on a Circular Parabola (Multi), then on a Regular Pursuit: each splits into pieces. (H16-5)

## 6. Branch review — browsing and editing

- [ ] Open Draw > Categories with thumbnails on. Hold over a picture for half a second. Its larger picture and name appear beside the pointer without opening an item. Move away and check that both disappear. (V1)
- [ ] Repeat V1 in Home, Patterns, Figures, Gallery and Figures > Insert Object. Switch tabs with a preview open. No preview remains and missing pictures still have names. (V2)
- [ ] In Utilities > Settings > Drawing note your current Thumbnail preview size, then set it to 240 and leave the box. Reload and repeat V1. The preview shrinks but the existing grid stays put. Click Reset and expect 300 again. Restore your original setting. (V3)
- [ ] In Draw search for Line, open the Line and switch to Patterns and back. The Line subtab remains. Clear the filter in Categories to recover every group. (V4)
- [ ] Open a Line at 1024 × 768 and again at 768 px wide. Click Panel to hide and restore controls. Click + twice, enable Pan, drag, turn Pan off and click Fit. The entire drawing fits and the handles still drag at the pointer. (V5)
- [ ] In Draw open Line, click its Steps number and enter 8. Check the slider and drawing agree. Try Rotate, then switch tabs and return. The endpoints and settings stay where you left them. (V6)
- [ ] In Figures create a figure and click Line twice. Click » above the numbers. Choose layer 1 using Enter, untick Show and check its name says hidden. Restore Show, then Compact layers. The selected chip keeps its colour. (V7)
- [ ] In that figure click Undo and Redo after a change, then Copy. Edit the copy and return to the original. Only the copy changes. Save the original under a fresh name. The Save asterisk clears and returns after an edit. (V8)

## 7. Branch review — Nail output and saved work

- [ ] Create a figure with just one Line and set Steps to 1. Click Nails. Expect two complete crosses. Save image for Snagit and compare the PNG with the preview. Save the figure as TestLine in a new test category. (O1)
- [ ] Create another figure and use Figures Commands > Insert Figure... to insert TestLine. Check the sealed chip and dashed grey box. Turn, move and resize the container. Both crosses in Nails follow the line and the box stays out of the image. (CN1, CN3, CN7)
- [ ] Untick Show for the container. Click Nails and check both crosses remain. Add another one-step Line away from the first. Expect four crosses, unchanged after zoom, pan and Fit. (O2)
- [ ] Save this figure as Outer. Insert Outer in a new figure, save as Board and enter both containers via the layer menus. Add a Line, undo and redo it. Ctrl+S saves Board. Leave twice and reopen Board. Outer and TestLine should retain their original contents. (CN4, CN5, CN6, O3)
- [ ] Insert TestLine twice in a new figure. Enter the first and add a Line. Leave and enter the second. Only the first copy has the extra Line. (CN2)
- [ ] Put a Line end near a container's top edge and right-click the edge. Move the container. The welded end follows. Enter, add a longer Line and leave. Check the box expands and the end follows the edge. (CN8, CN9, CN10)
- [ ] In Settings note the current picture size and margin. Try size 500 and margin 300. Click Nails in O1. Expect a warning and no image. Restore both original values. (O4)
- [ ] Start from a fresh checkout and open Utilities > Show Logs. Expect an empty list or startup entries without a missing-folder error. (O5)

## 8. Branch review — Templates, frames and welds

- [ ] Save a two-Line figure via Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit. It opens in Figures. Save a change and check a fresh insertion shows it while a previous insertion stays independent. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change Steps for the frame. The Line follows the same fraction of that side. (TP1, TP2, TP3)
- [ ] Alt-drag the weld along that side. Only the attached end slides. Check that a second template cannot weld to the first. (TP12)
- [ ] With a frame and Line, compare Show All with Show Templates off and on. Click Nails each time. Template lines appear only when requested and add no crosses. See points shows editing targets without changing output. (TP8)
- [ ] Cross two one-step Lines at their middles. Right-click the purple crossing. Neither Line moves. Add a third Line with an end near the disc and right-click the disc. Check the third end joins and Nails now shows a cross at the junction. (W1)
- [ ] Break apart an Inverse Star using its layer menu. Select a weld, expand its group and check the participating rows have purple outlines. Move a member and look for a red bar only when the points separate beyond the solver tolerance. (W2)
- [ ] In separate figures right-click the number of Circular Parabola (Multi) and Regular Pursuit and choose Break apart. Check that each yields editable pieces. Compare the rim against the original before accepting the shape. (H16-5)
- [ ] Insert a Rectangle, untick Rectangular and move a corner. Check the polygon keeps the original outline until that corner moves. Drag its centre and check the midpoint follows. (R2)

## 9. Branch review — drawing, welds and output

- [ ] Open an Inverse Star in Draw as a reference. In Figures compare the same star before and after Break apart. Try five nodes with no shortening, then seven nodes with Shorten at 3. Expect two Parabolas per node and a centre guide. Hide the guide and compare the stitch pattern at the tips and overlaps. (W4)
- [ ] Break apart a Regular Polygon. Check the original disappears from the drawing and the separate pieces can be selected. Undo and compare the outline with the original. (W5)
- [ ] Repeat W1 with a right-click slightly away from the mark. Check the nearby nail snap still works. Then try a crossing of individual strings away from the construction arms. Record which crossings should be selectable and what should happen when Steps changes. (W3)
- [ ] In Utilities > Settings > Figure solver note Weld tolerance. With a three-member weld, check whether the broken mark agrees with the greatest separation of any two points. Change the tolerance, repeat the move and restore the setting. (W6)
- [ ] Attach a Line to two frame sides. Move the frame once and check that it moves only once and both ends follow. Move the Line and check the unsealed frame follows without a broken weld. (TP2)
- [ ] Repeat O3 with a guide inside the inner figure. Move, turn and resize the outer container. Compare Nails with Template lines on and off. The grey guide should follow the same transformation and add no nails. (O7)
- [ ] Compare Nails before and after deleting a layer. Hidden stitches should remain, deleted stitches should disappear and coincident ends should count once. Check that green points and isolated weld marks add no nails. (O8)
- [ ] In Settings try a margin smaller than the crosshair arm. Restore the margin and try a square design with Picture size set to 9000. Expect a warning in each case and no partial PNG. Restore the original settings. (O9)

## 10. Branch review — saving and compatibility

- [ ] Repeat O3. While inside the innermost container, check that Reset and Archive are unavailable. Save and leave twice. The Save asterisk should stay off. Change a Line and expect it to return. (O10)
- [ ] Open a saved figure from before this branch with a Line and a Rectangle. Save a copy, reopen it and compare the endpoints, corners and nail image. Keep the original file unchanged. (O11)
- [ ] Review the tests for malformed points, duplicate identifiers, invalid weld references, nested transforms and invalid versions. Check that the editor and service both reject invalid saves. Use disposable files only. (O12)
- [ ] Review the save failure cases in a disposable library. A bad manifest or failed replacement should preserve the original file. A metadata failure after writing should say the Figure was saved. Edits made during saving should still show as unsaved. (O13)
- [ ] In a temporary category try saving a Figure named CON and another named manifest. Expect both names to be refused without replacing the category index. (O14)
- [ ] Review a failed drawing in the export tests. Check that an error stops the download and the editor returns to its previous view. Compare line widths from both drawLine call forms. (O15)

## 11. Branch review — open software tasks and Version 1

- [ ] Decide how a dedicated Utilities template editor should share Figures tabs, save targets and undo. Current Edit opens Figures. (TP10)
- [ ] Decide which inner points to expose and whether an outside weld may translate, rotate or resize the container. Compare these choices with the current box-only attachment. (CN11)
- [ ] Choose examples for the joined-shape scripts and algorithms, including figure 83. Record what a successful join should look like. (S16)
- [ ] Specify the parametric inputs, overlay accuracy, magic point identities, string connections and what happens when linked counts have different ranges. Keep the five implementation tasks in section 3 open until reviewed. (S2, S12, TP9)
- [ ] Compare the current Regular Pursuit in Draw with the pursuit you wanted for S7. Record any missing variants before closing the registry task. (S7)
- [ ] Review an Inverse Star’s guide and rigid switches and the shared macro defaults and overrides. Choose the background kinds and whether group macros belong in the first version. The full guide behaviour in section 5 remains open. (VB1, VB2)
- [ ] Open Utilities > Settings > Drawing and read the Drawing time limit help. Check that it explains when a drawing checks the clock and why pure calculations can still block the page. (V9)
- [ ] Open the served static build. Check Draw, Figures and the Templates catalogue. Confirm the package excludes logs and that saving still requires the local service. (V10)
- [ ] Review the new workspace checks and updated browser fixtures in Build changes and Worklist. Review the full suite results before approving Version 1. Compare the Maurer picture with its reference before deciding whether to accept the 78 changed pixels. (V11)
- [ ] Compare a known physical design with its Snagit PNG before approving version 1.0. Check actual nail locations and margins at fabrication size. (O6)

## Added Items
