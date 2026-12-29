/* ===========================================================
   commandSearch.js
   -----------------------------------------------------------
   Two keyboard aids (newGUI branch, 28 December 2026):
     Ctrl+K   Command search: type a few letters, run any command of the
              tab on show by name. The commands are the items of the
              caption's "..." menu, collected without showing the menu,
              and any the tab adds in uiState.extraCommands (a figure's
              Commands panel)
              (uiState.menuCapture, ui/menuManager.js), so a command
              added to the menu is found at once.
     ?        Gesture card: the mouse and key rules of the tab on show.
   Both are <dialog>s declared in index.html.

   Exports:
     installCommandSearch()   wires the keys; called once from main.js
     openCommandSearch()      opens the search
     openGestureCard()        opens the card
     (the matching is in ui/commandMatch.js)
   =========================================================== */

import { uiState } from "/ui/uiState.js";
import { flattenMenuItems, matchCommands } from "/ui/commandMatch.js";

// The rules shown by the gesture card, one list per tab; every tab also gets the common ones.
const COMMON_GESTURES = [
  ["Ctrl+K", "Command search"],
  ["?", "This card"],
  ["Wheel", "Zoom about the pointer"],
  ["Space + drag", "Pan the canvas"]
];
const FIGURES_GESTURES = [
  ["Click a nail", "Mark a green point"],
  ["Right-click where lines meet", "Weld the layers there"],
  ["Click a weld, Delete", "Select it, remove it"],
  ["Drag a handle", "Move it (Shift: free of the grid)"],
  ["Alt + drag a weld", "Slide the welded points along their line"],
  ["Drop a handle on another", "Weld them"],
  ["Ctrl + click layers", "Select a set of layers"],
  ["Arrow keys", "Nudge the selected handle 1 px (Shift: 10)"],
  ["Right-click a layer number", "The layer's menu"],
  ["M, W, N, H", "Tool: Move, Weld, Nail, Pan (the tool palette)"],
  ["Ctrl+Z, Ctrl+Y", "Undo, redo"]
];
const DRAW_GESTURES = [
  ["Drag a red handle", "Move it"],
  ["Arrow keys", "Nudge the selected handle 1 px (Shift: 10)"]
];


/* typingInField: true when the key belongs to a text field. */
function typingInField(target) {
  const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
  return tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable === true);
} // end typingInField


/* collectCommands: the tab's caption-menu items, gathered while menuManager is told to keep them. */
async function collectCommands() {
  const open = uiState.captionMenu;
  if (typeof open !== "function") return typeof uiState.extraCommands === "function" ? uiState.extraCommands() : [];
  uiState.menuCapture = [];
  try {
    await open();
    const fromMenu = flattenMenuItems(uiState.menuCapture);
    return fromMenu.concat(typeof uiState.extraCommands === "function" ? uiState.extraCommands() : []);
  } finally {
    uiState.menuCapture = null;
  }
} // end collectCommands


/* showList: fills the list with the commands now matching the input. */
function showList() {
  const state = uiState.commandSearch;
  const text = document.getElementById("commandInput").value;
  state.shown = matchCommands(state.commands, text);
  state.chosen = Math.min(state.chosen, Math.max(0, state.shown.length - 1));
  const list = document.getElementById("commandList");
  list.textContent = "";
  state.shown.forEach((c, i) => {
    const li = document.createElement("li");
    li.textContent = c.label;
    if (c.path) {
      const where = document.createElement("span");
      where.className = "where";
      where.textContent = c.path;
      li.appendChild(where);
    }
    if (c.disabled) li.classList.add("off");
    if (i === state.chosen) li.classList.add("chosen");
    li.addEventListener("click", () => runChosen(i));
    list.appendChild(li);
  });
  document.getElementById("commandNote").textContent =
    state.shown.length === 0 ? "No command matches." : "Enter runs it, Esc closes. Greyed commands cannot run now.";
} // end showList


/* runChosen: closes the search and runs command number i, unless it is greyed. */
function runChosen(i) {
  const command = uiState.commandSearch.shown[i];
  if (!command || command.disabled) return;
  document.getElementById("commandDialog").close();
  command.onClick();
} // end runChosen


/* openCommandSearch: collects the tab's commands and shows the search box. */
export async function openCommandSearch() {
  const dialog = document.getElementById("commandDialog");
  if (dialog.open) return;
  const state = uiState.commandSearch;
  state.commands = await collectCommands();
  state.chosen = 0;
  document.getElementById("commandInput").value = "";
  showList();
  dialog.showModal();
  document.getElementById("commandInput").focus();
} // end openCommandSearch


/* openGestureCard: shows the rules of the tab on show. */
export function openGestureCard() {
  const dialog = document.getElementById("gestureDialog");
  if (dialog.open) return;
  const own = uiState.activeTab === "figures" ? FIGURES_GESTURES : uiState.activeTab === "draw" ? DRAW_GESTURES : [];
  const table = document.createElement("table");
  own.concat(COMMON_GESTURES).forEach(([key, what]) => {
    const row = document.createElement("tr");
    [key, what].forEach((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });
    table.appendChild(row);
  });
  const body = document.getElementById("gestureBody");
  body.textContent = "";
  body.appendChild(table);
  dialog.showModal();
} // end openGestureCard


/* installCommandSearch: wires Ctrl+K, ?, the typing in the search box and the card's Close. Once. */
export function installCommandSearch() {
  const state = uiState.commandSearch;
  if (state.wired) return;
  state.wired = true;

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && !e.altKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      openCommandSearch();
      return;
    }
    if (e.key === "?" && !e.ctrlKey && !e.altKey && !typingInField(e.target)) {
      e.preventDefault();
      openGestureCard();
    }
  });

  const input = document.getElementById("commandInput");
  input.addEventListener("input", () => { state.chosen = 0; showList(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { state.chosen = Math.min(state.chosen + 1, state.shown.length - 1); showList(); e.preventDefault(); }
    if (e.key === "ArrowUp")   { state.chosen = Math.max(state.chosen - 1, 0); showList(); e.preventDefault(); }
    if (e.key === "Enter")     { runChosen(state.chosen); e.preventDefault(); }
  });
  document.getElementById("gestureClose").addEventListener("click", () => document.getElementById("gestureDialog").close());
} // end installCommandSearch
