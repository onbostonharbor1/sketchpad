/* menuManager.js
   ------------------------------------------------------------
   Caption Menu Manager (non-IIFE, lazy-init capable)
   ------------------------------------------------------------
   Shows one drop-down menu at a time under the button that opened it.

   An item is { label, onClick, disabled, tooltip }, or a heading:
   { heading: "Figure" } is a small grey title that groups the items
   under it and cannot be clicked (since 2026-12-02).
   { label, submenu: [items] } is a pull-off: resting the mouse on it
   opens its items beside it, one level deep.

   open(items, anchor) opens leftward under a right-hand button (the
   caption's "⋯"). open(items, anchor, { opensRight: true }) opens to the
   right of the anchor instead, for something at the left of the screen
   (the Figures layer strip).
*/

// import { showHelpOverlay }  from "./overlay.js";
// import { fileLayer }        from "./fileLayer.js";
// import { manifest }         from "./manifest.js";
// import { loadHelpManifest } from "./help.js";
import { buildHelpItem }    from "./help.js";

import { showElement } from "/ui/visibility.js";
import { uiState } from "/ui/uiState.js";
let menuEl = null;
let outsideHandler = null;
let escHandler = null;
let ready = false;

/* initMenuManager: marks the menu manager ready. */
export function initMenuManager() {
  ready = true;
} // end initMenuManager

/* ensureReady: throws if the menu manager has not been started. */
function ensureReady() {
  if (!ready) {
    throw new Error("menuManager: not initialized (call initMenuManager first)");
  }
} // end ensureReady

/* ensureArray: value if it is an array; throws otherwise. */
function ensureArray(value, msg = "menuManager: expected array") {
  if (!Array.isArray(value)) {
    throw new Error(`${msg}. Received: ${typeof value}`);
  }
  return value;
} // end ensureArray


/* validateItems: checks that each menu item has a label and an onClick, and throws if not. */
function validateItems(items) {
  ensureArray(items, "menuManager: items must be an array");

  items.forEach((item, idx) => {
    if (item && typeof item.heading === "string") return;     // a heading: nothing to click
    if (item && Array.isArray(item.submenu)) {                 // a pull-off: its items are checked instead
      if (typeof item.label !== "string") throw new Error(`menuManager: item[${idx}] missing label`);
      validateItems(item.submenu);
      return;
    }
    if (!item || typeof item.label !== "string") {
      throw new Error(`menuManager: item[${idx}] missing label`);
    }
    if (!item.disabled && typeof item.onClick !== "function") {
      throw new Error(
        `menuManager: item[${idx}].onClick must be function for enabled items`
      );
    }
  });

  return items;
} // end validateItems

/* createMenuItem: one menu item. */
function createMenuItem(label, onClick, disabled = false) {
  if (typeof label !== "string") {
    throw new Error("createMenuItem: label must be string");
  }
  return { label, onClick, disabled };
} // end createMenuItem

/* positionMenu: places the menu just below the button that opened it, or
   to its right when opensRight is set. */
function positionMenu(anchor, menuEl, opensRight = false) {
  const rect = anchor.getBoundingClientRect();
  const scrollLeft = window.pageXOffset;
  const scrollTop = window.pageYOffset;

  menuEl.style.position = "absolute";
  if (opensRight) {
    menuEl.classList.add("opens-right");
    menuEl.style.left = `${rect.right + scrollLeft + 4}px`;
    menuEl.style.top  = `${rect.top + scrollTop}px`;
    return;
  }
  menuEl.style.left = `${rect.left + scrollLeft}px`;
  menuEl.style.top = `${rect.bottom + scrollTop + 4}px`;
} // end positionMenu

/* close: removes the open menu and stops listening for clicks outside it. */
function close() {
  if (menuEl && menuEl.parentNode) {
    menuEl.parentNode.removeChild(menuEl);
  }
  menuEl = null;

  if (outsideHandler) {
    document.removeEventListener("mousedown", outsideHandler);
    outsideHandler = null;
  }
  if (escHandler) {
    document.removeEventListener("keydown", escHandler);
    escHandler = null;
  }
} // end close

/* open: shows a menu of items below an anchor element; a click on an item runs it, a click elsewhere closes
   the menu. */
function open(items, anchor, options = {}) {
  ensureReady();

  // Command search (ui/commandSearch.js) is collecting the items: keep them, show nothing.
  if (uiState.menuCapture) {
    uiState.menuCapture.push(...items);
    return;
  }

  if (!Array.isArray(items))
    throw new Error("menuManager.open: items must be an array");

  if (!anchor || !(anchor instanceof HTMLElement))
    throw new Error("menuManager.open: anchor must be a DOM element");

  validateItems(items);
  close();

  menuEl = document.createElement("div");
  menuEl.className = "caption-menu";
  fillMenu(menuEl, items);

  const wrapper = document.getElementById("wrapper");
  if (!wrapper) throw new Error("menuManager: #wrapper not found");
  wrapper.appendChild(menuEl);

  positionMenu(anchor, menuEl, options.opensRight === true);

  outsideHandler = (ev) => {
    if (menuEl && !menuEl.contains(ev.target) && ev.target !== anchor) {
      close();
    }
  };
  document.addEventListener("mousedown", outsideHandler);

  escHandler = (ev) => {
    if (ev.key === "Escape") close();
  };
  document.addEventListener("keydown", escHandler);
} // end open


/* fillMenu: the items (headings, items, pull-offs) into a menu element.
   A pull-off's items are a second menu inside its row, shown beside it
   while the mouse is on the row; it is inside the menu, so a click on it
   is not a click outside. */
function fillMenu(menuBox, items) {
  items.forEach((item) => {
    if (typeof item.heading === "string") {
      const headingEl = document.createElement("div");
      headingEl.className = "caption-menu-heading";
      headingEl.textContent = item.heading;
      menuBox.appendChild(headingEl);
      return;
    }

    const el = document.createElement("div");
    el.className = "caption-menu-item";
    el.textContent = item.label;

    if (Array.isArray(item.submenu)) {
      el.classList.add("has-submenu");
      el.textContent = item.label + "  \u25B8";       // a small right-pointing triangle
      if (item.tooltip) el.title = item.tooltip;
      const sub = document.createElement("div");
      sub.className = "caption-menu caption-submenu";
      fillMenu(sub, item.submenu);
      el.appendChild(sub);
      el.addEventListener("mouseenter", () => { showElement(sub, true, "block"); });
      el.addEventListener("mouseleave", () => { showElement(sub, false); });
      menuBox.appendChild(el);
      return;
    }

    // Add tooltip if provided
    if (item.tooltip) {
      el.title = item.tooltip;
    }
    if (item.key) el.dataset.key = item.key;     // what the item stands for (tests find it by this)

    if (item.disabled) {
      el.classList.add("disabled");
    } else {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();          // a pull-off's item is inside its row: run once
        close();
        item.onClick();
      });
    }

    menuBox.appendChild(el);
  });
} // end fillMenu

/* clear: closes any open menu. */
function clear() {
  close();
} // end clear





export const menuManager = {
  open,
  close,
  clear,
  createMenuItem,
  buildHelpItem,
  isReady() {
    return ready;
  }
}; // end menuManager
