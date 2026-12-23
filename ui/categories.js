/* categories.js
   ------------------------------------------------------------
   Category Rendering System (Final Architecture)
   ------------------------------------------------------------
   Responsibilities:
     - Render category frames using a single universal descriptor
       format supplied by tabs.
     - ZERO knowledge of manifests, tabs, patterns, gallery, etc.
     - Fail-fast on invalid descriptor structure.
     - Purely a DOM builder.

   Descriptor Format (required):
     [
       {
         title: "Category Name",
         items: [
           {
             name: "Item Name",
             onClick: function,     // required
             hasSubitems: boolean,  // optional
             thumb: "/path.png",    // optional: a picture shown instead of the name
             badgeKey: "draw:rose"  // optional: the item, for its badge (S6, ui/openErrors.js)
           },
           ...
         ]
       },
       ...
     ]

   All logic determining titles, items, handlers, or category
   grouping is performed by the calling tab.  This module only
   renders the provided structure.

   Pictures: when an item has a thumb path and uiState.thumbnails.on is
   true, the picture is shown in place of the name, at
   uiState.thumbnails.size pixels (the Thumbnails utilities set both).
   The name is still the item's key and its hover text, and it is shown
   instead if the picture file is missing, and ui/thumbnailAuto.js is
   asked to make it (Gallery pictures only; it then replaces the name). Utilities lists give no thumb,
   so they always show names.
------------------------------------------------------------ */

import { previewThumbnail } from "/ui/thumbnailPreview.js";
import { uiState } from "/ui/uiState.js";
import { keepScroll } from "/ui/uiUtilities.js";
import { refreshBadges } from "/ui/openErrors.js";

import { showElement } from "/ui/visibility.js";
import { declaredElement } from "/ui/uiUtilities.js";
import { setting } from "/ui/settings.js";
// About this many rows of pictures show in a card; more and it scrolls (2026-12-04).
const CARD_ROWS = () => setting("cardRows");  // Utilities > Settings (S11); default 6


/* ============================================================
   renderCategories(targetId, descriptor, recentList)
   ------------------------------------------------------------
   Render an array of category frames into the specified target
   container.

   targetId   - DOM id of the container (e.g., "text")
   descriptor - array of category frames, each containing:
                  title: string
                  items: [ { name, onClick, hasSubitems?, mark? }, ... ]
                  (mark: a few words; the card gets a small sign, and
                  the words in its hover text)
   recentList - the list's name when it keeps a Recent list in the left column
                ("figures", "draw", "galleryScripts"), else null
============================================================ */
export function renderCategories(targetId, descriptor, recentList = null) {

  const showPictures = !!uiState.thumbnails.on;

  // Fail-fast container check
  const container = document.getElementById(targetId);
  if (!container) {
    throw new Error(
      "renderCategories: targetId '" + targetId + "' not found"
    );
  }

  // Fail-fast descriptor validation
  if (!Array.isArray(descriptor)) {
    throw new Error(
      "renderCategories: descriptor must be an array"
    );
  }

  // Clear region
  container.innerHTML = "";

  // Which list this is, for keeping scroll places: the tab and its subtab.
  const where = targetId + ":" + (uiState.activeTab || "") + ":" + (uiState[uiState.activeTab]?.activeSubtab || "");

  // Create outer wrapper
  const outer = declaredElement("categories", container);   // declared in index.html (S14)

  // ------------------------------------------------------------
  // Filter box (Build 503): typing hides the items, and then the
  // frames, whose category and name do not hold the typed words. The
  // items and their words are noted here as the cards are built
  // (filterEntries), so the filter never reads the page back.
  // ------------------------------------------------------------
  const filterEntries = [];        // one per frame: { frame, items: [{ element, words }] }
  const filterBox = document.createElement("input");
  filterBox.type = "search";
  filterBox.className = "category-filter";
  filterBox.placeholder = "Filter categories and items";
  filterBox.setAttribute("aria-label", filterBox.placeholder);
  // The list is known by its target and its category titles: the tab is not yet the active one while its
  // list is built (setUI.js sets activeTab afterwards), so `where` would give a new list its predecessor's text.
  const filterKey = targetId + ":" + descriptor.map(frameDesc => frameDesc?.title).sort().join("|");
  filterBox.addEventListener("input", () => {
    uiState.categoryFilters[filterKey] = filterBox.value;      // kept for the session: the list opens filtered again
    applyFilter(filterEntries, filterBox.value);
  });
  outer.append(filterBox);


  // Sort categories by title (case-insensitive)
  // ------------------------------------------------------------
  const frames = descriptor.slice();
  frames.sort((a, b) => {
    if (!a || typeof a !== "object") {
      throw new Error("renderCategories: invalid frame descriptor");
    }
    if (!b || typeof b !== "object") {
      throw new Error("renderCategories: invalid frame descriptor");
    }

    const at = (a.title || "").toString().toLowerCase();
    const bt = (b.title || "").toString().toLowerCase();

    if (at < bt) return -1;
    if (at > bt) return 1;
    return 0;
  });

  // ------------------------------------------------------------
  // Recent (Barry's BR1; moved to the left column 21 December): the items
  // opened last from this list, newest first, RECENT_COUNT at most, under
  // the heading "Recent" in #action below Commands, not in a frame of the
  // list. Only for the lists that ask for it (recentList names the list:
  // "figures", "draw", "galleryScripts"). Kept in the browser's storage,
  // so they last from one session to the next; an item no longer in the
  // list is left out, so a removed or archived item cannot be opened from
  // here. The filter box does not touch them.
  // ------------------------------------------------------------
  const recentKey  = "sketchpad.recent." + recentList;
  const keepRecent = targetId === "text" && !!recentList;
  const itemById   = new Map();      // every item of the list, by its lasting id
  const idByItem   = new Map();      // and the other way round
  for (const frameDesc of frames) {
    for (const item of frameDesc.items) {
      const id = itemId(frameDesc.title, item);
      itemById.set(id, item);
      idByItem.set(item, id);
    }
  }
  // openItem: what a click on a card does, whichever place the card is in.
  const openItem = (itemDesc) => {
    setActiveItem(targetId, itemDesc.name);
    if (keepRecent) noteRecent(recentKey, idByItem.get(itemDesc), itemById);
    itemDesc.onClick();
  };
  if (targetId === "text") declaredElement("recent", document.getElementById("action"));   // declared in index.html; emptied now
  if (keepRecent) {
    const recentItems = readRecent(recentKey)
      .filter(id => itemById.has(id))
      .slice(0, RECENT_COUNT)
      .map(id => itemById.get(id));
    if (recentItems.length) renderRecent(document.getElementById("recent"), recentItems, showPictures, openItem);
  }

  // Render each category frame
  frames.forEach((frameDesc) => {

    const items = frameDesc.items || [];
    if (!Array.isArray(items)) {
      throw new Error(
        "renderCategories: frame.items must be an array"
      );
    }

    /* Skip empty frames — no items means nothing to show. */
    if (items.length === 0) return;

    const { frame, content } =
      buildCategoryFrameElement(frameDesc.title, items.length);
    const filterItems = [];          // this frame's items, for the filter box
    filterEntries.push({ frame, items: filterItems });

    // ----------------------------------------------------------
    // Sort items by name (case-insensitive)
    // ----------------------------------------------------------
    let sortedItems = items.slice();

    const shouldSortItems =
      frameDesc.sortItems === undefined ? true : !!frameDesc.sortItems;

    if (shouldSortItems) {
      sortedItems.sort((a, b) => {
        if (!a || typeof a !== "object") {
          throw new Error("renderCategories: invalid item descriptor");
        }
        if (!b || typeof b !== "object") {
          throw new Error("renderCategories: invalid item descriptor");
        }
        if (typeof a.name !== "string") {
          throw new Error("renderCategories: item.name must be a string");
        }
        if (typeof b.name !== "string") {
          throw new Error("renderCategories: item.name must be a string");
        }

        const an = a.name.toLowerCase();
        const bn = b.name.toLowerCase();

        if (an < bn) return -1;
        if (an > bn) return 1;
        return 0;
      });
    }

    sortedItems.forEach((itemDesc) => {
      if (
        !itemDesc ||
        typeof itemDesc !== "object" ||
        typeof itemDesc.name !== "string" ||
        typeof itemDesc.onClick !== "function"
      ) {
        throw new Error(
          "renderCategories: item must have name:string and onClick:function"
        );
      }

      const thumbSrc = (showPictures && typeof itemDesc.thumb === "string") ? itemDesc.thumb : null;
      const itemEl   = buildCard(itemDesc, showPictures, openItem);
      if (thumbSrc && !content.classList.contains("thumb-grid")) {
        content.classList.add("thumb-grid");     // pictures wrap across the frame
        // About CARD_ROWS rows of pictures show; more and the card scrolls
        // on its own (2026-12-04). A picture's cell is its size plus 2 px
        // padding and a 1 px border each side; 6 px between rows; 6 px
        // padding top and bottom.
        const cell = uiState.thumbnails.size + 6;
        content.style.maxHeight = (CARD_ROWS() * cell + (CARD_ROWS() - 1) * 6 + 12) + "px";
      }
      filterItems.push({ element: itemEl, words: ((frameDesc.title || "") + " " + itemDesc.name).toLowerCase() });

      content.appendChild(itemEl);
    });

    outer.appendChild(frame);
    // Each card keeps its own scroll place for the session (keepScroll).
    keepScroll(content, "cards:" + where + ":" + (frameDesc.title || ""));
  });
  refreshBadges();
  // The filter text left in this list's box comes back, and the frames are filtered by it.
  filterBox.value = uiState.categoryFilters[filterKey] || "";
  if (filterBox.value) applyFilter(filterEntries, filterBox.value);
  // The page of cards keeps its place too.
  keepScroll(document.scrollingElement, "cardsPage:" + where);
} // end renderCategories


const RECENT_COUNT = 6;        // how many items Recent keeps (Barry's BR1)


/* buildCard: one item's card, as a frame of a category list and the Recent column both show it: the card
   itself, its key and hover text, a mark (Figures: a figure that is also in the Catalog, 20 December), the
   item for its badge (S6; ui/openErrors.js refreshBadges), and a click that calls openItem(itemDesc). */
function buildCard(itemDesc, showPictures, openItem) {
  if (
    !itemDesc ||
    typeof itemDesc !== "object" ||
    typeof itemDesc.name !== "string" ||
    typeof itemDesc.onClick !== "function"
  ) {
    throw new Error(
      "renderCategories: item must have name:string and onClick:function"
    );
  }
  const thumbSrc = (showPictures && typeof itemDesc.thumb === "string") ? itemDesc.thumb : null;
  const itemEl = buildCategoryItemElement(
    itemDesc.name,
    itemDesc.hasSubitems,
    itemDesc.secondaryAction,
    thumbSrc
  );
  itemEl.setAttribute("data-key", itemDesc.name);
  if (itemDesc.mark) {
    itemEl.classList.add("category-item-marked");
    itemEl.title = itemDesc.name + " (" + itemDesc.mark + ")";
  }
  if (typeof itemDesc.badgeKey === "string" && itemDesc.badgeKey) itemEl.dataset.badgeKey = itemDesc.badgeKey;
  itemEl.addEventListener("click", () => openItem(itemDesc));
  return itemEl;
} // end buildCard


/* renderRecent: the Recent heading and the cards of the items, in the left column (area is #recent).
   No frame and no count: a plain heading, then the pictures (or the names). */
function renderRecent(area, recentItems, showPictures, openItem) {
  const heading = document.createElement("div");
  heading.className = "recent-heading";
  heading.textContent = "Recent";
  const cards = document.createElement("div");
  cards.className = "recent-cards";
  for (const itemDesc of recentItems) cards.appendChild(buildCard(itemDesc, showPictures, openItem));
  area.append(heading, cards);
  showElement(document.getElementById("action"), true, "flex");   // Figures hides the column on its Categories subtab
} // end renderRecent


/* applyFilter: shows the items whose category and name hold the typed words, and the frames that keep any. */
function applyFilter(filterEntries, typed) {
  const wanted = typed.trim().toLowerCase();
  for (const entry of filterEntries) {
    let shownItems = 0;
    for (const item of entry.items) {
      const match = item.words.includes(wanted);
      showElement(item.element, match, "flex");
      if (match) shownItems++;
    }
    showElement(entry.frame, shownItems > 0, "flex");
  }
} // end applyFilter


/* itemId: an item's lasting id, for Recent: its badge key (its file), else its category and name. */
function itemId(categoryTitle, item) {
  return item.badgeKey || JSON.stringify([categoryTitle, item.name]);
} // end itemId


/* readRecent: the ids kept for a list, newest first; none when nothing is kept or storage is off. */
function readRecent(recentKey) {
  try {
    const ids = JSON.parse(localStorage.getItem(recentKey));
    return Array.isArray(ids) ? [...new Set(ids)] : [];
  } catch {
    return [];
  }
} // end readRecent


/* noteRecent: puts an opened item first in its list's Recent ids, keeping RECENT_COUNT. */
function noteRecent(recentKey, id, itemById) {
  if (!id) return;
  const others = readRecent(recentKey).filter(other => other !== id && itemById.has(other));
  try {
    localStorage.setItem(recentKey, JSON.stringify([id, ...others].slice(0, RECENT_COUNT)));
  } catch {
    // Storage switched off: browsing still works, without Recent.
  }
} // end noteRecent


/* ============================================================
   buildCategoryDescriptor(groups, itemLabelFn, onClickFn, thumbFn)
   ------------------------------------------------------------
   Helper function to build a category descriptor array from a
   grouped data structure.

   This is a convenience function for the common pattern where
   you have data organized as { categoryName: [entries] } and
   need to convert it to the descriptor format that
   renderCategories() expects.

   Arguments:
     groups      - Object with category names as keys, arrays as values
                   e.g. { "Curves": [...], "Polygons": [...] }

     itemLabelFn - Function that extracts the display name from an entry
                   e.g. (entry) => entry.title || entry.filename

     onClickFn   - Function called when an item is clicked
                   Receives: (categoryName, sortedList, entry, index)
                   This signature allows access to both the category
                   context and the entry's position in the sorted list

     thumbFn     - Optional. (categoryName, entry) => picture path, or null.

   Returns:
     Array in descriptor format ready for renderCategories()

   Example:
     const descriptor = buildCategoryDescriptor(
       manifest.cache.patterns,
       (entry) => entry.title || entry.filename,
       (category, list, entry, idx) => {
         showPattern(category, idx);
       }
     );
     renderCategories("text", descriptor);
============================================================ */
export function buildCategoryDescriptor(groups, itemLabelFn, onClickFn, thumbFn) {
  return Object.keys(groups).sort().map(category => {
    const list = groups[category] || [];
    // A copy in manifest order. (This used to call sort(itemLabelFn), which passes a
    // label function where sort() wants a comparison; it left the order unchanged.
    // Patterns relies on the click index matching manifest order.)
    const sorted = [...list];

    return {
      title: category,
      items: sorted.map((entry, idx) => ({
        name: itemLabelFn(entry),
        hasSubitems: false,
        thumb: thumbFn ? thumbFn(category, entry) : undefined,
        onClick: () => onClickFn(category, sorted, entry, idx)
      }))
    };
  });
} // end buildCategoryDescriptor


/* ============================================================
   setActiveItem(targetId, itemKey)
   ------------------------------------------------------------
   Marks the clicked item as active within the rendered frame.
============================================================ */
export function setActiveItem(targetId, itemKey) {
  const container = document.getElementById(targetId);
  if (!container) {
    throw new Error(
      "setActiveItem: targetId '" + targetId + "' not found"
    );
  }

  const items = container.querySelectorAll(".item");
  items.forEach((el) => {
    const key = el.getAttribute("data-key");
    if (key === itemKey) {
      el.classList.add("active");
    } else {
      el.classList.remove("active");
    }
  });
} // end setActiveItem



/* ============================================================
   DOM Building Helpers
============================================================ */

// buildCategoryFrameElement(title)
// ------------------------------------------------------------
// <div class="category-frame">
//   <div class="category-header">title</div>
//   <div class="category-content"></div>
// </div>
// ------------------------------------------------------------
function buildCategoryFrameElement(title, count) {
  const frame = document.createElement("div");
  frame.className = "category-frame";

  const header = document.createElement("div");
  header.className = "category-header";

  const safeTitle = (title || "").replaceAll("_", " ");   // a folder name, shown as words
  const safeCount =
    typeof count === "number" ? ` (${count})` : "";

  header.textContent = safeTitle + safeCount;

  const content = document.createElement("div");
  content.className = "category-content";

  frame.appendChild(header);
  frame.appendChild(content);

  return { frame, header, content };
} // end buildCategoryFrameElement




// buildCategoryItemElement(name, hasSubitems)
// ------------------------------------------------------------
// <div class="item">
//   <span>name</span>
//   [chevron icon if hasSubitems]
// </div>
// ------------------------------------------------------------
function buildCategoryItemElement(name, hasSubitems, secondaryAction, thumbSrc) {
  const itemEl = document.createElement("div");
  itemEl.className = "item";
  showElement(itemEl, true, "flex");
  itemEl.style.alignItems = "center";
  itemEl.style.justifyContent = "space-between";

  const label = document.createElement("span");
  label.textContent = name;
  label.style.flexGrow = "1";

  if (thumbSrc) {
    // A picture instead of the name. If the file is missing, the name comes back.
    itemEl.classList.add("has-thumb");
    itemEl.title = name;
    const size = uiState.thumbnails.size;
    const img = document.createElement("img");
    img.className = "cat-thumb";
    previewThumbnail(img);
    img.src = thumbSrc;
    img.alt = name;
    img.style.width  = size + "px";
    img.style.height = size + "px";
    img.addEventListener("error", () => {
      img.replaceWith(label);
      itemEl.classList.remove("has-thumb");
      // Make the missing picture if it can be made off the page.
      label.dataset.thumbSize = String(size);
      import("/ui/thumbnailAuto.js").then((m) => m.makeMissingPicture(thumbSrc, label));
    }, { once: true });
    itemEl.appendChild(img);
  } else {
    itemEl.appendChild(label);
  }

  if (typeof secondaryAction === "function") {
    const btn = document.createElement("button");
    btn.textContent = ">";
    // minimal styling to fit
    btn.className = "btn btn-sm btn-light secondary-action-btn";
    btn.style.marginRight = "8px";
    btn.style.padding = "0px 6px";
    btn.style.lineHeight = "1.2";

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      secondaryAction();
    });

    itemEl.appendChild(btn);
  }

  if (hasSubitems) {
    const icon = document.createElement("i");
    icon.className = "bi bi-chevron-right";
    itemEl.appendChild(icon);
  }

  return itemEl;
} // end buildCategoryItemElement



/* ============================================================
   clearCategoryFrame(targetId)
   ------------------------------------------------------------
   Utility: clear a category region entirely.
============================================================ */
export function clearCategoryFrame(targetId) {
  const container = document.getElementById(targetId);
  if (container) {
    container.innerHTML = "";
  }
} // end clearCategoryFrame



/* ============================================================
   buildCategoryFrame(targetId)
   ------------------------------------------------------------
   Utility: create outer #categories wrapper manually.
   Rarely used -- included for completeness.
============================================================ */
export function buildCategoryFrame(targetId) {
  const container = document.getElementById(targetId);
  if (!container) {
    throw new Error(
      "buildCategoryFrame: targetId '" + targetId + "' not found"
    );
  }

  container.innerHTML = "";

  const outer = declaredElement("categories", container);   // declared in index.html (S14)

  return outer;
} // end buildCategoryFrame
