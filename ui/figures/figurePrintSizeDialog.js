/* figurePrintSizeDialog.js
   ============================================================
   Figures Tab -- the Print Size Dialog
   ============================================================
   Role:
     One dialog (caption menu > Print size...) for the three values that
     are saved with the figure:
       Print width     how wide the nails span on paper; sets
                       figure.scale. Needs at least two nails.
       Nail diameter   figure.nail.diameter
       Clearance       figure.nail.clearance (wanted between nails)

     The values for every figure (print units, hit radius, weld snap
     radius) are in the Figures Commands panel (figuresCommands.js),
     since they belong to the tab, not to one figure. (2026-12-02: one
     Settings dialog held all six for an hour; split by what each acts on.)

   Figures keep millimetres; the boxes show and take the print units
   (uiState.figures.printUnits). OK checks every box first; a bad value
   is named in red and nothing changes. A blank print width leaves the
   scale as it was. A box still showing its first value keeps the stored
   millimetres exactly, so OK never nudges a value by rounding (2 mm
   shown as 0.079 in is not stored back as 2.007 mm).

   Uses the shared overlay (#overlayContainer, the "forms" layer), as the
   Edit Manifest dialog does. Showing an overlay switches the handles off;
   closing it, by OK, Cancel or the x, rebuilds the layer panel, which
   switches them back on.

   Exports:
     openPrintSizeDialog(tabId)
   ============================================================ */

import { uiState }          from "/ui/uiState.js";
import { overlayManager }   from "/ui/overlay.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { redrawFigure }     from "./figureDraw.js";
import { nailSpan, currentNail, toUnits, fromUnits, unitName } from "./figurePrint.js";


/* openPrintSizeDialog: shows the dialog for a figure tab. */
export function openPrintSizeDialog(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;

  const container = document.getElementById("overlayContainer");
  const titleEl   = document.getElementById("overlayTitle");
  if (!container || !titleEl) throw new Error("openPrintSizeDialog: overlay elements missing");

  container.style.display = "block";
  titleEl.textContent = "Print size";
  // Wide enough for the hints beside the boxes; close() and the
  // overlay's own x button put the width back.
  const panel = document.getElementById("overlayPanel");
  if (panel) { panel.style.width = "600px"; panel.style.maxWidth = "600px"; }
  overlayManager.show("forms", buildPrintSizeHtml(tabState));
  wirePrintSizeHandlers(tabId, tabState);

} // end openPrintSizeDialog


/* storedLengths: the stored value behind each box, in mm (null: none yet). */
function storedLengths(tabState) {
  const span = nailSpan(tabState);
  const nail = currentNail(tabState.figure);
  return {
    figSizeWidth:   tabState.figure.scale && span.spanPx ? span.spanPx * tabState.figure.scale : null,
    figSizeNailDia: nail.diameter,
    figSizeNailGap: nail.clearance
  };
} // end storedLengths


/* buildPrintSizeHtml: the dialog's table, filled with the current values. */
function buildPrintSizeHtml(tabState) {

  const units  = uiState.figures.printUnits === "mm" ? "mm" : "in";
  const span   = nailSpan(tabState);
  const stored = storedLengths(tabState);
  const shown  = (mm) => mm === null ? "" : String(toUnits(mm));

  const widthCell = span.problem
    ? `<input id="figSizeWidth" type="text" disabled style="width:7em" /> <span style="color:#777">${span.problem}</span>`
    : `<input id="figSizeWidth" type="text" value="${shown(stored.figSizeWidth)}" style="width:7em" /> ${units}
       <span style="color:#777">leftmost nail to rightmost (${Math.round(span.spanPx)} px on screen)${tabState.figure.scale ? "" : "; not set yet"}</span>`;

  return `
<table id="figurePrintSizeTable" cellpadding="6" cellspacing="0" style="width:100%">
  <tr>
    <td align="right">Print width</td>
    <td>${widthCell}</td>
  </tr>
  <tr>
    <td align="right">Nail diameter</td>
    <td><input id="figSizeNailDia" type="text" value="${shown(stored.figSizeNailDia)}" style="width:7em" /> ${units}</td>
  </tr>
  <tr>
    <td align="right">Clearance</td>
    <td><input id="figSizeNailGap" type="text" value="${shown(stored.figSizeNailGap)}" style="width:7em" /> ${units}
        <span style="color:#777">wanted between nails</span></td>
  </tr>
  <tr>
    <td></td>
    <td style="color:#777">In ${unitName()}; change the units in Figures Commands.</td>
  </tr>
  <tr><td></td><td id="figSizeMessage" style="color:#b00000"></td></tr>
  <tr>
    <td></td>
    <td>
      <button id="figSizeOk" type="button">OK</button>
      <button id="figSizeCancel" type="button">Cancel</button>
    </td>
  </tr>
</table>`;

} // end buildPrintSizeHtml


/* wirePrintSizeHandlers: OK, Cancel, Enter and the x. */
function wirePrintSizeHandlers(tabId, tabState) {

  const message = document.getElementById("figSizeMessage");

  // The x button closes the overlay itself, so it gets the same rebuild,
  // once; close() removes that listener when OK or Cancel close instead.
  const closeButton = document.getElementById("overlayClose");
  const afterClose  = () => { renderLayerPanel(tabId); redrawFigure(tabId); };
  closeButton.addEventListener("click", afterClose, { once: true });

  const close = () => {
    closeButton.removeEventListener("click", afterClose);
    overlayManager.clearLayer("forms");
    const panel = document.getElementById("overlayPanel");
    if (panel) { panel.style.width = ""; panel.style.maxWidth = ""; }
    document.getElementById("overlayContainer").style.display = "none";
    afterClose();
  };

  const apply = () => {
    const result = readPrintSize(tabState);
    if (result.problem) { message.textContent = result.problem; return; }
    if (result.scale !== null) tabState.figure.scale = result.scale;
    // Only a real change is written, so OK alone leaves a figure unchanged.
    const nail = currentNail(tabState.figure);
    if (result.diameterMm !== nail.diameter || result.clearanceMm !== nail.clearance) {
      tabState.figure.nail = { diameter: result.diameterMm, clearance: result.clearanceMm };
    }
    close();
  };

  document.getElementById("figSizeOk").onclick     = apply;
  document.getElementById("figSizeCancel").onclick = close;
  document.getElementById("figurePrintSizeTable").addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") apply();
  });

} // end wirePrintSizeHandlers


/* readPrintSize: the boxes checked and turned into stored values (mm),
   or { problem } naming the first bad box. */
function readPrintSize(tabState) {

  const unitWord = unitName();
  const value    = (id) => document.getElementById(id).value.trim();
  const stored   = storedLengths(tabState);
  // A box whose text is still its stored value: keep the stored mm exactly.
  const unchanged = (id) => stored[id] !== null && value(id) === String(toUnits(stored[id]));

  // Print width: blank (or no nails to measure) leaves the scale alone.
  let scale = null;
  const span = nailSpan(tabState);
  if (value("figSizeWidth") !== "" && !span.problem && !unchanged("figSizeWidth")) {
    const width = Number(value("figSizeWidth"));
    if (!(Number.isFinite(width) && width > 0)) return { problem: "Print width: a number of " + unitWord + " greater than 0, or blank." };
    scale = fromUnits(width) / span.spanPx;
  }

  const diameter = Number(value("figSizeNailDia"));
  if (value("figSizeNailDia") === "" || !(Number.isFinite(diameter) && diameter > 0)) {
    return { problem: "Nail diameter: a number of " + unitWord + " greater than 0." };
  }
  const clearance = Number(value("figSizeNailGap"));
  if (value("figSizeNailGap") === "" || !(Number.isFinite(clearance) && clearance >= 0)) {
    return { problem: "Clearance: a number of " + unitWord + ", 0 or more." };
  }

  return { scale,
           diameterMm:  unchanged("figSizeNailDia") ? stored.figSizeNailDia : fromUnits(diameter),
           clearanceMm: unchanged("figSizeNailGap") ? stored.figSizeNailGap : fromUnits(clearance) };

} // end readPrintSize

// end figurePrintSizeDialog.js
