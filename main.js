// main.js — Vite entry point


// === Core classes ===
// First, so an error anywhere after this is shown and logged (not only on the console).
import "/ui/errorReport.js";
import { reportError } from "/ui/errorReport.js";

import "./classes/classes.js";
import "./classes/curveStitchClass.js";
import "./classes/ellipseClass.js";
import "./classes/linkedCircles.js";
import "./classes/radiate.js";

// === Drawing utilities ===
import "./draw/drawState.js";
import "./draw/color.js";
import "./draw/createNodes.js";
import "./draw/drawUtilities.js";
import "./draw/drawLinkedCircles.js";
import "./draw/drawRegular.js";
import "./draw/drawEllipse.js";
import "./draw/drawUnicorns.js";

// === drawRegistry items === (one folder per Draw category since 8 December: drawRegistry/<category>/<key>.js)
import "./drawRegistry/curve_stitch/circularParabola.js";
import "./drawRegistry/curve_stitch/circularParabolaMulti.js";
import "./drawRegistry/circles/cycloid.js";
import "./drawRegistry/circles/inEllipse.js";
import "./drawRegistry/curve_stitch/innerStar.js";
import "./drawRegistry/curve_stitch/inverseStar.js";
import "./drawRegistry/fundamental/drawLine.js";
import "./drawRegistry/unicorns/linkedCircles.js";
import "./drawRegistry/unicorns/mysticRose.js";
import "./drawRegistry/unicorns/mysticRoseEllipse.js";
import "./drawRegistry/fundamental/parabola.js";
import "./drawRegistry/parametrics/parametrics.js";
import "./drawRegistry/parametrics/roseFamily.js";
import "./drawRegistry/fundamental/radiate.js";
import "./drawRegistry/curve_stitch/regularPolygon.js";
import "./drawRegistry/curve_stitch/regularPolygonCorner.js";
import "./drawRegistry/curve_stitch/regularPolygonTouch.js";
import "./drawRegistry/pursuit/regularPursuit.js";
// The curve library and the shape palette (draw/curves.js, draw/ringShared.js)
import "./drawRegistry/parametrics/curveChooser.js";
import "./drawRegistry/shapes/rectangle.js";
import "./drawRegistry/shapes/polygon.js";
import "./drawRegistry/shapes/ellipse.js";

// Registry collector
import "./drawRegistry/drawRegistry.js";

// === UI subsystem ===
import "/ui/uiState.js";

import "/ui/canvasLayerManager.js"
import "/ui/caption.js";
import "/ui/categories.js";
import "/ui/fileLayer.js";
import "/ui/help.js";
import "/ui/interactor.js";
import "/ui/manifest.js";
import "/ui/menuCmds.js";
import "/ui/menuManager.js";
import "/ui/nextPrevOverlay.js";
import '/ui/nodeLayer.js'
import "/ui/overlay.js";
import "/ui/parameterControls.js";
import "/ui/resultsViewController";
import "/ui/scriptRunner.js";
import "/ui/secondaryObjects.js";

import "/ui/draw/draw.js";
import "/ui/draw/drawCategories.js";
import "/ui/draw/drawCommands.js";
import "/ui/draw/drawActions.js";
import "/ui/draw/drawNav.js";
import "/ui/draw/drawRunner.js";
import "/ui/draw/drawTabState.js";
import "/ui/figures/figures.js";
import "/ui/figures/figuresCommands.js";
import "/ui/gallery/gallery.js";
import "/ui/gallery/galleryCommands.js";
import "/ui/gallery/galleryActions.js";
import "/ui/home/home.js";
import "/ui/home/homeCommands.js";
import "/ui/home/homeActions.js";
import "/ui/patterns/patterns.js";
import "/ui/patterns/patternsCommands.js";
import "/ui/patterns/patternsActions.js";
import "/ui/utilities/utilities.js";
import "/ui/utilities/utilitiesCommands.js";
import "/ui/utilities/utilitiesActions.js";

// UI infrastructure
import "/ui/uiUtilities.js";
import "/ui/setUI.js";


// Start-up check of the draw registry: any object not in the expected shape
// is named in the error bar and the error log (ui/registryCheck.js).
import { checkDrawRegistry } from "/ui/registryCheck.js";
import { reportProblems }    from "/ui/errorReport.js";
reportProblems("Draw registry check", checkDrawRegistry(window.drawRegistry));

// Keep logs for (12 December): old logs are deleted at start-up. Error logs wait for Show Logs, which can see
// the open errors.
import { pruneOldLogs } from "/ui/logRetention.js";
pruneOldLogs(false).catch((err) => console.warn("Old logs were not cleaned up: " + err.message));

// Zoom and pan of the canvas: the zoom keys, the mouse wheel and space + drag (ui/canvasView.js).
import { installCanvasView } from "/ui/canvasView.js";
installCanvasView();
import { installIconBar } from "/ui/iconBar.js";
installIconBar();
import { installToolPalette } from "/ui/toolPalette.js";
installToolPalette();
import { installLibrary } from "/ui/figures/figureLibrary.js";
installLibrary();
import { installInspector } from "/ui/inspector.js";
installInspector();
import { installUndoButtons } from "/ui/undoButtons.js";
installUndoButtons();
import { installPlaceMode } from "/ui/placeMode.js";
installPlaceMode();
import { installStatusLine } from "/ui/statusLine.js";
installStatusLine();
import { installCommandSearch } from "/ui/commandSearch.js";
installCommandSearch();
import { installWeldPanel } from "/ui/figures/figureWeldPanel.js";
installWeldPanel();

// The strip that widens the left column (ui/controlResize.js).
import { installControlResize } from "/ui/controlResize.js";
installControlResize();

// Every Draw category has a Patterns folder of the same name; make any
// that are missing (ui/patterns/patternCategories.js).
import { ensurePatternCategoriesForDraw } from "/ui/patterns/patternCategories.js";
ensurePatternCategoriesForDraw().catch((err) => reportError("start-up: check the Patterns categories", err));

// Notes on Draw objects from their category manifests: "Do not use in
// Figures" (ui/draw/drawNotes.js).
import { loadDrawNotes } from "/ui/draw/drawNotes.js";
loadDrawNotes().catch((err) => reportError("start-up: read the Draw notes", err));

// Settings (S11, ui/settings.js): utilities/settings.json, read first.
import { loadSettings } from "/ui/settings.js";
loadSettings().catch((err) => reportError("start-up: read the settings (defaults are used)", err));

// The open errors, for badges on cards (S6, ui/openErrors.js).
import { loadOpenErrors } from "/ui/openErrors.js";
loadOpenErrors().catch((err) => reportError("start-up: read the open errors", err));
// Errors still open in the logs, and the last manifest check's problems, go into the red error bar (ui/errorReport.js).
import { showEarlierProblems } from "/ui/errorReport.js";
showEarlierProblems();

// Start-up time (14 December): from the start of the page load to the first painted frame, written to the start-up log
// (utilities/logfiles/startup_<date>.txt) as one line, not the error log. performance.now() counts from the start of the page load.
import { nodeDispatch } from "/ui/nodeLayer.js";
// A page driven by the test runner (navigator.webdriver) does not write a line: the tests start the page hundreds of times and would bury the real start-up times.
requestAnimationFrame(() => requestAnimationFrame(() => {
  if (navigator.webdriver) return;
  const ms = Math.round(performance.now());
  nodeDispatch("appendStartupLog", { ms: ms })
    .catch((err) => reportError("start-up: the start-up time was not logged", err));
}));

