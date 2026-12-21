/* ===========================================================
   drawExport.js
   -----------------------------------------------------------
   Draw's export requests to the Node service: Gallery PNG and Pattern script (text built from
   the Draw registry object). Used only by Draw. (Saved settings are in ui/draw/secondaryObjects.js.)
   =========================================================== */

import { nodeDispatch } from "/ui/nodeLayer.js";
import { buildCanvasThumbnailBase64 } from "/ui/thumbnails.js";
import { THUMB_FILE_SIZE } from "/ui/thumbnailSettings.js";
import { rebuildAllManifests } from "/ui/rebuildSync.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

/*************************************************************
    createGalleryPatternPng(spec)
    -----------------------------------------------------------
    Worker for creating a PNG + thumbnail from a canvas and
    writing both under:
      /gallery/Patterns/<category>/

    Expected spec:
      {
        category : "<category>",
        id       : "<base id>",
        canvas   : HTMLCanvasElement
      }
*************************************************************/
/* ============================================================
    createGalleryPatternPng(spec)
    ------------------------------------------------------------
    UI worker for "Create PNG" (Draw tab).

    Responsibilities:
      1) Validate spec + canvas
      2) Convert canvas to PNG base64 + 50x50 thumb base64
      3) Dispatch Node request: writeGalleryPatternPng
      4) Rebuild all manifests (same as archive and Edit Manifest)
      5) Display a clear completion message

    NOTE
    ----
    - Thumbnail is written under:
        /gallery/Patterns/<category>/images/thumb_<id><stamp>.png
    - Full PNG is written under:
        /gallery/Patterns/<category>/<id><stamp>.png
=========================================================== */

/* ============================================================
    createGalleryPatternPng(spec)
    ------------------------------------------------------------
    UI worker for "Create PNG" (Draw tab).
=========================================================== */
export async function createGalleryPatternPng(spec = {}) {

  const category = spec.category;
  const idName   = spec.idName;
  const canvas   = spec.canvas;

  // 1. Validation
  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("createGalleryPatternPng: category missing/invalid");
  }
  if (typeof idName !== "string" || idName.trim() === "") {
    throw new Error("createGalleryPatternPng: idName missing/invalid");
  }
  if (!canvas || !canvas.toDataURL) {
    throw new Error("createGalleryPatternPng: canvas missing or invalid");
  }

  // 2. Generate Full PNG Base64 (The complete drawing)
  const dataUrl = canvas.toDataURL("image/png");
  const pngBase64 = dataUrl.split(",")[1];

  // 3. Generate Cropped Thumbnail Base64 (Using the shared utility)
  const thumbBase64 = buildCanvasThumbnailBase64(canvas, THUMB_FILE_SIZE, THUMB_FILE_SIZE);

  const payload = {
    category: category,
    idName:   idName,
    pngBase64: pngBase64,
    thumbBase64: thumbBase64
  };

  // 4. Dispatch to Node service
  const result = await nodeDispatch("writeGalleryPatternPng", payload);

  if (!result || result.status !== "ok") {
    throw new Error("createGalleryPatternPng: service failed: " + JSON.stringify(result));
  }

  // 5. Rebuild the manifests so the new picture is listed everywhere
  await rebuildAllManifests();

  // 6. User Feedback
  showNotice(
    "PNG and written: " +
    result.pngPath +
    "\nThumbnail: " +
    result.thumbPath,
    "news"
  );

  return result;

} // end createGalleryPatternPng

/* ============================================================
    createPatternScript(spec)
    ------------------------------------------------------------
    UI worker for Draw command "Create Pattern".

    Responsibilities:
      1) Validate spec
      2) Build pattern .js source text from drawRegistry entry+params
      3) Dispatch Node request: writePatternScriptFromDraw
      4) Rebuild all manifests
      5) Alert what was created
============================================================ */
export async function createPatternScript(spec = {}) {

  const category = spec.category;
  const idName   = spec.idName;

  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("createPatternScript: category missing/invalid");
  }

  if (typeof idName !== "string" || idName.trim() === "") {
    throw new Error("createPatternScript: idName missing/invalid");
  }

  // We do NOT send entry/params to the service.
  // We generate the script text here in the UI.
  const scriptText = createPatternScriptTextFromDrawRegistry({
    category:     category,
    idName:       idName,
    parameters:   spec.params
  });

  // We DO send thumbBase64 to the service.
  // Service writes: /patterns/<category>/images/thumb_<id><stamp>.png
  const canvas = window.drawCanvas;
  if (!canvas || !canvas.toDataURL) {
    throw new Error("createPatternScript: window.drawCanvas missing/invalid");
  }

  const thumbCanvas = document.createElement("canvas");
  thumbCanvas.width  = 50;
  thumbCanvas.height = 50;

  const tctx = thumbCanvas.getContext("2d");
  if (!tctx) throw new Error("createPatternScript: thumb 2d context missing");

  tctx.clearRect(0, 0, 50, 50);
  tctx.drawImage(canvas, 0, 0, 50, 50);

  const thumbUrl = thumbCanvas.toDataURL("image/png");
  const thumbParts = thumbUrl.split(",");
  if (thumbParts.length !== 2) throw new Error("createPatternScript: invalid thumb data URL");
  const thumbBase64 = thumbParts[1];

  const payload = {
    category:     category,
    idName:       idName,
    scriptText:   scriptText,
    thumbBase64: thumbBase64
  };

  const result = await nodeDispatch("writePatternFromDrawRegistry", payload);

  if (!result || result.status !== "ok") {
    throw new Error("createPatternScript: service failed: " + JSON.stringify(result));
  }

  // Rebuild the manifests so Patterns and Home pick up the new entry
  await rebuildAllManifests();

  showNotice(
    "Pattern created:\n" +
    result.scriptPath +
    "\n\nThumbnail:\n" +
    result.thumbPath +
    "\n\nManifest:\n" +
    result.manifestPath,
    "news"
  );

  return result;

} // end createPatternScript

const MONTHS = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];

/* madeLine: "Made: 6 December 2026, 18:42", the day and time a generated
   script was written, local time. S35 (Barry, 6 December 2026): the date
   a script file was made, for him; nothing in the system reads it. The
   file name's stamp has no year, so this is the full date. */
function madeLine(when) {
  const hours   = String(when.getHours()).padStart(2, "0");
  const minutes = String(when.getMinutes()).padStart(2, "0");
  return "Made: " + when.getDate() + " " + MONTHS[when.getMonth()] + " " + when.getFullYear() + ", " + hours + ":" + minutes;
} // end madeLine


/* ============================================================
    createPatternScriptTextFromDrawRegistry(entry, params)

    Produces a Patterns-style script file:

      Example: export function runPattern() {
        const s = {...}
        const thing = new <Shape>(s)
        <drawFn>(thing)
      }

    This first cut assumes:
      - entry.elements.thing exists after init()
      - thing.constructor.name is the class name
      - entry.draw() can be reproduced by calling the common
        "drawXxx(thing)" function that already exists for that class
        (this is true for your ellipse example, and for early tests)

    If your drawRegistry item does not follow this, we will extend
    the builder with per-id overrides.
============================================================ */

function createPatternScriptTextFromDrawRegistry(spec) {

  if (!spec) throw new Error("createPatternScriptTextFromDrawRegistry: spec missing");

  // Accept BOTH naming conventions:
  //   - idName (preferred) or id (older menuContext style)
  //   - parameters (preferred) or params (drawRegistry vocabulary)
  const category   = spec.category;
  const idName     = spec.idName || spec.id;
  const parameters = spec.parameters || spec.params;

  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("createPatternScriptTextFromDrawRegistry: spec.category missing/invalid");
  }

  if (typeof idName !== "string" || idName.trim() === "") {
    throw new Error("createPatternScriptTextFromDrawRegistry: spec.idName missing/invalid");
  }

  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
    throw new Error("createPatternScriptTextFromDrawRegistry: spec.parameters missing/invalid");
  }

  const paramsJson = JSON.stringify(parameters, null, 2);

  const lines = [];

  lines.push("/* ===========================================================");
  lines.push("   GENERATED PATTERN (from Draw / drawRegistry)");
  lines.push("   -----------------------------------------------------------");
  lines.push("   Category: " + category);
  lines.push("   drawRegistry id: " + idName);
  lines.push("   " + madeLine(new Date()));
  lines.push("   Notes:");
  lines.push("     - This file is generated from the CURRENT Draw parameters.");
  lines.push("     - It rehydrates by importing the drawRegistry module and");
  lines.push("       then applying the saved params.");
  lines.push("=========================================================== */");
  lines.push("");

  // The object's own file, by its path from the top of the project:
  // /drawRegistry/<category>/<idName>.js since 8 December (entry.file).
  const registryFile = window.drawRegistry?.[idName]?.file || ("/drawRegistry/" + idName + ".js");
  lines.push(`import "${registryFile}";`);
  lines.push("");

  lines.push("export function runPattern() {");
  lines.push(`  const entry = window.drawRegistry["${idName}"];`);
  lines.push(`  if (!entry) throw new Error("runPattern: window.drawRegistry['${idName}'] missing");`);
  lines.push("");
  lines.push("  // Saved parameters from the Draw tab (current state)");
  lines.push("  const s = " + paramsJson.replace(/\n/g, "\n  ") + ";");
  lines.push("");
  lines.push("  // Draw with a private copy, so the shared registry object keeps its own");
  lines.push("  // settings (Object.create falls back on entry for init, update and draw).");
  lines.push("  const inst = Object.create(entry);");
  lines.push("  inst.params = s;");
  lines.push("  inst.elements = null;");
  lines.push("  inst.init();");
  lines.push("  inst.update(inst.params);");
  lines.push("  inst.draw();");
  lines.push("");
  lines.push("} // end runPattern");
  lines.push("");

  return lines.join("\n");

} // end createPatternScriptTextFromDrawRegistry
