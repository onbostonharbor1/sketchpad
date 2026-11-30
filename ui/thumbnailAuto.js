/* ui/thumbnailAuto.js
   ------------------------------------------------------------
   Makes a missing thumbnail picture without being asked (30 November
   2026), so a file copied in with VS Code gets its picture in the lists
   without a trip to Utilities > Tools > Thumbnails > Regenerate thumbnails.

   Two cases:
     Pictures (Gallery > Ideabook and Gallery > Patterns). When a category
       list finds an item whose thumbnail file is missing, the picture is
       shrunk off the page and written, and the list then shows it in place
       of the name. Nothing on screen is disturbed.
     Scripts (Patterns and Gallery > Scripts). The first time a script is
       run and drawn, if it has no thumbnail, the drawing just made is saved
       as its thumbnail. Scripts are not run in the background, because they
       draw on the shared canvas the page is using. Scripts that animate are
       left out, as Regenerate leaves them out.

   Each thumbnail is tried once per page load: one that fails (no Node
   service, an unreadable picture) is not tried again until the page is
   reloaded. A failure only goes to the console; the list keeps the name.

   Exports:
     makeMissingPicture(thumbSrc, label)   called by ui/categories.js
     saveThumbnailAfterRun(scriptPath)             called by ui/scriptRunner.js
   ------------------------------------------------------------ */

import { listThumbnailTargets, makeThumbnail, isAnimatedSource } from "/ui/thumbnailMaker.js";
import { nodeDispatch }               from "/ui/nodeLayer.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE }            from "/ui/thumbnailSettings.js";

const tried = new Set();            // thumbnail paths already tried this page load
const made  = new Set();            // ... and of those, the ones written
let queue   = Promise.resolve();    // one thumbnail at a time


/* ------------------------------------------------------------
   makeMissingPicture(thumbSrc, label)
   ------------------------------------------------------------
   thumbSrc  the thumbnail path the list asked for and did not find
   label     the item's name, shown in place of the missing picture
   If thumbSrc belongs to a Gallery picture, make the thumbnail and put it
   back into the item. Anything else (a script, a Draw object, a figure)
   is left for its own route.
   ------------------------------------------------------------ */
export function makeMissingPicture(thumbSrc, label) {
  label.dataset.thumbWait = thumbSrc;                    // found again by showPicture
  queue = queue.then(async () => {
    try {
      if (made.has(thumbSrc)) { showPicture(thumbSrc); return; }   // made for an earlier drawing of the list
      const targets = await listThumbnailTargets(["Gallery images"]);
      const target  = targets.find((t) => t.thumbUrl === thumbSrc);
      // Not a Gallery picture (a script's thumbnail is made when it is run,
      // so it must not be marked as tried here), or tried already.
      if (!target || tried.has(thumbSrc)) return;
      tried.add(thumbSrc);
      await makeThumbnail(target);
      made.add(thumbSrc);
      showPicture(thumbSrc);
    } catch (err) {
      console.warn("makeMissingPicture: no thumbnail made for " + thumbSrc + ":", err);
    }
  });
} // end makeMissingPicture


/* showPicture: in every list item on screen that is showing its name
   while waiting for thumbSrc, put the picture in place of the name. (A
   list can be drawn again while a picture is being made, so the items
   are looked up now rather than remembered.) */
function showPicture(thumbSrc) {
  for (const label of document.querySelectorAll("#text span[data-thumb-wait]")) {
    if (label.dataset.thumbWait !== thumbSrc) continue;
    const itemEl = label.parentElement;
    const img = document.createElement("img");
    img.className = "cat-thumb";
    img.alt = label.textContent;
    img.style.width  = label.dataset.thumbSize + "px";
    img.style.height = label.dataset.thumbSize + "px";
    img.src = thumbSrc + "?t=" + Date.now();             // not the browser's remembered "missing"
    label.replaceWith(img);
    if (itemEl) itemEl.classList.add("has-thumb");
  }
} // end showPicture


/* ------------------------------------------------------------
   saveThumbnailAfterRun(scriptPath)
   ------------------------------------------------------------
   Called just after a script was run and drawn for viewing. If it is a
   Patterns or Gallery script with no thumbnail yet, and it does not
   animate, the canvas as drawn is written as its thumbnail.
   ------------------------------------------------------------ */
export async function saveThumbnailAfterRun(scriptPath) {
  if (!window.drawCanvas) return;
  // Take the picture first, before anything else can draw.
  const pngBase64 = buildCanvasThumbnailBase64(window.drawCanvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);
  try {
    const targets = await listThumbnailTargets(["Patterns", "Gallery scripts"]);
    const target  = targets.find((t) => t.sourcePath === scriptPath);
    if (!target || tried.has(target.thumbUrl)) return;
    tried.add(target.thumbUrl);
    if (await pictureExists(target.thumbUrl)) return;
    const source = await (await fetch(scriptPath, { cache: "no-store" })).text();
    if (isAnimatedSource(source)) return;
    await nodeDispatch("writeThumbnail", { kind: target.kind, domain: target.domain, category: target.category, name: target.name, pngBase64 });
  } catch (err) {
    console.warn("saveThumbnailAfterRun: no thumbnail made for " + scriptPath + ":", err);
  }
} // end saveThumbnailAfterRun


/* pictureExists: whether a picture file is there. Vite answers a missing
   file with the app's home page, so only an image counts. */
async function pictureExists(url) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    return res.ok && (res.headers.get("content-type") || "").startsWith("image/");
  } catch (err) {
    return false;
  }
} // end pictureExists

// end thumbnailAuto.js
