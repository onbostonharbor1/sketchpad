/* drawNav.js
   ============================================================
   Draw Tab -- Subtab Management and Secondary Objects
   ============================================================
   Role:
     Owns everything related to the Draw tab's subtab bar --
     creating, switching, and deleting subtabs -- and the
     secondary objects system (discovery, offcanvas, loading).

     The Draw tab has a more complex subtab model than other
     tabs: subtabs are created dynamically as the user opens
     draw objects, and secondary objects (saved parameter
     variations) can be loaded into those subtabs.

   Architectural rules:
     * Does NOT own the TabSpec, init(), or restore(). draw.js.
     * Does NOT render category frames. drawCategories.js.
     * Does NOT build caption bars, menu items, or commands.
       drawCommands.js.
     * Reads and writes idsWithSecondaries via drawTabState.js.
     * setDrawCaption() and clearDrawCaption()
       are called here but live in drawCommands.js -- imported
       statically since drawCommands.js does NOT import drawNav.js
       (no cycle).

   Exports:
     setDrawSubtabs()
     addDrawSubtab(item)
     deleteTab(tabId)
     switchTab(tabId)
     markTabDirty(tabId)
     markTabClean(tabId)
     validateOpenSecondaryTabs()
     updateSecondariesDiscovery()
     showSecondaryOffcanvas(primaryId)
     loadSecondaryObjectInTab(primaryId, item, list, index)
   ============================================================ */

import { clearDivs } from "/ui/uiUtilities.js";
import { isRegistryEntry, makeDrawInstance } from "/ui/draw/drawInstance.js";
import { applyObjectDefaults } from "/ui/settings.js";
import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
import { renderThumbnailGrid } from "/ui/thumbnails.js";
import { getIDsWithSecondaries, listSecondaries, loadSecondary, secondaryPicture } from "/ui/secondaryObjects.js";
import { drawActiveTab }                                        from "/ui/draw/drawRunner.js";
import { getIdsWithSecondaries, setIdsWithSecondaries }        from "./drawTabState.js";
import { renderDrawCategories }                                from "./drawCategories.js";
import {
  setDrawCaption,
  clearDrawCaption
}                                                              from "./drawCommands.js";
import { armInteractor, disarmInteractor } from "/ui/interactor.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { uiState } from "/ui/uiState.js";
import { reportError } from "/ui/errorReport.js";
import { debugLog } from "/ui/debugLog.js";
import { noteOpened } from "/ui/recentAll.js";
import { drawThumb } from "/ui/thumbnailSettings.js";


/* ============================================================
   Constants
   ============================================================ */
const DEFAULT_DRAW_SUBTAB = "tab-categories";


/* ============================================================
   setDrawSubtabs()
   ============================================================ */
/* setDrawSubtabs: builds the Draw subtab bar: Categories, Experiment, then a subtab for each open object. */
export function setDrawSubtabs() {

  const el = document.getElementById("subtabs");
  if (!el) throw new Error("setDrawSubtabs: #subtabs not found");

  el.innerHTML = "";

  const bar = document.createElement("ul");
  bar.className = "nav nav-tabs draw-subtabs";
  el.appendChild(bar);

  const ids = Object.keys(uiState.draw.tabs || {});

  // The two category subtabs are always there, first (Experiment: 25 December).
  if (!ids.length) {
    addDrawSubtab({ name: "Categories" });
    addDrawSubtab({ name: "Experiment" });
    switchTab(DEFAULT_DRAW_SUBTAB);
    return;
  }

  ids.forEach((id) => {
    const info = uiState.draw.tabs[id];
    const name = (info.type === "categories")
      ? (id === DEFAULT_DRAW_SUBTAB ? "Categories" : "Experiment")
      : (info.drawRegistry?.name || id.replace(/^tab-/, ""));
    addDrawSubtab({ name, entry: info.drawRegistry });
  });

} // end setDrawSubtabs


/* noteDrawOpened: puts an object just opened from the list first in Home's Recent (worklist item 276). The registry
   object is found by its key, the one the list and Home use. */
function noteDrawOpened(registryObject, name) {
  const key = Object.keys(window.drawRegistry || {}).find((k) => window.drawRegistry[k] === registryObject);
  if (key) noteOpened("draw", "draw:" + key, name, drawThumb(key));
} // end noteDrawOpened


/* ============================================================
   addDrawSubtab(item)
   ============================================================ */
/* addDrawSubtab: opens an object in its own subtab (or switches to it if already open) and draws it. */
export function addDrawSubtab(item) {

  clearDivs();

  const bar = document.querySelector("#subtabs ul");
  if (!bar) throw new Error("addDrawSubtab: #subtabs ul not found");

  const tabId = "tab-" + item.name.replace(/\s+/g, "-").toLowerCase();

  bar.querySelectorAll(".nav-link").forEach((b) => b.classList.remove("active"));

  const li  = document.createElement("li");
  li.className = "nav-item";

  const btn = document.createElement("button");
  btn.className     = "nav-link active";
  btn.dataset.tabId = tabId;
  btn.addEventListener("click", () => switchTab(tabId));

  const label = document.createElement("span");
  label.className   = "tab-label";
  label.textContent = item.name;
  btn.appendChild(label);

  const isList = item.name === "Categories" || item.name === "Experiment";   // no close cross, no object

  if (!isList) {
    const closeBtn = document.createElement("span");
    closeBtn.textContent = "×";
    closeBtn.className   = "tab-close";
    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      deleteTab(tabId);
    });
    btn.appendChild(closeBtn);
  }

  li.appendChild(btn);
  bar.appendChild(li);

  if (isList) {

    uiState.draw.tabs[tabId]  = { type: "categories" };
    uiState.draw.activeSubtab = tabId;
    renderDrawCategories();
    clearDrawCaption();

  } else {

    // A private copy of a shared registry object (drawInstance.js); a tab's
    // own copy, handed back when the subtabs are rebuilt, is used as it is.
    const fresh = isRegistryEntry(item.entry);
    const entry = fresh ? makeDrawInstance(item.entry) : item.entry;
    if (fresh) applyObjectDefaults(entry.params);   // Settings > New objects (S11)
    if (fresh) noteDrawOpened(item.entry, item.name);
    entry.init();

    if (entry.interactive && entry.params.points) {
      armInteractor(entry);
      if (window.interactor?.draw) window.interactor.draw();
    }

    uiState.draw.tabs[tabId] = {
      type:         "object",
      drawRegistry: entry,
      dirty:        false,
      parameters:   entry.params
    };

    uiState.draw.activeSubtab = tabId;
    drawActiveTab();
    setDrawCaption(entry);
  }

} // end addDrawSubtab


/* ============================================================
   deleteTab(tabId)
   ============================================================ */
/* deleteTab: closes an object's subtab and shows its neighbour. */
export function deleteTab(tabId) {

  const bar  = document.querySelector("#subtabs ul");
  if (!bar) throw new Error("deleteTab: #subtabs ul not found");

  const btns = Array.from(bar.querySelectorAll(".nav-link"));
  const idx  = btns.findIndex((b) => b.dataset.tabId === tabId);
  if (idx === -1) return;

  btns[idx].parentElement.remove();
  delete uiState.draw.tabs[tabId];

  const neighbor = btns[idx + 1] || btns[idx - 1];
  neighbor ? switchTab(neighbor.dataset.tabId) : setDrawSubtabs();

} // end deleteTab


/* ============================================================
   switchTab(tabId)
   ============================================================ */
/* switchTab: makes a subtab the active one and draws what it holds. */
export function switchTab(tabId) {

  const bar = document.querySelector("#subtabs ul");
  if (!bar) return;

  bar.querySelectorAll(".nav-link").forEach((btn) => btn.classList.remove("active"));
  const btn = bar.querySelector(`[data-tab-id="${tabId}"]`);
  if (btn) btn.classList.add("active");

  uiState.draw.activeSubtab = tabId;

  disarmInteractor();
  if (window.interactor)       window.interactor.target = null;

  clearDivs();

  const info = uiState.draw.tabs[tabId];
  if (!info) return;

  if (info.type === "categories") {
    renderDrawCategories();
    clearDrawCaption();
  } else {
    drawActiveTab();
    const entry = info.drawRegistry;
    setDrawCaption(entry);
    if (entry?.interactive && entry.params?.points) {
      armInteractor(entry);
      if (window.interactor?.draw) window.interactor.draw();
    }
  }

} // end switchTab


/* ============================================================
   markTabDirty(tabId)
   ============================================================ */
/* markTabDirty: marks a subtab as changed since it was opened (a mark on its label). */
export function markTabDirty(tabId) {

  const info = uiState.draw.tabs[tabId];
  if (!info || info.dirty) return;

  info.dirty = true;

  const btn   = document.querySelector(`[data-tab-id="${tabId}"]`);
  const label = btn?.querySelector(".tab-label");
  if (label && !label.textContent.endsWith(" *")) {
    label.textContent += " *";
  }

} // end markTabDirty


/* ============================================================
   markTabClean(tabId)
   ============================================================ */
/* markTabClean: clears a subtab's changed mark. */
export function markTabClean(tabId) {

  const info = uiState.draw.tabs[tabId];
  if (!info) return;

  info.dirty = false;

  const btn   = document.querySelector(`[data-tab-id="${tabId}"]`);
  const label = btn?.querySelector(".tab-label");
  if (label) label.textContent = label.textContent.replace(/\s\*$/, "");

} // end markTabClean


/* ============================================================
   validateOpenSecondaryTabs()
   ============================================================ */
/* validateOpenSecondaryTabs: closes any open saved-settings subtab whose file has gone (archived or deleted). */
export async function validateOpenSecondaryTabs() {

  const tabs   = uiState.draw.tabs;
  const tabIds = Object.keys(tabs);

  for (const tabId of tabIds) {
    const info = tabs[tabId];
    if (!info.secondary) continue;

    const { primaryId, filename } = info.secondary;

    if (!getIdsWithSecondaries().has(primaryId)) {
      debugLog(() => `Closing tab ${tabId}: primary ${primaryId} has no secondaries.`);
      deleteTab(tabId);
      continue;
    }

    try {
      const list   = await listSecondaries(primaryId);
      const exists = list.some((item) => item.path === filename);

      if (!exists) {
        debugLog(() => `Closing tab ${tabId}: secondary ${filename} not found.`);
        deleteTab(tabId);
      } else {
        info.secondary.list  = list;
        info.secondary.index = list.findIndex((item) => item.path === filename);
      }
    } catch (e) {
      reportError("Draw: check the saved-settings tab " + tabId, e);
    }
  }

  setDrawSubtabs();

  if (!uiState.draw.tabs[uiState.draw.activeSubtab]) {
    switchTab(DEFAULT_DRAW_SUBTAB);
  }

} // end validateOpenSecondaryTabs


/* ============================================================
   updateSecondariesDiscovery()
   ============================================================ */
/* updateSecondariesDiscovery: asks the service which objects have saved settings, so their category entries
   can say so. */
export async function updateSecondariesDiscovery() {

  try {
    const list = await getIDsWithSecondaries();
    setIdsWithSecondaries(new Set(list));
  } catch (e) {
    reportError("Draw: find the objects that have saved settings", e);
  }

} // end updateSecondariesDiscovery


/* ============================================================
   showSecondaryOffcanvas(primaryId)
   ============================================================ */
/* showSecondaryOffcanvas: the side panel listing an object's saved settings; choosing one opens it. */
export async function showSecondaryOffcanvas(primaryId) {

  try {
    const list = await listSecondaries(primaryId);

    if (!list || list.length === 0) {
      showNotice("No secondary objects found.", "news");
      return;
    }

    showOffcanvas({
      title:    "Secondary Objects (" + primaryId + ")",
      bodyHtml: `<div id="secondaryThumbGrid">Loading thumbnails...</div>`
    });

    const buildSrc = (item) => secondaryPicture(primaryId, item);

    const onClick = async (item, idx) => {
      await loadSecondaryObjectInTab(primaryId, item, list, idx);
      hideOffcanvas();
    };

    renderThumbnailGrid("secondaryThumbGrid", list, buildSrc, onClick);

  } catch (e) {
    reportError("Draw: list the saved settings", e);
    showNotice("Error loading secondaries.");
  }

} // end showSecondaryOffcanvas


/* ============================================================
   loadSecondaryObjectInTab(primaryId, item, list, index)
   ============================================================ */
/* loadSecondaryObjectInTab: reads one saved setting and opens it in a subtab as a copy of its object with
   those settings. */
export async function loadSecondaryObjectInTab(primaryId, item, list, index) {

  const content = await loadSecondary(primaryId, item.path);

  if (!content) {
    showNotice("Failed to load object data.");
    return;
  }

  const primaryEntry = window.drawRegistry[primaryId];
  if (!primaryEntry) throw new Error("loadSecondaryObjectInTab: primary not found: " + primaryId);

  // A private copy whose settings are the primary's defaults with the
  // saved variation's values on top (both deep-copied).
  const mergedEntry        = makeDrawInstance(primaryEntry,
                               Object.assign(structuredClone(primaryEntry.params), structuredClone(content.params)));
  mergedEntry.name         = content.name;

  addDrawSubtab({ name: content.name, entry: mergedEntry });

  const activeId = uiState.draw.activeSubtab;
  const info     = uiState.draw.tabs[activeId];

  info.secondary = {
    primaryId,
    filename:  item.path,
    name:      content.name,
    list,
    index
  };

  setDrawCaption(mergedEntry);

} // end loadSecondaryObjectInTab
