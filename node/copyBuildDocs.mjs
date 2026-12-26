/* ===========================================================
   copyBuildDocs.mjs  (Node.js)
   -----------------------------------------------------------
   Fills help/BuildDocs, the "Build Documents" group of the Help browser,
   from the build documents in docs/:

     docs/<name>.html becomes help/BuildDocs/<name>.html, the same page with a
                      line at the top saying where it was copied from
     docs/<name>.pdf  becomes help/BuildDocs/<name>.html, a small page
                      that shows docs/<name>.pdf in a frame (the PDF is
                      not copied: 9 MB twice in the repository for nothing)

   The documents in docs/ are HTML (25 December, Barry): a browser shows them as pages,
   with no Markdown viewer needed. docs/ is where they are edited.

   help/BuildDocs is emptied first, so a document removed from docs/
   leaves Build Documents too. Run it after the docs change:
       npm run help:builddocs
   docs/build (the scripts that make the PDFs) is not a document and is
   not copied.

   Exports: none (a script: node node/copyBuildDocs.mjs)
   =========================================================== */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = process.env.SKETCHPAD_ROOT ? path.resolve(process.env.SKETCHPAD_ROOT)
                                        : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");


/* escapeHtml: text made safe to put inside HTML. */
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
} // end escapeHtml


/* page: a complete help page around a body. */
function page(title, body) {
  return "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <title>" + escapeHtml(title) +
         "</title>\n  <link rel=\"stylesheet\" href=\"/help/help.css\" />\n</head>\n<body>\n" + body + "\n</body>\n</html>\n";
} // end page


/* copyBuildDocs: empty help/BuildDocs and fill it again from docs/. */
function copyBuildDocs() {
  const docs = path.join(ROOT, "docs"), target = path.join(ROOT, "help", "BuildDocs");
  fs.mkdirSync(target, { recursive: true });
  for (const f of fs.readdirSync(target)) fs.rmSync(path.join(target, f), { force: true });
  let count = 0;
  for (const f of fs.readdirSync(docs).sort()) {
    const full = path.join(docs, f), base = f.replace(/\.(html|pdf)$/i, "");
    if (/\.html$/i.test(f)) {
      const note = "<p class=\"buildDocSource\"><em>Copied from docs/" + escapeHtml(f) + " by npm run help:builddocs.</em></p>\n";
      const text = fs.readFileSync(full, "utf8").replace(/<body>\s*/i, (open) => open + note);
      fs.writeFileSync(path.join(target, f), text);
      count++;
    } else if (/\.pdf$/i.test(f)) {
      const body = "<h1>" + escapeHtml(base.replace(/-/g, " ")) + "</h1>\n<p><a href=\"/docs/" + encodeURI(f) + "\" target=\"_blank\">Open the PDF on its own</a></p>\n" +
                   "<iframe src=\"/docs/" + encodeURI(f) + "\" style=\"width:100%;height:85vh;border:1px solid #999\"></iframe>";
      fs.writeFileSync(path.join(target, base + ".html"), page(base.replace(/-/g, " "), body));
      count++;
    }
  }
  return count;
} // end copyBuildDocs

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("help/BuildDocs: " + copyBuildDocs() + " documents from docs/.");
}
