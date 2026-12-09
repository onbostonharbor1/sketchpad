/* ===========================================================
   testErrorBadge.js  - Utilities/Tools script (runPattern)
   -----------------------------------------------------------
   PURPOSE
   -------
   For checking the error badges by hand (To Do BG1, BG2): an error
   that is tied to one card, made on purpose. Pick a Draw object (or a
   saved figure) and press Make a test error: it is reported as a real
   error would be (reportError, ui/errorReport.js), naming that item,
   so the error bar shows it, the log gets it, the item's card gets the
   red dot and Home gets an Errors frame. Tick it in the error bar or
   Home > Errors and they go. Nothing in the object is touched.

   This tool writes its own text and returns nothing, so it also shows
   (To Do Z1) that such a script keeps its text; the tool Write Nothing
   beside it writes none.
=========================================================== */

import { reportError } from "/ui/errorReport.js";

export async function runPattern() {

  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("testErrorBadge: #text missing");

  const keys = Object.keys(window.drawRegistry || {}).filter((k) => !window.drawRegistry[k].template && !window.drawRegistry[k].artifact).sort();
  textDiv.innerHTML =
    "<p><b>Make a test error</b> on one card, to check the badges (To Do BG1, BG2).</p>" +
    "<p>Draw object: <select id='testErrorKey'>" + keys.map((k) => "<option>" + k + "</option>").join("") + "</select> " +
    "<button type='button' class='cmdButton' id='testErrorDraw'>Make a test error</button></p>" +
    "<p>Or a saved figure, as category/name: <input id='testErrorFigure' placeholder='Boxes/Demo' size='24'> " +
    "<button type='button' class='cmdButton' id='testErrorFile'>Make a test error</button></p>" +
    "<p style='color:#666'>Then look at that card (Draw, or Figures &gt; Categories): a small red dot. " +
    "Home &gt; Categories shows an Errors frame. Tick the error in the red bar or Home &gt; Errors: both go.</p>" +
    "<p id='testErrorDone'></p>";

  document.getElementById("testErrorDraw").onclick = () => {
    const key = document.getElementById("testErrorKey").value;
    reportError("Test error (Utilities > Tools > Test Error Badge)", new Error("A test error, made on purpose for " + key), "draw:" + key);
    document.getElementById("testErrorDone").textContent = "Made a test error on the Draw object " + key + ".";
  };
  document.getElementById("testErrorFile").onclick = () => {
    const name = document.getElementById("testErrorFigure").value.trim();
    if (!name) return;
    const path = "/figures/" + name.replace(/\.json$/i, "") + ".json";
    reportError("Test error (Utilities > Tools > Test Error Badge)", new Error("A test error, made on purpose for " + path), "file:" + path);
    document.getElementById("testErrorDone").textContent = "Made a test error on the figure " + path + ".";
  };

} // end runPattern
