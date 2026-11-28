/* homeNotes.js
   ============================================================
   Home Tab -- the Notes subtab (Tier A step 3)
   ============================================================
   Role:
     Shows Barry's notes and to-do list, help/Notes/notes.html, formatted.
     "Edit" opens it in the help editor (TinyMCE, the same one Reflections
     use; loaded on first Edit, since TinyMCE is large). Save writes it
     through the Node service's writeHelpFile, which is why the page lives
     under help/. After Save or Cancel the editor shows the page in the
     Help overlay; closing the overlay redraws this tab with the saved
     notes (Reload does the same).
     "Open in VS Code" opens the HTML file there (openInEditor).

     Until 2026-11-28 the notes were a Markdown file, home/notes.md,
     edited only in VS Code (Barry chose the help editor instead).

   Exports:
     renderHomeNotes()   fills #text with the notes
   ============================================================ */

import { nodeDispatch } from "/ui/nodeLayer.js";

const NOTES_FILE  = "/help/Notes/notes.html";
const NOTES_TITLE = "Notes and to-do";


/* readNotesBody: the inner HTML of the notes page's body, or null if the
   file cannot be read. */
async function readNotesBody() {
  const resp = await fetch(NOTES_FILE + "?t=" + Date.now());      // never a cached copy
  if (!resp.ok) return null;
  const doc = new DOMParser().parseFromString(await resp.text(), "text/html");
  return doc.body ? doc.body.innerHTML : "";
} // end readNotesBody


/* renderHomeNotes: the three buttons and the notes as they stand. */
export async function renderHomeNotes() {
  const text = document.getElementById("text");
  if (!text) throw new Error("renderHomeNotes: #text not found");
  text.style.display = "block";
  text.innerHTML = "";

  const makeButton = (label) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cmdButton";
    button.textContent = label;
    return button;
  };
  const edit   = makeButton("Edit");
  const open   = makeButton("Open in VS Code");
  const reload = makeButton("Reload");
  const status = document.createElement("span");
  const body = document.createElement("div");
  body.id = "homeNotesText";
  body.style.marginTop = "10px";

  edit.onclick = async () => {
    const bodyHtml = await readNotesBody();
    const editor = await import("/ui/helpEditor.js");
    editor.openHelpEditorTinyMCE(NOTES_FILE, NOTES_TITLE, { initialBodyHtml: bodyHtml || "" });
    // When the overlay is closed, show the notes as saved -- if Notes is
    // still the subtab on screen.
    const closeButton = document.getElementById("overlayClose");
    if (closeButton) closeButton.addEventListener("click", () => {
      if (document.getElementById("homeNotesText")) renderHomeNotes();
    }, { once: true });
  };
  open.onclick = async () => {
    try {
      const r = await nodeDispatch("openInEditor", { editor: "vscode", file: NOTES_FILE });
      status.textContent = r && r.status === "ok" ? "" : " Could not open the editor.";
    } catch (err) {
      status.textContent = " Could not open the editor (is the Node service running?).";
    }
  };
  reload.onclick = renderHomeNotes;

  text.append(edit, " ", open, " ", reload, status, body);

  try {
    const bodyHtml = await readNotesBody();
    if (bodyHtml === null) body.textContent = "No notes yet: " + NOTES_FILE + " is missing.";
    else body.innerHTML = bodyHtml;
  } catch (err) {
    body.textContent = "Could not read " + NOTES_FILE + ".";
  }
} // end renderHomeNotes

// end homeNotes.js
