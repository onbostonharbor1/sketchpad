# To Do

Sections 1–4 retain earlier tasks. Section 5 is the Version 1.1 review through Build 506. Sections 6–11 are review steps for this branch. An unchecked request may still need implementation. See the Checking guide for longer steps.

Use temporary names for test documents. See Home > Help > Build Documents > Checking guide for the original IDs and Build changes for builds 25–27 and 503.

## 1. Mainline — Templates and Containers

- [x] Confirm an outside Line cannot weld to a point inside a container. Only the box is available from outside. This is intentional. (CN11)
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

## 5. Version 1.1 — requested changes and decisions

- [ ] Low priority. Add a dedicated Utilities template editor only if it can safely reuse Figures editing, save and undo. Otherwise keep Edit opening Figures. (TP13)
- [ ] Decide whether to include group macros and how a member override interacts with the group. Keep the guide kind separate from the group type. (VB3)
- [ ] Discuss whether wedge reflection is useful. No reflection command is planned pending that decision. (BA6)

- [ ] Remove Panel and restore always-visible controls. Retain zoom, Pan, Fit and accurate dragging. (UI1)
- [ ] Replace Draw X and Draw Y everywhere with Width and Height. Preserve the values, units and saved field names. (UI2)
- [ ] Rename Insert Object to “Insert ...”. Match the Template and Insert ... panels in layout, image sizing, grouped choices, hover previews and name fallback. (UI3)
- [ ] In Figures put the two insert buttons with Line and Parabola drawings on the left, centre the message and group standard controls at the far right. (UI4)
- [ ] Apply lightly theme-tinted raised keys to every button, including subtabs and numbered layer buttons. Preserve layer colours, focus, disabled, pressed and selected states. (UI5)
- [ ] Group Show All, See points and Show Templates in one horizontal Show group. Keep the per-layer Show control separate. (UI6)
- [ ] Review all slide-out panels. Group related commands, align labels and controls, and use consistent spacing and button placement. (UI7)
- [ ] Add a Catalog subtab within Figures. Show category frames with catalogued Figures in their original categories. Opening an item displays it in Figures. (CAT1)
- [ ] Add “Add to Catalog” to Figures Commands. While checked, exclude the Figure from opening Categories and the Insert ... panel. Verify membership survives reopening and can be reversed. (CAT2)
- [ ] Add the lineWidth macro. Check “Line wid.” ranges from 0.25 to 3 in 0.25 steps and explicit overrides win. (MC1)
- [ ] Add Utilities > Tools > Stuff > Control Macro Defaults. Edit parameters only. Keep widget type and label fixed in this editor. Give each macro its own Reset button. (MC2)
- [ ] Add macros for Steps, Color, Opacity, Rotation, Size, Shorten and Truncate. Check each alongside lineWidth. (MC3)
- [ ] Apply changed macro defaults to every use, including previously saved Figures. Any field explicitly named in the control definition overrides the corresponding default, including widget and label. (MC4)
- [ ] Move Inches to Pixels and Set Canvas Size from Tools > Stuff to Settings. Use fixed 300 DPI and the existing canvas width and height settings. (UT1)
- [ ] Unify build numbering starting at Build 503. Automatically record build date and branch. Check Settings and Build Changes agree and restarting does not advance the number. (UT2)
- [ ] Load the previous session’s settings automatically at startup, including macro defaults. No manual import step should be needed. (UT3)
- [ ] Review click, drop, slide, lock, undo and reopen for consistent weld behaviour, highlighting and broken-weld reporting. (WL1)
- [ ] If a weld would force a forbidden change, let the dragged object move, leave the protected object unchanged and mark the weld broken. Use a recognizable broken-lock symbol where possible. (WL2)
- [ ] Limit nesting to eight containers. Test eight levels, a ninth insertion and an older over-limit file without losing data. (CN12)
- [ ] Allow container translation, rotation and uniform scaling. Prevent distortion. Exercise box attachments without exposing internal points. (CN13)
- [ ] Weld a Line to a marked construction crossing without moving either arm. Add the Line end to the weld and check the junction nail. See Welding a Line to a Crossing Point in Build Documents. (W1)
- [ ] Allow welds only at outer stitch intersections that form the visible curve. Ignore interior crossings. A weld creates no nail. Only line endpoints contribute nails. (W3)
- [ ] Change Steps until an eligible crossing disappears. Retain the weld at its original position without snapping to a replacement or marking it broken. (W7)
- [ ] Complete the guides macro in conventions.js. Choose background kind names, keep explicit overrides, use class defaults and omit unchanged parameters. (VB1)
- [ ] Keep background guides optional. Save one or multiple guide names as an array. Open a legacy single-name guide. Omit the off state when saving and keep guides free of arms and nails. (VB2)
- [ ] Break apart Circular Parabola and every copy in Multi. Keep each spoke and neighbouring curved rim together. Compare the result with Draw. (BA1)
- [ ] Keep the angle between the two radials fixed. Move and rotate one wedge independently. Block skew, unequal scaling and independent changes to radial directions. (BA2)
- [ ] Break apart a Circular Parabola and Multi. Never weld different wedges together, even at coincident centres or rim endpoints. Move one and verify its neighbours stay put. (BA3)
- [ ] Make each wedge a container automatically on Break apart. Check its spoke and curved rim stay together through undo, save and reopen. (BA4)
- [ ] Change points, colour, width and uniform scale across every surviving wedge in every copy of this breakup. Scale about the original centre. Translation and rotation stay local. (BA5)
- [ ] Select a weld on a broken-apart Inverse Star. Check every participating layer highlights and the highlight clears on deselection. (W2)
- [ ] Break apart Circular Parabola (Multi) and Regular Pursuit separately and check each produces editable pieces. (H16-5)
- [ ] Open seven distinct items in each of Figures Categories, Draw and Gallery Scripts. Expect six unique recent references per list with the latest first. Check that other views omit Recent. Preserve Home as references only. Externally added items default to New. Other Home placements follow the status set by the user. (BR1)
- [ ] Compare saved and unsaved variations as transparent overlays, including the current Figures drawing over a previous saved version. Swap top and bottom without altering either drawing. (BR2)

## 6. Branch review — browsing and editing

- [x] Open Draw > Categories with thumbnails on. Hold over a picture for half a second. Its larger picture and name appear beside the pointer without opening an item. Move away and check that both disappear. (V1)
- [ ] Repeat V1 in Home, Patterns, Figures, Gallery and Figures > Insert .... Switch tabs with a preview open. No preview remains and missing pictures still have names. (V2)
- [ ] In Utilities > Settings > Drawing note your current Thumbnail preview size, then set it to 240 and leave the box. Reload and repeat V1. The preview shrinks but the existing grid stays put. Click Reset and expect 300 again. Restore your original setting. (V3)
- [ ] In Draw search for Line, open the Line and switch to Patterns and back. The Line subtab remains. Clear the filter in Categories to recover every group. (V4)
- [ ] Open a Line at 1024 × 768 and again at 768 px wide. Keep controls visible. Click + twice, enable Pan, drag, turn Pan off and click Fit. The entire drawing fits and the handles still drag at the pointer. (V5)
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
- [ ] In separate figures right-click the number of Circular Parabola (Multi) and Regular Pursuit and choose Break apart. Check that each yields editable pieces. For Multi compare the curved rim with the original after BA1 is built. (H16-5)
- [ ] Insert a Rectangle, untick Rectangular and move a corner. Check the polygon keeps the original outline until that corner moves. Drag its centre and check the midpoint follows. (R2)

## 9. Branch review — drawing, welds and output

- [ ] Open an Inverse Star in Draw as a reference. In Figures compare the same star before and after Break apart. Try five nodes with no shortening, then seven nodes with Shorten at 3. Expect two Parabolas per node and a centre guide. Hide the guide and compare the stitch pattern at the tips and overlaps. (W4)
- [ ] Break apart a Regular Polygon. Check the original disappears from the drawing and the separate pieces can be selected. Undo and compare the outline with the original. (W5)
- [ ] Repeat W1 with a right-click slightly away from the mark. Check the nearby nail snap still works. Then try a crossing of individual strings away from the construction arms. Only envelope crossings qualify. Check that changing Steps preserves the original anchor. (W3)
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
- [x] Review a failed drawing in the export tests. Check that an error stops the download and the editor returns to its previous view. Compare line widths from both drawLine call forms. (O15)

## 11. Branch review — open software tasks and Version 1

- [ ] Choose examples for the joined-shape scripts and algorithms, including figure 83. Record what a successful join should look like. (S16)
- [ ] Specify the parametric inputs, overlay accuracy, magic point identities, string connections and what happens when linked counts have different ranges. Keep the five implementation tasks in section 3 open until reviewed. (S2, S12, TP9)
- [ ] Compare the current Regular Pursuit in Draw with the pursuit you wanted for S7. Record any missing variants before closing the registry task. (S7)
- [ ] Review an Inverse Star’s guide and rigid switches and the shared macro defaults and overrides. Choose the background kinds and whether group macros belong in the first version. Compare with the guide requirements in section 5. (VB1, VB2, VB3)
- [ ] Open Utilities > Settings > Drawing and read the Drawing time limit help. Check that it explains when a drawing checks the clock and why pure calculations can still block the page. (V9)
- [ ] Open the served static build. Check Draw, Figures and the Templates catalogue. Confirm the package excludes logs and that saving still requires the local service. (V10)

## 12. Outstanding earlier work

- [ ] Move a Line welded to the box. Translate moves the box and marks any unmet weld. Full can rotate and scale to keep two welds. Internal points stay private. (CN14)
- [ ] Review the new workspace checks and updated browser fixtures in Build changes and Worklist. Review the full suite results before approving Version 1. (V11)
- [ ] Compare a known physical design with its Snagit PNG before approving version 1.0. Check actual nail locations and margins at fabrication size. (O6)

## 13. Build 505 review

- [ ] Confirm raised buttons are lighter and both tab rows keep their original colours. (UI8)
- [ ] Open Compare Figures, change opacity, swap and dismiss. Verify dragging still works. (UI9)
- [ ] Enter a slider number, cancel an edit and undo an accepted edit. (UI10)
- [ ] Check welds at 0.49, 0.50 and 0.51 px, including a three-member weld. (WL3)
- [ ] Break apart two objects with Compact layers between them. Delete one family and reopen the file. Check independent edits and unique breakup numbers. (BA7)
- [ ] Restart Sketchpad and check that the Node module warning is gone. (QA2)

- [ ] Compare Ideabook hint drawings with their source pictures. Try the shape controls and check that Close returns to the original photograph. (IB1)
- [ ] Check the debug log names a real weld click once. Check the errors list distinguishes file, editor and thumbnail failures. (LOG1)

## 14. Build 506 review

- [ ] Double-click a slider after changing it. Check the restored value, drawing and readout. (UI6)
- [ ] Name a layer, duplicate it, edit the copy and verify the original stays unchanged. Lock the copy, try moving and deleting it, then unlock it. Save and reopen. (LY1)
- [ ] Double-click nested containers in the strip and on the canvas. Return directly to the outer figure using the path above the controls. (CN15)
- [ ] Compare the revised spiral web, woven frames and ribbed shell with photographs 76, IMG_9402 and 318. (IB2)

## Added Items
