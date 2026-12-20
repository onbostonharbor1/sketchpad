/* galleryNav.js
   ============================================================
   Gallery Tab -- Subtab Construction and Category Views
   ============================================================
   Role:
     Owns everything related to building the Gallery subtab bar
     and rendering the three domain category views (Ideabook,
     Patterns, Scripts).

   Architectural rules:
     * Does NOT own the TabSpec, init(), restore(), or save().
       Those live in gallery.js.
     * Does NOT render result content (images or scripts).
       That lives in galleryResults.js.
     * Does NOT build caption bars or command offcanvas panels.
       Those live in galleryCommands.js.
     * Reads galleryCache via getters from galleryState.js.

   Exports:
     buildGallerySubtabs()
     ensureResultsSubtab(domain)
     activateGallerySubtab(id)
     showIdeabookCategories()
     showPatternsCategories()
     showScriptsCategories()
     clearGalleryCaption()
   ============================================================ */

import { renderCategories }        from "/ui/categories.js";
import { manifest }                from "/ui/manifest.js";
import { galleryThumb } from "/ui/thumbnailSettings.js";
import { clearDivs } from "/ui/uiUtilities.js";
import {
  setCurrentDomain,
  setCurrentCategory,
  setCurrentList,
  setCurrentIndex
}                                  from "./galleryState.js";
import { getGalleryCache }         from "/ui/gallery/gallery.js";
import {
  showGalleryResultsImages,
  showGalleryResultsScripts
}                                  from "./galleryResults.js";


/* ============================================================
   Constants
   ============================================================ */
const DOMAIN_IDEABOOK = "Ideabook";
const DOMAIN_PATTERNS = "Patterns";
const DOMAIN_SCRIPTS  = "Scripts";

const SUBTAB_IDEABOOK = "gallery-ideabook";
const SUBTAB_PATTERNS = "gallery-patterns";
const SUBTAB_SCRIPTS  = "gallery-scripts";
const SUBTAB_RESULTS  = "gallery-results";


/* ============================================================
   buildGallerySubtabs()
   ============================================================ */
/* buildGallerySubtabs: the Gallery subtab bar: Ideabook, Patterns, Scripts. */
export function buildGallerySubtabs() {

  const container = document.getElementById("subtabs");
  if (!container) throw new Error("buildGallerySubtabs: #subtabs not found");

  container.replaceChildren();

  const bar = document.createElement("ul");
  bar.className = "nav nav-tabs gallery-subtabs";
  container.appendChild(bar);

  bar.appendChild(buildSubtabButton(SUBTAB_IDEABOOK, "Ideabook", async () => {
    uiState.gallery.activeDomain = DOMAIN_IDEABOOK;
    uiState.gallery.activeSubtab = "ideabook";
    uiState.gallery.saved = { view: "categories", domain: DOMAIN_IDEABOOK, category: null, index: null };
    await showIdeabookCategories();
    activateGallerySubtab(SUBTAB_IDEABOOK);
    clearGalleryCaption();
  }));

  bar.appendChild(buildSubtabButton(SUBTAB_PATTERNS, "Patterns", async () => {
    uiState.gallery.activeDomain = DOMAIN_PATTERNS;
    uiState.gallery.activeSubtab = "patterns";
    uiState.gallery.saved = { view: "categories", domain: DOMAIN_PATTERNS, category: null, index: null };
    await showPatternsCategories();
    activateGallerySubtab(SUBTAB_PATTERNS);
    clearGalleryCaption();
  }));

  bar.appendChild(buildSubtabButton(SUBTAB_SCRIPTS, "Scripts", async () => {
    uiState.gallery.activeDomain = DOMAIN_SCRIPTS;
    uiState.gallery.activeSubtab = "scripts";
    uiState.gallery.saved = { view: "categories", domain: DOMAIN_SCRIPTS, category: null, index: null };
    await showScriptsCategories();
    activateGallerySubtab(SUBTAB_SCRIPTS);
    clearGalleryCaption();
  }));

} // end buildGallerySubtabs


/* ============================================================
   buildSubtabButton(tabId, label, onClick)
   ============================================================ */
/* buildSubtabButton: one subtab button. */
function buildSubtabButton(tabId, label, onClick) {

  const li  = document.createElement("li");
  li.className = "nav-item";

  const btn = document.createElement("button");
  btn.className     = "nav-link";
  btn.dataset.tabId = tabId;
  btn.textContent   = label;

  btn.addEventListener("click", () => { onClick(); });

  li.appendChild(btn);
  return li;

} // end buildSubtabButton


/* ============================================================
   ensureResultsSubtab(domain)
   ============================================================ */
/* ensureResultsSubtab: adds the Results subtab (the item being viewed) if it is not there. */
export function ensureResultsSubtab(domain) {

  const container = document.getElementById("subtabs");
  if (!container) throw new Error("ensureResultsSubtab: #subtabs not found");

  const bar = container.querySelector("ul.gallery-subtabs");
  if (!bar) throw new Error("ensureResultsSubtab: .gallery-subtabs not found");

  const label    = (domain === DOMAIN_SCRIPTS) ? "Drawings" : "Images";
  const existing = bar.querySelector(`[data-tab-id="${SUBTAB_RESULTS}"]`);

  if (existing) {
    existing.textContent = label;
    return;
  }

  const li  = document.createElement("li");
  li.className = "nav-item";

  const btn = document.createElement("button");
  btn.className     = "nav-link";
  btn.dataset.tabId = SUBTAB_RESULTS;
  btn.textContent   = label;

  btn.addEventListener("click", async () => {
    const saved = uiState.gallery.saved;
    activateGallerySubtab(SUBTAB_RESULTS);
    uiState.gallery.activeSubtab = "results";

    const idx = (typeof saved.index === "number") ? saved.index : 0;
    if (saved.domain === DOMAIN_SCRIPTS) {
      await showGalleryResultsScripts(saved.category, idx);
    } else {
      await showGalleryResultsImages(saved.domain, saved.category, idx);
    }
  });

  li.appendChild(btn);
  bar.appendChild(li);

} // end ensureResultsSubtab


/* ============================================================
   activateGallerySubtab(subtabId)
   ============================================================ */
/* activateGallerySubtab: marks one Gallery subtab as active. */
export function activateGallerySubtab(subtabId) {

  const buttons = document.querySelectorAll(".gallery-subtabs .nav-link");
  buttons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tabId === subtabId);
  });

} // end activateGallerySubtab


/* ============================================================
   clearGalleryCaption()
   ============================================================ */
/* clearGalleryCaption: empties the caption bar. */
export function clearGalleryCaption() {
  const captionDiv = document.getElementById("caption");
  if (captionDiv) captionDiv.innerHTML = "";
} // end clearGalleryCaption


/* ============================================================
   showIdeabookCategories()
   ============================================================ */
/* showIdeabookCategories: the Ideabook view: a frame per category of pictures. */
export async function showIdeabookCategories() {

  clearDivs();

  // Read the folders again, so a file added or deleted outside Sketchpad
  // shows without reloading the page.
  await manifest.reread("gallery/" + DOMAIN_IDEABOOK);
  const cache = getGalleryCache();
  if (!cache) throw new Error("showIdeabookCategories: gallery cache not loaded");

  const domainMap = cache.Ideabook;
  const frames = Object.keys(domainMap).map((cat) => {
    const list = domainMap[cat];
    return {
      title: cat,
      items: list.map((entry, idx) => ({
        name:        entry.title || entry.filename || entry.path || "(untitled)",
        hasSubitems: false,
        thumb:       galleryThumb(DOMAIN_IDEABOOK, cat, entry.filename),
        onClick: async () => {
          ensureResultsSubtab(DOMAIN_IDEABOOK);
          activateGallerySubtab(SUBTAB_RESULTS);
          uiState.gallery.activeSubtab = "results";
          await showGalleryResultsImages(DOMAIN_IDEABOOK, cat, idx);
        }
      }))
    };
  });

  renderCategories("text", frames);

} // end showIdeabookCategories


/* ============================================================
   showPatternsCategories()
   ============================================================ */
/* showPatternsCategories: the gallery Patterns view: a frame per category of pictures. */
export async function showPatternsCategories() {

  clearDivs();

  // Read the folders again, so a file added or deleted outside Sketchpad
  // shows without reloading the page.
  await manifest.reread("gallery/" + DOMAIN_PATTERNS);
  const cache = getGalleryCache();
  if (!cache) throw new Error("showPatternsCategories: gallery cache not loaded");

  const domainMap = cache.Patterns;
  const frames = Object.keys(domainMap).map((cat) => {
    const list = domainMap[cat];
    return {
      title: cat,
      items: list.map((entry, idx) => ({
        name:        entry.title || entry.filename || entry.path || "(untitled)",
        hasSubitems: false,
        thumb:       galleryThumb(DOMAIN_PATTERNS, cat, entry.filename),
        onClick: async () => {
          ensureResultsSubtab(DOMAIN_PATTERNS);
          activateGallerySubtab(SUBTAB_RESULTS);
          uiState.gallery.activeSubtab = "results";
          await showGalleryResultsImages(DOMAIN_PATTERNS, cat, idx);
        }
      }))
    };
  });

  renderCategories("text", frames);

} // end showPatternsCategories


/* ============================================================
   showScriptsCategories()
   ============================================================ */
/* showScriptsCategories: the gallery Scripts view: a frame per category of scripts. */
export async function showScriptsCategories() {

  clearDivs();

  // Read the folders again, so a file added or deleted outside Sketchpad
  // shows without reloading the page.
  await manifest.reread("gallery/" + DOMAIN_SCRIPTS);
  const cache = getGalleryCache();
  if (!cache) throw new Error("showScriptsCategories: gallery cache not loaded");

  const domainMap = cache.Scripts;
  const frames = Object.keys(domainMap).map((cat) => {
    const list = domainMap[cat];
    return {
      title:     cat,
      sortItems: false,
      items: list.map((entry, idx) => ({
        name:        entry.title || entry.filename || "(untitled)",
        hasSubitems: false,
        thumb:       galleryThumb(DOMAIN_SCRIPTS, cat, entry.filename),
        badgeKey:    "file:/gallery/Scripts/" + cat + "/" + (entry.path || entry.filename + ".js"),   // its badge (S6)
        onClick: async () => {
          ensureResultsSubtab(DOMAIN_SCRIPTS);
          activateGallerySubtab(SUBTAB_RESULTS);
          uiState.gallery.activeSubtab = "results";
          await showGalleryResultsScripts(cat, idx);
        }
      }))
    };
  });

  renderCategories("text", frames, "galleryScripts");

} // end showScriptsCategories
