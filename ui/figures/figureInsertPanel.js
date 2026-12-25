/* figureInsertPanel.js
   ============================================================
   Figures Tab -- Insert by picture (Phase 12)
   ============================================================
   Role:
     The "Insert ..." button in the left column opens the side
     panel with a picture of every insertable object (the Draw tab's
     thumbnails, drawRegistry/<key>/images/thumb_<key>.png). Clicking
     a picture inserts that object as a new layer and closes the panel.
     An object with no picture yet shows its name instead (Utilities >
     Tools > Thumbnails > Regenerate makes the pictures).

     The pictures are drawn at the size the Categories tab uses
     (uiState.thumbnails.size, read each time the panel opens). The
     large preview that sat at the top of the panel was removed
     (worklist item 2, 19 December).

   The pictures come in groups, each under a small heading, the same
   groups as the Shapes, Curves and Draw categories (insertableGroups, figureLayers.js):
   Shapes and Curves first, then the other objects by their Draw
   category. Each group is a card with its own scrolling list (S26,
   2026-12-04).

   An object with saved settings has a > beside its picture (25 December): it
   lists them, and picking one inserts a layer holding a copy of its
   settings (the layer keeps no link to the saved file).

   addCells also renders the Template choices, including hover previews.

   Exports:
     openInsertPanel(tabId)
   ============================================================ */

import { previewThumbnail } from "/ui/thumbnailPreview.js";
import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
import { drawThumb }                    from "/ui/thumbnailSettings.js";
import { insertableGroups, insertLayer } from "./figureLayers.js";
import { uiState }                      from "/ui/uiState.js";
import { renderThumbnailGrid }          from "/ui/thumbnails.js";
import { getIDsWithSecondaries, listSecondaries, loadSecondary, secondaryPicture } from "/ui/secondaryObjects.js";
import { reportError }                  from "/ui/errorReport.js";


/* openInsertPanel: the Insert an object side panel: a picture of every object, click to insert. */
export function openInsertPanel(tabId) {
  showOffcanvas({
    title: "Insert an object",
    buildBody: (body) => {
      // The Categories tab's picture size, read now so the panel follows a change made there.
      const size = uiState.thumbnails.size;

      for (const group of insertGroups()) {
        const heading = document.createElement("div");
        heading.className = "insert-group-heading";
        heading.textContent = group.title;
        heading.style.cssText = "font-weight:bold; margin:10px 0 4px;";
        body.appendChild(heading);

        // Each group a card with its own scrolling list: about three rows
        // of pictures show (S24, S26).
        const grid = document.createElement("div");
        grid.className = "insert-group";
        grid.style.cssText = "display:flex; flex-wrap:wrap; gap:6px; padding:6px; border:1px solid #bbb; border-radius:6px;" +
                             " overflow-y:auto; max-height:" + (3 * (size + 26) + 2 * 6 + 12) + "px;";
        body.appendChild(grid);
        addCells(grid, group.objects, tabId, size);
      }
      addSettingsButtons(body, tabId).catch((err) => reportError("Insert: find the saved settings", err));
    }
  });
} // end openInsertPanel


/* addSettingsButtons: puts a > after the picture of each object that has saved settings. */
async function addSettingsButtons(body, tabId) {
  const withSettings = new Set(await getIDsWithSecondaries());
  for (const cell of body.querySelectorAll(".insert-cell")) {
    const key = cell.dataset.key;
    if (!withSettings.has(key)) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-sm btn-light insert-settings";
    button.dataset.key = key;
    button.textContent = ">";
    // Narrow, the height of the picture beside it.
    button.style.cssText = "width:18px; min-width:0; flex:0 0 18px; height:" + cell.style.height + "; padding:0;" +
                           " margin-left:-6px; border:1px solid #999;";
    button.title = "Saved settings of " + cell.title;
    button.onclick = () => openSettingsPanel(tabId, key, cell.title).catch((err) => reportError("Insert: list the saved settings", err));
    cell.after(button);
  }
} // end addSettingsButtons


/* openSettingsPanel: a picture of each saved setting of one object; click one to insert it. */
async function openSettingsPanel(tabId, key, name) {
  const list = await listSecondaries(key);
  showOffcanvas({ title: "Saved settings: " + name, bodyHtml: `<div id="secondaryThumbGrid"></div>` });
  renderThumbnailGrid("secondaryThumbGrid", list, (item) => secondaryPicture(key, item), (item) => {
    insertSetting(tabId, key, item).catch((err) => reportError("Insert: read a saved setting", err));
    hideOffcanvas();
  });
} // end openSettingsPanel


/* insertSetting: a new layer of the object with a copy of the saved settings laid over its defaults. */
async function insertSetting(tabId, key, item) {
  const content = await loadSecondary(key, item.path);
  insertLayer(tabId, key, { params: content.params });
} // end insertSetting


/* insertGroups: the objects in the order the panel shows them: Shapes,
   Curves, then the rest, each group A to Z (listInsertableObjects
   already sorts by name). A group with nothing in it is left out. */
function insertGroups() {
  return insertableGroups();         // the Shapes, Curves and Draw category groups (S26)
} // end insertGroups


/* addCells: one picture button per object into grid, each picture size pixels square. Clicking one
   calls choose(key) and closes the panel (Insert ... inserts the object; Template... passes
   insertTemplate). An object may bring its own
   picture (src); without one the Draw object's thumbnail is used, and with no picture at all the
   name shows in its place. */
export function addCells(grid, objects, tabId, size, choose = (key) => insertLayer(tabId, key)) {
  for (const obj of objects) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "insert-cell";
    cell.dataset.key = obj.key;
    cell.title = obj.name;
    cell.setAttribute("aria-label", obj.name);
    cell.style.cssText = "width:" + (size + 8) + "px; height:" + (size + 8) + "px; padding:2px; background:#fff; border:1px solid #999; cursor:pointer;";

    const img = document.createElement("img");
    previewThumbnail(img);
    const src = obj.src ?? drawThumb(obj.key);
    img.width = size; img.height = size;
    img.alt = obj.name;
    // No picture yet: show the name in the picture's place.
    img.onerror = () => {
      const name = document.createElement("div");
      name.textContent = obj.name;
      name.style.cssText = "height:" + size + "px; display:flex; align-items:center; justify-content:center; font-size:12px;";
      img.replaceWith(name);
    };
    // The name shows as a mouseover (cell.title), not as a label beneath the picture (worklist item 5).
    cell.appendChild(img);
    if (src) img.src = src; else img.onerror();

    cell.onclick = () => {
      choose(obj.key);
      hideOffcanvas();
    };
    grid.appendChild(cell);
  }
} // end addCells

// end figureInsertPanel.js
