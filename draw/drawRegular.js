/* ====================================================================
CREATION & DRAWING ROUTINES
--------------------------------------------------------------------
createArms(thing, lines)
- Converts an array of Line objects into "arms" (arrays of Points)
  by subdividing each line based on steps or numNodes.

createLinesFromNodesMiddle(nodes, midpoint)
- Generates a set of radial Lines connecting a shared central
  midpoint to each Point in a provided nodes array.

createLinesFromNodesOuter(nodes)
- Generates a set of boundary Lines by connecting consecutive nodes
  in a loop (0 to 1, 1 to 2, ... last to 0).

createParab(arm1, arm2) / createParabs(thing, arms1, arms2)
- High-level wrappers for the stitcher; createParabs iterates
  through two sets of arms to build a collection of parabolas.

drawManyParabs(thing, parabs)
- Iterates through an array of pre-stitched parabolas and renders
  each one using the current style settings.

drawParab(thing, pts)
- The workhorse for single parabolas. It constructs two arms from
  input points, applies optional line transforms (like flexing),
  stitches them, and renders the result.

drawCircularParabola(thing)
- Generates the complex "Circular Parabola" pattern by stitching
  radial center-to-perimeter arms with arc-segments along the
  circumference in both directions.

drawInnerStar(thing)
- Creates a star-burst pattern by stitching radial arms to their
  immediate neighbors, reversing the direction of the second arm
  to create the characteristic star-point pinch.

drawInverseStar(thing)
- Combines radial center-to-node arms with outer perimeter arms
  to create an "inside-out" star pattern in both directions.

drawRegularPolygon(thing)
- Connects consecutive outer boundary arms with curve-stitching
  to fill the perimeter of a regular polygon with parabolas.

drawRegularPolygonCorner(th
- Creates parabolas anchored at each polygon vertex; it subdivides
  the outer edges and stitches the two segments meeting at the node.

drawRegularPolygonTouch(thing)
- A variation of polygon stitching where pairs of adjacent outer
  boundary arms are stitched together in a sequence.
====================================================================
*/


import { drawState } from "/draw/drawState.js";
import { noteArm, lineArm } from "/draw/infrastructure.js";
import { createNodes } from "/draw/createNodes.js";
import { Line, Point, StringThing }       from "../classes/classes.js";
import {  drawLines, drawParabs, drawNodes,
	 ptsOnLine, stitcher, getPreviousIndex,
	 drawLine, toRadians, midpoint }                    from "./drawUtilities.js";

/* createArms: the points along each line (the arms that get stitched), each trimmed by the truncate and
   shorten settings. */
function createArms(thing, lines, name = null, first = 0) {
  const arms = [];
  for (let i = 0; i < lines.length; i++) {
    const pts = ptsOnLine(thing, lines[i]);
    if (name) noteArm(lineArm(name + (first + i), thing, lines[i], pts));   // Figures: this line's nails (draw/infrastructure.js); first: the number of the first line, as saved figures name it
    arms.push(changeLine(pts, thing.truncate, thing.shorten));
  }
  return arms;
}

/* createLinesFromNodesMiddle: a line from the middle to each node: the spokes of a star. */
function createLinesFromNodesMiddle(nodes, midpoint) {
  const lines = [];
  for (let i = 0; i < nodes.length; i++) {
    lines.push(new Line(midpoint, nodes[i]));
  }
  return lines;
}

/* createLinesFromNodesOuter: a line from each node to the next, round the ring: the sides of a polygon. */
function createLinesFromNodesOuter(nodes) {
  const lines = [];
  for (let i = 0; i < nodes.length; i++) {
    let j = (i + 1) % nodes.length;
    lines.push(new Line(nodes[i], nodes[j]));
  }
  return lines;
}

/* createParab: two arms stitched point for point (stitcher), the shorter arm first. */
function createParab(arm1, arm2) {
  if (arm1.length > arm2.length) {
    [arm1, arm2] = [arm2, arm1];
  }
  let parab = stitcher(arm1, arm2);
  return parab;
}

/**
 * Creates an array of parabolas by stitching together corresponding arms from two arrays.
 * Ensures the first array is the shorter one before processing.
 * @param {*} thing - The object or context for which parabolas are being created.
 * @param {Array} arms1 - First array of arms to stitch together.
 * @param {Array} arms2 - Second array of arms to stitch together.
 * @returns {Array} An array of stitched parabolas, one for each arm pair in the shorter array.
 */
function createParabs(thing, arms1, arms2) {
  if (arms1[0].length > arms2[0].length) {
    [arms1, arms2] = [arms2, arms1];
  }
  const parabs = [];
  for (let i = 0; i < arms1.length; i++) {
    parabs.push(stitcher(arms1[i], arms2[i]));
  }
  return parabs;
}

/* drawManyParabs: draws each stitched parabola of a list. */
function drawManyParabs(thing, parabs) {
  parabs.forEach((parab) => drawParab(thing, parab));
}

/* drawAParab: stitches the corner made by two lines (line1 start to end, then line2) and draws it. */
function drawAParab(thing, line1, line2) {
  const pts = [line1.start, line1.end, line2.start, line2.end];
  return drawParab(thing, pts);  // thread return value up
}

/* changeLine: an arm with points removed: truncate drops points from the start, shorten from the end, always
   leaving at least two. */
function changeLine(arm, truncate = 0, shorten = 0) {
  const minLength = 2;
  const available = Math.max(0, arm.length - minLength);

  // Clamp combined removal to what's actually available
  if (truncate + shorten > available) {
    const ratio = available / (truncate + shorten);
    truncate = Math.floor(truncate * ratio);
    shorten = Math.floor(shorten * ratio);
  }

  // Remove from back
  if (truncate > 0) {
    arm.length = arm.length - truncate;
  }

  // Remove from front
  if (shorten > 0) {
    arm.reverse();
    arm.length = arm.length - shorten;
    arm.reverse();
  }
  return arm;
}

/* ============================================================
   drawParab(thing, pts)
   ------------------------------------------------------------
   PURPOSE
   - Build two arms from two lines and stitch them into a parabola.
   ============================================================ */
/* chordFrame(a, b): the chord's length and its unit normal (the side the height is measured on, to the left of a to b). */
function chordFrame(a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    len,
    mid:    { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    normal: { x: -(b.y - a.y) / len, y: (b.x - a.x) / len }
  };
} // end chordFrame

/* arcArm(a, b, height, steps): steps + 1 points on the circular arc from a to b that passes through the point
   height above the middle of the chord a-b (14 December). Its ends are a and b, and the height is the same
   wherever the ends are. A height of 0 would be the straight chord; callers do not ask for that. */
function arcArm(a, b, height, steps) {
  const f = chordFrame(a, b);
  const apex = { x: f.mid.x + f.normal.x * height, y: f.mid.y + f.normal.y * height };
  // Radius of the circle through a, b and the apex; its centre lies on the chord's normal line.
  const radius = (f.len * f.len / 4 + height * height) / (2 * Math.abs(height));
  const centre = { x: f.mid.x + f.normal.x * (height - (height < 0 ? -radius : radius)),
                   y: f.mid.y + f.normal.y * (height - (height < 0 ? -radius : radius)) };
  const angle = (q) => Math.atan2(q.y - centre.y, q.x - centre.x);
  const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));      // into (-pi, pi]
  const toApex = wrap(angle(apex) - angle(a));
  const toEnd  = wrap(angle(b) - angle(a));
  // Sweep from a to b the way that passes the apex.
  const sweep = Math.sign(toApex) === Math.sign(toEnd) && Math.abs(toApex) < Math.abs(toEnd)
    ? toEnd : toEnd - 2 * Math.PI * Math.sign(toEnd);
  const pts = [];
  for (let k = 0; k <= steps; k++) {
    const t = angle(a) + sweep * k / steps;
    pts.push({ x: centre.x + radius * Math.cos(t), y: centre.y + radius * Math.sin(t) });
  }
  pts[0] = { x: a.x, y: a.y };
  pts[steps] = { x: b.x, y: b.y };
  return pts;
} // end arcArm

/* arcHeight(arc): the height of an arc's middle above its chord, the value bulge2 takes (14 December). It is the
   middle point of the array (the average of the two middle points when there is an even number of steps). */
function arcHeight(arc) {
  const a = arc[0], b = arc[arc.length - 1];
  const n = arc.length;
  const mid = n % 2 === 1
    ? arc[(n - 1) / 2]
    : { x: (arc[n / 2 - 1].x + arc[n / 2].x) / 2, y: (arc[n / 2 - 1].y + arc[n / 2].y) / 2 };
  const f = chordFrame(a, b);
  return (mid.x - f.mid.x) * f.normal.x + (mid.y - f.mid.y) * f.normal.y;
} // end arcHeight

   function drawParab(thing, pts) {
    if (pts.length === 3) pts.splice(1, 0, pts[1]);
    const line1 = new Line(pts[0], pts[1]);
    const line2 = new Line(pts[2], pts[3]);
    const savedTransform = thing.lineTransform;
    thing.lineTransform = 0;
    let arm1 = ptsOnLine(thing, line1);
    arm1 = changeLine(arm1, thing.truncate, thing.shorten);
    thing.lineTransform = savedTransform;
    // 14 December (Barry's definition): with bulge2 set, arm2 is an arc from its two ends, through a point bulge2
    // above the middle of the chord. The chord is the straight line between the ends; the height stays the same
    // when the ends move.
    const steps = Number(thing.steps);
    const bulge = Number(thing.bulge2) || 0;
    const arm2 = bulge ? arcArm(line2.start, line2.end, bulge, steps) : ptsOnLine(thing, line2);
    // Figures: the two lines a Parabola is drawn on, named arm1 and arm2 (arm1 is trimmed).
    const { from, to } = trimmedRange(steps, thing.truncate, thing.shorten);
    noteArm({ id: "arm1", a: { x: line1.start.x, y: line1.start.y }, b: { x: line1.end.x, y: line1.end.y }, steps, from, to });
    if (bulge) noteArm({ id: "arm2", points: arm2.map((q) => ({ x: q.x, y: q.y })), steps, from: 0, to: steps });
    else noteArm({ id: "arm2", a: { x: line2.start.x, y: line2.start.y }, b: { x: line2.end.x, y: line2.end.y }, steps, from: 0, to: steps });
    drawLines(thing, stitcher(arm1, arm2));

    return { start: arm1[0], end: arm1[arm1.length - 1] };  // trimmed endpoints
  }



/* ------------------------------------------------------------
   circularParabolaLines(thing)
   The lines a Circular Parabola stitches between: { spokes, rim }.
   spokes: one arm (an array of points, Steps + 1 of them, Shorten
   applied) from the centre to each of the Nodes points on the circle.
   rim: the Nodes x Steps points round the circle, in order. The
   drawing (drawCircularParabola) and the points Figures can select
   (the object's infrastructure(), S42, 7 December) both come from here,
   so the two cannot disagree.
   ------------------------------------------------------------ */
function circularParabolaLines(thing, prefix = "") {
  const origNodes = thing.numNodes;
  const spokes = createArms(thing, createLinesFromNodesMiddle(createNodes(thing), thing.midpoint), prefix + "spoke");
  thing.numNodes = origNodes * thing.steps;
  const rim = createNodes(thing);
  thing.numNodes = origNodes;
  noteArm(armOfPoints(prefix + "rim", rim, true));   // Figures: the ring of the rim (draw/infrastructure.js)
  return { spokes, rim };
} // end circularParabolaLines

/* armOfPoints: one entry of an object's infrastructure() (the lines Figures
   finds points on, S42) from an array of points: { id, points, steps, from,
   to }, each point copied as plain { x, y }. closed: a ring, whose first
   point is repeated at the end so stepping wraps round (figureNails.js
   isClosed). */
function armOfPoints(id, pts, closed = false) {
  const points = pts.map((q) => ({ x: q.x, y: q.y }));
  if (closed && points.length) points.push({ ...points[0] });
  return { id, points, steps: points.length - 1, from: 0, to: points.length - 1 };
} // end armOfPoints

/* drawCircularParabola: Circular Parabola: arms taken round the ring of nodes, each stitched to the next. */
/* wrappedArm: steps+1 nodes of a ring from startIndex, wrapping past the last node to the first. */
function wrappedArm(circleNodes, startIndex, steps) {
  const arm = [];
  for (let k = 0; k <= steps; k++) {
    arm.push(circleNodes[(startIndex + k) % circleNodes.length]);
  }
  return arm;
} // end wrappedArm

/* circularParabolaPieces(thing): what Break apart returns for a Circular Parabola (13 December item 9, corrected
   14 December). The drawing makes two sets of parabolas, a clockwise set and a counter-clockwise set, so each
   radial has two pieces. Piece k of each set shares unit k: one wedge. Each piece has two arms: the spoke (centre
   to node k) and the rim arc beside it. Arms are taken as drawCircularParabola takes them. */
function circularParabolaPieces(thing) {
  const numSteps = thing.steps;
  const lines = circularParabolaLines(thing, "");
  let arms1 = lines.spokes;
  const nodes = lines.rim;
  let arms2 = [];
  for (let i = 0; i < nodes.length; i += numSteps) {
    arms2.push(wrappedArm(nodes, i, numSteps));
  }
  if (arms1[0].length > arms2[0].length) {
    [arms1, arms2] = [arms2, arms1];
  }
  // The counter-clockwise set: each arc reversed, and the list turned by one (as drawCircularParabola does).
  let backArcs = arms2.map((arc) => [...arc].reverse());
  backArcs = [backArcs[backArcs.length - 1], ...backArcs.slice(0, -1)];

  const piecesFor = (spokes, arcs, unitOffset) => spokes.map((spoke, i) => {
    const arc = arcs[i];
    return {
      key: "parabola",
      unit: i,
      weldAcross: true,
      params: {
        line1_pt1: { x: spoke[0].x, y: spoke[0].y },
        line1_pt2: { x: spoke[spoke.length - 1].x, y: spoke[spoke.length - 1].y },
        line2_pt1: { x: arc[0].x, y: arc[0].y },
        line2_pt2: { x: arc[arc.length - 1].x, y: arc[arc.length - 1].y },
        bulge2:    arcHeight(arc),      // 14 December: the rim arc's height, so the piece keeps its curve
        steps:     arc.length - 1,
        truncate:  0,
        shorten:   0,
        color:     thing.color,
        lineWidth: thing.lineWidth
      }
    };
  });
  return [...piecesFor(arms1, arms2), ...piecesFor(arms1, backArcs)];
} // end circularParabolaPieces

function drawCircularParabola(thing, prefix = "") {

  const numSteps = thing.steps;

  // ------------------------------------------------------------
  // Arms1: radial arms from center to the N polygon nodes.
  // Arms2: subdivide the circle perimeter into N arc-arms,
  // each with (numSteps + 1) points INCLUDING BOTH ENDPOINTS.
  // ------------------------------------------------------------
  const origNodes = thing.numNodes;
  const lines = circularParabolaLines(thing, prefix);
  let arms1 = lines.spokes;
  thing.numNodes = origNodes * numSteps;
  let nodes = lines.rim;

  // Confining circle
  drawNodes(thing, nodes);

  let arms2 = [];
  for (let i = 0; i < nodes.length; i += numSteps) {
    arms2.push(wrappedArm(nodes, i, numSteps));
  }


  let parabs = createParabs(thing, arms1, arms2);
  drawParabs(thing, parabs);

  // ------------------------------------------------------------
  // Counter-clockwise set
  // ------------------------------------------------------------
  for (let arm of arms2) arm.reverse();
  arms2 = [arms2[arms2.length - 1], ...arms2.slice(0, -1)];

  parabs = createParabs(thing, arms1, arms2);


  drawParabs(thing, parabs);

  // Restore original polygon node count
  thing.numNodes = origNodes;

} // end drawCircularParabola

/* drawInnerStar: a star of stitched corners between neighbouring spokes (lines from the middle to each node). */
function drawInnerStar(thing) {
  const nodes = createNodes(thing);
  const lines = createLinesFromNodesMiddle(nodes, thing.midpoint);
  const arms = createArms(thing, lines);
  const parabs = [];
  for (let i = 0; i < arms.length; i++) {
    let j = (i + 1) % arms.length;
    parabs.push(stitcher(arms[i], arms[j].toReversed()));
  }
  drawParabs(thing, parabs);
  //  displayPoint(thing.midpoint);
}

/* drawInverseStar: Inverse Star: each spoke stitched to a side of the polygon, so the curves bow outward. */
function drawInverseStar(thing) {
  const nodes = createNodes(thing);
  const linesInner = createLinesFromNodesMiddle(nodes, thing.midpoint);
  let linesOuter = createLinesFromNodesOuter(nodes);
  const arms1 = createArms(thing, linesInner, "radial");
  let arms2 = createArms(thing, linesOuter, "outer");
  let parabs = createParabs(thing, arms1, arms2);
  drawParabs(thing, parabs);
  // do clockwise
  linesOuter.forEach((line) => {
    const temp = line.start;
    line.start = line.end;
    line.end = temp;
  });
  arms2 = createArms(thing, linesOuter, "outer");
  arms2 = [arms2[arms2.length - 1], ...arms2.slice(0, -1)];
  parabs = createParabs(thing, arms1, arms2);
  drawParabs(thing, parabs);
  // displayPoint(thing.midpoint);
}

/* ============================================================
   regularPolygonParabolas(thing)
   ------------------------------------------------------------
   The parts drawRegularPolygon draws, as data instead of pixels
   (Phase 7c, Break apart). One entry per parabola:
     { line1: [start, end], line2: [start, end], steps }
   Each line is the stretch of a polygon side that is actually stitched,
   i.e. after Shorten/Trim have cut the arm, so a Parabola given these four
   points and steps draws exactly the same stitches. Same nodes, lines
   and arms as drawRegularPolygon; only the drawing is left out.
   ============================================================ */
function regularPolygonParabolas(thing) {
  const nodes = createNodes(thing);
  const lines = createLinesFromNodesOuter(nodes);
  const arms  = createArms(thing, lines);
  const parts = [];
  for (let i = 0; i < arms.length; i++) {
    const a = arms[i];
    const b = arms[(i + 1) % arms.length];
    parts.push({
      line1:    [a[0], a[a.length - 1]],
      line2:    [b[0], b[b.length - 1]],
      steps: a.length - 1
    });
  }
  return parts;
} // end regularPolygonParabolas


/* ============================================================
   inverseStarParabolas(thing)
   ------------------------------------------------------------
   The parabolas drawInverseStar draws, as data instead of pixels (Break
   apart, v1-finish item 7), in the same shape as
   regularPolygonParabolas(). drawInverseStar stitches each spoke (centre
   to node i) twice: once with the outer edge that starts at node i, and
   once with the edge that ends there, run backwards. So there are two
   parabolas per node. Same nodes, lines and arms as drawInverseStar;
   only the drawing is left out.
   ============================================================ */
function inverseStarParabolas(thing) {
  const nodes  = createNodes(thing);
  const spokes = createArms(thing, createLinesFromNodesMiddle(nodes, thing.midpoint));
  const edges  = createArms(thing, createLinesFromNodesOuter(nodes));
  // The same edges, each run from its far end, then shifted by one so
  // spoke i meets the edge that ends at node i (as drawInverseStar does).
  const backLines = createLinesFromNodesOuter(nodes).map((l) => new Line(l.end, l.start));
  let back = createArms(thing, backLines);
  back = [back[back.length - 1], ...back.slice(0, -1)];

  const parts = [];
  const add = (a, b) => {
    // createParabs puts the shorter set of arms first; keep that order.
    if (a.length > b.length) [a, b] = [b, a];
    parts.push({ line1: [a[0], a[a.length - 1]], line2: [b[0], b[b.length - 1]], steps: a.length - 1 });
  };
  for (let i = 0; i < spokes.length; i++) add(spokes[i], edges[i]);
  for (let i = 0; i < spokes.length; i++) add(spokes[i], back[i]);
  return parts;
} // end inverseStarParabolas


/* regularPolygonPieces: what Break apart returns for a drawRegularPolygon object (Regular Polygon and
   Pursuit): one Parabola per entry of regularPolygonParabolas(), as [{ key, params }], key being the registry
   key. Shorten and Trim are already built into the points and the step count, so the pieces start with none. */
function regularPolygonPieces(thing, { wedges = false } = {}) {
  return regularPolygonParabolas(thing).map((part, k) => ({
    key: "parabola",
    // Item 8 (13 December): with wedges, each piece is one radial wedge (unit k), welded where it shares a radial.
    ...(wedges ? { unit: k, weldAcross: true } : {}),
    params: {
      line1_pt1: { x: part.line1[0].x, y: part.line1[0].y },
      line1_pt2: { x: part.line1[1].x, y: part.line1[1].y },
      line2_pt1: { x: part.line2[0].x, y: part.line2[0].y },
      line2_pt2: { x: part.line2[1].x, y: part.line2[1].y },
      steps:     part.steps,
      truncate:  0,
      shorten:   0,
      color:     thing.color,
      lineWidth: thing.lineWidth
    }
  }));
} // end regularPolygonPieces

/* sidePieces: Break apart for a polygon with straight sides: one Line per side, from each corner to the next,
   with the original's Steps, color and line width. Each Line gets its own middle; Break apart welds the Lines
   where their ends meet (figureBreakApart.js). */
function sidePieces(thing, corners) {
  return corners.map((c, i) => {
    const d = corners[(i + 1) % corners.length];
    return {
      key: "drawLine",
      weldAcross: true,      // welded where neighbouring sides meet at a corner (item 20; weldUnits)
      params: {
        pt1: { x: c.x, y: c.y },
        pt2: { x: d.x, y: d.y },
        midpoint: midpoint(c, d),
        steps: thing.steps,
        color: thing.color,
        lineWidth: thing.lineWidth,
        points: []
      }
    };
  });
} // end sidePieces

/* rectanglePieces: Break apart for Rectangle: its four sides as Lines (sidePieces). */
function rectanglePieces(thing) {
  return sidePieces(thing, thing.points);
} // end rectanglePieces


/* drawRegularPolygon: a regular polygon with a stitched corner between each pair of neighbouring sides. */
/* regularPolygonSides: the arms a regular polygon stitches between: one per
   side, an array of points each (createArms). The drawing and the points
   Figures can select (Pursuit's infrastructure(), S42) both use it. */
function regularPolygonSides(thing) {
  return createArms(thing, createLinesFromNodesOuter(createNodes(thing)), "side");
} // end regularPolygonSides

function drawRegularPolygon(thing) {
  const arms = regularPolygonSides(thing);
  const parabs = [];
  for (let i = 0; i < arms.length; i++) {
    let j = (i + 1) % arms.length;
    parabs.push(stitcher(arms[i], arms[j]));
  }
  drawParabs(thing, parabs);
}

/*****************************************************
 * drawRegularPolygonCorner
 *   From each node, draw a curve-stitch parabola. The
 *   arms begin at the node and go halfway to to the
 *   next and previous line
 ****************************************************/
function drawRegularPolygonCorner(thing) {
  const nodes = createNodes(thing);
  let lines = createLinesFromNodesOuter(nodes);
  let shortLines = [];
  // Divide each connecting line into two parts
  for (let i = 0; i < lines.length; i++) {
    shortLines.push(new Line(lines[i].start, lines[i].midpoint()));
    shortLines.push(new Line(lines[i].midpoint(), lines[i].end));
  }
  // For each of these lines, figure out the where
  // each point it
  const arms = createArms(thing, shortLines);
  // Construct each parabola
  const parabs = [];
  for (let i = 0; i < arms.length; i += 2) {
    let armA = arms[i];
    let armB = arms[getPreviousIndex(i, arms.length)];
    parabs.push(stitcher(armA, armB));
  }
  drawParabs(thing, parabs);
}

/* drawRegularPolygonTouch: a regular polygon whose stitched curves touch across the middle (an even number of
   sides is used). */
function drawRegularPolygonTouch(thing) {
  const nodes = createNodes(thing);
  const lines = createLinesFromNodesOuter(nodes);
  const arms = createArms(thing, lines);
  const parabs = [];
  let length = thing.numNodes;
  if (length % 2 == 1) length--;
  for (let i = 0; i < length; i += 2) {
    parabs.push(stitcher(arms[i], arms[i + 1]));
  }
  drawParabs(thing, parabs);
}

/* ============================================================
   Rectangle (12 December). The object file (drawRegistry/shapes/rectangle.js)
   keeps its four corners a rectangle; the geometry is here:
     drawRectangle     the four corners drawn as its sides, with steps points on each
     fitRectangle      after a corner is dragged (or the Square box is ticked), works
                       out the other corners so the shape stays a rectangle
     movedCorner       which corner was dragged since the last update
   Sides are named side1..side4 (createArms first = 1): saved welds refer to them.
   ============================================================ */

/* sideDirections: the directions of a rectangle's sides at angle degrees: u along the first side, v across
   it (u turned a quarter turn). */
function sideDirections(angle) {
  const r = toRadians(Number(angle) || 0);
  return { u: { x: Math.cos(r), y: Math.sin(r) }, v: { x: -Math.sin(r), y: Math.cos(r) } };
} // end sideDirections

/* rectangleRest: the two corners next to anchor corner a (index anchorIndex) of a rectangle whose corner
   opposite a is at moved, the sides at angle degrees. The corners go round 0, 1, 2, 3; side 0 runs along u
   and side 1 along v, and so on, so the side from a to the next corner runs along u when a is even.
   Returns [the next corner, the previous corner], each as a new point. */
function rectangleRest(anchor, moved, anchorIndex, angle) {
  const { u, v } = sideDirections(angle);
  const first  = anchorIndex % 2 === 0 ? u : v;     // the side from anchor to the next corner
  const second = anchorIndex % 2 === 0 ? v : u;     // the side from the previous corner to anchor
  const d = { x: moved.x - anchor.x, y: moved.y - anchor.y };
  const alongFirst  = d.x * first.x  + d.y * first.y;
  const alongSecond = d.x * second.x + d.y * second.y;
  return [{ x: anchor.x + alongFirst * first.x,   y: anchor.y + alongFirst * first.y },
          { x: anchor.x + alongSecond * second.x, y: anchor.y + alongSecond * second.y }];
} // end rectangleRest

/* movedCorner: the index of the first corner of points that is not where it was in seen, or -1 if none
   moved. A drag moves one corner, so this is the corner that was dragged. */
function movedCorner(points, seen) {
  return points.findIndex((q, i) => Math.abs(q.x - seen[i].x) > 1e-9 || Math.abs(q.y - seen[i].y) > 1e-9);
} // end movedCorner

/* squareCorner: where the second corner goes to make the rectangle from corner a to corner b, at angle
   degrees, a square: both sides as long as the longer one, each still on its own side of a. */
function squareCorner(a, b, angle) {
  const { u, v } = sideDirections(angle);
  const along  = (b.x - a.x) * u.x + (b.y - a.y) * u.y;
  const across = (b.x - a.x) * v.x + (b.y - a.y) * v.y;
  const side = Math.max(Math.abs(along), Math.abs(across));
  const su = Math.sign(along || 1) * side, sv = Math.sign(across || 1) * side;
  return { x: a.x + su * u.x + sv * v.x, y: a.y + su * u.y + sv * v.y };
} // end squareCorner

/* fitRectangle: keep the four corners of a rectangle a rectangle after corner moved has been dragged (or,
   with square, made square). The corner opposite moved stays where it is (the anchor); moved is put where
   it was dragged, or squared; the other two corners are worked out from them (rectangleRest). Changes
   points in place. */
function fitRectangle(points, moved, angle, square) {
  const anchorIndex = (moved + 2) % 4;
  const anchor = points[anchorIndex];
  const corner = square ? squareCorner(anchor, points[moved], angle) : points[moved];
  const [next, previous] = rectangleRest(anchor, corner, anchorIndex, angle);
  Object.assign(points[moved], corner);
  Object.assign(points[(anchorIndex + 1) % 4], next);
  Object.assign(points[(anchorIndex + 3) % 4], previous);
} // end fitRectangle

/* drawRectangle: the rectangle's sides from its four corners (thing.points, in order round it), each side
   drawn point to point (so Final shows the points) with steps points on it. The sides are infrastructure
   too: createArms records them as side1..side4. */
function drawRectangle(thing) {
  const corners = thing.points.map((q) => new Point(q.x, q.y));
  const arms = createArms(thing, createLinesFromNodesOuter(corners), "side", 1);
  for (const arm of arms) {
    for (let i = 0; i + 1 < arm.length; i++) drawLine(arm[i], arm[i + 1], thing.color, thing.lineWidth ?? 1);
  }
} // end drawRectangle

export {
    drawRectangle,
    fitRectangle,
    movedCorner,
    drawAParab,
    drawCircularParabola,
    circularParabolaLines,
    regularPolygonSides,
    armOfPoints,
    drawInnerStar,
    drawInverseStar,
    drawManyParabs,
    drawParab,
    drawRegularPolygon,
    regularPolygonParabolas, regularPolygonPieces,
    rectanglePieces,
    circularParabolaPieces,
  inverseStarParabolas,
    drawRegularPolygonCorner,
    drawRegularPolygonTouch,
    createLinesFromNodesMiddle,
    createLinesFromNodesOuter,
    createArms,
    trimmedRange
};

/* ============================================================
   trimmedRange(steps, truncate, shorten)
   ------------------------------------------------------------
   The same clamp changeLine() applies, but returning the index window
   { from, to } instead of a cut-down array. Used by infrastructure()
   methods (Phase 7d) that need the trimmed range of an arm without
   building its points: candidates are t = i/steps for i = from..to,
   matching Parabola's own infrastructure().
   ============================================================ */
function trimmedRange(steps, truncate, shorten) {
  truncate = Number(truncate) || 0;
  shorten  = Number(shorten)  || 0;
  const available = Math.max(0, (steps + 1) - 2);
  if (truncate + shorten > available) {
    const ratio = available / (truncate + shorten);
    truncate = Math.floor(truncate * ratio);
    shorten  = Math.floor(shorten * ratio);
  }
  return { from: shorten, to: steps - truncate };
}
