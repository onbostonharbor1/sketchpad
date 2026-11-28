# Things to check

Shown on Home > Checklist, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
"(auto: test:x)" means an automated test already checks it: check it by hand only if you want to see it yourself.
If something does not match, Add item saying what you saw, and tell me.
Revised 28 November 2026: every line checked against the app on claude/tier-a.

## 0. Setting up

## 1. Every tab still works

## 2. Home
- [x] HM6 The yellow alert bar appears only when there are unticked errors or a manifest check found problems; Dismiss hides it
- [x] T5b Checklist: Purge ticked asks first, then removes only the ticked lines; headings stay
- [x] T5c Open home/checklist.md in VS Code: plain "- [ ]" lines; an edit there shows after switching subtabs
- [ ] T5d Home > Checklist: each section's heading shows in bold above its items; tick the last item of a section and its heading goes (Show all brings it back) (auto: test:errors)
- [ ] T5e Home > Checklist: Add item puts the new line at the end, under the bold heading Added Items, even when sections come after it in the file (auto: test:errors)
- [ ] T5f Home > Checklist: Purge ticked asks "Delete the N ticked item(s)?"; there is space after "Show all (ticked too)", above the New item box and above the list
- [ ] T4 Home > Notes: your notes, formatted, under one button, Edit; Edit opens the help editor with them; type a line, Save, close the window (X): the line shows on the tab (auto: test:errors)
- [ ] T4a Home > Notes: switch to another subtab and back: the notes are still there; there is no Open in VS Code and no Reload button

## 3. Home > Help
- [x] H1 Help shows a contents tree on the left andas well as a page on the right (guide)
- [x] H2 Three groups with counts: Design, Reflections, Build Documents
- [x] H3 Design holds the Overview pages by subfolder (Design Notes, Subsystems, Tabs); open one: it shows on the right
- [x] H4 Build Documents lists the docs/ documents A to Z (27, including registryNames)
- [x] H5 Open TIERS under Build Documents: headings, tables and lists are formatted, not raw Markdown
- [x] H6 Open a specification PDF under Build Documents: the PDF shows in the page; Open the PDF on its own opens it in a browser tab
- [x] H7 New reflection: asks for a title, then opens the help editor on the new page
- [x] H8 Type in the editor and Save: the text is kept; close the overlay; the reflection is listed by its title under Reflections
- [x] H9 Choose a reflection and press Edit: the editor opens with its text; Save keeps the change
- [ ] H2a Home > Help now shows four groups: Design (42), Reflections, Build Documents (18) and Tutorials (22); documents are listed by their titles, not file names (TIERS is "What comes next in Sketchpad (Tier A)") (auto: test:errors)
- [ ] H10 Edit is open for a Design page and a Tutorial; Edit one, Save, close the window: the page shows your change
- [ ] H10a Choose a Build Documents page: Edit is greyed; rest the mouse on it: "Made from docs/NAME.md: edit that file in VS Code, then run npm run help:builddocs" (auto: test:errors)
- [ ] H10b Rest the mouse on a long title in the tree (the four "Checklist: what to check by hand on ..."): the full title appears (auto: test:errors)
- [ ] H10c Click the long-titled "What comes next in Sketchpad (Tier A)": the tree keeps its arrows and folder icons and does not shift sideways
- [ ] H11 New reflection... with the title of an existing one (About Reflections): "A reflection already uses the file About_Reflections.html. Choose another title."; nothing overwritten (auto: test:errors)
- [ ] H12 Add a word to any docs/*.md file in VS Code, save, run npm run help:builddocs in a terminal, click that document in Build Documents: your word shows
- [ ] H13 Build Documents > Registry names: the twelve curve and shape names; archimedeanSpiral, polygon and ellipse are marked Ambiguous, each with its reason

## 4. Errors
- [ ] T3 F12, Console, type setTimeout(() => { throw new Error("probe") }, 0) and Enter: a red bar "An error: Uncaught error: probe" with Tick, Tick all at the right, and "Written to the error log (Utilities > Show Logs)" (auto: test:errors)
- [ ] T3e Do the same again before ticking: the same line now ends "[2 times]"; it is written to the log once each time, not twice (auto: test:errors)
- [ ] T3a Press Tick: the red bar goes; utilities/logfiles/errors_<today>.txt has a line "Acknowledged: Uncaught error: probe" (auto: test:errors)
- [ ] T3b Make the error again and reload (F5): Home's yellow bar says "1 error is not yet ticked (Home > Errors; latest last):", the error with its time, and Dismiss (auto: test:errors)
- [ ] T3c Home > Errors: "1 open error, oldest first", the error with a checkbox; tick it: it goes (auto: test:errors)
- [ ] T3d Show all (ticked too): it is back, greyed and ticked; Purge ticked, OK: gone even with Show all; the log keeps every line plus "Purged: ..." (auto: test:errors)
- [ ] E2 Utilities > Tools > Stuff > Show Logs: the left column says "Error logs (newest first)" with dates; click today's: one line per error, each with its time (auto: test:errors)
- [ ] E4 A figure layer that fails: test:errors breaks one on purpose; the red bar names the figure and layer and the other layers still draw (too hard to cause by hand) (auto: test:errors)
- [ ] E5 Utilities > Tools > Registry > Validate Draw Registry: "26 objects, 1 with problems"; only linkedCircles has one ("draws outside drawLine: drawOneCircle"); parametrics says "drawing not checked here" (auto: test:errors)
- [ ] E6 Utilities > Tools > Registry > Check Figure Files: "Figure file check", one line per saved figure, OK or its problems, then "N figure file(s) in M categories" (auto: test:errors)

## 5. Lists from the folders (manifests are only notes now)
- [ ] L1 Patterns > Categories (11 frames), Gallery > Ideabook (9), Patterns (3), Scripts (14), Utilities > Tools (4), Lab (2): the categories and items you expect; nothing missing
- [ ] L1a Draw > Categories: 8 frames, including curves (9) and shapes (3); Chords in Ellipse, Circular Parabola and Parametrics have a ">" button (their saved settings), and no others
- [ ] L2 Home > Categories: frames Examine, favorite, fix, many, new, Queue, working, with the items you gave those statuses
- [ ] L3 In VS Code copy patterns/circles/armsInCircles.js to patterns/circles/test.js (no manifest edit); reload: Patterns > circles lists "test.js"
- [ ] L4 Delete test.js and reload: it is gone; the rest of circles is fine; no red bar
- [ ] L4a Copy a picture into gallery/Ideabook/ok (manifest untouched); reload: Gallery > Ideabook > ok lists it; delete it afterwards
- [ ] L5 Patterns: open a pattern, caption menu v > Edit Manifest: change its title, Save: the list shows the new title; set a status (Queue): Home > Categories shows it under Queue
- [ ] L6 Figures: make a figure, caption menu v > Save As... into a new category: Figures > Categories shows that category with the figure
- [ ] L7 Open a test item, caption menu v > Archive: it leaves its list; its file is in the archive folder
- [ ] L8 Home > Home Commands > Rebuild & Validate (also on Patterns Commands): a report appears under the button (auto: test:tabs)
- [ ] L9 Gallery > Ideabook > a category: Next and Prev step through the pictures in the list's order

## 6. Draw
- [ ] D1 Draw > Categories: open each of the 26 objects in turn: each draws; no red bar (auto: test:regression)
- [ ] D2 Drag a red handle: the drawing follows; click a handle and press the arrow keys: 1 pixel a press, 10 with Shift (auto: test:tabs)
- [ ] D3 Move a slider, pick a colour, change Stitch on a curve: the drawing changes at once
- [ ] D4 Caption menu v: Save as PNG (a file downloads), Save as Pattern (it runs in Patterns), Copy Object, Reset Parameters (sliders back to their defaults)
- [ ] D5 Caption menu v > Save as Secondary saves the current settings; the object then has a ">" button in its frame, which opens them
- [ ] T2 Draw > Cycloid > caption menu v > Step through the drawing: the left column, under Draw Commands, shows "Step through the drawing", |< < > >|, a slider, "Line N of N: (x, y) to (x, y), blue" and Done stepping (auto: test:tabs)
- [ ] T2a Press |<: one short line only, thick and red with a red dot at its start, "Line 1 of ..."; > adds the next; the slider grows and shrinks it; the readout matches the red line
- [ ] T2b While stepping, move Radius: the drawing changes size and stepping carries on
- [ ] T2c Done stepping: the whole drawing and the controls go; start again, click another tab and back: stepping has ended
- [ ] F9 Caption menu v > Sweep a setting...: a side panel "Sweep a setting"; choose Setting, From, To, Pictures, press Sweep: one picture per value; click one: the object takes that value and the slider follows (auto: test:tabs)
- [ ] T7 Sweep with a Second setting (Pictures 2): a grid, first setting across, second down, each picture labelled with both values; click one: both sliders take its values (auto: test:tabs)
- [ ] T7a Sweep: type 3, 5, 8 in the first "or list" box: exactly three pictures, for 3, 5 and 8

## 7. Curve library and shape palette
- [ ] P1 Draw > Categories: frame curves (Archimedean Spiral, Astroid, Cardioid, Epicycloid, Hypocycloid, Limacon, Lissajous, Rose, Superellipse) and frame shapes (Ellipse, Polygon, Rectangle)
- [ ] P2 Rose: controls Size, Points, Stitch, Skip, Factor, Petals (k), Color, Line wid.; Petals 5 gives five petals, 4 gives eight
- [ ] P3 Lissajous: a, b and Phase change the figure; a 3, b 2 is a pretzel
- [ ] P4 Epicycloid: Lobes 3 gives three bumps outward; more lobes, more bumps
- [ ] P5 Hypocycloid: Cusps 3 a curved triangle, 4 a four-pointed star, more a star with more points
- [ ] P6 Astroid (a four-pointed star) and Cardioid (a heart) draw; they have no setting of their own
- [ ] P7 Limacon: Loop 0.5 an oval, 1 a heart, 2 a loop inside a loop
- [ ] P8 Superellipse: Power 2 a circle, 4 a rounded square, 1 a diamond, 0.5 a star with curved sides
- [ ] P9 Archimedean Spiral: Turns changes the turns; the end is not joined back to the start
- [ ] P10 Rectangle and Ellipse: Height / width changes the shape; Polygon: Sides (3 to 24)
- [ ] P11 Any of them: drag the centre handle: the whole object moves
- [ ] P12 Drag the size handle (the one to the right): the object resizes and the Size slider follows
- [ ] P13 Move the Size slider: the size handle moves with it
- [ ] P14 Points from 3 to 400: a coarse outline to a smooth one
- [ ] P15 Stitch: Outline joins each point to the next; Chords (skip) to the point Skip further on; Times table (factor) point i to i x Factor (try negative and fractional); All pairs joins every pair
- [ ] P16 Odd settings draw something odd, not nothing, and no red bar: Rose Petals 0, Superellipse Power 0.2, Polygon with Points 3
- [ ] P17 Final mode shows only the points of a curve
- [ ] P18 Figures > Categories > Create Figure: caption buttons Line, Parabola, Rectangle, Polygon, Ellipse, a Curve... list (9 curves), a Template... list, and v (auto: test:tabs)
- [ ] P19 Press Rectangle, Polygon, Ellipse, then choose Rose in Curve...: four layers in the number strip, each drawn (auto: test:tabs)
- [ ] P20 Tick Points Mode (left column): click on one of the active curve's points: a disc appears; untick, drag the curve's centre or size handle: the disc moves with it
- [ ] P21 Put a disc on the rose and one on the polygon, weld them (right-click in Points Mode, or drop a handle on a handle): the weld mark (+) shows
- [ ] P22 With Points Mode ticked: Line, Parabola, Rectangle, Polygon, Ellipse and Curve... are greyed; Template... is not (auto: test:tabs)
- [ ] P23 Caption menu v > Print size... (8 inches), then Print template...: nails at the curve points on the sheets
- [ ] P24 Save As..., close the figure's subtab, open it again from Figures > Categories: the same curves with the same settings
- [ ] P25 Draw > Rose > caption menu v > Save as Pattern: the new pattern runs in Patterns
- [ ] P26 Read draw/curves.js, draw/ringObject.js and drawRegistry/rose.js: plain enough to follow? Note anything unclear (Add item)

## 8. Figures
- [ ] F1 Make a figure with two objects and a weld, Save As...; open the saved .json in VS Code: format 1, createdBy, units, scale, nail, and each layer has lid ("L1"...), objectVersion, role and includeInOutput; reopen it: everything as left
- [ ] F2 Draw > Cycloid: change Radius and Color; Figures: insert a Cycloid: it starts with the defaults, not your Draw values (auto: test:tabs)
- [ ] F4 Two crossing lines, tick Points Mode: black open diamonds at each line's middle; click one: a disc lands exactly there (auto: test:tabs)
- [ ] T11 Same figure: where the lines cross, a purple ring with a cross; click it: a disc lands exactly on the crossing; move a line: the disc stays on the crossing (auto: test:tabs)
- [ ] F4a Insert Parametrics, tick Points Mode: its lobe tips (and cusps on some settings) have diamonds
- [ ] T6 Figure with discs, caption menu v > Print size... (not set): it asks in inches; type 8: the menu item now shows the scale (auto: test:tabs)
- [ ] T6a Nail size... reads "(0.079, 0.187 apart, inches)" on a new figure: 2 mm nails, 3/16 inch clearance
- [ ] T6b Print units: inches (switch): Nail size... and Print size... now ask in millimetres; switch back
- [ ] T6c Save template as one SVG..., OK to colours: open the file in a browser: name and a line at the top, nails red, green, orange, blue, yellow in turn; again with Cancel: black nails
- [ ] T6d Print that SVG from the browser at Actual size (100%): the line at the top measures exactly 100 mm
- [ ] T6e Print template...: a new window; cover page with the 100 mm line, scale bar and nail sizes in mm and inches; a large figure spans several sheets with + marks in the overlap
- [ ] T6f Show nail spacing problems on a figure with close nails: red rings, and a message counting them; Print template... still works
- [ ] T6g Leave layer out of print on a layer: its number gets a dashed box; its discs are not printed
- [ ] F6 Template...: Rectangle, Circle, Ruler, Bounding box each add a grey guide with handles; the ruler shows its length beside its number (in inches once Print size is set); guides never print (auto: test:tabs)
- [ ] F6a Use layer as scaffold on an ordinary layer: its number goes italic; it shows with Show All but not in Final or the print
- [ ] F7 Insert Inverse Star, caption menu v > Break apart: it becomes Parabolas and the picture does not change (auto: test:tabs)
- [ ] F8 Draw > Parametrics: two red handles; the centre one moves the curve, the other resizes it; in Figures the centre handle moves the layer (auto: test:tabs)
- [ ] F10 Figures left column > Insert...: a side panel "Insert an object" with a picture of every object (26); rest the mouse on one: it shows large; click: it is inserted (auto: test:tabs)
- [ ] F11 Insert Pursuit (temp): one red centre handle to drag; no text box among its controls (the old point picker is gone) (auto: test:tabs)
- [ ] T12 Figure with three layers: click layer 1 in the number strip: drawn on top; click layer 2: layer 2 on top, layer 1 back under (auto: test:tabs)
- [ ] T12a Choose layer 1, caption menu v > Keep this layer on top, click layer 2: layer 2 on top while chosen, layer 1 above layer 3
- [ ] T12b Save As..., close, reopen: the kept order is saved; clicks alone did not change the file
- [ ] FG1 Drag a handle onto another layer's handle (within 10 px): it snaps and welds ("Welded." in the caption); moving one moves the other (auto: test:tabs)
- [ ] FG1a Drag a handle across another on the way somewhere else: no weld; a wrong weld is undone with a right-click in Points Mode (auto: test:tabs)
- [ ] FG1b Caption menu v > Weld snap radius (10 px)...: set 3; a drop 6 px away no longer welds; set it back to 10 (auto: test:tabs)
- [ ] FG1c Drop a Parabola's corner handle onto its own other corner handle: the corner is tied (auto: test:tabs)
- [ ] FG1d The weld mark on a handle reads as a + (larger than the handle's dot), not a white ring
- [ ] FG1e Move one welded member so the discs no longer meet: the weld mark turns red
- [ ] FG2 Caption menu v: Delete layer and Copy work on an unsaved figure; Archive and Reset are greyed until the figure has been saved, then work (auto: test:tabs)
- [ ] FG3 Drag a layer's centroid (the diamond): the layer moves; drag the bounding box's handle: it rotates; a right-press on the diamond does nothing (auto: test:tabs)
- [ ] FG4 Caption menu v > Hit radius (5 px)...: change it; clicks in Points Mode pick from that distance

## 9. Patterns, Gallery and Utilities
- [ ] F3 Patterns and Gallery: run many scripts, then Patterns > curve_stitch > curvedArcsInnerStar.js, Patterns > figures > Complicated Parabolas and Gallery > Scripts > Curve Stitch > Arcs and Inner: each draws; circled numbers start from 1 each time (auto: test:scripts)
- [ ] E7 Edit a pattern in VS Code and save twice; in Sketchpad open it, caption menu v > Script history...: both saves listed newest first; Run draws that version; Diff and against now show the changes; Run the file as it is now goes back (auto: test:history)
- [ ] I1 Gallery > Ideabook > pursuit: open a picture: Run script beside Prev and Next; press it: the hint draws with its sliders and the button reads Show image; Next goes back to pictures (auto: test:ideabook)
- [ ] I1a In 3D, scans, ideas or generative (no hint scripts) the Run script button is greyed
- [ ] I2 Spot-check a few hints in each Ideabook folder; the Notes item (caption menu v > Notes) shows what each guessed
- [ ] I3 Read gallery/Ideabook/scripts/ideabookRoutines.js: its header lists every routine; everything draws through drawLine
- [ ] I4 Read gallery/Ideabook/scripts/pursuitEngine.js: its header maps each Pursuit script to the setting that covers it
- [ ] G1 Category frames show pictures (Patterns, Gallery, Draw); Utilities > Tools > Thumbnails > Thumbnails on or off: untick, open a list: names instead of pictures; tick again (auto: test:tabs)
- [ ] G1a Utilities > Tools > Thumbnails > Thumbnail size: the slider "Picture size (pixels)" and the line "Pictures are drawn N by N pixels"; change it, open a list: pictures resize
- [ ] G1b Regenerate thumbnails, Thumbnail size and Thumbnails on or off each show their own instructions on the right, not "(Script executed — no HTML returned)"
- [ ] G1c Regenerate thumbnails, Which pictures: All, Regenerate, OK: "Making pictures: n of m" while it works, then "Made N pictures..." (auto: test:tabs)
- [ ] G2 Utilities > Tools > ManifestFiles > Check Missing Images: lists only the items that cannot have a picture
- [ ] G3 Pictures now show for Alternating Shapes, Joined Parabolas bands, the Combinations, voronoi and the animated scripts, and for names with & or , (such as Circular Parabola & Inner Star)
- [ ] F12 Skim docs/V2_LEGACY_SURVEY.md (what the scripts rely on) for anything you know is wrong
- [ ] GS1 Gallery > Scripts > Curve Stitch > Alternating Shapes, and Alternating Shapes, each defined: each draws; its sliders change it
- [ ] GS2 Gallery > Scripts > Curve Stitch > Joined Parabolas with a band, and Joined Parabolas with a linked band: each draws; its sliders change it

## 10. Codespace (the iPad)
- [ ] C1 On github.com: the repository, branch claude/tier-a, Code > Codespaces > Create codespace on claude/tier-a: it installs and starts by itself
- [ ] C1a Open port 5173 (Ports panel or the pop-up): Sketchpad opens (an address ending in -5173.app.github.dev)
- [ ] C1b In the Codespace: Draw works, and Figures > Save As... works (it needs the Node service)
- [ ] C1c In the Codespace: the lists are the same as on the PC, and Home > Help opens
- [ ] C1d Commit and push anything made in the Codespace; stop the Codespace when done (github.com/codespaces)
- [ ] C2 Back on the PC: Save a figure, Show Logs, Regenerate thumbnails for Draw: all work, with no "did not answer" while the Node service runs

## 11. Tests to run on the PC (each should end in PASS, "0 failed" or "tests passed")
- [ ] R1 npm run test:tabs (about 8 minutes)
- [ ] R2 npm run test:regression; if anything changed, open http://localhost:5173/tests/regression/report.html
- [ ] R3 npm run test:errors
- [ ] R4 npm run test:node (124 passed)
- [ ] R5 npm run test:history
- [ ] R6 npm run test:ideabook
- [ ] R7 npm run test:shapers (27 tests), npm run test:controls (6 tests), npm run test:intersections (11 tests)
- [ ] R7a npm run test:scripts and npm run test:combinable
- [ ] R8 npm run lint:globals: 0 errors (7 known warnings), npm run check:imports and npm run check:ids: 0 problems
- [ ] T8 After an intended drawing change, the regression report shows approved, now, overlay, flicker and difference
- [ ] F13 npm run test:regression draws every Draw object and script twice and compares with tests/regression/; if many differ only by pixels on Windows, run npm run test:regression -- accept once and commit tests/regression/

## 12. Reading
- [ ] O1 Help > Design > Tabs (Home, Draw, Figures) and Subsystems (The Manifest System, nodeLayer, Parameter Controls): the section "Changes, 3 to 5 November 2026" at the top of each
- [ ] O2 Help > Design > Subsystems: Lists from the folders, Errors and checklists, Stepping through a drawing, Shapers and connectors, Home Help, Running in a Codespace, Tests and checks, Curve library and shape palette
- [ ] O3 Help > Design > Subsystems: the newer pages Other Source Files — A Short Guide and The Node Service — What node/ Does
- [ ] T1 draw/shapers.js and draw/connectors.js: each function clear on its own
- [ ] T10 ui/controls/builders/conventions.js: controls by name alone and groups
- [ ] K1 Open draw/drawRegular.js, ui/setUI.js and ui/home/home.js: each function has a comment saying what it does
- [ ] K2 npm run dictionary; docs/FUNCTIONS.md lists every function A to Z (791, 1 without a comment)
- [ ] K3 Note any comment that is wrong or unclear (Add item), and I will fix it
- [ ] T9 docs/TIERS.md sections 5 to 8: what was built, what is deferred and why

## 13. Decisions still yours
- [ ] Q1 Undo, crash recovery and stepping in Figures are next, before the next tier: say go when ready
- [ ] Q2 The Ideabook routines and the old stitcher: move them onto shapers and connectors, or leave them?
- [ ] Q3 Core / keeper / test tags on Draw objects: want them or drop the idea?
- [ ] Q4 Templates beyond guide layers, draggable alignment marks, the simplified-curve overlay, the settings page: each needs your spec
- [ ] Q5 Merge claude/tier-a into claude1 when satisfied (tell me; I fast-forward)

## 14. Added 6 November: stepping in Figures, intersections, time limit
- [ ] N1 Figures: Create Figure, press Parabola, choose Rose in Curve..., caption menu v > Step through the drawing: in the left column |< < > >|, a slider, a checkbox Active layer only, and "Line N of N (layer 2): ..." (auto: test:tabs)
- [ ] N2 Press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [ ] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [ ] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
- [ ] N5 Draw > Parametrics: tick Show intersections: red dots where the curve crosses itself, in the same places as before (auto: test:intersections)
- [ ] N6 With Show intersections on, move the point and loop sliders to their highest: drawn within about a second; no freeze
- [ ] N7 Figures, two crossing lines or a rose over a polygon, Points Mode: purple rings with a cross at the crossings
- [ ] N8 npm run test:intersections: 11 tests passed, including "20,000 points: ... crossings in ... ms" (tens of ms)
- [ ] N9 Draw > Rose, Points 400, Stitch All pairs: a dense drawing well under 2 seconds; no red bar
- [ ] N10 Time limit: F12, Console, paste the line in the Checking guide (N10): within about 2 s "Drawing stopped: my endless test ran longer than 2 s ..."; the page still works (auto: test:errors)
- [ ] N11 Patterns and gallery scripts you know, including slow ones, run as before; none says "Drawing stopped"
- [ ] N12 Read Help > Design > Subsystems: Intersections: a fast, tunable search; The time limit on drawings; and the "In Figures" part of Stepping through a drawing

## 15. Added 6 November: tutorials and the help PDF
- [ ] U1 Home > Help: the fourth group Tutorials (22), in order from 01 The big picture to 22 Working practices
- [ ] U2 Open a tutorial: an introduction and a list of sections; each section has Read, What happens, Watch it and Try
- [ ] U3 Do one tutorial's Watch it and Try steps for real; note anything that does not match the code (Add item, with the section)
- [ ] U4 With sketchpad.bat running: npm run help:pdf -- C:\Users\barry\Desktop\Sketchpad-Help.pdf: "Wrote ..."; the PDF has a cover, a contents list with links, four parts and page numbers

## 16. Combinations (6 November)
- [ ] CB1 Gallery > Scripts > Combinations > Framed Alternating Shapes: the shapes inside a slant frame
- [ ] CB2 Its Controls for list: Shapes shows the shapes' sliders, Frame the frame's; a slider in each changes only its own part
- [ ] CB3 Drag a shapes handle in the combination; then open Curve Stitch > Alternating Shapes: it is unchanged
- [ ] CB4 Help > Design > Subsystems > Combinations reads clearly; gallery/Scripts/Combinations/combinable.md says 6 of 86 scripts can be combined (auto: test:combinable)

## 17. Start-up port check (16 November)
- [ ] SP1 Start Sketchpad with sketchpad.bat as usual: it opens and works
- [ ] SP2 With it running, double-click sketchpad.bat again: the second window says a port is in use (5173 and 5174) and stops; the first Sketchpad is unaffected
- [ ] SP3 With only the Node service left running (close the Vite window), run sketchpad.bat: the check names port 5174 and stops
- [ ] SP4 Close Sketchpad's windows the way you normally do, then start again: it starts; if it says a port is busy, find the stray node in Task Manager and note how you closed the window (Add item)

## 18. Changed 27 and 28 November
- [ ] Z1 Any script that writes its own text and returns nothing (Regenerate thumbnails, Thumbnail size, Thumbnails on or off) keeps that text; one that writes nothing still shows "(Script executed — no HTML returned)"
- [ ] Z2 Read Help > Design > Subsystems > Home Help and Help > Design > Tabs > Home Tab: they describe Notes in the help editor and Edit for Design and Tutorial pages

## Added Items
- [ ] Finish phase activities
- [ ] I set up a system whereby a parameter type is really a control; e.g.;
      declaring line width expands. In the old days, this would have been an CPP expansion
- [ ] In ellipse reshaping of points, must need to compact as a place so curve is smoother. Perhaps better if built into circular algorithm and controlled by a slider. Note this means points get nearer until center of circle than expand back.
- [ ] Develop joined shapes algorithms
- [ ] Go over frames around figures
- [ ] understand joined shapes algorithm
- [ ] Thoroughly go over startup
- [ ] Play with figure 83
- [ ] Striningify Parametrics
- [x] add item
