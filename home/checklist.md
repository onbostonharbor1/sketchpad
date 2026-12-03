# Things to check

Shown on Home > Checklist, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
"(auto: test:x)" means an automated test already checks it: check it by hand only if you want to see it yourself.
If something does not match, Add item saying what you saw, and tell me.
Revised 3 December 2026: open lines brought up to date with the changes of 2 December; lines an automated test already
checks are gathered in section 20 (spot-check only); section 19 is new.

## 0. Setting up

## 1. Every tab still works

## 2. Home

## 3. Home > Help

## 4. Errors

## 5. Lists from the folders (manifests are only notes now)

## 6. Draw

## 7. Curve library and shape palette
- [x] P25 Draw > Rose > caption menu v > Save as Pattern: the new pattern runs in Patterns
- [x] P26 Read draw/curves.js, draw/ringObject.js and drawRegistry/rose.js: plain enough to follow? Note anything unclear (Add item)

## 8. Figures
- [x] F1 Make a figure with two objects and a weld, Save As...; open the saved .json in VS Code: format 1, createdBy, units, scale, nail, and each layer has lid ("L1"...), objectVersion, role and includeInOutput; reopen it: everything as left
- [x] F2 Draw > Cycloid: change Radius and Color; Figures: insert a Cycloid: it starts with the defaults, not your Draw values (auto: test:tabs)
- [x] F4 Two crossing lines, tick Points Mode: black open diamonds at each line's middle; click one: a disc lands exactly there (auto: test:tabs)
- [x] T11 Same figure: where the lines cross, a purple ring with a cross; click it: a disc lands exactly on the crossing; move a line: the disc stays on the crossing (auto: test:tabs)
- [x] F4a Insert Parametrics, tick Points Mode: its lobe tips (and cusps on some settings) have diamonds
- [x] T6 Figure with discs, caption menu v > Print size... (not set): it asks in inches; type 8: the menu item now shows the scale (auto: test:tabs)
- [x] T6a Nail size... reads "(0.079, 0.187 apart, inches)" on a new figure: 2 mm nails, 3/16 inch clearance
- [x] T6b Print units: inches (switch): Nail size... and Print size... now ask in millimetres; switch back
- [x] T6c Save template as one SVG..., OK to colours: open the file in a browser: name and a line at the top, nails red, green, orange, blue, yellow in turn; again with Cancel: black nails
- [x] T6d Print that SVG from the browser at Actual size (100%): the line at the top measures exactly 100 mm
- [x] T6e Print template...: a new window; cover page with the 100 mm line, scale bar and nail sizes in mm and inches; a large figure spans several sheets with + marks in the overlap
- [x] T6f Show nail spacing problems on a figure with close nails: red rings, and a message counting them; Print template... still works
- [ ] T6g Right-click a layer's number > Leave layer out of image: its number gets a dashed box; its nails are left out of Save image for Snagit
- [ ] F6a Right-click an ordinary layer's number > Use layer as scaffold: its number goes italic; it shows with Show All but not in Final or the image
- [ ] T12a Right-click layer 1's number > Keep this layer on top, then click layer 2: layer 2 on top while chosen, layer 1 above layer 3
- [ ] T12b Save As..., close, reopen: the kept order is saved; clicks alone did not change the file
- [ ] FG1d The weld mark on a handle reads as a + (larger than the handle's dot), not a white ring
- [ ] FG1e Move one welded member so the discs no longer meet: the weld mark turns red
- [ ] FG4 Figures Commands (top left) > Hit radius: change it and press Tab; clicks in Points Mode pick from that distance

## 9. Patterns, Gallery and Utilities
- [ ] I1a In 3D, scans, ideas or generative (no hint scripts) the Run script button is greyed
- [ ] I2 Spot-check a few hints in each Ideabook folder; the Notes item (caption menu v > Notes) shows what each guessed
- [ ] I3 Read gallery/Ideabook/scripts/ideabookRoutines.js: its header lists every routine; everything draws through drawLine
- [ ] I4 Read gallery/Ideabook/scripts/pursuitEngine.js: its header maps each Pursuit script to the setting that covers it
- [ ] G1a Utilities > Tools > Thumbnails > Thumbnail size: the slider "Picture size (pixels)" and the line "Pictures are drawn N by N pixels"; change it, open a list: pictures resize
- [ ] G1b Regenerate thumbnails, Thumbnail size and Thumbnails on or off each show their own instructions on the right, not "(Script executed — no HTML returned)"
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
- [ ] R4 npm run test:node (138 passed)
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
- [ ] N2 Press |<: only line 1 of layer 1 (the parabola), red; "(layer 1)" in the readout; the slider fills in the parabola, then the rose
- [ ] N3 Tick Active layer only: the parabola is drawn in full; only the rose is stepped; the count drops to the rose's lines
- [ ] N4 Done stepping draws everything and the controls go; a tab switch ends stepping
- [ ] N6 With Show intersections on, move the point and loop sliders to their highest: drawn within about a second; no freeze
- [ ] N7 Figures, two crossing lines or a rose over a polygon, Points Mode: purple rings with a cross at the crossings
- [ ] N8 npm run test:intersections: 11 tests passed, including "20,000 points: ... crossings in ... ms" (tens of ms)
- [ ] N9 Draw > Rose, Points 400, Stitch All pairs: a dense drawing well under 2 seconds; no red bar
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

## 17. Start-up port check (16 November)
- [ ] SP2 With it running, double-click sketchpad.bat again: the second window says a port is in use (5173 and 5174) and stops; the first Sketchpad is unaffected
- [ ] SP3 With only the Node service left running (close the Vite window), run sketchpad.bat: the check names port 5174 and stops
- [ ] SP4 Close Sketchpad's windows the way you normally do, then start again: it starts; if it says a port is busy, find the stray node in Task Manager and note how you closed the window (Add item)

## 18. Changed 27 and 28 November
- [ ] Z1 Any script that writes its own text and returns nothing (Regenerate thumbnails, Thumbnail size, Thumbnails on or off) keeps that text; one that writes nothing still shows "(Script executed — no HTML returned)"
- [ ] Z2 Read Help > Design > Subsystems > Home Help and Help > Design > Tabs > Home Tab: they describe Notes in the help editor and Edit for Design and Tutorial pages

## 19. Changed 2 December
- [ ] P15 Draw > Rose: Stitch offers None, Chords, Times table, All pairs; Skip shows only for Chords, Factor only for Times table; set Skip 7, switch to Times table and back: still 7
- [ ] P15a Outline is its own tick box: on with each stitch, the shape shows under the stitch lines; Outline with None is the plain shape; Sweep a setting with Stitch None offers no Skip or Factor
- [ ] P15b The same on a curve or shape inserted in Figures (its controls in the left column)
- [ ] FG5 Figures caption menu v: grey headings Figure, Layer, View, Image; no Hit radius, Print size, Print template, SVG, nail spacing, Break apart or Delete layer
- [ ] FG5a With layer 2 chosen, right-click layer 1's number: layer 1 is chosen and a menu opens beside it (Colour..., Keep this layer on top, Use layer as scaffold, Leave layer out of image, Break apart, Delete layer); Colour... opens the colour chooser; caption menu v > Layer... opens the same menu
- [ ] FG6 Figures Commands (top left): an Editing section with Hit radius and Weld snap radius only; type 150 and press Tab: a red line names it and the box goes back
- [ ] P18 Figures caption: only Line, Parabola and Template... beside the title (Rectangle, Polygon, Ellipse and Curve... moved to the top of Insert...)
- [ ] P25a Patterns > Categories: one category for each Draw category, same names: curves, shapes, unicorns, parametrics; no unicorn, parametric or Parametrics
- [ ] T6h Caption menu v > Save image for Snagit...: no question; a PNG named after the figure in Downloads; white, about 4000 pixels across, a thin coloured crosshair per nail (red, green, orange, blue, yellow in turn)
- [ ] T6i Open that PNG in Snagit, resize and tile it as you normally do: the crosshair centres stay sharp
- [ ] W1 Known bug, not fixed yet: tie a Parabola's corner (wiggle its corner handle 2 px), then drag the corner: it splits again (Welding walk-through, Walk-through 3)

## 20. Covered by automated tests (spot-check only)
- [ ] E4 A figure layer that fails: test:errors breaks one on purpose; the red bar names the figure and layer and the other layers still draw (too hard to cause by hand) (auto: test:errors)
- [ ] E6 Utilities > Tools > Registry > Check Figure Files: "Figure file check", one line per saved figure, OK or its problems, then "N figure file(s) in M categories" (auto: test:errors)
- [ ] F6 Caption Template...: Rectangle, Circle, Ruler, Bounding box each add a grey guide with handles; the ruler shows its length in pixels beside its number; guides are never in the image (auto: test:tabs)
- [ ] F7 Insert Inverse Star, right-click its layer number > Break apart: it becomes Parabolas and the picture does not change (auto: test:tabs)
- [ ] F8 Draw > Parametrics: two red handles; the centre one moves the curve, the other resizes it; in Figures the centre handle moves the layer (auto: test:tabs)
- [ ] F10 Figures left column > Insert...: side panel "Insert an object", pictures in three groups: Shapes, Curves, Other objects; rest the mouse on one: it shows large; click: it is inserted (auto: test:tabs)
- [ ] F11 Insert Pursuit (temp): one red centre handle to drag; no text box among its controls (the old point picker is gone) (auto: test:tabs)
- [ ] T12 Figure with three layers: click layer 1 in the number strip: drawn on top; click layer 2: layer 2 on top, layer 1 back under (auto: test:tabs)
- [ ] FG1 Drag a handle onto another layer's handle (within 10 px): it snaps and welds ("Welded." in the caption); moving one moves the other (auto: test:tabs)
- [ ] FG1a Drag a handle across another on the way somewhere else: no weld; a wrong weld is undone with a right-click in Points Mode (auto: test:tabs)
- [ ] FG1b Figures Commands > Weld snap radius: set 3 (Tab); a drop 6 px away no longer welds; set it back to 10 (auto: test:tabs)
- [ ] FG1c Drop a Parabola's corner handle onto its own other corner handle: the corner is tied (auto: test:tabs)
- [ ] FG2 Layer menu (right-click a number) > Delete layer, and caption menu v > Copy, work on an unsaved figure; Archive and Reset are greyed until the figure has been saved, then work (auto: test:tabs)
- [ ] FG3 Drag a layer's centroid (the diamond): the layer moves; drag the bounding box's handle: it rotates; a right-press on the diamond does nothing (auto: test:tabs)
- [ ] F3 Patterns and Gallery: run many scripts, then Patterns > curve_stitch > curvedArcsInnerStar.js, Patterns > figures > Complicated Parabolas and Gallery > Scripts > Curve Stitch > Arcs and Inner: each draws; circled numbers start from 1 each time (auto: test:scripts)
- [ ] E7 Edit a pattern in VS Code and save twice; in Sketchpad open it, caption menu v > Script history...: both saves listed newest first; Run draws that version; Diff and against now show the changes; Run the file as it is now goes back (auto: test:history)
- [ ] I1 Gallery > Ideabook > pursuit: open a picture: Run script beside Prev and Next; press it: the hint draws with its sliders and the button reads Show image; Next goes back to pictures (auto: test:ideabook)
- [ ] G1 Category frames show pictures (Patterns, Gallery, Draw); Utilities > Tools > Thumbnails > Thumbnails on or off: untick, open a list: names instead of pictures; tick again (auto: test:tabs)
- [ ] G1c Regenerate thumbnails, Which pictures: All, Regenerate, OK: "Making pictures: n of m" while it works, then "Made N pictures..." (auto: test:tabs)
- [ ] N1 Figures: Create Figure, press Parabola, insert Rose from Insert... (Curves), caption menu v > Step through the drawing: in the left column |< < > >|, a slider, a checkbox Active layer only, and "Line N of N (layer 2): ..." (auto: test:tabs)
- [ ] N5 Draw > Parametrics: tick Show intersections: red dots where the curve crosses itself, in the same places as before (auto: test:intersections)
- [ ] N10 Time limit: F12, Console, paste the line in the Checking guide (N10): within about 2 s "Drawing stopped: my endless test ran longer than 2 s ..."; the page still works (auto: test:errors)
- [ ] CB4 Help > Design > Subsystems > Combinations reads clearly; gallery/Scripts/Combinations/combinable.md says 6 of 86 scripts can be combined (auto: test:combinable)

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
- [ ] Add animation similar to sweep
