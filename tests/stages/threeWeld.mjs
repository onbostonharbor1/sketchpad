/* tests/stages/threeWeld.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- threeWeld).
   Worklist item 1 (19 December): a weld of three objects (two templates and
   a line) stays together when only one template is unsealed and the
   line's midpoint is dragged. A template is just an organization when unsealed.
   Checks: no error, the weld's members stay on one spot, both templates move by
   the same amount. Starts and ends on the Figures tab.
   The two templates come from the stage's own file, fixtures/threeWeldTemplate.json,
   not from templates/: a saved template of Barry's changes when he saves it, or
   when its objects change (Build 515 took Spacing out of the Astroid, and the old
   test20.json then had its weld apart).
   ------------------------------------------------------------ */

export const title = "Three-object weld stays together after one template is unsealed (worklist item 1)";

import fs from "node:fs";
import { pickTemplate } from "./figurePickers.mjs";

const FIXTURE = new URL("./fixtures/threeWeldTemplate.json", import.meta.url);

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("threeWeld " + msg);

  await newFigure();
  // The page asks for templates/test/threeWeld.json, which is not on disk: the fixture answers.
  const asked = "**/templates/test/threeWeld.json";
  await page.route(asked, (route) => route.fulfill({ contentType: "application/json", body: fs.readFileSync(FIXTURE, "utf8") }));
  {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await pickTemplate(page, "tpl:test/threeWeld.json");
    await page.waitForTimeout(400);
    await page.click("#figureInsert_drawLine");          // the Line key (a picture since Build 503)
    await page.waitForTimeout(400);

    const toPage = (x, y) => page.evaluate(([x, y]) => {
      const c = window.drawCanvas, r = c.getBoundingClientRect();
      return [r.left + x * r.width / c.width, r.top + y * r.height / c.height];
    }, [x, y]);

    // Weld the line's end to the template's welded point (a right-click on it).
    const ring = await page.evaluate(async () => {
      const st = (await import("/ui/uiState.js")).uiState;
      const f = st.figures.tabs[st.figures.activeSubtab].figure;
      const p = f.points.find((q) => q.kind === "anchored" && q.layer === 1);
      return p ? { x: p.x, y: p.y } : null;
    });
    if (!ring) say("the template has no anchored point to weld to");
    else {
      const [a1, a2] = await toPage(200, 200), [b1, b2] = await toPage(ring.x, ring.y);
      await page.mouse.move(a1, a2); await page.mouse.down();
      await page.mouse.move(b1, b2, { steps: 15 }); await page.mouse.up();
      await page.waitForTimeout(300);
      await page.mouse.move(b1, b2); await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
      await page.waitForTimeout(300);

      // Unseal only the astroid (layer 0). The ellipse (layer 1) stays sealed.
      await page.evaluate(async () => {
        const st = (await import("/ui/uiState.js")).uiState;
        const f = st.figures.tabs[st.figures.activeSubtab].figure;
        f.layers[0].sealed = false;
      });
      await page.waitForTimeout(300);

      const readState = () => page.evaluate(async () => {
        const st = (await import("/ui/uiState.js")).uiState;
        const t = st.figures.tabs[st.figures.activeSubtab], f = t.figure;
        const weld = (f.welds || [])[0];
        const spots = weld ? weld.members.map((m) => {
          const p = f.points.find((q) => q.n === m.n);
          return p ? { x: p.x, y: p.y } : null;
        }) : [];
        const tr = (i) => f.layers[i].transform;
        return { spots, t0: { x: tr(0).tx, y: tr(0).ty }, t1: { x: tr(1).tx, y: tr(1).ty }, members: weld ? weld.members.length : 0 };
      });

      const before = await readState();
      if (before.members < 3) say("the weld has " + before.members + " members, expected 3");

      const mid = await page.evaluate(async () => {
        const st = (await import("/ui/uiState.js")).uiState;
        const t = st.figures.tabs[st.figures.activeSubtab];
        const q = t.instances[2].params.points[2];
        return [q.x, q.y];
      });
      const [e1, e2] = await toPage(mid[0], mid[1]), [g1, g2] = await toPage(mid[0] - 150, mid[1] + 40);
      await page.mouse.move(e1, e2); await page.mouse.down();
      await page.mouse.move(g1, g2, { steps: 15 }); await page.mouse.up();
      await page.waitForTimeout(400);

      const after = await readState();
      const apart = after.spots.some((s) => s && after.spots[0] && Math.hypot(s.x - after.spots[0].x, s.y - after.spots[0].y) > 1);
      if (apart) say("the weld's members are apart after the drag: " + JSON.stringify(after.spots));
      const d0 = { x: after.t0.x - before.t0.x, y: after.t0.y - before.t0.y };
      const d1 = { x: after.t1.x - before.t1.x, y: after.t1.y - before.t1.y };
      if (Math.hypot(d0.x - d1.x, d0.y - d1.y) > 1) say("the templates moved by different amounts: " + JSON.stringify({ d0, d1 }));
      if (Math.hypot(d0.x, d0.y) < 10) say("the templates did not move with the drag");
      if (errors.length) say("the drag raised: " + errors[0]);
    }
  }

  await page.unroute(asked);
  for (const i of issues) problems.push("[threeWeld] " + i);
}

// end threeWeld.mjs
