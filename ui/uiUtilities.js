/* ===========================================================
   uiUtilities.js
   -----------------------------------------------------------
   clearDivs(): empties the regions every tab shares (#action, #caption, #text, #sketchpad, the
   figure sidebar, the extras under Commands, canvas layers) and disarms the interactor.
   keepScroll(element, key): keeps a view's reading place across that teardown (2026-12-04).
   declaredElement(id, host), weldInfoElement(), parkWeldInfo(): the elements declared in index.html that survive the
   teardown, and the Weld tab's contents (#weldInfo), which the controls' rebuild would otherwise destroy (item 242).
   Other helpers that used to live here are in offcanvas.js, commandsButton.js, thumbnails.js,
   rebuildSync.js and htmlText.js.
   =========================================================== */

import { canvasLayerManager } from "./canvasLayerManager.js";
import { disarmInteractor } from "/ui/interactor.js";
import { REGIONS } from "/ui/regions.js";
import { uiState } from "/ui/uiState.js";

import { showElement } from "/ui/visibility.js";
import { stopAnimation } from "/ui/scriptAnimation.js";
/* ------------------------------------------------------------
   clearDivs(args="")
   Empties the core divs shared by all tabs.

   Arguments:
     args - optional string id of an extra div to clear in addition
------------------------------------------------------------ */
/* Elements declared in index.html inside a region that is emptied on a tab
   switch (S14, 7 December). Emptying a region takes them out of the page but
   does not destroy them, so they are kept here, found once when this file
   loads (index.html has been read by then), and put back by declaredElement. */
const DECLARED = {
  categories:   document.getElementById("categories"),
  recent:       document.getElementById("recent"),
  drawControls: document.getElementById("drawControls"),
  weldInfo:     document.getElementById("weldInfo")       // the Weld tab's contents (item 242), kept while the controls are rebuilt
};

/* declaredElement: the element declared in index.html with this id (one of
   DECLARED), emptied, and put back at the end of host if it is not already
   in it (where a new one used to be added). Each use starts from an empty
   element, as a new one did before. */
export function declaredElement(id, host) {
  const el = DECLARED[id];
  if (!el) throw new Error("declaredElement: #" + id + " is not declared in index.html");
  el.innerHTML = "";
  if (host && el.parentNode !== host) host.appendChild(el);
  return el;
} // end declaredElement


/* weldInfoElement: the Weld tab's contents (#weldInfo), found even while it is out of the page. */
export function weldInfoElement() {
  return DECLARED.weldInfo;
} // end weldInfoElement


/* parkWeldInfo: puts the Weld tab's contents back in their parking place (#weldInfoHome) so that emptying the controls does not destroy them. */
export function parkWeldInfo() {
  const home = document.getElementById("weldInfoHome");
  if (DECLARED.weldInfo && home && DECLARED.weldInfo.parentNode !== home) home.appendChild(DECLARED.weldInfo);
} // end parkWeldInfo


/* clearDivs: the one shared teardown for every tab: stops recording the page's reading place, clears or hides each region listed in regions.js (and one more if the caller names it), clears the canvas overlay layers and the main canvas, and disarms the interactor. */
function clearDivs(args = "") {
    // An animation belongs to the tab being left (scriptAnimation.js).
    stopAnimation();
    // 0. The whole page's reading place belongs to the view being torn
    //    down; stop recording it before the page shrinks (keepScroll).
    delete document.scrollingElement.dataset.scrollKey;
    parkWeldInfo();     // the Weld tab's contents live in #action's controls; keep them out of the teardown

    // 1. Clear the regions listed in regions.js, plus one extra if the caller names it.
    const regions = [...REGIONS];
    if (args !== "") {
        regions.push({ id: args, clear: "empty-show" });
    }

    regions.forEach(({ id, clear }) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (clear === "hide") {
            showElement(el, false);     // tabs must explicitly show it again
            return;
        }
        el.innerHTML = "";
        if (clear === "empty-show") showElement(el, true, "");
        if (clear === "empty-hide") showElement(el, false);
    });

    // 2. Clear canvas overlay layers (pixels + HTML)
    canvasLayerManager.clearAll();

    // 3. Clear main canvas pixels (prevent ghosting)
    const canvas = window.drawCanvas;
    if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    // 4. Disarm interactor
    disarmInteractor();
} // end clearDivs

/* ============================================================
   keepScroll(element, key)
   ------------------------------------------------------------
   Keeps a long view's reading place (2026-12-04). Leaving a tab or
   subtab tears its view down (clearDivs), so a view rebuilt later
   would start at the top. keepScroll scrolls the element back to the
   place last recorded under key, then records the place as it is
   scrolled, written through to uiState.scroll at once (no saving step).
   Call it once the element has its content; call it again with a new key
   when the same element shows something else. Each view picks its key:
   Home > Help uses the page's path, so each page keeps its own place.
   For the session only: a reload starts at the top. For a view that scrolls
   with the whole page (the To Do list, a page of cards), pass
   document.scrollingElement.

   If the content arrives later (pictures still loading), the place is
   set again when the element first grows tall enough to reach it.
   ============================================================ */
function keepScroll(element, key) {
  if (!element || !key) return;
  const places = uiState.scroll;
  const want   = places[key] || 0;

  const restore = () => {
    if (want && element.scrollHeight - element.clientHeight >= want) {
      element.scrollTop = want;
      return true;
    }
    return !want;
  };
  if (!restore() && typeof ResizeObserver === "function") {
    // Not tall enough yet: try again as it grows, then stop watching.
    const watcher = new ResizeObserver(() => { if (restore()) watcher.disconnect(); });
    for (const child of element.children) watcher.observe(child);
    watcher.observe(element);
    setTimeout(() => watcher.disconnect(), 3000);
  }
  // The element remembers its current key, so a pane that shows one page
  // after another (Home > Help) records each page's place under its own
  // key with a single listener.
  // The whole page (document.scrollingElement) sends its scroll events to
  // window; clearDivs forgets the page's key, so another tab's scrolling
  // is not recorded as this view's.
  const first = !element.dataset.keepScroll;
  element.dataset.keepScroll = "on";
  element.dataset.scrollKey  = key;
  if (first) {
    const source = element === document.scrollingElement ? window : element;
    // Only the reader's own scrolling is recorded: a scroll within a second
    // of a wheel turn, a scrolling key, a press on the scroll bar or a touch. A view
    // being emptied and rebuilt also moves the place, back to the top, and
    // that must not overwrite where the reader was.
    const noteInput = () => { element.dataset.inputAt = String(Date.now()); };
    const SCROLL_KEYS = ["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "];
    source.addEventListener("wheel",     noteInput, { passive: true });
    source.addEventListener("touchmove", noteInput, { passive: true });
    source.addEventListener("keydown", (e) => { if (SCROLL_KEYS.includes(e.key)) noteInput(); }, { passive: true });
    // A press counts only on the scroll bar itself (the event's target is
    // the scrolling element), not on a button or subtab inside it.
    source.addEventListener("mousedown", (e) => {
      if (e.target === element || e.target === document.documentElement) noteInput();
    }, { passive: true });
    source.addEventListener("scroll", () => {
      const k = element.dataset.scrollKey;
      if (!k) return;
      if (Date.now() - Number(element.dataset.inputAt || 0) > 1000) return;
      places[k] = element.scrollTop;
    }, { passive: true });
  }
} // end keepScroll

export { clearDivs, keepScroll };
