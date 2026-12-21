/* homeChecklist.js
   ============================================================
   Home Tab -- the To Do subtab: things Barry is to check or do
   ============================================================
   Role:
     Shows home/checklist.md as a list with checkboxes (homeTickList.js).
     The file is plain Markdown in GitHub's task-list form, so it reads
     the same in VS Code; **bold** and *italic* in a line show as bold
     and italic (6 December):

         - [ ] T2 Step through the drawing: Draw > Cycloid > ...
         - [x] F1 Figure files: ...

     A "## " line is a heading: its section number matches the Checking
     guide's (docs/CHECKING_GUIDE.md). Each heading is shown in bold above
     its items, and disappears once all of them are ticked (unless Show
     all). Any other line (the intro, notes) is kept as it is and not
     shown. Ticking or unticking an item, Purge ticked (removes the
     ticked lines; headings stay) and Add item each
     rewrite the file through the Node service (writeChecklist,
     node/homeListRequests.mjs). Show all shows the ticked items too.
     Add item puts the new line at the end of the "## Added Items"
     section (Barry's own heading), starting that section at the end of
     the file if there is none yet, so his own items are never filed
     under someone else's heading.
     Longer steps for each check are in the Checking guide
     (docs/CHECKING_GUIDE.md), under the same id.

   Exports:
     parseChecklist(text)    pure: the file's text in, { lines, items } out
     addChecklistLine(lines, text)  pure: lines with a new item in the
                             "Added Items" section
     renderHomeChecklist()   fills #text with the list
   ============================================================ */

import { keepScroll } from "/ui/uiUtilities.js";
import { uiState }        from "/ui/uiState.js";
import { nodeDispatch }   from "/ui/nodeLayer.js";
import { renderTickList } from "/ui/home/homeTickList.js";

import { showElement } from "/ui/visibility.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
const FILE = "/home/checklist.md";
const ITEM = /^- \[( |x|X)\] (.*)$/;
const HEADING = /^## (.*)$/;
const ADDED_HEADING = "## Added Items";


/* parseChecklist: the file split into lines, and the items found among
   them, each { text, done, at, heading } where at is its line number and
   heading is the "## " heading above it ("" before the first). */
export function parseChecklist(text) {
  const lines = String(text).replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  const items = [];
  let heading = "";
  lines.forEach((line, at) => {
    const h = HEADING.exec(line);
    if (h) { heading = h[1].trim(); return; }
    const m = ITEM.exec(line);
    if (m) items.push({ text: m[2], done: m[1] !== " ", at, heading });
  });
  return { lines, items };
} // end parseChecklist


/* addChecklistLine: a copy of lines with "- [ ] text" added as the last
   item of the "Added Items" section. If there is no such section, it
   is started at the end of the file, after a blank line. */
export function addChecklistLine(lines, text) {
  const newLine = "- [ ] " + text.replace(/[\r\n]+/g, " ");
  const copy = [...lines];
  const start = copy.indexOf(ADDED_HEADING);
  if (start < 0) {
    while (copy.length && copy[copy.length - 1].trim() === "") copy.pop();
    copy.push("", ADDED_HEADING, newLine);
    return copy;
  }
  // The section runs to the next heading or the end of the file; the new
  // line goes after its last non-blank line.
  let end = copy.length;
  for (let i = start + 1; i < copy.length; i++) {
    if (copy[i].startsWith("#")) { end = i; break; }
  }
  let at = end;
  while (at > start + 1 && copy[at - 1].trim() === "") at--;
  copy.splice(at, 0, newLine);
  return copy;
} // end addChecklistLine


/* renderHomeChecklist: read the file, show the list, and wire the changes. */
export async function renderHomeChecklist() {
  const div = document.getElementById("text");
  if (!div) throw new Error("renderHomeChecklist: #text not found");
  showElement(div, true, "block");

  let text = "";
  try {
    const resp = await fetch(FILE + "?t=" + Date.now());          // never a cached copy
    if (resp.ok) text = await resp.text();
  } catch (err) { text = ""; }
  const { lines, items } = parseChecklist(text);

  // Every change rewrites the whole file, then shows it again.
  const save = async (newLines) => {
    try {
      await nodeDispatch("writeChecklist", { text: newLines.join("\n") + "\n" });
    } catch (err) {
      showNotice("The To Do list was not saved: " + err.message);
    }
    renderHomeChecklist();
  };

  const left = items.filter((i) => !i.done).length;
  renderTickList(div, {
    intro: left + " of " + items.length + " checks left. Longer steps for each id are in the Checking guide (Home > Help > Build Documents).",
    items,
    showAll: uiState.home.showAllChecks,
    canUntick: true,
    marks:     true,                  // **bold** and *italic* in a line show so (homeTickList.js)
    onShowAll: (on) => { uiState.home.showAllChecks = on; renderHomeChecklist(); },
    onTick: (item, done) => {
      const copy = [...lines];
      copy[item.at] = "- [" + (done ? "x" : " ") + "] " + item.text;
      save(copy);
    },
    onPurge: () => save(lines.filter((line, at) => !items.some((i) => i.at === at && i.done))),
    onAdd: (newText) => save(addChecklistLine(lines, newText))
  });
  div.querySelector(".tick-list").id = "homeChecklistList";
  keepScroll(document.scrollingElement, "todo");     // opens where it was left (S21)
} // end renderHomeChecklist

// end homeChecklist.js
