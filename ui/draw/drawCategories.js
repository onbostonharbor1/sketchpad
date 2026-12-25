/* drawCategories.js
   ============================================================
   Draw Tab -- Category View Rendering
   ============================================================
   Role:
     Owns the category view for the Draw tab -- reading from
     window.drawRegistry, grouping entries by category, and
     rendering the category frames into #text via categories.js.

     Each category item optionally shows a secondary-action
     button (the ">" chevron) when the registry ID has saved
     secondary objects on disk. That button opens the secondary
     objects offcanvas, handled by drawNav.js.

   Architectural rules:
     * Does NOT manage subtabs or tab switching. drawNav.js.
     * Does NOT build caption bars or commands panels. drawCommands.js.
     * Does NOT own TabSpec, init(), or restore(). draw.js.
     * Reads idsWithSecondaries via getter from drawTabState.js.
     * The secondaryAction callback delegates to showSecondaryOffcanvas()
       in drawNav.js via import -- keeping rendering logic clean.

   Exports:
     setDrawText()              -- TabSpec region builder entry point
     collectRegistryEntries()   -- reads window.drawRegistry into a flat list
     groupEntriesByCategory()   -- groups and sorts the flat list
     renderDrawCategories()     -- builds descriptor and calls renderCategories()
   ============================================================ */

import { renderCategories }      from "/ui/categories.js";
import { drawThumb } from "/ui/thumbnailSettings.js";
import { getIdsWithSecondaries } from "./drawTabState.js";
import { isExperiment } from "./drawNotes.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   setDrawText()
   ============================================================ */
/* setDrawText: shows the Draw categories in #text. */
export function setDrawText() {
  renderDrawCategories();
} // end setDrawText


/* ============================================================
   collectRegistryEntries()
   ============================================================ */
/* collectRegistryEntries: every registry object that is not a template or an artifact (Phase A1), as { key, name, category, entry }. */
export function collectRegistryEntries() {

  return Object.entries(window.drawRegistry || {}).filter(([, entry]) => !entry.template && !entry.artifact).map(([key, entry]) => ({
    key,
    name:     entry.name     || key,
    category: entry.category || "uncategorized",
    entry
  }));

} // end collectRegistryEntries


/* ============================================================
   groupEntriesByCategory(list)
   ============================================================ */
/* groupEntriesByCategory: the entries grouped by category, categories and entries in alphabetical order. */
export function groupEntriesByCategory(list = []) {

  const grouped = {};
  list.forEach((it) => {
    if (!grouped[it.category]) grouped[it.category] = [];
    grouped[it.category].push(it);
  });

  const sorted = {};
  Object.keys(grouped).sort().forEach((cat) => {
    sorted[cat] = grouped[cat].sort((a, b) => a.name.localeCompare(b.name));
  });

  return sorted;

} // end groupEntriesByCategory


/* ============================================================
   renderDrawCategories()
   ============================================================ */
/* renderDrawCategories: the Draw categories view: a frame per category with each object's picture or name. The
   Experiment subtab shows the objects marked experiment; Categories shows the rest (25 December). */
export function renderDrawCategories() {

  const idsWithSecondaries = getIdsWithSecondaries();

  const experiment = uiState.draw.activeSubtab === "tab-experiment";
  const listed     = collectRegistryEntries().filter((it) => isExperiment(it.key) === experiment);
  const grouped    = groupEntriesByCategory(listed);
  const descriptor = Object.entries(grouped).map(([cat, items]) => ({
    title: cat,
    items: items.map((it) => ({
      name:        it.name,
      hasSubitems: false,
      thumb:       drawThumb(it.key),
      badgeKey:    "draw:" + it.key,      // a badge while an open error names it (S6)

      onClick: () => {
        import("/ui/draw/drawNav.js").then((m) => {
          m.addDrawSubtab({ name: it.name, entry: it.entry });
        });
      },

      secondaryAction: idsWithSecondaries.has(it.key)
        ? () => {
            import("/ui/draw/drawNav.js").then((m) => {
              m.showSecondaryOffcanvas(it.key);
            });
          }
        : null
    }))
  }));

  renderCategories("text", descriptor, "draw");

} // end renderDrawCategories
