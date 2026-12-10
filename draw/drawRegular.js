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
import { createNodes } from "/draw/createNodes.js";
import { noteArm, lineArm } from "/draw/infrastructure.js";
import { Line, Point, StringThing }       from "../classes/classes.js";
import {  drawLines, drawParabs, drawNodes, drawLine, toRadians,
	 ptsOnLine, stitcher, getPreviousIndex, midpoint }  from "./drawUtilities.js";

/* createArms: the points along each line (the arms that get stitched), each trimmed by the truncate and
   shorten settings. Given a name, the lines are infrastructure (the lines Figures puts nails and welds on)
   and each is noted as name + its number: "radial0", "radial1"... (draw/infrastructure.js). Given a list of
   names, line i is noted as names[i]. */
function createArms(thing, lines, name = null) {
  const arms = [];
  for (let i = 0; i < lines.length; i++) {
    const pts = ptsOnLine(thing, lines[i]);
    if (name) noteArm(lineArm(Array.isArray(name) ? name[i] : name + i, thing, lines[i], pts));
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

/* parabolaArms: a Parabola's two arms, start to corner (points[0] to points[1]) and corner to end (points[1]
   to points[2]), each trimmed as createArms trims every arm. They are infrastructure: "arm1" and "arm2". */
function parabolaArms(thing) {
  const [start, corner, end] = thing.points.map((pt) => new Point(pt.x, pt.y));
  return createArms(thing, [new Line(start, corner), new Line(corner, end)], ["arm1", "arm2"]);
} // end parabolaArms

/* drawParabola: Parabola: its two arms stitched point for point, the way the corners of a Regular Polygon or
   an Inverse Star are, so a piece Break apart makes draws exactly what it came from. */
function drawParabola(thing) {
  const [arm1, arm2] = parabolaArms(thing);
  drawParabs(thing, createParabs(thing, [arm1], [arm2]));
} // end drawParabola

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
   function drawParab(thing, pts) {
    if (pts.length === 3) pts.splice(1, 0, pts[1]);
    const line1 = new Line(pts[0], pts[1]);
    const line2 = new Line(pts[2], pts[3]);
    const savedTransform = thing.lineTransform;
    thing.lineTransform = 0;
    let arm1 = ptsOnLine(thing, line1);
    arm1 = changeLine(arm1, thing.truncate, thing.shorten);
    thing.lineTransform = savedTransform;
    const arm2 = ptsOnLine(thing, line2);
    drawLines(thing, stitcher(arm1, arm2));

    return { start: arm1[0], end: arm1[arm1.length - 1] };  // trimmed endpoints
  }



/* ------------------------------------------------------------
   circularParabolaLines(thing)
   The lines a Circular Parabola stitches between: { spokes, rim }.
   spokes: one arm (an array of points, Steps + 1 of them, Shorten
   applied) from the centre to each of the Nodes points on the circle.
   rim: the Nodes x Steps points round the circle, in order. The spokes
   ("spoke0"...) and the rim ("rim") are infrastructure, noted for Figures
   as they are made (draw/infrastructure.js), so the lines Figures puts
   nails on and the drawing cannot disagree.
   ------------------------------------------------------------ */
function circularParabolaLines(thing) {
  const origNodes = thing.numNodes;
  const spokes = createArms(thing, createLinesFromNodesMiddle(createNodes(thing), thing.midpoint), "spoke");
  thing.numNodes = origNodes * thing.steps;
  const rim = createNodes(thing, "rim");
  thing.numNodes = origNodes;
  return { spokes, rim };
} // end circularParabolaLines


/* drawCircularParabola: Circular Parabola: arms taken round the ring of nodes, each stitched to the next. */
function drawCircularParabola(thing) {

  const numSteps = thing.steps;

  // ------------------------------------------------------------
  // Arms1: radial arms from center to the N polygon nodes.
  // Arms2: subdivide the circle perimeter into N arc-arms,
  // each with (numSteps + 1) points INCLUDING BOTH ENDPOINTS.
  // ------------------------------------------------------------
  const origNodes = thing.numNodes;
  const lines = circularParabolaLines(thing);
  let arms1 = lines.spokes;
  thing.numNodes = origNodes * numSteps;
  let nodes = lines.rim;

  // Confining circle
  drawNodes(thing, nodes);

  /* buildWrappedArm: steps+1 nodes of the ring from startIndex, wrapping past the last node to the first. */
  function buildWrappedArm(circleNodes, startIndex, steps) {
    const arm = [];
    for (let k = 0; k <= steps; k++) {
      arm.push(circleNodes[(startIndex + k) % circleNodes.length]);
    }
    return arm;
  } // end buildWrappedArm

  let arms2 = [];
  for (let i = 0; i < nodes.length; i += numSteps) {
    arms2.push(buildWrappedArm(nodes, i, numSteps));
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
  arms2 = createArms(thing, linesOuter);
  arms2 = [arms2[arms2.length - 1], ...arms2.slice(0, -1)];
  parabs = createParabs(thing, arms1, arms2);
  drawParabs(thing, parabs);
  // displayPoint(thing.midpoint);
}

/* regularPolygonParabolas: the corners drawRegularPolygon stitches, as data instead of pixels (Break apart):
   one [start, corner, end] per corner, each side running from one node to the next. The points are the
   untrimmed ones: a Parabola trims its arms as createArms does, so given the same Steps, Shorten and Trim
   it draws exactly the same stitches. */
function regularPolygonParabolas(thing) {
  return polygonParabolas(createNodes(thing));
} // end regularPolygonParabolas

/* polygonParabolas: the corners of any polygon, in order round it, as data for Break apart: one
   [start, corner, end] per corner (10 December: regularPolygonParabolas is this with the nodes of a regular polygon). */
function polygonParabolas(corners) {
  const n = corners.length;
  const parts = [];
  for (let i = 0; i < n; i++) parts.push([corners[i], corners[(i + 1) % n], corners[(i + 2) % n]]);
  return parts;
} // end polygonParabolas


/* inverseStarParabolas: the corners drawInverseStar stitches, as data instead of pixels (Break apart), in the
   same shape as regularPolygonParabolas(). Each spoke (centre to node i) is stitched twice: with the side from
   node i to the next node, and with the side from node i back to the one before. So two per node. */
function inverseStarParabolas(thing) {
  const nodes = createNodes(thing);
  const n = nodes.length;
  const centre = thing.midpoint;
  const parts = [];
  for (let i = 0; i < n; i++) parts.push([centre, nodes[i], nodes[(i + 1) % n]]);
  for (let i = 0; i < n; i++) parts.push([centre, nodes[i], nodes[(i - 1 + n) % n]]);
  return parts;
} // end inverseStarParabolas


/* parabolaPieces: what Break apart returns, from corners in the shape regularPolygonParabolas() and
   inverseStarParabolas() give them: one Parabola per corner, as [{ key, params }], key being the registry key,
   with the original's Steps, Shorten, Trim, color and line width. Break apart then welds the pieces where
   their handles meet (figureBreakApart.js). */
function parabolaPieces(thing, parts) {
  return parts.map((corner) => ({
    key: "parabola",
    params: {
      points:    corner.map((pt) => ({ x: pt.x, y: pt.y })),
      steps:     thing.steps,
      truncate:  thing.truncate,
      shorten:   thing.shorten,
      color:     thing.color,
      lineWidth: thing.lineWidth
    }
  }));
} // end parabolaPieces

/* regularPolygonPieces: Break apart for a drawRegularPolygon object (Regular Polygon and Pursuit). */
function regularPolygonPieces(thing) {
  return parabolaPieces(thing, regularPolygonParabolas(thing));
} // end regularPolygonPieces

/* sidePieces: Break apart for a polygon with straight sides: one Line per side, from each corner to the next,
   with the original's Steps, color and line width (10 December). Each Line gets its own middle; Break apart welds
   the Lines where their ends meet (figureBreakApart.js). */
function sidePieces(thing, corners) {
  return corners.map((c, i) => {
    const d = corners[(i + 1) % corners.length];
    return {
      key: "drawLine",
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

/* inverseStarPieces: Break apart for Inverse Star: two Parabolas per node, each spoke with the side on
   either side of it. */
function inverseStarPieces(thing) {
  return parabolaPieces(thing, inverseStarParabolas(thing));
} // end inverseStarPieces


/* drawRegularPolygon: a regular polygon with a stitched corner between each pair of neighbouring sides. */
/* regularPolygonSides: the arms a regular polygon stitches between: one per
   side, an array of points each (createArms). The drawing and the points
   Figures can select (Pursuit's infrastructure(), S42) both use it. */
function regularPolygonSides(thing) {
  return polygonSides(thing, createNodes(thing));
} // end regularPolygonSides


/* ------------------------------------------------------------
   Polygons, rectangles (9 December). Each layer turns its own
   definition into corners and hands them to the polygon layer:
     drawRectangle  four corners, kept a rectangle -> polygon
     drawPolygon    any corners, in order    -> sides -> points
   so a rectangle is a polygon, as Barry has it, and every polygon's
   sides are the same kind of line (named "side0"... for Figures).
   ------------------------------------------------------------ */

/* polygonSides: a polygon's sides as arms: from each corner to the next round the ring, thing.steps points
   on each (createArms), so the corners are always points. They are infrastructure: "side0", "side1"... */
function polygonSides(thing, corners) {
  return createArms(thing, createLinesFromNodesOuter(corners), "side");
} // end polygonSides

/* drawArms: each arm drawn point to point, so Final shows its points. */
function drawArms(thing, arms) {
  for (const arm of arms) {
    for (let i = 0; i + 1 < arm.length; i++) drawLine(arm[i], arm[i + 1], thing.color, thing.lineWidth);
  }
} // end drawArms

/* drawPolygon: a polygon's outline from its corners, in order round it. */
function drawPolygon(thing, corners) {
  drawArms(thing, polygonSides(thing, corners));
} // end drawPolygon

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

/* drawRectangle: Rectangle: its four corners (points, in order round it) drawn as a polygon. The corners are
   kept a rectangle by the object's update (fitRectangle), so drawing takes them as they are. */
function drawRectangle(thing) {
  drawPolygon(thing, thing.points);
} // end drawRectangle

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

export {
    drawAParab, drawParabola, parabolaArms,
    drawCircularParabola,
    circularParabolaLines,
    regularPolygonSides,
    polygonSides, drawPolygon, drawArms,
    rectangleRest, movedCorner, fitRectangle, squareCorner, drawRectangle, rectanglePieces,
    polygonParabolas,
    drawInnerStar,
    drawInverseStar,
    drawManyParabs,
    drawParab,
    drawRegularPolygon,
    regularPolygonParabolas, regularPolygonPieces,
    inverseStarParabolas, inverseStarPieces,
    drawRegularPolygonCorner,
    drawRegularPolygonTouch,
    createLinesFromNodesMiddle,
    createLinesFromNodesOuter,
    createArms
};
