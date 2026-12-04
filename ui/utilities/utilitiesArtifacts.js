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
     drawn on the spot from its defaults (no picture files). Clicking
     one shows it on the canvas with its controls in the left column
     and its handles live, to try it out. It is not saved anywhere; in
     a figure, caption Template... > Artifacts inserts one.

   Exports:
     showArtifactList()
     showArtifact(key)
   ============================================================ */

import { ARTIFACTS, registerArtifacts } from "/utilities/artifacts/artifacts.js";
import { renderCategories }      from "/ui/categories.js";
import { pictureOfEntry }        from "/ui/thumbnailMaker.js";
import { THUMB_FILE_SIZE }       from "/ui/thumbnailSettings.js";
import { makeDrawInstance }      from "/ui/draw/drawInstance.js";
import { buildParameterControls } from "/ui/parameterControls.js";
import { armInteractor, disarmInteractor } from "/ui/interactor.js";
import { syncLayerToCanvas as syncOverlayToCanvas } from "/ui/canvasLayerManager.js";
import { resetCanvas }           from "/draw/drawState.js";


/* showArtifactList: the one category card, a picture per artifact. */
export function showArtifactList() {
  registerArtifacts();
  disarmInteractor();
  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("showArtifactList: #text not found");

  const items = Object.entries(ARTIFACTS).map(([key, entry]) => ({
    name:    entry.name,
    thumb:   pictureOfEntry(entry, THUMB_FILE_SIZE),
    onClick: () => showArtifact(key)
  }));

  textDiv.innerHTML = "";
  textDiv.style.display = "";
  renderCategories("text", [{ title: "Artifacts", items }]);
} // end showArtifactList


/* showArtifact: one artifact on the canvas, with its controls and handles. */
export function showArtifact(key) {
  const entry = ARTIFACTS[key];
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

  if (wrapper) wrapper.style.display = "flex";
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
