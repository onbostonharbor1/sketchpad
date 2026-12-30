/* ===========================================================
   toolKeys.js
   -----------------------------------------------------------
   The row of small picture keys (Figures' row is in the icon bar, ui/iconBar.js; other rows under the Commands button):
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
  nails:    "M5 5h.1 M10 5h.1 M15 5h.1 M5 10h.1 M10 10h.1 M15 10h.1 M5 15h.1 M10 15h.1 M15 15h.1",
  // The icon bar's pictures (29 December 2026)
  move:     "M10 2v16 M2 10h16 M10 2l-2.5 2.5 M10 2l2.5 2.5 M10 18l-2.5-2.5 M10 18l2.5-2.5 M2 10l2.5-2.5 M2 10l2.5 2.5 M18 10l-2.5-2.5 M18 10l-2.5 2.5",
  weld:     "M3 10a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M9 10a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
  nail:     "M5 3.5h10 M10 3.5v12 M10 15.5l0 2",
  pan:      "M7 10V5a1 1 0 0 1 2 0v4 M9 9V4a1 1 0 0 1 2 0v5 M11 9V5a1 1 0 0 1 2 0v5 M13 10V7a1 1 0 0 1 2 0v6c0 3-2 5-5 5s-4-1-5-3l-2-3a1 1 0 0 1 2-1l1 1.5V10",
  place:    "M10 2v4 M10 14v4 M2 10h4 M14 10h4 M8 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  zoomout:  "M3 9a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M13 13l4 4 M6.5 9h5",
  zoomin:   "M3 9a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M13 13l4 4 M6.5 9h5 M9 6.5v5",
  fit:      "M3 7V3h4 M13 3h4v4 M17 13v4h-4 M7 17H3v-4",
  done:     "M4 10l4 4 8-8"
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
