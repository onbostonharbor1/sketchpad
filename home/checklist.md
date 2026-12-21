# To Do

Things to check by hand before chatgpt/sketchpad-improvements is merged, and work still open from earlier. Each line ends with its id, which Build changes and the Checking guide use (Home > Help > Build Documents). A ticked line has been checked.

How the sections run: 1 to 4 are open work on the main line (not checks). 5 is the Version 1.1 list of changes asked for, through Build 506: each line says what to check, and a line that fails is still to build. 6 to 10 are checks of this branch's builds, by area. 11 is design questions waiting for you. 12 is older checks still open. 13 and 14 check Builds 505 and 506. 15 checks Builds 511 to 513 (20 December, late). 16 is docs.

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards.

## 1. Main line: templates and containers

- [x] An outside Line cannot weld to a point inside a container: from outside, only the box can be welded to. This is intended. (CN11)
- [ ] Review your own templates, template lines and sliding a weld (checks TP10, TP8 and TP12 below). Decide whether they do what you first asked.
- [ ] Review the sealed container's dashed box and the Line's Rotate control (checks CN1 and V6 below).

## 2. Main line: making objects

- [ ] Finish the joined shapes scripts.
- [ ] Bring pursuit into the draw registry. (S7)
- [ ] Work out the joined shapes algorithms. (S16)
- [ ] Play with figure 83.
- [ ] Chords in Ellipse, part 2. If facets remain after Taper smooth, crowd the chords locally opposite the start point (Rotation moves that place). Spacing sets how tight, Width how far it takes to return to normal, and the count does not change. It would replace today's Spacing over the whole loop, and Closest at would go. Waiting for you to look. (S32)

## 3. Main line: parametrics

- [ ] Parametrics: answer the design questions, then build. The discussion so far is in docs/PARAMETRICS.md. (S2)
- [ ] The simplified-curve overlay. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves.
- [ ] Chained point counts: a group of counts where changing one changes all. Parked here with parametrics. (TP9)

## 4. Main line: other changes

- [ ] Test what frames can do.

## 5. Version 1.1: changes asked for, through Build 506

Decisions still open:

- [ ] Low priority. A Utilities template editor of its own, only if it can safely reuse Figures' editing, save and undo. Otherwise Edit goes on opening the template in Figures. (TP13)
- [ ] Decide whether to have group macros, and how a member's own setting works inside a group. Keep the guide kind separate from the group type. (VB3)
- [ ] Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)

Changes to check:

- [ ] No Panel key: the controls are always shown. Zoom, Fit, space + drag to pan, and handles still dragging under the pointer. (UI1)
- [ ] Width and Height everywhere in place of Draw X and Draw Y, with the same values, units and saved field names. (UI2)
- [ ] Insert ... in place of Insert Object. The Template... and Insert ... panels match: layout, picture size, grouped choices, hover previews, and the name shown when a picture is missing. (UI3)
- [ ] In Figures the two insert keys and the Line and Parabola keys are on the left, the message line is in the middle, and the usual controls are together at the far right. (UI4)
- [ ] Every button is a lightly tinted raised key, subtabs and layer numbers included. Layer colours, focus, greyed, pressed and selected still show. (UI5)
- [ ] Show All, Points and Templates (once See points and Show Templates) are one Show group across the page. Each layer's own Show stays separate. (UI6)
- [ ] Every slide-out panel: related commands together, labels and controls lined up, the same spacing and button places. (UI7)
- [ ] A Catalog subtab in Figures: category frames holding the catalogued figures under their own categories. Opening one shows it in Figures. (CAT1)
- [ ] Add to Catalog in Figures Commands. Changed on 20 December (your answer: both places, marked): a catalogued figure is also listed in Categories, with a small diamond. Check that the tick survives reopening and can be taken off. (CAT2)
- [ ] The lineWidth macro: Line wid. runs 0.25 to 3 in steps of 0.25, and an object's own range wins. (MC1)
- [ ] Utilities > Tools > Stuff > Control Macro Defaults edits the parameters only; the widget type and the label stay fixed there. Each macro has its own Reset. (MC2)
- [ ] Macros for Steps, Color, Opacity, Rotation, Size, Shorten and Truncate, each checked beside lineWidth. (MC3)
- [ ] A changed macro default reaches every use, saved figures included. Any field named in an object's control definition overrides the default, widget and label included. (MC4)
- [ ] Inches to Pixels and Set Canvas Size moved from Tools > Stuff to Settings, at a fixed 300 DPI, using the canvas width and height settings. (UT1)
- [ ] Build numbering: one series from Build 503, with the date and branch recorded automatically. Settings and Build changes agree, and a restart does not advance the number. (Your answer on 20 December: a number per build, with the branch name in each heading.) (UT2)
- [ ] The last session's settings, macro defaults included, load by themselves at start-up, with no import step. (UT3)
- [ ] Welds behave the same way on click, drop, slide, pin, undo and reopen: the same highlight and the same report of a broken weld. (WL1)
- [ ] When a weld would force a change that is not allowed, the dragged object moves, the protected object stays as it is, and the weld is shown broken: a red disc with an open padlock. (WL2)
- [ ] At most eight containers inside each other: try eight levels, a ninth insert, and an older file over the limit, losing no data. (CN12)
- [ ] A container can be moved, turned and resized evenly, never distorted. Its box can be welded to without showing its inside points. (CN13)
- [ ] Weld a Line to a marked crossing of construction arms without moving either arm. The Line's end joins the weld; check the nail at the junction. See Welding a Line to a Crossing Point in Build Documents. (W1)
- [ ] Welds only at the outer string crossings that make the visible curve, never at inside crossings. A weld makes no nail; only line ends give nails. (W3)
- [ ] Change Steps until a crossing that was welded is no longer there. The weld stays where it was, does not jump to another crossing, and is not shown broken. (W7)
- [ ] The guides macro in conventions.js is finished: background kind names chosen, an object's own setting wins, class defaults used, unchanged parameters left out of saves. (VB1)
- [ ] Background guides are optional. One or several guide names are saved as a list; an older file with one name opens; off is not saved; guides have no arms and no nails. (VB2)
- [ ] Break apart a Circular Parabola and every copy in a Multi. Each spoke stays with its curved rim. Compare with Draw. (BA1)
- [ ] The angle between a wedge's two radials stays fixed. One wedge moves and turns on its own; no skew, no uneven sizing, no separate change to a radial. (BA2)
- [ ] Break apart a Circular Parabola and a Multi. Wedges are never welded together, even where centres or rim ends meet. Move one: its neighbours stay. (BA3)
- [ ] Break apart makes each wedge a container. Its spoke and curved rim stay together through undo, save and reopen. (BA4)
- [ ] Points, colour, width and even size change on every wedge of the same breakup, in every copy, sized about the original centre. Moving and turning stay one wedge's own. (BA5)
- [ ] Select a weld on a broken-apart Inverse Star: every layer in it is highlighted, and the highlight goes when the weld is deselected. (W2)
- [ ] Break apart a Circular Parabola (Multi) and a Regular Pursuit, each in its own figure: each gives pieces you can edit. (H16-5)
- [ ] Open seven different items in each of Figures Categories, Draw and Gallery Scripts. Each Recent frame holds six, newest first; no other view has one. Home is unchanged: items added from outside start as New, the rest keep the status you set. (BR1)
- [ ] Compare Figures: lay a saved and an unsaved version over each other, see-through, including the figure on screen over its last save. Swap top and bottom; neither drawing changes. (BR2)

## 6. Branch checks: browsing and editing

- [x] Draw > Categories with pictures on: rest the pointer on a picture for half a second. A larger picture and its name appear beside the pointer, and nothing opens. Move away: both go. (V1)
- [ ] V1 again in Home, Patterns, Figures, Gallery and Figures > Insert .... Switch tabs while a preview shows: none is left behind, and items with no picture still show their names. (V2)
- [ ] Utilities > Settings > Drawing: note your Thumbnail preview size, set it to 240 and leave the box. Reload and do V1: the preview is smaller and the grid has not moved. Reset gives 300 again. Put your own size back. (V3)
- [ ] In Draw, type Line in the filter box, open the Line, go to Patterns and back: the Line subtab is still there. Clear the filter in Categories and every group comes back. (V4)
- [ ] Open a Line with the window 1024 × 768 wide, then 768 wide. The controls stay shown. Click + twice, hold the space bar and drag to pan, then click Fit: the whole drawing fits and the handles still drag under the pointer. (V5)
- [ ] In Draw open Line, click its Steps number and type 8: the slider and the drawing agree. Try Rotate, then switch tabs and come back: the ends and the settings are as you left them. (V6)
- [ ] In Figures make a figure and click Line twice. Press Tab to reach layer 1's row and Enter to choose it. Click its eye mark to hide it, then show it again. Click the Names key at the top of the strip: the names go and the numbers keep their colours; click it again. (Until Build 507 this check used » and Compact layers, which are gone.) (V7)
- [ ] In that figure make a change, then Undo and Redo, then Copy. Change the copy and go back to the original: only the copy changed. Save the original under a new name: the red dot on Save goes, and comes back after a change. (V8)

## 7. Branch checks: the nail image and saved work

- [ ] A figure with one Line, Steps 1. Click Nails: two whole crosses. Save image for Snagit and compare the PNG with the preview. Save the figure as TestLine in a new test category. (O1)
- [ ] In another figure, Figures Commands > Insert Figure... and insert TestLine. Check the sealed mark and the dashed grey box. Turn, move and resize the container: both crosses in Nails follow the line, and the box is not in the image. (CN1, CN3, CN7)
- [ ] Hide the container (its eye mark) and click Nails: both crosses are still there. Add another one-step Line away from the first: four crosses, the same after zoom, pan and Fit. (O2)
- [ ] Save this figure as Outer. Insert Outer in a new figure, save it as Board, and enter both containers from their layer menus. Add a Line, Undo and Redo it. Ctrl+S saves Board. Leave twice and reopen Board: Outer and TestLine are as they were. (CN4, CN5, CN6, O3)
- [ ] Insert TestLine twice in a new figure. Enter the first and add a Line. Leave and enter the second: only the first copy has the extra Line. (CN2)
- [ ] Put a Line's end near a container's top edge and right-click the edge. Move the container: the welded end follows. Enter it, add a longer Line and leave: the box grows and the end follows its edge. (CN8, CN9, CN10)
- [ ] In Settings note the picture size and margin, then set size 500 and margin 300. Click Nails on the O1 figure: a warning, and no image. Put both back. (O4)
- [ ] From a fresh checkout open Utilities > Show Logs: an empty list, or start-up entries, and no missing-folder error. (O5)

## 8. Branch checks: templates, frames and welds

- [ ] Save a two-Line figure with Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit: it opens in Figures. Save a change: a new insert shows it, and one inserted before stays as it was. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change the frame's Steps: the Line's end stays at the same fraction of that side. (TP1, TP2, TP3)
- [ ] Alt + drag that weld along the side: only the attached end slides. A second template cannot be welded to the first. (TP12)
- [ ] With a frame and a Line, compare Show All with Show > Templates off and on, clicking Nails each time. Template lines show only when asked for and add no crosses. Show > Points shows the places you can weld to and does not change the image. (TP8)
- [ ] Cross two one-step Lines at their middles. Right-click the purple cross there: neither Line moves. Add a third Line with an end near the disc and right-click the disc: the third end joins, and Nails shows a cross at the junction. (W1)
- [ ] Break apart an Inverse Star from its layer menu. Select a weld, open its group, and check the rows in the weld are outlined in purple. Move a member: the disc turns red with an open padlock only when the points come apart by more than the solver's tolerance. (W2)
- [ ] In separate figures right-click the number of a Circular Parabola (Multi) and of a Regular Pursuit, and choose Break apart: each gives pieces you can edit. For the Multi, compare the curved rim with the original. (H16-5)
- [ ] Insert a Rectangle, untick Rect. and move a corner. The polygon keeps the rectangle's outline until that corner moves. Drag its centre: the midpoint follows. (R2)

## 9. Branch checks: drawing, welds and output

- [ ] Open an Inverse Star in Draw to compare against. In Figures compare the same star before and after Break apart: five nodes with no shortening, then seven nodes with Shorten 3. Expect two Parabolas per node and a centre guide. Hide the guide and compare the stitching at the tips and where it overlaps. (W4)
- [ ] Break apart a Regular Polygon: the original goes from the drawing, and each piece can be chosen. Undo and compare the outline with the original. (W5)
- [ ] W1 again, right-clicking a little away from the mark: it still snaps to the nail nearby. Then try a crossing of single strings away from the construction arms: only crossings on the curve count. Changing Steps keeps the first place. (W3)
- [ ] Utilities > Settings > Figure solver: note the Weld tolerance. With a weld of three, check that the broken mark agrees with the largest gap between any two of its points. Change the tolerance, move again, and put the setting back. (W6)
- [ ] Attach a Line to two sides of a frame. Move the frame once: it moves once, and both ends follow. Move the Line: the unsealed frame follows, and no weld breaks. (TP2)
- [ ] O3 again with a guide in the inner figure. Move, turn and resize the outer container, and compare Nails with Template lines on and off: the grey guide moves the same way and adds no nails. (O7)
- [ ] Compare Nails before and after deleting a layer: hidden stitches stay, deleted ones go, ends on one spot count once. Green points and lone weld marks add no nails. (O8)
- [ ] In Settings try a margin smaller than a cross's arm; put it back, then try a square design with Picture size 9000. Each time: a warning, and no part-made PNG. Put the settings back. (O9)

## 10. Branch checks: saving and older files

- [ ] O3 again. Inside the innermost container, Reset and Archive are greyed. Save and leave twice: the red dot on Save stays off. Change a Line: it comes back. (O10)
- [ ] Open a figure saved before this branch that has a Line and a Rectangle. Save a copy, reopen it and compare the ends, the corners and the nail image. The original file stays unchanged. (O11)
- [ ] Read the tests for bad points, repeated ids, welds naming missing points, nested transforms and bad versions. Both the editor and the service refuse a bad save. Use throwaway files only. (O12)
- [ ] Read the save-failure cases, in a throwaway library. A bad manifest or a failed replace keeps the original file. A failure in the notes after the file is written says the figure was saved. A change made while saving still shows as unsaved. (O13)
- [ ] In a test category try to save a figure named CON and one named manifest: both names are refused, and the category's index is not replaced. (O14)
- [x] A drawing that fails in the export tests: the error stops the download and the editor goes back to its view. Line widths agree from both ways of calling drawLine. (O15)

## 11. Design questions waiting for you

- [ ] Choose examples for the joined-shape scripts and algorithms, figure 83 included, and say what a good join looks like. (S16)
- [ ] Parametrics: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. The five tasks in section 3 stay open until then. (S2, S12, TP9)
- [ ] Compare today's Regular Pursuit in Draw with the pursuit you wanted for S7, and note any missing variants before the registry task is closed. (S7)
- [ ] Look at an Inverse Star's guide and rigid switches, and at the shared macro defaults and overrides. Choose the background kinds and whether group macros belong in the first version. Compare with VB1 to VB3 in section 5. (VB1, VB2, VB3)
- [ ] Utilities > Settings > Drawing: read the Drawing time limit help. It should say when a drawing checks the clock, and why a pure calculation can still hold up the page. (V9)
- [ ] Open the static build that is served. Check Draw, Figures and the Templates catalogue. The package has no logs, and saving still needs the local service. (V10)

## 12. Older checks still open

- [ ] Move a Line welded to a container's box. Translate moves the box and marks a weld it cannot keep. Full can turn and resize the box to keep two welds. The points inside stay private. (CN14)
- [ ] Read the workspace checks and browser test changes in Build changes and the Worklist, and the full test results, before approving Version 1. (V11)
- [ ] Before approving version 1.0, compare a design you have made with its Snagit PNG: the real nail places and margins at full size. (O6)

## 13. Build 505 checks

- [ ] The raised buttons are lighter, and both rows of tabs keep their own colours. (UI8)
- [ ] Open Compare Figures, change the opacity, swap, and close it. Dragging still works afterwards. (UI9)
- [ ] Type a slider number; cancel one typed number; undo one that was accepted. (UI10)
- [ ] Welds 0.49, 0.50 and 0.51 px apart, a weld of three included, against the tolerance. (WL3)
- [ ] Break apart two objects. Delete one family and reopen the file: the other family still changes on its own, and each keeps its own breakup number. (Compact layers, which this check once used, is gone since Build 507.) (BA7)
- [ ] Restart Sketchpad: the Node module warning is gone. (QA2)
- [ ] Compare the Ideabook hint drawings with their source pictures. Try the shape controls; Close goes back to the photograph. (IB1)
- [ ] The debug log names a real weld click once. The errors list tells file, editor and thumbnail failures apart. (LOG1)

## 14. Build 506 checks

- [ ] Double-click a slider after changing it: the value, the drawing and the readout all go back. (This id is also used by the Show group check in section 5.) (UI6)
- [ ] Name a layer, duplicate it and change the copy: the original is unchanged. Lock the copy and try to move and delete it, then unlock it. Save and reopen. (LY1)
- [ ] Double-click nested containers, in the strip and on the canvas. Go straight back to the outer figure with the path above the controls. (CN15)
- [ ] Compare the spiral web, woven frames and ribbed shell with photographs 76, IMG_9402 and 318. (IB2)

## 15. Builds 511 to 513 checks (20 December, late)

- [ ] Save As (and the first Save of a new figure): a dialog lists the existing categories, and New category... gives a box to type one. An empty name, or New category... with nothing typed, is not accepted. Cancel and Escape save nothing. (SA1)
- [ ] Insert a Polygon and untick Regular: rest the pointer on the greyed Sides, which says "Available when Regular is ticked." Drag a corner: Regular greys, and its hover says why. On a Rectangle, untick Rect.: Square and Rect. say why they are greyed. (GR1)
- [ ] Click a weld disc: the note names each layer by number and name, and says that a drag moves it and Alt + drag slides it. (WN1)
- [ ] Drag a Line's end towards another Line's end: a dashed ring shows round the end it will weld to, before you let go. Hold Shift: the ring still shows. Let go: the ring goes, and the two ends are welded. Holding Alt when you let go no longer stops the weld. (WR1)
- [ ] Weld a Line across a Parabola's arm, then lower the Parabola's Steps or trim it (Shorten, Truncate) until that nail is gone: a note names the layer that lost its point and the layers it was welded to. Ctrl+Z brings the weld back. (WP1)
- [ ] Break apart a Circular Parabola, right-click one wedge's number and choose Leave family. Change that wedge's Steps: the others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own. (FAM1)
- [ ] Make a weld that cannot be kept (a locked layer welded to a free one; drag the free one's welded end). The note, if any, says "Moved. A weld could not be kept, so it is broken", with no Tick; the disc shows the open padlock. Pin a weld and press Delete: it is refused, and Ctrl+Z does not undo an empty step. (BW1)
- [ ] npm run lint:globals now runs the house-style check too (tests/houseStyle.mjs). Read its known cases in tests/houseStyleKnown.json and the file list for elements, and trim them as the code is put right. (HS1)
- [ ] npm run test:weld-moves has five new cases: two welds on one line, a chain of three, a closed cycle, a locked and a free layer sharing a weld, and undo after a move that spread. Read what each expects. (WT1)

## 16. Docs

- [ ] Go through /docs and get rid of what is obsolete (old PDFs, superseded notes, WORKLIST.md). Help > Build Documents is made from /docs, so it follows. (D1)

## Added Items
