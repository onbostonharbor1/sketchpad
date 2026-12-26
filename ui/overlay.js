/* ui/overlay.js

   The popup panels over the page and their open and close calls: the help, forms and debug panels
   of overlayManager (showing one disarms the interactor), the Help
   overlay (showHelp, openOverlay; showHelpOverlay loads a help page and opens the editor on
   request), and the Notes popup (showNotesOverlay, with toolbar buttons and a status line).
   The canvas layers are made elsewhere (canvasLayerManager.js).

   Exports: overlayManager, initOverlay (call once at start-up), showHelp, hideHelp, openOverlay,
   closeOverlay, showHelpOverlay, showNotesOverlay, closeNotesOverlay.
*/

import { disarmInteractor } from "/ui/interactor.js";
import { showElement } from "/ui/visibility.js";
export const overlayManager = {
  // Panel overlays (help / forms / debug)
  layers: {},

  // ---------- Panel overlay API ----------
  register(name, element) {
    if (!name || !element) {
      throw new Error("overlayManager.register: invalid args");
    }
    this.layers[name] = element;
  }, // end register

  show(name, html) {
    const el = this.layers[name];
    if (!el) throw new Error("overlayManager.show: unknown layer " + name);

    // CRITICAL: Disable interactor when showing any overlay
    disarmInteractor();

    el.innerHTML = html;
    showElement(el, true, "block");
  }, // end show

  hide(name) {
    const el = this.layers[name];
    if (!el) throw new Error("overlayManager.hide: unknown layer " + name);
    showElement(el, false);
  }, // end hide

  clearLayer(name) {
    const el = this.layers[name];
    if (!el) throw new Error("overlayManager.clearLayer: unknown layer " + name);
    el.innerHTML = "";
    showElement(el, false);
  }, // end clearLayer

  clearAll() {
    // Clears panel overlays only.
    // Canvas layers are managed by canvasLayerManager.js
    for (const name in this.layers) {
      const el = this.layers[name];
      el.innerHTML = "";
      showElement(el, false);
    }
  } // end clearAll

}; // end overlayManager

// Expose for older code
window.overlayManager = overlayManager;

////////////////////////////////////////////////////////////////
// initOverlay() --  CALL ONCE IN onDomContentLoaded()
////////////////////////////////////////////////////////////////
export function initOverlay() {

  // ----- Panel overlays -----
  const helpEl  = document.getElementById("overlay-help");
  const formsEl = document.getElementById("overlay-forms");
  const debugEl = document.getElementById("overlay-debug");

  if (!helpEl || !formsEl || !debugEl) {
    throw new Error("initOverlay: missing help/forms/debug overlay elements");
  }

  overlayManager.register("help", helpEl);
  overlayManager.register("forms", formsEl);
  overlayManager.register("debug", debugEl);

  // ----- Close button for help/forms/debug panel -----
  // Note: Canvas layers are initialized separately via initCanvasLayers()
  // in canvasLayerManager.js
  const closeBtn = document.getElementById("overlayClose");
  if (!closeBtn) throw new Error("initOverlay: #overlayClose missing");

   closeBtn.onclick = function () {
    // Whatever lives in the panel is told first, while its page elements still exist: the help editor (TinyMCE) must
    // be taken down before the panel's contents are emptied, or it is left registered with nothing to stand on (item 133).
    document.dispatchEvent(new CustomEvent("overlay-closing"));
    const overlayPanel = document.getElementById("overlayPanel");
    if (!overlayPanel) throw new Error("initOverlay: #overlayPanel missing");

    // Remove any per-overlay sizing class and inline styles (safe even if not present)
    overlayPanel.classList.remove("helpBrowserPanel");
    overlayPanel.style.width    = "";
    overlayPanel.style.height   = "";
    overlayPanel.style.maxWidth = "";
    overlayPanel.style.maxHeight = "";

    showElement(document.getElementById("overlayContainer"), false);
    overlayManager.clearAll();  // panel overlays only
  }; // end onclick


} // end initOverlay

////////////////////////////////////////////////////////////////
// Help Overlay
////////////////////////////////////////////////////////////////
export function showHelp(text) {
  const html = "<div class='help-block'>" + text + "</div>";
  overlayManager.show("help", html);
} // end showHelp

/* hideHelp: hides the help overlay. */
export function hideHelp() {
  overlayManager.hide("help");
} // end hideHelp

////////////////////////////////////////////////////////////////
// Panel-style overlay open/close: the same help panel, given html as it is
////////////////////////////////////////////////////////////////
export function openOverlay(html) {
  overlayManager.show("help", html);  // panel overlay
} // end openOverlay

/* closeOverlay: hides the help overlay. */
export function closeOverlay() {
  overlayManager.hide("help");
} // end closeOverlay

// Open the help editor. TinyMCE is large, so helpEditor.js is loaded the first
// time a help page is edited, not at start-up.
function openHelpEditor(helpPath, titleText, options) {
  import("./helpEditor.js").then(editor => {
    editor.openHelpEditorTinyMCE(helpPath, titleText, options);
  });
} // end openHelpEditor

/* showHelpOverlay: opens the help page at helpPath in the help overlay with its toolbar; with createIfMissing it opens an empty editor for a new page, and allowEdit false leaves out the edit button. */
export function showHelpOverlay(helpPath, titleText, options = {}) {

  if (!helpPath) throw new Error("showHelpOverlay: helpPath missing");

  const createIfMissing = (options && options.createIfMissing === true);
  const allowEdit = (options && options.allowEdit === false) ? false : true;

  // CREATE PATH: do NOT fetch; open empty editor immediately.
  if (createIfMissing) {
    if (!titleText) throw new Error("showHelpOverlay(create): titleText missing");
    openHelpEditor(helpPath, titleText, { initialBodyHtml: "" });
    return;
  }

  // VIEW PATH: help exists; fetch and display.
  fetch(helpPath)
    .then((resp) => {
      if (!resp.ok) {
        throw new Error("showHelpOverlay: fetch failed " + resp.status + " for " + helpPath);
      }
      return resp.text();
    })
    .then((html) => {

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      const bodyHtml = doc.body ? doc.body.innerHTML : html;

      // Use <title> from the HTML page if present; else fall back to titleText; else fall back to helpPath.
      let pageTitle = "";
      if (doc && doc.title) pageTitle = String(doc.title).trim();

      if (!pageTitle) {
        pageTitle = String(titleText || "").trim();
      }

      if (!pageTitle) {
        const parts = String(helpPath).split("/");
        pageTitle = parts[parts.length - 1] || "Help";
      }

      let toolbarHtml = "<div class='overlayHelpToolbar'>";

      if (allowEdit) {
        toolbarHtml += "<button id='helpEditButton' type='button'>Edit</button>";
      }

      toolbarHtml += "</div>";

      const finalHtml =
        toolbarHtml +
        "<div class='overlayHelp'>" + bodyHtml + "</div>";

      overlayManager.show("help", finalHtml);

      const header = document.getElementById("overlayTitle");
      if (!header) throw new Error("showHelpOverlay: #overlayTitle missing");

      // IMPORTANT: do NOT append " Help" --  the page title is the overlay title.
      header.textContent = pageTitle;

      showElement(document.getElementById("overlayContainer"), true, "block");

      // Only wire Edit if it exists
      if (allowEdit) {
        const editBtn = document.getElementById("helpEditButton");
        if (!editBtn) throw new Error("showHelpOverlay: #helpEditButton not found");

        editBtn.onclick = () => {
          openHelpEditor(helpPath, pageTitle, { initialBodyHtml: bodyHtml });
        }; // end onclick
      }

    });

} // end showHelpOverlay


/* ============================================================
   showNotesOverlay(titleText, notesText, actions)
   ------------------------------------------------------------
   Shows a file's header notes in the same "help" overlay layer and
   with the same toolbar and body classes as showHelpOverlay.

   actions: [{ label, onClick }]. Each becomes a toolbar button.
   onClick may return (or resolve to) a string; it is shown in a
   status line under the toolbar (used for editor errors).
============================================================ */
export function showNotesOverlay(titleText, notesText, actions = []) {

  if (!titleText) throw new Error("showNotesOverlay: titleText missing");

  const esc = (t) => String(t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  let toolbarHtml = "<div class='overlayHelpToolbar'>";
  for (let i = 0; i < actions.length; i++) {
    toolbarHtml += "<button id='notesAction" + i + "' type='button'>" +
                   esc(actions[i].label) + "</button> ";
  }
  toolbarHtml += "<span id='notesStatus' style='margin-left:8px'></span></div>";

  const bodyHtml =
    "<pre style='white-space:pre-wrap; font-family:inherit; margin:10px 0 0'>" +
    esc(notesText) + "</pre>";

  overlayManager.show("help",
    toolbarHtml + "<div class='overlayHelp'>" + bodyHtml + "</div>");

  const header = document.getElementById("overlayTitle");
  if (!header) throw new Error("showNotesOverlay: #overlayTitle missing");
  header.textContent = titleText;

  showElement(document.getElementById("overlayContainer"), true, "block");

  const status = document.getElementById("notesStatus");

  actions.forEach((action, i) => {
    document.getElementById("notesAction" + i).onclick = async () => {
      status.textContent = "";
      const msg = await action.onClick();
      if (typeof msg === "string") status.textContent = msg;
    };
  });

} // end showNotesOverlay


/* Tears the notes popup down exactly as its close (x) button does. */
export function closeNotesOverlay() {
  const btn = document.getElementById("overlayClose");
  if (btn) btn.click();
} // end closeNotesOverlay




