/* help/helpTips.js
   ------------------------------------------------------------
   Popups for the Tutorials, so the pages read as prose (Barry, 23 December 2026).

   Two things:
     1. A function name in a <code> element that the function dictionary knows gets a faint dotted
        underline. Hover it (or tap it, or tab to it) and a popup shows its file, line and comment.
        The text comes from help/tips.json, made by node/makeHelpTips.mjs from docs/FUNCTIONS.html.
     2. Each "Read" paragraph (the list of files and functions to open) is folded away behind a small
        "?" at the end of its section heading. Click the "?" to see the list; click it again, press
        Escape or click elsewhere to close it. The names in the list have their own hover popups.

   Pages that do not load this file show everything as before.

   Exports: none (a plain script, loaded with <script src="/help/helpTips.js" defer>)
   ------------------------------------------------------------ */
(function () {
  "use strict";

  const POPUP_GAP = 6;                        // pixels between a word and its popup
  const state = { tips: {}, popup: null, owner: null, listOpen: null };

  /* makePopup: the one popup element, made on first use. */
  function makePopup() {
    if (state.popup) return state.popup;
    const popup = document.createElement("div");
    popup.className = "help-tip-popup";
    popup.setAttribute("role", "tooltip");
    popup.style.display = "none";
    document.body.appendChild(popup);
    state.popup = popup;
    return popup;
  } // end makePopup

  /* placeNear: puts the popup under element, or above it when there is no room below. */
  function placeNear(element, popup) {
    const rect  = element.getBoundingClientRect();
    popup.style.display = "block";
    const wide  = popup.offsetWidth;
    const high  = popup.offsetHeight;
    let left = Math.min(Math.max(8, rect.left), window.innerWidth - wide - 8);
    let top  = rect.bottom + POPUP_GAP;
    if (top + high > window.innerHeight - 8 && rect.top - high - POPUP_GAP > 8) top = rect.top - high - POPUP_GAP;
    popup.style.left = (left + window.scrollX) + "px";
    popup.style.top  = (top + window.scrollY) + "px";
  } // end placeNear

  /* showTip: fills the popup for one function name and shows it by word. */
  function showTip(word, name) {
    const places = state.tips[name];
    if (!places) return;
    const popup = makePopup();
    popup.textContent = "";
    const title = document.createElement("b");
    title.textContent = name;
    popup.appendChild(title);
    for (const place of places) {
      const where = document.createElement("div");
      where.className = "help-tip-where";
      where.textContent = place.where;
      popup.appendChild(where);
      const what = document.createElement("div");
      what.textContent = place.what || "(no comment yet)";
      popup.appendChild(what);
    }
    state.owner = word;
    placeNear(word, popup);
  } // end showTip

  /* hideTip: hides the popup if word still owns it (or whoever owns it when word is not given). */
  function hideTip(word) {
    if (!state.popup) return;
    if (word && state.owner !== word) return;
    state.popup.style.display = "none";
    state.owner = null;
  } // end hideTip

  /* markWord: makes one <code> word a hover, focus and tap target when the dictionary knows it. */
  function markWord(code) {
    const name = code.textContent.trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(name) || !state.tips[name]) return;
    if (code.classList.contains("help-tip")) return;
    code.classList.add("help-tip");
    code.tabIndex = 0;
    code.addEventListener("mouseenter", () => showTip(code, name));
    code.addEventListener("mouseleave", () => hideTip(code));
    code.addEventListener("focus",      () => showTip(code, name));
    code.addEventListener("blur",       () => hideTip(code));
    code.addEventListener("click",      () => { if (state.owner === code) hideTip(code); else showTip(code, name); });
  } // end markWord

  /* markWords: every <code> under root. */
  function markWords(root) {
    root.querySelectorAll("code").forEach(markWord);
  } // end markWords

  /* closeList: closes the open "Read" list, if any. */
  function closeList() {
    if (!state.listOpen) return;
    state.listOpen.panel.style.display = "none";
    state.listOpen.button.setAttribute("aria-expanded", "false");
    state.listOpen = null;
  } // end closeList

  /* foldReadParts: replaces each "Read" paragraph by a "?" button at the end of its section heading. */
  function foldReadParts() {
    document.querySelectorAll(".tut-part").forEach((part) => {
      const label = part.querySelector(".tut-label");
      if (!label || label.textContent.trim() !== "Read") return;
      const heading = (function () {
        let node = part.previousElementSibling;
        while (node && !/^H[12]$/.test(node.tagName)) node = node.previousElementSibling;
        return node;
      })();
      if (!heading) return;
      const body = part.querySelectorAll("p:not(.tut-label)");
      const panel = document.createElement("div");
      panel.className = "help-read-panel";
      panel.style.display = "none";
      body.forEach((paragraph) => panel.appendChild(paragraph.cloneNode(true)));
      markWords(panel);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "help-read-button";
      button.textContent = "?";
      button.title = "What to read for this section";
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        const wasOpen = state.listOpen && state.listOpen.button === button;
        closeList();
        hideTip();
        if (wasOpen) return;
        panel.style.display = "block";
        button.setAttribute("aria-expanded", "true");
        state.listOpen = { button, panel };
      });
      heading.appendChild(document.createTextNode(" "));
      heading.appendChild(button);
      heading.after(panel);
      part.style.display = "none";
    });
  } // end foldReadParts

  /* start: reads the tips, then marks the words and folds the Read parts. */
  async function start() {
    try {
      const answer = await fetch("/help/tips.json");
      if (answer.ok) state.tips = await answer.json();
    } catch (err) {
      console.warn("Help popups: tips.json not read:", err);
    }
    foldReadParts();
    markWords(document.body);
    document.addEventListener("click", (event) => {
      if (state.listOpen && !state.listOpen.panel.contains(event.target)) closeList();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { closeList(); hideTip(); }
    });
  } // end start

  start();
})();
