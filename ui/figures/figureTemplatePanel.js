/* figureTemplatePanel.js
   ============================================================
   Figures Tab -- the Template... panel (worklist item 3, 19 December)
   ------------------------------------------------------------
   Role:
     The Template... button sits in the left column beneath Insert ....
     Pressed, it opens the same panel as Insert ... (figureLibrary.js): a label for each
     group, and the group's pictures, with a name fallback, beside the panel when the
     mouse rests on a label (worklist item 273, Barry 31 December):
       Guides     the guides (Ruler, Alignment grid)
       Artifacts  the artifacts (Rectangle, Polygon, Circle, and so on, and
                  Bounding box)
       then one group per category of saved templates in Utilities >
       Templates (the template catalog, figureTemplateCatalog.js).
     Clicking a picture inserts that template as a new layer and closes the
     panel. The choices come from figureTemplates.js and the catalog; this
     file only shows them.

   Exports:
     openTemplatePanel(tabId)
   ============================================================ */

import { openGroupPanel, closeLibrary } from "./figureLibrary.js";
import { TEMPLATE_CHOICES, ARTIFACT_CHOICES, insertTemplate } from "./figureTemplates.js";
import { loadTemplateCatalog }          from "./figureTemplateCatalog.js";
import { uiState }                      from "/ui/uiState.js";

/* objectsOf(choices): the choices as the library panel's objects: a key, a name and a picture (its own
   saved one, or a small line picture, or none, when the name shows). */
function objectsOf(choices) {
  return choices.map(({ value, label, src }) => ({
    key: value,
    name: label,
    src: src || templatePicture(value)
  }));
} // end objectsOf


/* openTemplatePanel(tabId): the Template... panel, the same as the Insert panel: a label for Guides, Artifacts and
   each category of saved templates; the pictures of a group show beside the panel, and a click inserts the template.
   The catalog is read now, so a template saved since the page loaded is listed. */
export async function openTemplatePanel(tabId) {
  if (uiState.libraryPanel.open && uiState.libraryPanel.kind === "template") {
    closeLibrary();
    return;
  }
  const groups = [
    { title: "Guides", objects: objectsOf(TEMPLATE_CHOICES) },
    { title: "Artifacts", objects: objectsOf(ARTIFACT_CHOICES) }
  ];
  const catalog = await loadTemplateCatalog();
  for (const category of catalog) {
    const choices = category.items.map((item) => ({
      value: "tpl:" + category.category + "/" + item.path,
      label: item.title,
      src: "/templates/" + encodeURIComponent(category.category) + "/images/thumb_"
         + encodeURIComponent(item.path.replace(/\.json$/i, "")) + ".png"     // the template's saved picture
    }));
    groups.push({ title: category.category, objects: objectsOf(choices) });
  }
  openGroupPanel({
    kind: "template",
    heading: "INSERT A TEMPLATE",
    keyId: "figureTemplateButton",
    tabId,
    groups,
    choose: (key) => insertTemplate(tabId, key),
    withSettings: false
  });
} // end openTemplatePanel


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
