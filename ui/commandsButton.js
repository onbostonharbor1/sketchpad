/* ===========================================================
   commandsButton.js
   -----------------------------------------------------------
   The Commands button at the top left, for every tab:
     setCommandsButtonLabel(label)    its words
     setCommandsButtonHandler(fn)     what a click does
     setCommandsPanel(options)        a click slides in the tab's panel:
                                      Rebuild & Validate, Help, and any
                                      parts of the tab's own
   =========================================================== */

import { showOffcanvas, hideOffcanvas } from "/ui/offcanvas.js";
import { nodeRebuildAndValidateManifests } from "/ui/nodeLayer.js";
import { formatRebuildReportShared }       from "/ui/rebuildSync.js";


/**
 * Set the Commands button label for the active top-level tab.
 *
 * Assumptions (fail-fast):
 * - #commandsButton exists in the DOM
 * - caller supplies a non-empty string
 *
 * @param {string} label - Full label text (e.g. "Draw Commands")
 */
export function setCommandsButtonLabel(label) {
  if (!label) {
    throw new Error("setCommandsButtonLabel: label is required");
  }

  const btn = document.getElementById("commandsButton");
  if (!btn) {
    throw new Error("setCommandsButtonLabel: #commandsButton not found");
  }

  btn.textContent = label;
} // end setCommandsButtonLabel

/*************************************************************
   setCommandsButtonHandler(onClick)
   -----------------------------------------------------------
   Replaces the Commands button click handler deterministically.
*************************************************************/
export function setCommandsButtonHandler(onClick) {

  const btn = document.getElementById("commandsButton");
  if (!btn) throw new Error("setCommandsButtonHandler: #commandsButton not found");

  if (typeof onClick !== "function") {
    throw new Error("setCommandsButtonHandler: onClick must be a function");
  }

  // Deterministic: overwrite any previous handler.
  btn.onclick = onClick;

} // end setCommandsButtonHandler


/* ============================================================
   setCommandsPanel(options)
   ------------------------------------------------------------
   The Commands button opens a slide-in panel ("offcanvas", a
   Bootstrap term) for things that belong to the tab as a whole:
     Rebuild & Validate  asks the Node service to rebuild every
                         manifest, reloads the tab, shows the report
     Help                closes the panel and opens the Help page in a browser
                         tab (help/browser.html). Home has no such button in its
                         panel: its Help key sits under the Commands button
                         (ui/home/home.js)

   Options:
     title         heading of the panel
     idPrefix      "draw", "home" ...: starts the ids of the parts
     withHelp      false leaves the Help button out (Home)
     refreshTab    reloads the tab after a rebuild (may be async)
     settingsHtml  optional function giving HTML, shown above the
                   report; called each time the panel opens
     extraHtml     optional: shown below the report
     wireExtra     optional: wires whatever those two added
   ============================================================ */
export function setCommandsPanel({ title, idPrefix, refreshTab, settingsHtml = null, extraHtml = "", wireExtra, withHelp = true }) {

  setCommandsButtonHandler(() => {
    showOffcanvas({
      title,
      // buildBody is called with the panel's body element once the
      // panel exists; it fills the body and wires the buttons.
      buildBody(offcanvasBodyEl) {

        offcanvasBodyEl.innerHTML = `
          <div class="cmdButtonRow">
            <button id="${idPrefix}RebuildValidateButton" class="cmdButton" type="button">
              Rebuild &amp; Validate
            </button>
          </div>
          ${withHelp ? `<div class="cmdButtonRow">
            <button id="${idPrefix}HelpButton" class="cmdButton" type="button">
              Help
            </button>
          </div>` : ""}
          <div class="buttonSeparator"></div>
          ${settingsHtml ? settingsHtml() + '<div class="buttonSeparator"></div>' : ""}
          <div id="${idPrefix}RebuildReport" class="${idPrefix}RebuildReport"></div>
          ${extraHtml ? (settingsHtml ? '<div class="buttonSeparator"></div>' : "") + extraHtml : ""}
        `;

        const report = document.getElementById(idPrefix + "RebuildReport");

        document.getElementById(idPrefix + "RebuildValidateButton")
          .addEventListener("click", async () => {
            report.textContent = "Running Global Rebuild...";

            const result = await nodeRebuildAndValidateManifests();

            // import() inside a function loads the module only when it is
            // needed, here only after a rebuild.
            const { syncSystemStateAfterRebuild } = await import("/ui/rebuildSync.js");
            await syncSystemStateAfterRebuild();
            await refreshTab();

            report.textContent = formatRebuildReportShared(result);
          });

        // Opened at once in the click, before anything is awaited, so a pop-up blocker lets it through.
        document.getElementById(idPrefix + "HelpButton")?.addEventListener("click", () => {
          window.open("/help/browser.html", "sketchpadHelp");
          hideOffcanvas();
        });

        if (wireExtra) wireExtra();
      }
    });
  });

} // end setCommandsPanel
