/* ====================================================================
DRAWING ROUTINES ("d")
--------------------------------------------------------------------
displayPoint(pt, color)
- Renders a small, filled circle (dot) at a specific Point. Useful
  for highlighting vertices or interactive handles.

drawCircle(midpoint, radius, color, width)
- A stroked circle. The one way besides drawLine that registry objects
  reach the canvas: it follows the layer transform, bounds, time limit
  and stepping view. It is drawn in "final" mode too, and gives no nails.

drawLines(thing, lines, close)
- Iterates through an array of Line objects and renders each one.
  Optionally connects the last point back to the first.

drawLine(arg1, arg2, arg3, arg4)
- The core polyfilled drawing method. Handles Line objects, Point
  objects, or numeric indices. In "final" mode (drawState.final) it
  draws just the two endpoints and no line.
  Rule: registry draw code draws lines only through drawLine, never
  with raw ctx.moveTo/lineTo/stroke.
  Figures (Phase 7b): drawLine also maps both ends through the layer
  transform (drawState.transform, see draw/drawTransform.js) and notes
  them in drawState.bounds. Both are null outside a figure layer, so
  nothing changes anywhere else.

drawPairs(pairs, color, lineWidth)
- Draws the [a, b] pairs a connector (draw/connectors.js) returned,
  each through drawLine.

drawALine(color, lineWidth, line)
- A specialized wrapper that renders a single Line object with
  defensive checks to ensure the Line structure is valid.

drawNodes(thing, nodes)
- Connects an array of Points in a sequence (0 to 1, 1 to 2, etc.)
  to visualize the perimeter or "skeleton" of a shape.

drawParabs(thing, parabs)
- Renders a collection of parabola segments. Can handle both
  geometric structures and debug numbering for individual points.

drawManyParabs(thing, parabs)
- An exported wrapper that handles the rendering of multiple
  stitched parabolas, ensuring proper point-count normalization.

drawManyLines(s) / drawLinesAround / drawLinesWithin
- High-level pattern generators that connect points in an array
  using skip-counts, wrapping, and clipping (chop) logic for
  complex curve-stitching.
====================================================================
*/


import { Point, Line } from "/classes/classes.js";
import { drawState, checkClock } from "./drawState.js";
import { drawParab }   from "/draw/drawRegular.js";
import { createNodes } from "/draw/createNodes.js";
import { mapPoint, noteBounds, linearOf } from "./drawTransform.js";

/* toRadians: degrees to radians. */
const toRadians = (deg) => deg * (Math.PI / 180);
/* toDegrees: radians to degrees. */
const toDegrees = (rad) => rad * (180 / Math.PI);

//////////////////////////////////////////////////////////////////
// CREATE PRINT NODES
//////////////////////////////////////////////////////////////////
function createPrintNodes(thing) {
  const nodes = createNodes(thing);
  const offset = drawState.pts.length;

  nodes.forEach((node, i) => {
    printCircNum(node, offset + i);
    drawState.pts.push(node);
  });

  if (thing.mid) {
    nodes.forEach((node, i) => {
      const next = nodes[(i + 1) % nodes.length];
      const mid  = midpoint(node, next);
      printCircNum(mid, offset + nodes.length + i);
      drawState.pts.push(mid);
    });
  }

  return nodes;
} // end createPrintNodes

/* fourPoints: a 3-point corner as four points, its middle point doubled; the caller's list is left alone. */
function fourPoints(parab) {
  return parab.length === 3 ? [parab[0], parab[1], parab[1], parab[2]] : parab;
} // end fourPoints


/* convertParabPtsToLines: each parabola given as 3 or 4 points turned into its two lines (a 3-point corner has
   its middle point doubled). */
function convertParabPtsToLines(parabs) {
  let converted = [];
  for (let parab of parabs) {
    parab = fourPoints(parab);
    let line1 = new Line(parab[0],parab[1]);
    let line2 = new Line(parab[2],parab[3]);
    converted.push([line1,line2]);
  }
  return converted;
} // end convertParabPtsToLines

/* drawManyParabs: draws each parabola of a list (3-point corners have their middle point doubled first). */
export function drawManyParabs(thing, parabs) {
  for (let parab of parabs) {
    drawParab(thing, fourPoints(parab));
  }
} // end drawManyParabs


/* drawParabs: draws the stitch lines of each parabola, leaving out the last thing.truncate lines. */
function drawParabs(thing, parabs) {
  for (let parab of parabs) {
    parab = fourPoints(parab);
    const firstEnd = drawState.collect?.length;
    for (let j = 0; j < parab.length-thing.truncate; j++) {
      let start = parab[j].start;
      let end = parab[j].end;
      drawLine(start, end, thing.color, thing.lineWidth);
      if (drawState.debug) {
        printCircNum(start);
        printCircNum(end);
      }
    }
    noteFan(firstEnd);
  }
} // end drawParabs

/* displayPoint: marks a point with a filled circle on the canvas (radius 4, red unless a colour is given); a debugging aid. */
function displayPoint(pt, color = "red") {
  /**
   * Draws a circle on the canvas with a default radius of 2 and a default color of yellow.
   *
   * @param {number} pt a Poiint object with x and y properties

   * @param {string} [color='yellow'] The fill color of the circle. Defaults to 'yellow'.
   */
  const radius = 4;

  ctx.beginPath();
  ctx.arc(pt.x, pt.y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
} // end displayPoint

/* drawCircle: a stroked circle (not filled). For registry objects it is drawLine's partner: it notes the
   circle's extent for the layer's bounds, maps it through the layer transform, keeps the time limit and
   counts as one step in the stepping view. Final mode does not hide it. A layer that is turned or sized
   draws a circle (its radius sized too, fixed 9 December); a stretched or slanted one (TP1) draws the
   ellipse the circle becomes, as 96 short lines through the transform. */
function drawCircle(midpoint, radius, color = "black", width = 1) {
  if (drawState.arms) return;     // only collecting infrastructure (draw/infrastructure.js)
  checkClock();
  noteBounds({ x: midpoint.x - radius, y: midpoint.y - radius });
  noteBounds({ x: midpoint.x + radius, y: midpoint.y + radius });
  const c = mapPoint(midpoint);     // layer transform (Figures); identity elsewhere
  // Does the layer keep circles round? Only a turn and a size do (a = d, b = -c);
  // then the radius is sized by the transform's scale.
  const L = linearOf(drawState.transform);
  const round = Math.abs(L.a - L.d) < 1e-6 && Math.abs(L.b + L.c) < 1e-6;
  const shownRadius = radius * Math.hypot(L.a, L.b);
  // The edge at angle a, through the transform: used for a stretched layer and for the template export.
  const edge = (a) => mapPoint({ x: midpoint.x + radius * Math.cos(a), y: midpoint.y + radius * Math.sin(a) });

  // Template export (figureImage.js): the circle as 48 short lines, in canvas space.
  if (drawState.record) {
    for (let i = 0; i < 48; i++) {
      const a0 = 2 * Math.PI * i / 48, a1 = 2 * Math.PI * (i + 1) / 48;
      drawState.record.push({ a: edge(a0), b: edge(a1) });
    }
  }

  // Stepping view: as for a line. The red mark is a wider red circle.
  if (drawState.step && !drawState.step.box.isConnected) drawState.step = null;
  if (drawState.step && drawState.step.counting !== false) {
    const step = drawState.step;
    step.count++;
    step.lines.push({ a: { x: c.x, y: c.y }, radius: shownRadius, color, layer: step.layer });
    if (step.count > step.limit) return;
    if (step.count === step.limit) {
      color = "#ff0000";
      width = Math.max(3, width + 2);
    }
  }

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  if (round) {
    ctx.arc(c.x, c.y, shownRadius, 0, (Math.PI / 180) * 360);
  } else {
    for (let i = 0; i <= 96; i++) {
      const p = edge(2 * Math.PI * i / 96);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
  }
  ctx.stroke();
  ctx.restore();
} // end drawCircle

/* drawNodes: joins the nodes in order round the ring, the last back to the first: the outline of the shape. */
function drawNodes(thing,nodes) {
  const { color, lineWidth } = thing;
  const len = nodes.length;
  for (let i = 0; i < len; i++) {
	let j = i+1;
	j = j % len;
        drawLine(nodes[i], nodes[j], color, lineWidth);
    }
} // end drawNodes

/* ==========================================================
   drawManyLines(s)
   ----------------------------------------------------------
   PURPOSE
   Draw a set of straight-line connections between points in
   an array, using a configurable skip pattern.

   INPUT
   s : object with the following properties

     pts   (required)
       Array of Point objects.

     start (optional, default 0)
       Starting index i.

     end   (optional, default pts.length)
       Loop runs while i < end.

     skip  (optional, default 1)
       Second endpoint index is computed as:
         j = i + skip

     chop  (optional, default false)
       false → wrap around using modulo
       true  → stop drawing when j exceeds array bounds

     color (optional, default "blue")
       Line color passed to drawLine().

     close (optional, default false)
       If true, draws one final line from pts[0] to the
       last computed j.

   BEHAVIOR
   - Uses drawLine(), so rendering respects drawState.final.
   - Fail-fast: assumes pts exists and contains valid Points.
========================================================== */

function drawManyLines(s) {

  const {
    pts,
    start = 0,
    end   = pts.length,
    skip  = 1,
    color = "blue",
    chop  = false,
    close = false
  } = s;

  let j = 0;

  for (let i = Math.max(0, start); i < end; i++) {

    j = i + skip;

    if (chop) {
      if (j >= pts.length) return;
    }

    j = ((j % pts.length) + pts.length) % pts.length;     // a negative skip counts back round

    drawLine(pts[i], pts[j], color);
  }

  if (close) {
    drawLine(pts[0], pts[j], color);
  }

} // end drawManyLines


/* noteFan: while line ends are being collected (drawState.collect), notes that the ends from start to now
   came from one set of stitches (a fan). The curve points (figureMagic.js, envelopeMarks) are found
   where each string of a fan crosses the next one, so only neighbours in the same fan are compared,
   never every pair of strings. A fan needs at least two strings (four ends). */
function noteFan(start) {
  const ends = drawState.collect;
  if (!ends || start === undefined || ends.length - start < 4) return;
  if (!ends.fans) ends.fans = [];
  ends.fans.push([start, ends.length]);
} // end noteFan


/* drawLines: draws each Line of a list; with close, also joins the last line's end to the first line's start.
   The lines drawn are noted as one fan (noteFan). */
function drawLines(thing, lines, close = false) {
    const firstEnd = drawState.collect?.length;
    const { color, lineWidth } = thing;

    for (let i = 0; i < lines.length; i++) {
        drawLine(lines[i].start, lines[i].end, color, lineWidth);
    }

    noteFan(firstEnd);
    if (close && lines.length > 1) {
        const first = lines[0].start;
        const last  = lines[lines.length - 1].end;
        drawLine(last, first, color, lineWidth);
    }
} // end drawLines

/*
====================================================================
drawLinesAround(ptArray, skip, color)
--------------------------------------------------------------------
PURPOSE
- Draw a sequence of straight-line segments between points in ptArray,
  where each point i is connected to point (i + skip).
- This is commonly used for curve-stitch / chord-drawing patterns.

PARAMETERS
- ptArray : array of Point objects (or indexable via numbersToPoints
            indirectly through drawLine)
- skip    : integer ≥ 1
            Defines how far ahead in the array the second endpoint is.
            Examples:
              skip = 1  → connect consecutive points
                          (0→1, 1→2, 2→3, ...)
              skip = 2  → skip one point between connections
                          (0→2, 1→3, 2→4, ...)
              skip = n  → longer chords, more “woven” patterns
- color   : stroke color passed to drawLine

BEHAVIOR
- Iterates forward through ptArray.
- For each index i, draws a line from ptArray[i] to ptArray[i + skip].
- Stops (“chops”) as soon as i + skip would exceed the array bounds.
- No wraparound, no closing segment, no partial line at the end.

ASSUMPTIONS
- ptArray.length > skip
- drawLine() handles the current drawing mode (full line vs endpoints).
- A skip below 1 draws nothing (it would draw a point to itself, or reach back past the start).
- Fail-fast philosophy: no other defensive bounds or type checks.

RETURN
- None (side effect: drawing to canvas)
====================================================================
*/

function drawLinesAround(ptArray, skip = 1, color = "blue") {

    // A skip below 1 would draw a line from a point to itself, or reach back past the start: nothing is drawn (23 December, review).
    if (!(skip >= 1)) return;

    // The last line starts at the point skip places from the end.
    for (let i = 0; i + skip < ptArray.length; i++) {
        drawLine(ptArray[i], ptArray[i + skip], color);
    }

} // end drawLinesAround


/*
====================================================================
drawLinesWithin(ptArray, skip, color, start, end, close, chop)
--------------------------------------------------------------------
PURPOSE
- Draw many straight line segments between points in an array.
- For each index i, draw a line from ptArray[i] to ptArray[i + skip].

PARAMETERS
- ptArray : array of Point-like objects: {x:number, y:number}
- skip    : how far forward to connect (integer)
            examples (N = ptArray.length):
              skip = 1  → 0->1, 1->2, 2->3, ...
              skip = 2  → 0->2, 1->3, 2->4, ...
              skip = N/2→ “diameters” on a circle (if N even)
- color   : stroke color passed to drawLine()
- start   : first index to use (inclusive)
- end     : last index to use (exclusive). default is ptArray.length
- close   : if true, add one final “closing” line after the loop
- chop    : controls wraparound
            false → wrap with modulo: j = (i + skip) % ptArray.length
            true  → do NOT wrap; if (i + skip) is out of range, stop.

NOTES
- This function assumes drawLine(p1, p2, color) already exists.
- This is fail-fast: bad inputs throw immediately.
====================================================================
*/
function drawLinesWithin(
  ptArray,
  skip = 1,
  color = "blue",
  start = 0,
  end = null,
  close = false,
  chop = false
) {
  if (!Array.isArray(ptArray)) throw new Error("drawLinesWithin: ptArray must be an array");
  if (ptArray.length < 2) return;
  if (!Number.isInteger(skip) || skip === 0) throw new Error("drawLinesWithin: skip must be a non-zero integer");
  if (!Number.isInteger(start) || start < 0) throw new Error("drawLinesWithin: start must be an integer >= 0");

  if (end === null) end = ptArray.length;
  if (!Number.isInteger(end) || end < 0) throw new Error("drawLinesWithin: end must be an integer >= 0");

  let lastJ = null;

  for (let i = start; i < end; i++) {
    let j = i + skip;

    if (chop) {
      if (j < 0 || j >= ptArray.length) break;   // stop as soon as we’d go out of range
    } else {
      j = ((j % ptArray.length) + ptArray.length) % ptArray.length; // safe modulo for negative skip
    }

    drawLine(ptArray[i], ptArray[j], color);
    lastJ = j;
  }

  if (close) {
    if (lastJ === null) throw new Error("drawLinesWithin: close=true but no lines were drawn");
    drawLine(ptArray[0], ptArray[lastJ], color);
  }
} // end drawLinesWithin


/* drawALine: draws one Line object ({start, end}) through drawLine; a bad object is reported and skipped. */
function drawALine(color = "blue", lineWidth = 1, line) {
  // Defensive check: ensure line has valid structure
  if (!line || !line.start || !line.end) {
    console.error("drawALine: invalid Line object", line);
    return;
  }
  drawLine(line.start, line.end, color, lineWidth);
} // end drawALine


/* drawLine: the one way registry objects draw a line (see the header above for the cases it accepts, Final
   mode, the layer transform and stepping). */
function drawLine(arg1, arg2, arg3, arg4 = 1) {

    let pt1, pt2;
    let color, lineWidth;

    // ------------------------------------------------------------
    // Case 1: drawLine(Line [, color [, lineWidth]])
    // ------------------------------------------------------------
    if (arg1 instanceof Line) {

        pt1 = numbersToPoints(arg1.start);
        pt2 = numbersToPoints(arg1.end);

        color     = arg2 !== undefined ? arg2 : "blue";
        lineWidth = arg3 !== undefined ? arg3 : 1;
    }

    // ------------------------------------------------------------
    // Case 2: drawLine(Point|index, Point|index [, color [, lineWidth]])
    // ------------------------------------------------------------
    else {

        pt1 = numbersToPoints(arg1);
        pt2 = numbersToPoints(arg2);

        color     = arg3 ?? "blue";
        lineWidth = arg4;
    }

    if (drawState.arms) return;         // only collecting infrastructure (draw/infrastructure.js)

    // ------------------------------------------------------------
    // Layer transform (Figures). The ends as given are in object
    // space: note them for the layer's bounds, then map them to canvas
    // space. Everything below uses the mapped points.
    // ------------------------------------------------------------
    checkClock();                       // time limit (drawState.js): throws once a drawing runs too long

    // A background guide (draw/drawGuides.js) is only drawn: it adds no
    // bounds, nail, template line or step, and Final mode leaves it out.
    if (drawState.guide) {
        if (drawState.final !== true) strokeLine(mapPoint(pt1), mapPoint(pt2), color, lineWidth);
        return;
    }

    noteBounds(pt1);
    noteBounds(pt2);
    pt1 = mapPoint(pt1);
    pt2 = mapPoint(pt2);

    // Print aids (Phase 9): a figure layer being drawn notes its stitch ends.
    if (drawState.collect) drawState.collect.push({ x: pt1.x, y: pt1.y }, { x: pt2.x, y: pt2.y });
    // Template export (figureImage.js): every line, in canvas space.
    if (drawState.record) drawState.record.push({ a: { x: pt1.x, y: pt1.y }, b: { x: pt2.x, y: pt2.y } });

    // ------------------------------------------------------------
    // Stepping view (ui/draw/drawStep.js): count and record every line;
    // draw only the first `limit`; mark the last one drawn.
    // ------------------------------------------------------------
    if (drawState.step && !drawState.step.box.isConnected) drawState.step = null;   // controls gone: tab switched
    if (drawState.step && drawState.step.counting !== false) {
        const step = drawState.step;
        step.count++;
        step.lines.push({ a: { x: pt1.x, y: pt1.y }, b: { x: pt2.x, y: pt2.y }, color, layer: step.layer });
        if (step.count > step.limit) return;
        if (step.count === step.limit) {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = "#ff0000";
            ctx.lineWidth = Math.max(3, lineWidth + 2);
            ctx.moveTo(pt1.x, pt1.y);
            ctx.lineTo(pt2.x, pt2.y);
            ctx.stroke();
            ctx.restore();
            displayPoint(pt1, "#ff0000");
            return;
        }
    }

    // ------------------------------------------------------------
    // Final mode (drawState.final): draw just the points, no line.
    // Registry draw code must reach the canvas through drawLine so
    // this one flag covers every line.
    // ------------------------------------------------------------
    if (drawState.final === true) {
        ctx.save();
        displayPoint(pt1, color);
        displayPoint(pt2, color);
        ctx.restore();
        return;
    }

    // ------------------------------------------------------------
    // Normal line drawing
    // ------------------------------------------------------------
    strokeLine(pt1, pt2, color, lineWidth);

} // end drawLine


/* strokeLine: puts one line on the canvas, from pt1 to pt2 in canvas space. Only drawLine calls it. */
function strokeLine(pt1, pt2, color, lineWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.moveTo(pt1.x, pt1.y);
    ctx.lineTo(pt2.x, pt2.y);
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
} // end strokeLine



/////////////////////////////////////////////////////////////////
// midpoint
/////////////////////////////////////////////////////////////////
/* rectangleCornersFromPair(a, b, angle): the four corners of a rectangle from two opposite corners a and b and the
   angle of its sides (degrees). The sides run at the angle; a and b are split into the two side vectors, then the
   corners are set out in order. Moved here from drawRegistry/shapes/rectangle.js (18 December). */
export function rectangleCornersFromPair(a, b, angle) {
  const rad = (angle * Math.PI) / 180;
  const u = { x: Math.cos(rad), y: Math.sin(rad) };    // along one side
  const w = { x: -Math.sin(rad), y: Math.cos(rad) };   // along the other
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const half = { x: (b.x - a.x) / 2, y: (b.y - a.y) / 2 };
  const hu = half.x * u.x + half.y * u.y;
  const hw = half.x * w.x + half.y * w.y;
  const at = (su, sw) => ({ x: mid.x + su * hu * u.x + sw * hw * w.x, y: mid.y + su * hu * u.y + sw * hw * w.y });
  return [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
} // end rectangleCornersFromPair

/* midpoint: the point half way between a and b. */
function midpoint(a, b) {
    return new Point((a.x + b.x)/2, (a.y + b.y)/2);
} // end midpoint
/* _m: the point half way between a and b (short name for midpoint; kept because saved pattern scripts call it). */
function _m(a, b) {
    return midpoint(a, b);
} // end _m


/* printCircNum: a number in a small circle at pt (in Final mode it only counts, drawState.ctr). */
function printCircNum(pt, num = 9999) {
  if (drawState.final) {
     drawState.ctr++;
     return;
  }
  drawCircle(pt, 8, "black");
  ctx.save();
  ctx.fillStyle = "black";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const at = mapPoint(pt);       // the number goes where the circle does, in a figure layer too
  if (num === 9999) {
    ctx.fillText(drawState.ctr, at.x, at.y);
    drawState.ctr++;
  } else
    ctx.fillText(num, at.x, at.y);
  ctx.restore();
} // end printCircNum

/* printText: text drawn at pt. */
function printText(text, pt) {

  if (!ctx) throw new Error("printText: ctx is null (canvas not initialized / ctx getter failing)");

  if (!pt) throw new Error("printText: pt missing");
  if (pt.x === undefined || pt.y === undefined) throw new Error("printText: pt missing x/y");

  ctx.save();

  // Make text visible and deterministic
  ctx.font = "16px sans-serif";
  ctx.textBaseline = "top";
  ctx.fillStyle = "blue";

  ctx.fillText(String(text), pt.x, pt.y);

  ctx.restore();

} // end printText


/* printTitle: sets the drawing's title (drawState.title). */
function printTitle(text = "No Title") {
  drawState.title = text;
} // end printTitle

/////////////////////////////////////////////////////////////////////////
// stitcher
//    returns an array of lines
/////////////////////////////////////////////////////////////////////////
function stitcher(arm1, arm2) {
  if (arm1.length > arm2.length) {
    [arm1, arm2] = [arm2, arm1];
  }
  const lines = [];
  for (let i = 0; i < arm1.length; i++) {
    lines.push(new Line(arm1[i], arm2[i]));
  }
  return lines;
} // end stitcher

/**
 * PTSONLINE
 *
 * Generate equally spaced points along a line segment,
 * using transforms stored in thing.lineTransform.
 *
 * Supported types:
 *   "straight"      – evenly spaced points start → end
 *   "flexAtMiddle"  – deflect at midpoint, endpoints fixed
 *   "bendAtMid"     – deflect at midpoint, replace far endpoint
 *
 * @param {StringThing} thing - must have steps and lineTransform { type, angle }
 * @param {Line} line - line with start and end Points
 * @returns {Point[]} array of generated points
 */
function ptsOnLine(thing, line) {
  let numSteps = thing.steps;
  numSteps ??= thing.numNodes;
  if (numSteps <= 0) return [];

  const { type = "straight", angle = 0 } = thing.lineTransform || {};
  const { start, end } = line;

  // --- base helper: straight interpolation ---
  function ptsOnStraightLine(p1, p2, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push(new Point(p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t));
    }
    return pts;
  }

  // --- DEFLECTION HELPER ---
  const angleRad = toRadians(angle);
  /* deflectPoint: the point distance away from origin in the direction angle (radians). */
  function deflectPoint(origin, angle, distance) {
    return new Point(
      origin.x + distance * Math.cos(angle),
      origin.y + distance * Math.sin(angle)
    );
  }

  // --- DISPATCHER ---
  if (type === "straight") {
    return ptsOnStraightLine(start, end, numSteps);
  }

    const mid = midpoint(start, end);
    const baseAngle = Math.atan2(end.y - start.y, end.x - start.x);
  const halfLen = start.distanceTo(end) / 2;
  if (type === "flexAtMiddle") {
      // bend point off to the side, but endpoints fixed
      const bendPt = deflectPoint(
	  mid,
	  baseAngle + Math.PI / 2,
	  halfLen * Math.sin(angleRad)
      );

    const firstHalf = ptsOnStraightLine(
      start,
      bendPt,
      Math.floor(numSteps / 2)
    );
    const secondHalf = ptsOnStraightLine(bendPt, end, Math.max(1, Math.ceil(numSteps / 2)));
    return [...firstHalf, ...secondHalf.slice(1)];
  }

  if (type === "bendAtMid") {
    // bend point becomes new endpoint
    const bendPt = deflectPoint(mid, baseAngle + angleRad, halfLen);

    const firstHalf  = ptsOnStraightLine(start, mid, Math.max(1, Math.floor(numSteps / 2)));   // one step still has two halves
    const secondHalf = ptsOnStraightLine(mid, bendPt, Math.max(1, Math.ceil(numSteps / 2)));
    return [...firstHalf, ...secondHalf.slice(1)];
  }

  // fallback → straight
  return ptsOnStraightLine(start, end, numSteps);
} // end ptsOnLine

/* getPreviousIndex: the index before i in a ring of length items (0 wraps to the last). */
function getPreviousIndex(i, length) {
  return i === 0 ? length - 1 : i - 1;
} // end getPreviousIndex

//////////////////////////////////////////////////////////////////
/*
====================================================================
numbersToPoints(coords)
--------------------------------------------------------------------
PURPOSE
- Normalize mixed “index-or-point” inputs into actual Point objects.
- Accepts numbers (indices into drawState.pts), Point objects, or
  arrays containing any mix of the two.
- This allows higher-level drawing code to stay concise and flexible
  without caring how points are referenced.

INPUT
- coords may be:
    1) An array containing:
         - numbers → treated as indices into drawState.pts
         - Point objects → passed through unchanged
    2) A single number
         - treated as an index into drawState.pts
    3) A single Point object
         - passed through unchanged

ASSUMPTIONS
- drawState.pts exists and contains valid Point objects.
- No bounds checking is performed; invalid indices should fail fast.

RETURN
- If coords is an array:
    → returns a new array of Point objects
- If coords is a number:
    → returns drawState.pts[coords]
- Otherwise:
    → returns coords unchanged (assumed to be a Point)

DESIGN NOTES
- This function performs *no copying* of Point objects; it returns
  references to existing points.
- This is intentional so that dragging or mutating a point updates
  all dependent geometry.
- Mixed arrays (numbers + Points) are supported by design.
====================================================================
*/

function numbersToPoints(coords) {

    // Case 1: coords is an array (mixed indices and/or Points)
    if (Array.isArray(coords)) {

        let nodes = [];

        for (let i = 0; i < coords.length; i++) {

            // If element is a number, treat it as an index
            // into drawState.pts
            if (typeof coords[i] === "number") {
                nodes.push(drawState.pts[coords[i]]);
            }

            // Otherwise assume it is already a Point
            else {
                nodes.push(coords[i]);
            }

        }

        return nodes;
    }

    // Case 2: coords is a single number → index into drawState.pts
    if (typeof coords === "number") {
        return drawState.pts[coords];
    }

    // Case 3: coords is assumed to already be a Point
    return coords;

} // end numbersToPoints


/* comparePoints: true when two points are the same to two decimal places. */
function comparePoints(pt1,pt2) {
  // Rounded as numbers, so that -0.001 and 0.001 are both 0 (as text they are "-0.00" and "0.00").
  const same = (a, b) => Math.round(a * 100) === Math.round(b * 100);
  return same(pt1.x, pt2.x) && same(pt1.y, pt2.y);
} // end comparePoints

/* getLineEquation: the equation of the line through two points, as text ("y = mx + b", or "x = c" when vertical). */
function getLineEquation(pt1, pt2) {

  if (pt2.x - pt1.x === 0) {  // vertical line
    return "x = " + pt1.x;
  }

  const m = (pt2.y - pt1.y) / (pt2.x - pt1.x);
  const b = pt1.y - m * pt1.x;

  return "y = " + m + "x + " + b;

} // end getLineEquation


/* setPt: adds a point to drawState.pts, draws its number unless draw is false, and returns its index. */
function setPt(pt,draw=true) {
    drawState.pts.push(pt);
	  if (draw)
	    printCircNum(pt);
	  return drawState.pts.length - 1;
} // end setPt

/////////////////////////////////////////////////////////////////
// drawPairs: draw the lines a connector returned (draw/connectors.js).
// pairs is an array of [a, b]; each goes through drawLine, so Final mode,
// figure transforms and the print aids see it like any other line.
/////////////////////////////////////////////////////////////////
function drawPairs(pairs, color = "blue", lineWidth = 1) {
    for (const [a, b] of pairs) drawLine(a, b, color, lineWidth);
} // end drawPairs

export {
  toRadians,
  toDegrees,
  comparePoints,
  convertParabPtsToLines,
  createPrintNodes,
  drawParabs,
  displayPoint,
  drawCircle,
  drawNodes,
  drawLines,
  drawLinesWithin,
  drawLinesAround,
  drawManyLines,
  drawALine,
  drawLine,
  drawPairs,
  getLineEquation,
  midpoint,
  _m,
  printCircNum,
  printText,
  printTitle,
  setPt,
  stitcher,
  ptsOnLine,
  getPreviousIndex,
  numbersToPoints
};
