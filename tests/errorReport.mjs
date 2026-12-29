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
     4. After a reload, the red error bar lists the errors still open in the log, each with a Tick checkbox.
     5. Utilities > Show Logs lists the error log under "Error logs".
     6. Validate Draw Registry shows every object, all sound (shape and
        drawing only through drawLine).
     7. Check Figure Files runs, and checkFigureFormat names a figure's
        broken references (a layer not in the registry, a bad drawOrder).
     8. The error checklist: Tick (a checkbox) in the bar, and an earlier error ticked after a reload; Home > Notes.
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

  console.log("4. The error bar after a reload");
  await load();
  await page.waitForTimeout(1500);
  await page.evaluate(async () => { (await import("/ui/errorReport.js")).showErrorBar(true); });   // newGUI: the badge opens the bar
  await page.waitForTimeout(300);
  const earlier = await barText();
  check(/\d+ (different )?errors?/.test(earlier) || earlier.includes("An error"), "the bar says there are errors still open");
  check(earlier.includes("regression probe"), "and lists the latest of them");
  check(await page.locator("#errorBar li input[type=checkbox]").count() > 0, "each has a Tick checkbox");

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
  await page.locator("#errorBar li", { hasText: "regression probe tick" }).locator("input[type=checkbox]").click();
  await page.waitForTimeout(600);
  check(!(await barText()).includes("regression probe tick"), "Tick removes the error from the bar");
  check(newLogText().includes("Acknowledged: Uncaught error: regression probe tick"), "and writes Acknowledged to the log");
  // An error still open from before shows in the bar after a reload, and ticking it there acknowledges it.
  // It is raised here, last, because the bar shows only the newest few of the open errors and the earlier sections leave several.
  await page.evaluate(() => { setTimeout(() => { throw new Error("regression probe earlier"); }, 0); });
  for (let i = 0; i < 50 && !newLogText().includes("regression probe earlier"); i++) await page.waitForTimeout(100);
  await load();
  await page.waitForTimeout(1500);
  await page.evaluate(async () => { (await import("/ui/errorReport.js")).showErrorBar(true); });   // newGUI: an earlier error waits behind the badge
  await page.waitForTimeout(300);
  const olderRow = page.locator("#errorBar li", { hasText: "regression probe earlier" }).first();
  check(await olderRow.count() > 0, "after a reload the bar lists an earlier open error");
  await olderRow.locator("input[type=checkbox]").click();
  await page.waitForTimeout(1200);
  check(!(await barText()).includes("regression probe earlier"), "ticking it removes it from the bar");
  check(newLogText().includes("Acknowledged: Uncaught error: regression probe earlier"), "and writes Acknowledged to the log");

  if (!process.argv.includes("--diagnostics-only")) {
  console.log("9. Home > To Do");
  // A reload comes back to the tab you were on (Build 643), here Utilities, so go to Home first.
  await page.click("#home-tab");
  await page.waitForTimeout(600);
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
  const notesHeading = fs.readFileSync(path.join(ROOT, "help", "Notes", "notes.html"), "utf8").match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1] || "Notes";   // Barry's own page: its content changes, so go by its first heading
  check(notes.includes(notesHeading), "Home > Notes shows help/Notes/notes.html");
  check(await page.evaluate(() => !!document.querySelector("#homeNotesText h1, #homeNotesText h2")), "the notes are shown formatted (a real heading)");
  {
    // Edit opens the help editor with the notes; Save writes the file; closing
    // the overlay shows the saved text on the tab. The file is put back after.
    const notesFile = path.join(ROOT, "help", "Notes", "notes.html");
    const original = fs.readFileSync(notesFile, "utf8");
    try {
      await page.locator("#text button", { hasText: "Edit" }).click();
      await page.waitForFunction(() => window.tinymce && window.tinymce.activeEditor && window.tinymce.activeEditor.initialized, null, { timeout: 30000 });
      check(await page.evaluate((heading) => window.tinymce.activeEditor.getContent().includes(heading), notesHeading), "Edit opens the help editor with the notes in it");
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

  {
    // Several notes (Build 635, item 229): New note from a title typed in the tab, Pin puts a note first and writes
    // help/Notes/manifest.json, Delete asks in the tab and then shows the note that followed it. The files are put back after.
    const notesDir = path.join(ROOT, "help", "Notes");
    const pinsBefore = fs.readFileSync(path.join(notesDir, "manifest.json"), "utf8");
    const listNow = () => page.evaluate(() => [...document.querySelectorAll("#homeNotesList button")].map((b) => b.textContent.replace("  [pinned]", "")));
    try {
      for (const title of ["Zz test one", "Zz test two"]) {
        await page.fill("#homeNotesNewTitle", title);
        await page.locator("#text button", { hasText: "New note" }).click();
        await page.waitForFunction(() => window.tinymce && window.tinymce.activeEditor && window.tinymce.activeEditor.initialized, null, { timeout: 30000 });
        await page.click("#helpSaveButton");
        await page.waitForTimeout(1500);
        await page.click("#overlayClose");
        await page.waitForTimeout(800);
      }
      check(fs.existsSync(path.join(notesDir, "Zz_test_one.html")), "New note makes help/Notes/<name>.html from the title typed in the tab");
      check(JSON.stringify((await listNow()).slice(-2)) === JSON.stringify(["Zz test one", "Zz test two"]), "the contents list is A to Z");
      // The note just made is the one shown, and its button in the list is disabled: there is nothing to click.
      check(await page.locator("#homeNotesList button", { hasText: "Zz test two" }).isDisabled(), "the note just made is the one shown");
      await page.locator("#text > button", { hasText: /^Pin$/ }).click();
      await page.waitForTimeout(800);
      check((await listNow())[0] === "Zz test two" && fs.readFileSync(path.join(notesDir, "manifest.json"), "utf8").includes("Zz_test_two"), "Pin puts the note first and writes help/Notes/manifest.json");
      await page.locator("#homeNotesList button", { hasText: "Zz test one" }).click();
      await page.locator("#text > button", { hasText: /^Delete$/ }).click();
      check(await page.locator("#homeNotesSure").isVisible(), "Delete asks in the tab first");
      await page.locator("#homeNotesSure button", { hasText: "Delete" }).click();
      await page.waitForTimeout(2000);
      check(!fs.existsSync(path.join(notesDir, "Zz_test_one.html")), "Delete removes the note's file");
    } finally {
      for (const f of ["Zz_test_one.html", "Zz_test_two.html"]) fs.rmSync(path.join(notesDir, f), { force: true });
      fs.writeFileSync(path.join(notesDir, "manifest.json"), pinsBefore);
    }
  }

  console.log("10. Home > Help");
  // Help is a browser tab now (Build 593): Home has a Help key under the Commands button and no Help subtab.
  await page.click("#home-tab");
  await page.waitForTimeout(600);
  check((await page.locator("#subtabs button", { hasText: "Help" }).count()) === 0, "Home has no Help subtab");
  check((await page.locator("#buttonExtras #homeHelpKey").count()) === 1, "Home has a Help key");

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
