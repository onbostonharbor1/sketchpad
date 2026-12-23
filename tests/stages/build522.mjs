/* tests/stages/build522.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- build522).
   Build 522 (22 December), worklist items 30 to 35:
     30  Strange Maps: only the controls of the chosen map show, set for that map (Gallery script)
     31  the Commands panel button reads "Duplicate Figure"
     32  a template being edited: "T" on its subtab, "(template)" after its name in the command bar,
         "Save template" and "Save template as" on the Commands panel; the name itself is unchanged
     33  a template group moves, scales and turns as one unit with its welds met (the sliders); a sealed
         group has the diamond and the box with move and turn, and no corner or side squares
     34  gallery/Scripts/Generative/manifest.json lists no file that is missing
     35  the subtab of a figure keeps its own name while a container is open inside it
   Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

import { fileURLToPath } from "node:url";

export const title = "Build 522: Strange Maps controls, Duplicate Figure, template marks, sealed group move, subtab name";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("build522 " + msg);

  // 35 and 31: a figure with a container, entered; the subtab keeps the figure's own name.
  await newFigure();
  const named = await page.evaluate(async () => {
    const { createEmptyFigure } = await import("/ui/figures/figureModel.js");
    const { insertContainer } = await import("/ui/figures/figureLayers.js");
    const { enterContainer, leaveContainer } = await import("/ui/figures/figureEditors.js");
    const { newTransform } = await import("/draw/drawTransform.js");
    const tab = uiState.figures.activeSubtab;
    const label = () => document.querySelector(`#subtabs [data-tab-id="${tab}"] .tab-label`)?.textContent || "";
    const inner = createEmptyFigure("innerOne");
    inner.layers.push({ kind: "draw", id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true, color: "#000000",
      params: { ...structuredClone(window.drawRegistry.drawLine.params), pt1: { x: 200, y: 200 }, pt2: { x: 400, y: 200 }, midpoint: { x: 300, y: 200 }, steps: 6, points: [{ x: 200, y: 200 }, { x: 400, y: 200 }] },
      transform: newTransform() });
    inner.drawOrder = [0];
    inner.activeLayer = 0;
    const own = uiState.figures.tabs[tab].figure.name;
    insertContainer(tab, inner, "innerOne");
    enterContainer(tab, 0);
    await new Promise((r) => setTimeout(r, 300));
    const inside = label();
    leaveContainer(tab);
    return { own, inside };
  });
  if (!named.inside.startsWith(named.own)) say("inside a container the subtab reads " + JSON.stringify(named.inside) + ", not " + JSON.stringify(named.own));
  await page.click("#commandsButton");
  await page.waitForTimeout(400);
  const buttons = await page.evaluate(() => ({ copy: document.getElementById("figCopy")?.textContent, save: document.getElementById("figSave")?.textContent }));
  if (buttons.copy !== "Duplicate Figure") say("the copy button reads " + JSON.stringify(buttons.copy));
  if (buttons.save !== "Save") say("Save reads " + JSON.stringify(buttons.save) + " on an ordinary figure");
  await page.keyboard.press("Escape");   // closes the panel
  await page.waitForTimeout(300);

  // 33: a template group (twoLines: three lines, three welds) is moved by its sliders.
  // The stage has its own copy of the template: Barry's templates are his to change or archive.
  const template = "**/templates/test/twoLines.json*";
  await page.route(template, (route) => route.fulfill({ path: fileURLToPath(new URL("./fixtures/twoLines.json", import.meta.url)), contentType: "application/json" }));
  await newFigure();
  await page.evaluate(async () => {
    const T = await import("/ui/figures/figureTemplateCatalog.js");
    await T.insertCatalogTemplate(uiState.figures.activeSubtab, "test", "twoLines.json");
  });
  await page.waitForTimeout(600);
  const state = () => page.evaluate(async () => {
    const W = await import("/ui/figures/figureWeldModel.js");
    const f = uiState.figures.tabs[uiState.figures.activeSubtab].figure;
    return { met: (f.welds || []).map((w) => W.weldIsMet(f, w, 1)), points: f.points.filter((p) => !p.deleted).map((p) => ({ x: p.x, y: p.y })) };
  });
  const press = async (id, times) => {
    await page.locator("#tab-draw-" + id).focus();
    for (let i = 0; i < times; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
  };
  const before = await state();
  if (before.met.length !== 3 || before.met.some((m) => !m)) say("twoLines does not come in with three met welds: " + JSON.stringify(before.met));
  for (const id of ["translateX", "translateY", "scale", "rotate"]) {
    await press(id, 5);
    const now = await state();
    if (now.met.some((m) => !m)) say("the " + id + " slider broke a weld of the template group: " + JSON.stringify(now.met));
  }
  await press("translateX", 3);
  const moved = await state();
  await press("translateX", 4);
  const shifted = await state();
  const shifts = shifted.points.map((p, i) => Math.round((p.x - moved.points[i].x) * 100) / 100);
  if (shifts.some((d) => Math.abs(d - shifts[0]) > 0.02) || Math.abs(shifts[0]) < 1) say("Move X did not shift every point of the group alike: " + JSON.stringify(shifts));

  // The sealed group has the diamond and the box; a drag on the diamond moves every point alike; no corner squares.
  const spots = await page.evaluate(async () => {
    const C = await import("/ui/figures/figureCentroid.js");
    const A = await import("/draw/drawTransform.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const members = C.groupMembers(ts);
    const c = C.centreOfLayers(ts, members);
    let minX = Infinity, minY = Infinity;
    for (const i of members) {
      const b = ts.instances[i].bounds;
      for (const p of [{ x: b.minX, y: b.minY }, { x: b.maxX, y: b.minY }, { x: b.maxX, y: b.maxY }, { x: b.minX, y: b.maxY }]) {
        const q = A.applyTransform(ts.figure.layers[i].transform, p);
        minX = Math.min(minX, q.x);
        minY = Math.min(minY, q.y);
      }
    }
    const rect = window.drawCanvas.getBoundingClientRect();
    const k = rect.width / window.drawCanvas.width;
    const toPage = (p) => ({ x: rect.left + p.x * k, y: rect.top + p.y * k });
    return { sealed: C.anySealed(ts), members, centre: toPage(c), corner: toPage({ x: minX - 6, y: minY - 6 }),
             scales: ts.figure.layers.map((l) => l.transform.scale ?? 1) };
  });
  if (!spots.sealed) say("the template group is not sealed, so this check does not test a sealed group");
  const p0 = (await state()).points;
  await page.mouse.move(spots.centre.x, spots.centre.y);
  await page.mouse.down();
  await page.mouse.move(spots.centre.x + 40, spots.centre.y + 25, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const dragged = await state();
  const drags = dragged.points.map((p, i) => [Math.round((p.x - p0[i].x) * 10) / 10, Math.round((p.y - p0[i].y) * 10) / 10]);
  if (Math.abs(drags[0][0]) < 10) say("a drag on the diamond of a sealed group did not move it: " + JSON.stringify(drags[0]));
  if (drags.some((d) => d[0] !== drags[0][0] || d[1] !== drags[0][1])) say("the diamond drag did not move every point of the group alike");
  if (dragged.met.some((m) => !m)) say("the diamond drag broke a weld: " + JSON.stringify(dragged.met));
  const rect2 = await page.evaluate(async () => {
    const C = await import("/ui/figures/figureCentroid.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    const r = window.drawCanvas.getBoundingClientRect();
    return { selected: !!ts.centroidSelected, scales: ts.figure.layers.map((l) => l.transform.scale ?? 1), left: r.left };
  });
  if (!rect2.selected) say("pressing the diamond of a sealed group did not select it");
  const cornerNow = await page.evaluate(async () => {
    const C = await import("/ui/figures/figureCentroid.js");
    const A = await import("/draw/drawTransform.js");
    const ts = uiState.figures.tabs[uiState.figures.activeSubtab];
    let minX = Infinity, minY = Infinity;
    for (const i of C.groupMembers(ts)) {
      const b = ts.instances[i].bounds;
      for (const p of [{ x: b.minX, y: b.minY }, { x: b.maxX, y: b.minY }, { x: b.maxX, y: b.maxY }, { x: b.minX, y: b.maxY }]) {
        const q = A.applyTransform(ts.figure.layers[i].transform, p);
        minX = Math.min(minX, q.x);
        minY = Math.min(minY, q.y);
      }
    }
    return { hit: C.centroidHit(ts, minX - 6, minY - 6) };
  });
  if (cornerNow.hit) say("a corner of a sealed group's box is grabbable (no scaling is wanted)");
  const scalesBefore = rect2.scales.join(",");
  await page.mouse.move(spots.corner.x + 40, spots.corner.y + 25);
  await page.mouse.down();
  await page.mouse.move(spots.corner.x + 90, spots.corner.y + 75, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const scalesAfter = await page.evaluate(() => uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers.map((l) => l.transform.scale ?? 1).join(","));
  if (scalesAfter !== scalesBefore) say("a press near a corner of a sealed group's box changed its size");

  // 32: a template opened for editing.
  await page.evaluate(async () => {
    uiState.launch.pending    = true;
    uiState.launch.sourceTab  = "utilities";
    uiState.launch.targetTab  = "figures";
    uiState.launch.sourceType = "template";
    uiState.launch.figurePath = "/templates/test/twoLines.json";
    const { setUI } = await import("/ui/setUI.js");
    setUI("figures");
  });
  await page.waitForTimeout(2000);
  const marks = await page.evaluate(() => {
    const id = uiState.figures.activeSubtab;
    return { id, library: uiState.figures.tabs[id]?.library,
             subtab: document.querySelector(`#subtabs [data-tab-id="${id}"] .tab-label`)?.textContent || "",
             caption: document.querySelector("#caption .caption-title")?.textContent || "",
             note: document.querySelector("#caption .caption-title-note")?.title || "",
             name: uiState.figures.tabs[id]?.figure?.name };
  });
  if (marks.library !== "templates") say("the template did not open as a template: " + JSON.stringify(marks));
  else {
    if (!marks.subtab.startsWith("T ")) say("a template's subtab carries no T: " + JSON.stringify(marks.subtab));
    if (!marks.caption.includes("(template)")) say("a template's command bar has no (template): " + JSON.stringify(marks.caption));
    if (!/not changed/.test(marks.note)) say("the (template) tooltip does not say that copies are not changed");
    if (marks.name !== "twoLines") say("the figure's own name was changed: " + JSON.stringify(marks.name));
    await page.click("#commandsButton");
    await page.waitForTimeout(400);
    const saves = await page.evaluate(() => [document.getElementById("figSave")?.textContent, document.getElementById("figSaveAs")?.textContent]);
    if (saves[0] !== "Save template" || saves[1] !== "Save template as") say("a template's Save buttons read " + JSON.stringify(saves));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }
  await page.evaluate(async (id) => { (await import("/ui/figures/figuresNav.js")).closeTab(id, { force: true }); }, marks.id);
  await page.unroute(template);

  // 34: no manifest of the Generative scripts lists a file that is not there.
  const manifestProblems = await page.evaluate(async () => {
    const list = await (await fetch("/gallery/Scripts/Generative/manifest.json", { cache: "no-store" })).json();
    const missing = [];
    for (const entry of list) {
      const res = await fetch("/gallery/Scripts/Generative/" + entry.path, { method: "HEAD" });
      if (!res.ok) missing.push(entry.path);
    }
    return missing;
  });
  if (manifestProblems.length) say("Generative manifest lists missing files: " + manifestProblems.join(", "));

  // 30: Strange Maps shows the controls of the chosen map, and sets them.
  const maps = await page.evaluate(async () => {
    const { scriptInfo, runPattern } = await import("/gallery/Scripts/Generative/strangeMaps.js");
    const { filterControlsByActiveGroups } = await import("/ui/controls/builders/groupFilter.js");
    const out = {};
    for (const map of ["dejong", "clifford", "popcorn", "gingerbread"]) {
      scriptInfo.parameters = scriptInfo.params;
      scriptInfo.params.map = map;
      const items = Object.keys(scriptInfo.controls).map((key) => ({ key }));
      out[map] = filterControlsByActiveGroups(items, scriptInfo).map((i) => i.key);
    }
    return out;
  });
  const shows = (map, key) => maps[map].includes(key);
  if (!shows("dejong", "a") || shows("dejong", "h")) say("Peter de Jong shows the wrong controls: " + maps.dejong.join());
  if (!shows("clifford", "d") || shows("clifford", "h")) say("Clifford shows the wrong controls: " + maps.clifford.join());
  if (shows("popcorn", "a") || !shows("popcorn", "h")) say("Popcorn shows the wrong controls: " + maps.popcorn.join());
  if (shows("gingerbread", "a") || shows("gingerbread", "h") || !shows("gingerbread", "orbits")) say("Gingerbread man shows the wrong controls: " + maps.gingerbread.join());

  await page.click("#figures-tab");
  if (issues.length) issues.forEach((m) => problems.push(m));
  console.log(issues.length ? issues.join("\n") : "build522 OK");
}
