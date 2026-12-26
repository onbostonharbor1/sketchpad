# Build changes

What changed in each build. Each build has a header with its date, its branch and its build number. Numbering starts
at Build 1 with the 18 and 19 December work; the 13 December page and the 31 October batch record were removed.
Commit messages hold the full detail: the commit hashes are given where an item is one commit or a reverted one.

## 2026-12-25 · main · Build 594

- Markdown files are served as text/plain with ETag and Last-Modified (`vite.config.js`), so Firefox shows them and a Markdown viewer extension can format them; an unchanged file answers 304. Restart Vite to take effect.

## 2026-12-25 · main · Build 593

- Node: the `writePatternThumbnail` request is removed. (116)
- Show Script is gone from every tab; the caption menus have Open in VS Code (`ui/scriptView.js` removed). (117)
- Figures: closing a background tab no longer disables the active editor. (118)
- Figures: a closed tab's id is not used again in a session (`nextFigureTabId`). (119)
- Figures: two opens of one file at once make one editor; Save As refuses a name another editor has open. (120)
- Figures: one prepare step (`ui/figures/figurePrepare.js`) for everything inserted; a rejected insert leaves the figure, selection and undo as they were. (121)
- Figures: a template keeps its saved stacking order when inserted. (122)
- Figures: Archive closes the tab it started with, and only if the figure was not edited meanwhile. (123)
- Figures: leaving an edited container is one undo step in the parent and clears its redo; an unchanged visit leaves none. (124)
- Tests: the fuzz test logs the weld-indicator mismatch (`tests/figureFuzz.mjs`). (125)
- Tests: stage `build593` checks rectangle and circle nails against exact geometry, and the other items of this build. (126)
- Figures: the saved thumbnail draws the saved version, not the figure as it has become since. (127)
- Figures: Reset replaces the figure the way Open does, and a failed rebuild puts the old figure back. (128)
- Figures: the nail preview says Saved only after the PNG is encoded; a failed encoding shows a notice. (129)
- Figures: Break apart rewritten. Circular Parabola, Inverse Star and Regular Polygon all become wedge containers (`ui/figures/figureWedges.js`). A wedge only slides along its bisector (`ui/figures/figureSlide.js`, renamed from figureSpread.js; Spread is now Slide); no free move, turn or scale; no leaving the group. A welded line rides a wedge without changing angle or size. Circular Parabola (Multi) no longer breaks apart. `drawInverseStar` and `drawRegularPolygon` take a sector. (130)
- Help: the Commands panels keep Help, which now opens the browser tab; Home's panel has none. (131)
- Home: the Help subtab is gone; a Help key under the Commands button opens the browser tab. (132)
- Notes: Edit guards the removal of the old editor and reports a failure instead of throwing (the intermittent error was not reproduced). (133)
- Errors: the error bar has no Tick all button; errors are ticked one at a time. (134)
- Docs: Overview, Tutorials 7, 8, 11 and 14, USER_MANUAL, checklist and checking guide brought up to date.

## 2026-12-25 · main · Build 592

- Patterns: Create Thumbnail is gone from the menu (Edit Manifest and Archive stay). The Node request `writePatternThumbnail` is now unused and stays. (108)
- Draw: Save as PNG is gone (`drawExport` stays for Save as Pattern). (109)
- Draw: Show Script is replaced by Open in VS Code (the `openInEditor` request). Other tabs keep Show Script. (110)
- Draw: Undo and Redo are gone (`ui/draw/drawUndo.js` removed); a handle move, Reset and Animate still mark the subtab. Figures and Gallery undo are unchanged. (111)
- Category lists: the filter box and Recent are gone, with their storage, styles and the `#recent` element. (112)
- Scripts: every panel ends with a Reset made by the runner (`noteScriptDefaults`, `resetScriptToDefaults` in `ui/scriptUndo.js`); the five Curve Stitch scripts lose their own Reset. (113)
- Errors: the red error bar is the one place. Each error has a Tick checkbox; at start-up it also lists errors still open in the logs and the last manifest check's problems. The Home alert bar (`ui/homeAlert.js`), the Home Errors subtab (`ui/home/homeErrors.js`) and the Home bar setting are gone. (114)
- Help: Home > Help opens `help/browser.html` in a new browser tab (`ui/helpBrowser.js`): Tutorials, Design, Reflections, Build Documents and every `docs/*.md`. The in-app Help view (`ui/home/homeHelp.js`) is gone; `listHelpTopics` accepts "docs". (115)
- Notes page rewritten to the open items; `home/checklist.md` revised.
- Docs brought up to date for these changes: USER_MANUAL, CLAUDE.md, the Overview pages (Home, Draw, Patterns, keyboard and mouse, errors and checklists, Home Help, uiState, menus) and Tutorials 1, 5, 6, 8, 9, 11, 14, 17, 18, 19 and 20.

## 2026-12-25 · main · Build 591

- Figures: drag from the Line or Parabola button onto the figure to place it. An end point or middle (a Parabola's ends and corner) near one on another object snaps and is welded. A click still inserts. (107)
- The pencil key is gone. (107)

## 2026-12-25 · main · Build 590

- All archive folders purged (66 files). The Archive commands make the folder again when used. (106)

## 2026-12-25 · main · Build 589

- Draw: a second subtab, Experiment. Draw Commands has Add to Experiment / Remove from Experiment; an object there is left out of Figures' Insert. Cycloid moved to Experiment. (105)
- The Do not use in Figures tick box and the Use in figure button are gone. (105)
- Figures > Insert: an object with saved settings has a > beside its picture; picking a setting inserts a layer with a copy of it. The reading of saved settings moved to ui/secondaryObjects.js. (105)

## 2026-12-25 · main · Build 588

- docs/HOUSE_STYLE.md is now the one place for the coding rules: the design rules from CLAUDE.md and the code rules from DECISIONS.md are in it, with a new section on how data flows. CLAUDE.md and DECISIONS.md point to it. (100)
- New rules there: write a rule once; update it in the build that changes it; delete dead rules. Settled entries, a stale comment in ui/interactor.js and dead build notes were removed. (101)
- The open issues moved from DECISIONS.md to docs/OPEN_ISSUES.md (four are still open); they are added to the checklist whenever it is updated. (102)
- A failure that is a testing problem is fixed, without loosening the test. (103)

## 2026-12-25 · main · Build 587

- New template Radials (Template... > Artifacts): lines from a centre out to a circle or ellipse, with sliders for Lines (3 to 72), Points on each line, Size and Height / width. It moves by the centre handle and by Move X and Move Y. Like other templates it comes in sealed; click the sealed mark on its row for the shape sliders. (99)

## 2026-12-24 · main · Build 586

- manyRowsColumns.js (Joined Parabolas): Undo and Redo now bring your dragged points back after Rows or Parabolas/Row has been changed.

## 2026-12-24 · main · Build 585

- Help: Tutorial 25 "Shapers and connectors" (all of `draw/shapers.js` and `draw/connectors.js`, and how the ring objects use them) and Tutorial 26 "Parametrics" (the curve library, the ring objects, the Parametrics object, fitting, intersections, and what is designed but not built).
- Tutorial 24 and the two subsystem topics now say that `wavedRadial` and `shaken` are used by the Vary tab of the curve and shape objects; the other four new shapers are not yet called.
- `test:errors` expects 26 tutorials.

## 2026-12-24 · main · Build 584

- Figures: every saved figure is now in Catalog. Figures Commands has Remove from Categories (and Add to Categories to undo it); only figures in Categories can be inserted, and Catalog marks them "in Categories". The press takes effect at once, without a Save. (98)

## 2026-12-24 · main · Build 583

- Help on every control of the gallery scripts: hover a control's name. Settings shared by the density scripts and the ready-made controls carry their own. Written from the code, not checked one by one in the app. (97)

## 2026-12-24 · main · Build 582

- Gallery scripts no longer clear the canvas themselves: every redraw (controls, buttons, handle drags, Undo) goes through one function, ui/scriptRedraw.js, which wipes it first. Lissajous (Gallery) no longer piles each new drawing on the last. (96)
- manyRowsColumns.js (Joined Parabolas) rewritten with full comments, the unused drawing settings removed and clearer names; alternatingShapes.js and alternatingShapesDefined.js fully commented. The pictures are unchanged.

## 2026-12-24 · main · Build 581

- Home: a gallery script's ⋯ menu has Notes, and offers Help or Create Help as Gallery does. (95)

## 2026-12-24 · main · Build 580

- Control labels that wrapped now take one line: a checkbox row has a wider label column ("Show intersections"), and Lissajous's two settings read "Across (a)" and "Up (b)". (78)

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 579

- Deleted the Curve Stitch scripts joinedParabs.js and manyJoinedParabs.js; manyRowsColumns.js is the one kept.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 578

- A saved rectangle, as in a catalog template, comes into a figure where it was saved.
- Radiate keeps its moved handles when it is rebuilt, so Undo takes back one step at a time.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 577

- The chosen controls tab really is filled now: the button rule in css/keys.css had been overriding Build 566.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 576

- The change for worklist 74 is taken out again: no object was found whose Shape tab holds only Guides, and it had stopped the controls from drawing. The label column of the controls is wider still.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 575

- The Show tick box in the Figures caption is gone; the eye on the layer's row does it.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 574

- Figures Commands: the save and figure buttons first, Editing below them, Archive last.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 573

- Break apart's menu title says the original is deleted.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 572

- The Parabola button's title says how its corner is parted now.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 571

- Commands > Editing no longer speaks of a points-mode click.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 570

- Fit enlarges the drawing to the space, up to the zoom limit, instead of showing the whole canvas.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 569

- The control labels have a wider column, so fewer wrap.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 568

- The four marks on a layer's row are larger, and the off ones stronger.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 567

- A remembered Shape tab that holds only Guides, as on a Line, is passed over for Standard.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 566

- The chosen controls tab (Standard, Shape, Vary) is filled in the tab's colour.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 565

- Move X, Move Y and Scale work in Draw for objects that have no such setting of their own: they move the handles and size the object. Scale stays greyed on Pursuit (temp), whose Radius setting does nothing either.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 564

- The Commands panels are named as their button is: Draw Commands, Patterns Commands and so on, no longer "Maintenance".

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 563

- The left column can be widened by dragging the strip at its right edge; double-click puts it back. The width is kept in the browser.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 562

- Draw and Figures put their own keys and buttons in a declared region, #buttonExtras, emptied like the other regions; the tab-extra class is gone. The id check knows the tool-row builders.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 561

- Live Repeat (Figures, Vary tab): a stitch layer can be drawn again in rows, around a centre, or mirrored. One layer, one set of settings: editing it changes every copy, and the copies' nails go into the nail image. Handles, welds and green points are on the original only.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 560

- Gallery > Scripts > Curve Stitch > String Two Curves: two curves you drag into shape, strung nail to nail, with Shift and Reverse. The trial for stitching one layer to another.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 559

- Curves and shapes have Wave, Waves and Shake on the Vary tab: the points are pushed in and out in waves, or moved a random amount that is the same at every redraw. Stitches and nails follow.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 558

- The Nails preview rings nails closer than a nail at the chosen width and says how many. The size is Utilities > Settings > Print Image > Nail size (1/8 in).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 557

- Curves and shapes have a Growing chords stitch: Skip is the first reach and Grow how much longer each line reaches.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 556

- The Sweep panel (Draw and Figures) has a Random button: up to 24 pictures, each with random values for every ticked setting. Line width, Move and Scale start unticked.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 555

- A four-squares key in the Figures tool row sweeps a setting of the chosen layer. Each picture is the whole figure with welds followed; looking changes nothing; a click applies one value as one undo step. Not for a locked or sealed layer.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 554

- Draw has a Sweep button under Undo and Redo. It opens the same panel as Draw Commands > Sweep a setting.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 553

- A pencil key in the Figures tool row: press on the canvas and drag to draw a Line there. An end on a handle is welded to it. One Line per press of the key; Esc cancels; one Undo takes out the Line and its welds.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 552

Freeze review fixes in the geometry code.

- The crossing search stops at its maximum count and leaves out a segment too long to search.
- A stretch fitted to three or more points is judged by their spread: points on one line give none.
- No NaN from one step with a bend at the middle, a spacing bias of -0.25 or lower, a negative start or skip, or a fractional pairing offset.
- -0.001 and 0.001 count as the same point; point numbers follow the layer in Figures; parabola drawing no longer changes the list it is given.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 551

Freeze review fixes in Figures.

- A dropped handle welds to what the dashed ring shows; a handle lying on the target is no longer passed over, and the grid gives way only to targets that would weld.
- A point is never welded to itself (two arms sharing a nail).
- "Corner joined" by right-click has an undo step, as does a point made on a container's box.
- An arrow key or drag that is refused leaves no empty undo step.
- Undo clears a chosen set of layers and keeps the broken-weld record in step.
- A drag whose release was never seen ends at the next move; another mouse button's release does not end a drag.
- The solver is not asked to pull a point it does not have; an old file with no transform opens; a layer with no visible flag is shown.
- Nail ties go to the top layer; a line with no points gives no NaN; the box margin and stem keep their size on a resized layer.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 550

Freeze review fixes in the Node service.

- Making a category that already exists no longer empties its list.
- A saved setting cannot be named manifest; the list file cannot be deleted or archived; a list that cannot be read stops the save instead of being replaced.
- Archive takes single files only, never manifest.json, and keeps the entry of another file that shares the base name.
- Non-ASCII text in a large save is no longer damaged.
- Two pattern saves in one second get different names; a picture that is not base64 is refused; a name with no letter or digit is refused; con.v2 is refused like con.
- Open in editor quotes a file name with a space on Windows (not run: no Windows here).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 549

- Draw has a Use in figure button under Undo and Redo. It starts a new figure holding the object with its settings, colour included. An object marked Do not use in Figures gets a notice instead.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 548

- Draw has Undo and Redo keys under Draw Commands, the same keys Figures has. None on Categories.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 547

- Hover over a setting's name for what it does. Common settings carry one line with their macro (`ui/controls/builders/conventions.js`); a script or Draw object says its own in a `help` area beside `controls`, which wins. The 25 formula shapes have theirs; their header notes stay.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 546

- Sliders across Draw and the Gallery scripts are written as control macros with only what differs: Steps (now 3 to 400), Radius (10 to 400 by 5), Rotate (-180 to 180), Shorten (0 to 15), Nodes, Count, Width, Height, Line width, Color, Skip, Factor, Transparency, Outline, Show intersections. A range is wider only where an object needs it, so most sliders reach further than before.
- In 40 scripts a setting that was the only one of its kind has the standard name (`rotation`, `strokeColor`, `points` and so on), so it sits on the Standard tab. Polygon's Move X and Y are translateX and translateY.
- Utilities > Tools > Control Macro Defaults has seven more macros: Radius, Nodes, Count, Width, Height, Skip, Factor.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 545

- In Figures, Move X, Move Y and Scale work on any layer that is not locked (they were greyed for anything but a sealed template or wedge). Scale keeps the middle where it is, so Move X and Y show new numbers after it.
- Chords in Ellipse's "Nodes" and Cycloid's "Points" are now Steps, in the saved figures, templates, settings and pattern too. A file saved with the old name outside the repository opens with the default count.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 544

- After Break apart, moving, turning or sizing the Bisectors guide on its own takes its wedges with it (it had left them behind).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 543

- Settings titled by a single letter or code name have word titles with the letter in brackets, such as "Across waves (a)" (Lissajous, trochoids, superformula, Chladni, Fourier, pursuit and others; 30 files). Variable names are unchanged.
- The header comments of 25 formula shapes have a "What the settings do" section.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 542

- The Look settings (Quiet colours, Flat tabs) and `css/look.css` are removed: colours and tabs are as before Build 541.
- Category cards are as before Build 541: framed, coloured header, 50 pixel thumbnails.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 541

- Utilities > Settings has a Look group: Quiet colours and Flat tabs, both on. Unticking either gives back the earlier look (`css/look.css`, `ui/settings.js`).
- A slider is one line: label, track, value. The step keys and limits show when the pointer is on the row, and always on a touch screen.
- Buttons are flat. The caption's "v" is "⋯". The layer row marks are drawn pictures.
- Category cards have no frame, their names show without underscores, and thumbnails are 64 pixels (were 50).
- The area round the canvas is white, and −, +, Fit are faint until the pointer is on them.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 540

- Move X, Move Y, Scale and Rotate are control macros, like Steps, Color and Line width, so all of the Standard tab is; their range, step and default are in Utilities > Tools > Control Macro Defaults. The objects with a Rotate and the sealed-layer sliders use them; an object with its own range or label keeps it.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 539

- Controls in Draw, Figures and Gallery scripts are on three tabs, Standard, Shape and Vary. Standard holds Steps, Move X, Move Y, Scale, Rotate, Color and Line width in that order, greyed where there is no such setting; `tab:` in a control's definition forces it onto a tab (`ui/controls/builders/tabs.js`, `placeInTabs` in `renderer.js`). A panel with nothing on Standard opens on Shape. Utilities tools keep a plain list.
- Break apart of a Circular Parabola leaves the whole wedge family chosen.
- The bisector guide moves, turns and sizes with its wedge family when the whole family does (`guidesFollowing`, `figureWedges.js`). Guides made before this build do not follow.
- "Spread all" shows for one wedge as well as for the family, and is greyed for a wedge that has left its family; the spread rings follow the same rule.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 538

- Tests only: `test:tabs` compares break apart pictures with guides left out and in the saved drawing order, expects the breakup row to be chosen (Build 526), waits for an archived figure's tab to close, and the Build 522 stage uses its own copy of the `twoLines` template (`tests/stages/fixtures/`).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 537

- Tests brought up to date (tests only): `test:503` counts only wedge layers (the radial guide of Build 524 is not a wedge), chooses the group row before changing a wedge family (Builds 525 and 531), and `test:errors` expects 24 tutorials.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 536

- `draw/shapers.js` gains pure variation shapers: `wavedRadial`, `wavedAlong`, `smoothNoised` and `shaken` (all seeded, none called yet) and the nail-spacing pair `spacedAtLeast` and `closePairs`; 11 new tests in `npm run test:shapers`.
- The seeded random generator `makeRandom` now lives in `draw/shapers.js`; `draw/createNodes.js` imports it (same numbers, Jitter draws as before).
- Help: new subsystem topic "Variation filters, spacing and recipes", new Tutorial 24 "Variation and spacing", Tutorial 17 gains 17.9 on the three logs and which call to use, and the shapers topic and Tutorial 21 list the new functions and test count.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 535

- Help tutorials: a `code` name that is a function or file shows its place and comment in a popup on hover, focus or tap; each "Read" part folds behind a `?` button (`help/helpTips.js`, `help/tips.json` made by `node/makeHelpTips.mjs` inside `npm run help:builddocs`).
- Tutorial 5 rewritten in full: arming, the hooks and their order, one drag step by step, the three coordinate spaces, the Figures hand-over, and the surprises.
- Failures that only went to the console now reach the error bar: start-up steps, pattern thumbnails, Draw tab close, rebuild of the lists. Cache and tab-close chatter moved to the debug trace.
- The Node service prints a line in its own window when a request fails with a 5xx status.
- Start-up time is not logged under test automation; the debug trace records reset, archive, template insert and saved-figure insert in Figures.
- `npm run test:node` lists every request name again (`removeMissingManifestEntries` was missing).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 534

- Spread no longer snaps back after a Spread handle is dragged: the layer panel is rebuilt when the drag ends, so the slider starts from where the wedges are (`figurePointer.js`).
- A duplicated or ungrouped wedge now saves: `wedgeIsSound` treats the group as optional and no longer throws on a null end (`figureModel.js`).
- A request address such as `GET //` no longer crashes the Node service; it answers 400 (`node/sketchpadServer.mjs`; test `npm run test:service-bad-requests`).
- Jitter is seeded (`jitterSeed`, default 1), so a jittered figure draws the same every time (`draw/createNodes.js`, the three curve-stitch classes).
- `inverseTransform` returns the point unchanged when the transform cannot be reversed; `drawLinesAround` with a skip below 1 draws nothing instead of looping forever.
- Draw object folder names are checked as simple names (`node/drawRegistryPaths.mjs`); the empty catch in `secondaryRequests.mjs` reports its error; Tick in the error bar no longer splices a missing entry; three fire-and-forget calls now report failures (`main.js`, `home.js`, `draw.js`).
- Removed unused exports and code: `pointPickerDotId`, `removePointPickerDots`, `validateNumeric`, `getCurrentTabId`, `setCurrentTabId`, `resetFiguresState`, `setGalleryCache`, `loadCategory`, `runUtilityItem`, `utilityDivs`, `GalleryController`, `PatternsController`, `createParab`, `sidePieces`, `handleSpot`, `clearCanvasBackground`; `MANIFEST_FOLDERS_ALL` and `SOLVER_DEFAULTS` are no longer exported.
- Removed about 80 unused imports and variables; 14 loose `==` in `draw/` are now `===`; 18 files that used the global `uiState` now import it; the undeclared `gl` read in `draw/drawState.js` is gone.

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 533

- Tests only, no app code changed: `tests/solverFuzz.mjs` (5,000 random figures against the weld solver, `npm run test:solver-fuzz`) and `tests/figureFuzz.mjs` (random drags, weld drops, undo and redo in Figures, `npm run test:figure-fuzz`).
- Coverage: `npm run test:coverage` runs the suite with coverage recording and writes a list of the functions and files no test runs (`tests/coverageRun.mjs`, `tests/coverageReport.mjs`, `tests/coverage/playwrightCoverage.cjs`).
- The pre-freeze review, part 2, is the project doc `claude/code-review-2026-12-23-part2.md` (worklist item 55 continued).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 532

- Comments only, no code changed (checked by comparing the code of every changed file with the last commit, comments left out): `// end name` added to 106 functions that lacked it; a "name: description" comment written for 32 functions that had none; headers written for `classes/curveStitchClass.js`, `draw/drawEllipse.js`, `node/maintain_manifests.mjs` and `ui/overlay.js`; the export lists in the headers of 10 Figures files brought up to date (`figureLayers.js`, `figurePoints.js`, `figureModel.js`, `figureWeldMove.js`, `figureContainers.js`, `figuresNav.js` and others); stale comments corrected in `ui/resultsViewController.js` (the adapter contract), `ui/gallery/gallery.js`, `ui/help.js`, `ui/nodeLayer.js`, `ui/overlay.js`, `ui/utilities/utilitiesArtifacts.js` and `draw/drawUtilities.js` (worklist item 52).
- Docs and help brought up to date (item 53): USER_MANUAL (Edit on templates, Show Templates on open, Curve points and the pivot, the wedge group row and Spread, the To Do `?`, Flattened gone); FIGURE_SOLVER (rectangle side gone, where the solver is used); registryNames (`template*` names, `flatArtifact` gone); Tutorial 3, 5, 7, 14, 16, 19, 23 and the Overview pages for Figures, Utilities, uiState, curves and shapes, wedge controls and testing; drawRegistry paths now name the category folder.
- Code review before the freeze: findings are in the project doc `claude/code-review-2026-12-23.md`; nothing in the code was changed for it (item 55).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 531

- Figures: Show Templates is ticked when a figure opens (a new figure, a saved one, a copy); Show All stays unticked (`figuresNav.js`, `figuresSave.js`) (worklist item 46).
- Figures: a layer welded to a curve point (Show > Curve points) keeps the weld when it is dragged. Dragging one of its handles turns and stretches the whole layer about the curve point, so the handle lands at the mouse and the point stays on the layer; dragging the weld disc, or a handle that is on the point, turns the layer about the point to face the mouse (`figureCurvePivot.js`; `afterMove`, `figureLayers.js`; `dragGroup`, `figurePointer.js`) (item 48). Item 47 (the Line's end not at the point) was not reproduced: the weld brings the Line onto the point whenever its end or its body is within reach; the Line leaves the point only when it is dragged afterwards, which item 48 now handles.
- Home > To Do: the ? sits at the end of its line's text, on the same line (`addHelpMark`, `homeTickList.js`) (item 49).
- Figures: with a wedge family chosen by its group row, the group row is the chosen row and the wedges show as members of the set (`wedgeFamilyChosen`, `figureLayerPanel.js`) (item 50).
- Figures: Spread for a chosen wedge family. A Spread slider and a ring handle at each wedge's tip pull every wedge outward along its own direction by the same distance, and close again at zero; one undo step (`figureSpread.js`; `sealedControlsInfo`, `figureSealedControls.js`; `dragSpread`, `figurePointer.js`; `drawSpreadHandles`, `figureDraw.js`) (item 51).

## 2026-12-23 · chatgpt/sketchpad-improvements · Build 530

- Home > To Do: a line whose id has an entry in the Checking guide ends with a ? that opens the entry (Do, See, Code) under the line, and closes again. Open lines stay open for the session (`uiState.home.openChecks`). A line with no entry has no ? (`parseGuide`, `idsOfLine`, `homeChecklist.js`; `helpPanel`, `addHelpMark`, `homeTickList.js`).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 529

- Gallery: new script Generative > As Above, So Below (`gallery/Scripts/Generative/asAboveSoBelow.js`), converted from a p5.js sketch. Nodes drift in the upper half and are mirrored below a horizon, with a thread to each reflection and lines between nearby nodes; sliders for Nodes, Reach, Speed and Trail fade; Animate checkbox; a click on the canvas adds a node. It draws straight on the canvas, so it makes no nails.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 528

- Utilities: a template is edited in a subtab of Utilities, with the editing of a Figures tab (layer strip, tool row, Figures Commands, caption, canvas, mouse and keys). Utilities > Templates > Edit opens "T <name> ×" beside the other subtabs; the × closes it and returns to the template list. Figures does not list it, and has its own subtab back when you leave (`figureHost.js`; `editorTabs`, `switchUtilityTab`, `utilitiesNav.js`; `buildSubtabBar`, `resultsViewController.js`) (worklist item 43).
- Figures: an editor session says which tab shows it (`tabState.host`, "figures" or "utilities"). The seven checks of "is the Figures tab showing this figure" (mouse, centroid, notes, canvas view, comparison) ask `editorOnScreen` instead; the show and close events are heard in `figureHost.js`; `openSavedFigure` takes a host; `uiState.figures.subtabBeforeUtilities` is new.
- Figures: the kinds of artifact are in one table, `ARTIFACT_KINDS` (`figureHost.js`): library folder, label, tab mark and whether it opens in the editor. Only templates are in it; a new kind is one more entry, its catalog folder and its list card. The subtab mark and caption note read it (`kindOf`).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 527

- Figures: Alt + drag on a weld that holds a point of a frame's (container's) box slides the weld along the side it is on. The frame stays, the line's welded end follows and its other end stays, and the weld stops at the corner (`dragAlongBox`, `figurePointer.js`; `slideBoxPoint`, `figureWeldMove.js`) (worklist item 39).
- Figures: in a closed loop of welded lines a corner dragged alone moves alone, whatever order the welds were made in (`weldOnLoop`, `weldDragStep`, `figureWeldMove.js`) (item 40).
- Figures: a template just inserted shows a faint dashed box; a press on it chooses the template, and the diamond, box and handle then move and turn it. The box goes once an object in the template changes and returns with Undo (`markFreshTemplate`, `freshBoxes`, `figureCentroid.js`) (item 41).
- Figures: a family of wedges has a row of its own in the layer strip: arrow, count, name, eye and padlock for all of them. Choosing the row chooses every wedge; a wedge row chooses that wedge alone. A wedge dragged out of the group in the strip, or "Take out of group" in the layer menu, becomes a loose wedge; dropped on the group row it rejoins (`wedgeGroupRow`, `figureLayerPanel.js`; `chooseWedgeGroup`, `setWedgeGroup`, `figureLayers.js`) (item 42).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 526

- Figures: the pieces of any other break apart (Inverse Star, polygons) share a breakup number (`layer.breakup`). Closed in the strip, the breakup is one row with an arrow and chooses every piece; opened, each wedge (a group) is chosen alone. Steps, Color and Line width of the chosen set are shared (`renderLayerPanel`, `selectLayer`, `breakApartLayer`) (item 38).
- Figures: a wedge's three ends (centre and two rim ends) take welds. A right-click near an end makes a point of kind "end" (`addEndPoint`, `wedgeEndAt`, `figurePoints.js`; `makeBoxPointNear`, `figureWelds.js`); it acts like a container box point, so a line welded there carries the wedge. Wedges now have Edge welds = translate (`wedge.ends`, `makeWedges`).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 525

- Figures: the wedges of a Circular Parabola (or Multi) break apart form one group (`layer.group`), replacing the family number. Closed in the layer strip, the group row chooses every wedge and Color, Steps, Line width, Move, Scale and Rotate reach all of them, about the original centre; with the group open a wedge is chosen and changed alone. Delete layer on the group row deletes every wedge; on a lone wedge, that wedge (`wedgeSet`, `figureWedges.js`; `selectLayer`, `figureLayers.js`) (worklist item 38).
- Figures: removed `wedge.source`, `nextBreakup`, `siblings`, `resizeWedges`, `familySize`, `leaveFamily` and the layer menu's Leave family. Saved figures that hold wedges need `group` and `wedge.pivot`; no compatibility is kept.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 524

- Figures: an inserted figure (container) now has Edge welds set to Translate by default (`insertContainer`, `figureLayers.js`).
- Figures: with a line welded to a container's box, dragging the line's centre, a welded handle or the weld disc moves the box and the line together, and both welds stay met. A handle drag with two box welds translates the whole line (`placeHandle` in `figureLayers.js`, `boxWeldCount` in `figureWeldMove.js`) (worklist item 36).
- Figures: Break apart of a Circular Parabola adds the radial guide layer again (`addRadialGuide`, `figureBreakApart.js`) (item 37).
- Utilities > Commands: "Remove missing manifest entries" drops each manifest entry whose file is missing and runs the check again, so the Home notice clears (`removeMissingManifestEntries`, `node/maintain_manifests.mjs`) (item 34).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 523

- Figures: the command-bar caption names the figure the tab holds, not a container open inside it, when the tab is shown again (`figuresNav.js`).
- Figures: the Scale, Move X, Move Y and Rotate sliders of a sealed template or container show whole numbers; a control may set `roundShown: true` to show its value on one of its steps (`shownValue`, `ui/controls/shared/helpers.js`). The parameter itself is not rounded.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 522

- Gallery > Scripts > Generative > Strange Maps: choosing a map shows only the controls that map uses (a to d for Peter de Jong and Clifford, Step for Popcorn) and sets them to values that draw it well (`MAP_SETTINGS`). `belongsToGroup` in `ui/controls/builders/groupFilter.js` may now be a list of group names (worklist item 30).
- Figures Commands panel: "Copy Figure" reads "Duplicate Figure" (item 31).
- Figures, a template opened for editing (Utilities > Templates > Edit): its subtab carries a "T", the command bar shows "(template)" after its name with a tooltip that figures holding a copy are not changed, and Save and Save As read "Save template" and "Save template as". The figure's name is unchanged (item 32; `setCaptionBar` takes `titleNote` and `titleNoteTip`).
- Figures: a template group (several layers, for example twoLines) moves, scales and turns as one unit with its welds met when the Scale, Move X, Move Y and Rotate sliders are used; before, only its first layer changed and welds came apart (`figureSealedControls.js`, `moveGroup`). A sealed template (one layer or a group) and an inserted figure (container) now show the centroid diamond and box with a move (drag the diamond, arrow keys) and a turn (handle on the stem); no corner squares and no side squares, so no scaling (item 33; `figureCentroid.js`, `centreOfLayers`).
- Gallery > Scripts > Generative: the stale `voronoi.js` entry is taken out of `manifest.json`, so the manifest check on Home finds no problem (item 34).
- Figures: the subtab of a figure keeps the figure's own name (for example "Untitled 1") while a container is open inside it (`figureTabLabel` reads the root figure; item 35).
- New test stage `tests/stages/build522.mjs`.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 521

- Gallery > Scripts > Curves: nine density-plot scripts after Nicholson, "Curve Stitching Density Plots" (Bridges 2019), three each for Figures 6, 7 and 8: `densityHypocycloid`, `densityLemniscate`, `densityRose`; `densityCircleRadii`, `densityCircleCentres`, `densityCircleRadiiCentres` (Figure 7(a), the single circle, is the first with two equal radii); `densityRoseCircle`, `densitySquareLemniscate`, `densityHypocycloidCircle`. The paper gives no settings for Figures 6 and 8, so the starting values were chosen by eye; k = 17/13 is the paper's for Figure 7.
- New `draw/densityPlot.js`: the curves (circle, hypocycloid, lemniscate, rose, square), the sampling and counting, and the counts-to-colour step with five palettes. Samples come from a fixed low-discrepancy sequence, not random numbers as in the paper.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 520

- Figures: with a figure open, going to another tab and back and then to Categories showed "Loading categories..." for good (the guard added in Build 516 dropped the load and never asked again; `figuresDisplay.js` now sets `needsUpdate`).
- Figures: a layer that throws in its draw is again left out while the others draw; Build 519 had made every redraw ask every layer for its lines, outside the catch (`figurePoints.js`).
- Tests: threeWeld uses its own template (tests/stages/fixtures/) instead of templates/test/test20.json; TP3 expects a weld on a nail to follow Steps (W8) and a point between nails to stay; test:opening goes back to Figures after its last reload; test:workspace compares the To Do list with home/checklist.md; build519 covers the Categories case.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 519

- Figures: a saved figure opens with no " *" on its subtab (the first draw marked it before the saved copy was taken; `openSavedFigure` now updates the mark afterwards). (worklist 25, H19)
- Figures: going back to Categories empties the figure's controls from the left column, so Recent no longer shows beside them. (worklist 26, H20)
- Figures: a weld on a nail follows Steps to the nearest nail, whatever way the weld was made. The Build 516 version only moved points marked as made on a nail, so a weld made with the mouse and a right-click a little off the nail never moved; it is backed out (no `nail` field, no `drawnFraction`), and `refreshPoints` judges an anchored point on a change of the arm's Steps: on a nail of the old Steps (within 2 pixels) it goes to the nearest nail of the new Steps, kept from its first nail while the figure is open so dragging Steps does not walk it, and back at the old Steps it returns; any other place keeps its place. What is welded to it follows. (worklist 27, W8)
- Gallery > Scripts > Generative: Voronoi Stitch, a second Voronoi script (corner stitch, fan to centre, colour by cell or size, gap between cells). The cell code moved to `draw/voronoiCells.js`, and Generative Voronoi uses it (same picture, checked pixel for pixel). Generative Voronoi already shows in its frame and runs. (worklist 29, G7)
- docs/: Sketchpad-Then-and-Next, the three Sketchpad-V2 PDFs, Architecture-Rethink, Rethink-From-Scratch, TIERS.md and FIGURE_FORMAT_V1.md deleted, with their Build Documents pages and manifest entries; the places that named them changed (PHASES.md, figureModel.js and figureLayers.js comments, Tutorials 1, 7 and 22, USER_MANUAL.md, docs/old/README.md, tests/errorReport.mjs, which now uses registryNames.md as its sample build document). The figure file format is now described only in the header of `ui/figures/figureModel.js`. (worklist 28, D1, H21)
- docs/CHECKING_GUIDE.md rewritten to cover only the items on home/checklist.md, in its order, by id; `npm run check:guide` (node/checkGuide.mjs) compares the two. CLAUDE.md says so. (worklist 28)
- tests/stages/build519.mjs (new) and build516.mjs (weld expectation changed to match).

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 518

- Gallery > Scripts > Named parametric: four new Fourier scripts on selected parametric curves (Lissajous first; also Rose, Epicycloid, Hypocycloid, Limacon, Superellipse, Cardioid): Fourier Spectrum (the size of every harmonic as a bar, with Ripple and Noise), Fourier Filter (low-pass, high-pass and band-pass, with Skip chords), Fourier Epicycles (the circles that make the curve, and the chain at a Position) and Fourier Hybrid (the broad shape of one curve with the fine detail of another).
- draw/shapers.js: new `fourierFiltered(pts, from, to)`; `fourierTerms` takes a `from`; `fourierSmoothed` is `fourierFiltered` from 0.
- draw/fourierCurves.js (new): the curve choice and the ripple, centre and fit helpers the Fourier scripts share.
- Checklist lines G1 to G6 (Builds 517 and 518) were left out at Barry's request on 21 December and added on 22 December, with Build 519.

## 2026-12-22 · chatgpt/sketchpad-improvements · Build 517

- Gallery > Scripts > Generative: new script Strange Maps (Peter de Jong, Clifford, Popcorn, Gingerbread man; orbits, start spread, thinning to one point per square so the cloud can become a nail count; Points or Connected).
- Gallery > Scripts > Generative: new script Fourier Smooth (a star, a wobbly ring or a random polygon with only its lowest Harmonics kept).
- Gallery > Scripts > Generative: new scripts Epicycles (a closed curve from turning circles, with Skip for chords) and Superformula (with Skip).
- draw/shapers.js: new shapers `fourierTerms` and `fourierSmoothed` (the discrete Fourier transform of a closed loop of points; keeping the lowest harmonics rounds off the loop), for use on any array of points, Parametrics included (not yet wired into Parametrics).

## 2026-12-21 · chatgpt/sketchpad-improvements · Build 516

- Category filter boxes: the × that clears the text is visible and clickable whenever the box has text (css/categories.css).
- Draw: dragging a handle or nudging it with the arrow keys marks the tab label with " *", as sliders already did (ui/undo.js `book.changed`, ui/draw/drawUndo.js).
- Figures: a subtab label carries " *" while its figure has unsaved changes, the same test as the dot (figuresNav.js `figureTabLabel`, `updateFigureTabMark`).
- Figures: Recent is no longer left in the left column of an open figure after a tab round trip (figuresDisplay.js, figureLayerPanel.js).
- Help: the Worklist and Remaining Phases pages are deleted, with docs/WORKLIST.md, docs/Remaining-Phases.pdf and its generator; Help > Build Documents has 21 documents. The Checking guide is kept and gains a section for each build.
- Welds on a nail: changing a layer's Steps moves the weld (and what is welded to it) to the nail nearest its old relative place; its exact fraction is kept, so Steps back returns it (figurePoints.js `drawnFraction`, `isNailPoint`; anchored points carry `nail`). Crossing and frame-slide welds keep their place.
- Rectangle unticked becomes a Polygon with Regular unticked, so a corner drag moves one corner (figureLayers.js `convertRectangleToPolygon`).
- Tutorial 7: new section 7.20, a practice task on making welds.
- tests/stages/build516.mjs covers the Figures mark, Recent, the weld on Steps and Rectangle to Polygon.

## 2026-12-21 · chatgpt/sketchpad-improvements · Build 515

- Utilities > Settings: Inches to Pixels is inside the group now called Print Image (was "Nail image (Save image for Snagit)"), and every group is dressed as a category frame, still opening and closing.
- Category lists keep their filter text for the session (uiState.categoryFilters): Draw's box is as it was left on coming back from another tab, and each list has its own.
- Help > Overview > Tabs > Keyboard and mouse (new): every key and mouse gesture, by tab.
- Figures caption: the title, the Line and Parabola keys and the weld note sit in one row, with the buttons flush right.
- Taper smooth, Spacing and Closest at are deleted with all the code behind them (Chords in Ellipse, Ellipse and nine curves; shapers' spacingFractions and respaced; saved figures and templates lose the params; those objects' registry version is 2).
- Recent moved out of the category grid into the left column under Commands: the heading "Recent" and up to six pictures, no frame and no count. The filter no longer touches it. The card builder is shared by both places (buildCard, ui/categories.js).
- A greyed control greys its whole row: the label, the minimum, value and maximum, and the control (class ctrl-greyed).
- Control Macro Defaults rows are alphabetical.
- Figures Copy: the Copy key and the caption menu's Copy item are gone; Copy Figure is a button in the Figures Commands panel and opens an anonymous copy ("Untitled N", no category, unsaved).
- Duplicate layer acts on the Ctrl+click set (the label is "Duplicate layers" while one is chosen). Welds do not come with copies. Locked and hidden layers are not duplicated, and a note names them. Wedges of one family copied together share one new family. The copies become the chosen set; one undo step.
- Save as template and Create Category ask in the two-line Save As form (askSaveAs takes labels, a button word and a switch for New category...). The single prompts for a variation name and a reflection title stay.
- Right-click anywhere on a layer's row opens its layer menu (the eye and the padlock toggle nothing on a right-click).
- Add to Catalog is a button in the Figures Commands panel ("Remove from Catalog" while the figure is in it), greyed with the reason on hover; the tick box is gone.
- A figure in the Catalog shows a cat's face on its card, in place of the small diamond.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 514

- Help > Design > Subsystems > Welds (new): what a weld promises when either side moves, what it can hold, broken welds, what is refused, taking one apart.
- Tutorial 7 (Figures) brought up to date (welds never refused, the solver, Pin weld, the weld ring, Save As, the Nails preview) and six new sections: containers, wedges and families, magic and curve points, the weld solver and broken welds, the layer strip and menu, the view, Compare and Catalog.
- docs/PARAMETRICS.md (new): the parametrics discussion, with Barry's 20 December answers and the two places they differ from the proposals.
- docs/HOUSE_STYLE.md (new): how the code is written, with sources; docs/DECISIONS.md (new): Barry's design decisions by subject, dated, and a table of the places where written rules disagree.
- CLAUDE.md: points to those three docs; its stale lines on branches, refused moves, Ticks and Alt corrected.
- home/checklist.md edited for plain reading (every item and id kept; stale references to Panel, Pan, », Compact layers and the red bar brought up to date), with checks for Builds 511 to 513 (section 15) and an item to clear obsolete files out of docs/ (section 16).
- Build Documents and the help manifest regenerated.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 513

- House-style check (tests/houseStyle.mjs; npm run check:style, and run by lint:globals, so both must pass): no window.alert, style.display only in ui/visibility.js, no innerHTML built with values pasted in, no let at the top level of a module, every file starting with its header, createElement only in the files on its list. The 75 cases already in the code and the 60 files that make elements are in tests/houseStyleKnown.json; anything new fails.
- test:weld-moves has five more cases, each checking where every line ends up: two welds on one line, a chain of three, a closed cycle, a locked and a free layer sharing a weld, and undo after a move that spread.
- scriptRunner.js's header gives its order of steps as a rule.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 512

- Save As (and the first Save) asks in a dialog of its own (index.html #saveFigureDialog, figureSaveDialog.js) in place of two prompt boxes: the existing categories in a list, New category... to type one, and the name. An empty name or new category is not accepted. Save as template still uses the prompt boxes.
- A greyed control says why on hover: "Available when Regular is ticked.", "Once unticked, this cannot be ticked again.", and for a polygon's Regular, that a corner was dragged on its own.
- A selected weld's note names each layer by number and name, and says what a drag does: "Drag moves it; Alt + drag slides it along a line".
- While a handle is dragged, a dashed ring shows the handle it would weld to if released there (Shift drags too).
- A welded point that an edit removes (its arm or nail gone) says so: the layer that lost it, the layers it was welded to, and whether the weld is gone. Undo brings it back.
- Leave family (layer menu, a wedge only): the wedge gets a family number of its own, so it changes on its own. One undo step.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 511

- Alt held when a handle is released no longer stops it welding (Barry: "remove this capability"); the promise is gone from the comments too.
- Grabbing a weld disc takes a member on a layer that can move, so a weld shared with a locked layer can still be dragged.
- Delete on a pinned weld leaves no empty undo step.
- A weld that is refused (two wedges) says "Not welded" with the reason, after a handle drop and after a right-click on a crossing mark; no undo step is left for a refused crossing weld.
- A tab whose rebuild fails is rebuilt again on the next visit (setUI.js clears needsUpdate only afterwards).
- A pattern's error message is shown as text, not put into the page as HTML.
- The manifest timer is gone from the console.
- Ellipse defaults: each axis left out is filled on its own.
- The broken-weld note is news, without a Tick: "Moved. A weld could not be kept, so it is broken: an open padlock marks it." test:weld-moves expects that.
- solveNested moved to a new top-level folder, common/ (kept, tested, not used by the app); tests/containers.mjs, the function dictionary and lint:globals look there.
- Voronoi's picture approved as stable in the regression check.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 510

- test:tabs passes again (it crashed at Linked Circles since Build 503): the Linked Circles arrow is in the Recent frame too, so the first is used; layer rows are chosen by their number (a row also holds a name and four marks); the caption's Line and Parabola keys are found by id (pictures since Build 503); the layer menu lists Pin weld and the Duplicate, Rename and Lock items; the hover preview is waited for.
- Stages updated: dec19 reads the Insert ... and Template... keys' names; threeWeld presses the Line key; interaction finds a sealed template's ■ among its row's marks; containersEdit no longer declares one name twice.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 509

- Zoom keys zoom about the middle of the part of the canvas that can be seen, not the middle of the whole canvas area (which can run below the window). Space + drag notes the pointer over the canvas as it moves, not only as it enters.
- The broken-weld notice starts "Stopped:" again, so it keeps its Tick (test:weld-moves).
- Tests updated for Builds 507 and 508 and rewritten in house style (worklist item 18): test:recent, test:opening, test:503, test:workspace, test:view-weld, test:layers, and ChatGPT's parts of test:errors, test:figures-fast, test:welds, test:controls, test:ideabook, test:node and the containers stage. They now use the zoom keys and space + drag, the Names key, the nails preview, Show > Curve points, and messages on the page in place of pop-up boxes. test:view-weld checks both container weld targets on a corner drag: none (the container stays, the weld breaks, nothing refused) and translate (the container moves whole).

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 508

- House style through the code ChatGPT added or changed (worklist item 14): spaced, one statement to a line, names that say what a thing is, a "name: what it does" comment above each function, imports below each file's header. Behaviour unchanged except where noted below.
- Rewritten readably: figureCompare.js, figureWedges.js, the figure format check and nesting limit (figureModel.js), the crossing-mark and curve-point clicks (figureWelds.js), the frame followers and box follow (figureWeldMove.js), the wedge sliders (figureSealedControls.js), control macros (conventions.js, settings.js, Control Macro Defaults), the Template... pictures, slider typing and reset, duplicate layer, container double-click, the Vite build stamp.
- Hover preview of a picture: one fixed element in index.html (#thumbnailPreview), shown through visibility.js, its timer in uiState; no element made and left on the page.
- Compare Figures: its panel size in css/overlay.css, not set in code.
- Slider start values kept in uiState.controlStarts, not in a module variable.
- Guide kinds in draw/guideKinds.js (no imports), so the control builder and its Node test do not load the drawing code.
- The function dictionary reads "name(args): description" comments; ChatGPT's one-line comments that repeated an existing comment are gone, the rest are in the house form. 0 functions without a comment.
- The id check knows the Figures key builders (toolKey, showTickBox).
- index.html's page map lists noticeBar, canvasViewTools, nailPreviewDialog and thumbnailPreview.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 507

- Slider step keys: the raised-key style no longer pads them, so each arrow sits inside its small key. css/keys.css rewritten readably; !important kept only on the key's face.
- Background guides: a Guides row in the object's controls (a closed fold of tick boxes, ui/controls/widgets/guidesWidget.js), no longer over the sliders. Drawn through drawLine with drawState.guide set, so they give no bounds, nails, template lines or steps, and Final mode leaves them out.
- Crossing marks as before: a cross only where a right-click welds. Curve points show only with Show > Curve points ticked, as small hollow diamonds.
- Lock Weld is now Pin weld (weld.pinned). The broken-weld notice names the open padlock it draws, in place of a bar, and keeps its Tick.
- Containers: weld target none is the default again and is read as none (Barry, 17 December); the layer menu offers none, translate and full.
- Weld tolerance default back to 1 px.
- Catalogued figures are listed in Categories too, with a small diamond.
- Draw X / Draw Y lookup removed from the control builder (the labels already read Width and Height).
- Tutorials 7, 11 and 14 and the menuManager overview: Insert ... in place of Insert Object.
- Figures left side in two rows: picture keys (Insert ..., Template..., Save with a red dot when unsaved, Undo, Redo, Copy, Nails), then a Show box (All, Points, Templates, Curve points).
- Layer strip: names on unless the Names key at its top hides them; each row ends in four marks (shown, sealed, locked, in the nail image), each clickable. Lock, seal and output switches written once in figureLayers.js.
- Zoom: limited to between the fitted size and 4×; the mouse wheel zooms about the pointer; space + drag pans (the Pan button is gone); each figure, and each tab, keeps its own view in uiState.canvasView.
- No pop-up boxes: every alert is a message on the figure's notice line or in a new notice bar (ui/notice.js, #noticeBar). Trouble keeps a Tick; news goes at the next press.
- Voronoi (Gallery > Generative): works out its own cells, so it needs no internet; Sites and Seed act at once; Evenness and Show sites added; every line through drawLine.
- Nails preview: the nail image under a ruler in inches (24, longer when needed), its width typed or dragged; Save image for Snagit writes the picture at that width at 300 dots per inch and records 300 DPI in the file (ui/figures/figureNailPreview.js, #nailPreviewDialog).
- House style in the files these changes touched: canvasView.js, keys.css, drawGuides.js, the category filter and Recent, slider typing and reset, the layer menu's rename and lock, crossing pairs and curve points, the two-weld follow.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 506

- Rebuilt Ideabook 76, IMG_9402 and 318 from their individual reference pictures.
- Added slider double-click reset, layer names, duplication and locking. Added container double-click entry and a clickable path to parent figures.
- Edge welds can translate a container or, in Full mode, use two points for rotation and scale. Conflicts retain the movement and show broken welds.
- Checked Draw, containers, welded Lines and templates after zoom, pan and Fit. Verified Steps retention and saved envelope data. The visual comparison found no changes among 213 comparable drawings. Three unstable and two unapproved entries were excluded.
- Added test:view-weld, test:layers and a slider reset check. The new test:diagnostics command limits errorReport to diagnostics. The original broader command also checked Home content and the drawing timeout in a disposable copy. The full suite, layer and reset tests are pending.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 505

- Lighten raised buttons and show six recent references only in Figures Categories, Draw and Gallery Scripts.
- Use the shared forms overlay for comparison and a number field for slider entry.
- Restore the 0.5 px default weld tolerance, retain envelope anchors and allocate persistent breakup numbers.
- Normalise guide selections to arrays and declare the Figures module type for Node.
- Rework 199 Ideabook hint scripts using adjustable fan, petal, ring and pursuit constructions. Leave the source pictures untouched.
- Identify validation, editor, thumbnail, comparison and Ideabook failures in the error log. Skip simulated weld clicks in the trace.
- Retire the Maurer visual regression while keeping the Gallery drawing.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 504

- Keep the same editor state across repeated module loads. Report reconstruction failures separately after validation.
- Treat box midpoints and refreshed coordinates from the first redraw as part of the opened drawing.
- Restore the original tabs and subtabs. Increase raised command key colours to 25%, 40% on hover and 60% when pressed.
- Exercise existing saved drawings through Categories, Recent, Catalog and Home.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 503

- Use tinted raised buttons, always-visible controls and matching Insert ... and Template panels.
- Add Catalog membership, recent references, Figure comparison and a grouped Show toolbar.
- Add shared control defaults, optional background guides and 300 DPI conversion in Settings.
- Preserve curved wedges across every copy, scale about the original centre and limit nesting to eight.
- Retain envelope weld positions when Steps changes and show broken locks on incompatible moves.
- Settings reads this latest build heading at startup. Add a dated heading for each new build.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 27

- Fit the canvas and overlays together. Add zoom, pan, Fit and a collapsible controls panel.
- Filter category grids and preview an existing thumbnail with its name on hover. Save preview size separately.
- Edit numeric slider readouts directly. Share guide and rigid control conventions with explicit overrides.
- Add named layer rows, selection indicators and document actions alongside the compact strip.
- Preview the actual Snagit canvas. Compose optional grey template lines through nested transforms.
- Preserve the original Inverse Star drawing order through breakup. Include templates in the static build and omit logs.
- Exercise keyboard selection, settings, fit, pan, crossing points and nested Ctrl+S in test:workspace.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 26

- Refresh the enclosing boxes before saving a nested edit. Keep changes made during a save dirty.
- Distinguish a saved file with a metadata warning from a refused write. Check corrupt manifests before replacement.
- Keep frame followers on their transformed sides and avoid double movement of the driving frame.
- Anchor an unambiguous pair of arms at the precise marked intersection. Keep nearby nail snaps.
- Use the drawn arm lengths when breaking apart an Inverse Star. Cover output, geometry and service failures.

## 2026-12-20 · chatgpt/sketchpad-improvements · Build 25

- Collect nested stitch ends with composed transforms. Refuse incomplete Snagit output and clipped crosshairs.
- Check structural data in both save paths, check metadata before replacement and preserve originals on rename failure.
- Save and compare the root document inside containers. Create missing logs on first listing.
- Measure realised weld spread against the configured tolerance. Validate solver inputs and correct Line overload width.

## 2026-12-20 · claude/array-welds · Build 24

**Tests**
- tests/tabSwitch.mjs: Line stitches use the points array (points[0] and points[1] are the ends) in place of the old pt1 and pt2 parameters. Not run to completion: test:tabs still fails, and the run was stopped (worklist item "Run all tests" stays open).

## 2026-12-19 · claude/array-welds · Build 18

**Draw objects**
- Polygon: the Move X and Move Y sliders (formerly "Translate x" and "Translate y") are labelled "Move X" and "Move Y" (worklist item 1, Barry, 19 December).

**Figures**
- Sealed template operations: the Translate across (x) and Translate down (y) sliders are labelled "Move X" and "Move Y".

**Tests**
- polygonSliders: the title and comments use Move X and Move Y.

## 2026-12-19 · claude/array-welds · Build 19

**Logging (ui/debugLog.js)**
- Log points added where events happen (worklist item 2, Barry, 19 December). Each writes one line when Log is on: insert layer, insert container, select layer, delete point, delete active layer, layer visible, undo, redo, weld click, enter and leave container, tab change (setUI), press on the canvas, green point on a nail, save figure, and reported error.

**Tests**
- New stage logPoints: with logging on, the events write TRACE lines; with logging off, the same events write none.

## 2026-12-19 · claude/array-welds · Build 20

**Utilities > Tools > Stuff**
- New command "Debug log on or off" (utilities/Tools/Stuff/debugLogOnOff.js): the Log switch, moved out of the Figures command area (worklist item 3, Barry, 19 December). Off by default, session only.
- The Log checkbox and its wiring are removed from Figures (ui/figures/figures.js, figuresNav.js).

**Tests**
- debugLogBox rewritten for the Stuff command: listed under Stuff, off by default, no checkbox in Figures, lines only while ticked.

## 2026-12-19 · claude/array-welds · Build 21

**Tests**
- Reexamined the test set (worklist item 3 of the 1.0 run, Barry, 19 December). Found: appendTraceLog (the debug-log handler) was in the service but in no test; the test of the error report failed because the dev server held stale modules, not because of the code (CLAUDE.md now says to restart Vite before a run).
- nodeSmoke: appendTraceLog added to the request-name list, with a happy-path check and a refusal of an empty entries list.
- errorReport: reverted to the plain steps; passes on a fresh dev server.
- New testRegistry (npm run test:registry): every test file is run by an npm script, and every stage is in stageList.mjs.
- New labelWords (npm run test:labels): no "Translate x/y" labels in source or help; Move X and Move Y are in place.
- New npm script test:all: runs the whole suite in order.
- Trace log header now reads "from the debug log" (it still said "from the Log checkbox").

## 2026-12-19 · claude/array-welds · Build 22

**Help**
- Regenerated (worklist item 2 of the 1.0 run, Barry, 19 December): help/BuildDocs (npm run help:builddocs), help/manifest.json (node/generateHelpManifest.mjs), docs/FUNCTIONS.md and docs/FUNCTIONS_BY_FILE.md (npm run dictionary). The help PDF was made with npm run help:pdf (66 pages; not committed).
- Tutorial 8 (Scripts, Patterns, Gallery and Utilities) names the Stuff command Debug log on or off.

## 2026-12-19 · claude/array-welds · Build 23

**Drawing and tests**
- drawLine: default colour blue, set in the Line's params (Barry, 19 December). The approved copy for draw:drawLine is accepted with the Line's own default of 20 steps (StringThing's default); Barry said step and colour defaults wait for the version 1.1 macro controls.
- figures test: the Template select is replaced by pickTemplate (the Template panel); the Guides check reads the panel's Guides frame; the R2 check expects an unticked rectangle to become a polygon (b9e190d); the container checks use the Line's points parameter and read the line end in figure coordinates (the object point with the layer transform applied). All 16 pass.
- tabSwitch test: Insert Object is the Insert panel (insertLayer); the Template select is pickTemplate; the polygon centre is the mean of its corners; a stage that throws is recorded under its title and the run goes on; newFigure starts from the Figures tab and clears any open backdrop.
- Still failing in test:tabs (30 problems and three stages that throw): stale checks from the Line rework (pt1, pt2, point counts), and some checks that may be real (break-apart pictures, save and reopen format, the next-drop weld). Not finished.

## 2026-12-19 · claude/array-welds · Build 17

**Draw objects**
- Polygon: four sliders, Rotate (degrees), Scale, Translate x and Translate y (worklist item 1, Barry, 19 December). Rotate and Scale act about the centre of the corners; Translate moves every corner. The sliders change the polygon's corners (params), not the layer's transform. Each slider moves the corners by the change since its last value, so setting a slider again does not drift the shape. Regular stays ticked under them.

**Tests**
- New stage polygonSliders: Rotate 90 turns a corner a quarter turn about the centre, Scale 2 doubles each corner's distance from the centre, Translate x 40 moves the centre 40 across, and Regular stays ticked.

## 2026-12-19 · claude/array-welds · Build 16

**Draw objects**
- Polygon: a drag that moves two or more corners no longer frees a regular polygon. With Regular ticked, a magic-point drag translates the whole polygon and it stays regular (Barry, 19 December). Unticked, the side's corners move and extend the lines between the endpoints, as before. Build 14 freed a regular polygon when two corners moved, which distorted a pentagon with a line welded to two of its magic points.

**Tests**
- New stage polygonMagicLine: a regular pentagon with a line welded to two magic points; dragging the line keeps Regular ticked and moves every corner by one amount. Fails with the freeing rule back, passes without it.
- magicPoints: the side drag on a regular polygon now expects Regular to stay ticked.

## 2026-12-19 · claude/array-welds · Build 15

**Figures**
- A rectangular container's box has magic points (worklist item 1, part): one per box side at j/divisions along it, default 2 (midpoint). Box magic points are box points with magicDiv and magicJ, so they follow the box and a weld to them follows it too.
- The container's "Magic points" slider (1 to 5) appears in the layer panel when the container is the active layer.
- The box point kind is now accepted by the figure file check (it was missing from the list of point kinds).

**Tests**
- New stage containerMagic: a container has four midpoints by default, the midpoint is at the middle of the box side, divisions 3 gives eight, and the slider shows in the layer panel. Fails without the slider, passes with it.

## 2026-12-19 · claude/array-welds · Build 14

**Figures**
- Magic points on rectangles and polygons (worklist item 1, part): each side gets divisions-1 magic points, at fractions j/divisions along it. Default 2 (midpoints). A magic point is a new point kind, "magic", placed from the object's corners, so it follows the object (figurePoints.js: syncMagicPoints, magicSpot).
- A drag on a magic point translates its side: the side's two corners move by the drag and the other corners stay (magicTargets in figureWeldMove.js). A rectangle with Rectangular ticked moves the side only along its normal, so it keeps right angles.
- A side drag on a regular polygon frees it (Regular unticked, freed set), as an unticked corner drag does.

**Draw objects**
- rectangle and polygon: a "Magic points" slider (1 to 5; 1 is none) in their controls, default 2.

**Not built**
- The same slider for the rectangular container of an inserted figure, whose box sides carry the magic points.

**Tests**
- New stage magicPoints: midpoint count on a rectangle, divisions 3 gives 8 magic points, a polygon gets one per side, a line welded to a magic point moves its side with the other corners fixed, and a side drag frees a polygon. Fails without the move code, passes with it.

## 2026-12-19 · claude/array-welds · Build 13

**Figures**
- A container's size change (worklist item 1, the box weld): a line welded to the container's box now keeps its weld at the same relative place on the box, and the attached line is translated with it, not reshaped. The solver translates the line by the move of its welded point (`weldsBox` in `figureWeldMove.js`). Before, the line's end points were reshaped.
- Removed the handle-drag change from Builds 11 and 12 (`slideAlongBoxes`, then `keepOnBoxes`). It answered a question nobody asked.

**Tests**
- New stage boxResize: a container resized by its box corner's path (scale 1.5); the welded end must stay on the box, and the attached line must keep its points and have no scale. Fails before this build (the line's points were rewritten), passes after.
- The boxHold stage is removed with the handle-drag change.
- innerLineKept (Build 12, worklist item 1 part) still passes.
- Not checked: dragging the weld disc itself.

## 2026-12-19 · claude/array-welds · Build 12

**Figures**
- A line added inside a container is kept after Leave container (worklist item 1, checklist CN4). The container's cached draw instances are dropped when it is entered and left, so they are rebuilt from its current lines. Before, the line was missing from the drawing until the figure was reloaded.
- A line welded to a container's box goes back onto its box point when a handle is dragged (worklist item 2, replaces Build 11's sliding). The box point stays where it is; the line translates so the welded point keeps its relative position on the line. Dragging the weld disc itself is not yet checked.

**Tests**
- New stage innerLineKept: a line added inside a container, then Leave container; the container must draw every line. Fails before this build (1 of 2 lines), passes after.
- boxHold now also checks that the box point's place on the box does not change.

## 2026-12-19 · claude/array-welds · Build 11

**Figures**
- A line welded to a container's box holds when a handle of the line is dragged (worklist item 2). The box point slides to the step nearest the move along its side, and the line translates by the same amount, so its angle to the box does not change. Welds to the box stay allowed; a perpendicular pull brings the line back to the box. Dragging the weld disc itself is not yet checked.

**Tests**
- New stage boxHold: a line welded to a container's box, its handle dragged; the welded end must stay on the box point. Fails before this build (60 px off), passes after.
- dec13 and batchDec8 fail the same way with and without this build (inst.decompose and a missing point), so they are not caused by it.

## 2026-12-19 · claude/array-welds · Build 10

**Tests**
- containers, containersEdit and templatesTP gave drawLine an empty points array; each line now has its two endpoints (drawLine's init reads points[0] and points[1]). containers and containersEdit pass. (worklist item 2)
- templatesTP now runs past its setup and fails its own checks: TP2 (moving the frame, a corner drag, the Size slider and moving the Line should carry the Line and keep its welds met; the Line stays one unit apart), and TP3 (a rectangle should have four side sliders). These checks never ran before, because the empty array crashed the stage first. Not fixed here. The templates stage reports the same TP2 failures.

## 2026-12-19 · claude/array-welds · Build 9

**Figures: command panel**
- The Figures Commands panel has no Break apart button, and the separator beneath it is removed. The layer menu's Break apart is unchanged. (worklist item 6)

**Tests**
- New stage breakApartGone: fails with the change removed, passes with it.

## 2026-12-19 · claude/array-welds · Build 8

**Figures: debug logging**
- A Log checkbox in the Figures left command area, beside Show Templates. Figure tabs only. Off by default; lasts for the session only (uiState.debugLog). Ticked, weld solver steps, drags, propagation, seal and unseal, and weld removal are written to the console and to utilities/logfiles/trace_<date>.txt through the new appendTraceLog request. Unticked, each log call only checks a flag. The temporary weld trace from commit 76bb0c6 is replaced by this. (worklist item 2)
- New module ui/debugLog.js; new Node request appendTraceLog (node/logAndEditorRequests.mjs, registered in sketchpadService.mjs). Restart the Node service after pulling.

**Tests**
- New stage debugLogBox: off by default, shown on figure tabs, lines only while on. Passes.
- threeWeld, cn10Container, dec19, parabolaArms, containerTemplate, polygonRegular, parabolaCornerWeld pass.
- Note: stale Vite and Node processes gave false failures in these stages; restart both after switching branches or stashing.

## 2026-12-19 · claude/array-welds · Build 7

**Figures: containers**
- Leaving a container settles the welds on its box. The welded points on the container's box are snapshotted when the container is entered; leaving redraws the outer figure (which refreshes the box) and then settles those welds, so a line welded to the box follows the box when the container's contents change size. (worklist item 4)

**Tests**
- New stage cn10Container: fails with the change removed (the line is 35 px from the box point) and passes with it.
- containerTemplate, threeWeld, dec19, undo, interaction and parabolaCornerWeld pass.
- containersEdit fails before and after this build (its line has points: [] and drawLine's init throws), as containers does.

## 2026-12-19 · claude/array-welds · Build 6

**Figures: welds and templates**
- A weld of three objects moves together when one of its templates is unsealed. Before, the riding layer moved alone and the sealed template it was welded to stayed put, so the weld split on screen. The riding layer and every frame welded to it now move by the same amount (frameMates in figureWeldMove.js). (worklist item 1)

**Tests**
- New stage threeWeld (test20: one template unsealed, the line's midpoint dragged). It passes with the fix and fails without it.
- dec19 and scaffoldArtifacts now find template panel buttons by their mouseover name (aria-label), since the text is gone (Build 5).
- dec19, parabolaCornerWeld, parabolaArms, polygonRegular, containerTemplate, alignmentGridOne, undo, interaction and batchDec4 pass.
- scaffoldArtifacts' utilities artifacts check still fails as before (eight catalog items, six expected).
- The containers stage fails before and after this build: its line has points: [] and drawLine's init throws.

## 2026-12-19 · claude/array-welds · Build 5

**Figures: Insert Object and Template panels**
- The Insert Object panel shows no label beneath each picture; the object's name is its mouseover. The cell is shorter to match. (worklist item 5)
- The Template... panel's buttons show no text; each button's name is its mouseover. The frame headings (Guides, Artifacts, category) are unchanged. (worklist item 6)

**Tests**
- insertPanel, alignmentGridOne and containerTemplate pass.

## 2026-12-19 · claude/array-welds · Build 4

**Figures: welds and handles**
- A Parabola's two arms are joined only where a weld sits on their corner. A midpoint drag on an object-inserted parabola moves its own arm only; a command-bar parabola's welded corner still moves both arms together, and separates after Delete. The join rule is in writeTargets (figureWeldMove.js: weldSpotsOnLayer, handlesMovedWith). (worklist item 1)

**Figures: Insert Object and templates**
- The Insert Object panel has no large preview at its top. Its pictures are the size the Categories tab uses (uiState.thumbnails.size, read when the panel opens). (worklist item 2)
- One alignment grid per figure: the Template... panel already showed the one there; a saved template that holds a grid no longer adds a second. (worklist item 3)
- A saved template that holds a container inserts whole, through insertContainer, with its transform. Every layer is checked before any is inserted, so a template the figure cannot take is refused whole. (worklist item 4)

**Shapes: Polygon Regular**
- Polygon has a Regular box, ticked at first (an older save with none counts as ticked). Ticked: a corner drag moves the whole polygon, and Sides rebuilds the regular polygon about its centre. Unticked: a corner drag moves only that corner, and its two sides follow. The first unticked drag that moves a corner greys Regular, which cannot be ticked again. While Regular is unticked, Sides is greyed. (worklist item 5; version 4)
- Sliders accept disabledWhen, as ticks do. The greyed boxes refresh after each drag (ui/interactor.js). (worklist item 5)

**Tests**
- New stages: parabolaArms, insertPanel, alignmentGridOne, containerTemplate, polygonRegular (all listed in stageList.mjs). Passing with dec19, parabolaCornerWeld, batchDec4, undo, interaction and scaffoldArtifacts (ellipse rim slide).
- Not passing before or after this build, not caused by it: templates (a TypeError in insertLayer's drawLine init on the committed code), and scaffoldArtifacts' utilities artifacts check (eight catalog items, six expected).
- The full suite and test:regression have not been run.

## 2026-12-19 · claude/array-welds · Build 3

**Backed out from Build 2**
- Worklist item 5 (a line rides a template only when the template moved whole) is backed out: figureWeldMove.js, figureWelds.js, interactor.js and figureLayers.js are restored to their state before Build 2, and followOrStop and propagateAfterChange take their old arguments. The sealed controls keep item 1.
- Worklist item 6 (a corner dropped on its own partner does not weld) is backed out with the same files. Its stage checks are removed from tests/stages/dec19.mjs, and the checklist lines W19-5 and W19-6 are removed.
- The parabola joining is not fixed by these; see the open worklist item 1.

## 2026-12-19 · claude/array-welds · Build 2

**Figures: sealed templates, the insert buttons and templates**
- A sealed template's Rotate and Scale keep its centroid where it is: the layer turns and sizes about its centre, not the drawing origin. The translate sliders follow. (worklist item 1)
- The Insert Object menu is removed. The Insert... button is now Insert Object and opens the category frames panel. (worklist item 2)
- Template... is a button beneath Insert Object. It opens a panel of frames: Guides, Artifacts, then one frame per saved-template category. The caption select is removed. (worklist item 3)
- Show All, Final and Template lines no longer hide guides and templates; one Show Templates checkbox replaces them. Templates show while editing so they can be welded to; Show All, Final, printing and the Snagit image show them only when it is ticked. The alignment grid is never in the final drawing (proposed; Barry to decide). (worklist item 4)

**Welds**
- A layer rides a template only when that template moved as a whole. A weld slid along a rectangle, or a rectangle corner dragged, moves only the welded end of the line. (worklist item 5)
- A corner handle dropped back on its own coinciding partner (a parabola's corner) does not weld. The Parabola button still joins its corner. (worklist item 6)

**Tests**
- New stage: tests/stages/dec19.mjs (items 1 to 6). Stages templates, batchDec4 and scaffoldArtifacts now use the panels (tests/stages/figurePickers.mjs). The full run has not been done.

## 2026-12-18 to 2026-12-19 · claude/array-welds · Build 1

**Figures and Insert Figure**
- Insert Figure... is in the Commands panel, above Archive. It shows one card per category, drawn by the Categories tab's renderer. Saved figures are no longer in the Insert Object menu. (22c64cd, 1941a89, 60a3333)
- A saved figure with no picture gets one when it is opened. (a78b982)
- Ctrl+S saves the figure on screen, as the Save button does. (b33657a)
- A figure opened from Utilities (edit a template or built-in artifact) remembers its tab and returns there on close. (4bc44d4)

**Rectangle and Polygon**
- A rectangle stores its two opposite corners and its rotation; its decompose() is removed, and rectangleCornersFromPair moves to draw/drawUtilities.js. (d227300)
- Unticking Rect. turns a rectangle into a polygon with the same four corners. Its outline runs through all four corners, and the converted polygon draws. (b9e190d, 68a1a1e, 5fd5061)
- Polygon: StringThing carries its members (sides, outline, stitch, skip, factor, points) with defaults. (e6ffbc6)
- Polygon: made regular once; after that its corners belong to the object, and Sides adds or removes corners at the end. (f10b289)
- The Rectangular box is labelled Rect. (7916697). After a rectangle is made a polygon, its Rect. and Square boxes are greyed out and cannot be clicked. (73f57bc, cdc08c0, 0b30557) Shared control code changed for this: a checkbox may declare disabledWhen.

**Line**
- A Line is defined by its two ends only (points[0] and points[1]). init() computes the middle; colour, line width, steps and rotate come from the StringThing defaults. (115bc04, d497fad, dcce4dd and its reverts)

**Container**
- A container shows a dashed grey box round its contents, always, dimmed. It is not drawn in Final output. (2898e1d)
- A centroid-and-diamond change to containers was made and reverted (57f4924, reverted by fbbcfd5).

**Centre and break apart**
- Inverse Star and Regular Polygon: params.midpoint is the centre handle (points[0]) and is kept equal to it. center() is removed; draw/centre.js reads the centre. (5bf474a)
- Break apart rules are in draw/breakApart.js. decompose() is removed from Circular Parabola, Circular Parabola (Multi), Inverse Star, Regular Polygon and Regular Pursuit. (043ee7d)

**Tests and checklist**
- Test stage files brought up to the current code: scaffoldArtifacts, batchDec4, tabSwitch and stageList. (24bea99, 11dea55, 713e4dc, efcad7f, a0edce5, 2e12028). Not run.
- home/checklist.md rewritten and renumbered; the Checking guide's status note and section 21 added; section 16 added for the 18 December checks. (68af5b9, 204b9e4, 13fdced)
- CLAUDE.md: start-of-session rules, and the rule not to update home/checklist.md unless told to. (c7b4dff, 146efe6)

**Checked and not checked**
- Checked in the app by Claude: a rectangle made a polygon keeps its outline; break apart on Circular Parabola, Inverse Star and Regular Polygon; the centre handle moves midpoint.
- Not checked: the container box, the Line's Rotate, break apart on Regular Pursuit and Circular Parabola (Multi), and the saved tests.
