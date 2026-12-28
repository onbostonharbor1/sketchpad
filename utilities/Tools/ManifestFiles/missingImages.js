/* utilities/Tools/ManifestFiles/missingImages.js

   Check Missing Images: lists every item that should have a thumbnail picture but does not, and
   makes those pictures when asked.

   Looks at the items in Patterns, Gallery (scripts and images), Draw and Figures and asks for each
   one's picture file (thumb_<name>.png in the item's images folder). Items without one show their
   name in the category lists instead.

   The check writes nothing. When something is missing, a "Make missing pictures" button appears
   under the list. A script that is skipped (animated) or fails gets the set's placeholder picture (Patterns:
   patterns/thumb.png, Gallery scripts: gallery/Scripts/thumb.png) and is reported as such; a failed one is
   missing again at the next check, so it is tried again. It makes only the missing pictures (regenerateThumbnails with its onlyTargets
   argument, ui/thumbnailMaker.js) and leaves every other picture alone. Afterwards the page says
   how many were made, which were skipped (animated scripts: a single picture of them is not
   reliable, so they get none and are not errors) and which failed, with the message. Then the
   check runs again, so whatever is still missing is listed. The Node service must be running.

   To make every picture again, use "Regenerate thumbnails".

   Exports:
     runPattern()   the tool's entry: runs the check and shows the list and, if needed, the button
*/

import { findMissingThumbnails, regenerateThumbnails } from "/ui/thumbnailMaker.js";
import { buildScriptParameterData, renderParameterControls } from "/ui/parameterControls.js";

/* progress: whether pictures are being made now, so a second press is ignored. */
const progress = { making: false };


/* runPattern: the tool's entry. Checks for missing pictures and shows the result. Returns null
   so Utilities does not overwrite the text shown here. */
export async function runPattern() {

  await checkAndShow("");
  return null;

} // end runPattern


/* checkAndShow: runs the check, shows the list of missing pictures (with a note above it, such as
   the report of a run) and, if any are missing, the Make missing pictures button. */
async function checkAndShow(noteHtml) {

  show("<p>Checking pictures...</p>");

  const { total, missing } = await findMissingThumbnails(undefined, (done, all) => {
    show("<p>Checking pictures: " + done + " of " + all + "</p>");
  });

  show(noteHtml + listHtml(missing, total));
  showButton(missing);

} // end checkAndShow


/* listHtml: the count and the missing items, by set. */
function listHtml(missing, total) {

  const sets = {};
  for (const t of missing) {
    if (!sets[t.set]) sets[t.set] = [];
    sets[t.set].push(t);
  }

  let html = "<p><b>" + missing.length + " of " + total + " items have no picture.</b></p>";
  for (const setName of Object.keys(sets)) {
    html += "<p>" + esc(setName) + " (" + sets[setName].length + "):</p><ul>" +
      sets[setName].map((t) => "<li>" + esc(t.category + " / " + t.name) + "</li>").join("") + "</ul>";
  }
  return html;

} // end listHtml


/* showButton: puts the Make missing pictures button in the controls area when something is
   missing, and nothing there when nothing is. */
function showButton(missing) {

  const controls = {};
  if (missing.length > 0) {
    controls.go = {
      label:   "Make missing pictures",
      widget:  "button",
      fullRow: true,
      action:  () => makeMissing(missing)
    };
  }

  const sourceInfo = { parameters: {}, controls, redrawHandler() {} };
  renderParameterControls(sourceInfo, buildScriptParameterData(sourceInfo), "tab-tools");

} // end showButton


/* makeMissing: makes just the pictures in the list, showing progress, then checks again and
   shows the report above the new list. */
async function makeMissing(missing) {

  if (progress.making) return;
  progress.making = true;

  try {
    const result = await regenerateThumbnails(undefined, (done, total, t) => {
      show("<p>Making pictures: " + done + " of " + total + "</p><p>" + esc(t.set + " / " + t.category + " / " + t.name) + "</p>");
    }, missing);
    progress.making = false;
    await checkAndShow(reportHtml(result));
  } catch (err) {
    show("<p style='color:red'>Stopped: " + esc(err.message) + "</p>");
  } finally {
    progress.making = false;
  }

} // end makeMissing


/* reportHtml: how many pictures were made, which were skipped (animated) and which failed. */
function reportHtml(result) {

  let html = "<p><b>Made " + result.made + " pictures.</b> Skipped " + result.skipped.length + ". Failed " + result.failed.length + ".</p>";
  if (result.skipped.length > 0) {
    html += "<p>Skipped (animated scripts get no picture; this is not an error):</p><ul>" +
      result.skipped.map((x) => "<li>" + esc(x.target.set + " / " + x.target.category + " / " + x.target.name) + (x.placeholder ? " (placeholder picture used)" : "") + "</li>").join("") + "</ul>";
  }
  if (result.failed.length > 0) {
    html += "<p>Failed:</p><ul>" +
      result.failed.map((x) => "<li>" + esc(x.target.set + " / " + x.target.category + " / " + x.target.name) + ": " + esc(x.message) + (x.placeholder ? " (placeholder picture used)" : "") + "</li>").join("") + "</ul>";
  }
  return html + "<hr>";

} // end reportHtml


/* show: puts html into #text. */
function show(html) {

  const textDiv = document.getElementById("text");
  if (!textDiv) throw new Error("missingImages: #text not found");
  textDiv.innerHTML = html;

} // end show


/* esc: escapes text for HTML. */
function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
} // end esc
