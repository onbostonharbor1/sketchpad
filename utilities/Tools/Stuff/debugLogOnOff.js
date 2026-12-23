/* utilities/Tools/Stuff/debugLogOnOff.js

   Debug log on or off (worklist item 3, Barry, 19 December). Moved here from the Log checkbox in
   the Figures command area.

   With the box ticked, the log points (ui/debugLog.js) write their lines to the console and to
   utilities/logfiles/trace_<date>.txt: layer, undo, weld, container, tab, press and save events, and
   reported errors. Off by default. The choice lasts for the session only; it is not saved with
   figures or in utilities/settings.json.
*/

import { buildScriptParameterData, renderParameterControls } from "/ui/parameterControls.js";
import { debugLogOn, setDebugLog } from "/ui/debugLog.js";


/* runPattern: the tool's entry: a checkbox that turns the debug trace log on or off for this session. */
export function runPattern() {

  const sourceInfo = {
    parameters: { on: debugLogOn() },
    controls: {
      on: { label: "Write debug lines to the trace log", widget: "checkbox" }
    },
    redrawHandler() {
      setDebugLog(this.parameters.on);
      showStatus();
    }
  };

  renderParameterControls(sourceInfo, buildScriptParameterData(sourceInfo), "tab-tools");
  showStatus();

  // Return null so Utilities does not overwrite the text shown here.
  return null;

} // end runPattern


/* showStatus: shows in #text whether the debug log is on, and where its lines go. */
function showStatus() {

  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("debugLogOnOff: #text not found");

  textDiv.innerHTML =
    "<p>Debug log is <b>" + (debugLogOn() ? "on" : "off") + "</b>.</p>" +
    "<p>Lines go to the console and to utilities/logfiles/trace_&lt;date&gt;.txt. Off by default; lasts for this session.</p>";

} // end showStatus
