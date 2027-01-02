/* ui/uiState.js
   ------------------------------------------------------------
   Centralized UI State (pure data only)
   ------------------------------------------------------------
   Rules:
     • Contains NO logic and NO function references.
     • Does NOT store layout builders (that was old architecture).
     • Only stores persistent state needed by tabs and orchestrator.
     • Each tab keeps its own sub-state object.
     • overlay and manifest sections preserved.
   ------------------------------------------------------------ */

// A second module URL (for example after a development-server update)
// must reuse the live page's tabs. A full page reload creates a fresh window.
export const uiState = window.uiState ?? {
  // 13 December: Utilities > Settings groups that are open, by group name (kept across tab switches; all start closed).
  settingsOpen: {},

  // It is TRANSIENT intent only; it is NOT saved/persisted.
  // It must be cleared after consumption.
  launch: {
    pending: false,        // boolean
    sourceTab: null,       // string, e.g. "home"
    targetTab: null,       // string, e.g. "draw"
    sourceType: null,      // string, e.g. "drawRegistry"
    registryKey: null,     // string, e.g. "linkedCircles"
    figurePath: null,      // string, e.g. "/figures/Boxes/Demo.json" (sourceType "figure")
    itemKey: null,         // string, an item's lasting id in its tab (sourceType "galleryScript" or "pattern"; Home's Recent, item 276)
    objectParams: null     // object, the Draw object's params for sourceType "object" (13 December: Draw break apart)
  }, // end launch


  /* =========================================================
     Instrumentation (ui/instrument.js): record how long things take
  ========================================================= */
  instrument: {
    on: false,             // boolean; ?instrument in the address sets it at load
    entries: []            // [{ label, start, ms }]
  },

  /* =========================================================
     Zoom and pan of the canvas display (ui/canvasView.js, 20 December)
  ========================================================= */
  // The hover preview of a picture (ui/thumbnailPreview.js): the timer of a preview about to
  // show, and whether the page's presses and keys that hide it are wired.
  thumbnailPreview: { timer: null, wired: false },

  // The Archive or Delete dialog (ui/archiveDialog.js, 26 December): whether it is wired, and the function that
  // hands the choice back to the menu item that opened it (null when it is shut).
  archiveDialog: { wired: false, answer: null },

  // The value each slider showed when an object's controls were first built, kept by the object's
  // params (a WeakMap: an object no longer in use is let go). Double-click resets to it when the
  // control has no default (ui/controls/widgets/rangeWidget.js, Build 503).
  controlStarts: new WeakMap(),

  // The controls tab last chosen, "standard", "shape" or "vary" (ui/controls/rendering/renderer.js).
  controlsTab: "standard",

  // The caption's "..." menu of the tab on show, as a function that opens it (ui/caption.js sets it, null when the
  // tab has none), and the list that menuManager.open fills instead of showing a menu while commands are being
  // collected (ui/commandSearch.js; null otherwise).
  captionMenu: null,
  menuCapture: null,
  // Commands that are not in the caption menu, for the command search: null, or a function giving [{ label, path, onClick, disabled }] (a figure's Commands panel, ui/figures/figuresCommands.js).
  extraCommands: null,

  // Command search and the gesture card (28 December 2026, branch newGUI).
  commandSearch: { wired: false, commands: [], shown: [], chosen: 0 },

  // The Figures tool palette's tool (ui/toolPalette.js): "move" (every gesture as before), "weld", "nail" or "pan".
  // True while the red error bar is shown; it opens from the status line's badge (ui/statusLine.js).
  errorBarOpen: false,
  figuresTool: "move",
  // The Library panel opened by the Insert key (ui/figures/figureLibrary.js): open, the group whose pictures show, and the pending show or hide timer.
  libraryPanel: { open: false, kind: null, group: null, timer: null },

  canvasView: {
    views: {},             // { <view key>: { zoom, x, y } }: the main tab, or "figures/<figure tab id>"
    drag: null,            // the pan in progress: { startX, startY, fromX, fromY }, or null
    spaceHeld: false,      // true while the space bar is down over the canvas
    pointerOver: false,    // true while the pointer is over the canvas
    selectedHandle: null,  // the armed object's selected handle, { index, x, y } in canvas pixels, or null (written by ui/interactor.js for Place mode's readout)
    place: null            // Place mode (ui/placeMode.js): null, or { key: the view it is on, saved: { zoom, x, y } to go back to, fitted: the fitted scale, watching: true once the readout's refresh loop runs }
  }, // end canvasView

  /* =========================================================
     Thumbnails in the category lists (ui/thumbnailSettings.js)
  ========================================================= */
  thumbnails: {
    on:   true,            // boolean; false shows names, as before
    size: 50               // how big a thumbnail is drawn on screen, in pixels (Barry's default)
  },

  /* =========================================================
     Reading places (ui/uiUtilities.js, keepScroll): how far down each
     long view was scrolled, by key ("help:/help/Tutorials/...",
     "todo", a category card ...), so a view rebuilt after a tab or
     subtab change opens where it was left. For the session only.
  ========================================================= */
  scroll: {},

  /* =========================================================
     Home > Notes (ui/home/homeNotes.js): the path of the note on show ("/help/Notes/notes.html"), null for the first
     in the list. For the session only.
  ========================================================= */
  homeNotes: { chosen: null },

  /* =========================================================
     The left column's width in pixels, null for the usual one (ui/controlResize.js)
  ========================================================= */
  controlWidth: null,

  // Show and hide (S13, 7 December): whether each fixed element of the page
  // shows, by its id: { shown, how }, how being the display it takes when
  // shown ("" for its normal one). Written by ui/visibility.js only, the
  // one place anything is shown or hidden; not saved.
  visibility: {},

  /* =========================================================
     Canvas configuration
  ========================================================= */
  canvasWidth: 800,
  canvasHeight: 800,

  /* =========================================================
     Active tab
  ========================================================= */
  activeTab: "home",

  /* =========================================================
     Per-tab state containers
  ========================================================= */
  home: {
    // Minimal “restore contract” object for Home.
    // null means “cold start”.
    needsUpdate: false,
    // Home > To Do: also show the items already ticked.
    showAllChecks: false,
    // Home > To Do: the lines whose ? is open (keys are the ids at the end of the line), kept for the session.
    openChecks: [],
    // Home > Scrapbook: the badge keys ("file:<path>" or "draw:<key>") of the items ticked Scrapbook, so an error mark
    // can tell which subtab an open error belongs to (ui/openErrors.js).
    scrapbookKeys: [],
    // Home > Scrapbook: the items ticked Scrapbook grouped by status ({ status: [entry, ...] }); null until the list is read.
    scrapbookGrouped: null,
    saved: {
      view: "categories",     // "categories" | "scrapbook" | "results" | "checklist" | "notes"
      activeStatus: null,     // status string (or null)
      activeIndex: null,      // index within activeStatus group (or null)
      activeEntry: null       // manifest entry object (or null)
    }
  },


  /* =========================================================
     Notes on Draw objects from their category manifests (ui/draw/drawNotes.js):
     { <registry key>: { experiment: true } }. Read at start-up.
  ========================================================= */
  drawNotes: {},

  /* =========================================================
     Settings changed from their defaults (S11; ui/settings.js), from
     utilities/settings.json: { key: value }.
  ========================================================= */
  settings: {},

  /* =========================================================
     Open errors (not ticked, not purged), for badges on cards (S6;
     ui/openErrors.js): [{ key, item }], item "draw:<key>" or
     "file:<path>" or null. Read at start-up, kept up to date.
  ========================================================= */
  openErrors: [],

  draw: {
    needsUpdate: false,
    activeSubtab: null,     // e.g., "ellipse", "categories"
    tabs: {},               // keyed by subtab-id
    saved: null             // last saved state from DrawSpec.restore contract
  },

  patterns: {
    needsUpdate: false,
    activeCategory: null,
    activeItem: null,
    saved: null
  },

  gallery: {
    needsUpdate: false,
    /* -------------------------------------------------------
       Explicit members used by gallery.js (Architectural Change 1)
    ------------------------------------------------------- */

    // Which fixed domain subtab is currently selected.
    // "Ideabook" | "Patterns" | "Scripts" | null
    activeDomain: null,

    // For results view (Ideabook/Patterns/Scripts), which category is active.
    // For categories view, null.
    activeCategory: null,

    // Current manifest entry (object) when in results view; otherwise null.
    activeItem: null,

    // Which Gallery subtab is active in the UI.
    // "ideabook" | "patterns" | "scripts" | "results"
    activeSubtab: "ideabook",

    // Default saved-state template (explicit, never written by logic unless copied).
    defaultSaved: {
      view: "categories",      // "categories" | "results"
      domain: "Ideabook",      // "Ideabook" | "Patterns" | "Scripts"
      category: null,          // string | null
      index: null              // number | null
    },

    // Ideabook hint scripts (gallery/Ideabook/<category>/scripts/<image name>.js).
    // ideabookScripts: per category, the names that have a script, as the
    // Node service listed them; filled the first time a category is shown.
    // (ideabookView went on 2026-12-04: a hint script now opens in an
    // overlay, S25, so the page always shows the picture.)
    ideabookScripts: {},

    // The actual restore contract used by GalleryTabSpec.restore().
    // gallery.js owns this object and rewrites it on navigation.
    // null means “cold start”.
    saved: null
  },

  // Debug logging (ui/debugLog.js): the Stuff command "Debug log on or off" (utilities/Tools/Stuff). Session only, off by default.
  debugLog: { on: false, pending: [], timer: null },
  figures: {
    needsUpdate: false,
    // Tracks the currently active subtab (e.g., "tab-categories" or a figure ID)
    activeSubtab: "tab-categories", // added

    // The Figures subtab that was active when an editor session took over a Utilities subtab (figureHost.js).
    subtabBeforeUtilities: null,

    // Figure files being opened right now, { "host|library|category|file": Promise } (figuresSave.js, openSavedFigure):
    // a second request for the same file waits for the first.
    pendingOpens: {},

    // The Show welds panel (figureWeldPanel.js): open, and whether a rebuild of it is already queued for the next frame.
    weldPanel: { open: false, queued: false },

    // The number of the last figure subtab made, "tab-figure-N": ids are never used twice in a session (figureModel.js, nextFigureTabId).
    lastTabNumber: 0,

    // Stores state for each open subtab (categories or figure instances)
    tabs: {
        "tab-categories": { type: "categories" }
    }, // added


    // Click tolerance, in canvas pixels, for picking points in points mode.
    hitRadius: 5,

    // How close, in canvas pixels, a dropped handle must land to another
    // handle to snap onto it and weld (Phase 8 next pass). Set from
    // Figures Commands > Weld snap radius.
    snapRadius: 10,

    // The Nails preview (figureNailPreview.js, 20 December): the figure shown, its nails and
    // their box, the drag handle's place, the ruler's length, whether the handle is being
    // dragged, the alignment mark being dragged, and whether the dialog is wired. The width chosen is kept in each tab's state.
    nailPreview: {
      tabId: null,
      nails: [],
      box: null,
      handle: null,
      rulerInches: 24,
      dragging: false,
      dragMark: -1,         // the alignment mark being dragged (its place in figure.alignMarks), -1 for none
      wired: false
    },

    // The Save As dialog (figureSaveDialog.js, 20 December): whether it is wired, and the
    // function that hands the answer back to the save that opened it (null when it is shut).
    saveDialog: {
      wired: false,
      answer: null,
      allowNew: true,                          // New category... offered in the list (the dialog's current use)
      nameMissing: "Type a name for the figure."   // what the dialog says when Save is pressed with no name
    },

    saved: null
  },

  utilities: {
    needsUpdate: false,
    activeCategory: null,
    activeItem: null,

    // Undocumented members found in usage:
    activeUtilityTabId: null, // added
    lastUtilitySubtab: null,  // added
    activeUtilityCategory: null, // added
    activeUtilityItem: null, // added
    lastResult: null, // added

    saved: null
  },


  /* =========================================================
     Overlay state
  ========================================================= */
  overlay: {
    active: false,
    type: null,
    title: ""
  }
};

window.uiState = uiState;

// Window globals owned by UI modules (declared here so they are findable):
//   window.uiState        this object (used as a bare name everywhere)
//   window.overlayManager the help/forms overlay manager (ui/overlay.js)
//   window.jQuery         third-party, set by its library

// end uiState.js
