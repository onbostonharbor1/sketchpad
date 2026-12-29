/* ui/openErrors.js
   ============================================================
   Open errors kept on the page, for badges (S6, 8 December 2026)
   ============================================================
   A badge is a small mark on an item's card (in its category frame, in
   any tab) that says the software found a drawing problem with that
   item: an open error (not ticked, not purged) that names it. A status in
   a manifest never gives a badge, and nothing is written for a badge: it
   is worked out from the open errors each time cards are shown.

   Which item an error is about: reportError(where, err, item) takes an
   optional item, written into the error log inside the "(file:line)" at
   the end of the line, as "; item <item>":
       10:12:40  Draw tab, Cycloid: x is undefined  (draw/drawRegular.js:88; item draw:cycloid)
   An item is either
       draw:<registry key>       a Draw object ("draw:cycloid")
       file:<path>               a file ("file:/figures/Circles/83.json")
   The error's key (what Tick and Purge match on) is the line without its
   time and without the bracket, so recording the item changes nothing
   else.

   uiState.openErrors holds [{ key, item }]: read once at start-up from
   every error log (readOpenErrors, ui/errorChecklist.js), added to when
   reportError reports, taken from when an error is ticked or purged.
   Showing cards never waits on the Node service.

   A card asks for a badge with a badgeKey (the item it stands for) in its
   descriptor; ui/categories.js puts it on the card as data-badge-key, and
   refreshBadges() marks every such card on the page. It runs whenever
   the open errors change, so a list on screen is up to date at once.

   Exports:
     itemOfLine(line)          the item recorded in an error-log line, or null
     loadOpenErrors()          read every open error from the logs
     noteOpenError(key, item)  a new error (reportError)
     forgetOpenError(key)      an error ticked or purged
     openErrorFor(badgeKey)    the first open error naming that item, or null
     openErrorItems()          every item that has an open error, once each
     refreshBadges()           mark every card on the page, and Home's subtabs Categories and Scrapbook
   ============================================================ */

import { uiState }        from "/ui/uiState.js";
import { readOpenErrors } from "/ui/errorChecklist.js";

/* itemOfLine: the item recorded in an error-log line ("; item draw:cycloid"
   inside the bracket at its end), or null. */
export function itemOfLine(line) {
  const m = /\(([^()]*)\)\s*$/.exec(String(line || ""));
  if (!m) return null;
  const i = m[1].indexOf("; item ");
  return i >= 0 ? m[1].slice(i + "; item ".length).trim() : (m[1].startsWith("item ") ? m[1].slice(5).trim() : null);
} // end itemOfLine

/* loadOpenErrors: every open error from every error log, into uiState.openErrors. */
export async function loadOpenErrors() {
  const list = await readOpenErrors();
  uiState.openErrors = list.map((e) => ({ key: e.key, item: itemOfLine(e.line) }));
  refreshBadges();
} // end loadOpenErrors

/* noteOpenError: a new error reported on the page. */
export function noteOpenError(key, item) {
  if (!uiState.openErrors.some((e) => e.key === key)) uiState.openErrors.push({ key, item: item || null });
  refreshBadges();
} // end noteOpenError

/* forgetOpenError: an error ticked or purged. */
export function forgetOpenError(key) {
  uiState.openErrors = uiState.openErrors.filter((e) => e.key !== key);
  refreshBadges();
} // end forgetOpenError

/* openErrorFor: the first open error naming the item, or null. */
export function openErrorFor(badgeKey) {
  if (!badgeKey) return null;
  return uiState.openErrors.find((e) => e.item === badgeKey) || null;
} // end openErrorFor

/* openErrorItems: every item named by an open error, once each, in order. */
export function openErrorItems() {
  const items = [];
  for (const e of uiState.openErrors) if (e.item && !items.includes(e.item)) items.push(e.item);
  return items;
} // end openErrorItems

/* refreshBadges: marks every card on the page whose item has an open error
   (class has-badge; the error goes in its hover text). */
export function refreshBadges() {
  window.dispatchEvent(new Event("openerrorschange"));   // the status line shows the count (ui/statusLine.js)
  markHomeSubtabs();
  for (const card of document.querySelectorAll("[data-badge-key]")) {
    const error = openErrorFor(card.dataset.badgeKey);
    card.classList.toggle("has-badge", !!error);
    const plain = card.dataset.plainTitle ?? card.title ?? "";
    card.dataset.plainTitle = plain;
    card.title = error ? (plain ? plain + "\n" : "") + "Error: " + error.key : plain;
  }
} // end refreshBadges

/* markHomeSubtabs: marks Home's Categories and Scrapbook subtabs (data-badge-scope) while any open error names an item
   of that list, so an error on the list not shown is not hidden (27 December). An item that is in no Home list counts
   for Categories, as in the Errors frame (ui/home/homeNav.js). */
function markHomeSubtabs() {
  const scrapbookKeys = uiState.home?.scrapbookKeys || [];
  const items         = openErrorItems();
  const marked = {
    scrapbook:  items.some((item) => scrapbookKeys.includes(item)),
    categories: items.some((item) => !scrapbookKeys.includes(item))
  };
  for (const button of document.querySelectorAll("[data-badge-scope]")) {
    const on = marked[button.dataset.badgeScope];
    button.classList.toggle("has-badge", !!on);
    button.title = on ? "An item here has an open error" : "";
  }
} // end markHomeSubtabs

// end openErrors.js
