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

## 8. Figures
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
- [ ] GS1 Gallery > Scripts > Curve Stitch > Alternating Shapes, and Alternating Shapes, each defined: each draws; its sliders change it
- [ ] GS2 Gallery > Scripts > Curve Stitch > Joined Parabolas with a band, and Joined Parabolas with a linked band: each draws; its sliders change it

## 10. Codespace (the iPad)

## 11. Tests to run on the PC (each should end in PASS, "0 failed" or "tests passed")
- [ ] T8 After an intended drawing change, the regression report shows approved, now, overlay, flicker and difference

## 12. Reading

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

## 15. Added 6 November: tutorials and the help PDF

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

## 19. Changed 2 December
- [ ] FG5a With layer 2 chosen, right-click layer 1's number: layer 1 is chosen and a menu opens beside it (Colour..., Keep this layer on top, Use layer as scaffold, Leave layer out of image, Break apart, Delete layer); Colour... opens the colour chooser; caption menu v > Layer... opens the same menu
- [ ] FG6 Figures Commands (top left): an Editing section with Hit radius and Weld snap radius only; type 150 and press Tab: a red line names it and the box goes back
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
