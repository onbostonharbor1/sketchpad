/* ===========================================================
   toolKeys.js
   -----------------------------------------------------------
   The row of small picture keys under the Commands button:
   Figures (Insert ..., Template..., Save, Undo, Redo, Nails) and
   Draw (Undo, Redo). Each key has a picture, a tooltip and the
   name a screen reader says. They go in #buttonExtras, which
   clearDivs() empties when the tab is left.

   Exports:
     toolPicture(picture)
     toolKey(id, picture, name, tooltip, onClick)
     toolRow(id, keys)
     wordKey(id, text, tooltip, onClick)
   =========================================================== */

// The pictures on the tool keys: SVG paths in a 20 by 20 box, drawn in the text colour.
const TOOL_PICTURES = {
  insert:   "M3 3h14v14H3z M10 6v8 M6 10h8",
  template: "M3 5h14v10H3z",
  save:     "M4 3h10l3 3v11H4z M7 3v5h6V3 M7 17v-5h7v5",
  undo:     "M8 5L4 9l4 4 M4 9h8a4 4 0 0 1 0 8H9",
  redo:     "M12 5l4 4-4 4 M16 9H8a4 4 0 0 0 0 8h3",
  sweep:    "M3 3h6v6H3z M11 3h6v6h-6z M3 11h6v6H3z M11 11h6v6h-6z",
  nails:    "M5 5h.1 M10 5h.1 M15 5h.1 M5 10h.1 M10 10h.1 M15 10h.1 M5 15h.1 M10 15h.1 M15 15h.1"
};

const SVG = "http://www.w3.org/2000/svg";


/* toolPicture: the small SVG picture named (a key of TOOL_PICTURES), drawn in the text colour. */
export function toolPicture(picture) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 20 20");

  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", TOOL_PICTURES[picture]);
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", picture === "nails" ? "3" : "1.6");     // the nails are fat dots
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("fill", "none");
  // The template picture is drawn dashed, like a guide.
  if (picture === "template") path.setAttribute("stroke-dasharray", "2 2");

  svg.appendChild(path);
  return svg;
} // end toolPicture


/* toolKey: one small key of the row, with its picture, its tooltip and the name a screen reader says. */
export function toolKey(id, picture, name, tooltip, onClick) {
  const key = document.createElement("button");
  key.type = "button";
  key.id = id;
  key.className = "tool-key";
  key.title = tooltip;
  key.setAttribute("aria-label", name);
  key.appendChild(toolPicture(picture));
  key.onclick = onClick;
  return key;
} // end toolKey


/* toolRow: a row holding the keys. */
export function toolRow(id, keys) {
  const row = document.createElement("div");
  row.id = id;
  row.className = "tool-row";
  row.append(...keys);
  return row;
} // end toolRow


/* wordKey: a key with words on it, under the row. */
export function wordKey(id, text, tooltip, onClick) {
  const key = document.createElement("button");
  key.type = "button";
  key.id = id;
  key.className = "cmdButton";
  key.textContent = text;
  key.title = tooltip;
  key.onclick = onClick;
  return key;
} // end wordKey
