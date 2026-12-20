// Preview the image already loaded by the grid. Never execute its script.
import { setting } from "./settings.js";

let timer, popup;
// Cancel any pending hover and remove the thumbnail preview.
function dismiss() {
  clearTimeout(timer);
  popup?.remove();
  popup = null;
}
document.addEventListener("pointerdown", dismiss, true);
// Scrolling the target into view can fire after pointerenter. The timer
// rechecks hover, so dismiss only an already visible image here.
document.addEventListener("scroll", () => { if (popup) dismiss(); }, true);
window.addEventListener("resize", dismiss);
document.addEventListener("keydown", dismiss);

// Schedule a larger thumbnail while the pointer stays on the image.
export function previewThumbnail(img) {
  img.addEventListener("pointerleave", dismiss);
  img.addEventListener("pointerenter", event => {
    dismiss();
    if (event.pointerType === "touch") return;
    timer = setTimeout(() => {
      if (!img.isConnected || !img.matches(":hover") || !img.naturalWidth) return;
      const r = img.getBoundingClientRect();
      const right = innerWidth - r.right > r.left;
      const room = right ? innerWidth - r.right : r.left;
      const size = Math.min(setting("previewSize"), room - 36, innerHeight - 90);
      if (size < 48) return;
      const box = document.createElement("figure");
      box.className = "thumbnail-preview";
      const picture = new Image(size,size);
      picture.src = img.currentSrc || img.src;
      picture.alt = "";
      const caption = document.createElement("figcaption");
      caption.textContent = img.alt;
      box.append(picture,caption);
      document.body.append(box);
      box.style.left = (right ? r.right + 8 : r.left - box.offsetWidth - 8) + "px";
      box.style.top = Math.max(4, Math.min(r.top,innerHeight-box.offsetHeight-4)) + "px";
      popup = box;
      const observer = new MutationObserver(() => {
        if (!box.isConnected || !img.isConnected || !img.getClientRects().length) {
          observer.disconnect();
          box.remove();
        }
      });
      observer.observe(document.body,{childList:true,subtree:true});
    },400);
  });
}
