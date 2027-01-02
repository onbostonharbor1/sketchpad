/* ui/nextPrevOverlay.js
   ------------------------------------------------------------
   Next/Prev Click-Zone Overlay (Region Overlay, NOT overlayManager)
   ------------------------------------------------------------
   Purpose:
     Provide an alternate navigation input surface for any tab
     that already has Prev/Next logic.

   Behavior:
     - A transparent overlay sits on top of a target region.
     - Left 25% click zone triggers onPrev.
     - Right 25% click zone triggers onNext.
     - Faint chevrons appear in each zone.
     - Middle 50% is inert (does not capture clicks).
     - Left arrow does onPrev and Right arrow does onNext, while the overlay is enabled (worklist item 278,
       Barry 1 January 2027). The keys are ignored while the keyboard is in a slider, select or text box, and
       on key repeat (one press, one step). Up and Down are left alone. When a slider drag ends the slider
       is let go of, so the arrows go back to navigating.

   Requirements:
     - index.html must include:  <div id="overlay-nextprev"></div>
     - CSS must position overlay correctly (absolute within a
       position:relative target container).
*/

import { showElement } from "/ui/visibility.js";
const OVERLAY_ID = "overlay-nextprev";
const CONTROL_TAGS = ["INPUT", "SELECT", "TEXTAREA"];

// Whether the key and pointer listeners are on the document (a const object, not a module-level let).
const listening = { on: false };

let overlayEl     = null;
let leftZoneEl    = null;
let rightZoneEl   = null;

let currentOnPrev = null;
let currentOnNext = null;

/* ============================================================
   ensureOverlayElement()
============================================================ */
/* ensureOverlayElement: finds the Prev and Next overlay in the page, once. */
function ensureOverlayElement() {

  if (overlayEl) return;

  overlayEl = document.getElementById(OVERLAY_ID);
  if (!overlayEl) {
    throw new Error("nextPrevOverlay: #" + OVERLAY_ID + " not found (index.html missing it)");
  }

  overlayEl.innerHTML = "";
  showElement(overlayEl, false);

  // Build hit zones once; we only move the overlay around.
  const left  = document.createElement("div");
  const right = document.createElement("div");

  left.className  = "nextprev-zone nextprev-zone-left";
  right.className = "nextprev-zone nextprev-zone-right";

  // Icons (simple default; can be swapped later).
  const leftIcon = document.createElement("div");
  leftIcon.className = "nextprev-icon nextprev-icon-left";
  leftIcon.textContent = "‹";

  const rightIcon = document.createElement("div");
  rightIcon.className = "nextprev-icon nextprev-icon-right";
  rightIcon.textContent = "›";

  left.appendChild(leftIcon);
  right.appendChild(rightIcon);

  overlayEl.appendChild(left);
  overlayEl.appendChild(right);

  leftZoneEl  = left;
  rightZoneEl = right;

  leftZoneEl.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();

    if (!currentOnPrev) return;
    currentOnPrev();
  });

  rightZoneEl.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();

    if (!currentOnNext) return;
    currentOnNext();
  });

} // end ensureOverlayElement

/* ============================================================
   Arrow keys (worklist item 278)
============================================================ */
/* onArrowKey: Left does Prev and Right does Next. Ignores a key pressed in a control that uses the arrows itself
   (slider, select, text box), a repeat of a held key, and any key with Ctrl, Alt, Meta or Shift held. */
function onArrowKey(ev) {

  if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
  if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || ev.shiftKey) return;
  if (ev.target && CONTROL_TAGS.includes(ev.target.tagName)) return;

  const action = ev.key === "ArrowLeft" ? currentOnPrev : currentOnNext;
  if (!action) return;

  ev.preventDefault();
  action();

} // end onArrowKey


/* onPointerRelease: after a drag on a slider, lets the slider go, so the arrow keys navigate again. */
function onPointerRelease() {

  const active = document.activeElement;
  if (active && active.tagName === "INPUT" && active.type === "range") active.blur();

} // end onPointerRelease


/* ============================================================
   enableNextPrevOverlay(spec)
   ------------------------------------------------------------
   Args:
     spec = {
       targetEl: <HTMLElement>,
       onPrev: <function>,
       onNext: <function>
     }
============================================================ */
export function enableNextPrevOverlay(spec) {

  if (!spec) throw new Error("enableNextPrevOverlay: spec missing");
  if (!spec.targetEl) throw new Error("enableNextPrevOverlay: targetEl missing");
  if (typeof spec.onPrev !== "function") throw new Error("enableNextPrevOverlay: onPrev must be a function");
  if (typeof spec.onNext !== "function") throw new Error("enableNextPrevOverlay: onNext must be a function");

  ensureOverlayElement();

  // Always ensure the overlay is actually attached to the target.
  // NOTE: target innerHTML="" can delete the overlay; in that case
  // parentElement will not be the target, even if currentTarget
  // still points there.
  if (overlayEl.parentElement !== spec.targetEl) {
    spec.targetEl.appendChild(overlayEl);
  }

  currentOnPrev = spec.onPrev;
  currentOnNext = spec.onNext;

  showElement(overlayEl, true, "block");

  if (!listening.on) {
    document.addEventListener("keydown", onArrowKey);
    document.addEventListener("pointerup", onPointerRelease);
    listening.on = true;
  }

} // end enableNextPrevOverlay



/* ============================================================
   disableNextPrevOverlay()
============================================================ */
/* disableNextPrevOverlay: hides the Prev and Next overlay and forgets its handlers. */
export function disableNextPrevOverlay() {

  ensureOverlayElement();

  showElement(overlayEl, false);

  currentOnPrev = null;
  currentOnNext = null;

  if (listening.on) {
    document.removeEventListener("keydown", onArrowKey);
    document.removeEventListener("pointerup", onPointerRelease);
    listening.on = false;
  }

} // end disableNextPrevOverlay

/* ============================================================
   disableAllNextPrevOverlays()
   ------------------------------------------------------------
   Exists for API symmetry and future expansion.
============================================================ */
export function disableAllNextPrevOverlays() {
  disableNextPrevOverlay();
} // end disableAllNextPrevOverlays
