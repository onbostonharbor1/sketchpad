# Sketchpad: notes for Claude

Barry's hand-rolled JavaScript canvas app for parametric curve-stitch geometry. The end goal is a printable
point template for pounding nails into wood. Barry is a retired technical writer and an old-time maintenance
programmer. He wants to understand every line, so favor plain, readable code over clever code.
Phase order and status are in PHASES.md. Read it before starting work.

## Start of each session

- Read this file, PHASES.md and the latest home/checklist.md (`git fetch`, then pull) before doing anything else.
- Before writing code, read docs/HOUSE_STYLE.html (how the code is written) and docs/DECISIONS.html (Barry's design
  decisions, dated; open disagreements are in docs/OPEN_ISSUES.html). How a weld behaves is in
  help/Overview/Subsystems/welds.html; parametrics so far in docs/PARAMETRICS.html.
- Begin the first reply by listing the working rules from this file that apply to the task. If the list is vague or wrong, read the file again before continuing.
- If Barry gives a worklist, print it first, numbered, with every item's status. Build the items in order. When all are built, print the worklist again, with each item's status (built, not built, or stopped, with the reason).
- The worklist is in the claude.ai Project (claude/worklist-...md). When an item is built, remove it from there. Only open items stay on the list.

## What Sketchpad is for (two purposes, Barry 2026-10-27)

1. A printable point template for pounding nails into wood (the end goal above).
2. A place to sketch: to explore designs easily by working with how objects are represented and how they relate
   to each other. He could not do this in the original StringThing, and it is why the app is called Sketchpad.
   Circular Parabola (Multi), whose second handle separates and joins four copies, and Linked Circles, whose link
   styles (pairwise, ring, all-to-all) make tubes and rings from a few circles, are examples he keeps around
   because they are interesting to play with, not because a template needs them.
   Making exploration cheap is a major function, not a side effect (Barry 2026-11-01). Best example:
   `gallery/Scripts/Curve Stitch/manyRowsColumns.js`, where copies are added with a slider and shared points are
   dragged, so one drag reshapes its neighbours. It led him to designs he would not have thought of. His aim is
   original work rather than formulaic craft, and Sketchpad is his assistant for that.

Do not treat the second purpose as clutter or as a means to the first. When a decision trades one against the other
(trimming a control range, dropping an object that nails cannot use, forcing every object through one drawing
path), say so and let him decide.


## How to work with Barry

- Talk like a trusted friend: direct, no preamble, no praise, no sycophancy. Push back when he is wrong.
- Design discussion first, then build. Answer-seeking questions get answers; "thoughts" means discuss, do not build.
  Do not start anything until he says go.
- Once the objective is clear, hand over a whole unit of work, not sentence-level back and forth.
- When working through a script with him (gallery scripts), show the code in a text block for him to paste, often only
  a couple of functions, instead of editing and pushing the file (Barry, 24 December).
- Phases come from his numbered list in PHASES.md. Do one phase at a time and stop at the hold he sets.
- The working branch is `v1.1` (since 26 December, Barry); do not ask which. Commit and push there. `main` is kept the same
  as `v1.1`: after each push, fast-forward it (`git push origin v1.1:main`) and check both point at one commit (Barry, 26 December).
  Version 1.1's freeze commit is 34e541c1. Merge other branches only when asked
  (fast-forward). `git fetch` before pushing: another session's branches were once missed and the work forked.
- He may collect items on the To Do list first ("we are just collecting items"); build them only when he says go.
- Docs and help wait for his explicit word, then are done together.
- Do not update `home/checklist.md` unless told to do so. Before updating it, make sure you have the latest version (`git fetch`, then pull).
- He works on Windows in VS Code (repo at C:\Users\barry\Desktop\sketchpad). Open-in-editor means VS Code only.
- Do not end every reply with a question.

### Working on a worklist item (Barry, 19 December)

- Reproduce the bug as Barry describes it first. If the code can answer which case he means, pick the reading that matches his words and state it in one line. Do not ask.
- Do not ask questions to hold up a build. If a question is unavoidable, ask it once, before starting, and only when the answer changes the code in a way the worklist does not say.
- Build only what the worklist item states. Before a change, quote the worklist sentence it fulfils. If none fits, say so and stop. Never add behaviour as a side fix.
- Test the property Barry names (for example: the line is translated, not reshaped), not a proxy such as "a point lands on the box".
- No apologies and no "you're right" openers. Report the result in one or two sentences, then the worklist.
- When a worklist item is built, print the worklist, numbered, with statuses, as already required above. Print only the open items: the "Not in the current build" section is not part of the worklist.

## Vocabulary

- Handle: one of an object's own draggable red dots (`params.points`). In Figures the chosen layer's are red; other
  layers' show as pale rings and can be grabbed too.
- Nail (or point; Barry uses both): one of the evenly spaced points of an infrastructure line, where stitching ends.
- Green point: a marker on a nail, put there with a click (Phase A4). Only a marker: it adds nothing to the template.
- Weld disc: the dark disc that shows a weld (points of two or more layers held together). Since Phase A4 the word
  "disc" means this; points mode and its numbered discs are gone.
- Infrastructure line: carries nails, green points and welds. Stitch lines do not.

## Design rules (his, hard)

The rules for how code is written, and how data flows, are in docs/HOUSE_STYLE.html and nowhere else; read it before
writing code. `npm run check:style` (run by `lint:globals`) catches the mechanical ones.

## Architecture in brief

- `ui/setUI.js`: tab activation. Decision order: needsUpdate, then init(true); else saved, then restore;
  else init(false). Tabs are TabSpecs (init, restore, action, subtabs, caption, text, sketchpad); the convention is in setUI.js's header (S10).
- `drawRegistry/<category>/<key>.js` (since 8 December; the category is the folder, `drawRegistry.js` notes `entry.category` and
  `entry.file` from the folders): one file per drawable object, each a singleton with `params`, `controls`, `init`,
  `update`, `draw`. Assembled in `drawRegistry/drawRegistry.js`. Its pictures and saved settings are in
  `drawRegistry/<category>/<key>/`; notes (title, status, experiment) in `drawRegistry/<category>/manifest.json`
  (`node/drawRegistryPaths.mjs` finds an object's folder from its key). For several independent copies (figure layers),
  use `Object.create(entry)` with `structuredClone(entry.params)` and call `init()`.
- `ui/controls`: `buildParameterControls(info, "tab-draw", true)` renders an object's sliders into `#action`.
  The rules for controls (labels, units, `steps`, handles) are in docs/HOUSE_STYLE.html.
- Settings (S11, 8 December): `ui/settings.js` holds every setting's default (`SETTINGS`); code asks `setting(key)` each time.
  Changed values are in `utilities/settings.json` (in source control; written by the Node service from Utilities > Settings,
  `ui/utilities/utilitiesSettings.js`). Do not edit that file unless Barry asks.
- Badges (S6): `reportError(where, err, item)` records the item ("draw:<key>" or "file:<path>"); `ui/openErrors.js` keeps
  the open errors in `uiState.openErrors` and marks cards that carry a `badgeKey`; Home shows an Errors frame.
- Draw notes: `ui/draw/drawNotes.js` (`uiState.drawNotes`, which objects are on the Experiment subtab; saved settings: `ui/secondaryObjects.js`); Animate a setting: `ui/draw/drawAnimate.js`.
- `ui/interactor.js`: drag handles on `params.points` for one armed object at a time. A pressed handle is selected
  and the arrow keys nudge it (1 px, 10 with Shift). All handle moves go through `moveHandle`. Figures hands it a press
  on another layer's handle (`pressInteractor`) after choosing that layer.
- Figures (`ui/figures/`): `figureModel.js` (data), `figuresNav.js` (subtabs, caption tools, left buttons),
  `figureLayers.js` (insert, select, delete, hide), `figureDraw.js` (draw, dim, marks), `figureLayerPanel.js` (number
  strip, controls, arming), `figurePointer.js` (the mouse and keys: green points, welds, grabbing any layer,
  right-click), `figureNails.js` (nails along a layer's lines), `figurePoints.js` (point data), `figureUndo.js` (undo
  and redo, Ctrl+Z / Ctrl+Y; Figures' book for the shared `ui/undo.js`, which scripts'
  `ui/scriptUndo.js` uses too; Draw has no undo since 25 December), `figureLayerMenu.js` (right-click a layer number), `figureImage.js` (nails, caption > Save image for Snagit...), `figureBreakApart.js`, `figureWelds.js` with `figureWeldModel.js`, `figureWeldMove.js` and
  `figureWeldMarks.js` (welds: make, data, follow, discs and the small plus), `figureMagic.js` (crossing marks: a cross only where a right-click welds, tried with `weldAtClick(..., { trial: true })`), `figureCentroid.js` (centroid, bounding box, move and rotate a
  layer), `figureTemplates.js` (Template...: Guides and Artifacts), `alignmentGrid.js` (the alignment grid and its
  snapping), `figureFlatten.js` (Flatten into artifact...), `figureLibrary.js` (Insert...: the Library panel and its flyout of pictures; `figureInsertPanel.js` keeps the picture cells), `figuresCommands.js`,
  `figuresDisplay.js`, `figureChain.js` (Chain Steps), `figures.js` (TabSpec).
  A figure is `{name, category, nextPoint, points[], layers[], drawOrder[], activeLayer}` in
  `uiState.figures.tabs[tabId].figure`. Layer numbers are stable; `drawOrder` (top first) is separate. Template layers
  show as letters (`layer.letter`, `layerLabel`).
- Catalog and Categories (24 December): every saved figure is in Catalog. It is also in Categories, and can be inserted,
  unless its manifest entry says `"categories": false` (Figures Commands > Remove from / Add to Categories, request
  `setFigureCategories`). The old `figure.catalog` flag is gone.
- Figures interaction (Phase A4, PHASES.md; Tutorial 7): no points mode. A click on a nail marks a green point;
  right-click where lines of two or more layers meet welds them (`weldAtClick`: a sealed template, else the top layer,
  stays; each layer is tried in turn as the one that stays, `trialState`, `restoreTrial`); a weld is selected by a click,
  removed with Delete, its welded points moved together by a drag (`weldDragStep`) and slid along a line by Alt + drag
  (`slideWeldPoint`). Since 14 December nothing is refused for where it would go: the solver (`figureSolver.js`,
  `settle` in `figureWeldMove.js`) moves the welded points, and a weld it cannot keep is shown broken (red, open
  padlock), as news with no Tick. Only error notes (`showWeldNotice`) keep a Tick (13 December). Refused outright:
  two templates, a guide, two wedges, a pinned weld's slide or delete. Undo is a copy of the figure per action
  (`rememberForUndo`).
- Templates respecified (TP1 to TP13, 9 December; checks in home/checklist.md section 6): a layer transform may carry
  `m` (stretch; `mapTransform`, `stretchMap`, `fitMap` in `draw/drawTransform.js`); Ctrl+click sets of layers and side
  squares (`figureCentroid.js`, `mapLayers`). A scaffold is a frame: attached layers ride it (`rideFrame`,
  `attachedLayers`, `isFrame` in `figureWeldMove.js`), frames never follow, two templates never weld. Template spans have
  their own point counts (`span1`...; `artifactShared.js`, `byLength` arms); `snapToTemplates` (`figureNails.js`);
  locked handles (TP4); square weld marks (TP5); `figureTemplateCatalog.js` (Save as template, Template... >
  Templates, groups `layer.group`, `groupOf` in `figureModel.js`); `templates/<category>/` via `saveFigure` root;
  Utilities > Templates (`utilitiesArtifacts.js`); Create Category (Stuff tool, `newCategory`, `node/writerRequests.mjs`);
  Template lines (`tabState.templateLines`); a welded handle slides on its frame (`figureFrameSlide.js`). Chain Steps (`figureChain.js`, the tick box in Figures Commands, `figure.chainSteps`) replaced TP9, chained point counts (26 December).
- Templates (Phase A1 and 4 December; Tutorial 23): a layer's role is stitch, guide or scaffold. Guides
  (`figureTemplates.js`, `alignmentGrid.js`) are drawn grey to draw against. Scaffold artifacts live in
  `utilities/artifacts/` (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve; `flatArtifact` behind every flattened
  template, whose files are `utilities/artifacts/flat/*.json`): `infrastructure()` arms with `outline: true` and
  `attachPoints()`. Since Phase A4 a scaffold attaches by right-click like anything else; a handle dropped on another
  handle (a scaffold's corner included) welds (`weldHandleDrop`, `findDropTarget`; a dashed ring shows the target while
  dragging, `weldTargetSpot`, `drawWeldRing`); followers cascade (`propagateAfterChange`). Pulling a handle loose with
  Alt went on 12 December, and Alt on release no longer stops a weld (20 December). Barry will respecify templates. The interactor's `snapPoint` hook
  gives the alignment grid its snapping (Shift drags freely). The Parabola button inserts with its corner welded.
- Layer transform (`draw/drawTransform.js`): each figure layer has `transform {angle, tx, ty}`, plus `scale` once resized by a box corner (S41; none means 1). Objects draw in
  object space; `drawLine` maps through `drawState.transform` (null outside a figure layer) and notes
  `drawState.bounds`. Anything that shows or hits a handle or point maps through the same transform
  (`interactor.js` via `getTransform`, `figurePoints.js`).
- Show and hide (S13): only `ui/visibility.js` sets `style.display` (`setShown`, `showElement`; recorded in `uiState.visibility`).
  `#categories` and `#drawControls` are declared in index.html inside `#text` and `#action`; `declaredElement` puts them back.
- Errors (`ui/errorReport.js`): the choke points call `reportError(where, err)`, which shows the red
  `#errorBar` (all tabs) and appends once to `utilities/logfiles/errors_<date>.txt`. It is the one place errors show: each has a Tick checkbox, and `showEarlierProblems` adds the errors still open in the logs and the last manifest check's problems at start-up.
  Start-up runs `checkDrawRegistry` (`ui/registryCheck.js`); figure files are checked by `checkFigureFormat`.
- Ideabook hint scripts: `gallery/Ideabook/<category>/scripts/<image name>.js` (& , # ? % + ; written as _),
  shown by the caption's Run script button. Shared routines in `gallery/Ideabook/scripts/ideabookRoutines.js`
  (StringThing style: defaults, nothing refused, all through `drawLine`); the pursuit engine is `pursuitEngine.js`
  beside it, to become a draw function. Hints, not copies; the header of each says what was guessed.
- Curve library and shape palette: points in `draw/curves.js`, each object written out in its own file under drawRegistry/curves and drawRegistry/shapes, sharing `draw/ringShared.js`,
  one small file each in `drawRegistry/` (categories curves and shapes); in Figures they head the Insert... Library panel (Shapes, Curves, then Other objects; `figureInsertPanel.js`)
- Intersections: `findIntersections` (`draw/intersections.js`), a fast tunable grid search, used by Parametrics and the
  Figures crossing marks. Time limit: `startClock`/`stopClock`/`checkClock` (`draw/drawState.js`); `drawLine` and the
  canvas's lineTo, arc, stroke and fill check it; the Draw redraw, each figure layer and the script runner start it.
  Stepping (`ui/draw/drawStep.js`) works in Draw and Figures.
- Lists (since 2026-11-04): every category list and the Home list come from the folders (`node/libraryIndex.mjs`,
  requests `listLibrary` and `listHomeItems`, read by `ui/manifest.js` and `ui/home/homeManifest.js`). manifest.json
  files are only notes (titles, statuses, order): a file with no entry still appears; an entry with no file is ignored.
- Patterns categories follow Draw (since 2026-12-02): every Draw category has a Patterns folder of the same name. Start-up
  sends Draw's categories to `ensurePatternCategories` (`ui/patterns/patternCategories.js`, `node/writerRequests.mjs`),
  which makes any that are missing; Save as Pattern writes into the folder named by the object's Draw category.
- Reading places: `keepScroll(element, key)` (`ui/uiUtilities.js`) keeps a long view's scroll in `uiState.scroll` for the
  session (Help by page, To Do, Errors, Notes, category cards). Picture cards show about `CARD_ROWS` (6) rows, then scroll.
- Category lists (`renderCategories`, `ui/categories.js`) have no filter box (removed in Build 631, Barry 28 December) and, for Home, Draw, Figures (Categories only) and Gallery scripts, a Recent list of up to six thumbnails in `#recent` (storage `sketchpad.recent.<list>`). Script tabs have Reset Parameters in the caption menu (`scriptUndoMenuItems`). Template point markers (`drawAttachMarker`, `drawSpanPoints`) draw only when Show > Points is ticked (`drawState.pointMarks`, set by `figureDraw.js`).
- Menus: `menuManager` items may be headings or one-level pull-offs (`{ label, submenu }`); Figures' Insert Object is
  such a menu, grouped by `insertableGroups()` (Shapes, Curves, then Draw categories), and Insert... uses the same groups.
- A gallery script does not clear the canvas. The runner gives the first run a clean one, and every redraw goes through
  `redraw(info)` (`ui/scriptRedraw.js`), which wipes it first; an animation's frame calls `clearCanvas()`. A button
  action that draws calls `redraw(this)`.
- Gallery hint scripts open in an overlay (`toggleIdeabookScript`): the shared canvas moves into `#overlayContainer` and
  the controls go to the runner's `controlsRegionId`, which the controls renderer honours (`info.targetId`).
- `node/`: the local Node service on port 5174, request shape `{requestName, payload}`. The page posts to `/dispatch`
  on its own server and Vite passes it on (`vite.config.js`), so it also works in a GitHub Codespace
  (`.devcontainer/`), e.g. from the iPad.

## Running and testing

**Validation and testing are different (Barry, 25 December).**

- **Validation:** after a build, check that the new item does what was asked, in the real app. Always do this.
- **Testing:** running the test suites (the `test:` commands below, one stage or all). Do not run tests after a build; run
  them only when Barry asks.
- **The fast gate (Barry, 29 December)** is the one exception: `npm run test:fast` (about 15 seconds: lint, house style, import and id
  checks, and every Node-only test; list in `tests/fastGate.mjs`) runs before every push, by the pre-push hook (`npm run hooks:install`
  once in each clone) and on GitHub for each push. Run it yourself before a push if the hook is not installed. A failing gate is fixed,
  not skipped. The browser suites, stage tests, `test:tabs` and `test:regression` never run on a push: they run once a night, as a
  scheduled task, and only if there has been a check-in that day.
- A new test file that needs no browser and no running server is added to `CHECKS` in `tests/fastGate.mjs` (and `test:registry` still
  needs it named in an npm script). Keep the gate under a minute.

- Restart Vite (`npx vite --port 5173 --strictPort`) before any test run. A dev server that has been edited while running can serve modules with `?t=` URLs, so the page holds two copies of `uiState` and Create Figure silently does nothing (found 19 December; test:errors failed until the restart).

- `npx vite --port 5173 --strictPort` and `node node/sketchpadServer.mjs` (or `sketchpad.bat`).
- `npm run test:tabs` runs the Playwright tab-switch tests (set `TEST_LOCAL_BOOTSTRAP=1` where the CDN is blocked).
  Extend it with every phase, as a stage file in `tests/stages/` listed in `stageList.mjs`; `npm run test:stage -- <name>`
  runs one stage alone in under a minute. The full run takes over nine minutes: build, validate, lint, push; when Barry asks
  for the full run, do it in the background and fix in follow-up commits. Search the tests for anything a change touches before the first run.
  Do not edit files under `help/` or other watched folders while a browser test runs: Vite reloads the page and the test
  fails for no real reason. Verify changes in the real app, not just by reading code.
- `npm run test:regression` draws every Draw object and every pattern and gallery script and compares each with its
  approved copy in `tests/regression/` (report in `tests/regression/report.html`). An
  intended change is approved with `npm run test:regression -- accept <name>`, and the new approved copy is committed.
- `npm run check:guide` compares the ids on the checklist's "Changes to check" lines with the entries of `docs/CHECKING_GUIDE.html` and checks the source files the guide names (Node, instant).
- `npm run test:errors` tests the error bar, the error log, the error checklist (Tick in the bar,
  `ui/errorChecklist.js`), Home > Notes, and the registry and figure-file checks.
- `npm run test:history` tests Script history (VS Code's saved versions of a script; `ui/scriptHistory.js`).
- `npm run test:shapers` tests `draw/shapers.js` (point-array operations) and `draw/connectors.js` (ways of stitching) in Node.
  Both are pure: arrays in, arrays or [a, b] pairs out, no drawing; draw pairs with `drawPairs` (`draw/drawUtilities.js`).
- `npm run test:intersections` tests the intersection search (Node).
- `npm run test:controls` tests controls declared by name alone (`ui/controls/builders/conventions.js`).
- `npm run dictionary` writes `docs/FUNCTIONS.html`, the alphabetical function dictionary, from the comments; run it
  after adding or renaming functions.
- Home > To Do shows `home/checklist.md` (things for Barry to check). Add a line there for every hand check a phase
  needs, with its details in home/checklist.md (section 9 holds the older phases' checks).
- Home > Help opens `help/browser.html` in a browser tab (`ui/helpBrowser.js`; reload with F5 to list new topics): `help/Reflections` (Barry's topics, made with New reflection), `help/BuildDocs` (made by
  `npm run help:builddocs` from docs/; do not edit by hand) and `help/Tutorials` (26 tutorials; revise one when the code it
  names changes). `python3 docs/build/makeHelpPdf.py` prints the Overview as `docs/Help-Overview.pdf` (not part of the app).
- `npm run test:ideabook` tests the Ideabook Run script button and runs every hint script.
- `npm run lint:globals` must report zero errors. Seven warnings in gallery scripts are known and are Barry's. It also runs
  the house-style check (`npm run check:style`, tests/houseStyle.mjs), which must find nothing new; the known cases are
  in tests/houseStyleKnown.json.
- Tests that edit manifests change repo files (`gallery/Ideabook/3D/manifest.json`, `home/manifest.json`);
  revert them with `git checkout` before committing.

## Commit hygiene

Small, described commits, on `v1.1` (see How to work with Barry).
After each build, add its entry to `docs/BUILD_CHANGES.html`, in the same commit as the build. The docs in `docs/` are HTML (25 December, Barry), not Markdown. The entry starts with a header
`<h2>date · branch · Build n</h2>` (newest first, the form `vite.config.js` reads the build stamp from), then a `<ul>` with one `<li>` per change. A change too small for its own line is not
listed separately; it appears in the next code change release.
Changes that touch only the worklist or the checklist, such as removing an item, recording a decision, or noting that an item is superseded, do not go into `docs/BUILD_CHANGES.html`.
After each build, also update `docs/CHECKING_GUIDE.html` (Home > Help > Build Documents > Checking guide), in the same commit as the build (Barry, 21 December). Since 22 December the guide covers only the items on `home/checklist.md` under "Changes to check", in the checklist's order and sections, and has no section per build. For each line the build adds to the checklist, add an entry under the matching section, headed `<h3 id="ID">ID. Title</h3>` (ids as the checklist's last parentheses, `(no id). Title` for a line with none), followed by three paragraphs: `<p><strong>Do:</strong> ...</p>` the steps, `<p><strong>See:</strong> ...</p>` what Barry should see, and `<p><strong>Code:</strong> ...</p>` the source files, each inside `<code>`. Write the steps from the code, and say "not run" where the build was not tried in the app. Take out the entry for a line Barry has removed from the checklist. Then run `npm run check:guide`, which must say the two agree, and `npm run help:builddocs`, which makes the Help page from the file, and commit both. Update the line under the guide's title that says which build it is up to date through.
Building code always ends with a push to origin (Barry, 12 December). Validate the new item, commit everything and push. Tests are not part of a build; when Barry asks for them, push first and run them in the background so he is not kept waiting (12 December).
