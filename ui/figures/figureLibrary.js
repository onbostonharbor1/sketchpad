/* ===========================================================
   figureLibrary.js
   -----------------------------------------------------------
   The Library pane (newGUI branch, 29 December 2026): in the left column
   on a figure, every object that can be inserted, in the groups of
   Insert Object (Shapes, Curves, then the Draw categories; insertableGroups
   in figureLayers.js). A click on a name inserts it as a new layer of the
   figure on show, as Insert Object does. The groups fold; Shapes starts open.
   The pane is made once, when the first figure shows, and kept.
   The pane is declared in index.html (#libraryPane).

   Exports:
     refreshLibrary()   shows the pane on a figure, making it the first time
   =========================================================== */

import { showElement } from "/ui/visibility.js";
import { onScreenEditorId } from "./figureHost.js";
import { insertableGroups, insertLayer } from "./figureLayers.js";


/* buildLibrary: one fold-out per group, one button per object. */
function buildLibrary(pane) {
  const heading = document.createElement("div");
  heading.textContent = "LIBRARY";
  heading.style.cssText = "font-size:12px;letter-spacing:0.04em;color:#4a5560;margin-top:6px";
  pane.appendChild(heading);
  for (const group of insertableGroups()) {
    const details = document.createElement("details");
    details.open = group.title === "Shapes";
    const summary = document.createElement("summary");
    summary.textContent = group.title;
    details.appendChild(summary);
    for (const object of group.objects) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "library-item";
      item.textContent = object.name;
      item.title = "Insert " + object.name + " as a new layer";
      item.addEventListener("click", () => {
        const tabId = onScreenEditorId();
        if (tabId) insertLayer(tabId, object.key);
      });
      details.appendChild(item);
    }
    pane.appendChild(details);
  }
} // end buildLibrary


/* refreshLibrary: shown on a figure only; made the first time it is shown. */
export function refreshLibrary() {
  const pane = document.getElementById("libraryPane");
  const onFigure = !!onScreenEditorId();
  if (onFigure && pane.childElementCount === 0) buildLibrary(pane);
  showElement(pane, onFigure, "block");
} // end refreshLibrary
