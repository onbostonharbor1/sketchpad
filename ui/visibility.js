/* ui/visibility.js
   ============================================================
   Show and hide, held in state (S13, 2026-12-07)
   ============================================================
   Role:
     The one place anything on the page is shown or hidden. Whether a
     fixed element of the page shows (one of index.html's regions, or
     anything else with an id) is a fact in uiState.visibility, written
     when it changes; this file then puts that fact on the page. Nothing
     else sets style.display (Barry's rule: state first, and nothing
     reads the page to find out what is showing).

   Two kinds of thing:
     an element with an id    setShown(id, shown, how): recorded in
                              uiState.visibility[id] = { shown, how },
                              then applied. applyVisibility() applies
                              every recorded one again, after a region
                              is rebuilt.
     an element built by code without an id (a popup, a widget's own
                              field, a picture in a card): showElement()
                              sets it directly; it lives and dies with
                              the content around it, so there is nothing
                              lasting to record.
   showElement(el, shown, how) takes either: it records by the element's
   id when it has one, so callers need not know which kind they hold.

   how is the display value when shown: "" for the element's own (from
   the CSS), or "block", "flex", "grid". Hidden is always "none".

   Exports:
     setShown(id, shown, how)
     showElement(el, shown, how)
     isShown(id)
     applyVisibility()
   ============================================================ */

import { uiState } from "/ui/uiState.js";


/* put: writes one element's display. The only style.display assignment in ui/. */
function put(el, shown, how) {
  el.style.display = shown ? how : "none";
} // end put


/* setShown: records whether the element with this id shows, then shows or hides it. */
export function setShown(id, shown, how = "") {
  uiState.visibility[id] = { shown: !!shown, how };
  const el = document.getElementById(id);
  if (el) put(el, !!shown, how);
} // end setShown


/* showElement: shows or hides an element; one with an id is recorded (setShown). */
export function showElement(el, shown, how = "") {
  if (!el) return;
  if (el.id && document.getElementById(el.id) === el) setShown(el.id, shown, how);
  else put(el, !!shown, how);
} // end showElement


/* isShown: what the state says about the element with this id (true when nothing is recorded). */
export function isShown(id) {
  const rec = uiState.visibility[id];
  return rec ? rec.shown : true;
} // end isShown


/* applyVisibility: puts every recorded fact on the page again (after a rebuild). */
export function applyVisibility() {
  for (const [id, rec] of Object.entries(uiState.visibility)) {
    const el = document.getElementById(id);
    if (el) put(el, rec.shown, rec.how);
  }
} // end applyVisibility

// end visibility.js
