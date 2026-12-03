/* figureSettingsDialog.js
   ============================================================
   Figures Tab -- the Settings Dialog
   ============================================================
   Role:
     One dialog (caption menu > Settings...) for the five values that
     are set once and seldom touched. Before 2026-12-02 each was its own
     caption menu item with a prompt box.

     This figure (saved with it):
       Print width     how wide the nails span on paper; sets
                       figure.scale. Needs at least two nails.
       Nail diameter   figure.nail.diameter
       Clearance       figure.nail.clearance (wanted between nails)
     Editing (every figure):
       Print units     inches or millimetres, for the three lengths
                       above and the printed cover sheet
       Hit radius      how close a points-mode click must be (px)
       Weld snap radius  how close a dropped handle must land to weld (px)

   Figures keep millimetres; the lengths are shown and typed in the
   print units. Switching the units converts what is in the boxes, so
   nothing typed is lost (an untouched box is re-shown from the stored
   millimetres). OK checks every box first; a bad value is
   named in red and nothing changes. A blank print width leaves the
   scale as it was. A length box still showing its first value keeps
   the stored millimetres exactly, so OK never nudges a value by
   rounding (2 mm shown as 0.079 in is not stored back as 2.007 mm).

   Uses the shared overlay (#overlayContainer, the "forms" layer), as the
   Edit Manifest dialog does.

   Exports:
     openFigureSettingsDialog(tabId)
   ============================================================ */

import { uiState }        from "/ui/uiState.js";
import { overlayManager } from "/ui/overlay.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { redrawFigure }     from "./figureDraw.js";
import { nailSpan, currentNail } from "./figurePrint.js";

const MM_PER_INCH = 25.4;


/* openFigureSettingsDialog: shows the dialog for a figure tab. */
export function openFigureSettingsDialog(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) return;

  const container = document.getElementById("overlayContainer");
  const titleEl   = document.getElementById("overlayTitle");
  if (!container || !titleEl) throw new Error("openFigureSettingsDialog: overlay elements missing");

  container.style.display = "block";
  titleEl.textContent = "Figure settings";
  // Wide enough for the hints beside the boxes; the overlay's x button
  // and close() below put the width back.
  // (the overlay's own x button resets these sizes itself).
  const panel = document.getElementById("overlayPanel");
  if (panel) { panel.style.width = "640px"; panel.style.maxWidth = "640px"; }
  overlayManager.show("forms", buildSettingsHtml(tabState));
  wireSettingsHandlers(tabId, tabState);

} // end openFigureSettingsDialog


/* lengthText: a length in mm as text in the given units ("in" or "mm"). */
function lengthText(mm, units) {
  return units === "mm" ? String(Number(mm.toFixed(1))) : String(Number((mm / MM_PER_INCH).toFixed(3)));
} // end lengthText


/* buildSettingsHtml: the dialog's table, filled with the current values. */
function buildSettingsHtml(tabState) {

  const figure = tabState.figure;
  const units  = uiState.figures.printUnits === "mm" ? "mm" : "in";
  const span   = nailSpan(tabState);
  const nail   = currentNail(figure);

  const widthNow = figure.scale && span.spanPx ? lengthText(span.spanPx * figure.scale, units) : "";
  const widthRow = span.problem
    ? `<input id="figSetWidth" type="text" disabled style="width:7em" /> <span style="color:#777">${span.problem}</span>`
    : `<input id="figSetWidth" type="text" value="${widthNow}" style="width:7em" /> <span class="figSetUnit"></span>
       <span style="color:#777">leftmost nail to rightmost (${Math.round(span.spanPx)} px on screen)${figure.scale ? "" : "; not set yet"}</span>`;

  return `
<table id="figureSettingsTable" cellpadding="6" cellspacing="0" style="width:100%">
  <tr><td colspan="2"><b>This figure</b> <span style="color:#777">(saved with it)</span></td></tr>
  <tr>
    <td align="right">Print width</td>
    <td>${widthRow}</td>
  </tr>
  <tr>
    <td align="right">Nail diameter</td>
    <td><input id="figSetNailDia" type="text" value="${lengthText(nail.diameter, units)}" style="width:7em" /> <span class="figSetUnit"></span></td>
  </tr>
  <tr>
    <td align="right">Clearance</td>
    <td><input id="figSetNailGap" type="text" value="${lengthText(nail.clearance, units)}" style="width:7em" /> <span class="figSetUnit"></span>
        <span style="color:#777">wanted between nails</span></td>
  </tr>

  <tr><td colspan="2" style="padding-top:14px"><b>Editing</b> <span style="color:#777">(every figure)</span></td></tr>
  <tr>
    <td align="right">Print units</td>
    <td>
      <label><input type="radio" name="figSetUnits" value="in" ${units === "in" ? "checked" : ""} /> inches</label>
      <label style="margin-left:12px"><input type="radio" name="figSetUnits" value="mm" ${units === "mm" ? "checked" : ""} /> millimetres</label>
    </td>
  </tr>
  <tr>
    <td align="right">Hit radius</td>
    <td><input id="figSetHit" type="text" value="${uiState.figures.hitRadius}" style="width:4em" /> px
        <span style="color:#777">how close a points-mode click must be (1 to 50)</span></td>
  </tr>
  <tr>
    <td align="right">Weld snap radius</td>
    <td><input id="figSetSnap" type="text" value="${uiState.figures.snapRadius}" style="width:4em" /> px
        <span style="color:#777">how close a dropped handle must land to weld (1 to 50)</span></td>
  </tr>

  <tr><td></td><td id="figSetMessage" style="color:#b00000"></td></tr>
  <tr>
    <td></td>
    <td>
      <button id="figSetOk" type="button">OK</button>
      <button id="figSetCancel" type="button">Cancel</button>
    </td>
  </tr>
</table>`;

} // end buildSettingsHtml


/* wireSettingsHandlers: units switching, OK, Cancel and Enter. */
function wireSettingsHandlers(tabId, tabState) {

  const lengthBoxes = ["figSetWidth", "figSetNailDia", "figSetNailGap"].map((id) => document.getElementById(id));
  const message     = document.getElementById("figSetMessage");
  let   units       = uiState.figures.printUnits === "mm" ? "mm" : "in";

  // The unit name after each length box.
  const showUnits = () => {
    document.querySelectorAll("#figureSettingsTable .figSetUnit").forEach((span) => { span.textContent = units; });
  };
  showUnits();

  // The stored value of each length box, in mm (null: none yet).
  const nail = currentNail(tabState.figure);
  const span = nailSpan(tabState);
  const storedMm = {
    figSetWidth:   tabState.figure.scale && span.spanPx ? span.spanPx * tabState.figure.scale : null,
    figSetNailDia: nail.diameter,
    figSetNailGap: nail.clearance
  };

  // Switching units: a box still showing its stored value is shown again
  // from the stored mm (so rounding never creeps in); a box you typed in
  // is converted from what you typed.
  document.querySelectorAll("input[name='figSetUnits']").forEach((radio) => {
    radio.onchange = () => {
      const newUnits = radio.value;
      if (newUnits === units) return;
      for (const box of lengthBoxes) {
        const mm = storedMm[box.id];
        const v  = Number(box.value);
        if (mm !== null && box.value.trim() === lengthText(mm, units)) {
          box.value = lengthText(mm, newUnits);
        } else if (box.value.trim() !== "" && Number.isFinite(v)) {
          box.value = lengthText(units === "mm" ? v : v * MM_PER_INCH, newUnits);
        }
      }
      units = newUnits;
      showUnits();
    };
  });

  // Showing an overlay switches the handles off (overlay.js). Rebuilding
  // the layer panel switches them back on and redraws. The x button
  // closes the overlay itself, so it gets the same rebuild, once.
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
    const result = readSettings(tabState, units);
    if (result.problem) { message.textContent = result.problem; return; }
    uiState.figures.printUnits = units;
    uiState.figures.hitRadius  = result.hit;
    uiState.figures.snapRadius = result.snap;
    // Only a real change is written, so OK alone leaves a figure unchanged.
    const nail = currentNail(tabState.figure);
    if (result.diameterMm !== nail.diameter || result.clearanceMm !== nail.clearance) {
      tabState.figure.nail = { diameter: result.diameterMm, clearance: result.clearanceMm };
    }
    if (result.scale !== null) tabState.figure.scale = result.scale;
    close();                      // close() redraws and re-arms the handles
  };

  document.getElementById("figSetOk").onclick     = apply;
  document.getElementById("figSetCancel").onclick = close;
  document.getElementById("figureSettingsTable").addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") apply();
  });

} // end wireSettingsHandlers


/* readSettings: the boxes checked and turned into stored values, or
   { problem } naming the first bad box. Lengths come back in mm. */
function readSettings(tabState, units) {

  const toMm = (v) => units === "mm" ? v : v * MM_PER_INCH;
  const unitWord = units === "mm" ? "millimetres" : "inches";
  const value = (id) => document.getElementById(id).value.trim();
  const figure = tabState.figure;
  const nail   = currentNail(figure);
  // A box whose text is still the stored value, shown in these units.
  const unchanged = (id, mm) => value(id) === lengthText(mm, units);

  // Print width: blank (or no nails to measure) leaves the scale alone.
  let scale = null;
  const widthText = value("figSetWidth");
  const span = nailSpan(tabState);
  const widthNowMm = figure.scale && span.spanPx ? span.spanPx * figure.scale : null;
  if (widthText !== "" && !span.problem && !(widthNowMm !== null && unchanged("figSetWidth", widthNowMm))) {
    const width = Number(widthText);
    if (!(Number.isFinite(width) && width > 0)) return { problem: "Print width: a number of " + unitWord + " greater than 0, or blank." };
    scale = toMm(width) / span.spanPx;
  }

  const diameter = Number(value("figSetNailDia"));
  if (!(Number.isFinite(diameter) && diameter > 0)) return { problem: "Nail diameter: a number of " + unitWord + " greater than 0." };
  const clearance = Number(value("figSetNailGap"));
  if (!(Number.isFinite(clearance) && clearance >= 0) || value("figSetNailGap") === "") return { problem: "Clearance: a number of " + unitWord + ", 0 or more." };

  const hit = Number(value("figSetHit"));
  if (!(Number.isFinite(hit) && hit >= 1 && hit <= 50)) return { problem: "Hit radius: a number of pixels from 1 to 50." };
  const snap = Number(value("figSetSnap"));
  if (!(Number.isFinite(snap) && snap >= 1 && snap <= 50)) return { problem: "Weld snap radius: a number of pixels from 1 to 50." };

  return { scale,
           diameterMm:  unchanged("figSetNailDia", nail.diameter)  ? nail.diameter  : toMm(diameter),
           clearanceMm: unchanged("figSetNailGap", nail.clearance) ? nail.clearance : toMm(clearance),
           hit, snap };

} // end readSettings

// end figureSettingsDialog.js
