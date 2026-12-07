/* utilitiesArtifacts.js
   ============================================================
   Utilities Tab -- Artifacts (Phase A1, rudimentary)
   ============================================================
   Role:
     The Artifacts subtab of Utilities. Artifacts are reusable pieces
     kept apart from the Draw objects; the first are the scaffolds in
     utilities/artifacts/ (Rectangle, Polygon, Circle / Ellipse, Line,
     Grid). Real artifact management (making, editing, archiving your
     own) is for later; for now this only lists them and shows one.

     The list: one category card, Artifacts, with a picture of each,
     drawn on the spot from its defaults (no picture files), and a
     second, Flattened, of the templates made with Flatten into
     artifact... in Figures (2026-12-04). Clicking
     one shows it on the canvas with its controls in the left column
     and its handles live, to try it out. It is not saved anywhere; in
     a figure, caption Template... > Artifacts inserts one.

   Exports:
     showArtifactList()
     showArtifact(key)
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

  const cards = [{ title: "Artifacts", items: builtIn }];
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
    "<p style='color:#666'>Drag its red handles and try its controls. Nothing here is saved; " +
    "in a figure, caption Template... &gt; Artifacts inserts one. " +
    "<a href='#' id='artifactsBack'>Back to the artifacts</a></p>";
  document.getElementById("artifactsBack").onclick = (e) => { e.preventDefault(); showArtifactList(); };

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

// end utilitiesArtifacts.js
