/* vite.config.js
   ============================================================
   Vite settings for Sketchpad: passing the page's requests for the
   Node service through Vite, and not reloading the page when a script
   or content file changes.
   ============================================================
   The page sends every Node service request to "/dispatch" on its own
   server (ui/nodeLayer.js). Vite passes it on to the Node service on
   port 5174. So the page never needs to know where the service is, and
   it works the same on the PC, in a GitHub Codespace opened from the
   iPad, or anywhere else the page is reached through Vite.

   The Node service only answers pages it recognises (its origin check,
   node/sketchpadServer.mjs). A request that came from Sketchpad's own
   page, whatever address that page was reached at, is passed on as
   coming from http://localhost:5173. A request from any other site keeps
   its own origin, and the service refuses it as before.

   Markdown files (docs/*.md, home/checklist.md) are served as text/plain.
   Vite's own type, text/markdown, makes Firefox offer a download instead of
   showing the file, so a Markdown viewer extension never gets to format it.

   allowedHosts lets the page be reached through a Codespace's forwarded
   address (https://<name>-5173.app.github.dev).

   The build stamp (Build 503): when Vite starts, it reads the newest
   heading of docs/BUILD_CHANGES.md ("## <date> · <branch> · Build <n>")
   and the branch checked out, and gives them to the page as
   __SKETCHPAD_BUILD__ (ui/build.js), shown on Utilities > Settings. So
   the number and date are those of the last build written up, not of
   the day the page is opened.
   ============================================================ */

import path from "node:path";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, statSync } from "node:fs";

/* buildStamp: { number, date, branch } from the newest Build Changes heading and git. */
function buildStamp() {
  const changes = readFileSync(path.resolve("docs/BUILD_CHANGES.md"), "utf8");
  const heading = changes.match(/^## (\d{4}-\d{2}-\d{2}) · .+ · Build (\d+)/m);
  if (!heading) throw new Error("docs/BUILD_CHANGES.md has no heading of the form ## <date> · <branch> · Build <n>");
  const date = new Date(heading[1]).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });

  let branch = "unversioned";                       // a copy of the files with no git
  try {
    const gitOptions = { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
    branch = execFileSync("git", ["branch", "--show-current"], gitOptions).trim() || "detached";
  } catch {
    // no git here: keep "unversioned"
  }
  return { number: Number(heading[2]), date, branch };
} // end buildStamp

const SERVICE = "http://127.0.0.1:" + (process.env.SKETCHPAD_PORT || 5174);

/* Content folders: scripts, pictures, help pages, figures and notes that
   Barry edits in VS Code while Sketchpad is open. When a file here changes,
   Vite would reload the whole page (it does so for any file the page has
   already loaded), and a reload starts Sketchpad again on Home. So a change
   here is left alone: Sketchpad fetches a fresh copy of a script each time
   it runs one (ui/scriptRunner.js), and a category list re-reads its
   folder each time it is shown. A change to Sketchpad's own code (ui/,
   draw/, drawRegistry/ ...) still reloads the page. (30 November 2026.) */
const CONTENT_FOLDERS = ["patterns/", "gallery/", "utilities/", "help/", "home/", "figures/"];
// Except: the artifacts are app code (registry objects the page imports), so a
// change to one reloads the page like any other code change (Phase A1).
const CODE_INSIDE_CONTENT = ["utilities/artifacts/"];

const keepPageOnContentChange = {
  name: "sketchpad-keep-page-on-content-change",
  hotUpdate({ file }) {
    // The changed file's path inside the project, with / even on Windows.
    const relative = path.relative(this.environment.config.root, file).replace(/\\/g, "/");
    if (CODE_INSIDE_CONTENT.some((folder) => relative.startsWith(folder)) && relative.endsWith(".js")) return;   // code: Vite's usual reload
    if (CONTENT_FOLDERS.some((folder) => relative.startsWith(folder))) return [];   // handled: no reload
  }
};

/* markdownAsText: answers a request for a .md file with the file itself as text/plain, so Firefox shows it
   and a Markdown viewer extension can format it. */
const markdownAsText = {
  name: "sketchpad-markdown-as-text",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const urlPath = decodeURIComponent((req.url || "").split("?")[0]);
      if (!urlPath.toLowerCase().endsWith(".md")) return next();
      const file = path.resolve(server.config.root, "." + urlPath);
      const insideProject = file.startsWith(server.config.root + path.sep);
      if (!insideProject || !existsSync(file) || !statSync(file).isFile()) return next();
      const info = statSync(file);
      const etag = 'W/"' + info.size + "-" + Math.floor(info.mtimeMs) + '"';
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("ETag", etag);
      res.setHeader("Last-Modified", info.mtime.toUTCString());
      if (req.headers["if-none-match"] === etag) {         // unchanged: a viewer that polls the file gets "not modified"
        res.statusCode = 304;
        return res.end();
      }
      res.end(readFileSync(file));
    });
  }
}; // end markdownAsText

export default {
  define: { __SKETCHPAD_BUILD__: JSON.stringify(buildStamp()) },     // the build stamp (see above)
  plugins: [keepPageOnContentChange, markdownAsText],
  server: {
    allowedHosts: [".app.github.dev"],
    proxy: {
      "/dispatch": {
        target: SERVICE,
        changeOrigin: true,               // Host header becomes the service's own address
        configure(proxy) {
          proxy.on("proxyReq", (proxyReq, req) => {
            const origin = req.headers.origin;
            if (!origin) return;
            // Same page: the origin names the same host the browser asked Vite for.
            let sameHost = false;
            try { sameHost = new URL(origin).host === req.headers.host; } catch (e) { sameHost = false; }
            if (sameHost) proxyReq.setHeader("origin", "http://localhost:5173");
          });
        }
      }
    }
  }
};
