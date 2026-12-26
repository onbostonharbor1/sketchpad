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
     of the figure with the role template, so it is never printed, accepts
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
   (groupOf, the layers of one template group, is in figureModel.js.)
   ============================================================ */

import { prepareFigure } from "./figurePrepare.js";
import { uiState }      from "/ui/uiState.js";
import { manifest }     from "/ui/manifest.js";
import { insertLayer, insertContainer, selectLayer } from "./figureLayers.js";
import { saveFigureTo } from "./figuresSave.js";
import { nextTemplateLetter } from "./figureModel.js";
import { refreshPoints } from "./figurePoints.js";
import { redrawFigure } from "./figureDraw.js";
import { markFreshTemplate } from "./figureCentroid.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { reportError }  from "/ui/errorReport.js";
import { rememberCopy, holdUndo, restoreFigureCopy } from "./figureUndo.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { askSaveAs } from "./figureSaveDialog.js";
import { debugLog } from "/ui/debugLog.js";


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
   Asks for a category and a name, in the same two-line form as Save As
   (askSaveAs, figureSaveDialog.js; 21 December), and saves this figure
   into the catalog. The categories are the catalog's own, the first
   chosen at the start, or New category... when there are none yet. The
   name starts as the figure's own. The figure stays as it was (same
   name, same file).
   ------------------------------------------------------------ */
export async function saveAsTemplate(tabId) {
  const figure = uiState.figures.tabs[tabId]?.figure;
  if (!figure) return false;
  await manifest.get("templates").catch(() => []);
  const known = manifest.getRegistry("templates") || [];
  const answer = await askSaveAs({
    heading:    "Save as template",
    categories: known,
    category:   known[0] || "",
    name:       figure.name
  });
  if (!answer) return false;
  const ok = await saveFigureTo(tabId, "templates", answer.category, answer.name);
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
  debugLog(() => "insert template " + category + "/" + path + " into " + tabId);
  const figure = ts.figure;

  let source;
  try {
    const res = await fetch("/templates/" + encodeURIComponent(category) + "/" + encodeURIComponent(path), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    // Checked in full before anything in the figure is touched (item 121); the containers already open around this
    // figure count towards the depth. It registers the templates and artifacts the layers use.
    source = prepareFigure(await res.json(), ts.editors?.length || 0, "template");
  } catch (err) {
    reportError("Inserting template " + category + "/" + path, err, "file:/templates/" + category + "/" + path);
    showNotice("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return -1;
  }

  const name  = path.replace(/\.json$/i, "");
  const group = 1 + Math.max(0, ...figure.layers.map((l) => l.group || 0));
  const letter = nextTemplateLetter(figure);

  // Check every layer before inserting any (worklist item 4, 19 December): a layer this
  // figure cannot take refuses the whole template, so nothing is left half-inserted.
  const cannot = source.layers.find((layer) => layer && !layer.deleted && !canInsertLayer(layer));
  if (cannot) {
    const err = new Error("the template has a layer this figure cannot take: " + (cannot.id || cannot.kind || "unnamed"));
    reportError("Inserting template " + category + "/" + path, err, "file:/templates/" + category + "/" + path);
    showNotice("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return -1;
  }

  // Each layer, in the template's own numbering -> its number here. The
  // whole insert is one undo step (holdUndo: the inserts inside ask for none).
  // One alignment grid per figure (worklist item 3): a grid the figure already has is not added again.
  const hasGrid = figure.layers.some((l) => l && !l.deleted && l.id === "alignmentGrid");
  // A copy of the figure and what is chosen, taken first. The undo step is made only when the whole insert has
  // worked; if it fails part way the copy is put back and the undo and redo steps are as they were (item 121).
  const before   = structuredClone(figure);
  const chosen   = { groupLayers: [...(ts.groupLayers || [])], selectedPoint: ts.selectedPoint, centroidSelected: ts.centroidSelected };
  const mapped = new Map();
  try {
    holdUndo(tabId, () => {
      source.layers.forEach((layer, i) => {
        if (!layer || layer.deleted) return;
        if (layer.id === "alignmentGrid" && hasGrid) return;
        if (layer.kind === "container") {
          // A container holds a whole figure, so it comes in as insertContainer makes one (17 December).
          insertContainer(tabId, layer.figure, layer.name);
          const added = figure.layers[figure.layers.length - 1];
          if (layer.transform) added.transform = structuredClone(layer.transform);
          added.role = "template";
          // A wedge keeps its ends and slide; the template's group number is given below, as for every layer.
          if (layer.wedge) added.wedge = structuredClone(layer.wedge);
        } else {
          insertLayer(tabId, layer.id, { params: structuredClone(layer.params), transform: layer.transform, role: "template" });
        }
        const here = figure.layers.length - 1;
        Object.assign(figure.layers[here], { group, groupName: name, letter });
        mapped.set(i, here);
      });
    });
  } catch (err) {
    restoreFigureCopy(tabId, before);
    Object.assign(ts, chosen);
    reportError("Inserting template " + category + "/" + path, err, "file:/templates/" + category + "/" + path);
    showNotice("Could not insert " + category + "/" + path + ".\n\n" + err.message);
    return -1;
  }

  // The template's stacking order (item 122): each layer came in at the front, one after another, which reversed
  // the order the template was saved in. Its own drawOrder, through the numbers the layers have here and without
  // the layers that were skipped, goes in front of the figure's order as it was.
  const insertedHere = new Set(mapped.values());
  const templateOrder = (source.drawOrder || []).filter((i) => mapped.has(i)).map((i) => mapped.get(i));
  const unlisted = [...insertedHere].filter((i) => !templateOrder.includes(i));
  figure.drawOrder = [...templateOrder, ...unlisted, ...figure.drawOrder.filter((i) => !insertedHere.has(i))];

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

  rememberCopy(tabId, before);       // the one undo step for the whole insert
  refreshPoints(ts);
  const first = [...mapped.values()][0];
  if (first !== undefined) selectLayer(tabId, first);
  renderLayerPanel(tabId);
  redrawFigure(tabId);
  markFreshTemplate(ts, group);      // its faint box shows until something inside changes (item 41)
  return group;

} // end insertCatalogTemplate


/* canInsertLayer(layer): true when a saved template's layer can be inserted here: a container
   with its figure in it, or an object the registry has (guides and artifacts are registered first). */
function canInsertLayer(layer) {
  if (layer.kind === "container") return !!layer.figure;
  return !!window.drawRegistry?.[layer.id];
} // end canInsertLayer




// end figureTemplateCatalog.js
