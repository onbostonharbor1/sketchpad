/* ===========================================================
   iconBar.js
   -----------------------------------------------------------
   The icon bar (newGUI branch, 29 December 2026): a column at the left of
   the canvas, outside it, so it covers none of the drawing. It replaces the
   floating tool palette and the zoom keys that lay over the canvas's corners.
   It has three groups, with a line between them:
     tools      Move, Weld, Nail, Pan, Place   (Figures; ui/toolPalette.js)
     actions    a tab's picture keys           (Figures: Insert, Template, Sweep, Save, Nails;
                                                built by the tab into #iconActions)
     view       zoom out, zoom in, Fit, Done   (ui/canvasView.js, ui/placeMode.js)
   The bar and its buttons are declared in index.html. A button that has
   data-picture="name" gets that picture (ui/toolKeys.js) put in its
   .iconSlot, or in the button itself when it has no slot. The words under
   the tools are in the .iconCaption of the button. The labels cannot be
   selected (css/wrapper.css).

   Exports:
     installIconBar()    puts the pictures on the declared buttons; once, from main.js
   =========================================================== */

import { toolPicture } from "/ui/toolKeys.js";


/* installIconBar: puts each declared button's picture on it, and gives it the name a screen reader says. Once. */
export function installIconBar() {
  const bar = document.getElementById("iconBar");
  if (!bar || bar.dataset.wired === "yes") return;
  bar.dataset.wired = "yes";

  for (const button of bar.querySelectorAll("button[data-picture]")) {
    const slot = button.querySelector(".iconSlot") || button;
    slot.appendChild(toolPicture(button.dataset.picture));
    if (!button.getAttribute("aria-label")) button.setAttribute("aria-label", button.title.split(":")[0].split(" (")[0]);
  }
} // end installIconBar
