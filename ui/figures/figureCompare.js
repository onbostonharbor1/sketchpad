/* figureCompare.js
   ============================================================
   Figures Tab -- Compare Figures (Build 503; Barry's BR2)
   ============================================================
   Role:
     Shows the figure now open over another drawing, so a change can
     be seen: the last saved version of this figure, or any other
     figure open in a subtab. The two are drawn one over the other in
     the overlay (overlayManager "forms"); a slider sets how strongly
     the top one shows, and Swap puts the other one on top.

   Nothing is changed: each drawing is a copy (structuredClone), drawn
   in a temporary tab ("comparison-preview") that is removed at once,
   even when drawing fails. The open figure's data, its subtab, its
   selection and its undo history stay as they were, and it is drawn
   again afterwards.

   Commands panel: Figures Commands > Compare Figures...
   (figuresCommands.js).

   Exports:
     compareFigures(tabId)
   ============================================================ */

import { reportError }      from "/ui/errorReport.js";
import { overlayManager }   from "/ui/overlay.js";
import { showElement }      from "/ui/visibility.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { uiState }          from "/ui/uiState.js";
import { rebuildInstances } from "./figureLayers.js";
import { upgradeFigureV1, checkFigureFormat, rootFigureOf } from "./figureModel.js";
import { redrawFigure }     from "./figureDraw.js";
import { showNotice }       from "/ui/notice.js";

const PREVIEW_TAB = "comparison-preview";    // the temporary tab a copy is drawn in


/* chooseFirstLayers: a figure saved for comparison carries no chosen layer (the unsaved-changes
   copy leaves selections out), so each level gets its top layer chosen. */
function chooseFirstLayers(figure) {
  figure.activeLayer ??= figure.drawOrder[0] ?? -1;
  for (const layer of figure.layers) {
    if (layer.figure) chooseFirstLayers(layer.figure);
  }
} // end chooseFirstLayers


/* pictureOf: a copy of the figure drawn in the temporary tab, returned as a picture (a canvas of
   its own). The temporary tab is removed even if drawing fails. */
function pictureOf(figure) {
  const copy = upgradeFigureV1(structuredClone(figure));
  chooseFirstLayers(copy);
  const problems = checkFigureFormat(copy);
  if (problems.length) throw new Error(problems[0]);

  const tabs = uiState.figures.tabs;
  tabs[PREVIEW_TAB] = { figure: copy, instances: [], preview: true, groupLayers: [] };
  try {
    rebuildInstances(PREVIEW_TAB);
    redrawFigure(PREVIEW_TAB, { marks: false, dim: false, exporting: true });
    const picture = document.createElement("canvas");
    picture.width  = window.drawCanvas.width;
    picture.height = window.drawCanvas.height;
    picture.getContext("2d").drawImage(window.drawCanvas, 0, 0);
    return picture;
  } finally {
    delete tabs[PREVIEW_TAB];
  }
} // end pictureOf


/* otherDrawings: what the open figure can be compared with: its last saved version, then every
   other open figure. [{ title, figure() }], figure() giving the drawing when it is asked for. */
function otherDrawings(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const choices = [];
  if (tabState.savedSnapshot) {
    choices.push({ title: "Last saved version", figure: () => JSON.parse(tabState.savedSnapshot) });
  }
  for (const [otherId, otherTab] of Object.entries(uiState.figures.tabs)) {
    if (otherId === tabId || !otherTab.figure) continue;
    choices.push({ title: rootFigureOf(otherTab).name, figure: () => rootFigureOf(otherTab) });
  }
  return choices;
} // end otherDrawings


/* compareFigures: opens the comparison of the figure in tabId with another drawing. */
export function compareFigures(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const choices  = otherDrawings(tabId);
  if (!choices.length) {
    showNotice("Nothing to compare with: open another figure, or save this one first.");
    return;
  }

  // The parts of the comparison, built inside the overlay.
  const chooser = document.createElement("select");
  chooser.setAttribute("aria-label", "Compare with");
  choices.forEach((choice, i) => chooser.add(new Option(choice.title, String(i))));

  const whichOnTop = document.createElement("span");
  const topStrength = document.createElement("input");
  topStrength.type = "range";
  topStrength.value = "50";
  topStrength.setAttribute("aria-label", "How strongly the top drawing shows");

  const swapButton = document.createElement("button");
  swapButton.type = "button";
  swapButton.textContent = "Swap top and bottom";

  const view = document.createElement("canvas");
  view.className = "figure-compare-view";

  // pictures[0] is the open figure, pictures[1] the one chosen.
  let pictures = null;
  let chosenOnTop = false;

  /* paint: the two pictures, the bottom one solid and the top one at the slider's strength. */
  function paint() {
    const pen = view.getContext("2d");
    const top    = chosenOnTop ? pictures[1] : pictures[0];
    const bottom = chosenOnTop ? pictures[0] : pictures[1];
    pen.globalAlpha = 1;
    pen.fillStyle = "white";
    pen.fillRect(0, 0, view.width, view.height);
    pen.drawImage(bottom, 0, 0);
    pen.globalAlpha = Number(topStrength.value) / 100;
    pen.drawImage(top, 0, 0);
    whichOnTop.textContent = chosenOnTop ? " The chosen drawing on top " : " This figure on top ";
  } // end paint

  /* drawBoth: the pictures of the open figure and of the drawing chosen. False when either fails
     (the error is reported). The open figure is drawn again on its own canvas afterwards. */
  function drawBoth() {
    try {
      pictures = [pictureOf(rootFigureOf(tabState)), pictureOf(choices[chooser.selectedIndex].figure())];
      view.width  = pictures[0].width;
      view.height = pictures[0].height;
      paint();
      return true;
    } catch (err) {
      reportError("Comparing figures in " + tabId, err);
      return false;
    } finally {
      redrawFigure(tabId);
    }
  } // end drawBoth

  if (!drawBoth()) return;

  overlayManager.show("forms", '<div id="figureComparison"></div>');
  document.getElementById("overlayTitle").textContent = "Compare Figures";
  document.getElementById("overlayPanel").classList.add("figure-compare-panel");
  const closeButton = document.getElementById("overlayClose");

  chooser.onchange     = () => { if (!drawBoth()) closeButton.click(); };
  topStrength.oninput  = paint;
  swapButton.onclick   = () => { chosenOnTop = !chosenOnTop; paint(); };
  document.getElementById("figureComparison").append(chooser, whichOnTop, topStrength, swapButton, view);

  // Escape closes it; closing puts the figure's controls back.
  const overlay = document.getElementById("overlayContainer");
  const closeOnEscape = (event) => {
    if (event.key === "Escape") { event.stopPropagation(); closeButton.click(); }
  };
  overlay.addEventListener("keydown", closeOnEscape);
  closeButton.addEventListener("click", () => {
    overlay.removeEventListener("keydown", closeOnEscape);
    document.getElementById("overlayPanel").classList.remove("figure-compare-panel");
    if (uiState.activeTab === "figures" && uiState.figures.activeSubtab === tabId) renderLayerPanel(tabId);
  }, { once: true });

  showElement(overlay, true, "block");
  chooser.focus();
} // end compareFigures
