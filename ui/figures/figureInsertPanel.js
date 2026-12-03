/* figureInsertPanel.js
   ============================================================
   Figures Tab -- Insert by picture (Phase 12)
   ============================================================
   Role:
     The "Insert..." button beside the Insert Object list opens the side
     panel with a picture of every insertable object (the Draw tab's
     thumbnails, drawRegistry/<key>/images/thumb_<key>.png). Resting the
     mouse on a picture shows it large at the top of the panel; clicking
     it inserts that object as a new layer and closes the panel. An
     object with no picture yet shows its name instead (Utilities >
     Tools > Thumbnails > Regenerate makes the pictures).

   The pictures come in groups, each under a small heading: Shapes
   (Rectangle, Polygon, Ellipse) and Curves (the curve library) first,
   then every other object. Shapes and curves were caption buttons and a
   Curve... list until 2026-12-02; they head the panel now instead.

   The Insert Object list stays: it is quicker when you know the name.

   Exports:
     openInsertPanel(tabId)
   ============================================================ */

import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
import { drawThumb }                    from "/ui/thumbnailSettings.js";
import { listInsertableObjects, insertLayer } from "./figureLayers.js";

const SMALL = 96;    // pixels: each picture in the grid
const LARGE = 300;   // pixels: the preview at the top


/* openInsertPanel: the Insert an object side panel: a picture of every object, a larger preview on hover,
   click to insert. */
export function openInsertPanel(tabId) {
  showOffcanvas({
    title: "Insert an object",
    buildBody: (body) => {
      const preview = document.createElement("div");
      preview.id = "insertPreview";
      preview.style.cssText = "height:" + (LARGE + 24) + "px; text-align:center; border-bottom:1px solid #ccc; margin-bottom:8px;";
      preview.innerHTML = "<div style='padding-top:" + (LARGE / 2) + "px; color:#666'>Rest the mouse on a picture to see it here.</div>";
      body.appendChild(preview);

      for (const group of insertGroups()) {
        const heading = document.createElement("div");
        heading.className = "insert-group-heading";
        heading.textContent = group.title;
        heading.style.cssText = "font-weight:bold; margin:10px 0 4px;";
        body.appendChild(heading);

        const grid = document.createElement("div");
        grid.className = "insert-group";
        grid.style.cssText = "display:flex; flex-wrap:wrap; gap:6px;";
        body.appendChild(grid);
        addCells(grid, group.objects, tabId, preview);
      }
    }
  });
} // end openInsertPanel


/* insertGroups: the objects in the order the panel shows them: Shapes,
   Curves, then the rest, each group A to Z (listInsertableObjects
   already sorts by name). A group with nothing in it is left out. */
function insertGroups() {
  const reg = window.drawRegistry || {};
  const all = listInsertableObjects();
  const inCategory = (category) => all.filter((obj) => reg[obj.key]?.category === category);
  const groups = [
    { title: "Shapes", objects: inCategory("shapes") },
    { title: "Curves", objects: inCategory("curves") },
    { title: "Other objects", objects: all.filter((obj) => !["shapes", "curves"].includes(reg[obj.key]?.category)) }
  ];
  return groups.filter((group) => group.objects.length > 0);
} // end insertGroups


/* addCells: one picture button per object into grid. Resting the mouse
   on one shows it large in preview; clicking inserts it and closes the
   panel. */
function addCells(grid, objects, tabId, preview) {
  for (const obj of objects) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "insert-cell";
    cell.dataset.key = obj.key;
    cell.title = obj.name;
    cell.style.cssText = "width:" + (SMALL + 8) + "px; height:" + (SMALL + 26) + "px; padding:2px; background:#fff; border:1px solid #999; cursor:pointer;";

    const img = document.createElement("img");
    img.src = drawThumb(obj.key);
    img.width = SMALL; img.height = SMALL;
    img.alt = obj.name;
    // No picture yet: show the name in the picture's place.
    img.onerror = () => {
      const name = document.createElement("div");
      name.textContent = obj.name;
      name.style.cssText = "height:" + SMALL + "px; display:flex; align-items:center; justify-content:center; font-size:12px;";
      img.replaceWith(name);
    };
    const label = document.createElement("div");
    label.textContent = obj.name;
    label.style.cssText = "font-size:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;";
    cell.appendChild(img);
    cell.appendChild(label);

    cell.onmouseenter = () => {
      preview.innerHTML = "";
      const big = document.createElement("img");
      big.src = drawThumb(obj.key);
      big.width = LARGE; big.height = LARGE;
      big.alt = obj.name;
      big.onerror = () => { big.replaceWith(document.createTextNode("(no picture yet)")); };
      const cap = document.createElement("div");
      cap.textContent = obj.name;
      cap.style.cssText = "font-weight:bold;";
      preview.appendChild(big);
      preview.appendChild(cap);
    };
    cell.onclick = () => {
      insertLayer(tabId, obj.key);
      hideOffcanvas();
    };
    grid.appendChild(cell);
  }
} // end addCells

// end figureInsertPanel.js
