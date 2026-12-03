# Things to check

Shown on Home > Checklist, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home > Help > Build Documents > Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 3 December 2026: open lines brought up to date with the changes of 2 December; lines an automated test already
checks were removed (the test suite covers them); section 19 is new.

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
- [ ] Q1 Undo / redo is next after these (and the W1 corner bug): say go when ready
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

## 20. Changed 3 December

- [ ] D1 Figures: Insert Pursuit (temp), right-click its layer number > Break apart: the picture stays the same, and each corner is now a Parabola layer you can move alone
- [ ] D2 Draw > Linked Circles > v > Step through the drawing, press |<: only the first circle shows, in red, and the words say "circle at ..., radius 100"
- [ ] D3 On each tab, Commands (top left): Rebuild & Validate shows its report, Help closes the panel and opens help. Figures still has its two radius boxes, Utilities its timings
- [ ] D4 Open the "v" menu on a Draw object, a pattern, a gallery script, a Home item and a utility: each has the items it had before, and Edit Manifest still works
- [ ] D5 Pursuit (temp) in Draw: move the Radius slider and see that nothing happens (old fault, found 3 December): say whether to fix it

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
- [ ] Study parametric behavior
- [ ] Parametric design: who owns a shared point, do sliders carry welds, what happens when a loop disappears
