/* tests/stages/rectangleCorners.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- rectangleCorners).
   The Rectangle keeps four corner handles (10 December, fix 1):
     - dragging one corner moves only that corner; the corner opposite
       stays and the other two are worked out, so it stays a rectangle
     - Rotation turns all four about the middle and keeps the shape
     - Square makes the sides equal, whichever corner was dragged
     - an object made from saved corners that are already a rectangle
       does not move when updated
   Nothing here writes a repo file: the objects are made in the page.
   ------------------------------------------------------------ */

export const title = "Rectangle corners";

const close = (a, b) => Math.abs(a - b) < 1e-6;
// dot: zero when the corner at b is a right angle between a and c.
const dot = (a, b, c) => (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/* run: t is { page, problems } from the runner. */
export async function run({ page, problems }) {
  const issues = [];
  const say = (msg) => issues.push("rectangle " + msg);

  const result = await page.evaluate(async () => {
    const entry = window.drawRegistry.rectangle;
    const make = (points, rotate, square) => {
      const inst = Object.create(entry);
      inst.params = structuredClone(entry.params);
      inst.params.points = points.map((q) => ({ x: q.x, y: q.y }));
      inst.params.rotate = rotate;
      inst.params.square = square;
      inst.init();
      return inst;
    };
    const pts = (inst) => inst.params.points.map((q) => ({ x: q.x, y: q.y }));

    // 1. drag corner 1 at rotate 0: corner 3 stays, 0 and 2 are worked out
    const drag = make([{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }], 0, false);
    drag.params.points[1] = { x: 600, y: 300 };
    drag.update(drag.params);
    const afterDrag = pts(drag);

    // 2. rotate by 30 degrees: all four turn, the shape is kept
    const rot = make([{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }], 0, false);
    const before = pts(rot);
    rot.params.rotate = 30;
    rot.update(rot.params);
    const turned = pts(rot);

    // 3. square on, with corner 2 dragged: the sides come out equal
    const sq = make([{ x: 250, y: 250 }, { x: 550, y: 250 }, { x: 550, y: 430 }, { x: 250, y: 430 }], 0, false);
    sq.params.square = true;
    sq.update(sq.params);
    const squared = pts(sq);
    sq.params.points[2] = { x: 700, y: 480 };
    sq.update(sq.params);
    const squaredDrag = pts(sq);

    // 4. a saved rectangle that is already right: update leaves it alone
    const still = make(turned, 30, false);
    still.update(still.params);
    const stillAfter = pts(still);

    return { afterDrag, before, turned, squared, squaredDrag, stillAfter };
  });

  const d = result.afterDrag;
  if (!close(d[0].x, 250) || !close(d[0].y, 300) || !close(d[1].x, 600) || !close(d[1].y, 300)
      || !close(d[2].x, 600) || !close(d[2].y, 430) || !close(d[3].x, 250) || !close(d[3].y, 430)) {
    say("drag: dragging corner 1 should move corners 0 and 2 to make a rectangle: " + JSON.stringify(d));
  }

  const isRect = (c) => close(dot(c[0], c[1], c[2]), 0) && close(dot(c[1], c[2], c[3]), 0) && close(dot(c[2], c[3], c[0]), 0);
  if (!isRect(result.afterDrag)) say("drag: corners are not a rectangle after a drag");

  // rotation: all four turned about the middle, sides keep their lengths
  const mid = (c) => ({ x: (c[0].x + c[2].x) / 2, y: (c[0].y + c[2].y) / 2 });
  const m0 = mid(result.before), m1 = mid(result.turned);
  if (!close(m0.x, m1.x) || !close(m0.y, m1.y)) say("rotate: the middle should stay put: " + JSON.stringify([m0, m1]));
  if (!isRect(result.turned) || !close(len(result.turned[0], result.turned[1]), len(result.before[0], result.before[1]))) {
    say("rotate: the rectangle should turn, keeping its shape: " + JSON.stringify(result.turned));
  }

  const s = result.squared;
  if (!close(len(s[0], s[1]), len(s[0], s[3])) || !isRect(s)) say("square: the sides should come out equal: " + JSON.stringify(s));
  const sd = result.squaredDrag;
  if (!close(len(sd[0], sd[1]), len(sd[0], sd[3])) || !isRect(sd)) say("square: dragging a corner should keep the sides equal: " + JSON.stringify(sd));

  const still = result.stillAfter, turned = result.turned;
  if (still.some((q, i) => !close(q.x, turned[i].x) || !close(q.y, turned[i].y))) {
    say("saved: a rectangle that is already right should not move on update: " + JSON.stringify(still));
  }

  for (const i of issues) problems.push("[" + title + "] " + i);
}
