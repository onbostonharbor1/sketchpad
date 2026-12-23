/* ui/notice.js
   ============================================================
   Messages on the page, not in pop-up boxes (Barry, 20 December)
   ============================================================
   showNotice(message, kind) puts a message where the person is looking,
   in place of window.alert, which stopped everything until OK was
   pressed. Two kinds, by Barry's rule of 13 December ("only error
   messages have ticks; messages that are not error messages are
   ephemeral and disappear at the next mouse click (or press)"):
     "trouble"  (the default) something went wrong or was refused: it
                keeps a Tick and stays until ticked or replaced
     "news"     something was done (Saved., Archived.): it goes at the
                next mouse press or key press
   Where it goes:
     - in Figures, with a figure showing: on the figure's caption notice
       line (showWeldNotice, ui/figures/figurePointer.js);
     - anywhere else: in the notice bar under the caption (#noticeBar,
       declared in index.html). Leaving the tab clears it (ui/regions.js).
   A message may run over several lines ("\n"); the bar keeps them.

   Exports:
     showNotice(message, kind)
   ============================================================ */

import { uiState }     from "/ui/uiState.js";
import { showElement } from "/ui/visibility.js";
import { onScreenEditorId } from "/ui/figures/figureHost.js";


/* figureShowing: true when Figures is the tab and a figure (not Categories) is showing. */
function figureShowing() {
  return onScreenEditorId() !== null;      // a figure shows, in Figures or in a Utilities editor subtab
} // end figureShowing


/* clearBar: empties and hides the notice bar. */
function clearBar() {
  const bar = document.getElementById("noticeBar");
  if (!bar) return;
  bar.textContent = "";
  showElement(bar, false);
} // end clearBar


/* clearBarOnNextPress: news goes at the next mouse press or key press. The listeners are added a
   moment later, so the press that brought the news does not clear it at once. */
function clearBarOnNextPress(text) {
  setTimeout(() => {
    const clear = () => {
      document.removeEventListener("pointerdown", clear, true);
      document.removeEventListener("keydown", clear, true);
      if (text.isConnected) clearBar();          // not if a newer message has replaced it
    };
    document.addEventListener("pointerdown", clear, true);
    document.addEventListener("keydown", clear, true);
  }, 0);
} // end clearBarOnNextPress


/* showNotice: shows one message on the figure's notice line, or in the notice bar. */
export function showNotice(message, kind = "trouble") {
  const trouble = kind !== "news";

  if (figureShowing()) {
    // Loaded when needed: Figures' pointer code imports a great deal, and this
    // file is imported by tabs that do not need it.
    import("/ui/figures/figurePointer.js").then(pointer => pointer.showWeldNotice(message, trouble));
    return;
  }

  const bar = document.getElementById("noticeBar");
  if (!bar) return;
  bar.textContent = "";

  const text = document.createElement("span");
  text.className   = "notice-text";
  text.textContent = message;

  if (trouble) {
    const tickButton = document.createElement("button");
    tickButton.type        = "button";
    tickButton.className   = "alert-dismiss";
    tickButton.textContent = "Tick";
    tickButton.title       = "Dismiss this message";
    tickButton.addEventListener("click", clearBar);
    bar.append(tickButton, text);
  } else {
    bar.append(text);
    clearBarOnNextPress(text);
  }
  showElement(bar, true, "flex");
} // end showNotice
