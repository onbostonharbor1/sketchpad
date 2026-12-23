/* homeTickList.js
   ============================================================
   Home Tab -- a list of items with checkboxes
   ============================================================
   Role:
     The one way Home shows a list to work through: Errors
     (homeErrors.js) and Checklist (homeChecklist.js) both use it.
     Each item has a checkbox. A ticked item leaves the list unless
     "Show all" is ticked, which shows the ticked ones too, greyed.
     "Purge ticked" removes ticked items for good (after asking).
     An optional "Add item" box adds a new, unticked item.

     This file only displays the list and calls back. Where the items
     live (the error logs, home/checklist.md) is the caller's business.

   Exports:
     renderTickList(container, spec)
       spec: {
         intro:     a sentence above the list
         items:     [{ text, done, heading }]   heading is optional: when
                    it changes from one shown item to the next, it is
                    shown in bold above the item. Items with no heading
                    (Errors) show none.
         showAll:   boolean
         onShowAll(showAll)       the Show all box changed
         onTick(item, done)       a checkbox changed
         onPurge()                Purge ticked was confirmed
         onAdd(text)              optional: adds the Add item box
         canUntick: boolean       may a ticked item be unticked (Show all)?
         marks:     boolean       show **bold** and *italic* in item text
                                  (To Do, 6 December; Errors leaves its
                                  messages exactly as written)
         details(item)   optional: null, or { key, entries } for an item that
                    has a longer explanation; entries are [{ id, title,
                    sections: [{ label, text }] }]. Such an item ends with a
                    ? that opens the explanation under the line (an accordion).
         openKeys:  array of the keys now open
         onOpenChange(key, open)  a ? was clicked
       }
   ============================================================ */


// **bold** or *italic* in a To Do line (withMarks below).
const MARKS = /\*\*([^*]+)\*\*|\*([^*\s](?:[^*]*[^*\s])?)\*/g;

/* withMarks: an item's text as pieces for the page, with **bold** and
   *italic* shown so (Barry, 6 December). Each piece is a text node or a
   <strong> / <em> element holding plain text, so nothing in a line is ever
   read as HTML. An italic's text must start and end with something other
   than a space, so "2 * 3 * 4" and a lone * are left as typed. */
function withMarks(text) {
  const pieces = [];
  let last = 0;
  for (const found of text.matchAll(MARKS)) {
    if (found.index > last) pieces.push(document.createTextNode(text.slice(last, found.index)));
    const bold = found[1] !== undefined;
    const mark = document.createElement(bold ? "strong" : "em");
    mark.textContent = bold ? found[1] : found[2];
    pieces.push(mark);
    last = found.index + found[0].length;
  }
  if (last < text.length) pieces.push(document.createTextNode(text.slice(last)));
  return pieces;
} // end withMarks


/* helpPanel: the longer explanation of one item, as a block under its line.
   Everything is plain text. */
function helpPanel(details) {
  const panel = document.createElement("div");
  panel.className = "tick-help-panel";
  panel.style.margin = "4px 0 8px 24px";
  panel.style.padding = "6px 10px";
  panel.style.borderLeft = "3px solid #999";
  for (const entry of details.entries) {
    const heading = document.createElement("div");
    heading.style.fontWeight = "bold";
    heading.textContent = entry.id + ". " + entry.title;
    panel.appendChild(heading);
    for (const section of entry.sections) {
      const paragraph = document.createElement("p");
      paragraph.style.margin = "2px 0";
      const label = document.createElement("strong");
      label.textContent = section.label + " ";
      paragraph.append(label, section.text);
      panel.appendChild(paragraph);
    }
  }
  return panel;
} // end helpPanel


/* addHelpMark: puts the ? at the end of an item's line. Clicking it adds or
   removes the explanation panel under the line, and tells the caller. */
function addHelpMark(li, label, details, spec) {
  const mark = document.createElement("button");
  mark.type = "button";
  mark.className = "tick-help";
  mark.textContent = "?";
  mark.title = "Show the longer steps";
  const isOpen = () => (spec.openKeys || []).includes(details.key);
  const show = (open) => {
    mark.setAttribute("aria-expanded", open ? "true" : "false");
    const existing = li.querySelector(".tick-help-panel");
    if (existing) existing.remove();
    if (open) li.appendChild(helpPanel(details));
  };
  mark.onclick = () => {
    const open = !isOpen();
    spec.onOpenChange(details.key, open);
    show(open);
  };
  label.classList.add("tick-help-label");      // shown inline (css/wrapper.css): as a block it is as wide as the line, and the ? falls below its text (item 49)
  label.after(" ", mark);
  show(isOpen());
} // end addHelpMark


/* renderTickList: fill container with the controls and the list. */
export function renderTickList(container, spec) {
  container.innerHTML = "";

  const intro = document.createElement("p");
  intro.textContent = spec.intro;
  container.appendChild(intro);

  // The row of controls: Show all, Purge ticked, and Add item when offered.
  const showLabel = document.createElement("label");
  const showBox = document.createElement("input");
  showBox.type = "checkbox";
  showBox.className = "tick-show-all";
  showBox.checked = !!spec.showAll;
  showBox.onchange = () => spec.onShowAll(showBox.checked);
  showLabel.append(showBox, " Show all (ticked too)");
  showLabel.style.marginRight = "12px";   // a gap before Purge ticked

  const purge = document.createElement("button");
  purge.type = "button";
  purge.className = "cmdButton tick-purge";
  purge.textContent = "Purge ticked";
  const ticked = spec.items.filter((i) => i.done).length;
  purge.disabled = ticked === 0;
  purge.title = "Delete the " + ticked + " ticked item(s)";
  purge.onclick = () => {
    if (window.confirm("Delete the " + ticked + " ticked item(s)?")) spec.onPurge();
  };
  container.append(showLabel, " ", purge);

  if (spec.onAdd) {
    const addBox = document.createElement("input");
    addBox.type = "text";
    addBox.className = "tick-add-text";
    addBox.size = 50;
    addBox.placeholder = "New item";
    addBox.style.marginTop = "10px";      // a gap below the Show all row
    const add = document.createElement("button");
    add.type = "button";
    add.className = "cmdButton tick-add";
    add.textContent = "Add item";
    const doAdd = () => { const t = addBox.value.trim(); if (t) spec.onAdd(t); };
    add.onclick = doAdd;
    addBox.onkeydown = (e) => { if (e.key === "Enter") doAdd(); };
    container.append(document.createElement("br"), addBox, " ", add);
  }

  // The list itself.
  const shown = spec.items.filter((i) => spec.showAll || !i.done);
  const ul = document.createElement("ul");
  ul.className = "tick-list";
  ul.style.listStyle = "none";
  ul.style.paddingLeft = "0";
  ul.style.marginTop = "12px";            // a gap below the controls
  let lastHeading = "";
  for (const item of shown) {
    // A heading above the first shown item of its section. A section whose
    // items are all ticked (and hidden) loses its heading too.
    if (item.heading && item.heading !== lastHeading) {
      const headingItem = document.createElement("li");
      headingItem.className = "tick-heading";
      headingItem.textContent = item.heading;
      headingItem.style.fontWeight = "bold";
      headingItem.style.marginTop = (ul.children.length ? "12px" : "0");
      headingItem.style.marginBottom = "4px";
      ul.appendChild(headingItem);
    }
    lastHeading = item.heading || "";

    const li = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !!item.done;
    box.disabled = item.done && !spec.canUntick;
    box.onchange = () => spec.onTick(item, box.checked);
    label.append(box, " ", ...(spec.marks ? withMarks(item.text) : [item.text]));
    if (item.done) label.style.color = "#888";
    li.appendChild(label);
    const details = spec.details ? spec.details(item) : null;
    if (details) addHelpMark(li, label, details, spec);
    ul.appendChild(li);
  }
  container.appendChild(ul);

  if (shown.length === 0) {
    const none = document.createElement("p");
    none.textContent = spec.items.length ? "Everything is ticked. Show all to see them." : "Nothing here.";
    container.appendChild(none);
  }
} // end renderTickList

// end homeTickList.js
