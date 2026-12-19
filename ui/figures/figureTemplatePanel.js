/* figureTemplatePanel.js
   ============================================================
   Figures Tab -- the Template... panel (worklist item 3, 19 December)
   ------------------------------------------------------------
   Role:
     The Template... button sits in the left column beneath Insert Object.
     Pressed, it opens an off-page panel of category frames, each a box of
     buttons:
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

import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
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
            label: item.title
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
  for (const choice of choices) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cmdButton";
    // The name shows as a mouseover, not as text on the button (worklist item 6).
    b.title = choice.label;
    b.setAttribute("aria-label", choice.label);
    b.onclick = () => {
      insertTemplate(tabId, choice.value);
      hideOffcanvas();
    };
    box.appendChild(b);
  }
  frame.appendChild(box);
  return frame;
} // end makeFrame

// end figureTemplatePanel.js
