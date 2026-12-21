# To Do

Changes to check come first, by area. Then things to add, then things for later and the decisions they wait on. Each line ends with its id, which Build changes and the Checking guide use (Home > Help > Build Documents). A ticked line has been checked.

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards.

## Changes to check: Draw, Home and browsing

- [x] Draw > Categories with pictures on: rest the pointer on a picture for half a second. A larger picture and its name appear beside the pointer, and nothing opens. Move away: both go. (V1)
- [ ] Rest the pointer on a picture for half a second in Home, Patterns, Figures, Gallery and Figures > Insert ...: a larger picture and its name appear beside the pointer. Switch tabs while a preview shows: none is left behind. Items with no picture still show their names. (V2)
- [ ] Utilities > Settings > Drawing: note your Thumbnail preview size, set it to 240 and leave the box. Reload and rest the pointer on a picture in Draw > Categories: the preview is smaller and the grid has not moved. Reset gives 300 again. Put your own size back. (V3)
- [ ] In Draw, type Line in the filter box, open the Line, go to Patterns and back: the Line subtab is still there. Clear the filter in Categories and every group comes back. (V4)
- [ ] Open a Line with the window 1024 × 768 wide, then 768 wide. The controls stay shown. Click + twice, hold the space bar and drag to pan, then click Fit: the whole drawing fits and the handles still drag under the pointer. (V5)
- [ ] In Draw open Line, click its Steps number and type 8: the slider and the drawing agree. Try Rotate, then switch tabs and come back: the ends and the settings are as you left them. (V6)
- [ ] Width and Height everywhere in place of Draw X and Draw Y, with the same values, units and saved field names. (UI2)
- [ ] Double-click a slider after changing it: the value, the drawing and the readout all go back. (UI6)
- [ ] Type a number into a slider's box; cancel one typed number; undo one that was accepted. (UI10)
- [ ] Draw > Chords in Ellipse: try Taper smooth (an S-curve easing in and out of a taper; 0 draws as before). Look for facets that remain at the taper's ends; if there are any, Chords in Ellipse part 2 (under To add) is wanted. (S32)
- [ ] Draw has Pursuit (temp): a stitched corner between each pair of neighbouring sides of a regular polygon, its one handle moving the centre. Compare it with the pursuit you wanted, and note any variants it lacks. (S7)
- [ ] Open seven different items in each of Figures Categories, Draw and Gallery Scripts. Each Recent frame holds six, newest first; no other view has one. Home is unchanged: items added from outside start as New, the rest keep the status you set. (BR1)
- [ ] Gallery > Ideabook: compare the hint drawings with their source pictures. Try the shape controls; Close goes back to the photograph. (IB1)
- [ ] Gallery > Ideabook: compare the spiral web, woven frames and ribbed shell hint drawings with photographs 76, IMG_9402 and 318. (IB2)
- [ ] Background guides: an object's Guides row (a closed fold of tick boxes under its controls) draws the chosen guides behind it, grey. An object's own setting wins over the class default, and unchanged settings are left out of saves. (VB1)
- [ ] Tick two guides, save and reopen: both come back, saved as a list. An older file with one guide name opens. With none ticked, nothing about guides is saved. Guides have no arms and give no nails. (VB2)
- [ ] Utilities > Settings > Drawing: read the Drawing time limit help. It should say when a drawing checks the clock, and why a pure calculation can still hold up the page. (V9)

## Changes to check: controls, macros and settings

- [ ] Every button is a lightly tinted raised key, subtabs and layer numbers included. Layer colours, focus, greyed, pressed and selected still show. The raised keys are light, and both rows of tabs keep their own colours. (UI5, UI8)
- [ ] Insert a Polygon in Figures and untick Regular: rest the pointer on the greyed Sides, which says "Available when Regular is ticked." Drag a corner: Regular greys, and its hover says why. On a Rectangle, untick Rect.: Square and Rect. say why they are greyed. (GR1)
- [ ] The lineWidth macro: Line wid. runs 0.25 to 3 in steps of 0.25, and an object's own range wins. (MC1)
- [ ] Utilities > Tools > Stuff > Control Macro Defaults edits the parameters only; the widget type and the label stay fixed there. Each macro has its own Reset. (MC2)
- [ ] Macros for Steps, Color, Opacity, Rotation, Size, Shorten and Truncate, each checked beside lineWidth. (MC3)
- [ ] A changed macro default reaches every use, saved figures included. Any field named in an object's control definition overrides the default, widget and label included. (MC4)
- [ ] Inches to Pixels and Set Canvas Size are in Settings (no longer in Tools > Stuff), at a fixed 300 DPI, using the canvas width and height settings. (UT1)
- [ ] The last session's settings, macro defaults included, load by themselves at start-up, with no import step. (UT3)

## Changes to check: Figures layout, layers and saving

- [ ] No Panel key: the controls are always shown. Zoom, Fit, space + drag to pan, and handles still dragging under the pointer. (UI1)
- [ ] Insert ... in place of Insert Object. The Template... and Insert ... panels match: layout, picture size, grouped choices, hover previews, and the name shown when a picture is missing. (UI3)
- [ ] The two insert keys and the Line and Parabola keys are on the left, the message line is in the middle, and the usual controls are together at the far right. (UI4)
- [ ] Show All, Points and Templates are one Show group across the page. Each layer's own Show stays separate. (UI6)
- [ ] Every slide-out panel: related commands together, labels and controls lined up, the same spacing and button places. (UI7)
- [ ] Make a figure and click Line twice. Press Tab to reach layer 1's row and Enter to choose it. Click its eye mark to hide it, then show it again. Click the Names key at the top of the strip: the names go and the numbers keep their colours; click it again. (V7)
- [ ] In a figure with two Lines, make a change, then Undo and Redo, then Copy. Change the copy and go back to the original: only the copy changed. Save the original under a new name: the red dot on Save goes, and comes back after a change. (V8)
- [ ] Name a layer, duplicate it and change the copy: the original is unchanged. Lock the copy and try to move and delete it, then unlock it. Save and reopen. (LY1)
- [ ] Save As (and the first Save of a new figure): a dialog lists the existing categories, and New category... gives a box to type one. An empty name, or New category... with nothing typed, is not accepted. Cancel and Escape save nothing. (SA1)
- [ ] A Catalog subtab in Figures: category frames holding the catalogued figures under their own categories. Opening one shows it in Figures. (CAT1)
- [ ] Add to Catalog (Figures Commands): a catalogued figure is listed in Catalog and also in Categories, with a small diamond. The tick survives reopening and can be taken off. (CAT2)
- [ ] Compare Figures: lay a saved and an unsaved version over each other, see-through, including the figure on screen over its last save. Change the opacity and swap top and bottom; neither drawing changes. Close it: dragging still works afterwards. (BR2, UI9)

## Changes to check: welds

- [ ] Welds behave the same way on click, drop, slide, pin, undo and reopen: the same highlight and the same report of a broken weld. (WL1)
- [ ] When a weld would force a change that is not allowed, the dragged object moves, the protected object stays as it is, and the weld is shown broken: a red disc with an open padlock. (WL2)
- [ ] Make a weld that cannot be kept (a locked Line welded to a free one; drag the free one's welded end). The note, if any, says "Moved. A weld could not be kept, so it is broken", with no Tick, and the disc shows the open padlock. Pin a weld and press Delete: it is refused, and Ctrl+Z does not undo an empty step. (BW1)
- [ ] Set Weld tolerance to 0.5 px (Utilities > Settings > Figure solver; 1 px to start). Welds whose points are 0.49 and 0.50 px apart hold; 0.51 shows broken. Try a weld of three as well. Put the tolerance back. (WL3)
- [ ] Utilities > Settings > Figure solver: note the Weld tolerance. With a weld of three, check that the broken mark agrees with the largest gap between any two of its points. Change the tolerance, move again, and put the setting back. (W6)
- [ ] Cross two one-step Lines at their middles. Right-click the purple cross there: neither Line moves. Right-click a little away from the cross: it still snaps to that crossing. Add a third Line with an end near the disc and right-click the disc: the third end joins, and Nails shows a cross at the junction. (W1)
- [ ] On a Parabola, welds can be made only at the outer string crossings that make the visible curve, never at crossings inside the fan. A weld makes no nail; only line ends give nails. Changing Steps keeps a weld at its first place. (W3)
- [ ] Weld a Line at a Parabola's curve point (Show > Curve points), then change Steps until that crossing is gone. The weld stays where it was, does not jump to another crossing, and is not shown broken. (W7)
- [ ] Break apart an Inverse Star from its layer menu and select a weld: every layer in it is highlighted, and the highlight goes when the weld is deselected. Move a member: the disc turns red with an open padlock only when the points come apart by more than the Weld tolerance. (W2)
- [ ] Click a weld disc: the note names each layer by number and name, and says that a drag moves it and Alt + drag slides it. (WN1)
- [ ] Drag a Line's end towards another Line's end: a dashed ring shows round the end it will weld to, before you let go. Hold Shift: the ring still shows. Let go: the ring goes, and the two ends are welded. Holding Alt when you let go does not stop the weld. (WR1)
- [ ] Weld a Line across a Parabola's arm, then lower the Parabola's Steps or trim it (Shorten, Truncate) until that nail is gone: a note names the layer that lost its point and the layers it was welded to. Ctrl+Z brings the weld back. (WP1)
- [ ] Insert a Rectangle, untick Rect. and move a corner. The polygon keeps the rectangle's outline until that corner moves. Drag its centre: the midpoint follows. (R2)

## Changes to check: templates and frames

- [ ] Look at the templates you have saved yourself, the template lines (Show > Templates), and a weld sliding along a frame's side, and decide whether they do what you first asked.
- [ ] Save a two-Line figure with Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit: it opens in Figures. Save a change: a new insert shows it, and one inserted before stays as it was. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change the frame's Steps: the Line's end stays at the same fraction of that side. (TP1, TP2, TP3)
- [ ] Insert a frame from Template... and a Line, and weld the Line's end to a side of the frame. Alt + drag that weld along the side: only the attached end slides. A second template cannot be welded to the first. (TP12)
- [ ] Insert a frame and a Line. Compare Show All with Show > Templates off and on, clicking Nails each time. Template lines show only when asked for and add no crosses. Show > Points shows the places you can weld to and does not change the image. (TP8)
- [ ] Weld a Line to two sides of a frame. Move the frame once: it moves once, and both ends follow. Move the Line: the unsealed frame follows, and no weld breaks. (TP2)

## Changes to check: containers

- [x] An outside Line cannot weld to a point inside a container: from outside, only the box can be welded to. This is intended. (CN11)
- [ ] Look at the dashed grey box round a sealed container and the Line's Rotate control, and decide whether they are what you wanted.
- [ ] Save a figure with one Line, Steps 1, as TestLine. In another figure, Figures Commands > Insert Figure... and insert TestLine. Check the sealed mark and the dashed grey box. Turn, move and resize the container: both crosses in Nails follow the line, and the box is not in the image. (CN1, CN3, CN7)
- [ ] Insert TestLine (a saved figure with one Line, Steps 1) twice in a new figure. Enter the first copy and add a Line. Leave and enter the second: only the first copy has the extra Line. (CN2)
- [ ] Nest containers two deep: insert TestLine (one Line, Steps 1) in a figure and save it as Outer; insert Outer in a new figure and save it as Board. Enter both containers from their layer menus. Add a Line, Undo and Redo it. Ctrl+S saves Board. Leave twice and reopen Board: Outer and TestLine are as they were. (CN4, CN5, CN6, O3)
- [ ] In Board (TestLine inside Outer inside Board), enter both containers. Inside the innermost one, Reset and Archive are greyed. Save and leave twice: the red dot on Save stays off. Change a Line: it comes back. (O10)
- [ ] Insert a saved figure as a container, put a Line's end near the container's top edge and right-click the edge. Move the container: the welded end follows. Enter it, add a longer Line and leave: the box grows and the end follows its edge. (CN8, CN9, CN10)
- [ ] A container can be moved, turned and resized evenly, never distorted. Its box can be welded to without showing its inside points. (CN13)
- [ ] Weld a Line to a container's box and set the container's Edge welds (layer menu). Translate: moving the Line moves the box, and a weld it cannot keep is shown broken. Full: two welds can turn and resize the box. The points inside stay private. (CN14)
- [ ] At most eight containers inside each other: try eight levels, a ninth insert, and an older file over the limit, losing no data. (CN12)
- [ ] Double-click nested containers, in the strip and on the canvas. Go straight back to the outer figure with the path above the controls. (CN15)

## Changes to check: break apart and wedges

- [ ] Break apart a Circular Parabola and every copy in a Multi. Each spoke stays with its curved rim. Compare with Draw. (BA1)
- [ ] The angle between a wedge's two radials stays fixed. One wedge moves and turns on its own; no skew, no uneven sizing, no separate change to a radial. (BA2)
- [ ] Break apart a Circular Parabola and a Multi. Wedges are never welded together, even where centres or rim ends meet. Move one: its neighbours stay. (BA3)
- [ ] Break apart makes each wedge a container. Its spoke and curved rim stay together through undo, save and reopen. (BA4)
- [ ] Points, colour, width and even size change on every wedge of the same breakup, in every copy, sized about the original centre. Moving and turning stay one wedge's own. (BA5)
- [ ] Break apart two objects. Delete one family and reopen the file: the other family still changes on its own, and each keeps its own breakup number. (BA7)
- [ ] Break apart a Circular Parabola, right-click one wedge's number and choose Leave family. Change that wedge's Steps: the others do not change, and changing theirs does not change it. Ctrl+Z puts it back in the family. Leave family is greyed for a wedge already on its own. (FAM1)
- [ ] In separate figures right-click the number of a Circular Parabola (Multi) and of a Regular Pursuit, and choose Break apart: each gives pieces you can edit. For the Multi, compare the curved rim with the original. (H16-5)
- [ ] Open an Inverse Star in Draw to compare against. In Figures compare the same star before and after Break apart: five nodes with no shortening, then seven nodes with Shorten 3. Expect two Parabolas per node and a centre guide. Hide the guide and compare the stitching at the tips and where it overlaps. (W4)
- [ ] Break apart a Regular Polygon: the original goes from the drawing, and each piece can be chosen. Undo and compare the outline with the original. (W5)

## Changes to check: the nail image

- [ ] A figure with one Line, Steps 1. Click Nails: two whole crosses. Save image for Snagit and compare the PNG with the preview. (O1)
- [ ] Insert a saved one-Line figure (Steps 1) as a container and hide it (its eye mark), then click Nails: both crosses are still there. Add another one-step Line away from the first: four crosses, the same after zoom, pan and Fit. (O2)
- [ ] Make a container holding a Line and a grey guide. Move, turn and resize the container, and compare Nails with Template lines on and off: the guide moves the same way and adds no nails. (O7)
- [ ] Compare Nails before and after deleting a layer: hidden stitches stay, deleted ones go, ends on one spot count once. Green points and lone weld marks add no nails. (O8)
- [ ] In Settings note the picture size and margin, then set size 500 and margin 300. Click Nails on a figure with one Line, Steps 1: a warning, and no image. Put both back. (O4)
- [ ] In Settings try a margin smaller than a cross's arm; put it back, then try a square design with Picture size 9000. Each time: a warning, and no part-made PNG. Put the settings back. (O9)
- [x] A drawing that fails in the export tests: the error stops the download and the editor goes back to its view. Line widths agree from both ways of calling drawLine. (O15)
- [ ] Before approving the version, compare a design you have made with its Snagit PNG: the real nail places and margins at full size. (O6)

## Changes to check: files, logs and builds

- [ ] Open a figure saved before this branch that has a Line and a Rectangle. Save a copy, reopen it and compare the ends, the corners and the nail image. The original file stays unchanged. (O11)
- [ ] Read the tests for bad points, repeated ids, welds naming missing points, nested transforms and bad versions. Both the editor and the service refuse a bad save. Use throwaway files only. (O12)
- [ ] Read the save-failure cases, in a throwaway library. A bad manifest or a failed replace keeps the original file. A failure in the notes after the file is written says the figure was saved. A change made while saving still shows as unsaved. (O13)
- [ ] In a test category try to save a figure named CON and one named manifest: both names are refused, and the category's index is not replaced. (O14)
- [ ] From a fresh checkout open Utilities > Show Logs: an empty list, or start-up entries, and no missing-folder error. (O5)
- [ ] The debug log names a real weld click once. The errors list tells file, editor and thumbnail failures apart. (LOG1)
- [ ] Restart Sketchpad: the Node module warning is gone. (QA2)
- [ ] Open the static build that is served. Check Draw, Figures and the Templates catalogue. The package has no logs, and saving still needs the local service. (V10)
- [ ] Build numbering: one series from Build 503, each build with its own number and its branch named in its heading, the date and branch recorded automatically. Settings and Build changes agree, and a restart does not advance the number. (UT2)
- [ ] npm run lint:globals also runs the house-style check (tests/houseStyle.mjs). Read its known cases in tests/houseStyleKnown.json and the list of files allowed to make elements, and trim them as the code is put right. (HS1)
- [ ] npm run test:weld-moves has cases for two welds on one line, a chain of three, a closed cycle, a locked and a free layer sharing a weld, and undo after a move that spread. Read what each expects. (WT1)
- [ ] Read the workspace checks and browser test changes in Build changes and the Worklist, and the full test results, before approving the version. (V11)

## To add

- [ ] Finish the joined shapes scripts (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs).
- [ ] Work out the joined shapes algorithms. (S16)
- [ ] Finish bringing pursuit into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] Chords in Ellipse, part 2, if facets remain after Taper smooth: crowd the chords locally opposite the start point (Rotation moves that place). Spacing sets how tight, Width how far it takes to return to normal, and the count does not change. It would replace today's Spacing over the whole loop, and Closest at would go. (S32)
- [ ] Go through /docs and get rid of what is obsolete (old PDFs, superseded notes, WORKLIST.md). Help > Build Documents is made from /docs, so it follows. (D1)

## Later, and the decisions it waits on

- [ ] Parametrics: answer the design questions, then build. Still open: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. (S2)
- [ ] The simplified-curve overlay: a parametric shown as its actual curve and as a simplified one. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves: stitch one curve's points to another layer's.
- [ ] Chained point counts: a group of counts where changing one changes all, held to the narrowest range. (TP9)
- [ ] Choose examples for the joined-shape scripts and algorithms, Figure 83 included, and say what a good join looks like. (S16)
- [ ] Play with Figure 83 (Gallery > Ideabook > scans).
- [ ] Test what frames can do.
- [ ] Look at an Inverse Star's guide and rigid switches, and at the shared macro defaults and overrides, and say whether the background kinds offered are the ones you want.
- [ ] Decide whether to have group macros, and how a member's own setting works inside a group. Keep the guide kind separate from the group type. (VB3)
- [ ] Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)
- [ ] Low priority. A Utilities template editor of its own, only if it can safely reuse Figures' editing, save and undo. Otherwise Edit goes on opening the template in Figures. (TP13)

## Added Items
