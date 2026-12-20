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

   allowedHosts lets the page be reached through a Codespace's forwarded
   address (https://<name>-5173.app.github.dev).
   ============================================================ */

import path from "node:path";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const heading = readFileSync(path.resolve("docs/BUILD_CHANGES.md"), "utf8")
  .match(/^## (\d{4}-\d{2}-\d{2}) · .+ · Build (\d+)/m);
if (!heading) throw new Error("Missing build heading in docs/BUILD_CHANGES.md");
const stamp = {
  number: Number(heading[2]),
  date: new Date(heading[1]).toLocaleDateString("en-GB", {dateStyle:"long", timeZone:"UTC"})
};
let branch = "unversioned";
try { branch=execFileSync("git",["branch","--show-current"],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim() || "detached"; } catch { /* Static source archive. */ }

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

export default {
  define: {__SKETCHPAD_BUILD__:JSON.stringify({...stamp, branch})},
  plugins: [keepPageOnContentChange],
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
