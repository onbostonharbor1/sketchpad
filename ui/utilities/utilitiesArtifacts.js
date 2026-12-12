/* utilitiesArtifacts.js
   ============================================================
   Utilities Tab -- Templates (Phase A1; the template catalog, TP10)
   ============================================================
   Role:
     The Templates subtab of Utilities (called Artifacts until 9
     December): the template catalog.

     The list, top to bottom:
       Built-in    the template shapes in code (utilities/artifacts/:
                   Rectangle, Polygon, Circle / Ellipse, Line, Grid,
                   Curve), a picture of each drawn on the spot. Clicking
                   one shows it on the canvas with its controls and live
                   handles, to try it out. No Edit or Archive: they are code.
       one card per catalog category (templates/<category>/, its
                   folders), the templates saved with caption > Save as
                   template... in Figures, with their pictures. Clicking
                   one offers Edit (opens it in Figures as a figure of its
                   own; figures that already hold a copy keep their copy)
                   and Archive (moves it to the category's archive folder).
       Flattened   the artifacts made with Flatten into artifact...
                   before Save as template replaced it (kept so figures
                   using them still open; still offered in Template...).
     In a figure, caption Template... inserts any of them.

   Exports:
     showArtifactList()
     showArtifact(key)
     showCatalogTemplate(category, path, title)
   ============================================================ */

import { ARTIFACTS, flatArtifact, registerArtifacts } from "/utilities/artifacts/artifacts.js";
import { loadFlatArtifacts, flatParams } from "/ui/figures/figureFlatten.js";
import { uiState }               from "/ui/uiState.js";
import { renderCategories }      from "/ui/categories.js";
import { pictureOfEntry }        from "/ui/thumbnailMaker.js";
import { THUMB_FILE_SIZE }       from "/ui/thumbnailSettings.js";
import { makeDrawInstance }      from "/ui/draw/drawInstance.js";
import { buildParameterControls } from "/ui/parameterControls.js";
import { armInteractor, disarmInteractor } from "/ui/interactor.js";
import { syncLayerToCanvas as syncOverlayToCanvas } from "/ui/canvasLayerManager.js";
import { resetCanvas }           from "/draw/drawState.js";
import { loadTemplateCatalog }   from "/ui/figures/figureTemplateCatalog.js";
import { archiveItem }           from "/ui/archiveItem.js";
import { manifest }              from "/ui/manifest.js";


import { showElement } from "/ui/visibility.js";
/* showArtifactList: a card of the built-in artifacts, a picture each, and
   a second card, Flattened, of the templates flattened from figures
   (figureFlatten.js), when there are any. */
export async function showArtifactList() {
  registerArtifacts();
  disarmInteractor();
  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("showArtifactList: #text not found");

  await loadFlatArtifacts();

  const builtIn = Object.entries(ARTIFACTS).map(([key, entry]) => ({
    name:    entry.name,
    thumb:   pictureOfEntry(entry, THUMB_FILE_SIZE),
    onClick: () => showArtifact(key)
  }));
  const flattened = uiState.figures.flatArtifacts.map((x) => {
    const entry = flatEntry(x.file);
    return { name: entry.name, thumb: pictureOfEntry(entry, THUMB_FILE_SIZE), onClick: () => showArtifact("flat:" + x.file) };
  });

  // TP10: the catalog, a card per category.
  const catalog = (await loadTemplateCatalog()).map((c) => ({
    title: c.category,
    items: c.items.map((item) => ({
      name:    item.title,
      thumb:   "/templates/" + c.category + "/images/thumb_" + item.path.replace(/\.json$/i, "") + ".png",
      onClick: () => showCatalogTemplate(c.category, item.path, item.title)
    }))
  }));

  const cards = [{ title: "Built-in", items: builtIn }, ...catalog];
  if (flattened.length) cards.push({ title: "Flattened", items: flattened });
  textDiv.innerHTML = "";
  showElement(textDiv, true, "");
  renderCategories("text", cards);
} // end showArtifactList


/* flatEntry: a flattened artifact as a registry-shaped entry with its
   own params, so it is pictured and shown like the built-in ones. */
function flatEntry(file) {
  const params = flatParams(file);
  if (!params) return null;
  const from  = uiState.figures.flatArtifacts.find((x) => x.file === file)?.data.from;
  const entry = Object.create(flatArtifact);
  entry.params      = { ...structuredClone(flatArtifact.params), ...params };
  entry.name        = params.title;
  entry.description = "Flattened from " + (from ? "the figure " + from : "a figure") +
                      ". Four free corners reshape the whole of it.";
  return entry;
} // end flatEntry


/* showArtifact: one artifact on the canvas, with its controls and handles. */
export function showArtifact(key) {
  const entry = key.startsWith("flat:") ? flatEntry(key.slice("flat:".length)) : ARTIFACTS[key];
  if (!entry) throw new Error("showArtifact: no artifact " + key);

  const textDiv   = document.getElementById("text");
  const actionDiv = document.getElementById("action");
  const host      = document.getElementById("sketchpad");
  const wrapper   = document.getElementById("sketchpad-wrapper");
  const canvas    = window.drawCanvas;
  if (!textDiv || !actionDiv || !host || !canvas) throw new Error("showArtifact: page parts missing");

  textDiv.innerHTML =
    "<p><b>" + entry.name + "</b> (" + entry.id + "): " + entry.description + "</p>" +
    "<p style='color:#666'>Drag its red handles and try its controls. Edit opens it in Figures as a new figure; " +
    "Save as template keeps the result in the catalog. " +
    "<a href='#' id='artifactsBack'>Back to the artifacts</a></p>" +
    "<p><button type='button' class='cmdButton' id='artifactEdit'>Edit</button></p>";
  document.getElementById("artifactsBack").onclick = (e) => { e.preventDefault(); showArtifactList(); };
  document.getElementById("artifactEdit").onclick = () => editArtifact(key);

  if (wrapper) showElement(wrapper, true, "flex");
  host.innerHTML = "";
  host.appendChild(canvas);
  syncOverlayToCanvas("interaction", canvas);

  const inst = makeDrawInstance(entry);
  inst.init();

  // Draw it afresh on a clean white canvas.
  const redraw = () => {
    resetCanvas();
    const c = canvas.getContext("2d");
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, canvas.width, canvas.height);
    inst.update(inst.params);
    inst.draw();
  };
  inst.redrawHandler = redraw;

  actionDiv.innerHTML = "";
  buildParameterControls({ drawRegistry: inst, parameters: inst.params, redrawHandler: redraw, onParamChange: () => {} },
                         "tab-draw", true);
  redraw();
  armInteractor(inst);
} // end showArtifact

/* editArtifact(key): opens a built-in or flattened artifact in Figures as a new figure holding it as its
   layer (Barry, 9 and 12 December: built-ins are editable like the catalog ones). Save as template keeps it. */
async function editArtifact(key) {
  const choice = key.startsWith("flat:") ? key : "artifact:" + key;
  uiState.launch.pending    = true;
  uiState.launch.sourceTab  = "utilities";
  uiState.launch.targetTab  = "figures";
  uiState.launch.sourceType = "artifact";
  uiState.launch.figurePath = "/artifact/" + encodeURIComponent(choice);
  const { setUI } = await import("/ui/setUI.js");
  setUI("figures");
} // end editArtifact

/* ------------------------------------------------------------
   showCatalogTemplate(category, path, title)
   One template of the catalog: its picture, and Edit and Archive.
   ------------------------------------------------------------ */
export function showCatalogTemplate(category, path, title) {
  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("showCatalogTemplate: #text not found");
  const name = path.replace(/\.json$/i, "");
  textDiv.innerHTML =
    "<p><b>" + title + "</b> (" + category + ")</p>" +
    "<p><img src='/templates/" + category + "/images/thumb_" + name + ".png' style='max-width:200px;border:1px solid #ccc' alt=''></p>" +
    "<p><button type='button' class='cmdButton' id='templateEdit'>Edit</button> " +
    "<button type='button' class='cmdButton' id='templateArchive'>Archive</button></p>" +
    "<p style='color:#666'>Edit opens the template in Figures as a figure of its own. Figures that already hold a " +
    "copy keep their copy; Save As there makes a variant. In a figure, Template... &gt; Templates inserts it. " +
    "<a href='#' id='artifactsBack'>Back to the templates</a></p>";
  document.getElementById("artifactsBack").onclick = (e) => { e.preventDefault(); showArtifactList(); };
  document.getElementById("templateEdit").onclick = () => editCatalogTemplate(category, path);
  document.getElementById("templateArchive").onclick = async () => {
    if (!window.confirm("Move the template \"" + title + "\" to the archive folder? Figures that hold a copy keep it.")) return;
    try {
      await archiveItem({ payload: { manifestPath: "/templates/" + category + "/manifest.json", filename: path }, showAlert: true });
    } catch (err) {
      window.alert("Not archived.\n\n" + err.message);
      return;
    }
    manifest.clearCache();
    showArtifactList();
  };
} // end showCatalogTemplate


/* editCatalogTemplate: opens the template in Figures (as Home opens a
   figure), with a note that figures holding a copy are not changed. */
async function editCatalogTemplate(category, path) {
  // The same launch request Home uses for a saved figure (homeNav.js); Figures
  // reads it when it opens (consumeLaunchIfForFigures in figures.js).
  uiState.launch.pending    = true;
  uiState.launch.sourceTab  = "utilities";
  uiState.launch.targetTab  = "figures";
  uiState.launch.sourceType = "template";
  uiState.launch.figurePath = "/templates/" + category + "/" + path;
  const { setUI } = await import("/ui/setUI.js");
  setUI("figures");
} // end editCatalogTemplate

// end utilitiesArtifacts.js
