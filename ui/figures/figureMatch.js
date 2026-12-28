/* figureMatch.js
   ============================================================
   Figures Tab -- Match step points (28 December, item 230)
   ============================================================
   Role:
     A stitch line of one layer (say a Parabola's line) is welded at both ends to nails of one straight line of
     another layer (a border edge, an inner star's arm). The stitches meet that other line only where the two lines
     have nails at the same places. This file makes them have: it sets the layer's Steps so that its nails fall on
     the other line's nails one to one, and it checks whether that is so.

   The rule: nails sit at i / steps along a straight line. If the line runs from the other line's nail k1 to its nail
   k2, its nails coincide with the other line's nails one to one when its Steps is |k2 - k1|. Nothing moves: the welded
   ends stay where they are, and only the layer's Steps changes. (Chain Steps is not used: it would carry the new Steps
   to the layers welded to this one and undo the match.)

   What counts as "welded at both ends to one straight line": both ends of the line (t = 0 and t = 1) are on a weld,
   and one other layer has a straight line (a, b, steps) that has a nail at each end's spot, within EPS. Everything
   is worked out from where the points are, not from how the weld was made, so a weld made by dropping a handle and one
   made by a right-click are treated alike.

   What is refused, each with a sentence: a locked layer; a line with an end not welded to another layer; ends welded to
   different layers, or not on nails of one straight line (a ring or curve has nails on an arc); both ends on the same
   nail; a layer whose Steps does not decide the line's nail count; a count outside the layer's Steps range. A match
   that leaves the layer's other line out of step is still made, and the note says which line and by how much.

   Exports:
     analyzeArm(tabState, layerIndex, arm)     what one line is welded to, and the Steps that would match it
     matchMenuItems(tabId, figure, layerIndex) the Match items for the Layer menu
     matchStepPoints(tabId, layerIndex, armId) set the Steps; returns true when it matched
     checkMatches(tabId)                       look at every line in the figure; shows what is out of step
   ============================================================ */

import { uiState } from "/ui/uiState.js";
import { showNotice } from "/ui/notice.js";
import { armsOf, armPoint } from "./figurePoints.js";
import { EPS, weldOf } from "./figureWeldModel.js";
import { snapshotWeldMembers, propagateAfterChange } from "./figureWeldMove.js";
import { redrawFigure } from "./figureDraw.js";
import { rememberForUndo } from "./figureUndo.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { layerLabel } from "./figureModel.js";
import { stepsRange, takesSteps } from "./figureChain.js";

const MAX_LINES_SHOWN = 8;      // lines named in the check's note; the rest are counted


/* straightArms: the straight lines (a, b, steps) of an instance, in order. A ring or curve (an explicit points list)
   is left out. */
function straightArms(instance) {
  return armsOf(instance).filter((arm) => arm.a && arm.b);
} // end straightArms


/* armName: "line 1", "line 2"... : the place of the arm among the layer's straight lines. */
function armName(instance, arm) {
  return "line " + (straightArms(instance).findIndex((x) => x.id === arm.id) + 1);
} // end armName


/* ends: the canvas spots of an arm's two ends. */
function ends(arm, transform) {
  return [armPoint(arm, 0, transform), armPoint(arm, 1, transform)];
} // end ends


/* nailAt: the number of the nail of straight arm tArm that lies on spot P (within EPS), or null. */
function nailAt(tArm, transform, P) {
  const [A, B] = ends(tArm, transform);
  const vx = B.x - A.x, vy = B.y - A.y;
  const len = Math.hypot(vx, vy);
  if (len < EPS || !(tArm.steps > 0)) return null;
  const t = ((P.x - A.x) * vx + (P.y - A.y) * vy) / (len * len);
  const across = Math.abs((P.x - A.x) * vy - (P.y - A.y) * vx) / len;
  if (across > EPS) return null;
  const exact = t * tArm.steps;
  const nail = Math.round(exact);
  if (Math.abs(exact - nail) * len / tArm.steps > EPS) return null;
  if (nail < tArm.from - 1e-9 || nail > tArm.to + 1e-9) return null;
  return nail;
} // end nailAt


/* weldedLayersAt: the layers (other than layerIndex) that have a point welded to a point of layerIndex at spot P. */
function weldedLayersAt(figure, layerIndex, P) {
  const found = new Set();
  for (const p of figure.points) {
    if (p.layer !== layerIndex || Math.hypot(p.x - P.x, p.y - P.y) > EPS) continue;
    const weld = weldOf(figure, p.n);
    if (!weld) continue;
    for (const m of weld.members) if (m.layer !== layerIndex) found.add(m.layer);
  }
  return found;
} // end weldedLayersAt


/* ------------------------------------------------------------
   analyzeArm(tabState, layerIndex, arm)
   Returns { status, why, target, k1, k2, required, current, matches, touched }
     status   "ok": welded at both ends to nails of one straight line, and the Steps that matches is `required`
              "none": no end of this line is welded to another layer (nothing to match)
              "partial": one end only is welded to another layer
              "elsewhere": both ends are welded, but not to nails of one straight line of one layer
              "samenail": both ends are on the same nail
              "curved": the line is a ring or curve
     why      a sentence for the person, for every status but "ok" and "none"
     target   { layer, arm } for "ok"; k1, k2 the nails of the target at the line's start and end
     touched  true when some end is welded to another layer (the Match items are shown for such lines)
   ------------------------------------------------------------ */
export function analyzeArm(tabState, layerIndex, arm) {
  const figure = tabState.figure;
  if (!arm.a || !arm.b) return { status: "curved", why: "This line is a ring or curve; its nails are on an arc, so a straight line cannot match them.", touched: false };
  const transform = figure.layers[layerIndex]?.transform || null;
  const [A, B] = ends(arm, transform);
  const atA = weldedLayersAt(figure, layerIndex, A);
  const atB = weldedLayersAt(figure, layerIndex, B);
  const touched = atA.size > 0 || atB.size > 0;
  if (!touched) return { status: "none", why: "Neither end of this line is welded to another layer.", touched };
  if (atA.size === 0 || atB.size === 0) {
    return { status: "partial", touched, why: "Only one end of this line is welded to another layer. Weld both ends to nails of one line." };
  }
  let sameNail = false;
  for (const T of atA) {
    if (!atB.has(T)) continue;
    const tTransform = figure.layers[T]?.transform || null;
    for (const tArm of straightArms(tabState.instances[T])) {
      const k1 = nailAt(tArm, tTransform, A);
      const k2 = nailAt(tArm, tTransform, B);
      if (k1 === null || k2 === null) continue;
      if (k1 === k2) { sameNail = true; continue; }
      const required = Math.abs(k2 - k1);
      return { status: "ok", touched, target: { layer: T, arm: tArm.id }, k1, k2, required, current: arm.steps, matches: arm.steps === required };
    }
  }
  if (sameNail) return { status: "samenail", touched, why: "Both ends of this line are welded to the same nail." };
  return { status: "elsewhere", touched,
           why: "The two ends are not welded to nails of one straight line of one layer (different layers, or not on nails)." };
} // end analyzeArm


/* nailGap: the largest distance between a nail of the line (from..to) and the target line's nail it should land on,
   in canvas pixels. Used to check the result, not just that Steps changed. Null when the line is not "ok". */
function nailGap(tabState, layerIndex, arm, info) {
  const figure = tabState.figure;
  const transform  = figure.layers[layerIndex]?.transform || null;
  const [A, B] = ends(arm, transform);
  const tInstance = tabState.instances[info.target.layer];
  const tArm = straightArms(tInstance).find((x) => x.id === info.target.arm);
  if (!tArm) return null;
  const tTransform = figure.layers[info.target.layer]?.transform || null;
  let worst = 0;
  for (let j = arm.from; j <= arm.to; j++) {
    const t = j / arm.steps;
    const mine = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
    const k = info.k1 + (info.k2 - info.k1) * t;                          // the nail it should land on
    const theirs = armPoint(tArm, k / tArm.steps, tTransform);
    worst = Math.max(worst, Math.hypot(mine.x - theirs.x, mine.y - theirs.y));
  }
  return worst;
} // end nailGap


/* canMatch: why a layer cannot be matched, or "" when it can. */
function whyNot(figure, layerIndex) {
  const layer = figure.layers[layerIndex];
  if (!layer || layer.deleted) return "No layer chosen.";
  if (layer.locked) return "This layer is locked.";
  if (!takesSteps(layer)) return "Only a stitch layer with a Steps control can be matched.";
  return "";
} // end whyNot


/* ------------------------------------------------------------
   matchMenuItems(tabId, figure, layerIndex)
   The Layer menu's items: one per straight line of the layer that has an end welded to another layer, or one greyed
   item that says what to do first.
   ------------------------------------------------------------ */
export function matchMenuItems(tabId, figure, layerIndex) {
  const tabState = uiState.figures.tabs[tabId];
  const instance = tabState?.instances?.[layerIndex];
  const blocked = whyNot(figure, layerIndex);
  const waiting = { label: "Match step points", disabled: true,
                    tooltip: blocked || "Weld both ends of one of this layer's lines to nails of one line of another layer first. The Steps that match its nails to that line's nails is then set." };
  if (!instance || blocked) return [waiting];
  const items = [];
  for (const arm of straightArms(instance)) {
    const info = analyzeArm(tabState, layerIndex, arm);
    if (!info.touched) continue;
    const name = armName(instance, arm);
    if (info.status !== "ok") {
      items.push({ label: "Match step points · " + name, disabled: true, tooltip: info.why });
    } else if (info.matches) {
      items.push({ label: "✓ Matches · " + name + " · Steps " + info.required, disabled: true,
                   tooltip: "Every nail of this line is on a nail of the line it is welded to." });
    } else {
      items.push({ label: "Match step points · " + name + " → Steps " + info.required,
                   tooltip: "Sets Steps to " + info.required + " (now " + info.current + ") so each nail of this line lands on a nail of Layer " +
                            layerLabel(figure, info.target.layer) + "'s line. Nothing moves.",
                   onClick: () => matchStepPoints(tabId, layerIndex, arm.id) });
    }
  }
  return items.length ? items : [waiting];
} // end matchMenuItems


/* ------------------------------------------------------------
   matchStepPoints(tabId, layerIndex, armId)
   Sets the layer's Steps to the number that matches the line (see the header). One undo step. Returns true when the
   line's nails now land on the target's nails.
   ------------------------------------------------------------ */
export function matchStepPoints(tabId, layerIndex, armId) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState?.figure;
  if (!figure) return false;
  const refuse = (text) => { showNotice(text); return false; };

  const blocked = whyNot(figure, layerIndex);
  if (blocked) return refuse(blocked);
  const instance = tabState.instances[layerIndex];
  const arm = straightArms(instance).find((x) => x.id === armId);
  if (!arm) return refuse("That line is not there any more.");
  const info = analyzeArm(tabState, layerIndex, arm);
  if (info.status !== "ok") return refuse(info.why || "Weld both ends of this line to nails of one line first.");
  const name = armName(instance, arm);
  if (info.matches) { showNotice("This line already matches: Steps " + info.required + ".", "news"); return true; }

  const range = stepsRange(instance);
  if (info.required < range.min || info.required > range.max) {
    return refuse("The nails run from " + info.k1 + " to " + info.k2 + ", which needs Steps " + info.required + ", but this layer allows only " + range.min + " to " + range.max + ".");
  }

  rememberForUndo(tabId);
  const layer = figure.layers[layerIndex];
  const oldSteps = layer.params.steps;
  const setSteps = (value) => {
    layer.params.steps = value;
    const instanceParams = instance.params;
    if (instanceParams && instanceParams !== layer.params) instanceParams.steps = value;
  };
  const before = snapshotWeldMembers(figure, [layerIndex]);
  setSteps(info.required);
  redrawFigure(tabId);
  propagateAfterChange(tabId, layerIndex, before);
  renderLayerPanel(tabId);

  // Check the result the way it is meant: each nail on a nail, not just that Steps changed.
  const freshArm = straightArms(tabState.instances[layerIndex]).find((x) => x.id === armId);
  const fresh = freshArm ? analyzeArm(tabState, layerIndex, freshArm) : null;
  const gap = fresh && fresh.status === "ok" ? nailGap(tabState, layerIndex, freshArm, fresh) : null;
  if (!fresh || fresh.status !== "ok" || freshArm.steps !== info.required || gap === null || gap > EPS) {
    setSteps(oldSteps);                                           // not what was meant: put it back
    redrawFigure(tabId);
    propagateAfterChange(tabId, layerIndex, snapshotWeldMembers(figure, [layerIndex]));
    renderLayerPanel(tabId);
    return refuse("Steps " + info.required + " did not put the nails of " + name + " on the other line's nails (this object's line does not follow its Steps), so Steps is back at " + oldSteps + ".");
  }

  const notes = ["Layer " + layerLabel(figure, layerIndex) + " " + name + ": Steps " + oldSteps + " to " + info.required + "; each nail is on a nail of Layer " +
                 layerLabel(figure, info.target.layer) + " (largest gap " + gap.toFixed(2) + " px)."];
  for (const other of straightArms(tabState.instances[layerIndex])) {
    if (other.id === armId) continue;
    const o = analyzeArm(tabState, layerIndex, other);
    if (o.status === "ok" && !o.matches) {
      notes.push(armName(tabState.instances[layerIndex], other).replace(/^l/, "L") + " of this layer has now " + (other.steps + 1) + " nails against " + (o.required + 1) +
                 " on the line it is welded to (it needs Steps " + o.required + "). Both lines share one Steps, so one of them cannot match unless their targets have the same count.");
    }
  }
  const innerWelds = figure.points.filter((p) => p.layer === layerIndex && p.kind === "anchored" && p.f > 1e-9 && p.f < 1 - 1e-9 && weldOf(figure, p.n)).length;
  if (innerWelds) notes.push(innerWelds + " other welded point" + (innerWelds === 1 ? "" : "s") + " on this layer's lines kept " + (innerWelds === 1 ? "its" : "their") + " fraction along the line, so check " + (innerWelds === 1 ? "it" : "them") + ".");
  if (figure.chainSteps) notes.push("Chain Steps is ticked; it was not used for this.");
  showNotice(notes.join(" "), "news");
  return true;

} // end matchStepPoints


/* ------------------------------------------------------------
   checkMatches(tabId)
   Looks at every stitch line in the figure that is welded at both ends to one other layer, and names the ones whose
   nails do not land on the other line's nails.
   ------------------------------------------------------------ */
export function checkMatches(tabId) {
  const tabState = uiState.figures.tabs[tabId];
  const figure = tabState?.figure;
  if (!figure) return;
  let matched = 0;
  const problems = [];
  figure.layers.forEach((layer, i) => {
    if (!layer || layer.deleted || !takesSteps(layer) || !tabState.instances[i]) return;
    for (const arm of straightArms(tabState.instances[i])) {
      const info = analyzeArm(tabState, i, arm);
      const name = "Layer " + layerLabel(figure, i) + " " + armName(tabState.instances[i], arm);
      if (info.status === "ok") {
        if (info.matches) matched++;
        else problems.push(name + " has Steps " + info.current + " but needs " + info.required + " (welded to Layer " + layerLabel(figure, info.target.layer) + ", nails " + info.k1 + " to " + info.k2 + ").");
      } else if (info.status === "elsewhere" || info.status === "samenail") {
        problems.push(name + ": " + info.why);
      }
    }
  });
  if (!problems.length) {
    showNotice(matched ? (matched === 1 ? "The 1 welded line matches" : "All " + matched + " welded lines match") + " nail for nail." : "No line has both ends welded to another layer's line.", "news");
    return;
  }
  const shown = problems.slice(0, MAX_LINES_SHOWN);
  if (problems.length > shown.length) shown.push("And " + (problems.length - shown.length) + " more.");
  showNotice(matched + " matched, " + problems.length + " not. " + shown.join(" "));
} // end checkMatches
