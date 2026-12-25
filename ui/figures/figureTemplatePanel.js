/* figureTemplatePanel.js
   ============================================================
   Figures Tab -- the Template... panel (worklist item 3, 19 December)
   ------------------------------------------------------------
   Role:
     The Template... button sits in the left column beneath Insert ....
     Pressed, it opens an off-page panel of category frames, each a box of
     picture buttons with a name fallback:
       Guides     the guides (Ruler, Alignment grid)
       Artifacts  the artifacts (Rectangle, Polygon, Circle, and so on, and
                  Bounding box)
       then one frame per category of saved templates in Utilities >
       Templates (the template catalog, figureTemplateCatalog.js).
     Clicking a button inserts that template as a new layer and closes the
     panel. The choices come from figureTemplates.js and the catalog; this
     file only shows them.

   Exports:
     openTemplatePanel(tabId)
   ============================================================ */

import { addCells }                     from "./figureInsertPanel.js";
import { uiState }                      from "/ui/uiState.js";
import { showOffcanvas } from "/ui/offcanvas.js";
import { TEMPLATE_CHOICES, ARTIFACT_CHOICES, insertTemplate } from "./figureTemplates.js";
import { loadTemplateCatalog }          from "./figureTemplateCatalog.js";

/* openTemplatePanel(tabId): the Template... panel, filled from the choices
   and the catalog when it opens. */
export function openTemplatePanel(tabId) {
  showOffcanvas({
    title: "Template",
    buildBody: (body) => {
      body.appendChild(makeFrame("Guides", TEMPLATE_CHOICES, tabId));
      body.appendChild(makeFrame("Artifacts", ARTIFACT_CHOICES, tabId));
      // The catalog is read now, so a template saved since the page loaded is listed.
      loadTemplateCatalog().then((catalog) => {
        for (const category of catalog) {
          const choices = category.items.map((item) => ({
            value: "tpl:" + category.category + "/" + item.path,
            label: item.title,
            src: "/templates/" + encodeURIComponent(category.category) + "/images/thumb_"
               + encodeURIComponent(item.path.replace(/\.json$/i, "")) + ".png"     // the template's saved picture
          }));
          body.appendChild(makeFrame(category.category, choices, tabId));
        }
      });
    }
  });
} // end openTemplatePanel


/* makeFrame(title, choices, tabId): one bordered frame with a heading and
   a button for each choice. A click inserts the choice and closes the panel. */
function makeFrame(title, choices, tabId) {
  const frame = document.createElement("div");
  frame.className = "template-frame";
  frame.style.cssText = "margin:10px 0;";

  const heading = document.createElement("div");
  heading.textContent = title;
  heading.style.cssText = "font-weight:bold; margin-bottom:4px;";
  frame.appendChild(heading);

  const box = document.createElement("div");
  box.style.cssText = "display:flex; flex-wrap:wrap; gap:6px; padding:6px; border:1px solid #bbb; border-radius:6px;";
  // The same picture cells as Insert ... (addCells), about three rows of them, then a scroll bar.
  const size = uiState.thumbnails.size;
  box.className = "insert-group";
  box.style.maxHeight = (3 * (size + 26) + 24) + "px";
  box.style.overflowY = "auto";
  const objects = choices.map(({ value, label, src }) => ({
    key: value,
    name: label,
    src: src || templatePicture(value)
  }));
  addCells(box, objects, tabId, size, (key) => insertTemplate(tabId, key));
  for (const cell of box.querySelectorAll("button")) cell.classList.add("cmdButton");
  frame.appendChild(box);
  return frame;
} // end makeFrame

/* Small line pictures for the guides and artifacts, drawn as SVG paths in a 48-unit square. A choice
   with no picture of its own (no saved thumbnail) shows one of these; one not listed shows its name. */
const TEMPLATE_PICTURES = {
  guideRuler:        "M4 42 L44 6",
  alignmentGrid:     "M4 16H44 M4 32H44 M16 4V44 M32 4V44",
  templateRectangle: "M5 10H43V38H5Z",
  boundingBox:       "M4 6H44V42H4Z M8 30L22 11 40 39Z",
  templatePolygon:   "M24 3L45 18 37 43H11L3 18Z",
  templateEllipse:   "M4 24a20 15 0 1 0 40 0a20 15 0 1 0 -40 0",
  templateRadials:   "M24 24V4 M24 24L41 14 M24 24L41 34 M24 24V44 M24 24L7 34 M24 24L7 14"
};

/* templatePicture: the picture for a guide or artifact, as an image address, or "" when it has none. */
function templatePicture(key) {
  const path = TEMPLATE_PICTURES[key.replace("artifact:", "")];
  if (!path) return "";
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
            + '<path stroke="#265948" stroke-width="2" fill="none" d="' + path + '"/></svg>';
  return "data:image/svg+xml," + encodeURIComponent(svg);
} // end templatePicture
