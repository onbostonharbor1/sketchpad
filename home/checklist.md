# To Do

Use temporary names for test documents. The Checking guide is under Home > Help > Build Documents. CN and H16 refer to that guide. V, O and W are checks for this branch.

## 1. Browsing and editing

- [ ] Open Draw > Categories with thumbnails on. Hold over a picture for half a second. Its larger picture and name appear beside the pointer without opening an item. Move away and check that both disappear. (V1)
- [ ] Repeat V1 in Home, Patterns, Figures, Gallery and Figures > Insert Object. Switch tabs with a preview open. No preview remains and missing pictures still have names. (V2)
- [ ] In Utilities > Settings > Drawing set Thumbnail preview size to 240 and leave the box. Reload and repeat V1. The preview shrinks but the 50 px grid stays put. Click Reset and expect 300 again. (V3)
- [ ] In Draw search for Line, open the Line and switch to Patterns and back. The Line subtab remains. Clear the filter in Categories to recover every group. (V4)
- [ ] Open a Line at 1024 × 768 and again at 768 px wide. Click Panel to hide and restore controls. Click + twice, enable Pan, drag, turn Pan off and click Fit. The entire drawing fits and the handles still drag at the pointer. (V5)
- [ ] In Draw open Line, click its Steps number and enter 8. Check the slider and drawing agree. Try Rotate, then switch tabs and return. The endpoints and settings stay where you left them. (V6)
- [ ] In Figures create a figure and click Line twice. Click » above the numbers. Choose layer 1 using Enter, untick Show and check its name says hidden. Restore Show, then Compact layers. The selected chip keeps its colour. (V7)
- [ ] In that figure click Undo and Redo after a change, then Copy. Edit the copy and return to the original. Only the copy changes. Save the original under a fresh name. The Save asterisk clears and returns after an edit. (V8)

## 2. Nail output and saved work

- [ ] Create a figure with just one Line and set Steps to 1. Click Nails. Expect two complete crosses. Save image for Snagit and compare the PNG with the preview. Save the figure as TestLine in a new test category. (O1)
- [ ] Create another figure and use Figures Commands > Insert Figure... to insert TestLine. Check the sealed chip and dashed grey box. Turn, move and resize the container. Both crosses in Nails follow the line and the box stays out of the image. (CN1, CN3, CN7)
- [ ] Untick Show for the container. Click Nails and check both crosses remain. Add another one-step Line away from the first. Expect four crosses, unchanged after zoom, pan and Fit. (O2)
- [ ] Save this figure as Outer. Insert Outer in a new figure, save as Board and enter both containers via the layer menus. Add a Line, undo and redo it. Ctrl+S saves Board. Leave twice and reopen Board. Outer and TestLine should retain their original contents. (CN4, CN5, CN6, O3)
- [ ] Insert TestLine twice in a new figure. Enter the first and add a Line. Leave and enter the second. Only the first copy has the extra Line. (CN2)
- [ ] Put a Line end near a container's top edge and right-click the edge. Move the container. The welded end follows. Enter, add a longer Line and leave. Check the box expands and the end follows the edge. (CN8, CN9, CN10)
- [ ] In Settings note the current picture size and margin. Try size 500 and margin 300. Click Nails in O1. Expect a warning and no image. Restore both original values. (O4)
- [ ] Start from a fresh checkout and open Utilities > Show Logs. Expect an empty list or startup entries without a missing-folder error. (O5)

## 3. Templates, frames and welds

- [ ] Save a two-Line figure via Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit. It opens in Figures. Save a change and check a fresh insertion shows it while a previous insertion stays independent. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change Steps for the frame. The Line follows the same fraction of that side. (TP1, TP2, TP3)
- [ ] Alt-drag the weld along that side. Only the attached end slides. Check that a second template cannot weld to the first. (TP12)
- [ ] With a frame and Line, compare Show All with Show Templates off and on. Click Nails each time. Template lines appear only when requested and add no crosses. See points shows editing targets without changing output. (TP8)
- [ ] Cross two one-step Lines at their middles. Right-click the purple crossing. Neither Line moves. Add a third Line with an end near the disc and right-click the disc. Check the third end joins and Nails now shows a cross at the junction. (W1)
- [ ] Break apart an Inverse Star using its layer menu. Select a weld, expand its group and check the participating rows have purple outlines. Move a member and look for a red bar only when the points separate beyond the solver tolerance. (W2)
- [ ] In separate figures right-click the number of Circular Parabola (Multi) and Regular Pursuit and choose Break apart. Check that each yields editable pieces. Compare the rim against the original before accepting the shape. (H16-5)
- [ ] Insert a Rectangle, untick Rectangular and move a corner. Check the polygon keeps the original outline until that corner moves. Drag its centre and check the midpoint follows. (R2)

## 4. Decisions and work still open

- [ ] Test the current container boundary by right-clicking an interior point from an outside Line. Expect no through-weld. Decide which inner points to expose and whether outside welds can translate or transform a container. (CN11)
- [ ] Decide how a dedicated Utilities template editor should share Figures tabs, save targets and undo when switching contexts. Current Edit goes to Figures. (TP10)
- [ ] Compare straight rims after Circular Parabola and Multi breakup with the original curves. Decide whether to build curved rims with welded centres and rim ends, and whether wedge groups should become containers. (H16-5)
- [ ] Specify which visible stitch crossings to expose and how to keep attachments when stitch counts change. W1 uses infrastructure arms. (W3)
- [ ] Pick background guide kinds and whether to support group macros. Specify the saved false-or-kind value, default omission and arm-free rendering. Existing Inverse Star switches remain compatible. (VB1, VB2)
- [ ] Select joined-shape examples and expected output, including figure 83. Identify any pursuit variants beyond the registered Regular Pursuit before adding scripts and algorithms. (S7, S16)
- [ ] Inspect Chords in Ellipse with Taper smooth. Decide if facets warrant local crowding opposite the start with Rotation, Spacing and Width replacing whole-loop spacing and Closest at while preserving count. (S32)
- [ ] Choose parametric inputs, simplified overlay accuracy, magic point identities, string connections and how linked counts resolve incompatible ranges. These additions await design. (S2, S12, TP9)
- [ ] Compare a known physical design with its Snagit PNG before approving version 1.0. Check actual nail locations and margins at fabrication size. (O6)

## Added Items
