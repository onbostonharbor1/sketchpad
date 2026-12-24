/* tests/errorReport.mjs
   ------------------------------------------------------------
   Tests the error reporting (ui/errorReport.js) and the checks that use it,
   in the running app:
     1. Start-up is clean: the draw registry check finds nothing, the
        error bar is hidden.
     2. An uncaught error shows in the error bar and is written once to
        today's error log; a repeat is counted in the bar, not logged again.
     3. A figure layer that throws is named in the bar, and the other
        layers still draw.
     4. After a reload, the Home tab's alert says the error log has errors.
     5. Utilities > Show Logs lists the error log under "Error logs".
     6. Validate Draw Registry shows every object, all sound (shape and
        drawing only through drawLine).
     7. Check Figure Files runs, and checkFigureFormat names a figure's
        broken references (a layer not in the registry, a bad drawOrder).
     8. The error checklist: Tick in the bar, Home > Errors (tick, Show all, Purge), Home > Notes.
     9. Home > To Do: headings, tick, Add item (into Added Items), Show all, Purge ticked (home/checklist.md is restored).
    10. Home > Help: the three groups, a build document shown formatted, New reflection (removed after).
    11. The time limit stops a runaway drawing, through drawLine or the canvas directly.
   The error log written here is removed at the end if this test created it.

   Needs the app and the Node service running (npm run dev:all).
   Run: npm run test:errors     Optional: SKETCHPAD_URL, PW_CHROMIUM.
   ------------------------------------------------------------ */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./scriptList.mjs";

const URL = process.env.SKETCHPAD_URL || "http://localhost:5173/";
const problems = [];
const check = (ok, what) => { console.log((ok ? "  ok   " : "  FAIL ") + what); if (!ok) problems.push(what); };

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const logFile = path.join(ROOT, "utilities", "logfiles",
  "errors_" + now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + ".txt");
const logExisted = fs.existsSync(logFile);
const logBefore  = logExisted ? fs.readFileSync(logFile, "utf8") : "";
const newLogText = () => (fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8") : "").slice(logBefore.length);

const executablePath = process.env.PW_CHROMIUM || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
async function load() {
  await page.goto(URL);
  await page.waitForFunction(() => window.drawRegistry && window.drawCanvas, null, { timeout: 20000 });
  await page.waitForTimeout(1500);
}
const barText = () => page.evaluate(() => {
  const b = document.getElementById("errorBar");
  return b.style.display === "none" ? "" : b.textContent;
});

try {
  console.log("1. Start-up");
  await load();
  check(await barText() === "", "error bar hidden at start-up (registry check clean)");

  // Inspect queued messages synchronously and restore the state before
  // the batch timer can send test traces to the user's service.
  const trace=await page.evaluate(async()=>{
    const {uiState}=await import("/ui/uiState.js");
    const {debugLog}=await import("/ui/debugLog.js");
    const before=uiState.debugLog;
    const session={on:false,pending:[],timer:null};
    uiState.debugLog=session;
    try{
      let called=false;
      debugLog(()=>{called=true;return "disabled";});
      session.on=true;
      debugLog(()=>{throw new Error("format probe");});
      debugLog("after probe");
      return {called,lines:session.pending};
    }finally{
      clearTimeout(session.timer);
      uiState.debugLog=before;
    }
  });
  check(!trace.called && trace.lines.length===2 && trace.lines[0].includes("format probe") &&
    trace.lines[1]==="after probe","tracing is lazy and a failed formatter never interrupts the drawing");

  console.log("2. An uncaught error");
  await page.evaluate(() => { setTimeout(() => { throw new Error("regression probe one"); }, 0); });
  await page.waitForTimeout(400);
  check((await barText()).includes("regression probe one"), "the error is shown in the bar");
  await page.evaluate(() => { setTimeout(() => { throw new Error("regression probe one"); }, 0); });
  await page.waitForTimeout(400);
  check((await barText()).includes("[2 times]"), "a repeat is counted in the bar");
  // The log request runs asynchronously, especially on a cold Windows checkout.
  for (let i = 0; i < 50 && !newLogText().includes("regression probe one"); i++) await page.waitForTimeout(100);
  const logged = newLogText().split("\n").filter((l) => l.includes("regression probe one"));
  check(logged.length === 1, "written once to " + path.basename(logFile) + " (found " + logged.length + ")");
  check(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d  Uncaught error: regression probe one/.test(logged[0] || ""), "the log line has time, where and message");

  console.log("3. A figure layer that throws");
  await page.click("#figures-tab");
  await page.waitForTimeout(800);
  await page.locator("#subtabs button", { hasText: "Categories" }).click();   // a new, empty figure
  await page.waitForTimeout(300);
  await page.click("#createFigureButton");
  await page.waitForTimeout(500);
  const layerResult = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tabId = uiState.figures.activeSubtab;
    insertLayer(tabId, "drawLine");
    insertLayer(tabId, "parabola");
    const ts = uiState.figures.tabs[tabId];
    const bad = ts.instances[0];
    bad.draw = () => { throw new Error("regression probe layer"); };
    redrawFigure(tabId);
    return { goodLines: (ts.instances[1].stitchEnds || []).length };
  });
  await page.waitForTimeout(400);
  const bar3 = await barText();
  check(/layer 1 \(drawLine\): regression probe layer/.test(bar3), "the bar names the failed layer");
  check(layerResult.goodLines > 0, "the other layer still drew (" + layerResult.goodLines / 2 + " lines)");

  console.log("4. Home after a reload");
  await load();
  const alert = await page.evaluate(() => document.getElementById("alertBar").textContent);
  check(/\d+ errors? (is|are) not yet ticked/.test(alert), "Home says errors are not yet ticked");
  check(alert.includes("regression probe"), "and lists the latest of them");

  console.log("5. Show Logs");
  await page.click("#utilities-tab");
  await page.waitForTimeout(600);
  const logs = await page.evaluate(async () => {
    const mod = await import("/utilities/Tools/Stuff/showLogs.js");
    await mod.runPattern();
    await new Promise((r) => setTimeout(r, 500));
    return { action: document.getElementById("action").textContent, text: document.getElementById("text").textContent };
  });
  check(logs.action.includes("Error logs (newest first):"), "the error log is listed under Error logs");

  console.log("6. Validate Draw Registry");
  const reg = await page.evaluate(async () => {
    const mod = await import("/utilities/Tools/Registry/validateDrawRegistry.js");
    mod.runPattern();
    return Array.from(document.getElementById("text").children).map((e) => e.textContent).join("\n");
  });
  const keys = await page.evaluate(() => Object.keys(window.drawRegistry));
  check(keys.every((k) => reg.includes(k + ": ")), "every registry object is listed");
  const flagged = keys.filter((k) => reg.split("\n").some((l) => l.startsWith(k + ": ") && !l.startsWith(k + ": OK")));
  check(flagged.length === 0, "no registry problems" + (flagged.length ? " (flagged: " + flagged.join(", ") + ")" : ""));

  console.log("7. Figure files");
  const fig = await page.evaluate(async () => {
    const mod = await import("/utilities/Tools/Registry/checkFigureFiles.js");
    await mod.runPattern();
    const text = document.getElementById("text").textContent;
    const { createEmptyFigure, checkFigureFormat } = await import("/ui/figures/figureModel.js");
    const f = createEmptyFigure("probe");
    const sound = checkFigureFormat(f);
    f.layers.push({ kind: "draw", id: "noSuchObject", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true,
                    visible: true, params: {}, transform: { angle: 0, tx: 0, ty: 0 } });
    f.drawOrder = [0, 0, 3];
    return { text, sound, broken: checkFigureFormat(f) };
  });
  check(/figure file\(s\) in \d+ categories/.test(fig.text), "Check Figure Files runs");
  check(fig.sound.length === 0, "a new empty figure passes the check");
  check(fig.broken.some((p) => p.includes("not in the draw registry")), "a layer not in the registry is named");
  check(fig.broken.some((p) => p.includes("twice")) && fig.broken.some((p) => p.includes("does not exist")), "a bad drawOrder is named");

  console.log("7b. Damaged figure files are refused, with a message");
  // Served from the test, so nothing is written under figures/.
  const damaged = {
    "cut short":          '{"layers": [',
    "empty":              "",
    "not a figure":       '{"a": 1}',
    "a null layer":       '{"layers": [null], "points": [], "drawOrder": []}',
    "a null point":       '{"layers": [], "points": [null], "drawOrder": []}',
    "welds not a list":   '{"layers": [], "points": [], "drawOrder": [], "welds": 5}',
    "an unknown object":  '{"layers": [{"id": "noSuchObject", "params": {}}], "points": [], "drawOrder": [0]}'
  };
  // The message is on the page (Build 507: no pop-up boxes): the notice bar, or a figure's note in Figures.
  const noticeText = () => page.evaluate(() =>
    (document.getElementById("noticeBar")?.textContent || "") + " " +
    [...document.querySelectorAll(".figureWeldNoticeText")].map((note) => note.textContent).join(" "));
  let fileNumber = 0;
  for (const [what, body] of Object.entries(damaged)) {
    const file = "damagedProbe" + (fileNumber++) + ".json";
    await page.route("**/figures/Boxes/" + file, (r) => r.fulfill({ body, contentType: "application/json" }));
    const opened = await page.evaluate(async (file) => {
      const m = await import("/ui/figures/figuresSave.js");
      try { return await m.openSavedFigure("Boxes", file); } catch (err) { return "threw: " + err.message; }
    }, file);
    await page.waitForTimeout(200);
    check(opened === null && (await noticeText()).includes(file) && (await barText()).includes(file),
          "damaged file (" + what + ") is refused, named in a message and on the error bar");
  }

  console.log("8. The error checklist (Tier A step 3)");
  const pure = await page.evaluate(async () => {
    const { openErrors } = await import("/ui/errorChecklist.js");
    const log1 = "ERRORS heading\n2026-11-01 10:00:00  A: one  (ui/x.js:1)\n2026-11-01 10:00:01  A: two\n";
    const log2 = "2026-11-02 09:00:00  Acknowledged: A: one\n2026-11-02 09:00:01  A: two  (ui/y.js:2)\n2026-11-02 09:00:02  A: three\n" +
                 "2026-11-02 09:00:03  Acknowledged: A: three\n2026-11-02 09:00:04  A: three\n";
    return openErrors([log1, log2]).map((e) => e.key + "/" + e.count);
  });
  check(JSON.stringify(pure) === JSON.stringify(["A: two/2", "A: three/1"]), "openErrors: ticked errors leave, repeats count, a later report reopens (" + pure.join(", ") + ")");
  await page.evaluate(() => { setTimeout(() => { throw new Error("regression probe tick"); }, 0); });
  await page.waitForTimeout(500);
  const tickButtons = page.locator("#errorBar li", { hasText: "regression probe tick" }).locator("button", { hasText: "Tick" });
  await tickButtons.click();
  await page.waitForTimeout(600);
  check(!(await barText()).includes("regression probe tick"), "Tick removes the error from the bar");
  check(newLogText().includes("Acknowledged: Uncaught error: regression probe tick"), "and writes Acknowledged to the log");
  await page.click("#home-tab");
  await page.waitForTimeout(800);
  await page.locator("#subtabs button", { hasText: "Errors" }).click();
  await page.waitForTimeout(1200);
  const listed = await page.evaluate(() => document.getElementById("text").textContent);
  check(listed.includes("regression probe one") && !listed.includes("regression probe tick"), "Home > Errors lists open errors, not ticked ones");
  await page.locator("#homeErrorsList li", { hasText: "regression probe one" }).first().locator("input[type=checkbox]").check();
  await page.waitForTimeout(1200);
  const after = await page.evaluate(() => document.getElementById("text").textContent);
  check(!after.includes("regression probe one"), "ticking on Home > Errors removes it");
  await page.locator("#text .tick-show-all").check();
  await page.waitForTimeout(1200);
  check((await page.evaluate(() => document.getElementById("text").textContent)).includes("regression probe one"), "Show all shows it again, ticked");
  page.once("dialog", (d) => d.accept());
  await page.locator("#text .tick-purge").click();
  await page.waitForTimeout(1200);
  check(!(await page.evaluate(() => document.getElementById("text").textContent)).includes("regression probe one"), "Purge ticked removes it even with Show all");
  check(newLogText().includes("Purged: Uncaught error: regression probe one"), "and writes Purged to the log");

  if (!process.argv.includes("--diagnostics-only")) {
  console.log("9. Home > To Do");
  const checklistFile = path.join(ROOT, "home", "checklist.md");
  const checklistBefore = fs.readFileSync(checklistFile, "utf8");
  try {
    fs.writeFileSync(checklistFile, "# Test\n## 1. First\n- [ ] alpha check\n- [x] beta check\n## 2. Done\n- [x] delta check\n");
    await page.locator("#subtabs button", { hasText: "To Do" }).click();
    await page.waitForTimeout(1000);
    const listText = () => page.evaluate(() => document.getElementById("text").textContent);
    let t = await listText();
    check(t.includes("alpha check") && !t.includes("beta check"), "lists unticked items only");
    const headings = () => page.evaluate(() => [...document.querySelectorAll("#homeChecklistList .tick-heading")].map((h) => h.textContent));
    check(JSON.stringify(await headings()) === JSON.stringify(["1. First"]), "shows a heading above its items, and none for an all-ticked section (" + JSON.stringify(await headings()) + ")");
    await page.locator("#text .tick-add-text").fill("gamma check");
    await page.locator("#text .tick-add").click();
    await page.waitForTimeout(1000);
    check(fs.readFileSync(checklistFile, "utf8").endsWith("\n\n## Added Items\n- [ ] gamma check\n"), "Add item starts an Added Items section at the end of home/checklist.md");
    fs.writeFileSync(checklistFile, fs.readFileSync(checklistFile, "utf8") + "## 3. Later\n- [ ] epsilon check\n");
    await page.locator("#subtabs button", { hasText: "Notes" }).click();
    await page.waitForTimeout(500);
    await page.locator("#subtabs button", { hasText: "To Do" }).click();
    await page.waitForTimeout(1000);
    await page.locator("#text .tick-add-text").fill("zeta check");
    await page.locator("#text .tick-add").click();
    await page.waitForTimeout(1000);
    check(fs.readFileSync(checklistFile, "utf8").includes("## Added Items\n- [ ] gamma check\n- [ ] zeta check\n## 3. Later"), "a second added item goes into the existing Added Items section");
    await page.locator("#homeChecklistList li", { hasText: "alpha check" }).locator("input").check();
    await page.waitForTimeout(1000);
    check(fs.readFileSync(checklistFile, "utf8").includes("- [x] alpha check") && !(await listText()).includes("alpha check"), "ticking writes [x] and hides it");
    await page.locator("#text .tick-show-all").check();
    await page.waitForTimeout(1000);
    t = await listText();
    check(t.includes("alpha check") && t.includes("beta check"), "Show all shows ticked items");
    check((await headings()).includes("2. Done"), "Show all shows the all-ticked section's heading too");
    page.once("dialog", (d) => d.accept());
    await page.locator("#text .tick-purge").click();
    await page.waitForTimeout(1000);
    const left = fs.readFileSync(checklistFile, "utf8");
    check(left === "# Test\n## 1. First\n## 2. Done\n\n## Added Items\n- [ ] gamma check\n- [ ] zeta check\n## 3. Later\n- [ ] epsilon check\n",
      "Purge ticked removes the ticked lines and keeps the headings and the rest (" + JSON.stringify(left) + ")");
  } finally {
    fs.writeFileSync(checklistFile, checklistBefore);
  }
  await page.locator("#subtabs button", { hasText: "Notes" }).click();
  await page.waitForTimeout(800);
  const notes = await page.evaluate(() => document.getElementById("homeNotesText")?.textContent || "");
  check(notes.includes("Notes and to-do"), "Home > Notes shows help/Notes/notes.html");
  check(await page.evaluate(() => !!document.querySelector("#homeNotesText h2")), "the notes are shown formatted (a real heading)");
  {
    // Edit opens the help editor with the notes; Save writes the file; closing
    // the overlay shows the saved text on the tab. The file is put back after.
    const notesFile = path.join(ROOT, "help", "Notes", "notes.html");
    const original = fs.readFileSync(notesFile, "utf8");
    try {
      await page.locator("#text button", { hasText: "Edit" }).click();
      await page.waitForFunction(() => window.tinymce && window.tinymce.activeEditor && window.tinymce.activeEditor.initialized, null, { timeout: 30000 });
      check(await page.evaluate(() => window.tinymce.activeEditor.getContent().includes("To do")), "Edit opens the help editor with the notes in it");
      await page.evaluate(() => window.tinymce.activeEditor.setContent("<h1>Notes and to-do</h1><p>omega note</p>"));
      await page.click("#helpSaveButton");
      await page.waitForTimeout(1500);
      check(fs.readFileSync(notesFile, "utf8").includes("omega note"), "Save writes help/Notes/notes.html");
      await page.click("#overlayClose");
      await page.waitForTimeout(1000);
      check((await page.evaluate(() => document.getElementById("homeNotesText")?.textContent || "")).includes("omega note"), "closing the overlay shows the saved notes on the tab");
    } finally {
      fs.writeFileSync(notesFile, original);
    }
  }

  console.log("10. Home > Help");
  const reflectionFile = path.join(ROOT, "help", "Reflections", "Probe_reflection_from_the_test.html");
  try {
    await page.click("#home-tab");
    await page.waitForTimeout(600);
    await page.locator("#subtabs button", { hasText: "Help" }).click();
    await page.waitForTimeout(1500);
    const groups = await page.evaluate(() => [...document.querySelectorAll("#homeHelpTree > ul > li > a")].map((a) => a.textContent));
    check(groups.length === 4 && /^Design \(\d+\)/.test(groups[0]) && /^Reflections \(\d+\)/.test(groups[1]) && /^Build Documents \(\d+\)/.test(groups[2])
          && /^Tutorials \(26\)/.test(groups[3]),
          "four groups: Design, Reflections, Build Documents, Tutorials (" + groups.join(" | ") + ")");
    await page.locator("#homeHelpTree a", { hasText: "Registry names" }).first().click();
    await page.waitForTimeout(800);
    const shown = await page.evaluate(() => document.getElementById("homeHelpPane").innerHTML);
    check(shown.includes("<table>") && shown.includes("Registry names"), "a build document (registryNames.md) shows formatted, with its tables");
    const editState = () => page.evaluate(() => { const b = document.getElementById("homeHelpEdit"); return { disabled: b.disabled, title: b.title }; });
    let es = await editState();
    check(es.disabled && es.title.includes("docs/registryNames.md") && es.title.includes("help:builddocs"),
      "Edit is greyed for a build document, and its tooltip names docs/registryNames.md (" + JSON.stringify(es) + ")");
    await page.locator("#homeHelpTree a", { hasText: "About Reflections" }).first().click();
    await page.waitForTimeout(500);
    check(!(await editState()).disabled, "Edit is open for a reflection");
    await page.locator("#homeHelpTree a", { hasText: "Design" }).first().click();     // open the Design group
    await page.waitForTimeout(500);
    await page.evaluate(() => { const t = window.$("#homeHelpTree").jstree(true); t.open_all(); });
    await page.waitForTimeout(500);
    const designPage = await page.evaluate(() => {
      const t = window.$("#homeHelpTree").jstree(true);
      const leaf = Object.values(t._model.data).find((n) => n.id && n.id.startsWith("/help/Overview/"));
      if (leaf) { t.deselect_all(); t.select_node(leaf.id); }
      return leaf ? leaf.id : null;
    });
    await page.waitForTimeout(500);
    check(designPage && !(await editState()).disabled, "Edit is open for a Design page (" + designPage + ")");
    // Leaving Help and coming back shows the page that was open.
    await page.locator("#subtabs button", { hasText: "To Do" }).click();
    await page.waitForTimeout(800);
    await page.locator("#subtabs button", { hasText: "Help" }).click();
    await page.waitForTimeout(1500);
    const back = await page.evaluate(() => document.querySelector("#homeHelpTree .jstree-clicked")?.id || "");
    check(designPage && back.startsWith(designPage), "coming back to Help shows the page chosen before (" + back + ")");
    page.once("dialog", (d) => d.accept("Probe reflection from the test"));
    await page.click("#homeHelpNew");
    await page.waitForTimeout(2000);
    check(fs.existsSync(reflectionFile) && fs.readFileSync(reflectionFile, "utf8").includes("<title>Probe reflection from the test</title>"),
          "New reflection creates help/Reflections/<title>.html");
    const editorOpen = await page.evaluate(() => !!document.getElementById("helpEditorArea"));
    check(editorOpen, "and opens it in the help editor");
    await page.evaluate(() => document.getElementById("helpCancelButton")?.click());
    await page.waitForTimeout(500);
    await page.click("#overlayClose");                // close the help overlay as Barry would
    await page.click("#home-tab");
    await page.waitForTimeout(600);
    await page.locator("#subtabs button", { hasText: "Help" }).click();
    await page.waitForTimeout(1500);
    const reflections = await page.evaluate(() => document.getElementById("homeHelpTree").textContent);
    check(reflections.includes("Probe reflection from the test"), "the new reflection is listed by its title");
  } finally {
    fs.rmSync(reflectionFile, { force: true });
  }

  console.log("11. The time limit");
  const clock = await page.evaluate(async () => {
    const { drawState, startClock, stopClock } = await import("/draw/drawState.js");
    const { drawLine } = await import("/draw/drawUtilities.js");
    drawState.timeLimit = 300;                              // short, for the test
    const runaway = (draw) => {
      const t0 = performance.now();
      startClock("a runaway test");
      try { for (let i = 0; i < 1e9; i++) draw(i); return { stopped: false }; }
      catch (err) { return { stopped: true, ms: Math.round(performance.now() - t0), message: err.message }; }
      finally { stopClock(); }
    };
    const viaDrawLine = runaway((i) => drawLine({ x: 0, y: 0 }, { x: i % 100, y: 50 }, "blue", 1));
    const c = window.drawCanvas.getContext("2d");
    const viaCanvas = runaway((i) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(i % 100, 60); c.stroke(); });
    const afterwards = runaway((i) => { if (i > 1000) throw new Error("done"); drawLine({ x: 0, y: 0 }, { x: 1, y: 1 }); });
    drawState.timeLimit = 2000;
    return { viaDrawLine, viaCanvas, afterwards: afterwards.message };
  });
  check(clock.viaDrawLine.stopped && clock.viaDrawLine.ms < 2000 && /Drawing stopped: a runaway test ran longer than 0.3 s/.test(clock.viaDrawLine.message),
        "a runaway drawing through drawLine is stopped at the limit (" + clock.viaDrawLine.ms + " ms)");
  check(clock.viaCanvas.stopped && clock.viaCanvas.ms < 2000, "a runaway script drawing on the canvas directly is stopped too (" + clock.viaCanvas.ms + " ms)");
  check(clock.afterwards === "done", "a quick drawing is not stopped");
  }
} finally {
  await browser.close();
  // Leave the log as it was: remove what this test wrote.
  if (!logExisted) fs.rmSync(logFile, { force: true });
  else fs.writeFileSync(logFile, logBefore);
}

if (problems.length) { console.log("\nFAIL: " + problems.length + " problem(s)."); process.exit(1); }
console.log("\nPASS: errors are shown, logged once, reported at start-up, and the checks work.");

// end errorReport.mjs
