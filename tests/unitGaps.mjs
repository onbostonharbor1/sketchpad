// tests/unitGaps.mjs
// ============================================================
// Unit tests for functions that no other test ran (29 December 2026, Build 649). Found by the coverage run
// (npm run test:coverage-report): the weld model's place, key and "apart" functions, the Fourier shapers, the
// point-set helpers in shapers.js, and the layer naming and numbering in figureModel.js. Pure Node: no browser,
// no servers. Each case states the property it checks.
//   npm run test:units
// ============================================================

import assert from "node:assert/strict";
import { flattenMenuItems, matchCommands } from "../ui/commandMatch.js";
import { createEmptyFigure, checkFigureFormat, outputsNails, groupOf, isTemplateLayer, nextTemplateLetter, layerLabel, layerName,
         nextUntitledName, nextFigureTabId, newLayerFields, snapshotOfFigure, hasUnsavedChanges, rootFigureOf } from "../ui/figures/figureModel.js";
import { createOrJoinWeld, removeFromWeld, weldPlace, weldKey, weldIsMet, apartPoints, newlyApart } from "../ui/figures/figureWeldModel.js";
import { findIntersections } from "../draw/intersections.js";
import { resampled, movedCorner, centreOfPoints, turnedAboutMiddle, fourierTerms, fourierFiltered, fourierSmoothed } from "../draw/shapers.js";

const cases = [];
const test = (name, fn) => cases.push({ name, fn });
const near = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) <= tolerance, a + " is not within " + tolerance + " of " + b);

// A figure with numbered points: p(n, layer, x, y).
function figureWith(spots) {
  const figure = createEmptyFigure("units");
  for (const [n, layer, x, y] of spots) figure.points.push({ n, layer, x, y });
  return figure;
}

// ---- command search (newGUI) -----------------------------------------------------------------------------------

test("command search: pull-offs are flattened with their path, and typed words must all match", () => {
  const items = [
    { heading: "Welds" },
    { label: "Show welds", onClick: () => 1 },
    { label: "Insert Object", submenu: [{ label: "Circle", onClick: () => 2 }, { label: "Line", disabled: true }] },
    { label: "Save", onClick: () => 3 }
  ];
  const flat = flattenMenuItems(items);
  assert.deepEqual(flat.map((c) => (c.path ? c.path + " > " : "") + c.label), ["Show welds", "Insert Object > Circle", "Insert Object > Line", "Save"]);
  assert.equal(matchCommands(flat, "ins li")[0].label, "Line");
  assert.equal(matchCommands(flat, "SHOW")[0].label, "Show welds");
  const all = matchCommands(flat, "");
  assert.equal(all.length, 4);
  assert.equal(all[all.length - 1].disabled, true);
});

// ---- the weld model --------------------------------------------------------------------------------------------

test("weldPlace is the first member's spot, and null when that point is gone", () => {
  const figure = figureWith([[1, 0, 10, 20], [2, 1, 10, 20]]);
  const weld = createOrJoinWeld(figure, 1, 2);
  assert.deepEqual(weldPlace(figure, weld), { x: 10, y: 20 });
  figure.points = figure.points.filter((p) => p.n !== 1);
  assert.equal(weldPlace(figure, weld), null);
});

test("weldKey is the member numbers in number order, not text order", () => {
  assert.equal(weldKey({ members: [{ layer: 0, n: 10 }, { layer: 1, n: 9 }, { layer: 2, n: 3 }] }), "3,9,10");
});

test("apartPoints lists the points of welds that are apart, and nothing for welds that are met", () => {
  const figure = figureWith([[1, 0, 0, 0], [2, 1, 0, 0], [3, 0, 50, 0], [4, 1, 90, 0]]);
  createOrJoinWeld(figure, 1, 2);
  createOrJoinWeld(figure, 3, 4);
  assert.deepEqual([...apartPoints(figure)].sort(), [3, 4]);
  figure.points.find((p) => p.n === 4).x = 50;
  assert.equal(apartPoints(figure).size, 0);
});

test("newlyApart blames a weld that came apart now, but not one that was already apart", () => {
  const figure = figureWith([[1, 0, 0, 0], [2, 1, 0, 0], [3, 0, 50, 0], [4, 1, 50, 0]]);
  createOrJoinWeld(figure, 1, 2);
  createOrJoinWeld(figure, 3, 4);
  const before = apartPoints(figure);
  assert.equal(newlyApart(figure, before), false);
  figure.points.find((p) => p.n === 4).x = 80;                  // the second weld comes apart now
  assert.equal(newlyApart(figure, before), true);
  const already = apartPoints(figure);                          // taken with it still apart
  assert.equal(newlyApart(figure, already), false);
  // Welds are matched by their points' numbers, not as objects: a copy of the welds (a put-back try) is the same.
  figure.welds = structuredClone(figure.welds);
  assert.equal(newlyApart(figure, already), false);
});

test("removeFromWeld takes one member out of three, and dissolves a pair with its last point", () => {
  const figure = figureWith([[1, 0, 0, 0], [2, 1, 0, 0], [3, 2, 0, 0]]);
  createOrJoinWeld(figure, 1, 2);
  createOrJoinWeld(figure, 2, 3);
  assert.equal(figure.welds.length, 1);
  assert.equal(removeFromWeld(figure, 3), true);
  assert.deepEqual(figure.welds[0].members.map((m) => m.n), [1, 2]);
  assert.equal(removeFromWeld(figure, 1), true);
  assert.equal(figure.welds.length, 0, "a weld with one member is gone");
  assert.equal(figure.points.some((p) => p.n === 2), false, "its last point went with it");
  assert.equal(removeFromWeld(figure, 99), false);
});

test("weldIsMet is false for a weld with a point missing or fewer than two members", () => {
  const figure = figureWith([[1, 0, 0, 0], [2, 1, 0, 0]]);
  const weld = createOrJoinWeld(figure, 1, 2);
  assert.equal(weldIsMet(figure, weld), true);
  figure.points.pop();
  assert.equal(weldIsMet(figure, weld), false);
  assert.equal(weldIsMet(figure, { members: [{ layer: 0, n: 1 }] }), false);
});

// ---- point-set helpers and the Fourier shapers -----------------------------------------------------------------

test("movedCorner is the first point that moved, and -1 when none did", () => {
  const seen = [{ x: 0, y: 0 }, { x: 5, y: 5 }, { x: 9, y: 9 }];
  assert.equal(movedCorner(seen.map((p) => ({ ...p })), seen), -1);
  const dragged = seen.map((p) => ({ ...p }));
  dragged[1].x += 3;
  dragged[2].y += 3;
  assert.equal(movedCorner(dragged, seen), 1);
  assert.equal(movedCorner([...seen.map((p) => ({ ...p })), { x: 100, y: 100 }], seen), -1, "points beyond what was seen are not a drag");
});

test("centreOfPoints is the mean, and (0, 0) for none", () => {
  assert.deepEqual(centreOfPoints([{ x: 0, y: 0 }, { x: 4, y: 2 }, { x: 8, y: 4 }]), { x: 4, y: 2 });
  assert.deepEqual(centreOfPoints([]), { x: 0, y: 0 });
});

test("turnedAboutMiddle: half a turn swaps a line's ends; the middle stays", () => {
  const line = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
  const turned = turnedAboutMiddle(line, 180);
  near(turned[0].x, 10);
  near(turned[0].y, 0);
  near(turned[1].x, 0);
  near(turned[1].y, 0);
  const quarter = turnedAboutMiddle(line, 90);
  near(quarter[0].x, 5);
  near(Math.abs(quarter[0].y), 5);
});

// A loop of n points on a circle: the centre, radius r.
function circle(n, cx, cy, r) {
  return Array.from({ length: n }, (_, k) => ({ x: cx + r * Math.cos(2 * Math.PI * k / n), y: cy + r * Math.sin(2 * Math.PI * k / n) }));
}

test("fourierTerms of a circle: the centre at frequency 0, the radius at frequency 1, nothing else", () => {
  const terms = fourierTerms(circle(8, 10, 20, 5), 3, 0);
  const at = (f) => terms.find((t) => t.freq === f);
  near(at(0).re, 10);
  near(at(0).im, 20);
  near(at(1).re, 5);
  near(at(1).im, 0);
  for (const f of [-3, -2, -1, 2, 3]) near(Math.hypot(at(f).re, at(f).im), 0, 1e-9);
  assert.equal(fourierTerms([], 8).length, 0);
  assert.ok(!fourierTerms(circle(8, 0, 0, 1), 3, 1).some((t) => t.freq === 0), "from 1 leaves the centre out");
});

test("fourierSmoothed with every harmonic gives an odd-sized loop back; keep 1 leaves only the first harmonic", () => {
  const rough = [{ x: 0, y: 0 }, { x: 9, y: 1 }, { x: 14, y: 8 }, { x: 6, y: 15 }, { x: -2, y: 11 }, { x: -5, y: 4 }, { x: 3, y: -6 }];
  const back = fourierSmoothed(rough, 50);
  rough.forEach((p, i) => { near(back[i].x, p.x, 1e-9); near(back[i].y, p.y, 1e-9); });
  const smooth = fourierSmoothed(rough, 1);
  // Keep 1 is an ellipse about the loop's centre: no harmonic above the first is left in it.
  for (const t of fourierTerms(smooth, 3, 2)) near(Math.hypot(t.re, t.im), 0, 1e-9);
  assert.equal(smooth.length, rough.length);
});

test("fourierFiltered: a high-pass leaves no centre; fewer than 3 points come back unchanged", () => {
  const rough = [{ x: 0, y: 0 }, { x: 9, y: 1 }, { x: 14, y: 8 }, { x: 6, y: 15 }, { x: -2, y: 11 }, { x: -5, y: 4 }, { x: 3, y: -6 }];
  const fine = fourierFiltered(rough, 1, 3);
  const c = centreOfPoints(fine);
  near(c.x, 0, 1e-9);
  near(c.y, 0, 1e-9);
  const two = [{ x: 1, y: 1 }, { x: 2, y: 2 }];
  assert.deepEqual(fourierFiltered(two, 0, 8), two);
});

// ---- layer naming and numbering ---------------------------------------------------------------------------------

test("groupOf is the layer alone without a group, and the group's live layers with one", () => {
  const figure = createEmptyFigure("g");
  figure.layers = [{ id: "a" }, { id: "b", group: "G" }, { id: "c", group: "G" }, { id: "d", group: "G", deleted: true }, { id: "e" }];
  assert.deepEqual(groupOf(figure, 0), [0]);
  assert.deepEqual(groupOf(figure, 1), [1, 2]);
  assert.deepEqual(groupOf(figure, 4), [4]);
});

test("template letters run a, b, ... z, aa, and a deleted layer's letter is free again", () => {
  const figure = createEmptyFigure("t");
  assert.equal(nextTemplateLetter(figure), "a");
  figure.layers = [{ role: "guide", letter: "a" }, { role: "template", letter: "b" }, { role: "stitch" }];
  assert.equal(nextTemplateLetter(figure), "c");
  figure.layers[0].deleted = true;
  assert.equal(nextTemplateLetter(figure), "a");
  figure.layers = Array.from({ length: 26 }, (_, k) => ({ role: "guide", letter: String.fromCharCode(97 + k) }));
  assert.equal(nextTemplateLetter(figure), "aa");
  figure.layers.push({ role: "guide", letter: "aa" });
  assert.equal(nextTemplateLetter(figure), "ab");
});

test("layerLabel is the letter for a template and the 1-based number for the rest", () => {
  const figure = createEmptyFigure("l");
  figure.layers = [{ role: "stitch" }, { role: "guide", letter: "a" }, { role: "guide" }];
  assert.equal(layerLabel(figure, 0), "1");
  assert.equal(layerLabel(figure, 1), "a");
  assert.equal(layerLabel(figure, 2), "3", "a template with no letter yet is numbered");
  assert.equal(isTemplateLayer(figure.layers[1]), true);
  assert.equal(isTemplateLayer(null), false);
});

test("layerName prefers its own name, then the container's figure, group, title, the object's name, then the key", () => {
  globalThis.window = { drawRegistry: { parabola: { name: "Parabola" } } };
  const figure = createEmptyFigure("n");
  figure.layers = [
    { id: "parabola", name: "Mine", figure: { name: "F" }, groupName: "G", params: { title: "T" } },
    { id: "parabola", figure: { name: "F" }, groupName: "G", params: { title: "T" } },
    { id: "parabola", groupName: "G", params: { title: "T" } },
    { id: "parabola", params: { title: "T" } },
    { id: "parabola", params: {} },
    { id: "unknownKey", params: {} }
  ];
  assert.deepEqual(figure.layers.map((l, i) => layerName(figure, i)), ["Mine", "F", "G", "T", "Parabola", "unknownKey"]);
  delete globalThis.window;
});

test("nextUntitledName takes the smallest number not in use; nextFigureTabId never repeats an id", () => {
  const tabs = { "tab-categories": {}, a: { figure: { name: "Untitled 1" } }, b: { figure: { name: "Untitled 3" } } };
  assert.equal(nextUntitledName(tabs), "Untitled 2");
  const state = { tabs: { "tab-figure-4": {} } };
  assert.equal(nextFigureTabId(state), "tab-figure-5");
  delete state.tabs["tab-figure-5"];
  assert.equal(nextFigureTabId(state), "tab-figure-6", "a closed tab's id is not given out again");
});

test("newLayerFields numbers the layer from its position and takes the object's version", () => {
  const fields = newLayerFields(2, { version: 3 });
  assert.equal(fields.lid, "L3");
  assert.equal(fields.objectVersion, 3);
  assert.equal(newLayerFields(0, undefined).objectVersion, 1);
  assert.equal(fields.attachable, true);
  assert.equal(fields.sealed, false);
});

test("a figure's snapshot ignores which layer is active, and unsaved changes follow the snapshot", () => {
  const figure = createEmptyFigure("s");
  const tabState = { figure };
  assert.equal(hasUnsavedChanges(tabState), false, "an empty figure never saved has nothing to lose");
  figure.layers.push({ id: "drawLine", params: {} });
  assert.equal(hasUnsavedChanges(tabState), true, "a never-saved figure with a layer is unsaved");
  tabState.savedSnapshot = snapshotOfFigure(figure);
  assert.equal(hasUnsavedChanges(tabState), false);
  figure.activeLayer = 0;
  assert.equal(hasUnsavedChanges(tabState), false, "choosing a layer is not a change");
  figure.layers[0].params.x = 1;
  assert.equal(hasUnsavedChanges(tabState), true);
  assert.equal(rootFigureOf(tabState), figure);
  assert.equal(rootFigureOf(null), null);
});

test("outputsNails: only a live stitch layer that is in the output", () => {
  assert.equal(outputsNails({ role: "stitch" }), true);
  assert.equal(outputsNails({}), true, "no role means stitch");
  assert.equal(outputsNails(null), false);
  assert.equal(outputsNails({ role: "stitch", deleted: true }), false);
  assert.equal(outputsNails({ role: "stitch", designOnly: true }), false);
  assert.equal(outputsNails({ role: "guide" }), false);
  assert.equal(outputsNails({ role: "stitch", includeInOutput: false }), false);
});

// A layer that passes the format check, to build the cases below on.
function plainLayer(extra = {}) {
  return { id: "drawLine", lid: "L1", objectVersion: 1, role: "stitch", includeInOutput: true, visible: true,
           params: { points: [{ x: 0, y: 0 }, { x: 1, y: 2 }] }, transform: { angle: 0, tx: 0, ty: 0 }, ...extra };
}

test("the format check names an object that is not in the draw registry, only when a registry is there", () => {
  const figure = createEmptyFigure("r");
  figure.layers.push(plainLayer());
  figure.drawOrder = [0];
  assert.deepEqual(checkFigureFormat(figure), []);
  globalThis.window = { drawRegistry: {} };
  const missing = checkFigureFormat(figure);
  assert.ok(missing.some((m) => m.includes("not in the draw registry")), missing.join("; "));
  globalThis.window = { drawRegistry: { drawLine: {} } };
  assert.deepEqual(checkFigureFormat(figure), []);
  delete globalThis.window;
});

test("the format check accepts a sound wedge and refuses one that is not a sealed frame", () => {
  const wedge = () => plainLayer({
    id: undefined, kind: "container", sealed: true, weldTarget: "none", wedge: { slide: 0, ends: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }] },
    figure: { layers: [{ id: "regularPolygon", params: { sector: 0, numNodes: 5 } }] }, params: {}
  });
  const check = (layer) => {
    const figure = createEmptyFigure("w");
    figure.layers.push(layer);
    figure.drawOrder = [0];
    return checkFigureFormat(figure).filter((m) => m.includes("wedge"));
  };
  assert.deepEqual(check(wedge()), []);
  assert.equal(check({ ...wedge(), sealed: false }).length, 1, "not sealed");
  assert.equal(check({ ...wedge(), wedge: { slide: -1, ends: wedge().wedge.ends } }).length, 1, "a negative slide");
  assert.equal(check({ ...wedge(), figure: { layers: [{ id: "drawLine", params: { sector: 0, numNodes: 5 } }] } }).length, 1, "not a wedge object");
  assert.equal(check({ ...wedge(), figure: { layers: [{ id: "regularPolygon", params: { sector: 5, numNodes: 5 } }] } }).length, 1, "a sector past the last");
});

test("a near miss inside the near distance of a crossing is not listed on its own", () => {
  const paths = [
    [{ x: 0, y: 0 }, { x: 10, y: 0 }],
    [{ x: 5, y: -5 }, { x: 5, y: 5 }],
    [{ x: 5.4, y: 0.2 }, { x: 5.4, y: 3 }]
  ];
  const found = findIntersections(paths, { near: 1 });
  assert.equal(found.points.filter((p) => p.near).length, 0);
  assert.ok(found.points.length >= 1);
});

test("resampled: points that all coincide give the count of copies of that point", () => {
  const out = resampled([{ x: 1, y: 1 }, { x: 1, y: 1 }], 4);
  assert.equal(out.length, 4);
  assert.ok(out.every((p) => p.x === 1 && p.y === 1));
});

// ---- run ---------------------------------------------------------------------------------------------------------

let failed = 0;
for (const { name, fn } of cases) {
  try {
    fn();
  } catch (err) {
    failed++;
    console.log("FAIL " + name + "\n  " + String(err.message).split("\n")[0]);
  }
}
console.log(failed ? failed + " of " + cases.length + " unit tests failed." : cases.length + " unit tests passed.");
process.exit(failed ? 1 : 0);
