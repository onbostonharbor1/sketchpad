/* homeNotes.js
   ============================================================
   Home Tab -- the Notes subtab
   ============================================================
   Role:
     Barry's notes, one file each under help/Notes/<name>.html. The tab
     shows a contents list of them (pinned notes first, then A to Z, as the
     Node service's listHelpTopics gives them) and the chosen note below it,
     formatted.

       New note   a title typed into the text box in the tab, then Create:
                  makes help/Notes/<name>.html and opens it in the editor.
       Edit       opens the chosen note in the help editor (TinyMCE, the
                  same one Reflections use; loaded on first use, since
                  TinyMCE is large). Save writes it through the Node
                  service's writeHelpFile. After Save or Cancel the editor
                  shows the page in the Help overlay; closing the overlay
                  redraws this tab with the saved note.
       Pin/Unpin  a pinned note stays at the top of the list. The pins are
                  kept in help/Notes/manifest.json, a list of
                  { filename, pinned } with the file name without .html.
       Delete     asks in the tab (no pop-up): Archive (moves the note to
                  help/Notes/archive/), Delete (removes it) or Cancel.
                  Done by archiveItem (ui/archiveItem.js). The note shown
                  next is the one that followed it in the list as it was
                  before (the one before it if it was last).

     The Help browser tab (ui/helpBrowser.js) lists the same notes in its
     Notes group. Until 2026-11-28 the notes were a Markdown file,
     home/notes.md; until 28 December one file, help/Notes/notes.html, which
     is now one note among the rest.

   State: uiState.homeNotes.chosen, the path of the note on show.

   Exports:
     renderHomeNotes()      fills #text with the contents list and the chosen note
     noteFileName(title)    pure: a title as a safe file name (letters, digits and
                            spaces kept, other characters dropped, spaces as underscores)
   ============================================================ */

import { keepScroll } from "/ui/uiUtilities.js";
import { uiState } from "/ui/uiState.js";
import { nodeDispatch } from "/ui/nodeLayer.js";
import { archiveItem } from "/ui/archiveItem.js";
import { showElement } from "/ui/visibility.js";

const NOTES_FOLDER = "/help/Notes/";
const NOTES_MANIFEST = "/help/Notes/manifest.json";


/* noteFileName: a title turned into a file name: letters, digits and spaces kept, everything else dropped,
   spaces as underscores. */
export function noteFileName(title) {
  const base = String(title).trim().replace(/[^A-Za-z0-9 ]+/g, "").replace(/\s+/g, "_").slice(0, 60);
  return (base || "Note") + ".html";
} // end noteFileName


/* fileStem: "/help/Notes/Some_note.html" as "Some_note". */
function fileStem(notePath) {
  return notePath.slice(NOTES_FOLDER.length).replace(/\.html$/i, "");
} // end fileStem


/* listNotes: the notes, in the order the tab shows them: [{ path, title, pinned }]. */
async function listNotes() {
  const result = await nodeDispatch("listHelpTopics", { folder: "Notes" });
  return result.topics || [];
} // end listNotes


/* readNoteBody: the inner HTML of a note's body, or null if the file cannot be read. */
async function readNoteBody(notePath) {
  const resp = await fetch(notePath + "?t=" + Date.now());      // never a cached copy
  if (!resp.ok) return null;
  const doc = new DOMParser().parseFromString(await resp.text(), "text/html");
  return doc.body ? doc.body.innerHTML : "";
} // end readNoteBody


/* say: a message line in the tab (there are no pop-up boxes). */
function say(message) {
  const line = document.getElementById("homeNotesMessage");
  if (line) line.textContent = message;
} // end say


/* makeButton: a small command button. */
function makeButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "cmdButton";
  button.textContent = label;
  button.onclick = onClick;
  return button;
} // end makeButton


/* writePins: writes help/Notes/manifest.json with the notes of this list that are pinned. */
async function writePins(notes) {
  const pinned = notes.filter((n) => n.pinned).map((n) => ({ filename: fileStem(n.path), pinned: true }));
  await nodeDispatch("writeHelpFile", { helpPath: NOTES_MANIFEST, html: JSON.stringify(pinned, null, 2) + "\n" });
} // end writePins


/* createNote: makes help/Notes/<name>.html from a title, shows it and opens the editor on it. */
async function createNote(title, notes) {
  const clean = title.trim();
  if (!clean) { say("Type a title for the new note first."); return; }
  const helpPath = NOTES_FOLDER + noteFileName(clean);
  if (notes.some((n) => n.path === helpPath)) { say("A note already uses the file " + helpPath.slice(NOTES_FOLDER.length) + ". Choose another title."); return; }
  const safeTitle = clean.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const html = "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <title>" + safeTitle +
               "</title>\n  <link rel=\"stylesheet\" href=\"/help/help.css\" />\n</head>\n<body>\n<h1>" + safeTitle +
               "</h1>\n<p></p>\n</body>\n</html>\n";
  await nodeDispatch("writeHelpFile", { helpPath, html });
  uiState.homeNotes.chosen = helpPath;
  await renderHomeNotes();
  await editNote({ path: helpPath, title: clean });
} // end createNote


/* editNote: opens the note in the help editor; closing the overlay shows the tab again with the saved note. */
async function editNote(note) {
  const bodyHtml = await readNoteBody(note.path);
  const editor = await import("/ui/helpEditor.js");
  editor.openHelpEditorTinyMCE(note.path, note.title, { initialBodyHtml: bodyHtml || "" });
  const closeButton = document.getElementById("overlayClose");
  if (closeButton) closeButton.addEventListener("click", () => {
    if (document.getElementById("homeNotesText")) renderHomeNotes();
  }, { once: true });
} // end editNote


/* nextAfterDelete: the path of the note to show once notes[index] is gone: the one after it in the list as it was, or
   the one before it when it was last, or null when it was the only one. */
function nextAfterDelete(notes, index) {
  if (notes.length < 2) return null;
  return notes[index === notes.length - 1 ? index - 1 : index + 1].path;
} // end nextAfterDelete


/* removeNote: archives or deletes the note, then shows the next one. */
async function removeNote(notes, index, mode) {
  const note = notes[index];
  const next = nextAfterDelete(notes, index);
  await archiveItem({ payload: { manifestPath: NOTES_MANIFEST, filename: note.path.slice(NOTES_FOLDER.length), mode }, showAlert: false });
  uiState.homeNotes.chosen = next;
  await renderHomeNotes();
  say((mode === "delete" ? "Deleted: " : "Archived: ") + note.title);
} // end removeNote


/* askSure: shows the sure-answer in the tab, in place of the note's own buttons: Archive, Delete or Cancel. */
function askSure(box, notes, index) {
  box.textContent = "";
  const question = document.createElement("span");
  question.textContent = "Remove \u201C" + notes[index].title + "\u201D?  ";
  box.append(question,
    makeButton("Archive", () => removeNote(notes, index, "archive").catch((err) => say("Not removed: " + err.message))),
    makeButton("Delete", () => removeNote(notes, index, "delete").catch((err) => say("Not removed: " + err.message))),
    makeButton("Cancel", () => { showElement(box, false); }));
  showElement(box, true, "block");
} // end askSure


/* renderContents: the contents list; a click chooses a note. */
function renderContents(list, notes, chosenPath) {
  list.textContent = "";
  for (const note of notes) {
    const item = document.createElement("li");
    const link = document.createElement("button");
    link.type = "button";
    link.className = "cmdButton";
    link.textContent = note.title + (note.pinned ? "  [pinned]" : "");
    link.disabled = note.path === chosenPath;
    link.onclick = () => { uiState.homeNotes.chosen = note.path; renderHomeNotes(); };
    item.append(link);
    list.append(item);
  }
} // end renderContents


/* renderHomeNotes: the contents list, the new-note box, the buttons for the chosen note, and the note as it stands. */
export async function renderHomeNotes() {
  const text = document.getElementById("text");
  if (!text) throw new Error("renderHomeNotes: #text not found");
  showElement(text, true, "block");
  text.innerHTML = "";

  let notes = [];
  try { notes = await listNotes(); } catch (err) { text.textContent = "Could not list the notes: " + err.message; return; }
  const index = Math.max(0, notes.findIndex((n) => n.path === uiState.homeNotes.chosen));
  const note = notes[index] || null;
  uiState.homeNotes.chosen = note ? note.path : null;

  const titleBox = document.createElement("input");
  titleBox.type = "text";
  titleBox.id = "homeNotesNewTitle";
  titleBox.placeholder = "Title of a new note";
  const create = makeButton("New note", () => createNote(titleBox.value, notes).catch((err) => say("The note was not created: " + err.message)));
  titleBox.onkeydown = (event) => { if (event.key === "Enter") create.click(); };

  const message = document.createElement("div");
  message.id = "homeNotesMessage";
  const list = document.createElement("ul");
  list.id = "homeNotesList";
  renderContents(list, notes, uiState.homeNotes.chosen);

  const sure = document.createElement("div");
  sure.id = "homeNotesSure";
  showElement(sure, false);
  const body = document.createElement("div");
  body.id = "homeNotesText";
  body.style.marginTop = "10px";

  text.append(titleBox, create, message, list);
  if (note) {
    text.append(
      makeButton("Edit", () => editNote(note)),
      makeButton(note.pinned ? "Unpin" : "Pin", async () => {
        note.pinned = !note.pinned;
        try { await writePins(notes); } catch (err) { say("The pin was not saved: " + err.message); return; }
        renderHomeNotes();
      }),
      makeButton("Delete", () => askSure(sure, notes, index)),
      sure);
  }
  text.append(body);

  if (!note) body.textContent = "No notes yet. Type a title above and choose New note.";
  else {
    try {
      const bodyHtml = await readNoteBody(note.path);
      if (bodyHtml === null) body.textContent = "Could not read " + note.path + ".";
      else body.innerHTML = bodyHtml;
    } catch (err) {
      body.textContent = "Could not read " + note.path + ".";
    }
  }
  keepScroll(document.scrollingElement, "notes");     // opens where it was left (S21)
} // end renderHomeNotes

// end homeNotes.js
