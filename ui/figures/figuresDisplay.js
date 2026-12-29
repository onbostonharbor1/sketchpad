/* figuresDisplay.js
   ============================================================
   Figures Tab -- Category Loading and Figure Display
   ============================================================
   Role:
     Owns everything related to loading the category list and
     loading individual figures.

   Architectural rules:
     * Does NOT build or activate subtabs. That is figuresNav.js.
     * Does NOT build the caption bar. That is figuresCommands.js.
     * Does NOT build figures. Clicking a saved figure calls
       openSavedFigure() in figuresSave.js.
     * Reads and writes figuresState.js via getters and setters.

   Data formats:
     directoryRegistry.json -- plain array of category name strings
     manifest.json          -- plain array of entry objects

   Where the files are:
     /figures/<category>/<name>.json        a saved figure
     /figures/<category>/manifest.json      notes on the figures in one category,
                                            each { title, filename, ... }
     The categories and figures are the folders and files; the Node service lists them (request listLibrary,
     node/libraryIndex.mjs), with directoryRegistry.json only giving the order. node/figureFiles.mjs (Save and
     Save As) still adds a category to that file and a figure to its manifest. With no saved figures the Categories
     subtab shows "No saved figures yet".

   Exports:
     loadFiguresCategories()
   ============================================================ */

import { reportError } from "/ui/errorReport.js";
import { uiState } from "/ui/uiState.js";
import { renderCategories }    from "/ui/categories.js";
import { setFiguresRegistry }  from "./figuresState.js";
import { openSavedFigure }     from "./figuresSave.js";
import { figureThumb }         from "/ui/thumbnailSettings.js";
import { nodeDispatch }        from "/ui/nodeLayer.js";


/* ============================================================
   loadFiguresCategories()
   ------------------------------------------------------------
   Reads the category list, then each category's manifest, and
   hands the result to the shared renderCategories() (ui/categories.js),
   which draws the same accordion list the other tabs show.

   "async" and "await": fetch() asks the local web server for a file
   and returns at once with a promise of the answer. "await" pauses
   this function (not the browser) until the answer arrives, so the
   code reads top to bottom like ordinary sequential code.
   ============================================================ */
let generation = 0;
/* loadFiguresCategories: load the requested category view and ignore superseded responses. */
export async function loadFiguresCategories(catalog = false) {
  const request = ++generation;

  try {
    // The categories are the folders of figures/, listed by the Node service (node/libraryIndex.mjs, 28 December; this
    // used to read directoryRegistry.json, so a category made any other way than Save As did not show). Each item
    // carries its notes from the category's manifest.json when it has them.
    const listing = await nodeDispatch("listLibrary", { basedir: "figures" });
    if (!Array.isArray(listing.categories) || !Array.isArray(listing.items)) throw new Error("listLibrary: no lists in the answer");
    const registry = listing.categories;

    setFiguresRegistry(registry);

    const categories = [];

    for (let c = 0; c < registry.length; c++) {
      const categoryName = registry[c];

      try {
        const manifest = listing.items[c];
        const items    = [];

        for (const fig of manifest) {
          // Catalog lists every figure. Categories leaves out
          // the ones kept in Catalog only, marked "categories": false (worklist 98).
          const inCategories = fig.categories !== false;
          if (!catalog && !inCategories) continue;
          const { title, filename } = fig;       // copies fig.title and fig.filename into two names
          const fileName = fig.path || (filename + ".json");
          items.push({
            name:        title,
            hasSubitems: false,
            thumb:       figureThumb(categoryName, fileName.replace(/\.json$/i, "")),
            badgeKey:    "file:/figures/" + categoryName + "/" + fileName,   // its badge (S6)
            // An arrow function: a small function written in place. It
            // remembers filename, categoryName and title from this
            // loop pass, so each item opens its own figure.
            onClick:     () => openSavedFigure(categoryName, fileName)
          });
        }

        if (items.length) categories.push({ title: categoryName, items });

      } catch (err) {
        if (request === generation) reportError("Reading Figures manifest " + categoryName, err);
      }
    }

    if (request !== generation || uiState.activeTab !== "figures") return;
    // A figure is showing (coming back to Figures from another tab restarts this load): the list is drawn
    // when Categories is next shown. Drawing it now would put Recent into the figure's controls (worklist 19).
    // needsUpdate says it is still owed, or switchToCategories would leave "Loading categories..." showing.
    if (uiState.figures.activeSubtab !== "tab-categories") {
      uiState.figures.needsUpdate = true;
      return;
    }
    if (categories.length === 0) {
      document.getElementById("text").innerHTML =
        "<p style='padding:12px'>No saved figures here. Use Create Figure to start one; a figure kept out of " +
        "Categories is in Catalog.</p>";
    } else {
      renderCategories("text", categories, catalog ? null : "figures");
    }

  } catch (e) {
    if (request !== generation || uiState.activeTab !== "figures") return;
    reportError("Loading Figures categories", e);
    document.getElementById("text").innerHTML = "Error loading categories.";
  }

} // end loadFiguresCategories

// end figuresDisplay.js
