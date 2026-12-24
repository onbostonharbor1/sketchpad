/* controls/widgets/guidesWidget.js
   ============================================================
   GUIDES WIDGET: tick boxes for an object's background guides
   ============================================================
   One control row labelled "Guides". The tick boxes sit in a fold
   that is closed at first, so the row takes one line; the fold's
   heading names the guides that are on ("none" when none are).

   The kinds offered come from the definition (def.options, set by
   ui/controls/builders/dataBuilder.js), or else from the draw side
   (guideKindsFor, draw/guideKinds.js). The choice is saved in the
   object's params as guides, a list of kind names, left out when
   nothing is ticked (Barry's VB2). An older file may hold one name
   instead of a list; it is read as a list of one.

   Exports:
     setGuidesControl(field, label, def, value, info, key, tabId)
   ============================================================ */

import { guideKindsFor } from "/draw/guideKinds.js";
import { redraw } from "/ui/scriptRedraw.js";


/* chosenList: the kinds now ticked, read from the object's params. */
function chosenList(info) {
  return [info.parameters.guides || []].flat();
} // end chosenList


/* headingText: the fold's heading: the guides that are on, or "none". */
function headingText(chosen) {
  return chosen.length ? chosen.join(", ") : "none";
} // end headingText


/* setGuidesControl: the Guides row: a closed fold of tick boxes, one per kind. */
export function setGuidesControl(field, label, def, value, info, key, tabId) {
  const kinds = def.options || guideKindsFor(info.drawRegistry);

  label.textContent = "Guides:";
  field.classList.add("ctrl-guides");

  const fold    = document.createElement("details");
  const heading = document.createElement("summary");
  heading.textContent = headingText(chosenList(info));
  fold.appendChild(heading);

  const boxes = document.createElement("div");
  boxes.className = "ctrl-guides-boxes";
  for (const kind of kinds) {
    const kindLabel = document.createElement("label");
    const tickBox   = document.createElement("input");
    tickBox.type    = "checkbox";
    tickBox.id      = tabId + "-guide-" + kind;
    tickBox.checked = chosenList(info).includes(kind);

    tickBox.addEventListener("change", () => {
      // The new list, in the order the kinds are offered; none ticked leaves guides out.
      const chosen = chosenList(info).filter(name => name !== kind);
      if (tickBox.checked) chosen.push(kind);
      const ordered = kinds.filter(name => chosen.includes(name));
      if (ordered.length) info.parameters.guides = ordered;
      else delete info.parameters.guides;
      heading.textContent = headingText(ordered);

      if (typeof info.onParamChange === "function") info.onParamChange();
      redraw(info);
    });

    kindLabel.appendChild(tickBox);
    kindLabel.appendChild(document.createTextNode(" " + kind));
    boxes.appendChild(kindLabel);
  }
  fold.appendChild(boxes);

  field.appendChild(label);
  field.appendChild(fold);
} // end setGuidesControl
