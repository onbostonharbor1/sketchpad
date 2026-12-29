/* ===========================================================
   commandMatch.js
   -----------------------------------------------------------
   The pure part of the command search (ui/commandSearch.js), apart so a Node test can run it:
     flattenMenuItems(items)        menu items to [{ label, path, onClick, disabled }]
     matchCommands(commands, text)  the commands whose words hold every typed word
   =========================================================== */


/* flattenMenuItems: menu items as a plain list of commands; a pull-off's label is carried as the path ("Insert Object"). */
export function flattenMenuItems(items, path = "") {
  const found = [];
  items.forEach((item) => {
    if (!item || typeof item.heading === "string") return;
    if (Array.isArray(item.submenu)) {
      found.push(...flattenMenuItems(item.submenu, path ? path + " > " + item.label : item.label));
      return;
    }
    found.push({ label: item.label, path, onClick: item.onClick, disabled: item.disabled === true });
  });
  return found;
} // end flattenMenuItems


/* matchCommands: the commands whose label and path hold every typed word (any case), enabled ones first. */
export function matchCommands(commands, text) {
  const words = text.toLowerCase().split(/\s+/).filter((w) => w !== "");
  const hits = commands.filter((c) => {
    const hay = (c.path + " " + c.label).toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  return hits.filter((c) => !c.disabled).concat(hits.filter((c) => c.disabled));
} // end matchCommands
