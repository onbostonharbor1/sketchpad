/* figureWeldModel.js
   ============================================================
   Figures Tab -- Weld Data (Phase 8)
   ============================================================
   Role:
     The weld groups themselves: find, join, remove. No drawing, no
     moving, no mouse. Moved here from figureWelds.js (2026-11-01),
     unchanged.

   Data (figure.welds, not yet saved -- Phase 10):
     figure.welds = [ { members: [ { layer, n }, ... ], how } ]
     how       optional: how the weld was made ("right-click", "handle drop", ...; see howWords in
               figureWeldNames.js). Welds made before 28 December have none.
     members   the points in the group, by their figure.points number.
     Whether a group is satisfied (its members still coincide) is not
     stored at all. drawWeldMarks() works it out on every draw and
     shows an unsatisfied group with a red mark instead of a black one.
     (An earlier version of this comment listed an "unsatisfied" field;
     the code never had one.)
     figure.welds does not exist until the first weld is made
     (createOrJoinWeld creates it), so readers write figure.welds || [].

   Exports:
     EPS
     pointByN(figure, n)
     weldOf(figure, n)
     createOrJoinWeld(figure, nA, nB)
     removeFromWeld(figure, n)
     weldPlace(figure, weld)
     weldIsMet(figure, weld)
     unmetWelds(figure)
     apartPoints(figure)
     newlyApart(figure, apartBefore)
     weldKey(weld)
   ============================================================ */

// Canvas pixels: "the same spot" and "didn't move". Shared by every weld file.
export const EPS = 0.5;


/* ------------------------------------------------------------
   pointByN(figure, n)
   ------------------------------------------------------------ */
/** pointByN: the figure's point with number n, or null.
 * @param {Figure} figure
 * @param {number} n
 * @returns {FigurePoint | null}
 */
export function pointByN(figure, n) {
  return figure.points.find((p) => p.n === n) || null;
} // end pointByN


/* ============================================================
   weldOf(figure, n)
   ------------------------------------------------------------
   The weld group point n belongs to, or null.
   ============================================================ */
/** @param {Figure} figure
 * @param {number} n
 * @returns {Weld | null}
 */
export function weldOf(figure, n) {
  const list = figure.welds || [];
  return list.find((w) => w.members.some((m) => m.n === n)) || null;
} // end weldOf


/* ------------------------------------------------------------
   createOrJoinWeld(figure, nA, nB, how)
   Joins the two points into one weld group, merging their groups if
   each already had one. Does not check coincidence -- the callers
   (weldAtClick, weldHandleDrop in figureWelds.js) only call this once
   the two points are on the same spot. Returns the weld, or null when a
   point is missing or the weld would join two wedges.
   how (28 December, worklist item 232): a short code for how the weld was
   made, kept on a new weld as weld.how and shown by the Show welds panel
   (howWords, figureWeldNames.js). A point joining a weld already there
   leaves the weld's how as it was. "" or none: a weld with no how, which
   the panel calls unknown.
   ------------------------------------------------------------ */
/** @param {Figure} figure
 * @param {number} nA
 * @param {number} nB
 * @param {string} [how]
 * @returns {Weld | null}
 */
export function createOrJoinWeld(figure, nA, nB, how = "") {
  if (!figure.welds) figure.welds = [];
  const pa = pointByN(figure, nA);
  const pb = pointByN(figure, nB);
  if (!pa || !pb || nA === nB) return null;      // a point is not welded to itself
  // Two wedges are never welded (Barry, BA2), even where they meet, and not through a third layer:
  // refused when the weld would hold points of more than one wedge.
  const members = [pa, pb, ...(weldOf(figure, nA)?.members || []), ...(weldOf(figure, nB)?.members || [])];
  const wedgeLayers = new Set();
  for (const m of members) {
    if (figure.layers?.[m.layer]?.wedge) wedgeLayers.add(m.layer);
  }
  if (wedgeLayers.size > 1) return null;

  const wa = weldOf(figure, nA);
  const wb = weldOf(figure, nB);

  if (wa && wb) {
    if (wa === wb) return wa;
    wa.members.push(...wb.members);
    figure.welds = figure.welds.filter((w) => w !== wb);
    return wa;
  }
  if (wa) { wa.members.push({ layer: pb.layer, n: pb.n }); return wa; }
  if (wb) { wb.members.push({ layer: pa.layer, n: pa.n }); return wb; }

  /** @type {Weld} */
  const weld = { members: [
    { layer: pa.layer, n: pa.n },
    { layer: pb.layer, n: pb.n }
  ] };
  if (how) weld.how = how;
  figure.welds.push(weld);
  return weld;
} // end createOrJoinWeld


/* ============================================================
   removeFromWeld(figure, n)
   ------------------------------------------------------------
   Drops point n out of its weld group, dissolving the group if that
   leaves fewer than two members. True if n was welded. Also called
   (figurePoints.js) whenever a point disappears for some other reason
   -- deleted, its layer deleted, or its arm gone -- since a vanished
   member leaves its weld the same way. When a weld dissolves, its last
   point goes too (Phase A4): it was a weld's point, not a green point
   anyone put there, and leaving it would scatter green points about.
   ============================================================ */
/** @param {Figure} figure
 * @param {number} n
 * @returns {boolean}
 */
export function removeFromWeld(figure, n) {
  const weld = weldOf(figure, n);
  if (!weld) return false;
  weld.members = weld.members.filter((m) => m.n !== n);
  if (weld.members.length < 2) {
    figure.welds = (figure.welds || []).filter((w) => w !== weld);
    const lone = new Set(weld.members.map((m) => m.n));
    figure.points = figure.points.filter((p) => !lone.has(p.n));
  }
  return true;
} // end removeFromWeld


/* ============================================================
   weldPlace(figure, weld) / weldIsMet(figure, weld) / unmetWelds(figure)
   ------------------------------------------------------------
   Phase A4. weldPlace: where the weld is drawn, its first member's
   spot ({ x, y }, or null if that point has gone). weldIsMet: true
   when every member is on the same spot (within the solver tolerance). unmetWelds: the
   welds that are not, as a Set, so a move can tell whether it pulled
   apart a weld that was whole before (figurePointer.js refuses such
   a move). Positions are as the last refreshPoints left them.
   ============================================================ */
/** @param {Figure} figure
 * @param {Weld} weld
 * @returns {XY | null}
 */
export function weldPlace(figure, weld) {
  const p = pointByN(figure, weld.members[0]?.n);
  return p ? { x: p.x, y: p.y } : null;
} // end weldPlace

// weldKey(weld): the weld's identity as its sorted nail numbers, e.g. "3,7,9".
// Used to remember which welds the solver could not meet.
/** @param {Weld} weld
 * @returns {string}
 */
export function weldKey(weld) {
  return weld.members.map((m) => m.n).sort((a, b) => a - b).join(",");
} // end weldKey

/** weldIsMet: true when every pair of the weld's points is within tolerance of each other (Build 503; it
   used to measure each point from one place, weldPlace). A weld with a missing point is not met. */
/** @param {Figure} figure
 * @param {Weld} weld
 * @param {number} [tolerance]
 * @returns {boolean}
 */
export function weldIsMet(figure, weld, tolerance = EPS) {
  if (!weld || weld.members.length < 2) return false;
  const points = [];
  for (const m of weld.members) {
    const point = pointByN(figure, m.n);
    if (!point) return false;      // a missing point: not met
    points.push(point);
  }
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) > tolerance) return false;
    }
  }
  return true;
} // end weldIsMet

/** unmetWelds: the welds that are not met (weldIsMet), as a Set. */
/** @param {Figure} figure
 * @param {number} [tolerance]
 * @returns {Set<Weld>}
 */
export function unmetWelds(figure, tolerance = EPS) {
  return new Set((figure.welds || []).filter((w) => !weldIsMet(figure, w, tolerance)));
} // end unmetWelds


/* ============================================================
   apartPoints(figure) / newlyApart(figure, apartBefore)
   ------------------------------------------------------------
   apartPoints: the point numbers of every weld that is apart now, as a
   Set of numbers -- taken before a change, it is what newlyApart
   compares with afterwards. newlyApart: true if a weld is apart now
   that was not apart before.
   Welds are matched by their points' numbers, not as objects: a try
   that is put back (restoreTrial) leaves copies of the welds, so an
   old red weld compared as an object would look newly apart (found in
   figures/test/weldProblem.json, Barry, 7 December). A weld apart now
   counts as new only if none of its points was in a weld already
   apart, so joining a weld that was already red is not blamed for it.
   ============================================================ */
/** @param {Figure} figure
 * @param {number} [tolerance]
 * @returns {Set<number>}
 */
export function apartPoints(figure, tolerance = EPS) {
  const numbers = new Set();
  for (const weld of unmetWelds(figure, tolerance)) for (const m of weld.members) numbers.add(m.n);
  return numbers;
} // end apartPoints

/** newlyApart: true if a weld is apart now that was not apart before (see above). */
/** @param {Figure} figure
 * @param {Set<number>} apartBefore
 * @param {number} [tolerance]
 * @returns {boolean}
 */
export function newlyApart(figure, apartBefore, tolerance = EPS) {
  for (const weld of unmetWelds(figure, tolerance)) {
    if (!weld.members.some((m) => apartBefore.has(m.n))) return true;
  }
  return false;
} // end newlyApart

// end figureWeldModel.js
