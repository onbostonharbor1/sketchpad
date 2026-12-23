/* homeNav.js
   ============================================================
   Home Tab -- Subtabs, Category View, and Tab Launch
   ============================================================
   Role:
     Owns the subtab bar, the category view rendering, and the
     helpers that launch other tabs from within Home.

   Architectural rules:
     * Does NOT own the TabSpec, init(), or restore(). home.js.
     * Does NOT load or parse the manifest. homeManifest.js.
     * Does NOT render results. homeResults.js.
     * Does NOT build caption bars or commands panels. homeCommands.js.
     * Reads homeManifestGrouped from homeState.js via getter.

   Exports:
     setHomeSubtabs()
     activateHomeSubtabButton(viewKey)
     switchHomeView(viewKey)
     renderHomeCategories(grouped)
     renderHomeCategoriesIfReady()

   Subtabs: Categories, Results (when an item is open), Errors
   (homeErrors.js), To Do (homeChecklist.js), Help (homeHelp.js) and Notes (homeNotes.js).
   ============================================================ */

import { openErrorItems } from "/ui/openErrors.js";
import { renderCategories }              from "/ui/categories.js";
import { drawThumb, thumbFromEntryPath } from "/ui/thumbnailSettings.js";
import { buildSubtabBar, activateSubtab } from "/ui/resultsViewController.js";
import { getHomeManifestGrouped }        from "./homeState.js";
import { uiState } from "/ui/uiState.js";


/* ============================================================
   Constants
   ============================================================ */
const HOME_VIEW_CATEGORIES = "categories";
const HOME_VIEW_RESULTS    = "results";
const HOME_VIEW_ERRORS     = "errors";      // Tier A step 3: homeErrors.js
const HOME_VIEW_NOTES      = "notes";       // Tier A step 3: homeNotes.js
const HOME_VIEW_CHECKLIST  = "checklist";   // homeChecklist.js: things Barry is to check
const HOME_VIEW_HELP       = "help";        // homeHelp.js: Design, Reflections, Build Documents

const VIEW_IDS = {
  categories: "home-categories",
  results:    "home-results",
  errors:     "home-errors",
  checklist:  "home-checklist",
  help:       "home-help",
  notes:      "home-notes"
};

const CATEGORIES_ID = "home-categories";
const RESULTS_ID    = "home-results";
const CSS_CLASS     = "home-subtabs";


/* ============================================================
   buildHomeAdapter()
   ============================================================ */
/* buildHomeAdapter: the description of Home's subtabs (id, label, what a click does) for the shared subtab
   builder. */
function buildHomeAdapter() {
  return {
    cssClass: CSS_CLASS,

    getActiveId() {
      const view = uiState.home?.saved?.view;
      return VIEW_IDS[view] || CATEGORIES_ID;
    },

    tabs: [
      {
        id:    CATEGORIES_ID,
        label: "Categories",
        async onClick() {
          await switchHomeView(HOME_VIEW_CATEGORIES);
        }
      },
      {
        id:        RESULTS_ID,
        label:     "Results",
        condition: () => !!uiState.home?.saved?.activeEntry,
        async onClick() {
          await switchHomeView(HOME_VIEW_RESULTS);
        }
      },
      {
        id:    VIEW_IDS.errors,
        label: "Errors",
        async onClick() {
          await switchHomeView(HOME_VIEW_ERRORS);
        }
      },
      {
        id:    VIEW_IDS.checklist,
        label: "To Do",
        async onClick() {
          await switchHomeView(HOME_VIEW_CHECKLIST);
        }
      },
      {
        id:    VIEW_IDS.help,
        label: "Help",
        async onClick() {
          await switchHomeView(HOME_VIEW_HELP);
        }
      },
      {
        id:    VIEW_IDS.notes,
        label: "Notes",
        async onClick() {
          await switchHomeView(HOME_VIEW_NOTES);
        }
      }
    ]
  };
} // end buildHomeAdapter


/* ============================================================
   setHomeSubtabs()
   ============================================================ */
/* setHomeSubtabs: builds Home's subtab bar. */
export function setHomeSubtabs() {
  const saved = uiState.home?.saved;
  if (!saved) throw new Error("setHomeSubtabs: uiState.home.saved missing");
  buildSubtabBar(buildHomeAdapter());
} // end setHomeSubtabs


/* ============================================================
   activateHomeSubtabButton(viewKey)
   ============================================================ */
/* activateHomeSubtabButton: marks the subtab for a view as active. */
export function activateHomeSubtabButton(viewKey) {
  const activeId = VIEW_IDS[viewKey] || CATEGORIES_ID;
  activateSubtab(CSS_CLASS, activeId);
} // end activateHomeSubtabButton


/* ============================================================
   switchHomeView(viewKey)
   ============================================================ */
/* switchHomeView: shows one of Home's views (Categories, Results, Errors, Checklist, Help, Notes) and
   remembers it. */
export async function switchHomeView(viewKey) {

  const saved = uiState.home?.saved;
  if (!saved) throw new Error("switchHomeView: uiState.home.saved missing");

  saved.view = viewKey;

  setHomeSubtabs();
  activateHomeSubtabButton(viewKey);

  if (viewKey === HOME_VIEW_CATEGORIES) {
    const captionDiv = document.getElementById("caption");
    if (!captionDiv) throw new Error("switchHomeView: #caption not found");
    captionDiv.innerHTML = "";

    const padDiv = document.getElementById("sketchpad");
    if (!padDiv) throw new Error("switchHomeView: #sketchpad not found");
    padDiv.innerHTML = "";

    const actionDiv = document.getElementById("action");
    if (!actionDiv) throw new Error("switchHomeView: #action not found");
    actionDiv.innerHTML = "";

    // Read the Home list again (from the folders), so a status set or a
    // file added outside this tab shows without reloading the page.
    renderHomeCategoriesIfReady();
    const { rereadHomeList } = await import("/ui/home/homeManifest.js");
    await rereadHomeList();
    return;
  }

  if (viewKey === HOME_VIEW_ERRORS || viewKey === HOME_VIEW_NOTES || viewKey === HOME_VIEW_CHECKLIST || viewKey === HOME_VIEW_HELP) {
    for (const id of ["caption", "sketchpad", "action"]) {
      const div = document.getElementById(id);
      if (!div) throw new Error("switchHomeView: #" + id + " not found");
      div.innerHTML = "";
    }
    if (viewKey === HOME_VIEW_ERRORS) {
      const { renderHomeErrors } = await import("/ui/home/homeErrors.js");
      await renderHomeErrors();
    } else if (viewKey === HOME_VIEW_HELP) {
      const { renderHomeHelp } = await import("/ui/home/homeHelp.js");
      await renderHomeHelp();
    } else if (viewKey === HOME_VIEW_CHECKLIST) {
      const { renderHomeChecklist } = await import("/ui/home/homeChecklist.js");
      await renderHomeChecklist();
    } else {
      const { renderHomeNotes } = await import("/ui/home/homeNotes.js");
      await renderHomeNotes();
    }
    return;
  }

  if (viewKey === HOME_VIEW_RESULTS) {
    const { renderHomeResults } = await import("/ui/home/homeResults.js");
    await renderHomeResults();
    return;
  }

  throw new Error("switchHomeView: unknown viewKey: " + viewKey);

} // end switchHomeView


/* ============================================================
   renderHomeCategoriesIfReady()
   ============================================================ */
/* renderHomeCategoriesIfReady: shows the Home categories if the list has been read, otherwise says it is loading. */
export function renderHomeCategoriesIfReady() {

  const grouped = getHomeManifestGrouped();

  if (!grouped) {
    const el = document.getElementById("text");
    if (!el) throw new Error("renderHomeCategoriesIfReady: #text not found");
    el.innerHTML = "Home: loading...";
    return;
  }

  renderHomeCategories(grouped);

} // end renderHomeCategoriesIfReady


/* ============================================================
   renderHomeCategories(grouped)
   ============================================================ */
/* renderHomeCategories: the Home categories view: a frame per status. */
export function renderHomeCategories(grouped) {
  const frames = buildHomeCategoryDescriptor(withErrorsFrame(grouped));
  renderCategories("text", frames);
} // end renderHomeCategories


/* withErrorsFrame: the status groups plus, while any item has an open error,
   a group "Errors" listing those items (S6, 8 December). It is made here each
   time Home is drawn, like the status frames, from the open errors the page
   keeps (ui/openErrors.js), and is gone when the last one is ticked. */
function withErrorsFrame(grouped) {
  const entries = openErrorItems().map((item) => {
    if (item.startsWith("draw:")) {
      const key = item.slice(5);
      return { title: window.drawRegistry?.[key]?.name || key, file: key, sourceType: "drawRegistry", registryKey: key, status: "Errors" };
    }
    const path = item.replace(/^file:/, "");
    const file = path.split("/").pop() || path;
    return { title: file.replace(/\.[^.]+$/, ""), file, path, status: "Errors" };
  });
  return entries.length ? { ...grouped, Errors: entries } : grouped;
} // end withErrorsFrame


/* ============================================================
   buildHomeCategoryDescriptor(grouped)
   ============================================================ */
/* buildHomeCategoryDescriptor: the frames for the categories view: one per status, A to Z, each item with its
   picture or name and what a click opens. */
function buildHomeCategoryDescriptor(grouped) {

  const statuses = Object.keys(grouped).sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase())
  );

  return statuses.map((status) => {
    const items = grouped[status] || [];

    return {
      title: status,
      items: items.map((entry) => {
        const name = entry.title || entry.file;

        return {
          name,
          hasSubitems: false,
          thumb: entry.sourceType === "drawRegistry" ? drawThumb(entry.registryKey) : thumbFromEntryPath(entry.path),
          badgeKey: entry.sourceType === "drawRegistry" ? "draw:" + entry.registryKey : (entry.path ? "file:" + entry.path : ""),
          onClick: () => {
            const saved = uiState.home?.saved;
            if (!saved) throw new Error("buildHomeCategoryDescriptor onClick: uiState.home.saved missing");

            /* drawRegistry launch path */
            if (entry.sourceType === "drawRegistry") {
              if (!entry.registryKey)
                throw new Error("Home launcher: drawRegistry entry missing registryKey");

              saved.view         = HOME_VIEW_CATEGORIES;
              saved.activeStatus = null;
              saved.activeEntry  = null;
              saved.activeIndex  = null;

              uiState.launch.pending     = true;
              uiState.launch.sourceTab   = "home";
              uiState.launch.targetTab   = "draw";
              uiState.launch.sourceType  = "drawRegistry";
              uiState.launch.registryKey = entry.registryKey;

              launchTabViaSetUI("draw").catch((err) => { throw err; });
              return;
            }

            /* saved figure: open it in the Figures tab */
            if (entry.path && entry.path.startsWith("/figures/") && entry.path.endsWith(".json")) {
              saved.view         = HOME_VIEW_CATEGORIES;
              saved.activeStatus = null;
              saved.activeEntry  = null;
              saved.activeIndex  = null;

              uiState.launch.pending     = true;
              uiState.launch.sourceTab   = "home";
              uiState.launch.targetTab   = "figures";
              uiState.launch.sourceType  = "figure";
              uiState.launch.figurePath  = entry.path;

              launchTabViaSetUI("figures").catch((err) => { throw err; });
              return;
            }

            /* Normal Home Results path */
            saved.view         = HOME_VIEW_RESULTS;
            saved.activeStatus = status;
            saved.activeEntry  = entry;
            saved.activeIndex  = null;

            switchHomeView(HOME_VIEW_RESULTS);

            import("/ui/home/homeCommands.js").then((m) => {
              m.setHomeCaptionForResult(entry);
            });
          }
        };
      })
    };
  });

} // end buildHomeCategoryDescriptor


/* ============================================================
   launchTabViaSetUI(tabKey)
   ============================================================ */
/* launchTabViaSetUI: switches to another main tab (used to open an item there). */
function launchTabViaSetUI(tabKey) {
  if (!tabKey) throw new Error("launchTabViaSetUI: tabKey missing");

  return import("/ui/setUI.js").then((mod) => {
    if (typeof mod.setUI !== "function")
      throw new Error("launchTabViaSetUI: setUI export missing");
    mod.setUI(tabKey);
  });
} // end launchTabViaSetUI
