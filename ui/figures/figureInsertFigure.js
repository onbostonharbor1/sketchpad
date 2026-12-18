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
import { manifest }                     from "/ui/manifest.js";
import { reportError }                  from "/ui/errorReport.js";
import { insertContainer }              from "./figureLayers.js";

const SMALL = 96;    // pixels: each picture in the grid


/* openInsertFigure(tabId): the Insert Figure side panel. */
export function openInsertFigure(tabId) {
  showOffcanvas({
    title: "Insert Figure",
    buildBody: (body) => {
      body.innerHTML = "<div style='color:#666'>Reading the saved figures...</div>";
      savedFigureGroups().then((groups) => {
        body.innerHTML = "";
        if (!groups.length) {
          body.innerHTML = "<div style='color:#666'>No saved figures yet. Save a figure first.</div>";
          return;
        }
        for (const group of groups) {
          const heading = document.createElement("div");
          heading.className = "insert-group-heading";
          heading.textContent = group.category;
          heading.style.cssText = "font-weight:bold; margin:10px 0 4px;";
          body.appendChild(heading);

          // Each category a card with its own scrolling list (as the Insert panel does).
          const grid = document.createElement("div");
          grid.className = "insert-group";
          grid.style.cssText = "display:flex; flex-wrap:wrap; gap:6px; padding:6px; border:1px solid #bbb; border-radius:6px;" +
                               " overflow-y:auto; max-height:" + (3 * (SMALL + 26) + 2 * 6 + 12) + "px;";
          body.appendChild(grid);
          for (const fig of group.figures) addCell(grid, fig, tabId);
        }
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
    const figures = (items[i] || []).map((e) => ({
      title: e.title || e.filename || e.path,
      path:  e.path,
      category
    }));
    if (figures.length) out.push({ category, figures });
  });
  return out;
} // end savedFigureGroups


/* addCell: one picture button for a saved figure. Clicking inserts it and closes the panel. */
function addCell(grid, fig, tabId) {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "insert-cell";
  cell.title = fig.category + " / " + fig.title;
  cell.style.cssText = "width:" + (SMALL + 8) + "px; height:" + (SMALL + 26) + "px; padding:2px; background:#fff; border:1px solid #999; cursor:pointer;";

  const img = document.createElement("img");
  img.src = figureThumb(fig.category, fig.path.replace(/\.json$/i, ""));
  img.width = SMALL; img.height = SMALL;
  img.alt = fig.title;
  // No picture yet: the name in the picture's place.
  img.onerror = () => {
    const name = document.createElement("div");
    name.textContent = fig.title;
    name.style.cssText = "height:" + SMALL + "px; display:flex; align-items:center; justify-content:center; font-size:12px;";
    img.replaceWith(name);
  };
  const label = document.createElement("div");
  label.textContent = fig.title;
  label.style.cssText = "font-size:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;";
  cell.appendChild(img);
  cell.appendChild(label);

  cell.onclick = () => {
    hideOffcanvas();
    insertSavedFigure(tabId, fig.category, fig.path, fig.title);
  };
  grid.appendChild(cell);
} // end addCell


/* insertSavedFigure: fetches a saved figure file and inserts a copy of it as a container. */
async function insertSavedFigure(tabId, category, path, title) {
  let source;
  try {
    const res = await fetch("/figures/" + encodeURIComponent(category) + "/" + encodeURIComponent(path), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    source = await res.json();
    if (!Array.isArray(source?.layers)) throw new Error("the file is not a figure");
  } catch (err) {
    reportError("Inserting container " + category + "/" + path, err, "file:/figures/" + category + "/" + path);
    window.alert("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return;
  }
  insertContainer(tabId, source, title);
} // end insertSavedFigure
