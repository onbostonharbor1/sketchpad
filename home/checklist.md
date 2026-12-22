# To Do

Changes to check come first, by area. Then things to add, then things for later and the decisions they wait on. Each line ends with its id, which Build changes and the Checking guide use (Home > Help > Build Documents). A ticked line has been checked.

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards.

## Changes to check: Draw, Home and browsing

- [x] In Draw, type Line in the filter box, open the Line, go to Patterns and back: Draw's Categories box still says Line and only the Line group shows, and Patterns has its own empty box with every group. Clear Draw's box and every group comes back, and stays so after another trip to Patterns and back. (V4)
- [x] In Draw, Figures and Gallery > Scripts open a few objects or figures, then go back to Categories: under the Commands button a plain heading Recent shows up to six of them, newest first, as pictures with no frame and no count. Click one: it opens. Type in the filter box: Recent does not change. There is no Recent frame among the category frames. In Figures, Recent shows only after you have opened a saved figure. (H5)
- [x] Home > Help > Overview > Tabs > Keyboard and mouse: read the page against what the app does (space and drag in Draw, Ctrl+S, the mouse in Figures, the layer strip, the dialogs). Say what is missing or wrong. (H4)
- [ ] In Draw, Figures and Gallery > Scripts type in a category list's filter box without hovering it: the × is visible and clickable; click it and the list returns to every item. (H13)
- [ ] In Draw open a Polygon and an Ellipse. Drag a handle, then press an arrow key on a pressed handle: the tab label gets " *" each time, and loses it when saved. (H14)
- [ ] In Figures make a new figure: its subtab has no " *". Insert a layer: " *" appears, with the dot. Save it: the mark goes. Ctrl+Z: it comes back. (H15)
- [ ] Open a figure, go to another main tab and back to Figures: Recent is not in the figure's left column. Categories still shows Recent; so do Draw's and Gallery > Scripts' lists, and they show none inside an open object or script. (H16)
- [ ] Home > Help > Design lists no Worklist and no Remaining Phases page, Help > Build Documents shows 21 documents, and the Checking guide is there with a Build 516 section. (H18)
- [ ] Gallery > Scripts > Generative > Strange Maps: pick Peter de Jong, Clifford, Popcorn and Gingerbread man and move a, b, c and d slowly (Popcorn and Gingerbread man want Orbits 20 or more). Spacing 1 shows the lace; Spacing 10 or more thins it to a count a template could use. Points and Connected both draw. Say what you would change. (G1)
- [ ] Gallery > Scripts > Generative > Fourier Smooth: Harmonics 1 gives a circle, more bring the corners back, 12 and up gives the star again. Try the three Sources. Then say whether you want the same smoothing on a Parametric curve's points (the shaper `fourierSmoothed` in draw/shapers.js is ready for it). (G2)
- [ ] Gallery > Scripts > Generative > Epicycles and Superformula: change the Seed, Circles, Largest speed and Falloff, and m, n1, n2, n3; raise Skip to see the curve as chords. Say which you would keep. (G3)

## Changes to check: controls, macros and settings

- [x] Utilities > Settings: the groups look like the category frames (a coloured heading bar, a white body) and still open and close. Inches to Pixels is inside the group called Print Image, not above the groups: type 2.5 and it shows 750 pixels. (H1)
- [x] In Draw open Polygon and untick Regular: the whole Sides row (the label, the 3 and 24, the value and the slider) turns grey, not only the slider; hovering says why. Tick Regular again: the row is normal. (H6)
- [x] Utilities > Tools > Stuff > Control Macro Defaults: the rows run color, lineWidth, opacity, rotation, shorten, size, steps, truncate. (H7)
- [x] In Draw open Chords in Ellipse, Ellipse and a few curves (Rose, Astroid, Superellipse): none has Taper smooth, Spacing or Closest at, and each draws as before with the old default values. Open figures/aConstainer/aContainer and figures/test2/enclosedInEllipse in Figures: they open without an error. (H8)

## Changes to check: Figures layout, layers and saving

- [x] Add to Catalog (Figures Commands) is a button under Copy Figure. Click it: the panel is built again and the button reads Remove from Catalog; Save the figure and it is listed in Catalog and also in Categories, with a cat's face on its picture. Reopen it: the button still reads Remove from Catalog. Remove it, Save: the cat goes. Ctrl+Z undoes a click. With no figure, a template, or inside a container the button is grey and hovering says why. (CAT2)
- [x] The Figures caption is one row: the title, then the Line and Parabola keys, then any weld note, then the caption's buttons flush right, with no gap after the title. A long note takes the space between, not the keys' place. (H3)
- [x] Figures Commands > Copy Figure: a new subtab Untitled N opens with the same layers, unsaved, with no category; the original is not changed. The Copy key is gone from the row of small keys and Copy is gone from the caption's v menu. With no figure, Copy Figure is grey. (H9)
- [x] Choose a layer, Ctrl+click two more layer numbers, right-click one of them > Duplicate layers: the three are copied, each moved down and right, and the three copies are the chosen set (a box round them). One Ctrl+Z takes all back. Lock one layer and hide another before you try again: they are not copied, and a note without a Tick says "Not duplicated: layer 3 Parabola is locked; layer 5 Line is hidden." Copy two wedges of one family together: the copies are one new family, and a single wedge copied starts a family of its own. Welds are not copied, even between the copies. (H10)
- [x] Figures Commands > Save as template... asks in the two-line form (a Category list with New category... and a Name line, headed Save as template), not in two prompt boxes. Utilities > Tools > Stuff > Create Category asks in the same form (a Library list, a Category name line, a Create button). Ctrl+S on an unsaved figure shows the same form. (H11)
- [x] Right-click a layer's row anywhere (the end of the row, the name, the empty space beside the number): the layer menu opens, not the browser's. Right-click the eye or the padlock: the menu opens and the eye or lock does not change. (H12)
- [ ] Compare Figures: lay a saved and an unsaved version over each other, see-through, including the figure on screen over its last save. Change the opacity and swap top and bottom; neither drawing changes. Close it: dragging still works afterwards. (BR2, UI9)
- [ ] Insert a Rectangle and untick Rectangle (Rect.): it becomes a Polygon with Regular unticked. Drag one corner: only that corner moves. (H17)

## Changes to check: welds

- [x] Welds behave the same way on click, drop, slide, pin, undo and reopen: the same highlight and the same report of a broken weld. (WL1)
- [ ] When a weld would force a change that is not allowed, the dragged object moves, the protected object stays as it is, and the weld is shown broken: a red disc with an open padlock. (WL2)
- [ ] Make a weld that cannot be kept (a locked Line welded to a free one; drag the free one's welded end). The note, if any, says "Moved. A weld could not be kept, so it is broken", with no Tick, and the disc shows the open padlock. Pin a weld and press Delete: it is refused, and Ctrl+Z does not undo an empty step. (BW1)
- [x] Set Weld tolerance to 0.5 px (Utilities > Settings > Figure solver; 1 px to start). Welds whose points are 0.49 and 0.50 px apart hold; 0.51 shows broken. Try a weld of three as well. Put the tolerance back. (WL3)
- [x] Utilities > Settings > Figure solver: note the Weld tolerance. With a weld of three, check that the broken mark agrees with the largest gap between any two of its points. Change the tolerance, move again, and put the setting back. (W6)
- [x] Cross two one-step Lines at their middles. Right-click the purple cross there: neither Line moves. Right-click a little away from the cross: it still snaps to that crossing. Add a third Line with an end near the disc and right-click the disc: the third end joins, and Nails shows a cross at the junction. (W1)
- [x] On a Parabola, welds can be made only at the outer string crossings that make the visible curve, never at crossings inside the fan. A weld makes no nail; only line ends give nails. Changing Steps keeps a weld at its first place. (W3)
- [x] Weld a Line at a Parabola's curve point (Show > Curve points), then change Steps until that crossing is gone. The weld stays where it was, does not jump to another crossing, and is not shown broken. (W7)
- [x] Break apart an Inverse Star from its layer menu and select a weld: every layer in it is highlighted, and the highlight goes when the weld is deselected. Move a member: the disc turns red with an open padlock only when the points come apart by more than the Weld tolerance. (W2)
- [x] Click a weld disc: the note names each layer by number and name, and says that a drag moves it and Alt + drag slides it. (WN1)
- [x] Drag a Line's end towards another Line's end: a dashed ring shows round the end it will weld to, before you let go. Hold Shift: the ring still shows. Let go: the ring goes, and the two ends are welded. Holding Alt when you let go does not stop the weld. (WR1)
- [x] Weld a Line across a Parabola's arm, then lower the Parabola's Steps or trim it (Shorten, Truncate) until that nail is gone: a note names the layer that lost its point and the layers it was welded to. Ctrl+Z brings the weld back. (WP1)
- [ ] Insert a Rectangle, untick Rect. and move a corner. The polygon keeps the rectangle's outline until that corner moves. Drag its centre: the midpoint follows. (R2)
- [ ] Insert two Parabolas, right-click to weld a Line end or a handle on nail 5 of a Parabola with Steps 20. Select the Parabola and set Steps to 10: the weld and what is welded to it move to the nearest nail (nail 3 of 10) and Nails shows the cross there. Steps back to 20: it returns to nail 5. Click that nail: no second point. Ctrl+Z undoes the Steps change. A weld at a crossing keeps its place when Steps changes. (W8)
- [ ] Tutorial 7, section 7.20 Practice: making welds: do its ten tasks in the app. Say which is unclear or does not behave as written. (T23)

## Changes to check: templates and frames

- [ ] Look at the templates you have saved yourself, the template lines (Show > Templates), and a weld sliding along a frame's side, and decide whether they do what you first asked.
- [ ] Save a two-Line figure with Figures Commands > Save as template... under a new name. In Utilities > Templates open it and choose Edit: it opens in Figures. Save a change: a new insert shows it, and one inserted before stays as it was. (TP10)
- [ ] In a new figure insert a frame from Template... and a Line. Weld one end to a side. Move the sealed frame and use Size. Unseal it, drag one corner, then change the frame's Steps: the Line's end stays at the same fraction of that side. (TP1, TP2, TP3)
- [ ] Insert a frame from Template... and a Line, and weld the Line's end to a side of the frame. Alt + drag that weld along the side: only the attached end slides. A second template cannot be welded to the first. (TP12)
- [ ] Insert a frame and a Line. Compare Show All with Show > Templates off and on, clicking Nails each time. Template lines show only when asked for and add no crosses. Show > Points shows the places you can weld to and does not change the image. (TP8)
- [ ] Weld a Line to two sides of a frame. Move the frame once: it moves once, and both ends follow. Move the Line: the unsealed frame follows, and no weld breaks. (TP2)

## Changes to check: containers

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
- [ ] Before approving the version, compare a design you have made with its Snagit PNG: the real nail places and margins at full size. (O6)

## Changes to check: files, logs and builds

- [x] Open a figure saved before this branch that has a Line and a Rectangle. Save a copy, reopen it and compare the ends, the corners and the nail image. The original file stays unchanged. (O11)
- [x] Read the tests for bad points, repeated ids, welds naming missing points, nested transforms and bad versions. Both the editor and the service refuse a bad save. Use throwaway files only. (O12)
- [x] Read the save-failure cases, in a throwaway library. A bad manifest or a failed replace keeps the original file. A failure in the notes after the file is written says the figure was saved. A change made while saving still shows as unsaved. (O13)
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
- [ ] Chords in Ellipse, part 2: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)
- [ ] Go through /docs and get rid of what is obsolete (old PDFs, superseded notes). Help > Build Documents is made from /docs, so it follows. (D1)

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
