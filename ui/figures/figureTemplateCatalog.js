/* figureTemplateCatalog.js
   ============================================================
   Figures Tab -- The Template Catalog (TP6 and TP10, Barry 9 December)
   ============================================================
   Role:
     Templates of your own. A template is made in Figures from ordinary
     layers and saved with caption > Save as template... into the
     catalog, templates/<category>/<name>.json, in the figure file format
     (the same save as a figure, figuresSave.js, with the library
     "templates"). The new catalog item stands alone: it keeps no link to
     the figure it came from, and the figure is not changed.

     Template... > Templates lists the catalog. Inserting one copies it
     in (it is not linked): every layer of the template becomes a layer
     of the figure with the role scaffold, so it is never printed, accepts
     welds and carries what is welded to it (TP2), and the layers are
     marked with one group number (layer.group) and the template's name
     (layer.groupName). The layer strip shows the group as one template
     letter; choosing it chooses all its layers, so its box moves, turns,
     sizes and stretches the whole of it. The welds inside the template
     come in with it. Template behaviour is given on insert, never stored
     in the template file: a template is authored with ordinary layers.

     Editing a catalog template opens it in Figures as a figure of its own
     (Utilities > Templates > Edit; openSavedFigure with the library
     "templates"). Figures that already hold a copy keep their copy;
     Save As forks a variant.

   Exports:
     loadTemplateCatalog()                [{ category, items: [{ title, path }] }]
     saveAsTemplate(tabId)                caption > Save as template...
     insertCatalogTemplate(tabId, category, path)
     fillCatalogOptions()                 puts the catalog into Template...'s Templates group
   (groupOf, the layers of one template group, is in figureModel.js.)
   ============================================================ */

import { uiState }      from "/ui/uiState.js";
import { manifest }     from "/ui/manifest.js";
import { insertLayer, selectLayer } from "./figureLayers.js";
import { saveFigureTo } from "./figuresSave.js";
import { nextTemplateLetter } from "./figureModel.js";
import { refreshPoints } from "./figurePoints.js";
import { redrawFigure } from "./figureDraw.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { reportError }  from "/ui/errorReport.js";
import { rememberForUndo, holdUndo } from "./figureUndo.js";


/* ------------------------------------------------------------
   loadTemplateCatalog() -> [{ category, items: [{ title, path }] }]
   The catalog's categories (its folders) and the templates in each, as
   the Node service lists them (node/libraryIndex.mjs). Empty when there
   are none or there is no service.
   ------------------------------------------------------------ */
export async function loadTemplateCatalog() {
  try {
    const items = await manifest.get("templates");
    const cats  = manifest.getRegistry("templates") || [];
    return cats.map((category, i) => ({
      category,
      items: (items[i] || []).map((e) => ({ title: e.title || e.filename || e.path, path: e.path }))
    })).filter((c) => c.items.length);
  } catch (err) {
    return [];
  }
} // end loadTemplateCatalog


/* ------------------------------------------------------------
   saveAsTemplate(tabId)
   Asks for a category and a name and saves this figure into the
   catalog. The figure stays as it was (same name, same file).
   ------------------------------------------------------------ */
export async function saveAsTemplate(tabId) {
  const figure = uiState.figures.tabs[tabId]?.figure;
  if (!figure) return false;
  await manifest.get("templates").catch(() => []);
  const known = manifest.getRegistry("templates") || [];
  const category = window.prompt(
    "Category for this template." +
    (known.length ? "\nExisting: " + known.join(", ") : "") +
    "\nType one of them or a new name:", known[0] || "");
  if (category === null || category.trim() === "") return false;
  const name = window.prompt("Name for this template:", figure.name);
  if (name === null || name.trim() === "") return false;
  const ok = await saveFigureTo(tabId, "templates", category.trim(), name.trim());
  if (ok) await fillCatalogOptions();                  // Template... lists it at once
  return ok;
} // end saveAsTemplate


/* ------------------------------------------------------------
   insertCatalogTemplate(tabId, category, path)
   Copies the template's layers, points and welds into the figure as
   one template group (see the header). Returns the group number, or
   -1 when the file could not be read.
   ------------------------------------------------------------ */
export async function insertCatalogTemplate(tabId, category, path) {

  const ts = uiState.figures.tabs[tabId];
  if (!ts?.figure) return -1;
  const figure = ts.figure;

  let source;
  try {
    const res = await fetch("/templates/" + encodeURIComponent(category) + "/" + encodeURIComponent(path), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    source = await res.json();
    if (!Array.isArray(source?.layers)) throw new Error("the file is not a template");
  } catch (err) {
    reportError("Inserting template " + category + "/" + path, err, "file:/templates/" + category + "/" + path);
    window.alert("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return -1;
  }

  const name  = path.replace(/\.json$/i, "");
  const group = 1 + Math.max(0, ...figure.layers.map((l) => l.group || 0));
  const letter = nextTemplateLetter(figure);

  // Each layer, in the template's own numbering -> its number here. The
  // whole insert is one undo step (holdUndo: the inserts inside ask for none).
  rememberForUndo(tabId);
  const mapped = new Map();
  holdUndo(tabId, () => {
    source.layers.forEach((layer, i) => {
      if (!layer || layer.deleted) return;
      insertLayer(tabId, layer.id, { params: structuredClone(layer.params), transform: layer.transform, role: "scaffold" });
      const here = figure.layers.length - 1;
      Object.assign(figure.layers[here], { group, groupName: name, letter });
      mapped.set(i, here);
    });
  });

  // Points and welds, renumbered. A weld comes in only if all its layers did.
  const numbers = new Map();
  for (const p of source.points || []) {
    if (!mapped.has(p.layer)) continue;
    const copy = { ...structuredClone(p), n: figure.nextPoint++, layer: mapped.get(p.layer) };
    numbers.set(p.n, copy.n);
    figure.points.push(copy);
  }
  if (!figure.welds) figure.welds = [];
  for (const weld of source.welds || []) {
    if (!weld.members.every((m) => mapped.has(m.layer) && numbers.has(m.n))) continue;
    const copy = structuredClone(weld);
    copy.members = weld.members.map((m) => ({ ...m, layer: mapped.get(m.layer), n: numbers.get(m.n) }));
    figure.welds.push(copy);
  }

  refreshPoints(ts);
  const first = [...mapped.values()][0];
  if (first !== undefined) selectLayer(tabId, first);
  renderLayerPanel(tabId);
  redrawFigure(tabId);
  return group;

} // end insertCatalogTemplate


/* fillCatalogOptions: the catalog's templates in Template...'s Templates
   group, "tpl:<category>/<file>", each labelled "category: name". The group
   is made when the catalog has any, and filled again after a save. */
export async function fillCatalogOptions() {
  const select = document.getElementById("figureTemplateSelect");
  if (!select) return;
  const catalog = await loadTemplateCatalog();
  let group = select.querySelector("optgroup[label='Templates']");
  if (!catalog.length) { if (group) group.remove(); return; }
  if (!group) {
    group = document.createElement("optgroup");
    group.label = "Templates";
    select.appendChild(group);
  }
  group.innerHTML = "";
  for (const c of catalog) {
    for (const item of c.items) {
      const option = document.createElement("option");
      option.value = "tpl:" + c.category + "/" + item.path;
      option.textContent = c.category + ": " + item.title;
      group.appendChild(option);
    }
  }
} // end fillCatalogOptions

// end figureTemplateCatalog.js
