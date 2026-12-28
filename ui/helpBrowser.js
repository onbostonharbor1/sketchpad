/* helpBrowser.js
   ============================================================
   Help in a browser tab (25 December)
   ============================================================
   Role:
     The script of help/browser.html, the page Home > Help opens in a new
     browser tab. A contents tree on the left (jsTree, as in
     ui/helpTree.js) and the chosen page on the right, in a frame. Groups:

       Tutorials         help/Tutorials, in order
       Design            the pages of help/Overview, by their subfolders
       Reflections       Barry's own topics, help/Reflections, A to Z
       Build Documents   help/BuildDocs, A to Z (made from docs/ by
                         npm run help:builddocs)
       Notes             help/Notes, Barry's notes, pinned first and then A to Z
                         (the order the Node service gives; they are made, edited,
                         pinned and deleted in Home > Notes)

     The lists come from the Node service (listHelpTopics,
     node/homeListRequests.mjs), so a new topic shows after a reload (F5).
     The page chosen is kept in the address (#path), so a reload opens
     the same page.

     "New reflection..." asks for a title, creates help/Reflections/
     <name>.html and opens it in VS Code. "Edit in VS Code" opens the
     chosen page's file there (a Build Document: the docs/ file it was
     made from). Editing in the browser (TinyMCE) is not in this page.

   Exports:
     reflectionFileName(title)   pure: a title as a safe file name
   ============================================================ */

import "/ui/helpTree.js";                        // loads jQuery and jsTree (window.$)
import { nodeDispatch } from "/ui/nodeLayer.js";

const GROUPS = [
  { id: "tutorials",   label: "Tutorials",       folder: "Tutorials" },
  { id: "design",      label: "Design",          folder: "Overview" },
  { id: "reflections", label: "Reflections",     folder: "Reflections" },
  { id: "builddocs",   label: "Build Documents", folder: "BuildDocs" },
  { id: "notes",       label: "Notes",           folder: "Notes" }
];


/* reflectionFileName: a title turned into a file name: letters, digits
   and spaces kept, everything else dropped, spaces as underscores. */
export function reflectionFileName(title) {
  const base = String(title).trim().replace(/[^A-Za-z0-9 ]+/g, "").replace(/\s+/g, "_").slice(0, 60);
  return (base || "Reflection") + ".html";
} // end reflectionFileName


/* sourceFileOf: the file to edit for a page path: a Build Document is a copy of a docs/ file
   (npm run help:builddocs overwrites it), so its source is that file; any other page is its own file. */
function sourceFileOf(pagePath) {
  const buildDoc = /^\/help\/BuildDocs\/(.+)\.html$/.exec(pagePath);
  const file = buildDoc ? "/docs/" + buildDoc[1] + ".html" : pagePath;
  return file.replace(/^\//, "");
} // end sourceFileOf


/* topicNode: one page in the tree. The tree is narrow, so long titles are cut off; the full title is the tooltip. */
function topicNode(topic) {
  return { id: topic.path, text: topic.title + (topic.pinned ? " [pinned]" : ""), icon: "jstree-file", a_attr: { title: topic.title } };
} // end topicNode


/* topicsOf: the topics of one folder, A to Z by title (Tutorials in number order, as their titles start with it; Notes
   as the service lists them, pinned first). */
async function topicsOf(folder) {
  try {
    const result = await nodeDispatch("listHelpTopics", { folder });
    const topics = result.topics || [];
    if (folder === "Notes") return topics;      // already pinned first, then A to Z
    return topics.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
  } catch (err) {
    return [];                                   // no Node service: an empty group
  }
} // end topicsOf


/* treeData: the jsTree nodes. Design keeps the Overview subfolders as branches; the other groups are flat. */
function treeData(lists) {
  return GROUPS.map((group) => {
    const topics = lists[group.id];
    let children;
    if (group.id === "design") {
      const subfolders = [...new Set(topics.map((t) => t.group))].sort();
      children = subfolders.map((name) => ({
        text: name || "(top)", state: { opened: false },
        children: topics.filter((t) => t.group === name).map(topicNode)
      }));
    } else {
      children = topics.map(topicNode);
    }
    return { id: "group-" + group.id, text: group.label + " (" + topics.length + ")", state: { opened: group.id === "tutorials" }, children };
  });
} // end treeData


/* showPage: loads one page into the frame and puts a link to it above the frame, so it can also be opened in a tab of its own. */
function showPage(pagePath, title) {
  const frame = document.getElementById("helpPage");
  const link  = document.getElementById("helpPageLink");
  frame.src = pagePath;
  link.innerHTML = "<a target=\"_blank\"></a>";
  const anchor = link.firstChild;
  anchor.href = pagePath;
  anchor.textContent = "Open \u201C" + title + "\u201D in a tab of its own";
  document.title = title + " - Sketchpad Help";
  history.replaceState(null, "", "#" + pagePath);
} // end showPage


/* say: a message above the page frame (this page has no pop-up boxes). */
function say(message) {
  document.getElementById("helpPageLink").textContent = message;
} // end say


/* openInVsCode: asks the Node service to open a file in VS Code. */
async function openInVsCode(file) {
  const result = await nodeDispatch("openInEditor", { editor: "vscode", file });
  if (!result || result.status !== "ok") throw new Error("The service did not open " + file);
} // end openInVsCode


/* startHelpBrowser: builds the tree and wires the two buttons. */
async function startHelpBrowser() {
  const lists = {};
  for (const group of GROUPS) lists[group.id] = await topicsOf(group.folder);

  const editButton = document.getElementById("helpEditPage");
  let chosen = null;                             // { path, title } of the page shown

  const tree = window.$(document.getElementById("helpTree"));
  tree.on("select_node.jstree", (event, data) => {
    const id = data.node.id;
    if (!id.startsWith("/help/")) return;      // a group or a subfolder
    chosen = { path: id, title: data.node.text };
    editButton.disabled = false;
    editButton.title = /^\/help\/BuildDocs\//.test(id) ? "Made from a docs/ file: opens that file" : "Open this page's file in VS Code";
    showPage(id, data.node.text);
  });
  tree.on("ready.jstree", () => {
    const remembered = decodeURIComponent(location.hash.slice(1));
    const jstree = tree.jstree(true);
    if (remembered && jstree.get_node(remembered)) {
      jstree._open_to(remembered);
      jstree.select_node(remembered);
      const anchor = document.getElementById(remembered + "_anchor");
      if (anchor) anchor.scrollIntoView({ block: "nearest" });
    }
  });
  tree.jstree({ core: { data: treeData(lists), themes: { dots: false } } });

  editButton.onclick = async () => {
    if (!chosen) return;
    try {
      await openInVsCode(sourceFileOf(chosen.path));
    } catch (err) {
      say("Could not open the file: " + err.message);
    }
  };

  document.getElementById("helpNewReflection").onclick = async () => {
    const title = (window.prompt("Title of the new reflection:") || "").trim();
    if (!title) return;
    const file = reflectionFileName(title);
    const helpPath = "/help/Reflections/" + file;
    if (lists.reflections.some((t) => t.path === helpPath)) {
      say("A reflection already uses the file " + file + ". Choose another title.");
      return;
    }
    const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const html = "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <title>" + safeTitle +
                 "</title>\n  <link rel=\"stylesheet\" href=\"/help/help.css\" />\n</head>\n<body>\n<h1>" + safeTitle +
                 "</h1>\n<p></p>\n</body>\n</html>\n";
    try {
      await nodeDispatch("writeHelpFile", { helpPath, html });
      await openInVsCode(sourceFileOf(helpPath));
    } catch (err) {
      say("The reflection was not created: " + err.message);
      return;
    }
    say("Created " + file + " and opened it in VS Code. Reload this page (F5) to list it.");
  };
} // end startHelpBrowser

startHelpBrowser();

// end helpBrowser.js
