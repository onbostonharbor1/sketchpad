/* ui/thumbnailPreview.js
   ============================================================
   Hover preview of a picture (Build 503)
   ============================================================
   Rest the pointer on a small picture (a category card's thumbnail, an
   Insert ... or Template... cell) for 400 ms and a larger copy shows
   beside it, with the picture's name under it. Its size is the setting
   previewSize (Utilities > Settings > Drawing), made smaller when the
   window has no room for it.

   The preview is the fixed #thumbnailPreview in index.html (a picture and
   a caption), shown and hidden through ui/visibility.js. It only copies
   the picture already loaded; it never runs the object's script.

   It goes away when the pointer leaves the picture, and at any press,
   key, scroll or window resize (a tab switch is a press, so no preview
   is left over a page that no longer has its picture).

   State: uiState.thumbnailPreview { timer, wired }.

   Exports:
     previewThumbnail(img)   gives one picture its hover preview
   ============================================================ */

import { setting }  from "./settings.js";
import { uiState }  from "./uiState.js";
import { setShown, isShown } from "./visibility.js";

const DELAY_MS = 400;        // how long the pointer rests before the preview shows
const GAP      = 8;          // between the picture and the preview, in pixels
const SMALLEST = 48;         // with less room than this, no preview


/* hidePreview: cancels a preview about to show, and hides the one showing. */
function hidePreview() {
  clearTimeout(uiState.thumbnailPreview.timer);
  uiState.thumbnailPreview.timer = null;
  if (isShown("thumbnailPreview")) setShown("thumbnailPreview", false);
} // end hidePreview


/* wirePage: once, the presses, keys, scrolls and resizes that hide the preview. */
function wirePage() {
  if (uiState.thumbnailPreview.wired) return;
  uiState.thumbnailPreview.wired = true;
  document.addEventListener("pointerdown", hidePreview, true);
  document.addEventListener("keydown", hidePreview);
  window.addEventListener("resize", hidePreview);
  // Scrolling a picture into view can come just after the pointer arrives; the timer checks the
  // hover again before showing, so only a preview already showing is hidden here.
  document.addEventListener("scroll", () => { if (isShown("thumbnailPreview")) hidePreview(); }, true);
} // end wirePage


/* showPreview: shows the preview of img beside it, on the side with more room. */
function showPreview(img) {
  if (!img.isConnected || !img.matches(":hover") || !img.naturalWidth) return;
  const place = img.getBoundingClientRect();
  const onRight = innerWidth - place.right > place.left;
  const room = onRight ? innerWidth - place.right : place.left;
  const size = Math.min(setting("previewSize"), room - 36, innerHeight - 90);
  if (size < SMALLEST) return;

  const box = document.getElementById("thumbnailPreview");
  const picture = document.getElementById("thumbnailPreviewImage");
  picture.width  = size;
  picture.height = size;
  picture.src = img.currentSrc || img.src;
  document.getElementById("thumbnailPreviewName").textContent = img.alt;
  setShown("thumbnailPreview", true, "block");
  box.style.left = (onRight ? place.right + GAP : place.left - box.offsetWidth - GAP) + "px";
  box.style.top  = Math.max(4, Math.min(place.top, innerHeight - box.offsetHeight - 4)) + "px";
} // end showPreview


/* previewThumbnail: gives img its hover preview. Not for touch: a touch is a choice, not a hover. */
export function previewThumbnail(img) {
  wirePage();
  img.addEventListener("pointerleave", hidePreview);
  img.addEventListener("pointerenter", (event) => {
    hidePreview();
    if (event.pointerType === "touch") return;
    uiState.thumbnailPreview.timer = setTimeout(() => showPreview(img), DELAY_MS);
  });
} // end previewThumbnail
