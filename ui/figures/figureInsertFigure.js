/* figureInsertFigure.js
   ============================================================
   Figures Tab -- Insert Figure (17 December)
   ============================================================
   Role:
     The Commands panel's "Insert Figure..." (just above Archive) opens a
     side panel of the saved figures, one card per category, as the
     Categories tab shows them. Each figure is a picture (its thumbnail, or
     its name when it has no picture yet). Clicking one places a copy of
     that figure in the open figure as one container (insertContainer,
     figureLayers.js) and closes the panel.

     The figure list is read from the figures manifests, the same way the
     Categories tab reads them. Categories with no figures are left out.

   Exports:
     openInsertFigure(tabId)
   ============================================================ */

import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
import { figureThumb }                  from "/ui/thumbnailSettings.js";
import { renderCategories }              from "/ui/categories.js";
import { loadFiguresCategories }         from "./figuresDisplay.js";
import { manifest }                     from "/ui/manifest.js";
import { reportError }                  from "/ui/errorReport.js";
import { insertContainer }              from "./figureLayers.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { debugLog } from "/ui/debugLog.js";

/* openInsertFigure(tabId): the Insert Figure side panel. The saved figures are drawn by the
   Categories tab's own renderer (renderCategories, ui/categories.js), so the cards, pictures or
   names, and the scrolling match the Categories tab. Clicking a figure inserts it and closes the panel. */
export function openInsertFigure(tabId) {
  showOffcanvas({
    title: "Insert Figure",
    // renderCategories moved the shared #categories list into this panel; when the panel closes, the
    // figure categories are drawn again, which moves the list back to the Categories tab.
    onClose: () => loadFiguresCategories(),
    buildBody: (body) => {
      body.id = "insertFigureList";
      body.innerHTML = "<div style='color:#666'>Reading the saved figures...</div>";
      savedFigureGroups().then((groups) => {
        if (!groups.length) {
          body.innerHTML = "<div style='color:#666'>No saved figures yet. Save a figure first.</div>";
          return;
        }
        const descriptor = groups.map((group) => ({
          title: group.category,
          items: group.figures.map((fig) => ({
            name:     fig.title,
            thumb:    figureThumb(fig.category, fig.path.replace(/\.json$/i, "")),
            onClick:  () => { hideOffcanvas(); insertSavedFigure(tabId, fig.category, fig.path, fig.title); }
          }))
        }));
        renderCategories("insertFigureList", descriptor);
      });
    }
  });
} // end openInsertFigure


/* savedFigureGroups: the saved figures by category, from the figures manifests:
   [ { category, figures: [ { title, path, category } ] }, ... ]. */
async function savedFigureGroups() {
  let items;
  try { items = await manifest.get("figures"); } catch (err) { return []; }
  const cats = manifest.getRegistry("figures") || [];
  const out = [];
  cats.forEach((category, i) => {
    const figures = (items[i] || []).filter(e => e.categories !== false).map((e) => ({
      title: e.title || e.filename || e.path,
      path:  e.path,
      category
    }));
    if (figures.length) out.push({ category, figures });
  });
  return out;
} // end savedFigureGroups





/* insertSavedFigure: fetches a saved figure file and inserts a copy of it as a container. */
async function insertSavedFigure(tabId, category, path, title) {
  debugLog(() => "insert saved figure " + category + "/" + path + " into " + tabId);
  let source;
  try {
    const res = await fetch("/figures/" + encodeURIComponent(category) + "/" + encodeURIComponent(path), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    source = await res.json();
    if (!Array.isArray(source?.layers)) throw new Error("the file is not a figure");
  } catch (err) {
    reportError("Inserting container " + category + "/" + path, err, "file:/figures/" + category + "/" + path);
    showNotice("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return;
  }
  try { insertContainer(tabId, source, title); } catch (err) { showNotice(err.message); }
} // end insertSavedFigure
