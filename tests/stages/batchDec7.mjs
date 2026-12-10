/* tests/stages/batchDec7.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- batchDec7).
   The 7 December batch (docs/CHECKLIST_dec7.md):
     - S38 a Line's Points, Size and Turn
     - S42 points on Circular Parabola, its Multi, Chords in Ellipse
       and Pursuit
     - S41 resizing a layer by a corner of its bounding box, and undo
     - S39 joining two points of one object: a loose Parabola corner,
       two of its arms crossing; the join follows a later drag
     - S13 no style.display outside ui/visibility.js
     - S14 #categories and #drawControls are index.html's own elements
   It starts and ends on the Figures tab.
   ------------------------------------------------------------ */

import fs   from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const title = "7 December batch";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("dec7 " + msg);
  const at = async (x, y) => page.evaluate(([x, y]) => {
    const c = window.drawCanvas, r = c.getBoundingClientRect();
    return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
  }, [x, y]);

  /* ---- S38 and S42: in the registry, no page needed beyond it ---- */
  const objects = await page.evaluate(() => {
    const make = (key) => {
      const e = window.drawRegistry[key];
      const inst = Object.create(e);
      inst.params = structuredClone(e.params);
      inst.init();
      inst.update(inst.params);
      return inst;
    };
    const line = make("drawLine");
    const steps0 = line.infrastructure()[0].steps;
    line.params.steps = 10; line.update(line.params);
    const steps1 = line.infrastructure()[0].steps;
    line.params.scale = 2; line.update(line.params);
    const doubled = [{ ...line.params.pt1 }, { ...line.params.pt2 }];
    line.params.rotate = 90; line.update(line.params);
    const turned = [{ ...line.params.pt1 }, { ...line.params.pt2 }];
    line.update(line.params);
    const again = [{ ...line.params.pt1 }, { ...line.params.pt2 }];
    line.init();
    const lines = {};
    for (const key of ["circularParabola", "circularParabolaMulti", "inEllipse", "regularPursuit"]) {
      const arms = make(key).infrastructure();
      lines[key] = { count: arms.length, points: arms[0]?.points?.length || (arms[0] ? arms[0].steps + 1 : 0) };   // a straight arm (a, b) has steps + 1 points
    }
    return { steps0, steps1, doubled, turned, again, rest: [line.params.scale, line.params.rotate], lines };
  });
  if (objects.steps0 !== 15 || objects.steps1 !== 10) say("S38 Points did not set the nails (a new Line has 16 points since 8 December): " + objects.steps0 + ", " + objects.steps1);
  const len = (e) => Math.hypot(e[1].x - e[0].x, e[1].y - e[0].y);
  if (Math.abs(len(objects.doubled) - 2 * Math.hypot(200, 200)) > 0.5) say("S38 Size 2 did not double the line: " + JSON.stringify(objects.doubled));
  if (JSON.stringify(objects.turned) !== JSON.stringify(objects.again)) say("S38 Turn moved the ends again on a second update");
  if (objects.rest[0] !== 1 || objects.rest[1] !== 0) say("S38 Size and Turn did not rest at 1 and 0 when opened");
  for (const [key, l] of Object.entries(objects.lines)) {
    if (!(l.count > 0 && l.points > 2)) say("S42 " + key + " has no lines for points: " + JSON.stringify(l));
  }

  /* ---- S41: resize by a corner, then undo ---- */
  await newFigure();
  await page.click("#figureInsert_drawLine");
  await page.waitForTimeout(500);
  const box = await page.evaluate(() => {
    const t = uiState.figures.tabs[uiState.figures.activeSubtab];
    return { b: t.instances[0].bounds, tr: { ...t.figure.layers[0].transform } };
  });
  const cx = (box.b.minX + box.b.maxX) / 2, cy = (box.b.minY + box.b.maxY) / 2;
  await page.mouse.click(...(await at(cx, cy)));
  await page.waitForTimeout(300);
  const corner = { x: box.b.maxX + 6, y: box.b.maxY + 6 };
  const far = { x: cx + (corner.x - cx) * 1.5, y: cy + (corner.y - cy) * 1.5 };
  await page.mouse.move(...(await at(corner.x, corner.y)));
  await page.mouse.down();
  await page.mouse.move(...(await at(far.x, far.y)), { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const sized = await page.evaluate(() => ({ ...uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers[0].transform }));
  if (!(Math.abs((sized.scale ?? 1) - 1.5) < 0.05)) say("S41 the corner drag did not make the layer 1.5 times the size: " + JSON.stringify(sized));
  await page.keyboard.press("Control+z");
  await page.waitForTimeout(300);
  const undone = await page.evaluate(() => ({ ...uiState.figures.tabs[uiState.figures.activeSubtab].figure.layers[0].transform }));
  if ((undone.scale ?? 1) !== 1) say("S41 Ctrl+Z did not undo the resize: " + JSON.stringify(undone));

  /* ---- S39: two points of one object ---- */
  await newFigure();
  const joined = await page.evaluate(async () => {
    const { insertLayer } = await import("/ui/figures/figureLayers.js");
    const { weldAtClick } = await import("/ui/figures/figureWelds.js");
    const { unmetWelds } = await import("/ui/figures/figureWeldModel.js");
    const { snapshotWeldMembers, propagateAfterChange } = await import("/ui/figures/figureWeldMove.js");
    const { redrawFigure } = await import("/ui/figures/figureDraw.js");
    const tab = uiState.figures.activeSubtab, t = uiState.figures.tabs[tab];
    const parabola = (l1a, l1b, l2a, l2b) => insertLayer(tab, "parabola", { params: { ...structuredClone(window.drawRegistry.parabola.params),
      line1_pt1: l1a, line1_pt2: l1b, line2_pt1: l2a, line2_pt2: l2b, points: [], steps: 20, truncate: 0, shorten: 0 } });
    parabola({ x: 100, y: 200 }, { x: 300, y: 200 }, { x: 300, y: 200 }, { x: 300, y: 350 });      // a loose corner
    const corner = weldAtClick(tab, 300, 200, 8).message;
    parabola({ x: 100, y: 500 }, { x: 500, y: 500 }, { x: 305, y: 400 }, { x: 305, y: 700 });      // arms crossing near (305, 500)
    const crossing = weldAtClick(tab, 305, 500, 8).message;
    const p = t.instances[1].params;
    const snap = snapshotWeldMembers(t.figure, 1);
    p.points[0] = { x: p.points[0].x, y: p.points[0].y + 40 };
    t.instances[1].update(p);
    redrawFigure(tab);
    propagateAfterChange(tab, 1, snap, 0);
    return { corner, crossing, welds: t.figure.welds.length, apart: unmetWelds(t.figure).size };
  });
  if (!/Corner joined/.test(joined.corner)) say("S39 a loose corner did not join: " + joined.corner);
  if (!/Joined: two points/.test(joined.crossing)) say("S39 two crossing arms of one Parabola did not join: " + joined.crossing);
  if (joined.welds !== 2) say("S39 expected two welds, found " + joined.welds);
  if (joined.apart !== 0) say("S39 the join did not follow a drag of the same Parabola");

  /* ---- S13 and S14: in the files ---- */
  const stray = [];
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, name.name);
      if (name.isDirectory()) walk(full);
      else if (name.name.endsWith(".js") && !full.endsWith(path.join("ui", "visibility.js"))) {
        fs.readFileSync(full, "utf8").split("\n").forEach((line, i) => {
          const code = line.trim();
          if (/\.style\.display\s*=/.test(code) && !code.startsWith("//") && !code.startsWith("*")) stray.push(path.relative(ROOT, full) + ":" + (i + 1));
        });
      }
    }
  };
  walk(path.join(ROOT, "ui"));
  if (stray.length) say("S13 style.display set outside ui/visibility.js: " + stray.join(", "));
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  if (!/<div id="categories"><\/div>/.test(html) || !/<div id="drawControls" class="draw-controls"><\/div>/.test(html)) say("S14 index.html does not declare #categories and #drawControls");

  const same = await page.evaluate(async () => {
    const declared = window.__dec7 = window.__dec7 || {};
    const now = document.getElementById("categories");
    const first = !declared.categories;
    if (first) declared.categories = now;
    return { found: !!now, inText: !!now && now.parentElement?.id === "text", same: declared.categories === now };
  });
  await page.locator("#subtabs button", { hasText: "Categories" }).first().click();
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => {
    const now = document.getElementById("categories");
    return { found: !!now, inText: !!now && now.parentElement?.id === "text", same: window.__dec7?.categories === now };
  });
  if (!after.found || !after.inText) say("S14 the Figures list is not in #text's #categories: " + JSON.stringify(after));
  if (same.found && !after.same) say("S14 #categories was rebuilt, not reused");

  for (const i of issues) problems.push("[batchDec7] " + i);
}
