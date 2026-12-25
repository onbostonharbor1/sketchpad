# Function dictionary

Made by `npm run dictionary` from the comments above each function (tests/functionDictionary.mjs). Do not edit by hand: change the comment, then run it again.

1362 functions in ui, draw, classes, drawRegistry, node, common; 1 without a comment above them.

| Function | Where | What it does |
|---|---|---|
| `_m` | draw/drawUtilities.js:593 | the point half way between a and b (short name for midpoint; kept because saved pattern scripts call it). |
| `acknowledge` | ui/errorChecklist.js:94 | write "Acknowledged: <key>" to today's error log. |
| `activateCentroid` | ui/figures/figureCentroid.js:540 | Starts listening. |
| `activateFigureInput` | ui/figures/figurePointer.js:625 | redraw() redraws the whole figure. |
| `activateGallerySubtab` | ui/gallery/galleryNav.js:172 | marks one Gallery subtab as active. |
| `activateHomeSubtabButton` | ui/home/homeNav.js:137 | marks the subtab for a view as active. |
| `activatePointPicker` | ui/interactor.js:169 | CORE PICKER LOGIC |
| `activateSubtab` | ui/resultsViewController.js:113 | Applies "active" CSS class to the button matching activeId and removes it from all others within the subtab bar. |
| `activateTab` | ui/setUI.js:132 | shows a tab by the decision order: needsUpdate, then init; else saved, then restore; else init. |
| `activateUndoKeys` | ui/figures/figureUndo.js:182 | / deactivateUndoKeys() Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while Figures is on screen, for the figure showing (ui/undo.js registerUndoKeys). |
| `activateUtilitySubtab` | ui/utilities/utilitiesNav.js:138 | marks one Utilities subtab as active. |
| `activateWithReport` | ui/setUI.js:192 | switches to a tab through runSetUI, timed; a failure is reported with the stage that was running and thrown on. |
| `addAnchoredPoint` | ui/figures/figurePoints.js:279 | keep an arm fraction so the point follows changes to the arm. |
| `addBoxPoint` | ui/figures/figurePoints.js:301 | a point on a container's box (C-weld). |
| `addCaptionTools` | ui/figures/figuresNav.js:202 | Puts the figure's tools in the gray caption bar (same row as the title and the "⋯" menu button). |
| `addCarried` | ui/figures/figureDragInsert.js:42 | inserts the object for a drag; a Parabola with its corner joined. |
| `addCategory` | node/figureFiles.mjs:159 | The folder, an empty manifest, the line in directoryRegistry.json (kept sorted) and the help folder that mirrors it. |
| `addCells` | ui/figures/figureInsertPanel.js:126 | one picture button per object into grid, each picture size pixels square. |
| `addChecklistLine` | ui/home/homeChecklist.js:75 | a copy of lines with "- [ ] text" added as the last item of the "Added Items" section. |
| `addCorners` | ui/figures/figureContainers.js:271 | grows extent to hold the four corners of box (a bounds object, or null) with the transform t applied to them. |
| `addDrawSubtab` | ui/draw/drawNav.js:106 | opens an object in its own subtab (or switches to it if already open) and draws it. |
| `addEndPoint` | ui/figures/figurePoints.js:311 | a point on end e (0 centre, 1 and 2 rim ends) of a wedge (item 38). |
| `addHandlePoint` | ui/figures/figurePoints.js:326 | tie a persistent point number to a layer handle. |
| `addHelpMark` | ui/home/homeTickList.js:95 | puts the ? at the end of an item's line. |
| `addPatternSubtab` | ui/patterns/patternsNav.js:102 | adds (or relabels) the subtab for the pattern being shown. |
| `addRadialGuide` | ui/figures/figureBreakApart.js:162 | a Circular Parabola's radials as a guide layer, so the wedges can be seen against them (item 37, 22 December). |
| `addSettingsButtons` | ui/figures/figureInsertPanel.js:75 | puts a > after the picture of each object that has saved settings. |
| `adjustStartEnd` | draw/drawEllipse.js:118 | where the stitching starts and ends on the ring of nodes, after the start skip and end skip settings; returns the new start, end and length. |
| `allPairs` | draw/connectors.js:132 | every point joined to every other, each pair once. |
| `alongCorners` | draw/curves.js:141 | n points spread evenly by distance round the closed outline through the corners given, starting at the first corner. |
| `anySealed` | ui/figures/figureCentroid.js:168 | true when a layer of the chosen group is sealed (16 December), or is a container (sealed from outside, 17 December). |
| `apartPoints` | ui/figures/figureWeldModel.js:181 | / newlyApart(figure, apartBefore) apartPoints: the point numbers of every weld that is apart now, as a Set of numbers -- taken before a change, it is what ne... |
| `apartWedges` | draw/breakApart.js:94 | each wedge's rest handle (the middle of its outer side between node k and node k+1) and its bisector direction (from the centre through that handle, as a uni... |
| `appendErrorLog` | node/logAndEditorRequests.mjs:274 | TASK: appendErrorLog DESCRIPTION Appends errors reported by the app (ui/errorReport.js) to today's |
| `appendManifestEntry` | node/writerRequests.mjs:158 | Adds one entry to the end of a manifest (a JSON array). |
| `appendStartupLog` | node/logAndEditorRequests.mjs:373 | TASK: appendStartupLog DESCRIPTION Appends one start-up time to today's start-up log, |
| `appendTraceLog` | node/logAndEditorRequests.mjs:325 | TASK: appendTraceLog DESCRIPTION Appends debug-log lines (the Log checkbox, ui/debugLog.js) to |
| `appendWedges` | ui/figures/figureWedges.js:93 | adds the wedge layers on top of the drawing order, all within the caller's one undo step. |
| `applyEditManifest` | ui/editManifestDialog.js:290 | sends the edited fields to the service, which writes them to the manifest, then runs the complete rebuild. |
| `applyFilter` | ui/categories.js:316 | shows the items whose category and name hold the typed words, and the frames that keep any. |
| `applyFrameSlide` | ui/figures/figureFrameSlide.js:100 | After the handle has moved to slide's spot: the frame's point goes there too (its fraction updated), or, on another frame, a point there joins the weld and t... |
| `applyMacro` | ui/controls/builders/conventions.js:109 | lays the changed numbers (min, max, step, default) over the macro as written, and puts the result in the table. |
| `applyMap` | draw/drawTransform.js:271 | a canvas point through a map. |
| `applyObjectDefaults` | ui/settings.js:180 | a new object's parameters with the "New objects" settings that are set laid over them. |
| `applyOne` | ui/settings.js:202 | copies a setting into the object that uses it, if it has an apply. |
| `applySliders` | drawRegistry/shapes/polygon.js:60 | Rotate, Scale, Move X and Move Y (19 December). |
| `applyTheme` | ui/setUI.js:83 | sets the page's colour theme for the tab. |
| `applyTransform` | draw/drawTransform.js:109 | Object space to canvas space: turn about the object-space origin (0, 0) by t.angle, then shift by (t.tx, t.ty). |
| `applyValue` | ui/controls/widgets/rangeWidget.js:122 | sets the slider, its readout and the parameter to a new value (kept in range), then redraws. |
| `applyValue` | ui/controls/widgets/rangeWidget.js:258 | sets the slider, its readout and the parameter to a new value (kept in range), then redraws. |
| `applyVisibility` | ui/visibility.js:70 | puts every recorded fact on the page again (after a rebuild). |
| `applyWidth` | ui/controlResize.js:31 | puts the chosen width, or the usual one, on the page. |
| `arcCurvature` | draw/drawEllipse.js:298 | the points of a circular arc from pt1 to pt2 whose bend is set by curve (a thousandth-scale number, 0 for a straight line); numPoints samples it. |
| `archimedeanSpiralPoints` | draw/curves.js:119 | an Archimedean spiral from the centre out to r, turns turns. |
| `archiveActiveSecondaryObject` | ui/draw/drawActions.js:279 | moves the open saved-settings object to its archive folder, after asking. |
| `archiveFigureTab` | ui/figures/figuresSave.js:470 | Moves the saved file to figures/<category>/archive/ and drops its manifest entry (the same service call the other tabs use). |
| `archiveGalleryItem` | ui/gallery/galleryActions.js:79 | moves the item shown to its archive folder, after asking. |
| `archiveItem` | node/manifestRequests.mjs:457 | TASK: archiveItem  (GENERIC) Payload: { |
| `archiveItem` | ui/archiveItem.js:30 | Canonical call: await archiveItem({ payload: { manifestPath, filename }, |
| `archivePatternsItem` | ui/patterns/patternsActions.js:64 | moves the pattern shown to its archive folder, after asking, and shows the next one. |
| `archiveSecondary` | ui/secondaryObjects.js:40 | Moves a secondary object to the archive folder. |
| `archiveSecondaryObject` | node/secondaryRequests.mjs:140 | TASK: archiveSecondaryObject |
| `archiveUtilitiesItem` | ui/utilities/utilitiesActions.js:53 | moves the utility shown to its archive folder, after asking. |
| `arcPoints` | draw/drawEllipse.js:242 | PURPOSE: - Replaces the complex, multi-function legacy arc logic. |
| `arcPoints` | draw/shapers.js:77 | n+1 points along a circular arc about centre c, radius r, from fromDeg to toDeg (degrees, clockwise on the canvas because y points down). |
| `armDrawStep` | ui/draw/drawUndo.js:96 | the mouse or a key went down on the controls. |
| `armHolds` | ui/figures/figureWeldMove.js:208 | what already holds the ends and the middle of a straight arm. |
| `armInteractor` | ui/interactor.js:43 | DRAW SIDE: Coordination Logic |
| `armOfPoints` | draw/drawRegular.js:206 | one entry of an object's infrastructure() (the lines Figures finds points on, S42) from an array of points: { id, points, steps, from, to }, each point copie... |
| `armOfPoints` | draw/infrastructure.js:83 | the arm for a run of points, all of it kept. |
| `armPoint` | ui/figures/figurePoints.js:137 | The point at fraction t along an arm, in canvas space. |
| `armsOf` | ui/figures/figurePoints.js:120 | -- infrastructure of one layer ([] if none) Exported for figureWelds.js (Phase 8), which has to look across an object's own other arms -- a Parabola's two co... |
| `armStep` | ui/undo.js:146 | a copy taken as the mouse or a key goes down on the controls. |
| `armUndo` | ui/figures/figureUndo.js:113 | a copy taken as the mouse or a key goes down on the layer's controls. |
| `askSaveAs` | ui/figures/figureSaveDialog.js:61 | Shows the dialog and waits. |
| `assertDirectoryExists` | node/serviceFileHelpers.mjs:91 | Fail-fast directory existence check. |
| `assertFileExists` | node/serviceFileHelpers.mjs:102 | Fail-fast file existence check. |
| `assertFileName` | node/figureFiles.mjs:48 | refuses a name that cannot be a file name on Windows (< > : " \| ? *, or a leading or trailing dot or space). |
| `assertNotManifest` | node/secondaryRequests.mjs:17 | refuses the name of the folder's own list, with or without ".json". |
| `assertSimpleName` | node/safePaths.mjs:53 | The value must be a non-empty string that is a single path segment: no "/" or "\", no NUL character, and not "." or "..". |
| `asStored` | ui/draw/drawSweep.js:64 | Values as the sliders show them ({ key: value }) turned into the values the parameters keep: an angle shown in degrees is kept in radians (unit: "radians"). |
| `astroidPoints` | draw/curves.js:88 | the four-cusped hypocycloid, x = cos^3 t, y = sin^3 t. |
| `attachCanvasToRegion` | ui/scriptRunner.js:230 | moves the shared canvas into a region of the page. |
| `attachedToFrame` | ui/figures/figureWeldMove.js:383 | a layer welded to a frame (a template) by any point. |
| `autoFitParametricToCanvas` | draw/drawParametrics.js:137 | Measures the raw mathematical bounds of the curve and updates the 'scale' and 'mid' properties of the Parametric object to fit the canvas. |
| `axesOf` | ui/figures/alignmentGrid.js:50 | The grid's two directions for an angle in degrees: along (the direction of the horizontal lines) and across (of the vertical lines). |
| `background` | draw/background.js:5 | fills the shared canvas with a colour and, if grid is true, draws a light grid over it. |
| `beginStepPass` | ui/draw/drawStep.js:83 | a redraw is starting; count from zero again. |
| `bendCost` | ui/figures/figureWeldMove.js:886 | how far the free end of the arm would move for nail i to land on at, or Infinity if it cannot bend. |
| `bendingNail` | ui/figures/figureWelds.js:220 | for a joining line whose layer is welded elsewhere (so it will bend, S37), the nail within NAIL_REACH() of the weld point that moves the arm's free end least... |
| `bendPlan` | ui/figures/figureWeldMove.js:256 | how to bend a straight arm so its nail i lands on the canvas spot at. |
| `bestStep` | ui/figures/figurePointer.js:318 | of all the choices, the one whose neighbouring nail lies best in the direction (vx, vy): { choice, i }, or null if none lies that way. |
| `bodyOf` | node/makeHelpPdf.mjs:41 | the inside of a page's body element. |
| `boxOfFigure` | ui/figures/figureTemplates.js:209 | The smallest rectangle round every visible layer that is not a guide, in canvas pixels, or null when nothing has been drawn yet. |
| `boxPointAt` | ui/figures/figureContainers.js:122 | (17 December, C-weld) The point k of side (0 to 3) of a container's box, in figure coordinates, or null when there is no extent yet. |
| `boxWeldCount` | ui/figures/figureWeldMove.js:459 | how many welds join the layer to the box of a container that a weld may move (Edge welds translate or full). |
| `breakApartLayer` | ui/figures/figureBreakApart.js:62 | Replaces the active layer's object with its pieces (Phase 7c). |
| `breakApartPieces` | draw/breakApart.js:88 | dispatch to the registered piece builder when the object supports breakup. |
| `bringWithinLayer` | ui/figures/figureWeldMove.js:876 | puts a point on the canvas spot (x, y) without moving its layer as a whole (a join of two points of one object). |
| `buildAllToAllPairs` | draw/drawLinkedCircles.js:33 | every pair of circle numbers once, for the all-to-all link style. |
| `buildCanvasThumbnailBase64` | ui/thumbnails.js:67 | Crops excess whitespace and scales the result to fit within w x h while MAINTAINING ASPECT RATIO. |
| `buildCard` | ui/categories.js:272 | one item's card, as a frame of a category list and the Recent column both show it: the card itself, its key and hover text, a mark (Figures, in Catalog: a fi... |
| `buildCategoryDescriptor` | ui/categories.js:397 | Helper function to build a category descriptor array from a grouped data structure. |
| `buildCategoryFrame` | ui/categories.js:571 | Utility: create outer #categories wrapper manually. |
| `buildCategoryFrameElement` | ui/categories.js:455 | <div class="category-frame">   <div class="category-header">title</div>   <div class="category-content"></div> |
| `buildCategoryItemElement` | ui/categories.js:487 | <div class="item">   <span>name</span>   [chevron icon if hasSubitems] |
| `buildCirclePairs` | draw/drawLinkedCircles.js:47 | which circles are linked, by link style: pairwise (each to the next), ring (pairwise and the last back to the first) or all to all. |
| `buildControls` | ui/draw/drawStep.js:132 | the stepping controls, appended to #buttonExtras. |
| `buildControlsIfPresent` | ui/scriptRunner.js:272 | builds the script's controls when its options enable them and it declares scriptInfo; a script without scriptInfo has none. |
| `buildCurveFromParams` | drawRegistry/parametrics/parametrics.js:137 | the settings the parametric drawing code needs, gathered from the object's params (centre, zoom, colour, line width, intersections ...). |
| `buildDrawParameterData` | ui/controls/builders/dataBuilder.js:11 | builds the list of control items for the active Draw registry object from its parameter schema; an empty list when no object is active. |
| `buildEditManifestHtml` | ui/editManifestDialog.js:96 | buildEditManifestHtml - TABLE LAYOUT (REFINED) |
| `buildEditorRegions` | ui/figures/figures.js:201 | the left-side tools and the canvas an editor session needs, for a host other than the Figures tab (a Utilities subtab, figureHost.js). |
| `buildFigureScript` | node/createFigureService.mjs:171 | Generates the ES module source for a figure file. |
| `buildFullHelpHtmlDocument` | ui/helpEditor.js:30 | Builds a complete HTML document for saving. |
| `buildGallerySubtabs` | ui/gallery/galleryNav.js:58 | the Gallery subtab bar: Ideabook, Patterns, Scripts. |
| `buildHelpItem` | ui/help.js:161 | PURPOSE Build a Help menu item ("Help" or "Create Help") using a recursive manifest tree. |
| `buildHelpJsTreeData` | ui/helpTree.js:82 | Converts the hierarchical help manifest into jsTree data. |
| `buildHomeAdapter` | ui/home/homeNav.js:64 | the description of Home's subtabs (id, label, what a click does) for the shared subtab builder. |
| `buildHomeCategoryDescriptor` | ui/home/homeNav.js:265 | the frames for the categories view: one per status, A to Z, each item with its picture or name and what a click opens. |
| `buildHomeListFromReport` | node/maintain_manifests.mjs:366 | Aggregates all entries with a 'status' from local manifests into a single Home list. |
| `buildModel` | ui/figures/figureWeldMove.js:475 | the solver's model of the figure now: every welded point's spot, its weld, and whether it is fixed. |
| `buildParameterControls` | ui/controls/controlsCore.js:59 | UNIVERSAL ENTRY POINT (ROUTER) This function determines which environment is active (Draw tab, Scripts tab, etc.) and delegates to the |
| `buildScriptParameterData` | ui/controls/builders/dataBuilder.js:121 | SCRIPTS TAB DATA BUILDER ENVIRONMENT: Scripts / Tools tab only. |
| `buildSingleControl` | ui/controls/rendering/renderer.js:256 | - UPDATE - Add a new case: "radio" |
| `buildSubtabBar` | ui/resultsViewController.js:63 | Builds the subtab bar inside #subtabs from the adapter's tab definitions. |
| `buildSubtabButton` | ui/gallery/galleryNav.js:103 | one subtab button. |
| `buildSubtabButton` | ui/resultsViewController.js:142 | Creates a single <li><button> subtab element. |
| `buildTips` | node/makeHelpTips.mjs:31 | one entry per name; { places: [{ where, what }] }. |
| `buildUtilitiesAdapter` | ui/utilities/utilitiesNav.js:69 | the description of the Utilities subtabs (Tools, Lab, Artifacts, Settings, Result) for the shared subtab builder. |
| `button` | ui/scriptHistory.js:222 | a button with text that runs onClick. |
| `calculateTintAndShade` | draw/color.js:3 | a lighter (tint) and a darker (shade) version of a colour, percentage of the way to white and to black. |
| `canBreakApart` | ui/figures/figureBreakApart.js:40 | True when the active layer is visible and its object can come apart (breakApartPieces has a rule for its kind). |
| `canInsertLayer` | ui/figures/figureTemplateCatalog.js:200 | true when a saved template's layer can be inserted here: a container with its figure in it, or an object the registry has (guides and artifacts are registere... |
| `canRedo` | ui/figures/figureUndo.js:135 | check the current Figure's shared history for a redo step. |
| `canRedoStep` | ui/undo.js:187 | a redo is available only while the future stack has entries. |
| `canUndo` | ui/figures/figureUndo.js:131 | canUndo / canRedo: whether there is a step to take (the caption menu greys the items). |
| `canUndoStep` | ui/undo.js:183 | canUndoStep / canRedoStep: whether there is a step to take (caption menus grey the items). |
| `canvasBoundsOf` | ui/figures/figureCentroid.js:333 | the box, square to the canvas, around the turned bounds of every layer in members. |
| `canvasPoint` | ui/figures/figureNailPreview.js:184 | where a pointer event falls on the preview canvas, in canvas pixels. |
| `cardioidPoints` | draw/curves.js:95 | the heart, r = (1 + cos t) / 2: the epicycloid with one cusp, which sits at the centre c, the curve reaching r to the right. |
| `carry` | ui/figures/figureDragInsert.js:73 | moves the object to the mouse, then onto the nearest target in reach. |
| `carryFrameFollowers` | ui/figures/figureWeldMove.js:646 | when a sealed template (a frame) has been moved, turned or resized, each layer welded to it, and to no other frame, gets the same move, so its welds stay met... |
| `categoriesButtonHtml` | ui/figures/figuresCommands.js:147 | the button that takes a figure out of Categories or puts it back (worklist 98). |
| `categoriesOf` | node/libraryIndex.mjs:71 | the category folders of a library, in order. |
| `cellCentre` | draw/voronoiCells.js:102 | The centre of a polygon's area (its centroid), from the shoelace sums. |
| `centreOf` | draw/centre.js:22 | find the object's centre using its registry parameter convention. |
| `centreOf` | draw/fourierCurves.js:62 | the mean of the points. |
| `centreOf` | ui/draw/drawPlace.js:35 | the middle of the handles. |
| `centreOfLayers` | ui/figures/figureCentroid.js:354 | the centre of a set of layers in canvas pixels: the average of the layers' own centroids (each as the diamond of a single layer shows it). |
| `centroidHit` | ui/figures/figureCentroid.js:402 | True when canvas point (x, y) is on the diamond, or on the rotation handle while the diamond is selected. |
| `change` | ui/figures/figureSweep.js:28 | gives the layer the slider values in set, and lets the welds follow. |
| `changeLine` | draw/drawRegular.js:128 | an arm with points removed: truncate drops points from the start, shorten from the end, always leaving at least two. |
| `changeSetting` | ui/settings.js:239 | one setting set, the file written, applied at once. |
| `check` | node/checkGuide.mjs:57 | the differences, one sentence each. |
| `checkClock` | draw/drawState.js:192 | throws if the drawing has run past its deadline. |
| `checkDepth` | ui/figures/figureModel.js:290 | throws when containers inside the figure go more than MAX_DEPTH deep; depth is the number of containers already around the figure. |
| `checkDrawRegistry` | ui/registryCheck.js:87 | every problem in the whole draw registry, each naming its object. |
| `checkDrawsThroughDrawLine` | ui/registryCheck.js:108 | The rule: registry objects reach the canvas only through drawLine and drawCircle (draw/drawUtilities.js). |
| `checkFigureFormat` | ui/figures/figureModel.js:417 | every problem found in a figure's data, as sentences (empty when sound). |
| `checklistChecks` | node/checkGuide.mjs:25 | the lines of the "Changes to check" sections, as { text, ids }. |
| `checkManifestEntries` | node/maintain_manifests.mjs:230 | Looks for manifest entries that point at nothing, and categories that are listed but not there. |
| `checkRegistryEntry` | ui/registryCheck.js:40 | every problem with one registry object (missing name, params, init, update or draw ...), as sentences. |
| `chooseFirstLayers` | ui/figures/figureCompare.js:41 | a figure saved for comparison carries no chosen layer (the unsaved-changes copy leaves selections out), so each level gets its top layer chosen. |
| `chooseWedgeGroup` | ui/figures/figureLayers.js:530 | (item 42, 22 December) The group row of a wedge family was pressed: the family's first wedge becomes the chosen layer and every other wedge joins the chosen ... |
| `chooseWidth` | ui/controlResize.js:39 | holds a width inside the limits, shows it and keeps it. |
| `chords` | draw/connectors.js:87 | within one array, point i joined to point i+skip. |
| `chosenCategory` | ui/figures/figureSaveDialog.js:125 | the category the dialog now names, trimmed: the one picked, or the one typed. |
| `chosenKinds` | draw/drawGuides.js:51 | every guide kind switched on: the saved list (an older file may hold one name, not a list) and any of the object's own guide controls that are ticked. |
| `chosenLayerCrossings` | ui/figures/figureMagic.js:87 | Every place where a line of the chosen layer crosses a line of another usable layer (figureNails.js layersTopFirst), guides left out: [{ x, y }]. |
| `chosenList` | ui/controls/widgets/guidesWidget.js:25 | the kinds now ticked, read from the object's params. |
| `circlePoint` | draw/densityPlot.js:74 | the circle of radius 1. |
| `circlePoints` | draw/drawLinkedCircles.js:22 | The numPoints points evenly spaced around one circle, in the same order and starting angle drawLinkedCircles() stitches from. |
| `circularParabolaLines` | draw/drawRegular.js:191 | The lines a Circular Parabola stitches between: { spokes, rim }. |
| `circularParabolaPieces` | draw/drawRegular.js:227 | the pieces Break apart once made for a Circular Parabola (13 December item 9, corrected 14 December), still given to anything that asks the registry for them. |
| `clamp01` | draw/background.js:110 | v kept between 0 and 1. |
| `clampValue` | ui/controls/widgets/rangeWidget.js:113 | v kept within the slider's range. |
| `clampValue` | ui/controls/widgets/rangeWidget.js:249 | v kept within the slider's range. |
| `clear` | ui/menuManager.js:210 | closes any open menu. |
| `clearBar` | ui/notice.js:36 | empties and hides the notice bar. |
| `clearBarOnNextPress` | ui/notice.js:46 | news goes at the next mouse press or key press. |
| `clearCanvas` | ui/draw/drawRunner.js:156 | wipes the shared canvas. |
| `clearCanvas` | ui/scriptRedraw.js:40 | the whole canvas painted white, as a first run finds it, whatever transform is set. |
| `clearCategoryFrame` | ui/categories.js:556 | Utility: clear a category region entirely. |
| `clearDivs` | ui/uiUtilities.js:48 | the one shared teardown for every tab: stops recording the page's reading place, clears or hides each region listed in regions.js (and one more if the caller... |
| `clearDrawCaption` | ui/draw/drawCommands.js:285 | empties the caption bar. |
| `clearGalleryCaption` | ui/gallery/galleryNav.js:186 | empties the caption bar. |
| `clearHomeCaption` | ui/home/homeCommands.js:63 | empties the caption bar. |
| `clearHomeLocalState` | ui/home/home.js:150 | forgets Home's working values (the grouped list and the render count). |
| `clearInteractorSelection` | ui/interactor.js:141 | Figures (Phase A4): forget the selected handle. |
| `clearLaunch` | ui/draw/draw.js:207 | empties the launch request. |
| `clearNoticeOnNextPress` | ui/figures/figurePointer.js:167 | an ephemeral note goes at the next mouse press or key press (13 December). |
| `clearPatternsCaption` | ui/patterns/patternsNav.js:204 | empties the caption bar. |
| `clearPlus` | ui/figures/figureWeldMarks.js:162 | clear the temporary weld indicator from the nodes overlay. |
| `clearTimings` | ui/instrument.js:70 | forgets every timing taken. |
| `clientSpot` | ui/figures/figurePointer.js:216 | Where a mouse event happened on the page, kept so it can be turned into canvas pixels again later (coords) if the page has moved under it. |
| `clipToNearSide` | draw/voronoiCells.js:56 | The part of the polygon cell nearer to site than to other: the cell cut by the line halfway between them. |
| `clonePoints` | classes/linkedCircles.js:147 | Creates a deep-ish clone of an array of Points. |
| `clonePoints` | classes/overlayClass.js:156 | Creates a deep-ish clone of an array of Points. |
| `close` | ui/menuManager.js:103 | removes the open menu and stops listening for clicks outside it. |
| `closeFormsOverlay` | ui/editManifestDialog.js:374 | closes the dialog overlay. |
| `closeNotesOverlay` | ui/overlay.js:272 | Tears the notes popup down exactly as its close (x) button does. |
| `closeOverlay` | ui/overlay.js:129 | hides the help overlay. |
| `closePairs` | draw/shapers.js:419 | every pair of points closer together than minDist, as [i, j] with i less than j. |
| `closeTab` | ui/figures/figuresNav.js:518 | Throws the figure away (after asking, if it has unsaved changes), stops every mouse listener that may belong to it, and shows another subtab. |
| `collect` | ui/figures/figureImage.js:237 | a nested template uses the same composed canvas coordinates as the nails. |
| `collectArms` | draw/infrastructure.js:100 | runs drawIt() with nothing drawn and returns the arms its builders recorded. |
| `collectRegistryEntries` | ui/draw/drawCategories.js:50 | every registry object that is not a template or an artifact (Phase A1), as { key, name, category, entry }. |
| `colourNameToHex` | draw/color.js:75 | a CSS colour name ("aliceblue") as its hex code, or false if the name is not known. |
| `commitArmedDrawStep` | ui/draw/drawUndo.js:102 | a redraw; if a control changed the params, a step. |
| `commitArmedStep` | ui/undo.js:155 | a control has redrawn; if the state really changed since armStep, the armed copy becomes a step. |
| `commitArmedUndo` | ui/figures/figureUndo.js:119 | a control has changed the figure; the armed copy becomes a step. |
| `compareFigures` | ui/figures/figureCompare.js:90 | opens the comparison of the figure in tabId with another drawing. |
| `comparePoints` | draw/drawUtilities.js:826 | true when two points are the same to two decimal places. |
| `computeHelpPathFromParts` | ui/helpTree.js:223 | Builds the canonical help file path for a leaf. |
| `consumeLaunchIfForDraw` | ui/draw/draw.js:185 | the waiting launch request (from Home or Figures) if it is for the Draw tab, cleared once read; null otherwise. |
| `consumeLaunchIfForFigures` | ui/figures/figures.js:216 | If Home launched this tab for a saved figure, clears the launch request and opens the figure. |
| `containerBoxPoints` | ui/figures/figureContainers.js:98 | derive attachment positions from the outer bounds without exposing child handles. |
| `containerPath` | ui/figures/figureLayerPanel.js:395 | the path from the figure down to the container being edited, as a row of names above the controls ("Figure › Inner"). |
| `containerStub` | ui/figures/figureContainers.js:70 | The instance kept beside a container layer. |
| `convertParabPtsToLines` | draw/drawUtilities.js:99 | each parabola given as 3 or 4 points turned into its two lines (a 3-point corner has its middle point doubled). |
| `convertRectangleToPolygon` | ui/figures/figureLayers.js:795 | 18 December (one-way): a rectangle whose Rectangular box is unticked becomes a polygon with its four corners. |
| `coords` | ui/figures/figurePointer.js:207 | Where a mouse event is, in canvas pixels (the canvas may be shown larger or smaller than its own size). |
| `copyActiveDrawObject` | ui/draw/drawActions.js:95 | opens a copy of the open object in a new subtab, with the same settings (Copy Object). |
| `copyBuildDocs` | node/copyBuildDocs.mjs:151 | empty help/BuildDocs and fill it again from docs/. |
| `copyFigureTab` | ui/figures/figuresSave.js:395 | Duplicate Figure (Figures Commands panel): opens a copy of the figure in a new, anonymous subtab, as a new figure would be: named "Untitled N" (nextUntitledN... |
| `copyFrom` | ui/undo.js:88 | the book's copy, or null (reported) if it cannot be made. |
| `copyMaps` | ui/figures/figureRepeat.js:35 | the maps { a, b, c, d, e, f } (canvas space) that put the copies where they go. |
| `copyOneLayer` | ui/figures/figureLayers.js:629 | the copy of layer index, pushed on top of the figure with its own green points; returns the new layer's number. |
| `corner` | draw/connectors.js:78 | the curve stitch most used in the ideabook. |
| `cornerAt` | ui/figures/figureCentroid.js:391 | the index of the box corner within reach of (x, y), or -1. |
| `cornerPartners` | ui/figures/figureWelds.js:174 | A Parabola's two corner handles (line1_pt2 and line2_pt1, say) are two separate fields, independent by default (Phase 7's "fan/bowtie" finding): they only st... |
| `countStatusItems` | node/maintain_manifests.mjs:483 | Counts entries in an array that have a defined status property. |
| `crc32` | ui/figures/figureImage.js:277 | the checksum PNG chunks carry. |
| `createArms` | draw/drawRegular.js:67 | the points along each line (the arms that get stitched), each trimmed by the truncate and shorten settings. |
| `createEmptyFigure` | ui/figures/figureModel.js:119 | A new, empty figure. |
| `createFigure` | node/createFigureService.mjs:34 | writes a new figure file from a figure name, a category (made if new) and its objects. |
| `createGalleryPatternPng` | ui/draw/drawExport.js:53 | UI worker for "Create PNG" (Draw tab). |
| `createLinesFromNodesMiddle` | draw/drawRegular.js:78 | a line from the middle to each node: the spokes of a star. |
| `createLinesFromNodesOuter` | draw/drawRegular.js:87 | a line from each node to the next, round the ring: the sides of a polygon. |
| `createMenuItem` | ui/menuManager.js:77 | one menu item. |
| `createNewCategory` | node/createFigureService.mjs:125 | Branch B — executed before Branch A when isNewCategory is true. |
| `createNodes` | draw/createNodes.js:30 | the points (nodes) round an object's ellipse or circle, from its settings: how many, rotation, x and y scale, spacing bias and jitter. |
| `createOrJoinWeld` | ui/figures/figureWeldModel.js:67 | Joins the two points into one weld group, merging their groups if each already had one. |
| `createParabs` | draw/drawRegular.js:104 | Creates an array of parabolas by stitching together corresponding arms from two arrays. |
| `createPatternFromActiveDrawObject` | ui/draw/drawActions.js:61 | writes the open Draw object, with its present settings, as a pattern script (Save as Pattern). |
| `createPatternScript` | ui/draw/drawExport.js:119 | UI worker for Draw command "Create Pattern". |
| `createPatternScriptTextFromDrawRegistry` | ui/draw/drawExport.js:228 | Produces a Patterns-style script file: Example: export function runPattern() { const s = {...} |
| `createPatternThumbnail` | ui/patterns/patternsActions.js:30 | saves the canvas as the pattern's thumbnail picture. |
| `createPngFromActiveDrawObject` | ui/draw/drawActions.js:35 | saves the canvas as a PNG in the Gallery (Save as PNG). |
| `createPrintNodes` | draw/drawUtilities.js:70 | CREATE PRINT NODES |
| `crossHair` | draw/drawUnicorns.js:9 | a grey cross 40 pixels wide over each point, to mark it. |
| `crossingMarksStale` | ui/figures/figureMagic.js:142 | True when the marks kept for this figure no longer match it, so a redraw on the mouse's release has something to show. |
| `crossingOf` | draw/intersections.js:58 | where segment p1-p2 crosses segment p3-p4, as { x, y, ua, ub } (ua and ub: how far along each, 0 to 1), or null. |
| `crossingPair` | ui/figures/figureMagic.js:156 | The two lines that cross at this crossing, as the arm and the fraction along it where each meets it: [{ layer, arm, f, x, y }, ...]. |
| `crowdedNails` | ui/figures/figureImage.js:127 | the places in the list of the nails that have another within `limit` (the same units as the nails). |
| `currentView` | ui/canvasView.js:55 | the view of the tab now showing, made at the fitted size if it has none yet. |
| `curveLoop` | draw/fourierCurves.js:49 | n points of the chosen curve, centred on 0, 0 and about 1 across. |
| `curvePointOfLayer` | ui/figures/figureCurvePivot.js:35 | the one curve point that the layer is welded to, or null. |
| `curveTable` | draw/densityPlot.js:137 | The curve placed on the canvas: the unit curve is made size pixels big and centred on (centreX, centreY), turned so up is up on the screen. |
| `deactivateCentroid` | ui/figures/figureCentroid.js:735 | Removes all four listeners with one abort. |
| `deactivateFigureInput` | ui/figures/figurePointer.js:909 | removes every listener with one abort, and the plus. |
| `deactivateUndoKeys` | ui/figures/figureUndo.js:192 | retain the tab teardown hook for the shared undo keyboard handler. |
| `debugLog` | ui/debugLog.js:38 | queue a diagnostic and evaluate lazy messages only when logging is enabled. |
| `debugLogOn` | ui/debugLog.js:27 | check whether the session is collecting diagnostics. |
| `declaredElement` | ui/uiUtilities.js:38 | the element declared in index.html with this id (one of DECLARED), emptied, and put back at the end of host if it is not already in it (where a new one used ... |
| `declaresWhole` | ui/figures/figureWeldMove.js:791 | the object has its own rule in WHOLE_RULE. |
| `decodeBase64` | node/serviceFileHelpers.mjs:151 | the bytes of base64 text. |
| `decodeEntities` | node/homeListRequests.mjs:74 | the few HTML entities a title is likely to hold. |
| `deflectPoint` | draw/drawUtilities.js:696 | the point distance away from origin in the direction angle (radians). |
| `deleteActiveSecondaryObject` | ui/draw/drawActions.js:302 | deletes the open saved-settings object for good, after asking: its file, picture and list entry. |
| `deleteLayer` | ui/figures/figureLayers.js:666 | Deletes the active layer. |
| `deleteLogFiles` | node/logAndEditorRequests.mjs:92 | TASK: deleteLogFiles (9 December 2026) Deletes log files the person has agreed to delete (Show Logs offers the ones older than Settings > Housekeeping > Keep... |
| `deletePoint` | ui/figures/figurePoints.js:344 | Removes the point. |
| `deleteSecondary` | ui/secondaryObjects.js:57 | Deletes a secondary object for good: its file, its picture and its manifest entry (no archive copy). |
| `deleteSecondaryObject` | node/secondaryRequests.mjs:186 | TASK: deleteSecondaryObject  (30 November 2026) Deletes one saved setting for good: its JSON file, its thumbnail (images/thumb_<name>.png) and its manifest e... |
| `deleteSelected` | ui/figures/figurePointer.js:540 | Delete on a selected green point or weld. |
| `deleteTab` | ui/draw/drawNav.js:188 | closes an object's subtab and shows its neighbour. |
| `densityControls` | draw/densityPlot.js:285 | The controls every density script has: k, size, how many samples, how the counts become colours, and whether to show the curve itself. |
| `densityCounts` | draw/densityPlot.js:155 | The density plot: a count for each pixel (a Uint32Array, row by row, width * height long). |
| `densityParams` | draw/densityPlot.js:302 | The starting values for those controls, with k as the script wants it. |
| `densitySettings` | draw/densityPlot.js:312 | The shared settings as numbers, from the script's params (the sliders may hand over text). |
| `deriveHomeOriginFromPath` | ui/home/homeResults.js:190 | which tab an item belongs to, from its path (Patterns, Gallery, Utilities, Figures). |
| `destroyHelpJsTree` | ui/helpTree.js:47 | Destroys any existing jsTree instance and unhooks events. |
| `dialogState` | ui/figures/figureSaveDialog.js:39 | the dialog's entry in uiState. |
| `disableAllNextPrevOverlays` | ui/nextPrevOverlay.js:147 | Exists for API symmetry and future expansion. |
| `disableNextPrevOverlay` | ui/nextPrevOverlay.js:131 | hides the Prev and Next overlay and forgets its handlers. |
| `disarmInteractor` | ui/interactor.js:146 | stops the armed interactor: removes its listeners and clears and hides the interaction canvas, so no ghost dots stay. |
| `discOnHandle` | ui/figures/figureWelds.js:567 | A point on handle h of the layer, found or made. |
| `dispatchService` | node/sketchpadService.mjs:170 | runs the request named, with its payload, through the table above. |
| `displayPoint` | draw/drawUtilities.js:137 | marks a point with a filled circle on the canvas (radius 4, red unless a colour is given); a debugging aid. |
| `displayUtilityResult` | ui/utilities/utilitiesDisplay.js:194 | shows a utility's result (HTML) in #text. |
| `dist` | ui/figures/figureSolver.js:52 | measure point separation in drawing coordinates for constraint checks. |
| `dist` | ui/figures/figureWeldMove.js:54 | the distance between two points. |
| `distanceToLine` | draw/shapers.js:280 | how far p is from the line through a and b (from a itself if a and b are the same point). |
| `dragAlongBox` | ui/figures/figurePointer.js:363 | Alt + drag on a weld that holds a point of a frame's (container's) box (item 39, Barry 22 December): the weld slides along the side it is on, to the place ne... |
| `dragFromButton` | ui/figures/figureDragInsert.js:120 | arms button so that a drag from it places the object key. |
| `dragGroup` | ui/figures/figurePointer.js:334 | A plain drag on a weld: the welded group moves with the mouse, rigidly (carryWeldedGroup). |
| `dragSpread` | ui/figures/figurePointer.js:398 | a drag of a spread handle (figureSpread.js, item 51). |
| `dragWedge` | ui/figures/figurePointer.js:451 | A press on a wedge of a break-apart Inverse Star slides the whole wedge along its bisector, as Draw's slide does: the mouse's movement is projected on the bi... |
| `drawActiveTab` | ui/draw/drawRunner.js:39 | Core execution logic for the active Draw object. |
| `drawALine` | draw/drawUtilities.js:443 | draws one Line object ({start, end}) through drawLine; a bad object is reported and skipped. |
| `drawAParab` | draw/drawRegular.js:121 | stitches the corner made by two lines (line1 start to end, then line2) and draws it. |
| `drawApartWedges` | drawRegistry/curve_stitch/inverseStar.js:175 | draws each wedge moved by its slide along its bisector. |
| `drawBook` | ui/draw/drawUndo.js:52 | the subtab's book for ui/undo.js, or null if the subtab does not hold an object (the Categories subtab). |
| `drawBoth` | ui/figures/figureCompare.js:136 | the pictures of the open figure and of the drawing chosen. |
| `drawCategories` | node/drawRegistryPaths.mjs:37 | every category folder (a folder holding at least one .js file), sorted. |
| `drawCategories` | ui/patterns/patternCategories.js:30 | the distinct, non-empty category names of the draw registry's objects, in the order they first appear. |
| `drawCentroid` | ui/figures/figureCentroid.js:422 | Clears the overlay and draws the diamond (and, when selected, the box, stem and rotation handle) of the active layer. |
| `drawCircle` | draw/drawUtilities.js:158 | a stroked circle (not filled). |
| `drawCircularParabola` | draw/drawRegular.js:270 | the whole Circular Parabola, both sets of parabolas; or, given a sector (0 to numNodes - 1), only that wedge: its own rim arc and the two sets of parabolas t... |
| `drawContainerBox` | ui/figures/figureContainers.js:201 | (18 December) The dashed box round a container's contents, always shown, dimmed. |
| `drawContainerLayer` | ui/figures/figureContainers.js:167 | Draws the contents of the container at layer index of the figure in tabState. |
| `drawCrossingMarks` | ui/figures/figureMagic.js:264 | The crossing marks of the chosen layer, on the main canvas: a ring with a cross where a right-click welds, a hollow ring where it would not. |
| `drawCurveOutline` | draw/densityPlot.js:330 | The curve as 256 short lines, through drawLine, so Final mode and stepping see them. |
| `drawCycloid` | draw/drawUnicorns.js:25 | Cycloid: the ring of nodes joined by the times-table rule, numCycloids loops. |
| `drawEnd` | draw/drawEllipse.js:80 | Draws the taper-down phase at the end of the pattern. |
| `drawEulerSpiral` | draw/drawSpirals.js:25 | Example usage: const myCanvas = document.getElementById("myCanvas"); ; |
| `drawFermatSpiral` | draw/drawSpirals.js:56 | a Fermat spiral (radius grows with the square root of the angle), from scale, turns and gap. |
| `drawFigurePoints` | ui/figures/figurePoints.js:577 | Draws the green points on the main canvas: every anchored point that is in no weld (a welded one is part of its weld's disc, figureWeldMarks.js). |
| `drawFrame` | ui/draw/drawAnimate.js:81 | one frame (overrides { key: value }) into the overlay's canvas, then the open object drawn again on the shared canvas. |
| `drawGuides` | draw/drawGuides.js:67 | draws every guide the object has switched on, behind the object. |
| `drawInCircle` | draw/drawEllipse.js:189 | In Circle, which is In Ellipse with both axes set from the radius. |
| `drawInEllipse` | draw/drawEllipse.js:198 | makes the ring of nodes for the object and stitches them (renderPattern). |
| `drawingLeft` | ui/figures/figureNailPreview.js:77 | the preview x of the leftmost nail, which is also the ruler's 0: the width is measured from the leftmost nail to the rightmost. |
| `drawInnerStar` | draw/drawRegular.js:327 | a star of stitched corners between neighbouring spokes (lines from the middle to each node). |
| `drawInverseStar` | draw/drawRegular.js:341 | Inverse Star: each spoke stitched to a side of the polygon, so the curves bow outward. |
| `drawLine` | draw/drawUtilities.js:455 | the one way registry objects draw a line (see the header above for the cases it accepts, Final mode, the layer transform and stepping). |
| `drawLines` | draw/drawUtilities.js:307 | draws each Line of a list; with close, also joins the last line's end to the first line's start. |
| `drawLinesAround` | draw/drawUtilities.js:362 | PURPOSE - Draw a sequence of straight-line segments between points in ptArray, where each point i is connected to point (i + skip). |
| `drawLinesWithin` | draw/drawUtilities.js:403 | PURPOSE - Draw many straight line segments between points in an array. |
| `drawLinkedCircles` | draw/drawLinkedCircles.js:68 | draws a Linked Circles object: validates it (it throws at once on a missing part, so the fault shows in the console), then stitches the circle pairs its link... |
| `drawLogarithmicSpiral` | draw/drawSpirals.js:104 |  drawLogarithmicSpiral    r is the radius from the origin. |
| `drawManyLines` | draw/drawUtilities.js:259 | PURPOSE Draw a set of straight-line connections between points in an array, using a configurable skip pattern. |
| `drawManyParabs` | draw/drawRegular.js:116 | draws each stitched parabola of a list. |
| `drawManyParabs` | draw/drawUtilities.js:111 | draws each parabola of a list (3-point corners have their middle point doubled first). |
| `drawMysticRose` | draw/drawUnicorns.js:52 | Mystic Rose: every node joined to every other node. |
| `drawnBox` | ui/canvasView.js:139 | { left, top, right, bottom } of what is painted on the canvas, in canvas pixels, or null. |
| `drawnInfrastructure` | drawRegistry/drawRegistry.js:70 | Defaults (9 December, Barry: a definition gives only its differences). |
| `drawNodes` | draw/drawUtilities.js:210 | joins the nodes in order round the ring, the last back to the first: the outline of the shape. |
| `drawObjectCategory` | node/drawRegistryPaths.mjs:46 | the category folder holding <key>.js, or null. |
| `drawObjectDir` | node/drawRegistryPaths.mjs:56 | drawRegistry/<category>/<key>, or null if the object has no file. |
| `drawOtherHandles` | ui/figures/figureDraw.js:253 | Pale red rings on the handles of every visible layer but the chosen one (whose handles the interactor draws in full), so it shows what can be grabbed: pressi... |
| `drawPairs` | draw/drawUtilities.js:860 | draw the lines a connector returned (draw/connectors.js). |
| `drawParab` | draw/drawRegular.js:159 | PURPOSE - Build two arms from two lines and stitch them into a parabola. |
| `drawParabs` | draw/drawUtilities.js:119 | draws the stitch lines of each parabola, leaving out the last thing.truncate lines. |
| `drawParametric` | draw/drawParametrics.js:55 | The primary loop for evaluating, auto-fitting, and drawing the curve segments. |
| `drawPolar` | draw/drawParametrics.js:34 | Converts polar function definitions into Cartesian parametric functions and then hands them off to the main drawing engine. |
| `drawPreview` | ui/figures/figureNailPreview.js:113 | the ruler, the outline of the saved picture, the nails as dots and the drag handle, at the width now chosen. |
| `drawPureSpiral` | draw/drawSpirals.js:136 | an Archimedean spiral drawn as a smooth line: radius grows by spread for every radian, up to maxAngle. |
| `drawPureSpiralA` | draw/drawSpirals.js:166 | an Archimedean spiral drawn as short straight steps, 60 to a turn, gap apart, for numRotations turns. |
| `drawPureSpiralB` | draw/drawSpirals.js:193 | points along a spiral, 10 degrees apart, drawn as dots (ptsToDraw of them). |
| `drawRabbitPursuitCurve` | draw/drawPursuit.js:9 | the fox-and-rabbit pursuit curve: the fox always runs towards where the rabbit is now, and its path is drawn step by step. |
| `drawRadiate` | draw/drawUnicorns.js:65 | Radiate: lines from one point (radialPt) to evenly spaced points along a line. |
| `drawRectangle` | draw/drawRegular.js:574 | the rectangle's sides from its four corners (thing.points, in order round it), each side drawn point to point (so Final shows the points) with steps points o... |
| `drawRegistryRoot` | node/drawRegistryPaths.mjs:32 | the drawRegistry folder. |
| `drawRegularPolygon` | draw/drawRegular.js:455 | each side of the polygon stitched to the next. |
| `drawRegularPolygonCorner` | draw/drawRegular.js:471 | From each node, draw a curve-stitch parabola. |
| `drawRegularPolygonTouch` | draw/drawRegular.js:495 | a regular polygon whose stitched curves touch across the middle (an even number of sides is used). |
| `drawRuler` | ui/figures/figureNailPreview.js:84 | the ruler band: a line with a tick every quarter inch, longer at the half and the inch, and the inch numbers (every inch, or every second inch when they woul... |
| `drawSeePoints` | ui/figures/figureDraw.js:223 | See points (Barry, 7 December): every nail of every layer that can be welded (figureNails.js layersTopFirst: visible, not deleted, not the alignment grid; gu... |
| `drawsOnARing` | draw/guideKinds.js:39 | true when the object's drawing has nodes on an ellipse, the shape guides are made from. |
| `drawSpeckledRadialGradient` | draw/background.js:70 | PURPOSE Draw a “speckle field” whose density is LOW near the center and HIGH near the edges. |
| `drawSpiral` | draw/drawSpirals.js:217 | lines between points stepping round a set of containers (rings) at the given intervals: the general spiral routine used by spiral scripts. |
| `drawSpreadHandles` | ui/figures/figureSpread.js:122 | a ring at each wedge's tip, on the main canvas. |
| `drawStart` | draw/drawEllipse.js:42 | Internal Pattern Helpers (Original Logic & Comments) |
| `drawTarget` | ui/draw/drawSweep.js:135 | how the open Draw object is pictured and given a picture's values. |
| `drawTheodorusSpiral` | draw/drawSpirals.js:269 | FUNCTION TO DRAW A SINGLE TRIANGLE SEGMENT |
| `drawThumb` | ui/thumbnailSettings.js:125 | where a Draw object's thumbnail picture is. |
| `drawTriangle` | draw/drawSpirals.js:273 | FUNCTION TO DRAW A SINGLE TRIANGLE SEGMENT |
| `drawUndoMenuItems` | ui/draw/drawUndo.js:119 | the caption menu's Edit group for the subtab. |
| `drawVirtualPieces` | draw/drawVirtual.js:24 | draws each break-apart piece of a Draw object. |
| `drawWeldMarks` | ui/figures/figureWeldMarks.js:56 | One disc per weld, at its first member's spot (all of a whole weld's members are there). |
| `drawWeldRing` | ui/figures/figureWeldMarks.js:122 | the dashed ring round the handle a dragged handle would weld to if it were released now (tabState.weldRing, { x, y }, or null when it would weld to nothing). |
| `drawWithin` | draw/drawEllipse.js:62 | length = how many nodes to cover starting at `start` (not an index). |
| `duplicateLayer` | ui/figures/figureLayers.js:574 | (Build 503; for a set of layers 21 December) Copies the chosen layer, or, while a set of layers is chosen (Ctrl+click on layer numbers, tabState.groupLayers)... |
| `edgeWeight` | draw/background.js:118 | Probability and alpha both ramp UP toward edges. |
| `editArtifact` | ui/utilities/utilitiesArtifacts.js:126 | opens a built-in artifact in Figures as a new figure holding it as its layer (Barry, 9 and 12 December: built-ins are editable like the catalog ones). |
| `editCatalogTemplate` | ui/utilities/utilitiesArtifacts.js:171 | opens the template for editing in a subtab of Utilities, with the editing of a Figures tab (Build 528, item 43; the editor host is figureHost.js), and a note... |
| `editDrawObjectManifest` | ui/draw/drawCommands.js:124 | Edit Manifest for one Draw object: its title and status, as the Gallery and Patterns items have it. |
| `editFigureManifest` | ui/figures/figuresCommands.js:221 | Edit Manifest for a saved figure. |
| `editGalleryManifestItem` | ui/gallery/galleryActions.js:48 | opens Edit Manifest for the item shown (title, status). |
| `editHomeManifestItem` | ui/home/homeActions.js:20 | opens Edit Manifest for the item shown (title, status). |
| `editingSettingsHtml` | ui/figures/figuresCommands.js:263 | the Editing section of the Commands panel, filled with the current values. |
| `editManifestEntry` | node/manifestRequests.mjs:40 | Payload: { manifestPath : "/home/manifest.json" \| "/patterns/.../manifest.json" \| "/gallery/.../manifest.json" \| "/utilities/.../manifest.json", |
| `editManifestEntryInSingleFile` | node/manifestRequests.mjs:192 | Updates exactly one manifest file in place (array of entries). |
| `editorDepth` | ui/figures/figureEditors.js:103 | how many editors are open (0 for the outermost figure). |
| `editorOnScreen` | ui/figures/figureHost.js:70 | true when session tabId is the one showing. |
| `editorTabs` | ui/utilities/utilitiesNav.js:48 | one subtab for each editor session that Utilities shows (Build 528, item 43): the template being edited, with a close mark. |
| `editPatternsManifestItem` | ui/patterns/patternsActions.js:136 | opens Edit Manifest for the pattern shown (title, status). |
| `editUtilitiesManifestItem` | ui/utilities/utilitiesActions.js:21 | opens Edit Manifest for the utility shown (title, status). |
| `ellipsePoints` | draw/curves.js:132 | an ellipse of half-width r and half-height r * ratio. |
| `embeddedInstances` | ui/figures/figureContainers.js:143 | The draw instances of an embedded figure, one per layer, in layer order. |
| `emptySlot` | ui/controls/rendering/renderer.js:230 | the greyed row that keeps a Standard control's place when the object does not have it. |
| `enableNextPrevOverlay` | ui/nextPrevOverlay.js:101 | Args: spec = { targetEl: <HTMLElement>, |
| `endsOf` | ui/figures/figureBreakApart.js:223 | the handle ends of a piece as { h, x, y }: its params.points by position, or a Parabola's ends. |
| `endStepPass` | ui/draw/drawStep.js:92 | a redraw has finished; bring the slider and the readout up to date (the number of lines can change when a setting changes). |
| `ensureArray` | ui/menuManager.js:44 | value if it is an array; throws otherwise. |
| `ensureFigureThumbnail` | ui/figures/figuresSave.js:366 | A saved figure with no picture (made before icons existed, or copied in by hand) gets one when it is opened: the same picture a save writes (writeFigureThumb... |
| `ensureGalleryCacheLoaded` | ui/gallery/gallery.js:78 | reads the lists of the three Gallery areas (Ideabook, Patterns, Scripts). |
| `ensureHomeSavedState` | ui/home/home.js:74 | makes sure Home's remembered state exists, starting on Categories. |
| `ensureOverlayElement` | ui/nextPrevOverlay.js:36 | finds the Prev and Next overlay in the page, once. |
| `ensurePatternCategories` | node/writerRequests.mjs:139 | TASK: ensurePatternCategories Payload:  { categories: ["curves", "shapes", ...] }   Draw's categories Returns:  { request, status: "ok", created: [names made... |
| `ensurePatternCategoriesForDraw` | ui/patterns/patternCategories.js:43 | asks the Node service to make the Patterns folders Draw's categories need. |
| `ensurePatternCategory` | node/writerRequests.mjs:59 | Makes patterns/<name> if it is missing: the folder, its images/ folder, an empty manifest.json, and the name in patterns/directoryRegistry.json. |
| `ensurePatternDummyThumb` | node/maintain_manifests.mjs:448 | Ensures a thumbnail image exists for a pattern by copying a dummy file. |
| `ensurePatternsManifestLoaded` | ui/patterns/patterns.js:64 | reads the Patterns lists. |
| `ensureReady` | ui/menuManager.js:37 | throws if the menu manager has not been started. |
| `ensureResultsSubtab` | ui/gallery/galleryNav.js:125 | adds the Results subtab (the item being viewed) if it is not there. |
| `ensureUtilitiesCacheLoaded` | ui/utilities/utilities.js:57 | reads the Tools and Lab lists. |
| `ensureWeldNotice` | ui/figures/figurePointer.js:186 | The note's place in the caption bar, made empty if it is not there yet (figuresNav.js makes it with the caption, so it is there before the first note). |
| `enterContainer` | ui/figures/figureEditors.js:53 | opens the container at layer index for editing. |
| `envelopeMarks` | ui/figures/figureMagic.js:184 | The curve points of the chosen layer: where each stitch crosses the next stitch of the same fan, strictly inside both (ends that only touch and parallel stit... |
| `epicycloidPoints` | draw/curves.js:69 | the path of a point on a small circle rolling round the outside of a big one; lobes is how many cusps. |
| `errorStates` | ui/errorChecklist.js:48 | go through every log line in order and work out, for each different error, whether it is open or ticked. |
| `escapeAttr` | ui/editManifestDialog.js:388 | text made safe for an HTML attribute. |
| `escapeHtml` | node/copyBuildDocs.mjs:36 | text made safe to put inside HTML. |
| `escapeHtml` | ui/htmlText.js:7 | htmlText.js Text helpers for building HTML strings. |
| `evenCells` | draw/voronoiCells.js:143 | The sites and their cells: count sites scattered by the seed, then moved to their cells' centres evenness times (Lloyd's method). |
| `everyNth` | draw/shapers.js:103 | every nth point, beginning at index `start`. |
| `executeScriptToCanvas` | ui/scriptRunner.js:317 | Execute a module into the shared canvas. |
| `executeScriptToText` | ui/scriptRunner.js:399 | Executes a script module and displays its output as text in the DOM. |
| `expandSchema` | ui/controls/builders/conventions.js:137 | a new schema object (the one given is not changed). |
| `extendWithArms` | draw/drawEllipse.js:100 | Helper: optionally extend ellipse with attached arms If arm1 shares first circle point, remove overlap before concat |
| `extractBodyInnerHtml` | ui/helpTree.js:25 | Returns the HTML found BETWEEN <body> ... |
| `extractHeaderNotes` | ui/notes.js:20 | the header comment at the top of a file's text, for the Notes popup. |
| `familyOfChosen` | ui/figures/figureSpread.js:67 | the wedges a Spread change reaches: every wedge of the chosen wedge's family, whether the family or one of its wedges is chosen (Barry, 23 December). |
| `fetchJson` | ui/thumbnailMaker.js:144 | a JSON file's contents, or null if it cannot be read. |
| `figureBook` | ui/figures/figureUndo.js:82 | the figure subtab's book for ui/undo.js (see its header): the stacks live in the subtab's state, a copy is the whole figure, and putting one back rebuilds th... |
| `figureKey` | ui/figures/figureMagic.js:127 | A text that changes whenever anything a weld try depends on changes: each layer's params, transform, role and visibility, the points, the welds and the chose... |
| `figureShowing` | ui/notice.js:30 | true when Figures is the tab and a figure (not Categories) is showing. |
| `figuresPanelHtml` | ui/figures/figuresCommands.js:119 | the Commands panel for Figures: Save, Save As..., Duplicate Figure, Insert Figure... |
| `figureTabLabel` | ui/figures/figuresNav.js:346 | the text of a figure subtab: the name of the figure the tab holds (the root figure, not the container being edited inside it), then " *" while the figure has... |
| `figureThumb` | ui/thumbnailSettings.js:120 | where a figure's thumbnail picture is. |
| `fillCategories` | ui/figures/figureSaveDialog.js:90 | the category list, its New category... |
| `fillMenu` | ui/menuManager.js:161 | the items (headings, items, pull-offs) into a menu element. |
| `fillPanel` | ui/scriptHistory.js:81 | reads the script's saved versions from VS Code's history and lists them, each with Run and Compare. |
| `filterControlsByActiveGroups` | ui/controls/builders/groupFilter.js:40 | keeps only the control items whose group is switched on: a control with showsGroup decides, by its current value, whether its group's controls show. |
| `findDropTarget` | ui/figures/figureWelds.js:607 | The handle that handle h of layer layerIndex would weld to if dropped at `at` (canvas space): the nearest other handle on a visible layer within the snap rad... |
| `findHandleIndex` | ui/figures/figureWeldMove.js:90 | the index in params.points whose object-space position is pt, or -1. |
| `findHistory` | node/scriptHistoryRequests.mjs:71 | The history folder and entries for one file, or null when VS Code has none. |
| `findIntersections` | draw/intersections.js:73 | see the header. |
| `findMissingThumbnails` | ui/thumbnailMaker.js:191 | Asks for each picture file. |
| `findOriginalManifestEntryByRootedPath` | node/manifestRequests.mjs:274 | Searches ALL real manifests under: ./patterns, ./gallery, ./utilities For each entry, computes its rooted path using the same |
| `finish` | ui/figures/figureCentroid.js:376 | the geometry object, with the middles of the four sides added. |
| `finish` | ui/figures/figureSaveDialog.js:133 | hands result to the save waiting on the dialog, once, and shuts the dialog. |
| `firstShownValue` | ui/controls/widgets/rangeWidget.js:374 | the value the slider showed when this object's controls were first built. |
| `fitFor` | draw/fourierCurves.js:104 | the scale, offsetX and offsetY that fit the points in a w by h canvas inside a margin, keeping their proportions, with their bounding box centred. |
| `fitMap` | draw/drawTransform.js:344 | The map that best sends the points from[i] to to[i] (TP2: a frame's handles before and after an edit), and worst, the largest distance in pixels between wher... |
| `fitRectangle` | draw/drawRegular.js:561 | keep the four corners of a rectangle a rectangle after corner moved has been dragged (or, with square, made square). |
| `fittedScale` | ui/canvasView.js:64 | the scale at which the whole canvas fits in the space shown for it (never above 1). |
| `fittedToCanvas` | draw/fourierCurves.js:121 | the points scaled and moved by fitFor. |
| `fitView` | ui/canvasView.js:158 | the drawing as large as the space takes it, in the middle (within the zoom limits). |
| `flatten` | ui/settings.js:292 | the file's groups ({ "Drawing": { timeLimit: 3 } }) as one { key: value }. |
| `flushDebugLog` | ui/debugLog.js:51 | send accumulated diagnostic messages to the log writer. |
| `followAnchorPair` | ui/figures/figureWeldMove.js:410 | a layer held by exactly two of the solved weld points follows them with one fitted move: shift, turn and resize together (fitMap). |
| `followOrStop` | ui/figures/figureWeldMove.js:701 | the change has been made; the welds follow. |
| `forgetEmbedded` | ui/figures/figureContainers.js:134 | (19 December, worklist item 1) Drops the cached draw instances of a container's figure, so the next draw builds them from its current layers. |
| `forgetOpenError` | ui/openErrors.js:68 | an error ticked or purged. |
| `formatRebuildReportShared` | ui/rebuildSync.js:60 | a rebuild's report as text for the panel: problems first, then what was added. |
| `formatTimings` | ui/instrument.js:82 | The slowest entries first, then every entry in the order it started. |
| `fourierFiltered` | draw/shapers.js:189 | the loop rebuilt from only the harmonics with from <= \|f\| <= to. |
| `fourierSmoothed` | draw/shapers.js:214 | the same loop of points with only its lowest `keep` harmonics, so sharp corners and small wiggles go and the broad shape stays. |
| `fourierTerms` | draw/shapers.js:162 | the harmonics of a closed loop of points, by the discrete Fourier transform. |
| `fourPoints` | draw/drawUtilities.js:92 | a 3-point corner as four points, its middle point doubled; the caller's list is left alone. |
| `fractionAfterStepsChange` | ui/figures/figurePoints.js:255 | where an anchored point goes when its arm's Steps change (worklist 27), as a fraction of the arm, or null when it stays where it is. |
| `frameMates` | ui/figures/figureWeldMove.js:394 | the other layers that share a weld with this layer and are frames (sealed templates). |
| `frameSlideAt` | ui/figures/figureFrameSlide.js:68 | resolve the frame slide constraint for a handle at the proposed position. |
| `frameValues` | ui/draw/drawAnimate.js:64 | count values from "from" to "to", one per frame, each on one of the slider's steps (def: { min, max, step }) and inside its range. |
| `frameWeld` | ui/figures/figureFrameSlide.js:41 | The point on handle h of the layer, and the member of its weld that sits on a frame, when there is one. |
| `freeFileName` | node/serviceFileHelpers.mjs:120 | filename if dir has no file of that name; otherwise the first free one of name_v2.ext, name_v3.ext, ... |
| `freeStamp` | node/serviceFileHelpers.mjs:159 | base + a time stamp, with _2, _3 ... |
| `freshBoxAt` | ui/figures/figureCentroid.js:263 | the fresh template whose box outline is within reach of (x, y), or null. |
| `freshBoxes` | ui/figures/figureCentroid.js:243 | the faint boxes to show now: one per fresh template group still unchanged, as { group, corners } in canvas pixels. |
| `galleryThumb` | ui/thumbnailSettings.js:115 | where a gallery item's thumbnail picture is. |
| `geometry` | ui/figures/figureCentroid.js:286 | Where everything is, in canvas pixels, or null when there is no centroid right now (no layer, hidden, nothing drawn, Show All). |
| `getCanvasCoords` | ui/interactor.js:194 | where a mouse event is, in canvas pixels (allowing for the canvas being shown larger or smaller). |
| `getCurrentCategory` | ui/gallery/galleryState.js:48 | the category shown. |
| `getCurrentCategory` | ui/patterns/patternsState.js:33 | Getters |
| `getCurrentCategory` | ui/utilities/utilitiesState.js:40 | the Utilities category shown. |
| `getCurrentDomain` | ui/gallery/galleryState.js:46 | the Gallery area shown (Ideabook, Patterns or Scripts). |
| `getCurrentDomain` | ui/utilities/utilitiesState.js:38 | Getters |
| `getCurrentIndex` | ui/gallery/galleryState.js:51 | Setters |
| `getCurrentIndex` | ui/patterns/patternsState.js:38 | the position of the pattern shown in its category. |
| `getCurrentIndex` | ui/utilities/utilitiesState.js:44 | the position in that list. |
| `getCurrentList` | ui/gallery/galleryState.js:50 | the list being stepped through with Prev and Next. |
| `getCurrentList` | ui/utilities/utilitiesState.js:42 | the list being stepped through. |
| `getDrawCaptionMenuItems` | ui/draw/drawCommands.js:197 | Returns the menu as an array of items, one plain object each that the shared menuManager understands: { label, onClick, disabled?, tooltip? } |
| `getFiguresCaptionMenuItems` | ui/figures/figuresCommands.js:344 | Returns the menu as an array of items. |
| `getFiguresRegistry` | ui/figures/figuresState.js:45 | Getters |
| `getGalleryCache` | ui/gallery/gallery.js:92 | the three Gallery areas' lists, each as { category: [entries] }. |
| `getGalleryCache` | ui/gallery/galleryState.js:44 | Getters |
| `getGalleryCaptionMenuItems` | ui/gallery/galleryCommands.js:144 | the caption menu for a Gallery item (Help, Show Script, Edit Manifest, Archive ...). |
| `getHasRunUtility` | ui/utilities/utilitiesState.js:45 | Setters |
| `getHomeCaptionMenuItems` | ui/home/homeCommands.js:154 | the caption menu for an item opened from Home (Help, Show Script, Edit Manifest ...). |
| `getHomeManifestGrouped` | ui/home/homeState.js:30 | Getters |
| `getHomeResultsRenderToken` | ui/home/homeState.js:31 | Setters |
| `getIdsWithSecondaries` | ui/draw/drawTabState.js:35 | Getter |
| `getIDsWithSecondaries` | ui/secondaryObjects.js:88 | Returns an array of primary IDs that possess at least one secondary object. |
| `getLayerMenuItems` | ui/figures/figureLayerMenu.js:49 | the layer menu's items for the active layer of a figure tab (a heading naming the layer, then the actions). |
| `getLineEquation` | draw/drawUtilities.js:833 | the equation of the line through two points, as text ("y = mx + b", or "x = c" when vertical). |
| `getMidpointSet` | classes/linkedCircles.js:118 | Returns the predefined midpoint array for a given circle count. |
| `getMidpointSet` | classes/overlayClass.js:127 | Returns the predefined midpoint array for a given circle count. |
| `getPatternsCaptionMenuItems` | ui/patterns/patternsCommands.js:106 | the caption menu for a pattern (Help, Show Script, Script history, Edit Manifest, Archive ...). |
| `getPreviousIndex` | draw/drawUtilities.js:742 | the index before i in a ring of length items (0 wraps to the last). |
| `getPrimaryObjectsWithSecondaries` | node/secondaryRequests.mjs:250 | TASK: getPrimaryObjectsWithSecondaries |
| `getSecondaryManifest` | node/secondaryRequests.mjs:223 | TASK: getSecondaryManifest |
| `getTinyMceConfig` | ui/helpEditor.js:63 | Returns a TinyMCE init config object. |
| `getUtilitiesCache` | ui/utilities/utilities.js:67 | the Tools and Lab lists, each as { category: [entries] }. |
| `getUtilitiesCaptionMenuItems` | ui/utilities/utilitiesCommands.js:149 | the caption menu for a utility (Help, Show Script, Edit Manifest, Archive ...). |
| `greenAt` | ui/figures/figureWelds.js:142 | the nearest green point within reach of (x, y) that is not welded yet, on a shown layer, or null. |
| `greyedReason` | ui/controls/shared/helpers.js:38 | why a control with a disabledWhen rule is greyed, for its hover text (20 December, worklist item 14). |
| `groupBySpot` | ui/figures/figureImage.js:81 | Puts each point into the first group whose first point is within SAME_SPOT_PX of it, or starts a new group. |
| `groupEntriesByCategory` | ui/draw/drawCategories.js:66 | the entries grouped by category, categories and entries in alphabetical order. |
| `groupHomeEntriesByStatus` | ui/home/homeManifest.js:109 | the Home list grouped by status ({ Queue: [...], fix: [...] }). |
| `groupMembers` | ui/figures/figureCentroid.js:145 | The layers the box acts on: the chosen layer first, then any added to it with Ctrl+click (TP1), leaving out deleted, hidden or locked ones. |
| `groupOf` | ui/figures/figureModel.js:234 | the layer indices of the template group the layer belongs to (TP6: a template from the catalog is several layers with one layer.group), itself alone when it ... |
| `groupUnits` | ui/figures/figureBreakApart.js:182 | the pieces of one unit (a wedge of Inverse Star, two Parabolas) become one group (layer.group, the same set that Ctrl+click and the template groups use), so ... |
| `growingChords` | draw/connectors.js:103 | round a loop (wrap false: along an open line), point i joined to point i + skip0 + i*grow. |
| `guideEntries` | node/checkGuide.mjs:40 | the "### ids. |
| `guideKindsFor` | draw/guideKinds.js:47 | the guide kinds this object can be offered: none unless it draws on a ring; a kind the object already declares as its own control is not offered again. |
| `guideLine` | draw/drawGuides.js:61 | one grey guide line from a to b. |
| `guidesFollowing` | ui/figures/figureWedges.js:119 | the guide layers that move, turn and size with the layers `members` (Barry, 23 December): a bisector guide follows its wedge family (layer.follows, the famil... |
| `handleAt` | ui/figures/figurePointer.js:231 | The handle of the layer within the interactor's grab distance of (x, y), or -1. |
| `handleCanvasDelta` | ui/figures/figureWeldMove.js:927 | how far a handle moved on the canvas, from its object-space place before a step to after it. |
| `handleDispatch` | node/sketchpadServer.mjs:208 | DESCRIPTION Reads JSON request body, calls dispatchService(), and returns the result as JSON. |
| `handleNumber` | ui/figures/figureBreakApart.js:238 | the point number of the handle end ({ h, x, y }, object space) of a layer. |
| `handleRequest` | node/sketchpadServer.mjs:162 | DESCRIPTION Main HTTP router. |
| `handlesAtPoint` | ui/figures/figureWeldMove.js:819 | the handles of the point's object that sit at the point's spot (a Parabola's corner has two). |
| `handlesMovedWith` | ui/figures/figureWeldMove.js:158 | the handles that move with handle j. |
| `handleTabChange` | ui/setUI.js:243 | --- Tab Handling Logic --- |
| `hasBreakApart` | draw/breakApart.js:83 | check for a registered piece builder without computing any pieces. |
| `hasCentre` | draw/centre.js:17 | identify registry objects with a known centre convention. |
| `hasUnsavedChanges` | ui/figures/figureModel.js:167 | True when closing this figure subtab would lose work. |
| `hasWeldTargetNear` | ui/figures/figureWelds.js:649 | true when handle h of layer layerIndex, dropped at `at` (canvas space), would weld to something. |
| `headingText` | ui/controls/widgets/guidesWidget.js:31 | the fold's heading: the guides that are on, or "none". |
| `heightInches` | ui/figures/figureNailPreview.js:55 | the drawing's height for a width, keeping its proportions. |
| `heldElsewhere` | ui/figures/figureWeldMove.js:912 | true if the point's layer has a welded point in some other weld than the point's own. |
| `helpPanel` | ui/home/homeTickList.js:69 | the longer explanation of one item, as a block under its line. |
| `helpText` | ui/controls/rendering/renderer.js:382 | the help for one control (item 94): the script's or object's own help area first, then the line its macro carries, else nothing. |
| `hideHelp` | ui/overlay.js:117 | hides the help overlay. |
| `hideOffcanvas` | ui/offcanvas.js:95 | slides the side panel out and removes its backdrop. |
| `hidePreview` | ui/thumbnailPreview.js:35 | cancels a preview about to show, and hides the one showing. |
| `historyRoot` | node/scriptHistoryRequests.mjs:41 | The folder VS Code keeps its local history in, on this computer. |
| `holdSteps` | ui/undo.js:169 | runs fn with steps switched off, so a compound action is one step. |
| `holdUndo` | ui/figures/figureUndo.js:125 | runs fn with steps switched off, so a compound action is one step. |
| `hostOf` | ui/figures/figureHost.js:47 | which tab shows this session. |
| `hypocycloidPoint` | draw/densityPlot.js:82 | a function for the hypocycloid with that many cusps (a circle of radius 1 rolling inside a circle of radius cusps), shrunk to fit in the unit circle. |
| `hypocycloidPoints` | draw/curves.js:79 | a small circle rolling round the inside of a big one; cusps is how many points the star has (3 a deltoid, 4 an astroid). |
| `ideabookHasScript` | ui/gallery/galleryResults.js:313 | True if the image has a hint script. |
| `ideabookScriptName` | ui/gallery/galleryResults.js:300 | The script's file name for an image: the image's name, with the few characters the dev server will not serve in a file name (& , # ? % + ;) replaced by "_". |
| `ideabookScriptPath` | ui/gallery/galleryResults.js:305 | The app path of an image's hint script (it may not exist). |
| `idsOfLine` | ui/home/homeChecklist.js:120 | the ids in the last parentheses of a line, "(BR2, UI9)" giving ["BR2", "UI9"]; none if the line does not end in parentheses. |
| `inchesToPixels` | ui/utilities/utilitiesSettings.js:35 | "Inches to Pixels (300 DPI)", a number box for inches, and the pixels beside it. |
| `includedLayers` | ui/figures/figureImage.js:70 | The layers whose nails go into the image, by index. |
| `incrementHomeResultsRenderToken` | ui/home/homeState.js:40 | counts one more render, so a slow earlier one can tell it is out of date. |
| `indicesAt` | ui/figures/figureWeldMove.js:129 | the indices of every handle sitting at a spot (a corner shared by two arms is two handles at one spot). |
| `initCanvasLayers` | ui/canvasLayerManager.js:118 | Registers the four canvas overlay layers from the DOM. |
| `initDrawTab` | ui/draw/draw.js:104 | starts the Draw tab (fresh, or restored after a rebuild): finds saved settings, builds the subtabs and shows the categories or the open object. |
| `initFiguresTab` | ui/figures/figures.js:139 | Called every time the Figures tab is shown. |
| `initGalleryTab` | ui/gallery/gallery.js:105 | starts the Gallery tab: reads the lists and builds the subtabs and the first view. |
| `initHelpJsTree` | ui/helpTree.js:262 | Initializes (or re-initializes) jsTree in the left pane. |
| `initHomeTab` | ui/home/home.js:95 | starts the Home tab: subtabs, caption, the alert bar and the Home list. |
| `initMenuManager` | ui/menuManager.js:32 | marks the menu manager ready. |
| `initOverlay` | ui/overlay.js:69 | --  CALL ONCE IN onDomContentLoaded() |
| `initPatternsTab` | ui/patterns/patterns.js:73 | starts the Patterns tab: reads the lists and builds the subtabs and the categories view. |
| `initTab` | ui/setUI.js:119 | clears the page and starts a tab (restored true after a rebuild). |
| `initUtilityTab` | ui/utilities/utilities.js:79 | starts the Utilities tab: reads the lists and builds the subtabs and the first view. |
| `inline` | node/copyBuildDocs.mjs:43 | the marks inside one line of text: `code`, **bold**, *italic*, [text](link). |
| `insertableGroups` | ui/figures/figureLayers.js:154 | The insertable objects in groups, for the Insert ... |
| `insertCatalogTemplate` | ui/figures/figureTemplateCatalog.js:107 | Copies the template's layers, points and welds into the figure as one template group (see the header). |
| `insertContainer` | ui/figures/figureLayers.js:271 | (17 December, stage 3) Puts a copy of a whole figure in as one container layer (Barry, 17 December: a copy, embedded in the figure file). |
| `insertGroups` | ui/figures/figureInsertPanel.js:116 | the objects in the order the panel shows them: Shapes, Curves, then the rest, each group A to Z (listInsertableObjects already sorts by name). |
| `insertLayer` | ui/figures/figureLayers.js:188 | Appends a new layer at the top of the stack with the object's default parameters, makes it active, and redraws. |
| `insertSavedFigure` | ui/figures/figureInsertFigure.js:85 | fetches a saved figure file and inserts a copy of it as a container. |
| `insertSetting` | ui/figures/figureInsertPanel.js:107 | a new layer of the object with a copy of the saved settings laid over its defaults. |
| `insertTemplate` | ui/figures/figureTemplates.js:232 | choice is a value from TEMPLATE_CHOICES. |
| `inside` | draw/shapers.js:304 | only the points inside the shape (nails within a boundary, or a pattern trimmed to a frame). |
| `insideBox` | ui/figures/figurePointer.js:608 | true when point p is inside the four-cornered box (corners in order round it). |
| `installCanvasView` | ui/canvasView.js:191 | wires the zoom buttons, the wheel and space-drag panning, once at start-up. |
| `installControlResize` | ui/controlResize.js:52 | reads the kept width and wires the strip's drag and double-click. |
| `inverseStarParabolas` | draw/drawRegular.js:402 | The parabolas drawInverseStar draws, as data instead of pixels (Break apart, v1-finish item 7), in the same shape as regularPolygonParabolas(). |
| `inverseTransform` | draw/drawTransform.js:131 | The object point that the transform sends to canvas point (x, y). |
| `isAnimatedSource` | ui/thumbnailMaker.js:52 | whether a script's text uses a timer to animate. |
| `isBent` | draw/infrastructure.js:49 | true when the thing's lineTransform bends its lines (ptsOnLine in drawUtilities.js), so the points on a line are not on the straight run between its ends. |
| `isBoxLike` | ui/figures/figureWeldMove.js:452 | a point a container holds on its outside, for welds: a box point, or an end of a wedge (item 38). |
| `isClosed` | ui/figures/figureNails.js:71 | true for a ring, whose last point is its first. |
| `isErrorNote` | ui/figures/figurePointer.js:160 | (no comment) |
| `isExperiment` | ui/draw/drawNotes.js:45 | true if the object is in Draw's Experiment subtab. |
| `isFrame` | ui/figures/figureWeldMove.js:79 | a template (weld template) is a frame. |
| `isHtmlFile` | node/generateHelpManifest.mjs:52 | true for a .html file name. |
| `isImagePath` | ui/home/homeResults.js:182 | true for a picture file (png, jpg, jpeg, webp, gif). |
| `isInside` | draw/shapers.js:290 | is point p inside the closed shape whose corners are given in order? (The even-odd rule: count how many edges a line from p to the right crosses; odd means i... |
| `isInside` | node/safePaths.mjs:73 | True when targetAbs is rootAbs itself or somewhere below it. |
| `isJsPath` | ui/home/homeResults.js:176 | Path type utilities |
| `isMidpoint` | ui/draw/drawPlace.js:52 | true when handle i lies halfway between two other handles. |
| `isNumber` | ui/figures/figureModel.js:372 | true for a finite number (not NaN, not Infinity). |
| `isRecord` | ui/figures/figureModel.js:367 | true for a plain object (not null and not a list). |
| `isRegistryEntry` | ui/draw/drawInstance.js:25 | drawInstance.js Private copies of Draw registry objects Each object in window.drawRegistry is one shared copy. |
| `isRequestAllowed` | node/sketchpadServer.mjs:82 | true when a request comes from Sketchpad's own page (or from this computer with no Origin), and names this service as its host. |
| `isSavedFigure` | ui/figures/figuresSave.js:383 | True when this figure has been saved or opened from a file, so a file for it exists (until Archive moves it away). |
| `isScript` | ui/scriptRedraw.js:33 | whether the runner has run this scriptInfo. |
| `isSealedTemplate` | ui/figures/figureSealedControls.js:52 | true when the layer is a sealed template or a container (a container is sealed from outside, 17 December): it gets the three sliders in place of its own cont... |
| `isShown` | ui/visibility.js:63 | what the state says about the element with this id (true when nothing is recorded). |
| `isSkippableDir` | node/generateHelpManifest.mjs:57 | folders never scanned (node_modules, .git). |
| `isTemplate` | ui/figures/figureTemplates.js:202 | true for a template object. |
| `isTemplateLayer` | ui/figures/figureModel.js:242 | recognise template roles independently of the layer's visibility. |
| `itemId` | ui/categories.js:331 | an item's lasting id, for Recent: its badge key (its file), else its category and name. |
| `itemOfLine` | ui/openErrors.js:47 | the item recorded in an error-log line ("; item draw:cycloid" inside the bracket at its end), or null. |
| `itemsOf` | node/libraryIndex.mjs:84 | the items of one category folder, as list entries. |
| `joinWithinObject` | ui/figures/figureWelds.js:257 | S39 (Barry, 6 December: joining two points of the same object is true for all objects). |
| `keepScroll` | ui/uiUtilities.js:105 | Keeps a long view's reading place (2026-12-04). |
| `kindOf` | ui/figures/figureHost.js:41 | the kind entry for this session's library, or null when it is an ordinary figure. |
| `labelText` | ui/controls/shared/helpers.js:69 | a control's label as shown beside it, ending in one colon (Barry, 9 December: the source labels carry none; a label that already ends in a colon or a questio... |
| `launchDetached` | node/logAndEditorRequests.mjs:231 | Starts a command detached from this service. |
| `launchTabViaSetUI` | ui/home/homeNav.js:349 | switches to another main tab (used to open an item there). |
| `layerLabel` | ui/figures/figureModel.js:262 | choose the displayed layer number or template letter. |
| `layerName` | ui/figures/figureModel.js:272 | the name the layer strip shows beside a layer's number: its own name, a container's figure name, its group's name, its title, else its Draw object's name or ... |
| `layersOfSet` | ui/figures/figureLayers.js:618 | the layers added to the chosen one with Ctrl+click, in layer order, leaving out a template (it never joins a set) and a deleted layer. |
| `layersTopFirst` | ui/figures/figureNails.js:51 | The layer indices to search, top first (see the header). |
| `layerTransform` | ui/figures/figurePoints.js:224 | The transform of layer number i of the figure, or null. |
| `layoutCanvasView` | ui/canvasView.js:77 | puts the current tab's zoom and position on the canvas stack. |
| `leaveContainer` | ui/figures/figureEditors.js:81 | closes the innermost editor. |
| `leaveUtilitiesEditor` | ui/figures/figureHost.js:108 | while a Utilities session is the active subtab of uiState.figures, Figures' own code reads it there. |
| `lemniscatePoint` | draw/densityPlot.js:95 | the lemniscate of Bernoulli (a figure eight lying on its side), reaching 1 on the x axis. |
| `letterName` | ui/figures/figureModel.js:247 | convert a template index to its alphabetic layer label. |
| `libraryOf` | ui/figures/figuresSave.js:93 | where this figure's file lives: "templates" for one opened from the template catalog (TP10), else "figures". |
| `limaconPoints` | draw/curves.js:102 | r = (1 + loop cos t) / (1 + loop). |
| `lineArm` | draw/infrastructure.js:73 | the arm for a line and the points put on it (before any trim): straight from end to end, or the points themselves when the line is bent; from..to is what the... |
| `linearOf` | draw/drawTransform.js:212 | The turn, size and stretch of a transform as four numbers (see the header). |
| `lineChoices` | ui/figures/figurePointer.js:293 | The lines point n can slide along, each with the nail it is on: [{ layer, arm, i, n }], n being the member on that line. |
| `lineDiff` | ui/scriptHistory.js:45 | The lines of both texts in order, each marked as kept (" "), removed ("-") or added ("+"). |
| `linePoints` | draw/shapers.js:64 | steps+1 points evenly spaced from a to b, both ends included. |
| `linesNear` | ui/figures/figureNails.js:128 | For a right-click weld: every usable layer one of whose lines passes within radius of (x, y), top first, each with its nearest such line: [{ layer, arm, d }]. |
| `lineSpan` | ui/scriptHistory.js:206 | one line of a comparison, in a colour. |
| `lissajousPoints` | draw/curves.js:60 | x = sin(a t + phase), y = sin(b t). |
| `listFilesByExt` | node/maintain_manifests.mjs:463 | Lists files in a directory that match a specific extension, with exclusion support. |
| `listHelpTopics` | node/homeListRequests.mjs:51 | TASK: listHelpTopics The topics in one help folder, for Home > Help (ui/home/homeHelp.js): every .html file under help/<folder>, with the title from its <title> |
| `listHomeItems` | node/libraryIndex.mjs:139 | the request (see the header above). |
| `listIdeabookScripts` | node/scriptHistoryRequests.mjs:141 | TASK: listIdeabookScripts The hint scripts of one Ideabook category: the .js files in gallery/Ideabook/<category>/scripts/. |
| `listImageFiles` | node/maintain_manifests.mjs:471 | Lists image files in a directory based on standard web extensions. |
| `listInsertableObjects` | ui/figures/figureLayers.js:132 | Registry objects for the Insert pulldown: [{ key, name }], sorted by name. |
| `listLibrary` | node/libraryIndex.mjs:104 | the request. |
| `listLogFiles` | node/logAndEditorRequests.mjs:36 | TASK: listLogFiles DESCRIPTION Returns newest N log files from ./utilities/logfiles. |
| `listScriptHistory` | node/scriptHistoryRequests.mjs:100 | TASK: listScriptHistory Payload:  { path: "/patterns/circles/circle.js" } Returns:  { request, status: "ok", root, found, versions: [ { id, timestamp, iso, s... |
| `listSecondaries` | ui/secondaryObjects.js:73 | Returns the manifest array for a given primary ID. |
| `listThumbnailTargets` | ui/thumbnailMaker.js:73 | every item that should have a thumbnail, in the sets chosen (Patterns, Gallery, Draw, Figures). |
| `loadDrawNotes` | ui/draw/drawNotes.js:32 | reads every Draw category's manifest into uiState.drawNotes. |
| `loadFiguresCategories` | ui/figures/figuresDisplay.js:55 | load the requested category view and ignore superseded responses. |
| `loadHelpHtmlIntoPane` | ui/helpTree.js:349 | Loads an HTML file and injects the <body> inner HTML into the viewer pane. |
| `loadHelpManifest` | ui/help.js:20 | the help tree (help/manifest.json), read once and kept. |
| `loadHomeManifest` | ui/home/homeManifest.js:42 | loadHomeManifest_async without waiting for it; a failure is reported. |
| `loadHomeManifest_async` | ui/home/homeManifest.js:58 | Home's manifest is a flat array at /home/manifest.json with no directoryRegistry.json. |
| `loadImage` | ui/thumbnailMaker.js:313 | a picture loaded into an Image, when it has loaded. |
| `loadOpenErrors` | ui/openErrors.js:55 | every open error from every error log, into uiState.openErrors. |
| `loadScriptModule` | ui/scriptRunner.js:115 | imports a script file as a module, fresh each time, so it runs as saved. |
| `loadScriptModuleFromText` | ui/scriptRunner.js:181 | Loads script text as a module, as if it were the file at path. |
| `loadSecondary` | ui/secondaryObjects.js:98 | Fetches the JSON content of a secondary object. |
| `loadSecondaryObjectInTab` | ui/draw/drawNav.js:389 | reads one saved setting and opens it in a subtab as a copy of its object with those settings. |
| `loadSettings` | ui/settings.js:211 | reads utilities/settings.json (Node service) into uiState.settings and applies them. |
| `loadTemplateCatalog` | ui/figures/figureTemplateCatalog.js:61 | [{ title, path }] }] The catalog's categories (its folders) and the templates in each, as the Node service lists them (node/libraryIndex.mjs). |
| `loadThumbnailSettings` | ui/thumbnailSettings.js:45 | Called once when this file loads (below). |
| `logState` | ui/figures/figureWeldMove.js:60 | the layers and the weld points, for the Log checkbox (ui/debugLog.js). |
| `lostWeldSentence` | ui/figures/figurePoints.js:552 | what a weld losing point n says: the layer whose point is gone, and the layers it was welded to, each by its number (or letter) and name. |
| `macroProblem` | ui/controls/builders/conventions.js:93 | why the changed macro cannot be used, or "" when it can. |
| `madeLine` | ui/draw/drawExport.js:199 | "Made: 6 December 2026, 18:42", the day and time a generated script was written, local time. |
| `magicDivisions` | ui/figures/figurePoints.js:383 | the object's divisions setting, or 1 for none. |
| `magicSpot` | ui/figures/figurePoints.js:441 | where a magic point is now, in canvas space, or null if its side is gone. |
| `magicTargets` | ui/figures/figureWeldMove.js:309 | a drag on a magic point translates its side: the side's two corners move by the drag, so the side keeps its length and angle (19 December, worklist item 1). |
| `main` | node/check_ports.mjs:23 | checks that ports 5173 (Vite) and 5174 (the Node service) are free, and stops start-up with a message naming any that are in use. |
| `makeArchiveItem` | ui/menuCmds.js:154 | Returns an Archive menu item. |
| `makeBoxPointNear` | ui/figures/figureWelds.js:771 | (C-weld, 17 December) If (x, y) is within reach of a visible container's box, adds a box point at the nearest point of the box (addBoxPoint). |
| `makeDrawInstance` | ui/draw/drawInstance.js:32 | a private copy of a registry object with its own params (see the header). |
| `makeEditable` | ui/controls/widgets/rangeWidget.js:385 | double-click the slider to reset it; click the value text to type a number. |
| `makeEditManifestItem` | ui/menuCmds.js:135 | Returns an Edit Manifest menu item. |
| `makeFrame` | ui/figures/figureTemplatePanel.js:55 | one bordered frame with a heading and a button for each choice. |
| `makeHelpItem` | ui/menuCmds.js:52 | Returns a Help menu item. |
| `makeMissingPicture` | ui/thumbnailAuto.js:46 | thumbSrc  the thumbnail path the list asked for and did not find label     the item's name, shown in place of the missing picture If thumbSrc belongs to a Ga... |
| `makeNotesItem` | ui/menuCmds.js:178 | Returns a Notes menu item for a source file. |
| `makeRandom` | draw/shapers.js:317 | a small seeded random number generator (mulberry32). |
| `makeRootedPath` | node/manifestRequests.mjs:413 | an entry's file as a path from the project root ("/patterns/circles/circle.js"). |
| `makeRootedPathFromManifest` | node/maintain_manifests.mjs:405 | Converts a filesystem path from a manifest entry into a browser-rooted web path. |
| `makeScriptHistoryItem` | ui/menuCmds.js:93 | Returns a "Script history..." menu item: the versions VS Code saved of the open script, to run or compare (ui/scriptHistory.js). |
| `makeShowScriptItem` | ui/menuCmds.js:72 | Returns a Show Script menu item. |
| `makeThumbnail` | ui/thumbnailMaker.js:59 | draws one target and writes its picture. |
| `makeThumbnailItem` | ui/menuCmds.js:115 | Returns a Create Thumbnail menu item. |
| `makeTimestampForFilename` | node/serviceFileHelpers.mjs:134 | The date and time now, written so it can be part of a file name. |
| `makeWedges` | ui/figures/figureWedges.js:47 | the wedge layers for the Circular Parabola (or Multi) at layer index: one sealed container per node of each copy. |
| `manifestNodeToJsTreeNode` | ui/helpTree.js:121 | Recursive converter from manifest subtree to a jsTree node. |
| `manifestRoots` | node/safePaths.mjs:33 | the absolute paths of the folders that may hold manifests. |
| `mapAbout` | draw/drawTransform.js:278 | the map doing the four numbers L about the canvas point (cx, cy), which stays where it is:  p -> c + L (p - c). |
| `mapFromThree` | draw/drawTransform.js:309 | The one map sending the three canvas points from[0..2] to to[0..2] (TP2: a frame's corners before and after an edit). |
| `mapLayers` | ui/figures/figureCentroid.js:510 | Gives every layer in starts (a Map: layer index -> its transform at the start of the drag) the canvas map, without replacing the layer objects, so everything... |
| `mapOfTransform` | ui/figures/figureContainers.js:60 | The map of a transform: canvas point p goes to (a*x + c*y + e, b*x + d*y + f). |
| `mapPoint` | draw/drawTransform.js:397 | the point as drawn, using the transform of the layer being drawn (drawState.transform). |
| `mapTabIdToKey` | ui/setUI.js:70 | a tab button's id as the tab's name ("draw-tab" gives "draw"). |
| `mapTransform` | draw/drawTransform.js:234 | The layer's transform after the canvas map (header): first the layer's own transform, then the map. |
| `mapVector` | ui/figures/figureSpread.js:41 | a vector in a layer's own coordinates as a vector on the canvas (its transform without the move). |
| `marginInches` | ui/figures/figureNailPreview.js:49 | the white margin round the nails in the saved picture, in inches. |
| `markChosen` | ui/controls/widgets/accordionWidget.js:230 | marks each row whose item says it is the current choice (class is-chosen; the tick comes from the style sheet). |
| `markdownToHtml` | node/copyBuildDocs.mjs:65 | a Markdown document as the HTML of a page body. |
| `markFarthest` | draw/shapers.js:264 | the working part of simplified. |
| `markFreshTemplate` | ui/figures/figureCentroid.js:217 | Fresh templates (item 41, Barry 22 December) A template just inserted shows a faint dashed box around it, like a container's. |
| `markListsForRedraw` | ui/thumbnailSettings.js:94 | Each tab that lists its items with pictures builds its list again the next time it is opened (the same needsUpdate flag a manifest rebuild uses). |
| `markNail` | ui/figures/figurePointer.js:591 | a click on a nail: a green point there (or the one already there), selected, and its layer chosen. |
| `markSelectedThumbnail` | ui/thumbnails.js:7 | thumbnails.js Thumbnail grids (draw, mark the selected one) and making a cropped canvas thumbnail. |
| `markTabClean` | ui/draw/drawNav.js:271 | clears a subtab's changed mark. |
| `markTabDirty` | ui/draw/drawNav.js:251 | marks a subtab as changed since it was opened (a mark on its label). |
| `measureParametricBounds` | draw/drawParametrics.js:178 | Evaluates the curve functions across all sample points to find the mathematical min/max bounding box. |
| `memberHandle` | ui/figures/figureWeldMove.js:113 | the handle of the point's object that sits on the point, or -1. |
| `mesh` | draw/connectors.js:154 | a grid given as rows (an array of arrays of points). |
| `midpoint` | draw/drawUtilities.js:589 | the point half way between a and b. |
| `mirrored` | draw/shapers.js:144 | every point reflected across the line through a and b. |
| `move` | ui/draw/drawPlace.js:60 | every handle goes the same way. |
| `moveAlong` | ui/figures/figurePointer.js:521 | Slides the point on choice's line to nail i (slideWeldPoint), then checks that no weld which was whole has come apart; if one has, puts everything back. |
| `moveCanvasTo` | ui/scriptRunner.js:250 | attachCanvasToRegion for other files: puts the shared canvas back in a region (the Gallery's hint-script overlay returns it to #sketchpad when it closes). |
| `moved` | draw/shapers.js:57 | a copy of point p at (x, y). |
| `movedCorner` | draw/drawRegular.js:542 | the index of the first corner of points that is not where it was in seen, or -1 if none moved. |
| `movedCorner` | drawRegistry/shapes/polygon.js:50 | the index of the first corner that differs from its place in seen, or -1. |
| `moveDiscOnto` | ui/figures/figureWeldMove.js:976 | a right-click join moves the joining point onto the spot (x, y). |
| `moveGroup` | ui/figures/figureSealedControls.js:84 | a slider of a template group has changed. |
| `moveHandle` | ui/interactor.js:222 | The one place a handle is moved, by drag or by arrow key. |
| `movesAsWhole` | ui/figures/figureWeldMove.js:775 | when a drag on a weld moves this welded layer as a whole. |
| `moveSliderTo` | ui/controls/widgets/rangeWidget.js:366 | sets the slider to a shown value and lets it report the change as a drag would. |
| `moveWedgeWelded` | ui/figures/figurePointer.js:505 | moves every layer of one wedge (layer group) by dx, dy, once each. |
| `nailBox` | ui/figures/figureImage.js:148 | the box round a list of points, { minX, minY, maxX, maxY, spanX, spanY }. |
| `nailImage` | ui/figures/figureImage.js:172 | The nails drawn on a new canvas (not the page's). |
| `nailNumberOf` | ui/figures/figurePoints.js:239 | the nail number of an anchored point on its arm (the nearest). |
| `nailOf` | ui/figures/figureNails.js:65 | where nail i of an arm is, in canvas space. |
| `nailsAt` | ui/figures/figureNails.js:199 | Every arm of the layer that has a nail on the spot (x, y), with that nail: [{ arm, i }]. |
| `nailsOf` | ui/figures/figureImage.js:100 | { source: "stitch ends", nails: [{ x, y, label }] }, x and y in canvas pixels, label "". |
| `namesKey` | ui/figures/figureLayerPanel.js:418 | the key at the top of the layer strip that shows or hides the layers' names (and, with them, each row's state marks). |
| `nearestMark` | ui/figures/figureWelds.js:328 | the crossing mark nearest (x, y) within the mark size that passes the test, or null. |
| `nearestNail` | ui/figures/figureNails.js:102 | The nail of any usable layer nearest (x, y) within radius, or null: { layer, arm, i, x, y, d }, arm being the arm object. |
| `nearestNailOnArm` | ui/figures/figureNails.js:83 | The nail of this arm nearest (x, y), however far: { i, x, y, d }. |
| `nearestOnArm` | ui/figures/figurePoints.js:170 | -- the point of an arm nearest to (x, y), anywhere along it, not only at its step points. |
| `neighbours` | ui/figures/figureNails.js:151 | The nail indices either side of nail i: [before, after], either null at the end of an open line. |
| `newBounds` | draw/drawTransform.js:407 | An empty extent: every real point will be smaller than Infinity and larger than -Infinity, so the first noteBounds() call sets all four. |
| `newBoundsBox` | ui/figures/figureCentroid.js:371 | An empty box for growing (as newBounds in drawTransform.js). |
| `newCategory` | node/writerRequests.mjs:103 | create a category after checking the requested library and name. |
| `newLayerFields` | ui/figures/figureModel.js:206 | The format fields every new layer gets, beside kind, id, visible, color, params and transform (figureLayers.js insertLayer). |
| `newlyApart` | ui/figures/figureWeldModel.js:188 | true if a weld is apart now that was not apart before (see above). |
| `newTransform` | draw/drawTransform.js:95 | A fresh identity transform: no turn, no shift. |
| `nextFigureTabId` | ui/figures/figureModel.js:193 | Smallest "tab-figure-N" id not used in the tabs object. |
| `nextTemplateLetter` | ui/figures/figureModel.js:254 | The lowest letter not held by a template layer that still exists. |
| `nextUntitledName` | ui/figures/figureModel.js:178 | Smallest "Untitled N" not used by an open figure tab. |
| `nodeDispatch` | ui/nodeLayer.js:44 | DESCRIPTION Sends a dispatch request to the Node service and returns the JSON response. |
| `nodeListIdeabookScripts` | ui/nodeLayer.js:111 | The Ideabook hint scripts of one category (names without .js). |
| `nodeListLogFiles` | ui/nodeLayer.js:93 | the newest files in utilities/logfiles. |
| `nodeListScriptHistory` | ui/nodeLayer.js:105 | VS Code's saved versions of a script (node/scriptHistoryRequests.mjs). |
| `nodeReadLogFile` | ui/nodeLayer.js:99 | the text of one log file. |
| `nodeReadScriptHistoryVersion` | ui/nodeLayer.js:117 | one saved version of a script, from VS Code's history. |
| `nodeRebuildAndValidateManifests` | ui/nodeLayer.js:123 | asks the service for a complete rebuild of the manifests (Rebuild & Validate). |
| `nodeRemoveMissingManifestEntries` | ui/nodeLayer.js:129 | asks the service to drop manifest entries whose file is missing, then rebuild. |
| `normalizeGalleryEntryPath` | ui/gallery/galleryResults.js:385 | an entry's file as a path from the project root. |
| `normalizeScriptInfo` | ui/scriptRunner.js:208 | Ensure scriptInfo vocabulary consistency: - scriptInfo.parameters <-> scriptInfo.params |
| `noteArm` | draw/infrastructure.js:90 | records one arm while collectArms is running; otherwise does nothing. |
| `noteBounds` | draw/drawTransform.js:419 | include pt in drawState.bounds (object space), if the caller has asked for bounds by setting drawState.bounds. |
| `noteFan` | draw/drawUtilities.js:297 | while line ends are being collected (drawState.collect), notes that the ends from start to now came from one set of stitches (a fan). |
| `noteOpenError` | ui/openErrors.js:62 | a new error reported on the page. |
| `noteRecent` | ui/categories.js:348 | puts an opened item first in its list's Recent ids, keeping RECENT_COUNT. |
| `noteScript` | ui/scriptRedraw.js:27 | the runner says this scriptInfo belongs to a script. |
| `numberInput` | ui/controls/widgets/numberWidget.js:22 | a number box with the control's (or a slider's) min, max and step, used by Number controls and by typing a slider's value (rangeWidget.js). |
| `numbersToPoints` | draw/drawUtilities.js:789 | PURPOSE - Normalize mixed “index-or-point” inputs into actual Point objects. |
| `objectCentre` | ui/figures/figureSealedControls.js:59 | the centroid of a layer in object space, the middle of the bounds its drawing made (figureCentroid.js uses the same centre). |
| `offsetParams` | ui/figures/figureLayers.js:458 | Shifts whatever positions a registry object keeps: its points, midpoint, center or start. |
| `onDomContentLoaded` | ui/setUI.js:259 | start-up: menus, overlays, canvas layers, the registry check, the tab buttons, then the Home tab. |
| `onEscape` | ui/offcanvas.js:90 | Escape closes the side panel. |
| `onHelpTreeNodeSelected` | ui/helpTree.js:302 | jsTree selection handler. |
| `onNext` | ui/patterns/patternsDisplay.js:170 | shows the pattern after the current one (the last wraps to the first). |
| `onPrev` | ui/patterns/patternsDisplay.js:142 | shows the pattern before the current one (the first wraps to the last). |
| `onScreenEditorId` | ui/figures/figureHost.js:54 | the id of the editor session showing now, or null. |
| `onTheCanvas` | ui/figures/figurePointer.js:221 | True when the event is over the drawing canvas, not a panel or menu. |
| `onUtilityItemClick` | ui/utilities/utilitiesDisplay.js:88 | runs the utility clicked in a categories frame. |
| `open` | ui/menuManager.js:121 | shows a menu of items below an anchor element; a click on an item runs it, a click elsewhere closes the menu. |
| `openAnimatePanel` | ui/draw/drawAnimate.js:105 | Opens Animate a setting for the open Draw object. |
| `openEditManifestDialog` | ui/editManifestDialog.js:43 | Opens the shared "Edit Manifest" dialog. |
| `openErrorFor` | ui/openErrors.js:74 | the first open error naming the item, or null. |
| `openErrorItems` | ui/openErrors.js:80 | every item named by an open error, once each, in order. |
| `openErrors` | ui/errorChecklist.js:78 | the errors not yet ticked, as { key, line, count }. |
| `openFigureSweep` | ui/figures/figureSweep.js:38 | the Sweep panel for the chosen layer. |
| `openHelpEditor` | ui/overlay.js:135 | Open the help editor. |
| `openHelpEditorTinyMCE` | ui/helpEditor.js:180 | Reuses the SAME help overlay layer. |
| `openHelpHomeOverlay` | ui/help.js:53 | The one entry point for opening Help: - It opens the existing Help overlay layer. |
| `openInEditor` | node/logAndEditorRequests.mjs:181 | the request (see the header above). |
| `openInsertFigure` | ui/figures/figureInsertFigure.js:33 | the Insert Figure side panel. |
| `openInsertPanel` | ui/figures/figureInsertPanel.js:45 | the Insert an object side panel: a picture of every object, click to insert. |
| `openLayerMenu` | ui/figures/figureLayerMenu.js:228 | opens the layer menu at anchor. |
| `openNailPreview` | ui/figures/figureNailPreview.js:254 | collects the figure's nails and shows them under the ruler. |
| `openNewFigureTab` | ui/figures/figuresNav.js:488 | Creates an empty, unnamed figure in a new subtab and shows it. |
| `openOverlay` | ui/overlay.js:124 | Panel-style overlay open/close: the same help panel, given html as it is |
| `openRegistryKey` | ui/draw/drawCommands.js:37 | the registry key of the object open in Draw, or null. |
| `openSavedFigure` | ui/figures/figuresSave.js:283 | Reads the file, makes a new figure subtab for it and rebuilds the live objects. |
| `openScriptHistory` | ui/scriptHistory.js:72 | the side panel of a script's saved versions. |
| `openSettingsPanel` | ui/figures/figureInsertPanel.js:96 | a picture of each saved setting of one object; click one to insert it. |
| `openSweepPanel` | ui/draw/drawSweep.js:183 | The side panel: setting, from, to, how many, Sweep. |
| `openTemplatePanel` | ui/figures/figureTemplatePanel.js:30 | the Template... |
| `otherDrawings` | ui/figures/figureCompare.js:75 | what the open figure can be compared with: its last saved version, then every other open figure. |
| `otherLayerHandleAt` | ui/figures/figurePointer.js:246 | The first layer other than the chosen one, top first, with a handle at (x, y). |
| `outputsNails` | ui/figures/figureModel.js:344 | true when the layer's nails go into the nail image: a stitch layer that is not deleted, not design-only and not taken out of the output. |
| `outside` | draw/shapers.js:310 | only the points outside the shape (a hole left in a pattern). |
| `outwardOf` | ui/figures/figureSpread.js:55 | the wedge's outward direction on the canvas, a unit vector. |
| `ownGuideKinds` | draw/guideKinds.js:27 | the guides the object declares as its own macro controls, as [{ key, kind }]. |
| `page` | node/copyBuildDocs.mjs:144 | a complete help page around a body. |
| `pagesIn` | node/makeHelpPdf.mjs:30 | the .html files of a help folder, each { file, title }, A to Z by title. |
| `paint` | ui/figures/figureCompare.js:121 | the two pictures, the bottom one solid and the top one at the slider's strength. |
| `paintDensity` | draw/densityPlot.js:248 | Counts to colours, put on the canvas as one image. |
| `paintEmbedded` | ui/figures/figureContainers.js:225 | The layers of one embedded figure, bottom to top. |
| `pairwise` | draw/connectors.js:49 | point i of A joined to point i+offset of B. |
| `paletteTable` | draw/densityPlot.js:221 | 256 colours blended from the palette's stops, each packed as one number in the order the canvas wants (red lowest). |
| `panelMenuContext` | ui/draw/drawCommands.js:57 | the id and category the save actions need (the same two fields the caption menu passes), from the object open in Draw. |
| `para` | ui/scriptHistory.js:215 | a paragraph holding text. |
| `parametricRingArm` | drawRegistry/parametrics/parametrics.js:12 | the curve's points as one ring for Figures, at most 720 of the samples evenly spaced. |
| `parseChecklist` | ui/home/homeChecklist.js:58 | the file split into lines, and the items found among them, each { text, done, at, heading } where at is its line number and heading is the "## " heading abov... |
| `parseErrorLog` | ui/homeAlert.js:61 | The error log (errors_<date>.txt, written by appendErrorLog in node/logAndEditorRequests.mjs): every line that starts with a date is one error. |
| `parseGuide` | ui/home/homeChecklist.js:100 | the Checking guide's text as { id: { title, sections } }, one entry for each "### ID. |
| `parseMaintenanceSummary` | ui/homeAlert.js:41 | the problems listed at the top of a manifest check log. |
| `parseValueList` | ui/draw/drawSweep.js:128 | A list typed by Barry ("3, 5, 8, 13") as numbers; anything that is not a number is left out. |
| `part` | draw/shapers.js:97 | the points from index `from` up to, but not including, index `to`. |
| `pathTangent` | draw/shapers.js:331 | the unit direction the path is heading at point i, found from the points either side of it (the first and last use their one neighbour). |
| `patternsThumb` | ui/thumbnailSettings.js:110 | where a pattern's thumbnail picture is. |
| `pictureExists` | ui/thumbnailAuto.js:115 | whether a picture file is there. |
| `pictureOf` | ui/draw/drawSweep.js:151 | One picture of the open object with some settings changed (overrides is { key: value, ... |
| `pictureOf` | ui/figures/figureCompare.js:51 | a copy of the figure drawn in the temporary tab, returned as a picture (a canvas of its own). |
| `pictureOfEntry` | ui/thumbnailMaker.js:293 | draws a registry object with its defaults on the shared canvas and returns the picture as a data URL, size pixels square, with no file written (Phase A1: the... |
| `pivotAboutCurvePoint` | ui/figures/figureCurvePivot.js:54 | the handle h of the layer has just been put at the mouse. |
| `pivotWeldedLayers` | ui/figures/figureCurvePivot.js:112 | a drag of the weld disc n, the mouse now at (mouse). |
| `pixelsPerInch` | ui/figures/figureNailPreview.js:69 | how many preview canvas pixels make an inch. |
| `placeInTabs` | ui/controls/rendering/renderer.js:175 | the tab buttons and a panel for each tab (Barry, 23 December). |
| `placeIsAt` | ui/figures/figureWelds.js:341 | true when the place on a line (layer, arm, fraction f) is still where the mark is drawn. |
| `placeOf` | ui/errorReport.js:106 | The file and line an error was raised at, from the first line of its stack that names a file of ours ("ui/figures/figureDraw.js:104"). |
| `plain` | draw/infrastructure.js:42 | a point as a plain { x, y }, so a recorded arm shares nothing with the drawing. |
| `planPlace` | ui/figures/figureWeldMove.js:292 | the handle targets that put a point on the canvas spot (x, y). |
| `pointAtArcLength` | draw/drawEllipse.js:208 | Given cumulative arc-lengths (S) and corresponding points (X), returns the interpolated point at the specified arc length. |
| `pointAtLength` | ui/figures/figurePoints.js:211 | interpolate along the polyline by cumulative distance. |
| `pointByN` | ui/figures/figureWeldModel.js:43 | the figure's point with number n, or null. |
| `pointOnNail` | ui/figures/figureWelds.js:208 | the layer's point on that spot (any kind), or a new one on nail i of the arm. |
| `pointsWithCorners` | drawRegistry/shapes/polygon.js:32 | about n points round the closed outline, and every corner among them (19 December: alongCorners could step over a corner, so the drawn outline cut past the h... |
| `polygonArea` | draw/voronoiCells.js:126 | The area of a polygon (the shoelace sum), always positive. |
| `polygonPoints` | draw/curves.js:178 | a regular polygon of the given number of sides, n points spread round its sides. |
| `polyline` | draw/connectors.js:143 | each point joined to the next. |
| `polyline` | ui/figures/figureMagic.js:71 | The arm as a list of canvas points. |
| `positionMenu` | ui/menuManager.js:86 | places the menu just below the button that opened it, or to its right when opensRight is set. |
| `prepareCategoryFolder` | node/writerRequests.mjs:32 | Finds <rootDir>/<category>, makes its images/ folder if it is missing, and checks its manifest.json exists. |
| `prepareRootForSave` | ui/figures/figureEditors.js:112 | the outermost figure, ready to save. |
| `prepareSharedCanvas` | ui/thumbnailMaker.js:275 | Puts the shared canvas in #sketchpad on a white page, as running a script does. |
| `pressAt` | ui/interactor.js:279 | A press at a canvas point: grab the handle there, or clear the selection. |
| `pressInteractor` | ui/interactor.js:135 | Figures (Phase A4): a press at (x, y), canvas space, handed on from figurePointer.js after it armed another layer. |
| `preview` | ui/figures/figureNailPreview.js:43 | the preview's working state (uiState.figures.nailPreview). |
| `previewThumbnail` | ui/thumbnailPreview.js:77 | gives img its hover preview. |
| `printCircNum` | draw/drawUtilities.js:599 | a number in a small circle at pt (in Final mode it only counts, drawState.ctr). |
| `printText` | draw/drawUtilities.js:619 | text drawn at pt. |
| `printTitle` | draw/drawUtilities.js:641 | sets the drawing's title (drawState.title). |
| `probe` | node/check_ports.mjs:4 | tries to open a server on port; answers whether the port is free. |
| `processDrawRegistry` | node/maintain_manifests.mjs:341 | The Draw objects that have a status. |
| `processGalleryImages` | node/maintain_manifests.mjs:162 | Scans Ideabook and Patterns domains in the gallery for image files. |
| `processGalleryScripts` | node/maintain_manifests.mjs:132 | Scans the gallery/Scripts directory and updates local manifests. |
| `processPatterns` | node/maintain_manifests.mjs:99 | Scans the patterns directory and updates local manifest.json files. |
| `processUtilities` | node/maintain_manifests.mjs:195 | Scans Utilities/Tools and Utilities/Lab directories for script files. |
| `propagateAfterChange` | ui/figures/figureWeldMove.js:675 | after a change to the layer's welded points (a handle drag, a turn, a move), the welds follow. |
| `pruneOldLogs` | ui/logRetention.js:18 | deletes the old logs. |
| `ptsOnLine` | draw/drawUtilities.js:675 | PTSONLINE Generate equally spaced points along a line segment, using transforms stored in thing.lineTransform. |
| `ptsOnStraightLine` | draw/drawUtilities.js:684 | --- base helper: straight interpolation --- |
| `purge` | ui/errorChecklist.js:86 | write "Purged: <key>" for each key, so those errors no longer appear, even with Show all. |
| `pushStep` | ui/undo.js:105 | adds one copy to past, unless it continues the run in progress. |
| `put` | ui/visibility.js:41 | writes one element's display. |
| `putBack` | ui/draw/drawUndo.js:76 | makes the saved params the object's own and shows them. |
| `putBack` | ui/figures/figureUndo.js:141 | makes `figure` the subtab's figure and shows it, keeping the current name and category. |
| `putBack` | ui/scriptUndo.js:78 | the saved params back in the script, redrawn, sliders and handles renewed. |
| `readErrorStates` | ui/errorChecklist.js:102 | every error from every error log the service lists, read oldest first, with its state (errorStates). |
| `readJson` | node/maintain_manifests.mjs:458 | Synchronously reads and parses a JSON file. |
| `readJsonBody` | node/sketchpadServer.mjs:268 | DESCRIPTION Reads the entire request body and parses it as JSON. |
| `readJsonFileSync` | node/serviceFileHelpers.mjs:24 | Reads and parses a JSON file. |
| `readJsonQuietly` | node/libraryIndex.mjs:65 | a JSON file's contents, or the fallback if it is missing or unreadable (a broken notes file must not break a list). |
| `readLogFile` | node/logAndEditorRequests.mjs:124 | TASK: readLogFile DESCRIPTION Reads one logfile from ./utilities/logfiles and returns text. |
| `readNotesBody` | ui/home/homeNotes.js:30 | the inner HTML of the notes page's body, or null if the file cannot be read. |
| `readOpenErrors` | ui/errorChecklist.js:120 | the errors not yet ticked (for Home's alert). |
| `readQuietly` | ui/homeAlert.js:164 | A log's text, or "" if it cannot be read. |
| `readRecent` | ui/categories.js:337 | the ids kept for a list, newest first; none when nothing is kept or storage is off. |
| `readRows` | node/makeHelpTips.mjs:20 | the table rows of docs/FUNCTIONS.md as { name, where, what }. |
| `readScriptHistoryVersion` | node/scriptHistoryRequests.mjs:119 | TASK: readScriptHistoryVersion Payload:  { path, id }   id as listScriptHistory gave it Returns:  { request, status: "ok", id, timestamp, text } |
| `readSecondaryObject` | node/secondaryRequests.mjs:288 | TASK: readSecondaryObject |
| `readSettings` | node/settingsRequests.mjs:28 | the file's contents, or {} if there is none. |
| `rebuildAllManifests` | ui/rebuildSync.js:45 | The complete rebuild (Barry's rule): after anything changes a manifest -- Edit Manifest, Archive, saving a figure, Create Pattern, Create Gallery PNG -- the ... |
| `rebuildControls` | ui/controls/rendering/rebuild.js:33 | CONTROL PANEL REBUILD TRIGGER PURPOSE: Provides a self-contained rebuild mechanism for dynamic |
| `rebuildInstances` | ui/figures/figureLayers.js:419 | For a figure that was read from a file (Phase 10): makes one live object per saved layer, in the same order, the way insertLayer() makes one. |
| `recordBroken` | ui/figures/figureWeldMove.js:500 | the welds whose points are apart now (by where the points actually are, so a weld the solver left out counts too), kept as tabState.brokenKeys (weldKey) for ... |
| `rectangleCornersFromPair` | draw/drawUtilities.js:576 | the four corners of a rectangle from two opposite corners a and b and the angle of its sides (degrees). |
| `rectanglePoints` | draw/curves.js:159 | a rectangle of half-width r and half-height r * ratio, with n points spread round its sides from the top left corner. |
| `rectangleRest` | draw/drawRegular.js:529 | the two corners next to anchor corner a (index anchorIndex) of a rectangle whose corner opposite a is at moved, the sides at angle degrees. |
| `redoDraw` | ui/draw/drawUndo.js:113 | replay the next change in this Draw tab. |
| `redoFigure` | ui/figures/figureUndo.js:168 | restore the next Figure snapshot through the shared undo mechanism. |
| `redoScript` | ui/scriptUndo.js:130 | replay the next change in the script editor history. |
| `redoStep` | ui/undo.js:212 | restore the next future state and retain the current state for undo. |
| `redraw` | ui/scriptRedraw.js:51 | draws info's picture again, on a clean canvas if it is a script. |
| `redrawFigure` | ui/figures/figureDraw.js:87 | Clears the canvas and draws every visible layer, bottom to top. |
| `refill` | ui/draw/drawUndo.js:65 | puts saved's contents into params, keeping params and its arrays. |
| `refill` | ui/scriptUndo.js:67 | puts saved's contents into params, keeping params and its arrays. |
| `reflectionFileName` | ui/home/homeHelp.js:55 | a title turned into a file name: letters, digits and spaces kept, everything else dropped, spaces as underscores. |
| `reflowNotes` | ui/notes.js:73 | Header notes are hard-wrapped for the editor. |
| `refreshBadges` | ui/openErrors.js:88 | marks every card on the page whose item has an open error (class has-badge; the error goes in its hover text). |
| `refreshGalleryFromManifestEdit` | ui/gallery/galleryActions.js:121 | forgets the Gallery and Home lists and reads them again, after an edit. |
| `refreshGreyedCheckboxes` | ui/controls/widgets/checkboxWidget.js:13 | every checkbox and slider with a disabledWhen rule is greyed out or not, by its own rule, after any checkbox change and after each drag (interactor.js). |
| `refreshHomeCategoriesFromManifestEdit` | ui/home/homeManifest.js:135 | reads the Home list again after an edit and shows it. |
| `refreshInteractor` | ui/interactor.js:129 | Redraws the handles of the armed object. |
| `refreshPoints` | ui/figures/figurePoints.js:450 | recompute anchored point positions after a layer or transform changes. |
| `refreshUtilitiesFromManifestEdit` | ui/utilities/utilities.js:186 | reads the Utilities and Home lists again after an edit. |
| `refusalFor` | ui/figures/figureWelds.js:541 | why every way of making the weld failed. |
| `regenerateThumbnails` | ui/thumbnailMaker.js:161 | Makes every picture again, replacing the old ones (or only the targets handed in as onlyTargets, for "make the missing ones"). |
| `registerTemplates` | ui/figures/figureTemplates.js:193 | adds the template objects to the draw registry (for Figures only). |
| `registerUndoKeys` | ui/undo.js:248 | Says what Ctrl+Z and Ctrl+Y do while tabName is the tab showing (uiState.activeTab). |
| `registryKeyOf` | ui/draw/drawInstance.js:43 | Walks from the object to the shared copy it was made from (a copy's prototype is the shared copy), and returns that copy's registry key. |
| `regularAbout` | drawRegistry/shapes/polygon.js:87 | sides corners on a circle about the centre of points, at the mean distance of points from that centre, the first corner where points[0] is. |
| `regularCorners` | draw/curves.js:168 | the corners of a regular polygon, corners on a circle of radius r about c, the first corner at the top. |
| `regularPolygonParabolas` | draw/drawRegular.js:373 | The parts drawRegularPolygon draws, as data instead of pixels (Phase 7c, Break apart). |
| `regularPolygonPieces` | draw/drawRegular.js:427 | what Break apart returns for a drawRegularPolygon object (Regular Polygon and Pursuit): one Parabola per entry of regularPolygonParabolas(), as [{ key, param... |
| `regularPolygonSides` | draw/drawRegular.js:450 | the arms a regular polygon stitches between: one per side, an array of points each (createArms). |
| `rehydratePatternsState` | ui/patterns/patterns.js:160 | brings back the Patterns state kept in the browser session, if any. |
| `release` | ui/figures/figureDragInsert.js:99 | welds every point of the object that is sitting on a target. |
| `rememberCopy` | ui/figures/figureUndo.js:107 | pushes a copy the caller took before trying an action that may be refused (a right-click weld that would pull another weld apart), so a refused action leaves... |
| `rememberCopyStep` | ui/undo.js:137 | pushes a copy the caller took before trying an action that may be refused, so a refused action leaves no step. |
| `rememberDrawStep` | ui/draw/drawUndo.js:90 | call before a change; key as in ui/undo.js. |
| `rememberForUndo` | ui/figures/figureUndo.js:99 | Call at the start of an action, before anything changes. |
| `rememberStep` | ui/undo.js:122 | Call at the start of an action, before anything changes. |
| `removeFromWeld` | ui/figures/figureWeldModel.js:113 | Drops point n out of its weld group, dissolving the group if that leaves fewer than two members. |
| `removeMissingManifestEntries` | node/maintain_manifests.mjs:283 | the repair that goes with checkManifestEntries. |
| `renameLayerInStrip` | ui/figures/figureLayerMenu.js:194 | the layer's row in the strip becomes a text box holding its name. |
| `render` | ui/interactor.js:236 | CRITICAL SAFETY: If the interactor is disarmed, the signal is aborted. |
| `renderCategories` | ui/categories.js:70 | Render an array of category frames into the specified target container. |
| `renderDrawCategories` | ui/draw/drawCategories.js:89 | the Draw categories view: a frame per category with each object's picture or name. |
| `renderHomeCategories` | ui/home/homeNav.js:236 | the Home categories view: a frame per status. |
| `renderHomeCategoriesIfReady` | ui/home/homeNav.js:216 | shows the Home categories if the list has been read, otherwise says it is loading. |
| `renderHomeChecklist` | ui/home/homeChecklist.js:128 | read the file, show the list, and wire the changes. |
| `renderHomeErrors` | ui/home/homeErrors.js:27 | read the logs, then show the list. |
| `renderHomeHelp` | ui/home/homeHelp.js:128 | the buttons, the tree and the page pane, side by side. |
| `renderHomeImageEntryToText` | ui/home/homeResults.js:120 | shows a picture item in #text. |
| `renderHomeJsEntryToCanvas` | ui/home/homeResults.js:93 | runs a script item on the canvas. |
| `renderHomeNotes` | ui/home/homeNotes.js:39 | the Edit button and the notes as they stand. |
| `renderHomeResults` | ui/home/homeResults.js:41 | shows the item chosen on Home: a script runs on the canvas, a picture is shown. |
| `renderLayerPanel` | ui/figures/figureLayerPanel.js:63 | Layer numbers go in the gray strip left of the canvas (#figure-sidebar); a hidden layer's number is grayed and struck through. |
| `renderParameterControls` | ui/controls/rendering/renderer.js:28 | builds the controls listed in controlData into the tab's controls area (and its interface area for interface controls). |
| `renderPattern` | draw/drawEllipse.js:29 | INTERNAL EXECUTION ENGINE Consolidated logic for drawing patterns within a set of nodes. |
| `renderPatternThumbGrid` | ui/patterns/patternsDisplay.js:37 | the pictures of one Patterns category. |
| `renderRecent` | ui/categories.js:303 | the Recent heading and the cards of the items, in the left column (area is #recent). |
| `renderSubtabs` | ui/figures/figuresNav.js:109 | Rebuilds the whole bar from uiState.figures.tabs. |
| `renderTarget` | ui/thumbnailMaker.js:218 | Draws the target on the shared canvas and returns the canvas, or null when the target is skipped. |
| `renderTemplateGuides` | ui/draw/drawRunner.js:111 | Renders the dashed templateing for the active drawing's primary arm. |
| `renderThumbnailGrid` | ui/thumbnails.js:22 | a grid of pictures in a region, each running onClick when clicked. |
| `renderTickList` | ui/home/homeTickList.js:120 | fill container with the controls and the list. |
| `reportError` | ui/errorReport.js:63 | where: a few words naming what was running ("Figure layer 3 (parabola)"). |
| `reportProblems` | ui/errorReport.js:99 | For a check that finds several problems (the registry check, a figure file check): each problem text is reported as its own error. |
| `reportServerError` | node/sketchpadServer.mjs:104 | says in plain words that the service cannot start because the port is taken (a second Sketchpad is probably running), then exits so the launcher stops too in... |
| `rereadHomeList` | ui/home/homeManifest.js:99 | Forget the cached Home list and read it again; loadHomeManifest_async redraws Home > Categories if that is the view on screen. |
| `resampled` | draw/shapers.js:222 | n points spaced evenly by distance along the path the points make (corner to corner, not closed). |
| `resetActiveDrawObject` | ui/draw/drawActions.js:142 | puts the open object's settings back to its defaults (Reset Parameters). |
| `resetCanvas` | draw/drawState.js:94 | Clears the bitmap and resets the context state. |
| `resetDrawStateForScript` | draw/drawState.js:78 | Puts drawState back to its starting values before a pattern or gallery script runs, so nothing one script leaves behind reaches the next: the point list (pts... |
| `resetFigureTab` | ui/figures/figuresSave.js:427 | Throws away the changes since the last save: reads the saved file again and rebuilds the figure from it. |
| `resetGalleryState` | ui/gallery/galleryState.js:70 | forgets the area, category, list and position. |
| `resetHomeState` | ui/home/homeState.js:53 | NOTE: homeResultsRenderToken is intentionally NOT reset to 0 here -- resetting it could cause a stale in-flight render from the previous session to match the... |
| `resetPatternsState` | ui/patterns/patternsState.js:59 | Reset (used by init) |
| `resetSetting` | ui/settings.js:248 | back to the default; the setting leaves the file. |
| `resetUtilitiesState` | ui/utilities/utilitiesState.js:67 | NOTE: hasRunUtility is NOT reset -- it persists for the session to keep the Result tab visible. |
| `resize` | ui/draw/drawPlace.js:66 | the handles and the lengths grow by `factor` about the handles' middle. |
| `resolveInside` | node/safePaths.mjs:88 | Joins rootAbs and a relative path from the caller. |
| `resolveManifestPathAllowed` | node/manifestRequests.mjs:344 | DESCRIPTION Resolves a UI-provided manifest path safely and ensures it remains inside ONE of the allowed roots. |
| `restoreDrawTab` | ui/draw/draw.js:151 | shows the Draw tab again as it was left, handling a launch from Home if one is waiting. |
| `restoreGalleryTab` | ui/gallery/gallery.js:153 | shows the Gallery tab again as it was left. |
| `restoreHomeTab` | ui/home/home.js:131 | shows the Home tab again in the view it was left in. |
| `restorePatternsTab` | ui/patterns/patterns.js:117 | shows the Patterns tab again as it was left. |
| `restoreTab` | ui/setUI.js:109 | Lifecycle: Restore & Init |
| `restoreTrial` | ui/figures/figureWeldMove.js:951 | puts the figure back as trialState took it, before the next way of joining is tried. |
| `restoreUtilityTab` | ui/utilities/utilities.js:154 | shows the Utilities tab again as it was left. |
| `retryWhileBusy` | node/serviceFileHelpers.mjs:72 | On Windows a rename or delete fails for a moment when another program has the file open (VS Code, Windows Defender, the search indexer): EPERM, EBUSY or EACCES. |
| `reversed` | draw/shapers.js:89 | the same points in the opposite order. |
| `rgbToHex` | draw/color.js:47 | RGB → hex helper |
| `rideDelta` | ui/figures/figureWeldMove.js:428 | the one translation every welded point of the layer needs within the configured weld tolerance, or null for a stretch or resize. |
| `ring` | draw/curves.js:38 | n points, point i at parameter t = i/n of a full turn, from a function giving the point (as a fraction of r) for an angle t. |
| `ringCurvePoints` | draw/ringShared.js:112 | the object's points now. |
| `ringDraw` | draw/ringShared.js:138 | the outline if ticked, then the stitch lines. |
| `ringInit` | draw/ringShared.js:77 | the two handles, from the midpoint and the size, if not set yet. |
| `ringUpdate` | draw/ringShared.js:92 | keeps the handles and the size in step. |
| `rippled` | draw/fourierCurves.js:77 | the loop with a ripple added, so there is fine detail for a filter to take out or keep. |
| `rootFigureOf` | ui/figures/figureModel.js:151 | the outermost figure, with every open editor's figure written into the container it came from. |
| `rosePoint` | draw/densityPlot.js:105 | a function for the rose r = cos(petalFactor * t). |
| `rosePoints` | draw/curves.js:52 | the rose curve r = cos(k t). |
| `rotated` | draw/shapers.js:128 | every point turned about centre c by deg degrees. |
| `rotateStart` | draw/shapers.js:113 | treat the points as a closed loop and start it at index k. |
| `rotateTransformAbout` | draw/drawTransform.js:179 | Turns the whole picture by d radians about the canvas point (cx, cy). |
| `rulerLength` | ui/figures/figureNailPreview.js:62 | the ruler's length in whole inches: 24, or longer when the drawing is set wider. |
| `rulerText` | ui/figures/figureTemplates.js:308 | "Ruler: 300 px" for a ruler layer, else "". |
| `run` | ui/scriptHistory.js:160 | Runs the script at scriptPath, or text in its place; true if it ran. |
| `runDocumentTool` | ui/figures/figuresCommands.js:75 | one of the document keys of the tool row (Save, Undo, Redo, Nails; figures.js setFiguresAction), run on the figure showing when the key is pressed. |
| `runLengths` | ui/figures/figurePoints.js:202 | upTo[i] is the length of the chain of points from the first to point i; total the whole length. |
| `runManifestMaintenance` | node/maintain_manifests.mjs:43 | Main entry point for the maintenance script. |
| `runScriptByPath` | ui/scriptRunner.js:440 | runs the script at path in the given mode: stops the previous script, clears the interaction layer and the script's undo, loads the module and runs it. |
| `runSetUI` | ui/setUI.js:206 | the work of one tab switch, noting each stage so a failure can say where it stopped. |
| `runUtilityEntry` | ui/utilities/utilitiesDisplay.js:121 | loads and runs one utility script, with its caption and controls. |
| `sameFile` | node/scriptHistoryRequests.mjs:64 | Two file paths are the same file (Windows ignores case). |
| `sameGroup` | ui/figures/figurePointer.js:258 | the layer is in the chosen layer's catalog template (TP6), whose handles can all be grabbed while it is chosen. |
| `sameRun` | ui/undo.js:99 | true if a call with this key continues the run in progress. |
| `saveActiveDrawObjectAsSecondary` | ui/draw/drawActions.js:197 | Secondary Object Commands |
| `saveActiveSecondaryObject` | ui/draw/drawActions.js:238 | saves the open saved-settings object (a secondary) with its present settings. |
| `saveAsTemplate` | ui/figures/figureTemplateCatalog.js:84 | Asks for a category and a name, in the same two-line form as Save As (askSaveAs, figureSaveDialog.js; 21 December), and saves this figure into the catalog. |
| `saveAtWidth` | ui/figures/figureNailPreview.js:195 | makes the picture at the chosen width at 300 dots per inch and downloads it. |
| `savedFigureGroups` | ui/figures/figureInsertFigure.js:64 | the saved figures by category, from the figures manifests: [ { category, figures: [ { title, path, category } ] }, ... |
| `saveFigure` | node/figureFiles.mjs:65 | writes figures/<category>/<name>.json atomically; refuses to overwrite unless asked (see the header). |
| `saveFigureAs` | ui/figures/figuresSave.js:112 | Asks for a category and a name (the Save As dialog), then saves. |
| `saveFigureTab` | ui/figures/figuresSave.js:78 | Save. |
| `saveFigureTo` | ui/figures/figuresSave.js:101 | one save into a library, asking before a file of that name is replaced. |
| `saveHelpFile` | ui/helpEditor.js:264 | Writes Help HTML via Node dispatch: request: "writeHelpFile" payload: { helpPath, html } |
| `saveMacro` | ui/settings.js:257 | changes one control macro (applyMacro, which throws on numbers it cannot use) and writes the file. |
| `saveNailImage` | ui/figures/figureImage.js:310 | downloads the picture as <figure name>.png. |
| `saveSecondary` | ui/secondaryObjects.js:22 | Persists a secondary object configuration + thumbnail. |
| `saveSecondaryObject` | node/secondaryRequests.mjs:32 | TASK: saveSecondaryObject Saves one set of Draw settings (a secondary object) as JSON plus a thumbnail under drawRegistry/<category>/<primaryId>/ (drawObject... |
| `saveThumbnailAfterRun` | ui/thumbnailAuto.js:94 | Called just after a script was run and drawn for viewing. |
| `saveThumbnailSettings` | ui/thumbnailSettings.js:60 | keeps the thumbnail settings in the browser (on or off, size). |
| `saysNothing` | ui/controls/builders/conventions.js:129 | true when a control gives no widget of its own, so the table may fill it. |
| `scaled` | draw/shapers.js:137 | every point moved toward or away from centre c by factor k. |
| `scaleTransformAbout` | draw/drawTransform.js:197 | Makes the whole picture f times the size about the canvas point (cx, cy) (S41). |
| `scanDir` | node/generateHelpManifest.mjs:67 | one folder of help/ as the manifest shape: its page names, or an object of its subfolders. |
| `scriptBook` | ui/scriptUndo.js:55 | the book for ui/undo.js, or null when no such script is showing. |
| `scriptFile` | node/scriptHistoryRequests.mjs:51 | An app path ("/patterns/circles/circle.js") as a file in the repo. |
| `scriptShowing` | ui/scriptUndo.js:119 | the scriptInfo setUndoScript was last given, or null (the tests read the live params through it). |
| `scriptUndoMenuItems` | ui/scriptUndo.js:137 | the Edit group for a caption menu, or nothing when the script showing has no scriptInfo (its menu is then as before). |
| `sealedControlsInfo` | ui/figures/figureSealedControls.js:117 | the info object that buildParameterControls takes for a sealed template's three sliders. |
| `secondaryPicture` | ui/secondaryObjects.js:113 | the address of a saved setting's picture. |
| `seededRandom` | draw/voronoiCells.js:37 | A function giving a new number from 0 up to 1 on each call, the same run of numbers for the same seed (the "mulberry32" routine). |
| `selectLayer` | ui/figures/figureLayers.js:492 | Makes a layer active (a click on its number in the strip). |
| `selectPoint` | ui/figures/figurePointer.js:578 | selects a green point or weld and says so in the caption. |
| `sendCorsPreflight` | node/sketchpadServer.mjs:339 | DESCRIPTION Responds to browser CORS preflight for POST /dispatch. |
| `sendJson` | node/sketchpadServer.mjs:316 | DESCRIPTION Writes a JSON response with the given HTTP status and includes dev CORS headers for localhost UI access. |
| `sendSave` | ui/figures/figuresSave.js:167 | writes the whole figure (the outermost one, even from inside a container) to root/category/name.json through the Node service. |
| `setAccordionControl` | ui/controls/widgets/accordionWidget.js:17 | an accordion (sections that open and close) holding buttons or items, for one control. |
| `setActiveItem` | ui/categories.js:423 | Marks the clicked item as active within the rendered frame. |
| `setActiveTab` | ui/setUI.js:59 | Helpers |
| `setButtonControl` | ui/controls/widgets/buttonWidget.js:9 | Resolve the action function (fail-fast) |
| `setCaptionBar` | ui/caption.js:56 | Builds the caption bar. |
| `setCheckboxControl` | ui/controls/widgets/checkboxWidget.js:22 | a checkbox control; ticking it sets the parameter and redraws. |
| `setColorControl` | ui/controls/widgets/colorWidget.js:19 | a colour control (the browser's colour picker); a new colour sets the parameter and redraws. |
| `setCommandsButtonHandler` | ui/commandsButton.js:45 | Replaces the Commands button click handler deterministically. |
| `setCommandsButtonLabel` | ui/commandsButton.js:27 | Set the Commands button label for the active top-level tab. |
| `setCommandsPanel` | ui/commandsButton.js:78 | The Commands button opens a slide-in panel ("offcanvas", a Bootstrap term) for things that belong to the tab as a whole: Rebuild & Validate  asks the Node se... |
| `setCurrentCategory` | ui/gallery/galleryState.js:60 | records the category shown. |
| `setCurrentCategory` | ui/patterns/patternsState.js:46 | Setters |
| `setCurrentCategory` | ui/utilities/utilitiesState.js:53 | records the category shown. |
| `setCurrentDomain` | ui/gallery/galleryState.js:58 | records the Gallery area shown. |
| `setCurrentDomain` | ui/utilities/utilitiesState.js:51 | Setters |
| `setCurrentIndex` | ui/gallery/galleryState.js:63 | resetGalleryState() |
| `setCurrentIndex` | ui/patterns/patternsState.js:51 | records the position of the pattern shown. |
| `setCurrentIndex` | ui/utilities/utilitiesState.js:57 | records the position in that list. |
| `setCurrentList` | ui/gallery/galleryState.js:62 | records the list being stepped through. |
| `setCurrentList` | ui/utilities/utilitiesState.js:55 | records the list being stepped through. |
| `setDebugLog` | ui/debugLog.js:32 | enable or disable diagnostic collection for this session. |
| `setDefaultControl` | ui/controls/widgets/textWidget.js:10 | a text box (or the input type the control names), the control used when no other fits. |
| `setDrawAction` | ui/draw/drawCommands.js:299 | the Undo and Redo keys and Sweep for the open object; none on Categories or Experiment. |
| `setDrawCaption` | ui/draw/drawCommands.js:165 | Builds the full caption bar for a draw object tab. |
| `setDrawObjectNote` | node/drawNotesRequests.mjs:32 | the request (see the header). |
| `setDrawSketchpad` | ui/draw/drawRunner.js:146 | makes the item's subtab active and draws it. |
| `setDrawSubtabs` | ui/draw/drawNav.js:70 | builds the Draw subtab bar: Categories, Experiment, then a subtab for each open object. |
| `setDrawText` | ui/draw/drawCategories.js:41 | shows the Draw categories in #text. |
| `setEditButton` | ui/home/homeHelp.js:65 | Edit is open for every page but a Build Document. |
| `setExperiment` | ui/draw/drawNotes.js:50 | moves one object to Experiment, or back to Categories. |
| `setFamilySpread` | ui/figures/figureSpread.js:81 | every wedge of set takes the spread value. |
| `setFigureCategories` | node/figureFiles.mjs:127 | whether a saved figure is listed in Categories (and so can be inserted) as well as in Catalog, where every figure is (worklist 98). |
| `setFiguresAction` | ui/figures/figures.js:307 | builds the tool row, the Show group and Create Figure under the Commands button. |
| `setFiguresCaption` | ui/figures/figuresCommands.js:316 | title    - caption text (default "Figures") withMenu - true on a figure subtab: shows the "⋯" menu titleNote, titleNoteTip - a note shown after the title wit... |
| `setFiguresRegistry` | ui/figures/figuresState.js:54 | Setters |
| `setFiguresSketchpad` | ui/figures/figures.js:375 | Moves the one shared drawing canvas (window.drawCanvas, used by every tab) into this tab's #sketchpad region, unless it is already there. |
| `setFiguresSubtabs` | ui/figures/figuresNav.js:86 | Puts an empty tab bar (a Bootstrap "nav-tabs" list) into #subtabs. |
| `setFiguresText` | ui/figures/figures.js:367 | The #text region holds the category list. |
| `setGalleryCaption` | ui/gallery/galleryCommands.js:58 | the caption for the item shown: its category and title, Prev and Next, and the menu. |
| `setGuidesControl` | ui/controls/widgets/guidesWidget.js:37 | the Guides row: a closed fold of tick boxes, one per kind. |
| `setHasRunUtility` | ui/utilities/utilitiesState.js:58 | resetUtilitiesState() NOTE: hasRunUtility is NOT reset -- it persists for the session to keep the Result tab visible. |
| `setHelpBrowserDefaultPage` | ui/helpTree.js:374 | Forces the right pane to show /help/index.html every time the Help Browser overlay opens. |
| `setHiddenControl` | ui/controls/widgets/hiddenWidget.js:6 | controls/widgets/hiddenWidget.js HIDDEN WIDGET |
| `setHomeAction` | ui/home/home.js:168 | empties #action (Home has no controls). |
| `setHomeCaption` | ui/home/homeCommands.js:74 | the caption bar with just a title. |
| `setHomeCaptionForResult` | ui/home/homeCommands.js:90 | the caption for an item opened from Home: where it comes from, its title, Prev and Next, and the menu. |
| `setHomeManifestGrouped` | ui/home/homeState.js:37 | Setters |
| `setHomeSketchpad` | ui/home/home.js:175 | empties the canvas area and hides it. |
| `setHomeSubtabs` | ui/home/homeNav.js:126 | builds Home's subtab bar. |
| `setHomeText` | ui/home/home.js:158 | Region builder stubs |
| `setIdsWithSecondaries` | ui/draw/drawTabState.js:43 | Setter |
| `setInstrumenting` | ui/instrument.js:64 | turns timing on or off. |
| `setLayerVisible` | ui/figures/figureLayers.js:710 | The Show checkbox in the caption bar. |
| `setNumberControl` | ui/controls/widgets/numberWidget.js:38 | A Number control: a number box bound to its parameter. |
| `setPatternsCaption` | ui/patterns/patternsCommands.js:57 | Title rule: "{category}: {title}" |
| `setPatternsSubtabs` | ui/patterns/patternsNav.js:45 | the Patterns subtab bar: Categories, and the Pattern subtab when one is open. |
| `setPt` | draw/drawUtilities.js:848 | adds a point to drawState.pts, draws its number unless draw is false, and returns its index. |
| `setRadioControl` | ui/controls/widgets/radioWidget.js:10 | a group of radio buttons, one per option; choosing one sets the parameter and redraws. |
| `setRangeControl` | ui/controls/widgets/rangeWidget.js:206 | a slider with its minimum, maximum and current value shown. |
| `setRangeControlUnified` | ui/controls/widgets/rangeWidget.js:17 | a slider, either with a header row (rangeHeader) or the plain kind. |
| `setRangeHeaderControl` | ui/controls/widgets/rangeWidget.js:50 | DESCRIPTION Alternate range control UI: - header line: "Label: <value>" |
| `setSeePoints` | ui/figures/figuresNav.js:386 | Turns See points on or off for a figure tab (tabState.seePoints), keeps the checkbox in step, and redraws. |
| `setSelectControl` | ui/controls/widgets/selectWidget.js:10 | a drop-down list of the options; choosing one sets the parameter and redraws. |
| `setShown` | ui/visibility.js:47 | records whether the element with this id shows, then shows or hides it. |
| `setSliderShown` | ui/figures/figureSealedControls.js:69 | shows a translate value on its slider and readout after a turn or size has moved the layer. |
| `setStaticTextControl` | ui/controls/widgets/textWidget.js:35 | a display-only block of text in the Action panel: no label, no stored parameter, no redraw. |
| `setThumbnailGridControl` | ui/controls/widgets/thumbnailWidget.js:12 | a grid of small pictures, one per option; clicking one chooses it. |
| `setThumbnailSize` | ui/thumbnailSettings.js:78 | Returns the size actually set (clamped and rounded). |
| `setThumbnailsOn` | ui/thumbnailSettings.js:70 | turns pictures in the category lists on or off. |
| `setting` | ui/settings.js:193 | the value now: the file's if it has one, else the default. |
| `settingRow` | ui/utilities/utilitiesSettings.js:99 | one table row: name, value box, unit and default, Reset, note. |
| `settingsOf` | ui/figures/figureRepeat.js:66 | the layer's repeat settings as the controls show them, with the starting values for what it has not got. |
| `settle` | ui/figures/figureWeldMove.js:520 | after a change, moves what is welded to the changed points until every weld is met or cannot be (see the header). |
| `settleAndRecord` | ui/figures/figureWeldMove.js:623 | settle, and return the weld keys that this change broke (not broken before it). |
| `setUI` | ui/setUI.js:176 | switches tab; a newer click replaces one still waiting, and switches run one at a time. |
| `setUndoScript` | ui/scriptUndo.js:107 | The runner tells which scriptInfo is now on screen with its controls built (null when a script without them starts). |
| `setUtilitiesCaption` | ui/utilities/utilitiesCommands.js:103 | the caption for the utility shown: its category and title, and the menu. |
| `setUtilityCategories` | ui/utilities/utilitiesDisplay.js:40 | the categories view of Tools or Lab: a frame per category. |
| `setUtilitySubtabs` | ui/utilities/utilitiesNav.js:129 | builds the Utilities subtab bar. |
| `setVariantAndRedraw` | drawRegistry/parametrics/parametrics.js:88 | switch the Parametrics curve to another variant (Four Circles, Four Ended ...) and draw it again. |
| `setWedgeGroup` | ui/figures/figureLayers.js:548 | (item 42, 22 December) Takes wedge index out of its group (group null: it becomes a loose wedge, still its own container, keeping its settings and place, and... |
| `setWidth` | ui/figures/figureNailPreview.js:172 | a new width, from typing or dragging. |
| `shaken` | draw/shapers.js:393 | move every point in a random direction by a bell-curve (Gaussian) amount, sigma pixels typical. |
| `shortOfNails` | ui/figures/figureWelds.js:527 | the message for a place where lines cross but a layer has no nail near enough (NAIL_REACH()): which layer, and what to do about it. |
| `showArtifact` | ui/utilities/utilitiesArtifacts.js:77 | one artifact on the canvas, with its controls and handles. |
| `showArtifactList` | ui/utilities/utilitiesArtifacts.js:48 | a card of the built-in artifacts, a picture each, and the catalog cards. |
| `showBar` | ui/errorReport.js:126 | The error bar |
| `showCatalogTemplate` | ui/utilities/utilitiesArtifacts.js:141 | One template of the catalog: its picture, and Edit and Archive. |
| `showCategoriesButton` | ui/figures/figuresCommands.js:161 | reads whether the figure is in Categories and words the button to match: "Remove from Categories", or "Add to Categories" for a figure that is in Catalog only. |
| `showCategoryList` | ui/patterns/patternsNav.js:152 | the Patterns categories view: a frame per category. |
| `showDiff` | ui/scriptHistory.js:176 | shows two texts line by line, removed lines in red and added lines in green. |
| `showEditor` | ui/figures/figureHost.js:76 | shows the session in its host. |
| `showEditorInUtilities` | ui/figures/figureHost.js:92 | the Figures screen for a session, built inside the Utilities tab: the tool row, the Show group, the Figures Commands panel and the canvas, then the figure it... |
| `showElement` | ui/visibility.js:55 | shows or hides an element; one with an id is recorded (setShown). |
| `showGalleryImage` | ui/gallery/galleryResults.js:216 | puts one picture in #text. |
| `showGalleryResultsImages` | ui/gallery/galleryResults.js:61 | shows one picture of a category, from startIndex, with Prev and Next. |
| `showGalleryResultsScripts` | ui/gallery/galleryResults.js:118 | runs one script of a category on the canvas, with Prev and Next. |
| `showGalleryScript` | ui/gallery/galleryResults.js:244 | loads and runs one gallery script, with its controls. |
| `showGalleryScriptSource` | ui/gallery/galleryActions.js:29 | shows a gallery script's source text. |
| `showGreyed` | ui/controls/shared/helpers.js:57 | greys a control out or not by its own rule (input.greyWhen). |
| `showHelp` | ui/overlay.js:111 | Help Overlay |
| `showHelpOverlay` | ui/overlay.js:142 | opens the help page at helpPath in the help overlay with its toolbar; with createIfMissing it opens an empty editor for a new page, and allowEdit false leave... |
| `showHomeAlert` | ui/homeAlert.js:76 | Two parts, each shown only when it has something to say and has not been dismissed: - the newest manifest check, when it found problems; |
| `showHomeResultsError` | ui/home/homeResults.js:158 | a message in the canvas area saying the item could not be shown. |
| `showIdeabookCategories` | ui/gallery/galleryNav.js:196 | the Ideabook view: a frame per category of pictures. |
| `showLine` | ui/draw/drawStep.js:99 | draw up to line k (1 is the first line) and update the readout. |
| `showNewCategory` | ui/figures/figureSaveDialog.js:117 | the new-category field and its label show only while New category... |
| `showNextGalleryItem` | ui/gallery/galleryResults.js:186 | shows the item after the current one (the last wraps to the first). |
| `showNotesOverlay` | ui/overlay.js:231 | Shows a file's header notes in the same "help" overlay layer and with the same toolbar and body classes as showHelpOverlay. |
| `showNotice` | ui/notice.js:60 | shows one message on the figure's notice line, or in the notice bar. |
| `shownValue` | ui/controls/shared/helpers.js:17 | Angles kept in radians, shown in degrees (Barry, 9 December) A slider whose control says unit: "radians" shows degrees: its min, max and step are written in ... |
| `showOffcanvas` | ui/offcanvas.js:23 | Unified offcanvas display function. |
| `showPage` | ui/home/homeHelp.js:114 | load one help page into the right pane (its <body> only). |
| `showPanel` | ui/offcanvas.js:62 | Show #offcanvasPanel as it stands (a caller that filled it in itself uses this). |
| `showPatternsCategories` | ui/gallery/galleryNav.js:234 | the gallery Patterns view: a frame per category of pictures. |
| `showPatternScript` | ui/patterns/patternsActions.js:125 | shows the pattern script's source text. |
| `showPicture` | ui/thumbnailAuto.js:71 | in every list item on screen that is showing its name while waiting for thumbSrc, put the picture in place of the name. |
| `showPlus` | ui/figures/figureWeldMarks.js:142 | / clearPlus() The small plus on the "nodes" overlay canvas: a black plus on a white backing, at (x, y) in canvas pixels. |
| `showPrevGalleryItem` | ui/gallery/galleryResults.js:155 | shows the item before the current one (the first wraps to the last). |
| `showPreview` | ui/thumbnailPreview.js:56 | shows the preview of img beside it, on the side with more room. |
| `showScriptOffcanvas` | ui/scriptView.js:16 | the side panel showing a script's source text. |
| `showScriptsCategories` | ui/gallery/galleryNav.js:272 | the gallery Scripts view: a frame per category of scripts. |
| `showSecondaryOffcanvas` | ui/draw/drawNav.js:352 | the side panel listing an object's saved settings; choosing one opens it. |
| `showSelectedPattern` | ui/patterns/patternsDisplay.js:76 | runs one pattern of a category on the canvas and sets the caption. |
| `showSettingsPage` | ui/utilities/utilitiesSettings.js:56 | Builds the Settings page in #text. |
| `showSpreadOnSlider` | ui/figures/figureSpread.js:99 | the Spread slider and its readout show value, after a drag of a handle changed it. |
| `showTab` | ui/controls/rendering/renderer.js:220 | the panel of one tab is shown and its button marked; the others are hidden. |
| `showTickBox` | ui/figures/figures.js:294 | one labelled tick box of the Show group. |
| `showWeldNotice` | ui/figures/figurePointer.js:134 | A note in the caption bar (a weld made or refused, a move refused, what is selected). |
| `sideAt` | ui/figures/figureCentroid.js:385 | the index of the side square within reach of (x, y), or -1 (TP1). |
| `sideDirections` | draw/drawRegular.js:520 | the directions of a rectangle's sides at angle degrees: u along the first side, v across it (u turned a quarter turn). |
| `simplified` | draw/shapers.js:252 | drop points that change nothing. |
| `sizeOf` | ui/draw/drawPlace.js:43 | how big the object now is, as one number: its own length setting, or else how far its handles spread. |
| `slideBoxPoint` | ui/figures/figureWeldMove.js:836 | puts the box point n of a container on place k of its side (item 39), then the welds follow: the line end welded there comes with it. |
| `slideOfLayer` | ui/figures/figurePointer.js:497 | the wedge's slide now, the distance its translation runs along its bisector. |
| `slideWedge` | draw/wedgeSlide.js:17 | the slides after wedge `which` is set to s. |
| `slideWeldPoint` | ui/figures/figureWeldMove.js:854 | puts the point n on nail i of its arm (the point's line), then the welds follow. |
| `smallCopy` | ui/draw/drawSweep.js:167 | the shared canvas as a picture size pixels square, on white (a data URL). |
| `smoothNoised` | draw/shapers.js:372 | push each point sideways (at right angles to the path) by a smooth wander. |
| `snapshotOfFigure` | ui/figures/figureModel.js:142 | The figure as text, for telling whether it changed since it was last saved or opened. |
| `snapshotWeldMembers` | ui/figures/figureWeldMove.js:354 | the spot of every welded point on one layer, or on each of a list of layers, taken before a change. |
| `snapToAlignmentGrid` | ui/figures/alignmentGrid.js:131 | at: a place in canvas space. |
| `snapToTemplates` | ui/figures/figureNails.js:224 | TP3 (Barry, 9 December): a handle dragged near a template (a guide or a weld template) jumps to the template's nearest point. |
| `solveNested` | common/solveNested.js:42 | (17 December) A container is a rigid frame from outside (Barry, 17 December). |
| `solveWelds` | ui/figures/figureSolver.js:59 | see the header. |
| `sortCaseInsensitive` | node/generateHelpManifest.mjs:62 | compares two names ignoring upper and lower case, for sorting. |
| `spacedAtLeast` | draw/shapers.js:407 | keep a point only if it is at least minDist from every point already kept, going through the array in order. |
| `spreadHandleAt` | ui/figures/figurePointer.js:415 | the chosen family's spread handle within reach of (x, y): { layer }, or null. |
| `spreadHandles` | ui/figures/figureSpread.js:111 | where each wedge's handle is on the canvas: the middle of its rim ends, through its transform. |
| `spreadOf` | ui/figures/figureSpread.js:35 | the wedge's spread, 0 when it has never been spread. |
| `squareCorner` | draw/drawRegular.js:548 | where the second corner goes to make the rectangle from corner a to corner b, at angle degrees, a square: both sides as long as the longer one, each still on... |
| `squarePoint` | draw/densityPlot.js:117 | the outline of the square from -1 to 1, starting at the bottom left corner and going round once as t goes from 0 to 2 pi. |
| `stacksOf` | ui/undo.js:81 | the holder's undo record, made on first use. |
| `startClock` | draw/drawState.js:179 | the drawing named by what may run for drawState.timeLimit milliseconds from now. |
| `startServer` | node/sketchpadServer.mjs:126 | DESCRIPTION Creates and starts the HTTP server. |
| `startStep` | ui/figures/figureWeldMove.js:691 | taken before a drag step moves anything. |
| `startStepping` | ui/draw/drawStep.js:50 | draw everything once to count the lines, then show the controls with the last line marked. |
| `stateMark` | ui/figures/figureLayerPanel.js:452 | one small mark at the end of a layer's row. |
| `stateMarks` | ui/figures/figureLayerPanel.js:554 | the four marks at the end of a layer's row (20 December): shown or hidden, sealed, locked, and in the nail image or not. |
| `statusForError` | node/sketchpadServer.mjs:93 | A plain Error thrown by a handler for bad input has no system error code and says what is wrong with the request. |
| `stepAlong` | ui/figures/figureNails.js:173 | The neighbouring nail of nail i that lies in the direction (vx, vy) -- an arrow key, or the way the mouse is going -- or null if neither does. |
| `stepLayer` | ui/draw/drawStep.js:74 | called by the figure redraw before each layer draws. |
| `stepSelected` | ui/figures/figurePointer.js:562 | an arrow key on a selected green point or weld. |
| `stitcher` | draw/drawUtilities.js:649 |    returns an array of lines |
| `stitchPairs` | draw/ringShared.js:67 | the stitch lines for a list of points, by the stitch setting; none for "none". |
| `stopClock` | draw/drawState.js:186 | the drawing has finished; no limit applies until the next start. |
| `stopStepping` | ui/draw/drawStep.js:62 | remove the controls and draw the whole picture again. |
| `storedValue` | ui/controls/shared/helpers.js:29 | convert displayed degrees back to radians when the definition requires them. |
| `storeRectanglePairs` | ui/figures/figuresSave.js:156 | R1 (17 December): a saved rectangle keeps only its two opposite corners (a, b) and its rotation; its four corners are rebuilt on opening. |
| `straightArm` | ui/figures/figureWeldMove.js:101 | the straight arm an anchored point sits on, or null (a ring or curve, or a point that is not anchored). |
| `stretchMap` | draw/drawTransform.js:295 | A stretch by f along the direction (ux, uy) (a unit vector), through (cx, cy): distances along that direction are multiplied by f, distances across it stay. |
| `stripExt` | node/maintain_manifests.mjs:478 | Removes the specified extension from a string. |
| `strokeLine` | draw/drawUtilities.js:556 | puts one line on the canvas, from pt1 to pt2 in canvas space. |
| `summaryLines` | node/maintain_manifests.mjs:327 | The lines that go at the top of the log: the problems, then the files added to manifests. |
| `superellipsePoints` | draw/curves.js:110 | \|x\|^p + \|y\|^p = 1. |
| `supplyInfrastructure` | drawRegistry/drawRegistry.js:75 | gives an entry the drawn lines. |
| `sweepableSettings` | ui/draw/drawSweep.js:50 | The settings a sweep can run over: every slider (range control) that is on screen now, as { key, label, min, max, step }. |
| `sweepGrid` | ui/draw/drawSweep.js:100 | A grid over two settings: one row per value of keyB (down), one picture per value of keyA (across). |
| `sweepPictures` | ui/draw/drawSweep.js:91 | One picture (a data URL) per value, of the open object with key set to it. |
| `sweepRandom` | ui/draw/drawSweep.js:109 | Random values: count pictures, each with every setting in keys at a random place on its slider. |
| `sweepValues` | ui/draw/drawSweep.js:73 | count values evenly across from..to, each on one of the slider's steps. |
| `switchHomeView` | ui/home/homeNav.js:148 | shows one of Home's views (Categories, Results, Errors, Checklist, Help, Notes) and remembers it. |
| `switchTab` | ui/draw/drawNav.js:210 | makes a subtab the active one and draws what it holds. |
| `switchToCategories` | ui/figures/figuresNav.js:402 | Shows the category list (#text) and hides the drawing area, the layer strip and the controls. |
| `switchToFigureTab` | ui/figures/figuresNav.js:446 | Shows one figure: hides the category list, shows the drawing area and the layer strip, builds the caption bar and its tools, then the layer panel (which also... |
| `switchUtilityTab` | ui/utilities/utilitiesNav.js:147 | shows one Utilities subtab and remembers it. |
| `syncBoxMagic` | ui/figures/figurePoints.js:420 | a container's box has magic points too, on each of its four sides, at box places j/divisions along the side (a box point's place is one of its BOX_POINTS). |
| `syncLayerToCanvas` | ui/canvasLayerManager.js:153 | Sizes and positions the named canvas layer to exactly match the dimensions of referenceCanvas. |
| `syncMagicPoints` | ui/figures/figurePoints.js:392 | makes the layer's magic points match its divisions setting. |
| `syncSystemStateAfterRebuild` | ui/rebuildSync.js:17 | Global Sync: Wipes the manifest cache and sets needsUpdate for all tabs. |
| `tableRow` | node/copyBuildDocs.mjs:57 | the cells of one Markdown table line ("\| a \| b \|"). |
| `tabOf` | ui/controls/builders/tabs.js:36 | the tab of the control `key` with definition def (which may be missing). |
| `targets` | ui/figures/figureDragInsert.js:58 | the points of the other objects the carried one can snap to, in canvas pixels. |
| `templateCategories` | ui/figures/figuresSave.js:136 | the template catalog's categories (folders), for the Save As list. |
| `templatePicture` | ui/figures/figureTemplatePanel.js:96 | the picture for a guide or artifact, as an image address, or "" when it has none. |
| `templateSegments` | ui/figures/figureImage.js:234 | every straight piece the figure's guides and templates draw, in canvas space, [{ a, b }] (TP8). |
| `templateSignature` | ui/figures/figureCentroid.js:226 | the template group's layers (without their transforms), the points on them and the welds that touch them, as one string. |
| `textColorOn` | ui/figures/figureLayerPanel.js:584 | Black or white, whichever reads better on the given background. |
| `thumbFromEntryPath` | ui/thumbnailSettings.js:142 | Home lists entries from every tab, each with the path of its file: /patterns/<category>/<name>.js /gallery/<domain>/<category>/<name>.js (or an image) |
| `tick` | ui/errorReport.js:189 | Acknowledges one error in the log. |
| `timed` | ui/instrument.js:47 | work is a function that returns a promise (or a plain value). |
| `timesTable` | draw/connectors.js:119 | round a loop of n points, point i joined to point (i*factor) mod n. |
| `tipOf` | ui/figures/figureSpread.js:48 | the middle of the wedge's two rim ends, in its own coordinates. |
| `titleOf` | node/copyBuildDocs.mjs:137 | the first heading of a Markdown document, else the fallback. |
| `toCanvas` | ui/interactor.js:207 | Handles live in object space. |
| `toggleAccordionSection` | ui/controls/widgets/accordionWidget.js:241 | Opens a closed section (and closes the others, so one section is open at a time) or closes an open one. |
| `toggleGroupLayer` | ui/figures/figureCentroid.js:192 | Ctrl+click on layer i's number (figureLayerPanel.js). |
| `toggleIdeabookScript` | ui/gallery/galleryResults.js:329 | Run script (S25, 2026-12-04): the hint script in an overlay over the page, its drawing on the left and its sliders in a column on the right. |
| `toggleLayerInOutput` | ui/figures/figureLayers.js:779 | whether a stitch layer's nails go into the nail image. |
| `toggleLayerLocked` | ui/figures/figureLayers.js:750 | a locked layer cannot be edited, chosen for its handles or moved by welds. |
| `toggleLayerSealed` | ui/figures/figureLayers.js:765 | a sealed template's shape is fixed; it moves only by its own sliders. |
| `toHexColor` | ui/controls/widgets/colorWidget.js:52 | Any CSS color text as "#rrggbb". |
| `toObject` | ui/interactor.js:212 | canvas coordinates as the armed object's own coordinates (back through its layer transform). |
| `toolKey` | ui/toolKeys.js:31 | one small key of the row, with its picture, its tooltip and the name a screen reader says. |
| `toolRow` | ui/toolKeys.js:61 | a row holding the keys. |
| `topicNode` | ui/home/homeHelp.js:76 | one page in the tree. |
| `topicsOf` | ui/home/homeHelp.js:82 | the topics of one help folder, A to Z by title. |
| `toSafeName` | node/createFigureService.mjs:254 | Helpers |
| `transformFromLinear` | draw/drawTransform.js:255 | a transform from the four numbers. |
| `transformProblems` | ui/figures/figureModel.js:397 | what is wrong with a layer's transform: angle, tx and ty are numbers; a scale, when there is one, is above 0; a stretch (m), when there is one, can be undone. |
| `translated` | draw/shapers.js:122 | every point moved by dx, dy. |
| `translateTransform` | draw/drawTransform.js:158 | The same transform, moved (dx, dy) canvas pixels. |
| `translateWholeLayer` | ui/figures/figureWeldMove.js:635 | moves a layer as a rigid body by a canvas amount (its transform), for Rigid. |
| `treeData` | ui/home/homeHelp.js:95 | the jsTree nodes. |
| `trialState` | ui/figures/figureWeldMove.js:940 | / restoreTrial(tabState, state): copy and put back what a move can change. |
| `trimmedRange` | draw/drawRegular.js:616 | The same clamp changeLine() applies, but returning the index window { from, to } instead of a cut-down array. |
| `trimmedRange` | draw/infrastructure.js:58 | the clamp changeLine() (drawRegular.js) applies, as the index window { from, to } it leaves of an arm with steps + 1 points, instead of a cut-down array. |
| `typingInAField` | ui/canvasView.js:183 | true when a key press belongs to a text field, so the space bar must type a space. |
| `undoDraw` | ui/draw/drawUndo.js:108 | undoDraw / redoDraw: one step back or forward. |
| `undoFigure` | ui/figures/figureUndo.js:162 | / redoFigure(tabId) Undo: the figure now goes to future, the last copy in past comes back. |
| `undoMenuItems` | ui/undo.js:232 | The caption menu's Edit group: a heading, then Undo and Redo, greyed when there is nothing to do. |
| `undoScript` | ui/scriptUndo.js:125 | undoScript / redoScript: one step back or forward. |
| `undoStep` | ui/undo.js:199 | / redoStep(book) Undo: a copy of the state now goes to future, the last copy in past comes back. |
| `unmetWelds` | ui/figures/figureWeldModel.js:162 | the welds that are not met (weldIsMet), as a Set. |
| `updateFigureButtons` | ui/figures/figuresNav.js:275 | The left command area. |
| `updateFigureTabMark` | ui/figures/figuresNav.js:355 | sets the figure subtab's label to match whether the figure has unsaved changes. |
| `updateLayerInfo` | ui/figures/figureLayerPanel.js:601 | Fills the "Layer N . |
| `updateReadout` | ui/draw/drawStep.js:109 | slider range and position, and the words under it. |
| `updateSaveKey` | ui/figures/figuresNav.js:365 | the Save key of the tool row carries a red dot while the figure has unsaved changes, and the figure's subtab label carries " *" (updateFigureTabMark, both fr... |
| `updateSecondariesDiscovery` | ui/draw/drawNav.js:336 | asks the service which objects have saved settings, so their category entries can say so. |
| `upgradeFigureV1` | ui/figures/figureModel.js:310 | Fills in any format field a figure is missing, with its default, so a file written before a field existed opens the same as a new one. |
| `upgradeOldStitch` | draw/ringShared.js:57 | an object saved when Outline was a stitch choice (stitch "outline") becomes stitch "none" with the outline ticked. |
| `validateEditManifestSpec` | ui/editManifestDialog.js:71 | checks that an Edit Manifest request names the manifest, the field to match and the entry, and throws if not. |
| `validateItems` | ui/menuManager.js:53 | checks that each menu item has a label and an onClick, and throws if not. |
| `validateLinkMode` | classes/linkedCircles.js:164 | Ensures mode is one of the three supported strings. |
| `validateLinkMode` | classes/overlayClass.js:173 | Ensures mode is one of the three supported strings. |
| `validateOpenSecondaryTabs` | ui/draw/drawNav.js:289 | closes any open saved-settings subtab whose file has gone (archived or deleted). |
| `varied` | draw/ringShared.js:121 | the points with the Vary tab's wave (in and out from their middle) and shake applied; the same points when both are 0. |
| `viewKey` | ui/canvasView.js:46 | the key of the view now showing: the main tab, or the figure's own key in Figures. |
| `visibleHeight` | ui/canvasView.js:71 | the height of the canvas area that is in the window. |
| `voronoiCells` | draw/voronoiCells.js:85 | One polygon (a list of corners) per site: its Voronoi cell within the canvas. |
| `walkFindManifestJson` | node/maintain_manifests.mjs:394 | Recursively searches a directory for manifest.json files. |
| `walkFindManifests` | node/manifestRequests.mjs:389 | every manifest.json under a folder, node_modules skipped. |
| `wavedAlong` | draw/shapers.js:360 | slide each point forward or back along the path by a sine wave of its place in the array (amp pixels at most, cycles waves along the array, deg shifts the wa... |
| `wavedRadial` | draw/shapers.js:345 | push each point toward or away from the centre c by a sine wave of its place in the array. |
| `wedgeAt` | ui/figures/figurePointer.js:432 | find the nearest draggable wedge within the pointer radius. |
| `wedgeEndAt` | ui/figures/figurePoints.js:320 | end e of a wedge in figure coordinates (its transform applied), or null. |
| `wedgeFamilyChosen` | ui/figures/figureLayerPanel.js:474 | every wedge of the family `group` is chosen together (the group row was pressed): one is the chosen layer and the rest are in the chosen set. |
| `wedgeFirstLayers` | ui/figures/figurePointer.js:490 | one layer index per break-apart wedge (the first piece of each group that has a bisector). |
| `wedgeGroupRow` | ui/figures/figureLayerPanel.js:486 | the row for a whole family of wedges (item 42, 22 December). |
| `wedgeIsSound` | ui/figures/figureModel.js:380 | true when a wedge layer is a sealed container holding one Circular Parabola (or Multi) that draws one of its own sectors, with a centre. |
| `wedgeParts` | draw/breakApart.js:108 | the two Parabolas of one wedge, as { line1, line2 } Lines, moved by (dx, dy) along the bisector. |
| `wedgeSet` | ui/figures/figureWedges.js:105 | the wedges a change to wedge layerIndex reaches: that wedge alone, or, when the group row (or Ctrl+click) has chosen others of its group, those too. |
| `weldAt` | ui/figures/figureWelds.js:127 | / greenAt(tabState, x, y, reach) The weld whose disc is nearest (x, y) within reach (a weld with a member on a visible layer), or null. |
| `weldAtClick` | ui/figures/figureWelds.js:363 | The right-click action (see the header). |
| `weldDragStep` | ui/figures/figureWeldMove.js:734 | one step of a drag on the weld n (the weld disc). |
| `welded` | ui/figures/figureCentroid.js:173 | the layers joined to layer index by welds, directly or through other layers (not index). |
| `weldedHandles` | ui/figures/figureWelds.js:661 | the handles welded to handle h of layer layerIndex, as a Set of "layer:handle" strings. |
| `weldedSpots` | ui/figures/figureWeldMove.js:335 | every welded point's spot now. |
| `weldGrabMember` | ui/figures/figureWeldMove.js:803 | the member of a weld that a press on the weld disc should grab: among the members on layers that are not locked, the first one with a handle at its spot (a p... |
| `weldHandleDrop` | ui/figures/figureWelds.js:693 | Called when a drag of handle h of layer layerIndex ends (see the header). |
| `weldIsFree` | ui/figures/figurePointer.js:273 | true when point n is in a weld every member of which sits at its own handle (an end-to-end join), which drags freely. |
| `weldIsMet` | ui/figures/figureWeldModel.js:149 | true when every pair of the weld's points is within tolerance of each other (Build 503; it used to measure each point from one place, weldPlace). |
| `weldKey` | ui/figures/figureWeldModel.js:143 | the weld's identity as its sorted nail numbers, e.g. |
| `weldMovesContainer` | ui/figures/figureWeldMove.js:447 | true when a weld from outside may move this container: its weld target is translate or full. |
| `weldNames` | ui/figures/figurePointer.js:264 | "layers 1, 3, a": the layers of a weld, by their strip labels. |
| `weldOf` | ui/figures/figureWeldModel.js:53 | The weld group point n belongs to, or null. |
| `weldOnLoop` | ui/figures/figureWeldMove.js:710 | true when the weld lies on a closed loop of welded layers: its members' layers are still joined to one another through the other welds, so the layers form a ... |
| `weldPlace` | ui/figures/figureWeldModel.js:136 | / weldIsMet(figure, weld) / unmetWelds(figure) Phase A4. |
| `weldsBox` | ui/figures/figureWeldMove.js:513 | true when point n shares a weld with a point on a container's box. |
| `weldSpotsOnLayer` | ui/figures/figureWeldMove.js:141 | the spots (object space) where a weld sits on this layer: each weld member on the layer, at its handle or at the end of its arm. |
| `weldTargetSpot` | ui/figures/figureWelds.js:633 | where handle h of layer layerIndex would weld if it were released at `at` (canvas space): the spot of the handle it would land on, as { x, y }, or null. |
| `weldUnits` | ui/figures/figureBreakApart.js:204 | pieces are welded where their handles meet (the same coordinates, before any move). |
| `whyNoBend` | ui/figures/figureWeldMove.js:896 | in words, why nail i of the arm cannot bend, or "" if it can. |
| `wireControls` | ui/scriptUndo.js:88 | presses on the script's controls arm a step; letting go keeps it if anything changed. |
| `wireDialog` | ui/figures/figureNailPreview.js:215 | the dialog's buttons, width field and drag handle, wired once. |
| `wireDialog` | ui/figures/figureSaveDialog.js:143 | the list, the buttons and Escape, wired once. |
| `wireDrawCommandsButton` | ui/draw/drawCommands.js:69 | the Commands button opens the Draw Commands panel (setCommandsPanel in commandsButton.js). |
| `wireDrawUndo` | ui/draw/drawUndo.js:132 | Called as the subtab draws (drawRunner.js drawActiveTab): a handle move on the object is a step; a press on the controls arms one; the keys know what Draw's ... |
| `wireEditingSettings` | ui/figures/figuresCommands.js:279 | writes each Editing value through as it changes. |
| `wireEditManifestHandlers` | ui/editManifestDialog.js:185 | wireEditManifestHandlers - UPDATED (NO UseCustom BUTTON) |
| `wireFiguresCommandsButton` | ui/figures/figuresCommands.js:99 | The Commands panel (setCommandsPanel in commandsButton.js: Rebuild & Validate, Help) with a section of its own: Editing, for every figure (2026-12-02; before... |
| `wireFiguresPanelButtons` | ui/figures/figuresCommands.js:195 | Remove from Categories and the Save, Save As..., Save as template..., Duplicate Figure, Insert Figure..., Compare Figures... |
| `wireGalleryCommandsButton` | ui/gallery/galleryCommands.js:40 | the Commands button opens the Gallery Commands panel (setCommandsPanel in commandsButton.js). |
| `wireHomeCommandsButton` | ui/home/homeCommands.js:45 | the Commands button opens the Home Commands panel (setCommandsPanel in commandsButton.js). |
| `wireInstance` | ui/figures/figureLayers.js:308 | Attaches the callbacks that interactor.js and the weld code use to one layer's live object. |
| `wirePage` | ui/thumbnailPreview.js:43 | once, the presses, keys, scrolls and resizes that hide the preview. |
| `wirePatternsCommandsButton` | ui/patterns/patternsCommands.js:37 | the Commands button opens the Patterns Commands panel (setCommandsPanel in commandsButton.js). |
| `wireRemoveMissing` | ui/utilities/utilitiesCommands.js:69 | the Remove missing manifest entries button. |
| `wireTimings` | ui/utilities/utilitiesCommands.js:86 | the Record timings box and its two buttons. |
| `wireUtilitiesCommandsButton` | ui/utilities/utilitiesCommands.js:41 | the Commands button opens the Utilities Commands panel (setCommandsPanel in commandsButton.js), which here also has the timings (ui/instrument.js). |
| `withDotsPerInch` | ui/figures/figureImage.js:288 | the PNG's bytes with a pHYs chunk saying dotsPerInch. |
| `withDrawPlace` | ui/draw/drawPlace.js:81 | the open object's controls with Move X, Move Y and Scale added where it lacks them; redraw() is called after any change. |
| `withErrorsFrame` | ui/home/homeNav.js:246 | the status groups plus, while any item has an open error, a group "Errors" listing those items (S6, 8 December). |
| `withFamilyOfGuide` | ui/figures/figureWedges.js:133 | `members`, and, for each guide among them that follows a wedge family, that family's wedges (Barry, 23 December, item 92: moving the bisectors alone had left... |
| `withMarks` | ui/home/homeTickList.js:51 | an item's text as pieces for the page, with **bold** and italic* shown so (Barry, 6 December). |
| `withPlaceControls` | ui/figures/figureSealedControls.js:252 | the info of an unsealed layer's own controls, with Move X, Move Y and Scale added (item 73, Barry, 23 December). |
| `withRepeatControls` | ui/figures/figureRepeat.js:94 | info with the Repeat controls added; a change to one writes layer.repeat and redraws. |
| `withStringThingDefaults` | classes/classes.js:10 | params with StringThing's default added for each control the object has that its params leave out (19 December). |
| `wordKey` | ui/toolKeys.js:71 | a key with words on it, under the row. |
| `workOutMarks` | ui/figures/figureMagic.js:221 | One mark for each crossing of the chosen layer: { x, y, ok }. |
| `wrappedArm` | draw/drawRegular.js:214 | steps+1 nodes of a ring from startIndex, wrapping past the last node to the first. |
| `writeChecklist` | node/homeListRequests.mjs:29 | the request (see the header above). |
| `writeFigureThumbnail` | ui/figures/figuresSave.js:244 | After a save, the picture for the category list: the figure as Show All draws it (hidden layers included), cropped and scaled to THUMB_FILE_SIZE. |
| `writeFile` | ui/settings.js:269 | the changed settings, grouped as on the page, to utilities/settings.json. |
| `writeFileAtomicSync` | node/serviceFileHelpers.mjs:49 | Writes to a temporary file in the same folder, then renames it over the real file. |
| `writeGalleryPatternPng` | node/writerRequests.mjs:361 | TASK: writeGalleryPatternPng DESCRIPTION Writes TWO PNGs provided by the browser into: |
| `writeHelpFile` | node/writerRequests.mjs:279 | TASK: writeHelpFile  (CREATE OR OVERWRITE) DESCRIPTION Writes Help HTML back to disk. |
| `writeJsonFileSync` | node/serviceFileHelpers.mjs:34 | Writes formatted JSON with a trailing newline. |
| `writeJsonIfChanged` | node/maintain_manifests.mjs:418 | Alphabetizes and stringifies JSON data. |
| `writePatternFromDrawRegistry` | node/writerRequests.mjs:544 | TASK: writePatternFromDrawRegistry Payload: { |
| `writePatternThumbnail` | node/writerRequests.mjs:199 | TASK: writePatternThumbnail DESCRIPTION Writes a PNG thumbnail provided by the browser (200x200 since the category lists show pictures; any size is accepted). |
| `writeSettings` | node/settingsRequests.mjs:35 | replaces the file with the settings given (groups of key: value). |
| `writeTargets` | ui/figures/figureWeldMove.js:170 | THE ONLY place a handle is written. |
| `writeThumbnail` | node/thumbnailRequests.mjs:35 | the request (see the header above). |
| `writeToLog` | ui/errorReport.js:114 | Appends one error to today's error log. |
| `xformOf` | ui/figures/figurePointer.js:226 | return the layer transform used for pointer coordinate conversion. |
| `zoomAbout` | ui/canvasView.js:92 | sets a new zoom, keeping the canvas point under (pointX, pointY) where it is. |
| `zoomAboutCentre` | ui/canvasView.js:121 | zooms the keys' way: about the middle of the part of the canvas that can be seen (the canvas as shown, cut to the canvas area and the window), so what is in ... |
