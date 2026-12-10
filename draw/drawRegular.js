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
	 ptsOnLine, stitcher, getPreviousIndex }            from "./drawUtilities.js";

/* createArms: the points along each line (the arms that get stitched), each trimmed by the truncate and
   shorten settings. Given a name, the lines are infrastructure (the lines Figures puts nails and welds on)
   and each is noted as name + its number: "radial0", "radial1"... (draw/infrastructure.js). */
function createArms(thing, lines, name = null) {
  const arms = [];
  for (let i = 0; i < lines.length; i++) {
    const pts = ptsOnLine(thing, lines[i]);
    if (name) noteArm(lineArm(name + i, thing, lines[i], pts));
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


/* parabolaPieces: what Break apart returns, from parts in the shape regularPolygonParabolas() and
   inverseStarParabolas() give them: one Parabola per part, as [{ key, params }], key being the registry key.
   Shorten and Trim are already built into the points and the step count, so the pieces start with none. */
function parabolaPieces(thing, parts) {
  return parts.map((part) => ({
    key: "parabola",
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
} // end parabolaPieces

/* regularPolygonPieces: Break apart for a drawRegularPolygon object (Regular Polygon and Pursuit). */
function regularPolygonPieces(thing) {
  return parabolaPieces(thing, regularPolygonParabolas(thing));
} // end regularPolygonPieces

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
     drawRectangle  two corners and an angle -> four corners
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

/* rectangleCorners: a rectangle's four corners, going round from the first, given two opposite corners
   (thing.points[0] and [1]) and the angle of its sides (thing.rotate, degrees). The other two corners are
   where the sides from the given corners, along u and along v, meet. */
function rectangleCorners(thing) {
  const [a, b] = thing.points;
  const { u } = sideDirections(thing.rotate);
  const along = (b.x - a.x) * u.x + (b.y - a.y) * u.y;      // how far b is from a along the first side
  return [new Point(a.x, a.y),
          new Point(a.x + along * u.x, a.y + along * u.y),
          new Point(b.x, b.y),
          new Point(b.x - along * u.x, b.y - along * u.y)];
} // end rectangleCorners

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

/* drawRectangle: Rectangle: two opposite corners (points[0], points[1]) and the angle of its sides (rotate,
   degrees) make four corners, drawn as a polygon. */
function drawRectangle(thing) {
  drawPolygon(thing, rectangleCorners(thing));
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
    drawAParab,
    drawCircularParabola,
    circularParabolaLines,
    regularPolygonSides,
    polygonSides, drawPolygon, drawArms,
    rectangleCorners, squareCorner, drawRectangle,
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
