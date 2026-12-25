# Functions by file

Made by `npm run dictionary` (tests/functionDictionary.mjs), the same entries as docs/FUNCTIONS.md, grouped by file in file order. Do not edit by hand.

## classes/classes.js

- `withStringThingDefaults` (line 10): params with StringThing's default added for each control the object has that its params leave out (19 December).

## classes/linkedCircles.js

- `getMidpointSet` (line 118): Returns the predefined midpoint array for a given circle count.
- `clonePoints` (line 147): Creates a deep-ish clone of an array of Points.
- `validateLinkMode` (line 164): Ensures mode is one of the three supported strings.

## classes/overlayClass.js

- `getMidpointSet` (line 127): Returns the predefined midpoint array for a given circle count.
- `clonePoints` (line 156): Creates a deep-ish clone of an array of Points.
- `validateLinkMode` (line 173): Ensures mode is one of the three supported strings.

## common/solveNested.js

- `solveNested` (line 42): (17 December) A container is a rigid frame from outside (Barry, 17 December).

## draw/background.js

- `background` (line 5): fills the shared canvas with a colour and, if grid is true, draws a light grid over it.
- `drawSpeckledRadialGradient` (line 70): PURPOSE Draw a “speckle field” whose density is LOW near the center and HIGH near the edges.
- `clamp01` (line 110): v kept between 0 and 1.
- `edgeWeight` (line 118): Probability and alpha both ramp UP toward edges.

## draw/breakApart.js

- `hasBreakApart` (line 83): check for a registered piece builder without computing any pieces.
- `breakApartPieces` (line 88): dispatch to the registered piece builder when the object supports breakup.
- `apartWedges` (line 94): each wedge's rest handle (the middle of its outer side between node k and node k+1) and its bisector direction (from the centre through that handle, as a uni...
- `wedgeParts` (line 108): the two Parabolas of one wedge, as { line1, line2 } Lines, moved by (dx, dy) along the bisector.

## draw/centre.js

- `hasCentre` (line 17): identify registry objects with a known centre convention.
- `centreOf` (line 22): find the object's centre using its registry parameter convention.

## draw/color.js

- `calculateTintAndShade` (line 3): a lighter (tint) and a darker (shade) version of a colour, percentage of the way to white and to black.
- `rgbToHex` (line 47): RGB → hex helper
- `colourNameToHex` (line 75): a CSS colour name ("aliceblue") as its hex code, or false if the name is not known.

## draw/connectors.js

- `pairwise` (line 49): point i of A joined to point i+offset of B.
- `corner` (line 78): the curve stitch most used in the ideabook.
- `chords` (line 87): within one array, point i joined to point i+skip.
- `growingChords` (line 103): round a loop (wrap false: along an open line), point i joined to point i + skip0 + i*grow.
- `timesTable` (line 119): round a loop of n points, point i joined to point (i*factor) mod n.
- `allPairs` (line 132): every point joined to every other, each pair once.
- `polyline` (line 143): each point joined to the next.
- `mesh` (line 154): a grid given as rows (an array of arrays of points).

## draw/createNodes.js

- `createNodes` (line 30): the points (nodes) round an object's ellipse or circle, from its settings: how many, rotation, x and y scale, spacing bias and jitter.

## draw/curves.js

- `ring` (line 38): n points, point i at parameter t = i/n of a full turn, from a function giving the point (as a fraction of r) for an angle t.
- `rosePoints` (line 52): the rose curve r = cos(k t).
- `lissajousPoints` (line 60): x = sin(a t + phase), y = sin(b t).
- `epicycloidPoints` (line 69): the path of a point on a small circle rolling round the outside of a big one; lobes is how many cusps.
- `hypocycloidPoints` (line 79): a small circle rolling round the inside of a big one; cusps is how many points the star has (3 a deltoid, 4 an astroid).
- `astroidPoints` (line 88): the four-cusped hypocycloid, x = cos^3 t, y = sin^3 t.
- `cardioidPoints` (line 95): the heart, r = (1 + cos t) / 2: the epicycloid with one cusp, which sits at the centre c, the curve reaching r to the right.
- `limaconPoints` (line 102): r = (1 + loop cos t) / (1 + loop).
- `superellipsePoints` (line 110): |x|^p + |y|^p = 1.
- `archimedeanSpiralPoints` (line 119): an Archimedean spiral from the centre out to r, turns turns.
- `ellipsePoints` (line 132): an ellipse of half-width r and half-height r * ratio.
- `alongCorners` (line 141): n points spread evenly by distance round the closed outline through the corners given, starting at the first corner.
- `rectanglePoints` (line 159): a rectangle of half-width r and half-height r * ratio, with n points spread round its sides from the top left corner.
- `regularCorners` (line 168): the corners of a regular polygon, corners on a circle of radius r about c, the first corner at the top.
- `polygonPoints` (line 178): a regular polygon of the given number of sides, n points spread round its sides.

## draw/densityPlot.js

- `circlePoint` (line 74): the circle of radius 1.
- `hypocycloidPoint` (line 82): a function for the hypocycloid with that many cusps (a circle of radius 1 rolling inside a circle of radius cusps), shrunk to fit in the unit circle.
- `lemniscatePoint` (line 95): the lemniscate of Bernoulli (a figure eight lying on its side), reaching 1 on the x axis.
- `rosePoint` (line 105): a function for the rose r = cos(petalFactor * t).
- `squarePoint` (line 117): the outline of the square from -1 to 1, starting at the bottom left corner and going round once as t goes from 0 to 2 pi.
- `curveTable` (line 137): The curve placed on the canvas: the unit curve is made size pixels big and centred on (centreX, centreY), turned so up is up on the screen.
- `densityCounts` (line 155): The density plot: a count for each pixel (a Uint32Array, row by row, width * height long).
- `paletteTable` (line 221): 256 colours blended from the palette's stops, each packed as one number in the order the canvas wants (red lowest).
- `paintDensity` (line 248): Counts to colours, put on the canvas as one image.
- `densityControls` (line 285): The controls every density script has: k, size, how many samples, how the counts become colours, and whether to show the curve itself.
- `densityParams` (line 302): The starting values for those controls, with k as the script wants it.
- `densitySettings` (line 312): The shared settings as numbers, from the script's params (the sliders may hand over text).
- `drawCurveOutline` (line 330): The curve as 256 short lines, through drawLine, so Final mode and stepping see them.

## draw/drawEllipse.js

- `renderPattern` (line 29): INTERNAL EXECUTION ENGINE Consolidated logic for drawing patterns within a set of nodes.
- `drawStart` (line 42): Internal Pattern Helpers (Original Logic & Comments)
- `drawWithin` (line 62): length = how many nodes to cover starting at `start` (not an index).
- `drawEnd` (line 80): Draws the taper-down phase at the end of the pattern.
- `extendWithArms` (line 100): Helper: optionally extend ellipse with attached arms If arm1 shares first circle point, remove overlap before concat
- `adjustStartEnd` (line 118): where the stitching starts and ends on the ring of nodes, after the start skip and end skip settings; returns the new start, end and length.
- `drawInCircle` (line 189): In Circle, which is In Ellipse with both axes set from the radius.
- `drawInEllipse` (line 198): makes the ring of nodes for the object and stitches them (renderPattern).
- `pointAtArcLength` (line 208): Given cumulative arc-lengths (S) and corresponding points (X), returns the interpolated point at the specified arc length.
- `arcPoints` (line 242): PURPOSE: - Replaces the complex, multi-function legacy arc logic.
- `arcCurvature` (line 298): the points of a circular arc from pt1 to pt2 whose bend is set by curve (a thousandth-scale number, 0 for a straight line); numPoints samples it.

## draw/drawGuides.js

- `chosenKinds` (line 51): every guide kind switched on: the saved list (an older file may hold one name, not a list) and any of the object's own guide controls that are ticked.
- `guideLine` (line 61): one grey guide line from a to b.
- `drawGuides` (line 67): draws every guide the object has switched on, behind the object.

## draw/drawLinkedCircles.js

- `circlePoints` (line 22): The numPoints points evenly spaced around one circle, in the same order and starting angle drawLinkedCircles() stitches from.
- `buildAllToAllPairs` (line 33): every pair of circle numbers once, for the all-to-all link style.
- `buildCirclePairs` (line 47): which circles are linked, by link style: pairwise (each to the next), ring (pairwise and the last back to the first) or all to all.
- `drawLinkedCircles` (line 68): draws a Linked Circles object: validates it (it throws at once on a missing part, so the fault shows in the console), then stitches the circle pairs its link...

## draw/drawParametrics.js

- `drawPolar` (line 34): Converts polar function definitions into Cartesian parametric functions and then hands them off to the main drawing engine.
- `drawParametric` (line 55): The primary loop for evaluating, auto-fitting, and drawing the curve segments.
- `autoFitParametricToCanvas` (line 137): Measures the raw mathematical bounds of the curve and updates the 'scale' and 'mid' properties of the Parametric object to fit the canvas.
- `measureParametricBounds` (line 178): Evaluates the curve functions across all sample points to find the mathematical min/max bounding box.

## draw/drawPursuit.js

- `drawRabbitPursuitCurve` (line 9): the fox-and-rabbit pursuit curve: the fox always runs towards where the rabbit is now, and its path is drawn step by step.

## draw/drawRegular.js

- `createArms` (line 67): the points along each line (the arms that get stitched), each trimmed by the truncate and shorten settings.
- `createLinesFromNodesMiddle` (line 78): a line from the middle to each node: the spokes of a star.
- `createLinesFromNodesOuter` (line 87): a line from each node to the next, round the ring: the sides of a polygon.
- `createParabs` (line 104): Creates an array of parabolas by stitching together corresponding arms from two arrays.
- `drawManyParabs` (line 116): draws each stitched parabola of a list.
- `drawAParab` (line 121): stitches the corner made by two lines (line1 start to end, then line2) and draws it.
- `changeLine` (line 128): an arm with points removed: truncate drops points from the start, shorten from the end, always leaving at least two.
- `drawParab` (line 159): PURPOSE - Build two arms from two lines and stitch them into a parabola.
- `circularParabolaLines` (line 191): The lines a Circular Parabola stitches between: { spokes, rim }.
- `armOfPoints` (line 206): one entry of an object's infrastructure() (the lines Figures finds points on, S42) from an array of points: { id, points, steps, from, to }, each point copie...
- `wrappedArm` (line 214): steps+1 nodes of a ring from startIndex, wrapping past the last node to the first.
- `circularParabolaPieces` (line 227): the pieces Break apart once made for a Circular Parabola (13 December item 9, corrected 14 December), still given to anything that asks the registry for them.
- `drawCircularParabola` (line 270): the whole Circular Parabola, both sets of parabolas; or, given a sector (0 to numNodes - 1), only that wedge: its own rim arc and the two sets of parabolas t...
- `drawInnerStar` (line 327): a star of stitched corners between neighbouring spokes (lines from the middle to each node).
- `drawInverseStar` (line 341): Inverse Star: each spoke stitched to a side of the polygon, so the curves bow outward.
- `regularPolygonParabolas` (line 373): The parts drawRegularPolygon draws, as data instead of pixels (Phase 7c, Break apart).
- `inverseStarParabolas` (line 402): The parabolas drawInverseStar draws, as data instead of pixels (Break apart, v1-finish item 7), in the same shape as regularPolygonParabolas().
- `regularPolygonPieces` (line 427): what Break apart returns for a drawRegularPolygon object (Regular Polygon and Pursuit): one Parabola per entry of regularPolygonParabolas(), as [{ key, param...
- `regularPolygonSides` (line 450): the arms a regular polygon stitches between: one per side, an array of points each (createArms).
- `drawRegularPolygon` (line 455): each side of the polygon stitched to the next.
- `drawRegularPolygonCorner` (line 471): From each node, draw a curve-stitch parabola.
- `drawRegularPolygonTouch` (line 495): a regular polygon whose stitched curves touch across the middle (an even number of sides is used).
- `sideDirections` (line 520): the directions of a rectangle's sides at angle degrees: u along the first side, v across it (u turned a quarter turn).
- `rectangleRest` (line 529): the two corners next to anchor corner a (index anchorIndex) of a rectangle whose corner opposite a is at moved, the sides at angle degrees.
- `movedCorner` (line 542): the index of the first corner of points that is not where it was in seen, or -1 if none moved.
- `squareCorner` (line 548): where the second corner goes to make the rectangle from corner a to corner b, at angle degrees, a square: both sides as long as the longer one, each still on...
- `fitRectangle` (line 561): keep the four corners of a rectangle a rectangle after corner moved has been dragged (or, with square, made square).
- `drawRectangle` (line 574): the rectangle's sides from its four corners (thing.points, in order round it), each side drawn point to point (so Final shows the points) with steps points o...
- `trimmedRange` (line 616): The same clamp changeLine() applies, but returning the index window { from, to } instead of a cut-down array.

## draw/drawSpirals.js

- `drawEulerSpiral` (line 25): Example usage: const myCanvas = document.getElementById("myCanvas"); ;
- `drawFermatSpiral` (line 56): a Fermat spiral (radius grows with the square root of the angle), from scale, turns and gap.
- `drawLogarithmicSpiral` (line 104):  drawLogarithmicSpiral    r is the radius from the origin.
- `drawPureSpiral` (line 136): an Archimedean spiral drawn as a smooth line: radius grows by spread for every radian, up to maxAngle.
- `drawPureSpiralA` (line 166): an Archimedean spiral drawn as short straight steps, 60 to a turn, gap apart, for numRotations turns.
- `drawPureSpiralB` (line 193): points along a spiral, 10 degrees apart, drawn as dots (ptsToDraw of them).
- `drawSpiral` (line 217): lines between points stepping round a set of containers (rings) at the given intervals: the general spiral routine used by spiral scripts.
- `drawTheodorusSpiral` (line 269): FUNCTION TO DRAW A SINGLE TRIANGLE SEGMENT
- `drawTriangle` (line 273): FUNCTION TO DRAW A SINGLE TRIANGLE SEGMENT

## draw/drawState.js

- `resetDrawStateForScript` (line 78): Puts drawState back to its starting values before a pattern or gallery script runs, so nothing one script leaves behind reaches the next: the point list (pts...
- `resetCanvas` (line 94): Clears the bitmap and resets the context state.
- `startClock` (line 179): the drawing named by what may run for drawState.timeLimit milliseconds from now.
- `stopClock` (line 186): the drawing has finished; no limit applies until the next start.
- `checkClock` (line 192): throws if the drawing has run past its deadline.

## draw/drawTransform.js

- `newTransform` (line 95): A fresh identity transform: no turn, no shift.
- `applyTransform` (line 109): Object space to canvas space: turn about the object-space origin (0, 0) by t.angle, then shift by (t.tx, t.ty).
- `inverseTransform` (line 131): The object point that the transform sends to canvas point (x, y).
- `translateTransform` (line 158): The same transform, moved (dx, dy) canvas pixels.
- `rotateTransformAbout` (line 179): Turns the whole picture by d radians about the canvas point (cx, cy).
- `scaleTransformAbout` (line 197): Makes the whole picture f times the size about the canvas point (cx, cy) (S41).
- `linearOf` (line 212): The turn, size and stretch of a transform as four numbers (see the header).
- `mapTransform` (line 234): The layer's transform after the canvas map (header): first the layer's own transform, then the map.
- `transformFromLinear` (line 255): a transform from the four numbers.
- `applyMap` (line 271): a canvas point through a map.
- `mapAbout` (line 278): the map doing the four numbers L about the canvas point (cx, cy), which stays where it is:  p -> c + L (p - c).
- `stretchMap` (line 295): A stretch by f along the direction (ux, uy) (a unit vector), through (cx, cy): distances along that direction are multiplied by f, distances across it stay.
- `mapFromThree` (line 309): The one map sending the three canvas points from[0..2] to to[0..2] (TP2: a frame's corners before and after an edit).
- `fitMap` (line 344): The map that best sends the points from[i] to to[i] (TP2: a frame's handles before and after an edit), and worst, the largest distance in pixels between wher...
- `mapPoint` (line 397): the point as drawn, using the transform of the layer being drawn (drawState.transform).
- `newBounds` (line 407): An empty extent: every real point will be smaller than Infinity and larger than -Infinity, so the first noteBounds() call sets all four.
- `noteBounds` (line 419): include pt in drawState.bounds (object space), if the caller has asked for bounds by setting drawState.bounds.

## draw/drawUnicorns.js

- `crossHair` (line 9): a grey cross 40 pixels wide over each point, to mark it.
- `drawCycloid` (line 25): Cycloid: the ring of nodes joined by the times-table rule, numCycloids loops.
- `drawMysticRose` (line 52): Mystic Rose: every node joined to every other node.
- `drawRadiate` (line 65): Radiate: lines from one point (radialPt) to evenly spaced points along a line.

## draw/drawUtilities.js

- `createPrintNodes` (line 70): CREATE PRINT NODES
- `fourPoints` (line 92): a 3-point corner as four points, its middle point doubled; the caller's list is left alone.
- `convertParabPtsToLines` (line 99): each parabola given as 3 or 4 points turned into its two lines (a 3-point corner has its middle point doubled).
- `drawManyParabs` (line 111): draws each parabola of a list (3-point corners have their middle point doubled first).
- `drawParabs` (line 119): draws the stitch lines of each parabola, leaving out the last thing.truncate lines.
- `displayPoint` (line 137): marks a point with a filled circle on the canvas (radius 4, red unless a colour is given); a debugging aid.
- `drawCircle` (line 158): a stroked circle (not filled).
- `drawNodes` (line 210): joins the nodes in order round the ring, the last back to the first: the outline of the shape.
- `drawManyLines` (line 259): PURPOSE Draw a set of straight-line connections between points in an array, using a configurable skip pattern.
- `noteFan` (line 297): while line ends are being collected (drawState.collect), notes that the ends from start to now came from one set of stitches (a fan).
- `drawLines` (line 307): draws each Line of a list; with close, also joins the last line's end to the first line's start.
- `drawLinesAround` (line 362): PURPOSE - Draw a sequence of straight-line segments between points in ptArray, where each point i is connected to point (i + skip).
- `drawLinesWithin` (line 403): PURPOSE - Draw many straight line segments between points in an array.
- `drawALine` (line 443): draws one Line object ({start, end}) through drawLine; a bad object is reported and skipped.
- `drawLine` (line 455): the one way registry objects draw a line (see the header above for the cases it accepts, Final mode, the layer transform and stepping).
- `strokeLine` (line 556): puts one line on the canvas, from pt1 to pt2 in canvas space.
- `rectangleCornersFromPair` (line 576): the four corners of a rectangle from two opposite corners a and b and the angle of its sides (degrees).
- `midpoint` (line 589): the point half way between a and b.
- `_m` (line 593): the point half way between a and b (short name for midpoint; kept because saved pattern scripts call it).
- `printCircNum` (line 599): a number in a small circle at pt (in Final mode it only counts, drawState.ctr).
- `printText` (line 619): text drawn at pt.
- `printTitle` (line 641): sets the drawing's title (drawState.title).
- `stitcher` (line 649):    returns an array of lines
- `ptsOnLine` (line 675): PTSONLINE Generate equally spaced points along a line segment, using transforms stored in thing.lineTransform.
- `ptsOnStraightLine` (line 684): --- base helper: straight interpolation ---
- `deflectPoint` (line 696): the point distance away from origin in the direction angle (radians).
- `getPreviousIndex` (line 742): the index before i in a ring of length items (0 wraps to the last).
- `numbersToPoints` (line 789): PURPOSE - Normalize mixed “index-or-point” inputs into actual Point objects.
- `comparePoints` (line 826): true when two points are the same to two decimal places.
- `getLineEquation` (line 833): the equation of the line through two points, as text ("y = mx + b", or "x = c" when vertical).
- `setPt` (line 848): adds a point to drawState.pts, draws its number unless draw is false, and returns its index.
- `drawPairs` (line 860): draw the lines a connector returned (draw/connectors.js).

## draw/drawVirtual.js

- `drawVirtualPieces` (line 24): draws each break-apart piece of a Draw object.

## draw/fourierCurves.js

- `curveLoop` (line 49): n points of the chosen curve, centred on 0, 0 and about 1 across.
- `centreOf` (line 62): the mean of the points.
- `rippled` (line 77): the loop with a ripple added, so there is fine detail for a filter to take out or keep.
- `fitFor` (line 104): the scale, offsetX and offsetY that fit the points in a w by h canvas inside a margin, keeping their proportions, with their bounding box centred.
- `fittedToCanvas` (line 121): the points scaled and moved by fitFor.

## draw/guideKinds.js

- `ownGuideKinds` (line 27): the guides the object declares as its own macro controls, as [{ key, kind }].
- `drawsOnARing` (line 39): true when the object's drawing has nodes on an ellipse, the shape guides are made from.
- `guideKindsFor` (line 47): the guide kinds this object can be offered: none unless it draws on a ring; a kind the object already declares as its own control is not offered again.

## draw/infrastructure.js

- `plain` (line 42): a point as a plain { x, y }, so a recorded arm shares nothing with the drawing.
- `isBent` (line 49): true when the thing's lineTransform bends its lines (ptsOnLine in drawUtilities.js), so the points on a line are not on the straight run between its ends.
- `trimmedRange` (line 58): the clamp changeLine() (drawRegular.js) applies, as the index window { from, to } it leaves of an arm with steps + 1 points, instead of a cut-down array.
- `lineArm` (line 73): the arm for a line and the points put on it (before any trim): straight from end to end, or the points themselves when the line is bent; from..to is what the...
- `armOfPoints` (line 83): the arm for a run of points, all of it kept.
- `noteArm` (line 90): records one arm while collectArms is running; otherwise does nothing.
- `collectArms` (line 100): runs drawIt() with nothing drawn and returns the arms its builders recorded.

## draw/intersections.js

- `crossingOf` (line 58): where segment p1-p2 crosses segment p3-p4, as { x, y, ua, ub } (ua and ub: how far along each, 0 to 1), or null.
- `findIntersections` (line 73): see the header.

## draw/ringShared.js

- `upgradeOldStitch` (line 57): an object saved when Outline was a stitch choice (stitch "outline") becomes stitch "none" with the outline ticked.
- `stitchPairs` (line 67): the stitch lines for a list of points, by the stitch setting; none for "none".
- `ringInit` (line 77): the two handles, from the midpoint and the size, if not set yet.
- `ringUpdate` (line 92): keeps the handles and the size in step.
- `ringCurvePoints` (line 112): the object's points now.
- `varied` (line 121): the points with the Vary tab's wave (in and out from their middle) and shake applied; the same points when both are 0.
- `ringDraw` (line 138): the outline if ticked, then the stitch lines.

## draw/shapers.js

- `moved` (line 57): a copy of point p at (x, y).
- `linePoints` (line 64): steps+1 points evenly spaced from a to b, both ends included.
- `arcPoints` (line 77): n+1 points along a circular arc about centre c, radius r, from fromDeg to toDeg (degrees, clockwise on the canvas because y points down).
- `reversed` (line 89): the same points in the opposite order.
- `part` (line 97): the points from index `from` up to, but not including, index `to`.
- `everyNth` (line 103): every nth point, beginning at index `start`.
- `rotateStart` (line 113): treat the points as a closed loop and start it at index k.
- `translated` (line 122): every point moved by dx, dy.
- `rotated` (line 128): every point turned about centre c by deg degrees.
- `scaled` (line 137): every point moved toward or away from centre c by factor k.
- `mirrored` (line 144): every point reflected across the line through a and b.
- `fourierTerms` (line 162): the harmonics of a closed loop of points, by the discrete Fourier transform.
- `fourierFiltered` (line 189): the loop rebuilt from only the harmonics with from <= |f| <= to.
- `fourierSmoothed` (line 214): the same loop of points with only its lowest `keep` harmonics, so sharp corners and small wiggles go and the broad shape stays.
- `resampled` (line 222): n points spaced evenly by distance along the path the points make (corner to corner, not closed).
- `simplified` (line 252): drop points that change nothing.
- `markFarthest` (line 264): the working part of simplified.
- `distanceToLine` (line 280): how far p is from the line through a and b (from a itself if a and b are the same point).
- `isInside` (line 290): is point p inside the closed shape whose corners are given in order? (The even-odd rule: count how many edges a line from p to the right crosses; odd means i...
- `inside` (line 304): only the points inside the shape (nails within a boundary, or a pattern trimmed to a frame).
- `outside` (line 310): only the points outside the shape (a hole left in a pattern).
- `makeRandom` (line 317): a small seeded random number generator (mulberry32).
- `pathTangent` (line 331): the unit direction the path is heading at point i, found from the points either side of it (the first and last use their one neighbour).
- `wavedRadial` (line 345): push each point toward or away from the centre c by a sine wave of its place in the array.
- `wavedAlong` (line 360): slide each point forward or back along the path by a sine wave of its place in the array (amp pixels at most, cycles waves along the array, deg shifts the wa...
- `smoothNoised` (line 372): push each point sideways (at right angles to the path) by a smooth wander.
- `shaken` (line 393): move every point in a random direction by a bell-curve (Gaussian) amount, sigma pixels typical.
- `spacedAtLeast` (line 407): keep a point only if it is at least minDist from every point already kept, going through the array in order.
- `closePairs` (line 419): every pair of points closer together than minDist, as [i, j] with i less than j.

## draw/voronoiCells.js

- `seededRandom` (line 37): A function giving a new number from 0 up to 1 on each call, the same run of numbers for the same seed (the "mulberry32" routine).
- `clipToNearSide` (line 56): The part of the polygon cell nearer to site than to other: the cell cut by the line halfway between them.
- `voronoiCells` (line 85): One polygon (a list of corners) per site: its Voronoi cell within the canvas.
- `cellCentre` (line 102): The centre of a polygon's area (its centroid), from the shoelace sums.
- `polygonArea` (line 126): The area of a polygon (the shoelace sum), always positive.
- `evenCells` (line 143): The sites and their cells: count sites scattered by the seed, then moved to their cells' centres evenness times (Lloyd's method).

## draw/wedgeSlide.js

- `slideWedge` (line 17): the slides after wedge `which` is set to s.

## drawRegistry/curve_stitch/inverseStar.js

- `drawApartWedges` (line 175): draws each wedge moved by its slide along its bisector.

## drawRegistry/drawRegistry.js

- `drawnInfrastructure` (line 70): Defaults (9 December, Barry: a definition gives only its differences).
- `supplyInfrastructure` (line 75): gives an entry the drawn lines.

## drawRegistry/parametrics/parametrics.js

- `parametricRingArm` (line 12): the curve's points as one ring for Figures, at most 720 of the samples evenly spaced.
- `setVariantAndRedraw` (line 88): switch the Parametrics curve to another variant (Four Circles, Four Ended ...) and draw it again.
- `buildCurveFromParams` (line 137): the settings the parametric drawing code needs, gathered from the object's params (centre, zoom, colour, line width, intersections ...).

## drawRegistry/shapes/polygon.js

- `pointsWithCorners` (line 32): about n points round the closed outline, and every corner among them (19 December: alongCorners could step over a corner, so the drawn outline cut past the h...
- `movedCorner` (line 50): the index of the first corner that differs from its place in seen, or -1.
- `applySliders` (line 60): Rotate, Scale, Move X and Move Y (19 December).
- `regularAbout` (line 87): sides corners on a circle about the centre of points, at the mean distance of points from that centre, the first corner where points[0] is.

## node/checkGuide.mjs

- `checklistChecks` (line 25): the lines of the "Changes to check" sections, as { text, ids }.
- `guideEntries` (line 40): the "### ids.
- `check` (line 57): the differences, one sentence each.

## node/check_ports.mjs

- `probe` (line 4): tries to open a server on port; answers whether the port is free.
- `main` (line 23): checks that ports 5173 (Vite) and 5174 (the Node service) are free, and stops start-up with a message naming any that are in use.

## node/copyBuildDocs.mjs

- `escapeHtml` (line 36): text made safe to put inside HTML.
- `inline` (line 43): the marks inside one line of text: `code`, **bold**, *italic*, [text](link).
- `tableRow` (line 57): the cells of one Markdown table line ("| a | b |").
- `markdownToHtml` (line 65): a Markdown document as the HTML of a page body.
- `titleOf` (line 137): the first heading of a Markdown document, else the fallback.
- `page` (line 144): a complete help page around a body.
- `copyBuildDocs` (line 151): empty help/BuildDocs and fill it again from docs/.

## node/createFigureService.mjs

- `createFigure` (line 34): writes a new figure file from a figure name, a category (made if new) and its objects.
- `createNewCategory` (line 125): Branch B — executed before Branch A when isNewCategory is true.
- `buildFigureScript` (line 171): Generates the ES module source for a figure file.
- `toSafeName` (line 254): Helpers

## node/drawNotesRequests.mjs

- `setDrawObjectNote` (line 32): the request (see the header).

## node/drawRegistryPaths.mjs

- `drawRegistryRoot` (line 32): the drawRegistry folder.
- `drawCategories` (line 37): every category folder (a folder holding at least one .js file), sorted.
- `drawObjectCategory` (line 46): the category folder holding <key>.js, or null.
- `drawObjectDir` (line 56): drawRegistry/<category>/<key>, or null if the object has no file.

## node/figureFiles.mjs

- `assertFileName` (line 48): refuses a name that cannot be a file name on Windows (< > : " | ? *, or a leading or trailing dot or space).
- `saveFigure` (line 65): writes figures/<category>/<name>.json atomically; refuses to overwrite unless asked (see the header).
- `setFigureCategories` (line 127): whether a saved figure is listed in Categories (and so can be inserted) as well as in Catalog, where every figure is (worklist 98).
- `addCategory` (line 159): The folder, an empty manifest, the line in directoryRegistry.json (kept sorted) and the help folder that mirrors it.

## node/generateHelpManifest.mjs

- `isHtmlFile` (line 52): true for a .html file name.
- `isSkippableDir` (line 57): folders never scanned (node_modules, .git).
- `sortCaseInsensitive` (line 62): compares two names ignoring upper and lower case, for sorting.
- `scanDir` (line 67): one folder of help/ as the manifest shape: its page names, or an object of its subfolders.

## node/homeListRequests.mjs

- `writeChecklist` (line 29): the request (see the header above).
- `listHelpTopics` (line 51): TASK: listHelpTopics The topics in one help folder, for Home > Help (ui/home/homeHelp.js): every .html file under help/<folder>, with the title from its <title>
- `decodeEntities` (line 74): the few HTML entities a title is likely to hold.

## node/libraryIndex.mjs

- `readJsonQuietly` (line 65): a JSON file's contents, or the fallback if it is missing or unreadable (a broken notes file must not break a list).
- `categoriesOf` (line 71): the category folders of a library, in order.
- `itemsOf` (line 84): the items of one category folder, as list entries.
- `listLibrary` (line 104): the request.
- `listHomeItems` (line 139): the request (see the header above).

## node/logAndEditorRequests.mjs

- `listLogFiles` (line 36): TASK: listLogFiles DESCRIPTION Returns newest N log files from ./utilities/logfiles.
- `deleteLogFiles` (line 92): TASK: deleteLogFiles (9 December 2026) Deletes log files the person has agreed to delete (Show Logs offers the ones older than Settings > Housekeeping > Keep...
- `readLogFile` (line 124): TASK: readLogFile DESCRIPTION Reads one logfile from ./utilities/logfiles and returns text.
- `openInEditor` (line 181): the request (see the header above).
- `launchDetached` (line 231): Starts a command detached from this service.
- `appendErrorLog` (line 274): TASK: appendErrorLog DESCRIPTION Appends errors reported by the app (ui/errorReport.js) to today's
- `appendTraceLog` (line 325): TASK: appendTraceLog DESCRIPTION Appends debug-log lines (the Log checkbox, ui/debugLog.js) to
- `appendStartupLog` (line 373): TASK: appendStartupLog DESCRIPTION Appends one start-up time to today's start-up log,

## node/maintain_manifests.mjs

- `runManifestMaintenance` (line 43): Main entry point for the maintenance script.
- `processPatterns` (line 99): Scans the patterns directory and updates local manifest.json files.
- `processGalleryScripts` (line 132): Scans the gallery/Scripts directory and updates local manifests.
- `processGalleryImages` (line 162): Scans Ideabook and Patterns domains in the gallery for image files.
- `processUtilities` (line 195): Scans Utilities/Tools and Utilities/Lab directories for script files.
- `checkManifestEntries` (line 230): Looks for manifest entries that point at nothing, and categories that are listed but not there.
- `removeMissingManifestEntries` (line 283): the repair that goes with checkManifestEntries.
- `summaryLines` (line 327): The lines that go at the top of the log: the problems, then the files added to manifests.
- `processDrawRegistry` (line 341): The Draw objects that have a status.
- `buildHomeListFromReport` (line 366): Aggregates all entries with a 'status' from local manifests into a single Home list.
- `walkFindManifestJson` (line 394): Recursively searches a directory for manifest.json files.
- `makeRootedPathFromManifest` (line 405): Converts a filesystem path from a manifest entry into a browser-rooted web path.
- `writeJsonIfChanged` (line 418): Alphabetizes and stringifies JSON data.
- `ensurePatternDummyThumb` (line 448): Ensures a thumbnail image exists for a pattern by copying a dummy file.
- `readJson` (line 458): Synchronously reads and parses a JSON file.
- `listFilesByExt` (line 463): Lists files in a directory that match a specific extension, with exclusion support.
- `listImageFiles` (line 471): Lists image files in a directory based on standard web extensions.
- `stripExt` (line 478): Removes the specified extension from a string.
- `countStatusItems` (line 483): Counts entries in an array that have a defined status property.

## node/makeHelpPdf.mjs

- `pagesIn` (line 30): the .html files of a help folder, each { file, title }, A to Z by title.
- `bodyOf` (line 41): the inside of a page's body element.

## node/makeHelpTips.mjs

- `readRows` (line 20): the table rows of docs/FUNCTIONS.md as { name, where, what }.
- `buildTips` (line 31): one entry per name; { places: [{ where, what }] }.

## node/manifestRequests.mjs

- `editManifestEntry` (line 40): Payload: { manifestPath : "/home/manifest.json" | "/patterns/.../manifest.json" | "/gallery/.../manifest.json" | "/utilities/.../manifest.json",
- `editManifestEntryInSingleFile` (line 192): Updates exactly one manifest file in place (array of entries).
- `findOriginalManifestEntryByRootedPath` (line 274): Searches ALL real manifests under: ./patterns, ./gallery, ./utilities For each entry, computes its rooted path using the same
- `resolveManifestPathAllowed` (line 344): DESCRIPTION Resolves a UI-provided manifest path safely and ensures it remains inside ONE of the allowed roots.
- `walkFindManifests` (line 389): every manifest.json under a folder, node_modules skipped.
- `makeRootedPath` (line 413): an entry's file as a path from the project root ("/patterns/circles/circle.js").
- `archiveItem` (line 457): TASK: archiveItem  (GENERIC) Payload: {

## node/safePaths.mjs

- `manifestRoots` (line 33): the absolute paths of the folders that may hold manifests.
- `assertSimpleName` (line 53): The value must be a non-empty string that is a single path segment: no "/" or "\", no NUL character, and not "." or "..".
- `isInside` (line 73): True when targetAbs is rootAbs itself or somewhere below it.
- `resolveInside` (line 88): Joins rootAbs and a relative path from the caller.

## node/scriptHistoryRequests.mjs

- `historyRoot` (line 41): The folder VS Code keeps its local history in, on this computer.
- `scriptFile` (line 51): An app path ("/patterns/circles/circle.js") as a file in the repo.
- `sameFile` (line 64): Two file paths are the same file (Windows ignores case).
- `findHistory` (line 71): The history folder and entries for one file, or null when VS Code has none.
- `listScriptHistory` (line 100): TASK: listScriptHistory Payload:  { path: "/patterns/circles/circle.js" } Returns:  { request, status: "ok", root, found, versions: [ { id, timestamp, iso, s...
- `readScriptHistoryVersion` (line 119): TASK: readScriptHistoryVersion Payload:  { path, id }   id as listScriptHistory gave it Returns:  { request, status: "ok", id, timestamp, text }
- `listIdeabookScripts` (line 141): TASK: listIdeabookScripts The hint scripts of one Ideabook category: the .js files in gallery/Ideabook/<category>/scripts/.

## node/secondaryRequests.mjs

- `assertNotManifest` (line 17): refuses the name of the folder's own list, with or without ".json".
- `saveSecondaryObject` (line 32): TASK: saveSecondaryObject Saves one set of Draw settings (a secondary object) as JSON plus a thumbnail under drawRegistry/<category>/<primaryId>/ (drawObject...
- `archiveSecondaryObject` (line 140): TASK: archiveSecondaryObject
- `deleteSecondaryObject` (line 186): TASK: deleteSecondaryObject  (30 November 2026) Deletes one saved setting for good: its JSON file, its thumbnail (images/thumb_<name>.png) and its manifest e...
- `getSecondaryManifest` (line 223): TASK: getSecondaryManifest
- `getPrimaryObjectsWithSecondaries` (line 250): TASK: getPrimaryObjectsWithSecondaries
- `readSecondaryObject` (line 288): TASK: readSecondaryObject

## node/serviceFileHelpers.mjs

- `readJsonFileSync` (line 24): Reads and parses a JSON file.
- `writeJsonFileSync` (line 34): Writes formatted JSON with a trailing newline.
- `writeFileAtomicSync` (line 49): Writes to a temporary file in the same folder, then renames it over the real file.
- `retryWhileBusy` (line 72): On Windows a rename or delete fails for a moment when another program has the file open (VS Code, Windows Defender, the search indexer): EPERM, EBUSY or EACCES.
- `assertDirectoryExists` (line 91): Fail-fast directory existence check.
- `assertFileExists` (line 102): Fail-fast file existence check.
- `freeFileName` (line 120): filename if dir has no file of that name; otherwise the first free one of name_v2.ext, name_v3.ext, ...
- `makeTimestampForFilename` (line 134): The date and time now, written so it can be part of a file name.
- `decodeBase64` (line 151): the bytes of base64 text.
- `freeStamp` (line 159): base + a time stamp, with _2, _3 ...

## node/settingsRequests.mjs

- `readSettings` (line 28): the file's contents, or {} if there is none.
- `writeSettings` (line 35): replaces the file with the settings given (groups of key: value).

## node/sketchpadServer.mjs

- `isRequestAllowed` (line 82): true when a request comes from Sketchpad's own page (or from this computer with no Origin), and names this service as its host.
- `statusForError` (line 93): A plain Error thrown by a handler for bad input has no system error code and says what is wrong with the request.
- `reportServerError` (line 104): says in plain words that the service cannot start because the port is taken (a second Sketchpad is probably running), then exits so the launcher stops too in...
- `startServer` (line 126): DESCRIPTION Creates and starts the HTTP server.
- `handleRequest` (line 162): DESCRIPTION Main HTTP router.
- `handleDispatch` (line 208): DESCRIPTION Reads JSON request body, calls dispatchService(), and returns the result as JSON.
- `readJsonBody` (line 268): DESCRIPTION Reads the entire request body and parses it as JSON.
- `sendJson` (line 316): DESCRIPTION Writes a JSON response with the given HTTP status and includes dev CORS headers for localhost UI access.
- `sendCorsPreflight` (line 339): DESCRIPTION Responds to browser CORS preflight for POST /dispatch.

## node/sketchpadService.mjs

- `dispatchService` (line 170): runs the request named, with its payload, through the table above.

## node/thumbnailRequests.mjs

- `writeThumbnail` (line 35): the request (see the header above).

## node/writerRequests.mjs

- `prepareCategoryFolder` (line 32): Finds <rootDir>/<category>, makes its images/ folder if it is missing, and checks its manifest.json exists.
- `ensurePatternCategory` (line 59): Makes patterns/<name> if it is missing: the folder, its images/ folder, an empty manifest.json, and the name in patterns/directoryRegistry.json.
- `newCategory` (line 103): create a category after checking the requested library and name.
- `ensurePatternCategories` (line 139): TASK: ensurePatternCategories Payload:  { categories: ["curves", "shapes", ...] }   Draw's categories Returns:  { request, status: "ok", created: [names made...
- `appendManifestEntry` (line 158): Adds one entry to the end of a manifest (a JSON array).
- `writePatternThumbnail` (line 199): TASK: writePatternThumbnail DESCRIPTION Writes a PNG thumbnail provided by the browser (200x200 since the category lists show pictures; any size is accepted).
- `writeHelpFile` (line 279): TASK: writeHelpFile  (CREATE OR OVERWRITE) DESCRIPTION Writes Help HTML back to disk.
- `writeGalleryPatternPng` (line 361): TASK: writeGalleryPatternPng DESCRIPTION Writes TWO PNGs provided by the browser into:
- `writePatternFromDrawRegistry` (line 544): TASK: writePatternFromDrawRegistry Payload: {

## ui/archiveItem.js

- `archiveItem` (line 30): Canonical call: await archiveItem({ payload: { manifestPath, filename },

## ui/canvasLayerManager.js

- `initCanvasLayers` (line 118): Registers the four canvas overlay layers from the DOM.
- `syncLayerToCanvas` (line 153): Sizes and positions the named canvas layer to exactly match the dimensions of referenceCanvas.

## ui/canvasView.js

- `viewKey` (line 46): the key of the view now showing: the main tab, or the figure's own key in Figures.
- `currentView` (line 55): the view of the tab now showing, made at the fitted size if it has none yet.
- `fittedScale` (line 64): the scale at which the whole canvas fits in the space shown for it (never above 1).
- `visibleHeight` (line 71): the height of the canvas area that is in the window.
- `layoutCanvasView` (line 77): puts the current tab's zoom and position on the canvas stack.
- `zoomAbout` (line 92): sets a new zoom, keeping the canvas point under (pointX, pointY) where it is.
- `zoomAboutCentre` (line 121): zooms the keys' way: about the middle of the part of the canvas that can be seen (the canvas as shown, cut to the canvas area and the window), so what is in ...
- `drawnBox` (line 139): { left, top, right, bottom } of what is painted on the canvas, in canvas pixels, or null.
- `fitView` (line 158): the drawing as large as the space takes it, in the middle (within the zoom limits).
- `typingInAField` (line 183): true when a key press belongs to a text field, so the space bar must type a space.
- `installCanvasView` (line 191): wires the zoom buttons, the wheel and space-drag panning, once at start-up.

## ui/caption.js

- `setCaptionBar` (line 56): Builds the caption bar.

## ui/categories.js

- `renderCategories` (line 70): Render an array of category frames into the specified target container.
- `buildCard` (line 272): one item's card, as a frame of a category list and the Recent column both show it: the card itself, its key and hover text, a mark (Figures, in Catalog: a fi...
- `renderRecent` (line 303): the Recent heading and the cards of the items, in the left column (area is #recent).
- `applyFilter` (line 316): shows the items whose category and name hold the typed words, and the frames that keep any.
- `itemId` (line 331): an item's lasting id, for Recent: its badge key (its file), else its category and name.
- `readRecent` (line 337): the ids kept for a list, newest first; none when nothing is kept or storage is off.
- `noteRecent` (line 348): puts an opened item first in its list's Recent ids, keeping RECENT_COUNT.
- `buildCategoryDescriptor` (line 397): Helper function to build a category descriptor array from a grouped data structure.
- `setActiveItem` (line 423): Marks the clicked item as active within the rendered frame.
- `buildCategoryFrameElement` (line 455): <div class="category-frame">   <div class="category-header">title</div>   <div class="category-content"></div>
- `buildCategoryItemElement` (line 487): <div class="item">   <span>name</span>   [chevron icon if hasSubitems]
- `clearCategoryFrame` (line 556): Utility: clear a category region entirely.
- `buildCategoryFrame` (line 571): Utility: create outer #categories wrapper manually.

## ui/commandsButton.js

- `setCommandsButtonLabel` (line 27): Set the Commands button label for the active top-level tab.
- `setCommandsButtonHandler` (line 45): Replaces the Commands button click handler deterministically.
- `setCommandsPanel` (line 78): The Commands button opens a slide-in panel ("offcanvas", a Bootstrap term) for things that belong to the tab as a whole: Rebuild & Validate  asks the Node se...

## ui/controlResize.js

- `applyWidth` (line 31): puts the chosen width, or the usual one, on the page.
- `chooseWidth` (line 39): holds a width inside the limits, shows it and keeps it.
- `installControlResize` (line 52): reads the kept width and wires the strip's drag and double-click.

## ui/controls/builders/conventions.js

- `macroProblem` (line 93): why the changed macro cannot be used, or "" when it can.
- `applyMacro` (line 109): lays the changed numbers (min, max, step, default) over the macro as written, and puts the result in the table.
- `saysNothing` (line 129): true when a control gives no widget of its own, so the table may fill it.
- `expandSchema` (line 137): a new schema object (the one given is not changed).

## ui/controls/builders/dataBuilder.js

- `buildDrawParameterData` (line 11): builds the list of control items for the active Draw registry object from its parameter schema; an empty list when no object is active.
- `buildScriptParameterData` (line 121): SCRIPTS TAB DATA BUILDER ENVIRONMENT: Scripts / Tools tab only.

## ui/controls/builders/groupFilter.js

- `filterControlsByActiveGroups` (line 40): keeps only the control items whose group is switched on: a control with showsGroup decides, by its current value, whether its group's controls show.

## ui/controls/builders/tabs.js

- `tabOf` (line 36): the tab of the control `key` with definition def (which may be missing).

## ui/controls/controlsCore.js

- `buildParameterControls` (line 59): UNIVERSAL ENTRY POINT (ROUTER) This function determines which environment is active (Draw tab, Scripts tab, etc.) and delegates to the

## ui/controls/rendering/rebuild.js

- `rebuildControls` (line 33): CONTROL PANEL REBUILD TRIGGER PURPOSE: Provides a self-contained rebuild mechanism for dynamic

## ui/controls/rendering/renderer.js

- `renderParameterControls` (line 28): builds the controls listed in controlData into the tab's controls area (and its interface area for interface controls).
- `placeInTabs` (line 175): the tab buttons and a panel for each tab (Barry, 23 December).
- `showTab` (line 220): the panel of one tab is shown and its button marked; the others are hidden.
- `emptySlot` (line 230): the greyed row that keeps a Standard control's place when the object does not have it.
- `buildSingleControl` (line 256): - UPDATE - Add a new case: "radio"
- `helpText` (line 382): the help for one control (item 94): the script's or object's own help area first, then the line its macro carries, else nothing.

## ui/controls/shared/helpers.js

- `shownValue` (line 17): Angles kept in radians, shown in degrees (Barry, 9 December) A slider whose control says unit: "radians" shows degrees: its min, max and step are written in ...
- `storedValue` (line 29): convert displayed degrees back to radians when the definition requires them.
- `greyedReason` (line 38): why a control with a disabledWhen rule is greyed, for its hover text (20 December, worklist item 14).
- `showGreyed` (line 57): greys a control out or not by its own rule (input.greyWhen).
- `labelText` (line 69): a control's label as shown beside it, ending in one colon (Barry, 9 December: the source labels carry none; a label that already ends in a colon or a questio...

## ui/controls/widgets/accordionWidget.js

- `setAccordionControl` (line 17): an accordion (sections that open and close) holding buttons or items, for one control.
- `markChosen` (line 230): marks each row whose item says it is the current choice (class is-chosen; the tick comes from the style sheet).
- `toggleAccordionSection` (line 241): Opens a closed section (and closes the others, so one section is open at a time) or closes an open one.

## ui/controls/widgets/buttonWidget.js

- `setButtonControl` (line 9): Resolve the action function (fail-fast)

## ui/controls/widgets/checkboxWidget.js

- `refreshGreyedCheckboxes` (line 13): every checkbox and slider with a disabledWhen rule is greyed out or not, by its own rule, after any checkbox change and after each drag (interactor.js).
- `setCheckboxControl` (line 22): a checkbox control; ticking it sets the parameter and redraws.

## ui/controls/widgets/colorWidget.js

- `setColorControl` (line 19): a colour control (the browser's colour picker); a new colour sets the parameter and redraws.
- `toHexColor` (line 52): Any CSS color text as "#rrggbb".

## ui/controls/widgets/guidesWidget.js

- `chosenList` (line 25): the kinds now ticked, read from the object's params.
- `headingText` (line 31): the fold's heading: the guides that are on, or "none".
- `setGuidesControl` (line 37): the Guides row: a closed fold of tick boxes, one per kind.

## ui/controls/widgets/hiddenWidget.js

- `setHiddenControl` (line 6): controls/widgets/hiddenWidget.js HIDDEN WIDGET

## ui/controls/widgets/numberWidget.js

- `numberInput` (line 22): a number box with the control's (or a slider's) min, max and step, used by Number controls and by typing a slider's value (rangeWidget.js).
- `setNumberControl` (line 38): A Number control: a number box bound to its parameter.

## ui/controls/widgets/radioWidget.js

- `setRadioControl` (line 10): a group of radio buttons, one per option; choosing one sets the parameter and redraws.

## ui/controls/widgets/rangeWidget.js

- `setRangeControlUnified` (line 17): a slider, either with a header row (rangeHeader) or the plain kind.
- `setRangeHeaderControl` (line 50): DESCRIPTION Alternate range control UI: - header line: "Label: <value>"
- `clampValue` (line 113): v kept within the slider's range.
- `applyValue` (line 122): sets the slider, its readout and the parameter to a new value (kept in range), then redraws.
- `setRangeControl` (line 206): a slider with its minimum, maximum and current value shown.
- `clampValue` (line 249): v kept within the slider's range.
- `applyValue` (line 258): sets the slider, its readout and the parameter to a new value (kept in range), then redraws.
- `moveSliderTo` (line 366): sets the slider to a shown value and lets it report the change as a drag would.
- `firstShownValue` (line 374): the value the slider showed when this object's controls were first built.
- `makeEditable` (line 385): double-click the slider to reset it; click the value text to type a number.

## ui/controls/widgets/selectWidget.js

- `setSelectControl` (line 10): a drop-down list of the options; choosing one sets the parameter and redraws.

## ui/controls/widgets/textWidget.js

- `setDefaultControl` (line 10): a text box (or the input type the control names), the control used when no other fits.
- `setStaticTextControl` (line 35): a display-only block of text in the Action panel: no label, no stored parameter, no redraw.

## ui/controls/widgets/thumbnailWidget.js

- `setThumbnailGridControl` (line 12): a grid of small pictures, one per option; clicking one chooses it.

## ui/debugLog.js

- `debugLogOn` (line 27): check whether the session is collecting diagnostics.
- `setDebugLog` (line 32): enable or disable diagnostic collection for this session.
- `debugLog` (line 38): queue a diagnostic and evaluate lazy messages only when logging is enabled.
- `flushDebugLog` (line 51): send accumulated diagnostic messages to the log writer.

## ui/draw/draw.js

- `initDrawTab` (line 104): starts the Draw tab (fresh, or restored after a rebuild): finds saved settings, builds the subtabs and shows the categories or the open object.
- `restoreDrawTab` (line 151): shows the Draw tab again as it was left, handling a launch from Home if one is waiting.
- `consumeLaunchIfForDraw` (line 185): the waiting launch request (from Home or Figures) if it is for the Draw tab, cleared once read; null otherwise.
- `clearLaunch` (line 207): empties the launch request.

## ui/draw/drawActions.js

- `createPngFromActiveDrawObject` (line 35): saves the canvas as a PNG in the Gallery (Save as PNG).
- `createPatternFromActiveDrawObject` (line 61): writes the open Draw object, with its present settings, as a pattern script (Save as Pattern).
- `copyActiveDrawObject` (line 95): opens a copy of the open object in a new subtab, with the same settings (Copy Object).
- `resetActiveDrawObject` (line 142): puts the open object's settings back to its defaults (Reset Parameters).
- `saveActiveDrawObjectAsSecondary` (line 197): Secondary Object Commands
- `saveActiveSecondaryObject` (line 238): saves the open saved-settings object (a secondary) with its present settings.
- `archiveActiveSecondaryObject` (line 279): moves the open saved-settings object to its archive folder, after asking.
- `deleteActiveSecondaryObject` (line 302): deletes the open saved-settings object for good, after asking: its file, picture and list entry.

## ui/draw/drawAnimate.js

- `frameValues` (line 64): count values from "from" to "to", one per frame, each on one of the slider's steps (def: { min, max, step }) and inside its range.
- `drawFrame` (line 81): one frame (overrides { key: value }) into the overlay's canvas, then the open object drawn again on the shared canvas.
- `openAnimatePanel` (line 105): Opens Animate a setting for the open Draw object.

## ui/draw/drawCategories.js

- `setDrawText` (line 41): shows the Draw categories in #text.
- `collectRegistryEntries` (line 50): every registry object that is not a template or an artifact (Phase A1), as { key, name, category, entry }.
- `groupEntriesByCategory` (line 66): the entries grouped by category, categories and entries in alphabetical order.
- `renderDrawCategories` (line 89): the Draw categories view: a frame per category with each object's picture or name.

## ui/draw/drawCommands.js

- `openRegistryKey` (line 37): the registry key of the object open in Draw, or null.
- `panelMenuContext` (line 57): the id and category the save actions need (the same two fields the caption menu passes), from the object open in Draw.
- `wireDrawCommandsButton` (line 69): the Commands button opens the Draw Commands panel (setCommandsPanel in commandsButton.js).
- `editDrawObjectManifest` (line 124): Edit Manifest for one Draw object: its title and status, as the Gallery and Patterns items have it.
- `setDrawCaption` (line 165): Builds the full caption bar for a draw object tab.
- `getDrawCaptionMenuItems` (line 197): Returns the menu as an array of items, one plain object each that the shared menuManager understands: { label, onClick, disabled?, tooltip? }
- `clearDrawCaption` (line 285): empties the caption bar.
- `setDrawAction` (line 299): the Undo and Redo keys and Sweep for the open object; none on Categories or Experiment.

## ui/draw/drawExport.js

- `createGalleryPatternPng` (line 53): UI worker for "Create PNG" (Draw tab).
- `createPatternScript` (line 119): UI worker for Draw command "Create Pattern".
- `madeLine` (line 199): "Made: 6 December 2026, 18:42", the day and time a generated script was written, local time.
- `createPatternScriptTextFromDrawRegistry` (line 228): Produces a Patterns-style script file: Example: export function runPattern() { const s = {...}

## ui/draw/drawInstance.js

- `isRegistryEntry` (line 25): drawInstance.js Private copies of Draw registry objects Each object in window.drawRegistry is one shared copy.
- `makeDrawInstance` (line 32): a private copy of a registry object with its own params (see the header).
- `registryKeyOf` (line 43): Walks from the object to the shared copy it was made from (a copy's prototype is the shared copy), and returns that copy's registry key.

## ui/draw/drawNav.js

- `setDrawSubtabs` (line 70): builds the Draw subtab bar: Categories, Experiment, then a subtab for each open object.
- `addDrawSubtab` (line 106): opens an object in its own subtab (or switches to it if already open) and draws it.
- `deleteTab` (line 188): closes an object's subtab and shows its neighbour.
- `switchTab` (line 210): makes a subtab the active one and draws what it holds.
- `markTabDirty` (line 251): marks a subtab as changed since it was opened (a mark on its label).
- `markTabClean` (line 271): clears a subtab's changed mark.
- `validateOpenSecondaryTabs` (line 289): closes any open saved-settings subtab whose file has gone (archived or deleted).
- `updateSecondariesDiscovery` (line 336): asks the service which objects have saved settings, so their category entries can say so.
- `showSecondaryOffcanvas` (line 352): the side panel listing an object's saved settings; choosing one opens it.
- `loadSecondaryObjectInTab` (line 389): reads one saved setting and opens it in a subtab as a copy of its object with those settings.

## ui/draw/drawNotes.js

- `loadDrawNotes` (line 32): reads every Draw category's manifest into uiState.drawNotes.
- `isExperiment` (line 45): true if the object is in Draw's Experiment subtab.
- `setExperiment` (line 50): moves one object to Experiment, or back to Categories.

## ui/draw/drawPlace.js

- `centreOf` (line 35): the middle of the handles.
- `sizeOf` (line 43): how big the object now is, as one number: its own length setting, or else how far its handles spread.
- `isMidpoint` (line 52): true when handle i lies halfway between two other handles.
- `move` (line 60): every handle goes the same way.
- `resize` (line 66): the handles and the lengths grow by `factor` about the handles' middle.
- `withDrawPlace` (line 81): the open object's controls with Move X, Move Y and Scale added where it lacks them; redraw() is called after any change.

## ui/draw/drawRunner.js

- `drawActiveTab` (line 39): Core execution logic for the active Draw object.
- `renderTemplateGuides` (line 111): Renders the dashed templateing for the active drawing's primary arm.
- `setDrawSketchpad` (line 146): makes the item's subtab active and draws it.
- `clearCanvas` (line 156): wipes the shared canvas.

## ui/draw/drawStep.js

- `startStepping` (line 50): draw everything once to count the lines, then show the controls with the last line marked.
- `stopStepping` (line 62): remove the controls and draw the whole picture again.
- `stepLayer` (line 74): called by the figure redraw before each layer draws.
- `beginStepPass` (line 83): a redraw is starting; count from zero again.
- `endStepPass` (line 92): a redraw has finished; bring the slider and the readout up to date (the number of lines can change when a setting changes).
- `showLine` (line 99): draw up to line k (1 is the first line) and update the readout.
- `updateReadout` (line 109): slider range and position, and the words under it.
- `buildControls` (line 132): the stepping controls, appended to #buttonExtras.

## ui/draw/drawSweep.js

- `sweepableSettings` (line 50): The settings a sweep can run over: every slider (range control) that is on screen now, as { key, label, min, max, step }.
- `asStored` (line 64): Values as the sliders show them ({ key: value }) turned into the values the parameters keep: an angle shown in degrees is kept in radians (unit: "radians").
- `sweepValues` (line 73): count values evenly across from..to, each on one of the slider's steps.
- `sweepPictures` (line 91): One picture (a data URL) per value, of the open object with key set to it.
- `sweepGrid` (line 100): A grid over two settings: one row per value of keyB (down), one picture per value of keyA (across).
- `sweepRandom` (line 109): Random values: count pictures, each with every setting in keys at a random place on its slider.
- `parseValueList` (line 128): A list typed by Barry ("3, 5, 8, 13") as numbers; anything that is not a number is left out.
- `drawTarget` (line 135): how the open Draw object is pictured and given a picture's values.
- `pictureOf` (line 151): One picture of the open object with some settings changed (overrides is { key: value, ...
- `smallCopy` (line 167): the shared canvas as a picture size pixels square, on white (a data URL).
- `openSweepPanel` (line 183): The side panel: setting, from, to, how many, Sweep.

## ui/draw/drawTabState.js

- `getIdsWithSecondaries` (line 35): Getter
- `setIdsWithSecondaries` (line 43): Setter

## ui/draw/drawUndo.js

- `drawBook` (line 52): the subtab's book for ui/undo.js, or null if the subtab does not hold an object (the Categories subtab).
- `refill` (line 65): puts saved's contents into params, keeping params and its arrays.
- `putBack` (line 76): makes the saved params the object's own and shows them.
- `rememberDrawStep` (line 90): call before a change; key as in ui/undo.js.
- `armDrawStep` (line 96): the mouse or a key went down on the controls.
- `commitArmedDrawStep` (line 102): a redraw; if a control changed the params, a step.
- `undoDraw` (line 108): undoDraw / redoDraw: one step back or forward.
- `redoDraw` (line 113): replay the next change in this Draw tab.
- `drawUndoMenuItems` (line 119): the caption menu's Edit group for the subtab.
- `wireDrawUndo` (line 132): Called as the subtab draws (drawRunner.js drawActiveTab): a handle move on the object is a step; a press on the controls arms one; the keys know what Draw's ...

## ui/editManifestDialog.js

- `openEditManifestDialog` (line 43): Opens the shared "Edit Manifest" dialog.
- `validateEditManifestSpec` (line 71): checks that an Edit Manifest request names the manifest, the field to match and the entry, and throws if not.
- `buildEditManifestHtml` (line 96): buildEditManifestHtml - TABLE LAYOUT (REFINED)
- `wireEditManifestHandlers` (line 185): wireEditManifestHandlers - UPDATED (NO UseCustom BUTTON)
- `applyEditManifest` (line 290): sends the edited fields to the service, which writes them to the manifest, then runs the complete rebuild.
- `closeFormsOverlay` (line 374): closes the dialog overlay.
- `escapeAttr` (line 388): text made safe for an HTML attribute.

## ui/errorChecklist.js

- `errorStates` (line 48): go through every log line in order and work out, for each different error, whether it is open or ticked.
- `openErrors` (line 78): the errors not yet ticked, as { key, line, count }.
- `purge` (line 86): write "Purged: <key>" for each key, so those errors no longer appear, even with Show all.
- `acknowledge` (line 94): write "Acknowledged: <key>" to today's error log.
- `readErrorStates` (line 102): every error from every error log the service lists, read oldest first, with its state (errorStates).
- `readOpenErrors` (line 120): the errors not yet ticked (for Home's alert).

## ui/errorReport.js

- `reportError` (line 63): where: a few words naming what was running ("Figure layer 3 (parabola)").
- `reportProblems` (line 99): For a check that finds several problems (the registry check, a figure file check): each problem text is reported as its own error.
- `placeOf` (line 106): The file and line an error was raised at, from the first line of its stack that names a file of ours ("ui/figures/figureDraw.js:104").
- `writeToLog` (line 114): Appends one error to today's error log.
- `showBar` (line 126): The error bar
- `tick` (line 189): Acknowledges one error in the log.

## ui/figures/alignmentGrid.js

- `axesOf` (line 50): The grid's two directions for an angle in degrees: along (the direction of the horizontal lines) and across (of the vertical lines).
- `snapToAlignmentGrid` (line 131): at: a place in canvas space.

## ui/figures/figureBreakApart.js

- `canBreakApart` (line 40): True when the active layer is visible and its object can come apart (breakApartPieces has a rule for its kind).
- `breakApartLayer` (line 62): Replaces the active layer's object with its pieces (Phase 7c).
- `addRadialGuide` (line 162): a Circular Parabola's radials as a guide layer, so the wedges can be seen against them (item 37, 22 December).
- `groupUnits` (line 182): the pieces of one unit (a wedge of Inverse Star, two Parabolas) become one group (layer.group, the same set that Ctrl+click and the template groups use), so ...
- `weldUnits` (line 204): pieces are welded where their handles meet (the same coordinates, before any move).
- `endsOf` (line 223): the handle ends of a piece as { h, x, y }: its params.points by position, or a Parabola's ends.
- `handleNumber` (line 238): the point number of the handle end ({ h, x, y }, object space) of a layer.

## ui/figures/figureCentroid.js

- `groupMembers` (line 145): The layers the box acts on: the chosen layer first, then any added to it with Ctrl+click (TP1), leaving out deleted, hidden or locked ones.
- `anySealed` (line 168): true when a layer of the chosen group is sealed (16 December), or is a container (sealed from outside, 17 December).
- `welded` (line 173): the layers joined to layer index by welds, directly or through other layers (not index).
- `toggleGroupLayer` (line 192): Ctrl+click on layer i's number (figureLayerPanel.js).
- `markFreshTemplate` (line 217): Fresh templates (item 41, Barry 22 December) A template just inserted shows a faint dashed box around it, like a container's.
- `templateSignature` (line 226): the template group's layers (without their transforms), the points on them and the welds that touch them, as one string.
- `freshBoxes` (line 243): the faint boxes to show now: one per fresh template group still unchanged, as { group, corners } in canvas pixels.
- `freshBoxAt` (line 263): the fresh template whose box outline is within reach of (x, y), or null.
- `geometry` (line 286): Where everything is, in canvas pixels, or null when there is no centroid right now (no layer, hidden, nothing drawn, Show All).
- `canvasBoundsOf` (line 333): the box, square to the canvas, around the turned bounds of every layer in members.
- `centreOfLayers` (line 354): the centre of a set of layers in canvas pixels: the average of the layers' own centroids (each as the diamond of a single layer shows it).
- `newBoundsBox` (line 371): An empty box for growing (as newBounds in drawTransform.js).
- `finish` (line 376): the geometry object, with the middles of the four sides added.
- `sideAt` (line 385): the index of the side square within reach of (x, y), or -1 (TP1).
- `cornerAt` (line 391): the index of the box corner within reach of (x, y), or -1.
- `centroidHit` (line 402): True when canvas point (x, y) is on the diamond, or on the rotation handle while the diamond is selected.
- `drawCentroid` (line 422): Clears the overlay and draws the diamond (and, when selected, the box, stem and rotation handle) of the active layer.
- `mapLayers` (line 510): Gives every layer in starts (a Map: layer index -> its transform at the start of the drag) the canvas map, without replacing the layer objects, so everything...
- `activateCentroid` (line 540): Starts listening.
- `deactivateCentroid` (line 735): Removes all four listeners with one abort.

## ui/figures/figureCompare.js

- `chooseFirstLayers` (line 41): a figure saved for comparison carries no chosen layer (the unsaved-changes copy leaves selections out), so each level gets its top layer chosen.
- `pictureOf` (line 51): a copy of the figure drawn in the temporary tab, returned as a picture (a canvas of its own).
- `otherDrawings` (line 75): what the open figure can be compared with: its last saved version, then every other open figure.
- `compareFigures` (line 90): opens the comparison of the figure in tabId with another drawing.
- `paint` (line 121): the two pictures, the bottom one solid and the top one at the slider's strength.
- `drawBoth` (line 136): the pictures of the open figure and of the drawing chosen.

## ui/figures/figureContainers.js

- `mapOfTransform` (line 60): The map of a transform: canvas point p goes to (a*x + c*y + e, b*x + d*y + f).
- `containerStub` (line 70): The instance kept beside a container layer.
- `containerBoxPoints` (line 98): derive attachment positions from the outer bounds without exposing child handles.
- `boxPointAt` (line 122): (17 December, C-weld) The point k of side (0 to 3) of a container's box, in figure coordinates, or null when there is no extent yet.
- `forgetEmbedded` (line 134): (19 December, worklist item 1) Drops the cached draw instances of a container's figure, so the next draw builds them from its current layers.
- `embeddedInstances` (line 143): The draw instances of an embedded figure, one per layer, in layer order.
- `drawContainerLayer` (line 167): Draws the contents of the container at layer index of the figure in tabState.
- `drawContainerBox` (line 201): (18 December) The dashed box round a container's contents, always shown, dimmed.
- `paintEmbedded` (line 225): The layers of one embedded figure, bottom to top.
- `addCorners` (line 271): grows extent to hold the four corners of box (a bounds object, or null) with the transform t applied to them.

## ui/figures/figureCurvePivot.js

- `curvePointOfLayer` (line 35): the one curve point that the layer is welded to, or null.
- `pivotAboutCurvePoint` (line 54): the handle h of the layer has just been put at the mouse.
- `pivotWeldedLayers` (line 112): a drag of the weld disc n, the mouse now at (mouse).

## ui/figures/figureDragInsert.js

- `addCarried` (line 42): inserts the object for a drag; a Parabola with its corner joined.
- `targets` (line 58): the points of the other objects the carried one can snap to, in canvas pixels.
- `carry` (line 73): moves the object to the mouse, then onto the nearest target in reach.
- `release` (line 99): welds every point of the object that is sitting on a target.
- `dragFromButton` (line 120): arms button so that a drag from it places the object key.

## ui/figures/figureDraw.js

- `redrawFigure` (line 87): Clears the canvas and draws every visible layer, bottom to top.
- `drawSeePoints` (line 223): See points (Barry, 7 December): every nail of every layer that can be welded (figureNails.js layersTopFirst: visible, not deleted, not the alignment grid; gu...
- `drawOtherHandles` (line 253): Pale red rings on the handles of every visible layer but the chosen one (whose handles the interactor draws in full), so it shows what can be grabbed: pressi...

## ui/figures/figureEditors.js

- `enterContainer` (line 53): opens the container at layer index for editing.
- `leaveContainer` (line 81): closes the innermost editor.
- `editorDepth` (line 103): how many editors are open (0 for the outermost figure).
- `prepareRootForSave` (line 112): the outermost figure, ready to save.

## ui/figures/figureFrameSlide.js

- `frameWeld` (line 41): The point on handle h of the layer, and the member of its weld that sits on a frame, when there is one.
- `frameSlideAt` (line 68): resolve the frame slide constraint for a handle at the proposed position.
- `applyFrameSlide` (line 100): After the handle has moved to slide's spot: the frame's point goes there too (its fraction updated), or, on another frame, a point there joins the weld and t...

## ui/figures/figureHost.js

- `kindOf` (line 41): the kind entry for this session's library, or null when it is an ordinary figure.
- `hostOf` (line 47): which tab shows this session.
- `onScreenEditorId` (line 54): the id of the editor session showing now, or null.
- `editorOnScreen` (line 70): true when session tabId is the one showing.
- `showEditor` (line 76): shows the session in its host.
- `showEditorInUtilities` (line 92): the Figures screen for a session, built inside the Utilities tab: the tool row, the Show group, the Figures Commands panel and the canvas, then the figure it...
- `leaveUtilitiesEditor` (line 108): while a Utilities session is the active subtab of uiState.figures, Figures' own code reads it there.

## ui/figures/figureImage.js

- `includedLayers` (line 70): The layers whose nails go into the image, by index.
- `groupBySpot` (line 81): Puts each point into the first group whose first point is within SAME_SPOT_PX of it, or starts a new group.
- `nailsOf` (line 100): { source: "stitch ends", nails: [{ x, y, label }] }, x and y in canvas pixels, label "".
- `crowdedNails` (line 127): the places in the list of the nails that have another within `limit` (the same units as the nails).
- `nailBox` (line 148): the box round a list of points, { minX, minY, maxX, maxY, spanX, spanY }.
- `nailImage` (line 172): The nails drawn on a new canvas (not the page's).
- `templateSegments` (line 234): every straight piece the figure's guides and templates draw, in canvas space, [{ a, b }] (TP8).
- `collect` (line 237): a nested template uses the same composed canvas coordinates as the nails.
- `crc32` (line 277): the checksum PNG chunks carry.
- `withDotsPerInch` (line 288): the PNG's bytes with a pHYs chunk saying dotsPerInch.
- `saveNailImage` (line 310): downloads the picture as <figure name>.png.

## ui/figures/figureInsertFigure.js

- `openInsertFigure` (line 33): the Insert Figure side panel.
- `savedFigureGroups` (line 64): the saved figures by category, from the figures manifests: [ { category, figures: [ { title, path, category } ] }, ...
- `insertSavedFigure` (line 85): fetches a saved figure file and inserts a copy of it as a container.

## ui/figures/figureInsertPanel.js

- `openInsertPanel` (line 45): the Insert an object side panel: a picture of every object, click to insert.
- `addSettingsButtons` (line 75): puts a > after the picture of each object that has saved settings.
- `openSettingsPanel` (line 96): a picture of each saved setting of one object; click one to insert it.
- `insertSetting` (line 107): a new layer of the object with a copy of the saved settings laid over its defaults.
- `insertGroups` (line 116): the objects in the order the panel shows them: Shapes, Curves, then the rest, each group A to Z (listInsertableObjects already sorts by name).
- `addCells` (line 126): one picture button per object into grid, each picture size pixels square.

## ui/figures/figureLayerMenu.js

- `getLayerMenuItems` (line 49): the layer menu's items for the active layer of a figure tab (a heading naming the layer, then the actions).
- `renameLayerInStrip` (line 194): the layer's row in the strip becomes a text box holding its name.
- `openLayerMenu` (line 228): opens the layer menu at anchor.

## ui/figures/figureLayerPanel.js

- `renderLayerPanel` (line 63): Layer numbers go in the gray strip left of the canvas (#figure-sidebar); a hidden layer's number is grayed and struck through.
- `containerPath` (line 395): the path from the figure down to the container being edited, as a row of names above the controls ("Figure › Inner").
- `namesKey` (line 418): the key at the top of the layer strip that shows or hides the layers' names (and, with them, each row's state marks).
- `stateMark` (line 452): one small mark at the end of a layer's row.
- `wedgeFamilyChosen` (line 474): every wedge of the family `group` is chosen together (the group row was pressed): one is the chosen layer and the rest are in the chosen set.
- `wedgeGroupRow` (line 486): the row for a whole family of wedges (item 42, 22 December).
- `stateMarks` (line 554): the four marks at the end of a layer's row (20 December): shown or hidden, sealed, locked, and in the nail image or not.
- `textColorOn` (line 584): Black or white, whichever reads better on the given background.
- `updateLayerInfo` (line 601): Fills the "Layer N .

## ui/figures/figureLayers.js

- `listInsertableObjects` (line 132): Registry objects for the Insert pulldown: [{ key, name }], sorted by name.
- `insertableGroups` (line 154): The insertable objects in groups, for the Insert ...
- `insertLayer` (line 188): Appends a new layer at the top of the stack with the object's default parameters, makes it active, and redraws.
- `insertContainer` (line 271): (17 December, stage 3) Puts a copy of a whole figure in as one container layer (Barry, 17 December: a copy, embedded in the figure file).
- `wireInstance` (line 308): Attaches the callbacks that interactor.js and the weld code use to one layer's live object.
- `rebuildInstances` (line 419): For a figure that was read from a file (Phase 10): makes one live object per saved layer, in the same order, the way insertLayer() makes one.
- `offsetParams` (line 458): Shifts whatever positions a registry object keeps: its points, midpoint, center or start.
- `selectLayer` (line 492): Makes a layer active (a click on its number in the strip).
- `chooseWedgeGroup` (line 530): (item 42, 22 December) The group row of a wedge family was pressed: the family's first wedge becomes the chosen layer and every other wedge joins the chosen ...
- `setWedgeGroup` (line 548): (item 42, 22 December) Takes wedge index out of its group (group null: it becomes a loose wedge, still its own container, keeping its settings and place, and...
- `duplicateLayer` (line 574): (Build 503; for a set of layers 21 December) Copies the chosen layer, or, while a set of layers is chosen (Ctrl+click on layer numbers, tabState.groupLayers)...
- `layersOfSet` (line 618): the layers added to the chosen one with Ctrl+click, in layer order, leaving out a template (it never joins a set) and a deleted layer.
- `copyOneLayer` (line 629): the copy of layer index, pushed on top of the figure with its own green points; returns the new layer's number.
- `deleteLayer` (line 666): Deletes the active layer.
- `setLayerVisible` (line 710): The Show checkbox in the caption bar.
- `toggleLayerLocked` (line 750): a locked layer cannot be edited, chosen for its handles or moved by welds.
- `toggleLayerSealed` (line 765): a sealed template's shape is fixed; it moves only by its own sliders.
- `toggleLayerInOutput` (line 779): whether a stitch layer's nails go into the nail image.
- `convertRectangleToPolygon` (line 795): 18 December (one-way): a rectangle whose Rectangular box is unticked becomes a polygon with its four corners.

## ui/figures/figureMagic.js

- `polyline` (line 71): The arm as a list of canvas points.
- `chosenLayerCrossings` (line 87): Every place where a line of the chosen layer crosses a line of another usable layer (figureNails.js layersTopFirst), guides left out: [{ x, y }].
- `figureKey` (line 127): A text that changes whenever anything a weld try depends on changes: each layer's params, transform, role and visibility, the points, the welds and the chose...
- `crossingMarksStale` (line 142): True when the marks kept for this figure no longer match it, so a redraw on the mouse's release has something to show.
- `crossingPair` (line 156): The two lines that cross at this crossing, as the arm and the fraction along it where each meets it: [{ layer, arm, f, x, y }, ...].
- `envelopeMarks` (line 184): The curve points of the chosen layer: where each stitch crosses the next stitch of the same fan, strictly inside both (ends that only touch and parallel stit...
- `workOutMarks` (line 221): One mark for each crossing of the chosen layer: { x, y, ok }.
- `drawCrossingMarks` (line 264): The crossing marks of the chosen layer, on the main canvas: a ring with a cross where a right-click welds, a hollow ring where it would not.

## ui/figures/figureModel.js

- `createEmptyFigure` (line 119): A new, empty figure.
- `snapshotOfFigure` (line 142): The figure as text, for telling whether it changed since it was last saved or opened.
- `rootFigureOf` (line 151): the outermost figure, with every open editor's figure written into the container it came from.
- `hasUnsavedChanges` (line 167): True when closing this figure subtab would lose work.
- `nextUntitledName` (line 178): Smallest "Untitled N" not used by an open figure tab.
- `nextFigureTabId` (line 193): Smallest "tab-figure-N" id not used in the tabs object.
- `newLayerFields` (line 206): The format fields every new layer gets, beside kind, id, visible, color, params and transform (figureLayers.js insertLayer).
- `groupOf` (line 234): the layer indices of the template group the layer belongs to (TP6: a template from the catalog is several layers with one layer.group), itself alone when it ...
- `isTemplateLayer` (line 242): recognise template roles independently of the layer's visibility.
- `letterName` (line 247): convert a template index to its alphabetic layer label.
- `nextTemplateLetter` (line 254): The lowest letter not held by a template layer that still exists.
- `layerLabel` (line 262): choose the displayed layer number or template letter.
- `layerName` (line 272): the name the layer strip shows beside a layer's number: its own name, a container's figure name, its group's name, its title, else its Draw object's name or ...
- `checkDepth` (line 290): throws when containers inside the figure go more than MAX_DEPTH deep; depth is the number of containers already around the figure.
- `upgradeFigureV1` (line 310): Fills in any format field a figure is missing, with its default, so a file written before a field existed opens the same as a new one.
- `outputsNails` (line 344): true when the layer's nails go into the nail image: a stitch layer that is not deleted, not design-only and not taken out of the output.
- `isRecord` (line 367): true for a plain object (not null and not a list).
- `isNumber` (line 372): true for a finite number (not NaN, not Infinity).
- `wedgeIsSound` (line 380): true when a wedge layer is a sealed container holding one Circular Parabola (or Multi) that draws one of its own sectors, with a centre.
- `transformProblems` (line 397): what is wrong with a layer's transform: angle, tx and ty are numbers; a scale, when there is one, is above 0; a stretch (m), when there is one, can be undone.
- `checkFigureFormat` (line 417): every problem found in a figure's data, as sentences (empty when sound).

## ui/figures/figureNailPreview.js

- `preview` (line 43): the preview's working state (uiState.figures.nailPreview).
- `marginInches` (line 49): the white margin round the nails in the saved picture, in inches.
- `heightInches` (line 55): the drawing's height for a width, keeping its proportions.
- `rulerLength` (line 62): the ruler's length in whole inches: 24, or longer when the drawing is set wider.
- `pixelsPerInch` (line 69): how many preview canvas pixels make an inch.
- `drawingLeft` (line 77): the preview x of the leftmost nail, which is also the ruler's 0: the width is measured from the leftmost nail to the rightmost.
- `drawRuler` (line 84): the ruler band: a line with a tick every quarter inch, longer at the half and the inch, and the inch numbers (every inch, or every second inch when they woul...
- `drawPreview` (line 113): the ruler, the outline of the saved picture, the nails as dots and the drag handle, at the width now chosen.
- `setWidth` (line 172): a new width, from typing or dragging.
- `canvasPoint` (line 184): where a pointer event falls on the preview canvas, in canvas pixels.
- `saveAtWidth` (line 195): makes the picture at the chosen width at 300 dots per inch and downloads it.
- `wireDialog` (line 215): the dialog's buttons, width field and drag handle, wired once.
- `openNailPreview` (line 254): collects the figure's nails and shows them under the ruler.

## ui/figures/figureNails.js

- `layersTopFirst` (line 51): The layer indices to search, top first (see the header).
- `nailOf` (line 65): where nail i of an arm is, in canvas space.
- `isClosed` (line 71): true for a ring, whose last point is its first.
- `nearestNailOnArm` (line 83): The nail of this arm nearest (x, y), however far: { i, x, y, d }.
- `nearestNail` (line 102): The nail of any usable layer nearest (x, y) within radius, or null: { layer, arm, i, x, y, d }, arm being the arm object.
- `linesNear` (line 128): For a right-click weld: every usable layer one of whose lines passes within radius of (x, y), top first, each with its nearest such line: [{ layer, arm, d }].
- `neighbours` (line 151): The nail indices either side of nail i: [before, after], either null at the end of an open line.
- `stepAlong` (line 173): The neighbouring nail of nail i that lies in the direction (vx, vy) -- an arrow key, or the way the mouse is going -- or null if neither does.
- `nailsAt` (line 199): Every arm of the layer that has a nail on the spot (x, y), with that nail: [{ arm, i }].
- `snapToTemplates` (line 224): TP3 (Barry, 9 December): a handle dragged near a template (a guide or a weld template) jumps to the template's nearest point.

## ui/figures/figurePointer.js

- `showWeldNotice` (line 134): A note in the caption bar (a weld made or refused, a move refused, what is selected).
- `isErrorNote` (line 160): (no comment)
- `clearNoticeOnNextPress` (line 167): an ephemeral note goes at the next mouse press or key press (13 December).
- `ensureWeldNotice` (line 186): The note's place in the caption bar, made empty if it is not there yet (figuresNav.js makes it with the caption, so it is there before the first note).
- `coords` (line 207): Where a mouse event is, in canvas pixels (the canvas may be shown larger or smaller than its own size).
- `clientSpot` (line 216): Where a mouse event happened on the page, kept so it can be turned into canvas pixels again later (coords) if the page has moved under it.
- `onTheCanvas` (line 221): True when the event is over the drawing canvas, not a panel or menu.
- `xformOf` (line 226): return the layer transform used for pointer coordinate conversion.
- `handleAt` (line 231): The handle of the layer within the interactor's grab distance of (x, y), or -1.
- `otherLayerHandleAt` (line 246): The first layer other than the chosen one, top first, with a handle at (x, y).
- `sameGroup` (line 258): the layer is in the chosen layer's catalog template (TP6), whose handles can all be grabbed while it is chosen.
- `weldNames` (line 264): "layers 1, 3, a": the layers of a weld, by their strip labels.
- `weldIsFree` (line 273): true when point n is in a weld every member of which sits at its own handle (an end-to-end join), which drags freely.
- `lineChoices` (line 293): The lines point n can slide along, each with the nail it is on: [{ layer, arm, i, n }], n being the member on that line.
- `bestStep` (line 318): of all the choices, the one whose neighbouring nail lies best in the direction (vx, vy): { choice, i }, or null if none lies that way.
- `dragGroup` (line 334): A plain drag on a weld: the welded group moves with the mouse, rigidly (carryWeldedGroup).
- `dragAlongBox` (line 363): Alt + drag on a weld that holds a point of a frame's (container's) box (item 39, Barry 22 December): the weld slides along the side it is on, to the place ne...
- `dragSpread` (line 398): a drag of a spread handle (figureSpread.js, item 51).
- `spreadHandleAt` (line 415): the chosen family's spread handle within reach of (x, y): { layer }, or null.
- `wedgeAt` (line 432): find the nearest draggable wedge within the pointer radius.
- `dragWedge` (line 451): A press on a wedge of a break-apart Inverse Star slides the whole wedge along its bisector, as Draw's slide does: the mouse's movement is projected on the bi...
- `wedgeFirstLayers` (line 490): one layer index per break-apart wedge (the first piece of each group that has a bisector).
- `slideOfLayer` (line 497): the wedge's slide now, the distance its translation runs along its bisector.
- `moveWedgeWelded` (line 505): moves every layer of one wedge (layer group) by dx, dy, once each.
- `moveAlong` (line 521): Slides the point on choice's line to nail i (slideWeldPoint), then checks that no weld which was whole has come apart; if one has, puts everything back.
- `deleteSelected` (line 540): Delete on a selected green point or weld.
- `stepSelected` (line 562): an arrow key on a selected green point or weld.
- `selectPoint` (line 578): selects a green point or weld and says so in the caption.
- `markNail` (line 591): a click on a nail: a green point there (or the one already there), selected, and its layer chosen.
- `insideBox` (line 608): true when point p is inside the four-cornered box (corners in order round it).
- `activateFigureInput` (line 625): redraw() redraws the whole figure.
- `deactivateFigureInput` (line 909): removes every listener with one abort, and the plus.

## ui/figures/figurePoints.js

- `armsOf` (line 120): -- infrastructure of one layer ([] if none) Exported for figureWelds.js (Phase 8), which has to look across an object's own other arms -- a Parabola's two co...
- `armPoint` (line 137): The point at fraction t along an arm, in canvas space.
- `nearestOnArm` (line 170): -- the point of an arm nearest to (x, y), anywhere along it, not only at its step points.
- `runLengths` (line 202): upTo[i] is the length of the chain of points from the first to point i; total the whole length.
- `pointAtLength` (line 211): interpolate along the polyline by cumulative distance.
- `layerTransform` (line 224): The transform of layer number i of the figure, or null.
- `nailNumberOf` (line 239): the nail number of an anchored point on its arm (the nearest).
- `fractionAfterStepsChange` (line 255): where an anchored point goes when its arm's Steps change (worklist 27), as a fraction of the arm, or null when it stays where it is.
- `addAnchoredPoint` (line 279): keep an arm fraction so the point follows changes to the arm.
- `addBoxPoint` (line 301): a point on a container's box (C-weld).
- `addEndPoint` (line 311): a point on end e (0 centre, 1 and 2 rim ends) of a wedge (item 38).
- `wedgeEndAt` (line 320): end e of a wedge in figure coordinates (its transform applied), or null.
- `addHandlePoint` (line 326): tie a persistent point number to a layer handle.
- `deletePoint` (line 344): Removes the point.
- `magicDivisions` (line 383): the object's divisions setting, or 1 for none.
- `syncMagicPoints` (line 392): makes the layer's magic points match its divisions setting.
- `syncBoxMagic` (line 420): a container's box has magic points too, on each of its four sides, at box places j/divisions along the side (a box point's place is one of its BOX_POINTS).
- `magicSpot` (line 441): where a magic point is now, in canvas space, or null if its side is gone.
- `refreshPoints` (line 450): recompute anchored point positions after a layer or transform changes.
- `lostWeldSentence` (line 552): what a weld losing point n says: the layer whose point is gone, and the layers it was welded to, each by its number (or letter) and name.
- `drawFigurePoints` (line 577): Draws the green points on the main canvas: every anchored point that is in no weld (a welded one is part of its weld's disc, figureWeldMarks.js).

## ui/figures/figureRepeat.js

- `copyMaps` (line 35): the maps { a, b, c, d, e, f } (canvas space) that put the copies where they go.
- `settingsOf` (line 66): the layer's repeat settings as the controls show them, with the starting values for what it has not got.
- `withRepeatControls` (line 94): info with the Repeat controls added; a change to one writes layer.repeat and redraws.

## ui/figures/figureSaveDialog.js

- `dialogState` (line 39): the dialog's entry in uiState.
- `askSaveAs` (line 61): Shows the dialog and waits.
- `fillCategories` (line 90): the category list, its New category...
- `showNewCategory` (line 117): the new-category field and its label show only while New category...
- `chosenCategory` (line 125): the category the dialog now names, trimmed: the one picked, or the one typed.
- `finish` (line 133): hands result to the save waiting on the dialog, once, and shuts the dialog.
- `wireDialog` (line 143): the list, the buttons and Escape, wired once.

## ui/figures/figureSealedControls.js

- `isSealedTemplate` (line 52): true when the layer is a sealed template or a container (a container is sealed from outside, 17 December): it gets the three sliders in place of its own cont...
- `objectCentre` (line 59): the centroid of a layer in object space, the middle of the bounds its drawing made (figureCentroid.js uses the same centre).
- `setSliderShown` (line 69): shows a translate value on its slider and readout after a turn or size has moved the layer.
- `moveGroup` (line 84): a slider of a template group has changed.
- `sealedControlsInfo` (line 117): the info object that buildParameterControls takes for a sealed template's three sliders.
- `withPlaceControls` (line 252): the info of an unsealed layer's own controls, with Move X, Move Y and Scale added (item 73, Barry, 23 December).

## ui/figures/figureSolver.js

- `dist` (line 52): measure point separation in drawing coordinates for constraint checks.
- `solveWelds` (line 59): see the header.

## ui/figures/figureSpread.js

- `spreadOf` (line 35): the wedge's spread, 0 when it has never been spread.
- `mapVector` (line 41): a vector in a layer's own coordinates as a vector on the canvas (its transform without the move).
- `tipOf` (line 48): the middle of the wedge's two rim ends, in its own coordinates.
- `outwardOf` (line 55): the wedge's outward direction on the canvas, a unit vector.
- `familyOfChosen` (line 67): the wedges a Spread change reaches: every wedge of the chosen wedge's family, whether the family or one of its wedges is chosen (Barry, 23 December).
- `setFamilySpread` (line 81): every wedge of set takes the spread value.
- `showSpreadOnSlider` (line 99): the Spread slider and its readout show value, after a drag of a handle changed it.
- `spreadHandles` (line 111): where each wedge's handle is on the canvas: the middle of its rim ends, through its transform.
- `drawSpreadHandles` (line 122): a ring at each wedge's tip, on the main canvas.

## ui/figures/figureSweep.js

- `change` (line 28): gives the layer the slider values in set, and lets the welds follow.
- `openFigureSweep` (line 38): the Sweep panel for the chosen layer.

## ui/figures/figureTemplateCatalog.js

- `loadTemplateCatalog` (line 61): [{ title, path }] }] The catalog's categories (its folders) and the templates in each, as the Node service lists them (node/libraryIndex.mjs).
- `saveAsTemplate` (line 84): Asks for a category and a name, in the same two-line form as Save As (askSaveAs, figureSaveDialog.js; 21 December), and saves this figure into the catalog.
- `insertCatalogTemplate` (line 107): Copies the template's layers, points and welds into the figure as one template group (see the header).
- `canInsertLayer` (line 200): true when a saved template's layer can be inserted here: a container with its figure in it, or an object the registry has (guides and artifacts are registere...

## ui/figures/figureTemplatePanel.js

- `openTemplatePanel` (line 30): the Template...
- `makeFrame` (line 55): one bordered frame with a heading and a button for each choice.
- `templatePicture` (line 96): the picture for a guide or artifact, as an image address, or "" when it has none.

## ui/figures/figureTemplates.js

- `registerTemplates` (line 193): adds the template objects to the draw registry (for Figures only).
- `isTemplate` (line 202): true for a template object.
- `boxOfFigure` (line 209): The smallest rectangle round every visible layer that is not a guide, in canvas pixels, or null when nothing has been drawn yet.
- `insertTemplate` (line 232): choice is a value from TEMPLATE_CHOICES.
- `rulerText` (line 308): "Ruler: 300 px" for a ruler layer, else "".

## ui/figures/figureUndo.js

- `figureBook` (line 82): the figure subtab's book for ui/undo.js (see its header): the stacks live in the subtab's state, a copy is the whole figure, and putting one back rebuilds th...
- `rememberForUndo` (line 99): Call at the start of an action, before anything changes.
- `rememberCopy` (line 107): pushes a copy the caller took before trying an action that may be refused (a right-click weld that would pull another weld apart), so a refused action leaves...
- `armUndo` (line 113): a copy taken as the mouse or a key goes down on the layer's controls.
- `commitArmedUndo` (line 119): a control has changed the figure; the armed copy becomes a step.
- `holdUndo` (line 125): runs fn with steps switched off, so a compound action is one step.
- `canUndo` (line 131): canUndo / canRedo: whether there is a step to take (the caption menu greys the items).
- `canRedo` (line 135): check the current Figure's shared history for a redo step.
- `putBack` (line 141): makes `figure` the subtab's figure and shows it, keeping the current name and category.
- `undoFigure` (line 162): / redoFigure(tabId) Undo: the figure now goes to future, the last copy in past comes back.
- `redoFigure` (line 168): restore the next Figure snapshot through the shared undo mechanism.
- `activateUndoKeys` (line 182): / deactivateUndoKeys() Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while Figures is on screen, for the figure showing (ui/undo.js registerUndoKeys).
- `deactivateUndoKeys` (line 192): retain the tab teardown hook for the shared undo keyboard handler.

## ui/figures/figureWedges.js

- `makeWedges` (line 47): the wedge layers for the Circular Parabola (or Multi) at layer index: one sealed container per node of each copy.
- `appendWedges` (line 93): adds the wedge layers on top of the drawing order, all within the caller's one undo step.
- `wedgeSet` (line 105): the wedges a change to wedge layerIndex reaches: that wedge alone, or, when the group row (or Ctrl+click) has chosen others of its group, those too.
- `guidesFollowing` (line 119): the guide layers that move, turn and size with the layers `members` (Barry, 23 December): a bisector guide follows its wedge family (layer.follows, the famil...
- `withFamilyOfGuide` (line 133): `members`, and, for each guide among them that follows a wedge family, that family's wedges (Barry, 23 December, item 92: moving the bisectors alone had left...

## ui/figures/figureWeldMarks.js

- `drawWeldMarks` (line 56): One disc per weld, at its first member's spot (all of a whole weld's members are there).
- `drawWeldRing` (line 122): the dashed ring round the handle a dragged handle would weld to if it were released now (tabState.weldRing, { x, y }, or null when it would weld to nothing).
- `showPlus` (line 142): / clearPlus() The small plus on the "nodes" overlay canvas: a black plus on a white backing, at (x, y) in canvas pixels.
- `clearPlus` (line 162): clear the temporary weld indicator from the nodes overlay.

## ui/figures/figureWeldModel.js

- `pointByN` (line 43): the figure's point with number n, or null.
- `weldOf` (line 53): The weld group point n belongs to, or null.
- `createOrJoinWeld` (line 67): Joins the two points into one weld group, merging their groups if each already had one.
- `removeFromWeld` (line 113): Drops point n out of its weld group, dissolving the group if that leaves fewer than two members.
- `weldPlace` (line 136): / weldIsMet(figure, weld) / unmetWelds(figure) Phase A4.
- `weldKey` (line 143): the weld's identity as its sorted nail numbers, e.g.
- `weldIsMet` (line 149): true when every pair of the weld's points is within tolerance of each other (Build 503; it used to measure each point from one place, weldPlace).
- `unmetWelds` (line 162): the welds that are not met (weldIsMet), as a Set.
- `apartPoints` (line 181): / newlyApart(figure, apartBefore) apartPoints: the point numbers of every weld that is apart now, as a Set of numbers -- taken before a change, it is what ne...
- `newlyApart` (line 188): true if a weld is apart now that was not apart before (see above).

## ui/figures/figureWeldMove.js

- `dist` (line 54): the distance between two points.
- `logState` (line 60): the layers and the weld points, for the Log checkbox (ui/debugLog.js).
- `isFrame` (line 79): a template (weld template) is a frame.
- `findHandleIndex` (line 90): the index in params.points whose object-space position is pt, or -1.
- `straightArm` (line 101): the straight arm an anchored point sits on, or null (a ring or curve, or a point that is not anchored).
- `memberHandle` (line 113): the handle of the point's object that sits on the point, or -1.
- `indicesAt` (line 129): the indices of every handle sitting at a spot (a corner shared by two arms is two handles at one spot).
- `weldSpotsOnLayer` (line 141): the spots (object space) where a weld sits on this layer: each weld member on the layer, at its handle or at the end of its arm.
- `handlesMovedWith` (line 158): the handles that move with handle j.
- `writeTargets` (line 170): THE ONLY place a handle is written.
- `armHolds` (line 208): what already holds the ends and the middle of a straight arm.
- `bendPlan` (line 256): how to bend a straight arm so its nail i lands on the canvas spot at.
- `planPlace` (line 292): the handle targets that put a point on the canvas spot (x, y).
- `magicTargets` (line 309): a drag on a magic point translates its side: the side's two corners move by the drag, so the side keeps its length and angle (19 December, worklist item 1).
- `weldedSpots` (line 335): every welded point's spot now.
- `snapshotWeldMembers` (line 354): the spot of every welded point on one layer, or on each of a list of layers, taken before a change.
- `attachedToFrame` (line 383): a layer welded to a frame (a template) by any point.
- `frameMates` (line 394): the other layers that share a weld with this layer and are frames (sealed templates).
- `followAnchorPair` (line 410): a layer held by exactly two of the solved weld points follows them with one fitted move: shift, turn and resize together (fitMap).
- `rideDelta` (line 428): the one translation every welded point of the layer needs within the configured weld tolerance, or null for a stretch or resize.
- `weldMovesContainer` (line 447): true when a weld from outside may move this container: its weld target is translate or full.
- `isBoxLike` (line 452): a point a container holds on its outside, for welds: a box point, or an end of a wedge (item 38).
- `boxWeldCount` (line 459): how many welds join the layer to the box of a container that a weld may move (Edge welds translate or full).
- `buildModel` (line 475): the solver's model of the figure now: every welded point's spot, its weld, and whether it is fixed.
- `recordBroken` (line 500): the welds whose points are apart now (by where the points actually are, so a weld the solver left out counts too), kept as tabState.brokenKeys (weldKey) for ...
- `weldsBox` (line 513): true when point n shares a weld with a point on a container's box.
- `settle` (line 520): after a change, moves what is welded to the changed points until every weld is met or cannot be (see the header).
- `settleAndRecord` (line 623): settle, and return the weld keys that this change broke (not broken before it).
- `translateWholeLayer` (line 635): moves a layer as a rigid body by a canvas amount (its transform), for Rigid.
- `carryFrameFollowers` (line 646): when a sealed template (a frame) has been moved, turned or resized, each layer welded to it, and to no other frame, gets the same move, so its welds stay met...
- `propagateAfterChange` (line 675): after a change to the layer's welded points (a handle drag, a turn, a move), the welds follow.
- `startStep` (line 691): taken before a drag step moves anything.
- `followOrStop` (line 701): the change has been made; the welds follow.
- `weldOnLoop` (line 710): true when the weld lies on a closed loop of welded layers: its members' layers are still joined to one another through the other welds, so the layers form a ...
- `weldDragStep` (line 734): one step of a drag on the weld n (the weld disc).
- `movesAsWhole` (line 775): when a drag on a weld moves this welded layer as a whole.
- `declaresWhole` (line 791): the object has its own rule in WHOLE_RULE.
- `weldGrabMember` (line 803): the member of a weld that a press on the weld disc should grab: among the members on layers that are not locked, the first one with a handle at its spot (a p...
- `handlesAtPoint` (line 819): the handles of the point's object that sit at the point's spot (a Parabola's corner has two).
- `slideBoxPoint` (line 836): puts the box point n of a container on place k of its side (item 39), then the welds follow: the line end welded there comes with it.
- `slideWeldPoint` (line 854): puts the point n on nail i of its arm (the point's line), then the welds follow.
- `bringWithinLayer` (line 876): puts a point on the canvas spot (x, y) without moving its layer as a whole (a join of two points of one object).
- `bendCost` (line 886): how far the free end of the arm would move for nail i to land on at, or Infinity if it cannot bend.
- `whyNoBend` (line 896): in words, why nail i of the arm cannot bend, or "" if it can.
- `heldElsewhere` (line 912): true if the point's layer has a welded point in some other weld than the point's own.
- `handleCanvasDelta` (line 927): how far a handle moved on the canvas, from its object-space place before a step to after it.
- `trialState` (line 940): / restoreTrial(tabState, state): copy and put back what a move can change.
- `restoreTrial` (line 951): puts the figure back as trialState took it, before the next way of joining is tried.
- `moveDiscOnto` (line 976): a right-click join moves the joining point onto the spot (x, y).

## ui/figures/figureWelds.js

- `weldAt` (line 127): / greenAt(tabState, x, y, reach) The weld whose disc is nearest (x, y) within reach (a weld with a member on a visible layer), or null.
- `greenAt` (line 142): the nearest green point within reach of (x, y) that is not welded yet, on a shown layer, or null.
- `cornerPartners` (line 174): A Parabola's two corner handles (line1_pt2 and line2_pt1, say) are two separate fields, independent by default (Phase 7's "fan/bowtie" finding): they only st...
- `pointOnNail` (line 208): the layer's point on that spot (any kind), or a new one on nail i of the arm.
- `bendingNail` (line 220): for a joining line whose layer is welded elsewhere (so it will bend, S37), the nail within NAIL_REACH() of the weld point that moves the arm's free end least...
- `joinWithinObject` (line 257): S39 (Barry, 6 December: joining two points of the same object is true for all objects).
- `nearestMark` (line 328): the crossing mark nearest (x, y) within the mark size that passes the test, or null.
- `placeIsAt` (line 341): true when the place on a line (layer, arm, fraction f) is still where the mark is drawn.
- `weldAtClick` (line 363): The right-click action (see the header).
- `shortOfNails` (line 527): the message for a place where lines cross but a layer has no nail near enough (NAIL_REACH()): which layer, and what to do about it.
- `refusalFor` (line 541): why every way of making the weld failed.
- `discOnHandle` (line 567): A point on handle h of the layer, found or made.
- `findDropTarget` (line 607): The handle that handle h of layer layerIndex would weld to if dropped at `at` (canvas space): the nearest other handle on a visible layer within the snap rad...
- `weldTargetSpot` (line 633): where handle h of layer layerIndex would weld if it were released at `at` (canvas space): the spot of the handle it would land on, as { x, y }, or null.
- `hasWeldTargetNear` (line 649): true when handle h of layer layerIndex, dropped at `at` (canvas space), would weld to something.
- `weldedHandles` (line 661): the handles welded to handle h of layer layerIndex, as a Set of "layer:handle" strings.
- `weldHandleDrop` (line 693): Called when a drag of handle h of layer layerIndex ends (see the header).
- `makeBoxPointNear` (line 771): (C-weld, 17 December) If (x, y) is within reach of a visible container's box, adds a box point at the nearest point of the box (addBoxPoint).

## ui/figures/figures.js

- `initFiguresTab` (line 139): Called every time the Figures tab is shown.
- `buildEditorRegions` (line 201): the left-side tools and the canvas an editor session needs, for a host other than the Figures tab (a Utilities subtab, figureHost.js).
- `consumeLaunchIfForFigures` (line 216): If Home launched this tab for a saved figure, clears the launch request and opens the figure.
- `showTickBox` (line 294): one labelled tick box of the Show group.
- `setFiguresAction` (line 307): builds the tool row, the Show group and Create Figure under the Commands button.
- `setFiguresText` (line 367): The #text region holds the category list.
- `setFiguresSketchpad` (line 375): Moves the one shared drawing canvas (window.drawCanvas, used by every tab) into this tab's #sketchpad region, unless it is already there.

## ui/figures/figuresCommands.js

- `runDocumentTool` (line 75): one of the document keys of the tool row (Save, Undo, Redo, Nails; figures.js setFiguresAction), run on the figure showing when the key is pressed.
- `wireFiguresCommandsButton` (line 99): The Commands panel (setCommandsPanel in commandsButton.js: Rebuild & Validate, Help) with a section of its own: Editing, for every figure (2026-12-02; before...
- `figuresPanelHtml` (line 119): the Commands panel for Figures: Save, Save As..., Duplicate Figure, Insert Figure...
- `categoriesButtonHtml` (line 147): the button that takes a figure out of Categories or puts it back (worklist 98).
- `showCategoriesButton` (line 161): reads whether the figure is in Categories and words the button to match: "Remove from Categories", or "Add to Categories" for a figure that is in Catalog only.
- `wireFiguresPanelButtons` (line 195): Remove from Categories and the Save, Save As..., Save as template..., Duplicate Figure, Insert Figure..., Compare Figures...
- `editFigureManifest` (line 221): Edit Manifest for a saved figure.
- `editingSettingsHtml` (line 263): the Editing section of the Commands panel, filled with the current values.
- `wireEditingSettings` (line 279): writes each Editing value through as it changes.
- `setFiguresCaption` (line 316): title    - caption text (default "Figures") withMenu - true on a figure subtab: shows the "⋯" menu titleNote, titleNoteTip - a note shown after the title wit...
- `getFiguresCaptionMenuItems` (line 344): Returns the menu as an array of items.

## ui/figures/figuresDisplay.js

- `loadFiguresCategories` (line 55): load the requested category view and ignore superseded responses.

## ui/figures/figuresNav.js

- `setFiguresSubtabs` (line 86): Puts an empty tab bar (a Bootstrap "nav-tabs" list) into #subtabs.
- `renderSubtabs` (line 109): Rebuilds the whole bar from uiState.figures.tabs.
- `addCaptionTools` (line 202): Puts the figure's tools in the gray caption bar (same row as the title and the "⋯" menu button).
- `updateFigureButtons` (line 275): The left command area.
- `figureTabLabel` (line 346): the text of a figure subtab: the name of the figure the tab holds (the root figure, not the container being edited inside it), then " *" while the figure has...
- `updateFigureTabMark` (line 355): sets the figure subtab's label to match whether the figure has unsaved changes.
- `updateSaveKey` (line 365): the Save key of the tool row carries a red dot while the figure has unsaved changes, and the figure's subtab label carries " *" (updateFigureTabMark, both fr...
- `setSeePoints` (line 386): Turns See points on or off for a figure tab (tabState.seePoints), keeps the checkbox in step, and redraws.
- `switchToCategories` (line 402): Shows the category list (#text) and hides the drawing area, the layer strip and the controls.
- `switchToFigureTab` (line 446): Shows one figure: hides the category list, shows the drawing area and the layer strip, builds the caption bar and its tools, then the layer panel (which also...
- `openNewFigureTab` (line 488): Creates an empty, unnamed figure in a new subtab and shows it.
- `closeTab` (line 518): Throws the figure away (after asking, if it has unsaved changes), stops every mouse listener that may belong to it, and shows another subtab.

## ui/figures/figuresSave.js

- `saveFigureTab` (line 78): Save.
- `libraryOf` (line 93): where this figure's file lives: "templates" for one opened from the template catalog (TP10), else "figures".
- `saveFigureTo` (line 101): one save into a library, asking before a file of that name is replaced.
- `saveFigureAs` (line 112): Asks for a category and a name (the Save As dialog), then saves.
- `templateCategories` (line 136): the template catalog's categories (folders), for the Save As list.
- `storeRectanglePairs` (line 156): R1 (17 December): a saved rectangle keeps only its two opposite corners (a, b) and its rotation; its four corners are rebuilt on opening.
- `sendSave` (line 167): writes the whole figure (the outermost one, even from inside a container) to root/category/name.json through the Node service.
- `writeFigureThumbnail` (line 244): After a save, the picture for the category list: the figure as Show All draws it (hidden layers included), cropped and scaled to THUMB_FILE_SIZE.
- `openSavedFigure` (line 283): Reads the file, makes a new figure subtab for it and rebuilds the live objects.
- `ensureFigureThumbnail` (line 366): A saved figure with no picture (made before icons existed, or copied in by hand) gets one when it is opened: the same picture a save writes (writeFigureThumb...
- `isSavedFigure` (line 383): True when this figure has been saved or opened from a file, so a file for it exists (until Archive moves it away).
- `copyFigureTab` (line 395): Duplicate Figure (Figures Commands panel): opens a copy of the figure in a new, anonymous subtab, as a new figure would be: named "Untitled N" (nextUntitledN...
- `resetFigureTab` (line 427): Throws away the changes since the last save: reads the saved file again and rebuilds the figure from it.
- `archiveFigureTab` (line 470): Moves the saved file to figures/<category>/archive/ and drops its manifest entry (the same service call the other tabs use).

## ui/figures/figuresState.js

- `getFiguresRegistry` (line 45): Getters
- `setFiguresRegistry` (line 54): Setters

## ui/gallery/gallery.js

- `ensureGalleryCacheLoaded` (line 78): reads the lists of the three Gallery areas (Ideabook, Patterns, Scripts).
- `getGalleryCache` (line 92): the three Gallery areas' lists, each as { category: [entries] }.
- `initGalleryTab` (line 105): starts the Gallery tab: reads the lists and builds the subtabs and the first view.
- `restoreGalleryTab` (line 153): shows the Gallery tab again as it was left.

## ui/gallery/galleryActions.js

- `showGalleryScriptSource` (line 29): shows a gallery script's source text.
- `editGalleryManifestItem` (line 48): opens Edit Manifest for the item shown (title, status).
- `archiveGalleryItem` (line 79): moves the item shown to its archive folder, after asking.
- `refreshGalleryFromManifestEdit` (line 121): forgets the Gallery and Home lists and reads them again, after an edit.

## ui/gallery/galleryCommands.js

- `wireGalleryCommandsButton` (line 40): the Commands button opens the Gallery Commands panel (setCommandsPanel in commandsButton.js).
- `setGalleryCaption` (line 58): the caption for the item shown: its category and title, Prev and Next, and the menu.
- `getGalleryCaptionMenuItems` (line 144): the caption menu for a Gallery item (Help, Show Script, Edit Manifest, Archive ...).

## ui/gallery/galleryNav.js

- `buildGallerySubtabs` (line 58): the Gallery subtab bar: Ideabook, Patterns, Scripts.
- `buildSubtabButton` (line 103): one subtab button.
- `ensureResultsSubtab` (line 125): adds the Results subtab (the item being viewed) if it is not there.
- `activateGallerySubtab` (line 172): marks one Gallery subtab as active.
- `clearGalleryCaption` (line 186): empties the caption bar.
- `showIdeabookCategories` (line 196): the Ideabook view: a frame per category of pictures.
- `showPatternsCategories` (line 234): the gallery Patterns view: a frame per category of pictures.
- `showScriptsCategories` (line 272): the gallery Scripts view: a frame per category of scripts.

## ui/gallery/galleryResults.js

- `showGalleryResultsImages` (line 61): shows one picture of a category, from startIndex, with Prev and Next.
- `showGalleryResultsScripts` (line 118): runs one script of a category on the canvas, with Prev and Next.
- `showPrevGalleryItem` (line 155): shows the item before the current one (the first wraps to the last).
- `showNextGalleryItem` (line 186): shows the item after the current one (the last wraps to the first).
- `showGalleryImage` (line 216): puts one picture in #text.
- `showGalleryScript` (line 244): loads and runs one gallery script, with its controls.
- `ideabookScriptName` (line 300): The script's file name for an image: the image's name, with the few characters the dev server will not serve in a file name (& , # ? % + ;) replaced by "_".
- `ideabookScriptPath` (line 305): The app path of an image's hint script (it may not exist).
- `ideabookHasScript` (line 313): True if the image has a hint script.
- `toggleIdeabookScript` (line 329): Run script (S25, 2026-12-04): the hint script in an overlay over the page, its drawing on the left and its sliders in a column on the right.
- `normalizeGalleryEntryPath` (line 385): an entry's file as a path from the project root.

## ui/gallery/galleryState.js

- `getGalleryCache` (line 44): Getters
- `getCurrentDomain` (line 46): the Gallery area shown (Ideabook, Patterns or Scripts).
- `getCurrentCategory` (line 48): the category shown.
- `getCurrentList` (line 50): the list being stepped through with Prev and Next.
- `getCurrentIndex` (line 51): Setters
- `setCurrentDomain` (line 58): records the Gallery area shown.
- `setCurrentCategory` (line 60): records the category shown.
- `setCurrentList` (line 62): records the list being stepped through.
- `setCurrentIndex` (line 63): resetGalleryState()
- `resetGalleryState` (line 70): forgets the area, category, list and position.

## ui/help.js

- `loadHelpManifest` (line 20): the help tree (help/manifest.json), read once and kept.
- `openHelpHomeOverlay` (line 53): The one entry point for opening Help: - It opens the existing Help overlay layer.
- `buildHelpItem` (line 161): PURPOSE Build a Help menu item ("Help" or "Create Help") using a recursive manifest tree.

## ui/helpEditor.js

- `buildFullHelpHtmlDocument` (line 30): Builds a complete HTML document for saving.
- `getTinyMceConfig` (line 63): Returns a TinyMCE init config object.
- `openHelpEditorTinyMCE` (line 180): Reuses the SAME help overlay layer.
- `saveHelpFile` (line 264): Writes Help HTML via Node dispatch: request: "writeHelpFile" payload: { helpPath, html }

## ui/helpTree.js

- `extractBodyInnerHtml` (line 25): Returns the HTML found BETWEEN <body> ...
- `destroyHelpJsTree` (line 47): Destroys any existing jsTree instance and unhooks events.
- `buildHelpJsTreeData` (line 82): Converts the hierarchical help manifest into jsTree data.
- `manifestNodeToJsTreeNode` (line 121): Recursive converter from manifest subtree to a jsTree node.
- `computeHelpPathFromParts` (line 223): Builds the canonical help file path for a leaf.
- `initHelpJsTree` (line 262): Initializes (or re-initializes) jsTree in the left pane.
- `onHelpTreeNodeSelected` (line 302): jsTree selection handler.
- `loadHelpHtmlIntoPane` (line 349): Loads an HTML file and injects the <body> inner HTML into the viewer pane.
- `setHelpBrowserDefaultPage` (line 374): Forces the right pane to show /help/index.html every time the Help Browser overlay opens.

## ui/home/home.js

- `ensureHomeSavedState` (line 74): makes sure Home's remembered state exists, starting on Categories.
- `initHomeTab` (line 95): starts the Home tab: subtabs, caption, the alert bar and the Home list.
- `restoreHomeTab` (line 131): shows the Home tab again in the view it was left in.
- `clearHomeLocalState` (line 150): forgets Home's working values (the grouped list and the render count).
- `setHomeText` (line 158): Region builder stubs
- `setHomeAction` (line 168): empties #action (Home has no controls).
- `setHomeSketchpad` (line 175): empties the canvas area and hides it.

## ui/home/homeActions.js

- `editHomeManifestItem` (line 20): opens Edit Manifest for the item shown (title, status).

## ui/home/homeChecklist.js

- `parseChecklist` (line 58): the file split into lines, and the items found among them, each { text, done, at, heading } where at is its line number and heading is the "## " heading abov...
- `addChecklistLine` (line 75): a copy of lines with "- [ ] text" added as the last item of the "Added Items" section.
- `parseGuide` (line 100): the Checking guide's text as { id: { title, sections } }, one entry for each "### ID.
- `idsOfLine` (line 120): the ids in the last parentheses of a line, "(BR2, UI9)" giving ["BR2", "UI9"]; none if the line does not end in parentheses.
- `renderHomeChecklist` (line 128): read the file, show the list, and wire the changes.

## ui/home/homeCommands.js

- `wireHomeCommandsButton` (line 45): the Commands button opens the Home Commands panel (setCommandsPanel in commandsButton.js).
- `clearHomeCaption` (line 63): empties the caption bar.
- `setHomeCaption` (line 74): the caption bar with just a title.
- `setHomeCaptionForResult` (line 90): the caption for an item opened from Home: where it comes from, its title, Prev and Next, and the menu.
- `getHomeCaptionMenuItems` (line 154): the caption menu for an item opened from Home (Help, Show Script, Edit Manifest ...).

## ui/home/homeErrors.js

- `renderHomeErrors` (line 27): read the logs, then show the list.

## ui/home/homeHelp.js

- `reflectionFileName` (line 55): a title turned into a file name: letters, digits and spaces kept, everything else dropped, spaces as underscores.
- `setEditButton` (line 65): Edit is open for every page but a Build Document.
- `topicNode` (line 76): one page in the tree.
- `topicsOf` (line 82): the topics of one help folder, A to Z by title.
- `treeData` (line 95): the jsTree nodes.
- `showPage` (line 114): load one help page into the right pane (its <body> only).
- `renderHomeHelp` (line 128): the buttons, the tree and the page pane, side by side.

## ui/home/homeManifest.js

- `loadHomeManifest` (line 42): loadHomeManifest_async without waiting for it; a failure is reported.
- `loadHomeManifest_async` (line 58): Home's manifest is a flat array at /home/manifest.json with no directoryRegistry.json.
- `rereadHomeList` (line 99): Forget the cached Home list and read it again; loadHomeManifest_async redraws Home > Categories if that is the view on screen.
- `groupHomeEntriesByStatus` (line 109): the Home list grouped by status ({ Queue: [...], fix: [...] }).
- `refreshHomeCategoriesFromManifestEdit` (line 135): reads the Home list again after an edit and shows it.

## ui/home/homeNav.js

- `buildHomeAdapter` (line 64): the description of Home's subtabs (id, label, what a click does) for the shared subtab builder.
- `setHomeSubtabs` (line 126): builds Home's subtab bar.
- `activateHomeSubtabButton` (line 137): marks the subtab for a view as active.
- `switchHomeView` (line 148): shows one of Home's views (Categories, Results, Errors, Checklist, Help, Notes) and remembers it.
- `renderHomeCategoriesIfReady` (line 216): shows the Home categories if the list has been read, otherwise says it is loading.
- `renderHomeCategories` (line 236): the Home categories view: a frame per status.
- `withErrorsFrame` (line 246): the status groups plus, while any item has an open error, a group "Errors" listing those items (S6, 8 December).
- `buildHomeCategoryDescriptor` (line 265): the frames for the categories view: one per status, A to Z, each item with its picture or name and what a click opens.
- `launchTabViaSetUI` (line 349): switches to another main tab (used to open an item there).

## ui/home/homeNotes.js

- `readNotesBody` (line 30): the inner HTML of the notes page's body, or null if the file cannot be read.
- `renderHomeNotes` (line 39): the Edit button and the notes as they stand.

## ui/home/homeResults.js

- `renderHomeResults` (line 41): shows the item chosen on Home: a script runs on the canvas, a picture is shown.
- `renderHomeJsEntryToCanvas` (line 93): runs a script item on the canvas.
- `renderHomeImageEntryToText` (line 120): shows a picture item in #text.
- `showHomeResultsError` (line 158): a message in the canvas area saying the item could not be shown.
- `isJsPath` (line 176): Path type utilities
- `isImagePath` (line 182): true for a picture file (png, jpg, jpeg, webp, gif).
- `deriveHomeOriginFromPath` (line 190): which tab an item belongs to, from its path (Patterns, Gallery, Utilities, Figures).

## ui/home/homeState.js

- `getHomeManifestGrouped` (line 30): Getters
- `getHomeResultsRenderToken` (line 31): Setters
- `setHomeManifestGrouped` (line 37): Setters
- `incrementHomeResultsRenderToken` (line 40): counts one more render, so a slow earlier one can tell it is out of date.
- `resetHomeState` (line 53): NOTE: homeResultsRenderToken is intentionally NOT reset to 0 here -- resetting it could cause a stale in-flight render from the previous session to match the...

## ui/home/homeTickList.js

- `withMarks` (line 51): an item's text as pieces for the page, with **bold** and italic* shown so (Barry, 6 December).
- `helpPanel` (line 69): the longer explanation of one item, as a block under its line.
- `addHelpMark` (line 95): puts the ? at the end of an item's line.
- `renderTickList` (line 120): fill container with the controls and the list.

## ui/homeAlert.js

- `parseMaintenanceSummary` (line 41): the problems listed at the top of a manifest check log.
- `parseErrorLog` (line 61): The error log (errors_<date>.txt, written by appendErrorLog in node/logAndEditorRequests.mjs): every line that starts with a date is one error.
- `showHomeAlert` (line 76): Two parts, each shown only when it has something to say and has not been dismissed: - the newest manifest check, when it found problems;
- `readQuietly` (line 164): A log's text, or "" if it cannot be read.

## ui/htmlText.js

- `escapeHtml` (line 7): htmlText.js Text helpers for building HTML strings.

## ui/instrument.js

- `timed` (line 47): work is a function that returns a promise (or a plain value).
- `setInstrumenting` (line 64): turns timing on or off.
- `clearTimings` (line 70): forgets every timing taken.
- `formatTimings` (line 82): The slowest entries first, then every entry in the order it started.

## ui/interactor.js

- `armInteractor` (line 43): DRAW SIDE: Coordination Logic
- `refreshInteractor` (line 129): Redraws the handles of the armed object.
- `pressInteractor` (line 135): Figures (Phase A4): a press at (x, y), canvas space, handed on from figurePointer.js after it armed another layer.
- `clearInteractorSelection` (line 141): Figures (Phase A4): forget the selected handle.
- `disarmInteractor` (line 146): stops the armed interactor: removes its listeners and clears and hides the interaction canvas, so no ghost dots stay.
- `activatePointPicker` (line 169): CORE PICKER LOGIC
- `getCanvasCoords` (line 194): where a mouse event is, in canvas pixels (allowing for the canvas being shown larger or smaller).
- `toCanvas` (line 207): Handles live in object space.
- `toObject` (line 212): canvas coordinates as the armed object's own coordinates (back through its layer transform).
- `moveHandle` (line 222): The one place a handle is moved, by drag or by arrow key.
- `render` (line 236): CRITICAL SAFETY: If the interactor is disarmed, the signal is aborted.
- `pressAt` (line 279): A press at a canvas point: grab the handle there, or clear the selection.

## ui/logRetention.js

- `pruneOldLogs` (line 18): deletes the old logs.

## ui/menuCmds.js

- `makeHelpItem` (line 52): Returns a Help menu item.
- `makeShowScriptItem` (line 72): Returns a Show Script menu item.
- `makeScriptHistoryItem` (line 93): Returns a "Script history..." menu item: the versions VS Code saved of the open script, to run or compare (ui/scriptHistory.js).
- `makeThumbnailItem` (line 115): Returns a Create Thumbnail menu item.
- `makeEditManifestItem` (line 135): Returns an Edit Manifest menu item.
- `makeArchiveItem` (line 154): Returns an Archive menu item.
- `makeNotesItem` (line 178): Returns a Notes menu item for a source file.

## ui/menuManager.js

- `initMenuManager` (line 32): marks the menu manager ready.
- `ensureReady` (line 37): throws if the menu manager has not been started.
- `ensureArray` (line 44): value if it is an array; throws otherwise.
- `validateItems` (line 53): checks that each menu item has a label and an onClick, and throws if not.
- `createMenuItem` (line 77): one menu item.
- `positionMenu` (line 86): places the menu just below the button that opened it, or to its right when opensRight is set.
- `close` (line 103): removes the open menu and stops listening for clicks outside it.
- `open` (line 121): shows a menu of items below an anchor element; a click on an item runs it, a click elsewhere closes the menu.
- `fillMenu` (line 161): the items (headings, items, pull-offs) into a menu element.
- `clear` (line 210): closes any open menu.

## ui/nextPrevOverlay.js

- `ensureOverlayElement` (line 36): finds the Prev and Next overlay in the page, once.
- `enableNextPrevOverlay` (line 101): Args: spec = { targetEl: <HTMLElement>,
- `disableNextPrevOverlay` (line 131): hides the Prev and Next overlay and forgets its handlers.
- `disableAllNextPrevOverlays` (line 147): Exists for API symmetry and future expansion.

## ui/nodeLayer.js

- `nodeDispatch` (line 44): DESCRIPTION Sends a dispatch request to the Node service and returns the JSON response.
- `nodeListLogFiles` (line 93): the newest files in utilities/logfiles.
- `nodeReadLogFile` (line 99): the text of one log file.
- `nodeListScriptHistory` (line 105): VS Code's saved versions of a script (node/scriptHistoryRequests.mjs).
- `nodeListIdeabookScripts` (line 111): The Ideabook hint scripts of one category (names without .js).
- `nodeReadScriptHistoryVersion` (line 117): one saved version of a script, from VS Code's history.
- `nodeRebuildAndValidateManifests` (line 123): asks the service for a complete rebuild of the manifests (Rebuild & Validate).
- `nodeRemoveMissingManifestEntries` (line 129): asks the service to drop manifest entries whose file is missing, then rebuild.

## ui/notes.js

- `extractHeaderNotes` (line 20): the header comment at the top of a file's text, for the Notes popup.
- `reflowNotes` (line 73): Header notes are hard-wrapped for the editor.

## ui/notice.js

- `figureShowing` (line 30): true when Figures is the tab and a figure (not Categories) is showing.
- `clearBar` (line 36): empties and hides the notice bar.
- `clearBarOnNextPress` (line 46): news goes at the next mouse press or key press.
- `showNotice` (line 60): shows one message on the figure's notice line, or in the notice bar.

## ui/offcanvas.js

- `showOffcanvas` (line 23): Unified offcanvas display function.
- `showPanel` (line 62): Show #offcanvasPanel as it stands (a caller that filled it in itself uses this).
- `onEscape` (line 90): Escape closes the side panel.
- `hideOffcanvas` (line 95): slides the side panel out and removes its backdrop.

## ui/openErrors.js

- `itemOfLine` (line 47): the item recorded in an error-log line ("; item draw:cycloid" inside the bracket at its end), or null.
- `loadOpenErrors` (line 55): every open error from every error log, into uiState.openErrors.
- `noteOpenError` (line 62): a new error reported on the page.
- `forgetOpenError` (line 68): an error ticked or purged.
- `openErrorFor` (line 74): the first open error naming the item, or null.
- `openErrorItems` (line 80): every item named by an open error, once each, in order.
- `refreshBadges` (line 88): marks every card on the page whose item has an open error (class has-badge; the error goes in its hover text).

## ui/overlay.js

- `initOverlay` (line 69): --  CALL ONCE IN onDomContentLoaded()
- `showHelp` (line 111): Help Overlay
- `hideHelp` (line 117): hides the help overlay.
- `openOverlay` (line 124): Panel-style overlay open/close: the same help panel, given html as it is
- `closeOverlay` (line 129): hides the help overlay.
- `openHelpEditor` (line 135): Open the help editor.
- `showHelpOverlay` (line 142): opens the help page at helpPath in the help overlay with its toolbar; with createIfMissing it opens an empty editor for a new page, and allowEdit false leave...
- `showNotesOverlay` (line 231): Shows a file's header notes in the same "help" overlay layer and with the same toolbar and body classes as showHelpOverlay.
- `closeNotesOverlay` (line 272): Tears the notes popup down exactly as its close (x) button does.

## ui/patterns/patternCategories.js

- `drawCategories` (line 30): the distinct, non-empty category names of the draw registry's objects, in the order they first appear.
- `ensurePatternCategoriesForDraw` (line 43): asks the Node service to make the Patterns folders Draw's categories need.

## ui/patterns/patterns.js

- `ensurePatternsManifestLoaded` (line 64): reads the Patterns lists.
- `initPatternsTab` (line 73): starts the Patterns tab: reads the lists and builds the subtabs and the categories view.
- `restorePatternsTab` (line 117): shows the Patterns tab again as it was left.
- `rehydratePatternsState` (line 160): brings back the Patterns state kept in the browser session, if any.

## ui/patterns/patternsActions.js

- `createPatternThumbnail` (line 30): saves the canvas as the pattern's thumbnail picture.
- `archivePatternsItem` (line 64): moves the pattern shown to its archive folder, after asking, and shows the next one.
- `showPatternScript` (line 125): shows the pattern script's source text.
- `editPatternsManifestItem` (line 136): opens Edit Manifest for the pattern shown (title, status).

## ui/patterns/patternsCommands.js

- `wirePatternsCommandsButton` (line 37): the Commands button opens the Patterns Commands panel (setCommandsPanel in commandsButton.js).
- `setPatternsCaption` (line 57): Title rule: "{category}: {title}"
- `getPatternsCaptionMenuItems` (line 106): the caption menu for a pattern (Help, Show Script, Script history, Edit Manifest, Archive ...).

## ui/patterns/patternsDisplay.js

- `renderPatternThumbGrid` (line 37): the pictures of one Patterns category.
- `showSelectedPattern` (line 76): runs one pattern of a category on the canvas and sets the caption.
- `onPrev` (line 142): shows the pattern before the current one (the first wraps to the last).
- `onNext` (line 170): shows the pattern after the current one (the last wraps to the first).

## ui/patterns/patternsNav.js

- `setPatternsSubtabs` (line 45): the Patterns subtab bar: Categories, and the Pattern subtab when one is open.
- `addPatternSubtab` (line 102): adds (or relabels) the subtab for the pattern being shown.
- `showCategoryList` (line 152): the Patterns categories view: a frame per category.
- `clearPatternsCaption` (line 204): empties the caption bar.

## ui/patterns/patternsState.js

- `getCurrentCategory` (line 33): Getters
- `getCurrentIndex` (line 38): the position of the pattern shown in its category.
- `setCurrentCategory` (line 46): Setters
- `setCurrentIndex` (line 51): records the position of the pattern shown.
- `resetPatternsState` (line 59): Reset (used by init)

## ui/rebuildSync.js

- `syncSystemStateAfterRebuild` (line 17): Global Sync: Wipes the manifest cache and sets needsUpdate for all tabs.
- `rebuildAllManifests` (line 45): The complete rebuild (Barry's rule): after anything changes a manifest -- Edit Manifest, Archive, saving a figure, Create Pattern, Create Gallery PNG -- the ...
- `formatRebuildReportShared` (line 60): a rebuild's report as text for the panel: problems first, then what was added.

## ui/registryCheck.js

- `checkRegistryEntry` (line 40): every problem with one registry object (missing name, params, init, update or draw ...), as sentences.
- `checkDrawRegistry` (line 87): every problem in the whole draw registry, each naming its object.
- `checkDrawsThroughDrawLine` (line 108): The rule: registry objects reach the canvas only through drawLine and drawCircle (draw/drawUtilities.js).

## ui/resultsViewController.js

- `buildSubtabBar` (line 63): Builds the subtab bar inside #subtabs from the adapter's tab definitions.
- `activateSubtab` (line 113): Applies "active" CSS class to the button matching activeId and removes it from all others within the subtab bar.
- `buildSubtabButton` (line 142): Creates a single <li><button> subtab element.

## ui/scriptHistory.js

- `lineDiff` (line 45): The lines of both texts in order, each marked as kept (" "), removed ("-") or added ("+").
- `openScriptHistory` (line 72): the side panel of a script's saved versions.
- `fillPanel` (line 81): reads the script's saved versions from VS Code's history and lists them, each with Run and Compare.
- `run` (line 160): Runs the script at scriptPath, or text in its place; true if it ran.
- `showDiff` (line 176): shows two texts line by line, removed lines in red and added lines in green.
- `lineSpan` (line 206): one line of a comparison, in a colour.
- `para` (line 215): a paragraph holding text.
- `button` (line 222): a button with text that runs onClick.

## ui/scriptRedraw.js

- `noteScript` (line 27): the runner says this scriptInfo belongs to a script.
- `isScript` (line 33): whether the runner has run this scriptInfo.
- `clearCanvas` (line 40): the whole canvas painted white, as a first run finds it, whatever transform is set.
- `redraw` (line 51): draws info's picture again, on a clean canvas if it is a script.

## ui/scriptRunner.js

- `loadScriptModule` (line 115): imports a script file as a module, fresh each time, so it runs as saved.
- `loadScriptModuleFromText` (line 181): Loads script text as a module, as if it were the file at path.
- `normalizeScriptInfo` (line 208): Ensure scriptInfo vocabulary consistency: - scriptInfo.parameters <-> scriptInfo.params
- `attachCanvasToRegion` (line 230): moves the shared canvas into a region of the page.
- `moveCanvasTo` (line 250): attachCanvasToRegion for other files: puts the shared canvas back in a region (the Gallery's hint-script overlay returns it to #sketchpad when it closes).
- `buildControlsIfPresent` (line 272): builds the script's controls when its options enable them and it declares scriptInfo; a script without scriptInfo has none.
- `executeScriptToCanvas` (line 317): Execute a module into the shared canvas.
- `executeScriptToText` (line 399): Executes a script module and displays its output as text in the DOM.
- `runScriptByPath` (line 440): runs the script at path in the given mode: stops the previous script, clears the interaction layer and the script's undo, loads the module and runs it.

## ui/scriptUndo.js

- `scriptBook` (line 55): the book for ui/undo.js, or null when no such script is showing.
- `refill` (line 67): puts saved's contents into params, keeping params and its arrays.
- `putBack` (line 78): the saved params back in the script, redrawn, sliders and handles renewed.
- `wireControls` (line 88): presses on the script's controls arm a step; letting go keeps it if anything changed.
- `setUndoScript` (line 107): The runner tells which scriptInfo is now on screen with its controls built (null when a script without them starts).
- `scriptShowing` (line 119): the scriptInfo setUndoScript was last given, or null (the tests read the live params through it).
- `undoScript` (line 125): undoScript / redoScript: one step back or forward.
- `redoScript` (line 130): replay the next change in the script editor history.
- `scriptUndoMenuItems` (line 137): the Edit group for a caption menu, or nothing when the script showing has no scriptInfo (its menu is then as before).

## ui/scriptView.js

- `showScriptOffcanvas` (line 16): the side panel showing a script's source text.

## ui/secondaryObjects.js

- `saveSecondary` (line 22): Persists a secondary object configuration + thumbnail.
- `archiveSecondary` (line 40): Moves a secondary object to the archive folder.
- `deleteSecondary` (line 57): Deletes a secondary object for good: its file, its picture and its manifest entry (no archive copy).
- `listSecondaries` (line 73): Returns the manifest array for a given primary ID.
- `getIDsWithSecondaries` (line 88): Returns an array of primary IDs that possess at least one secondary object.
- `loadSecondary` (line 98): Fetches the JSON content of a secondary object.
- `secondaryPicture` (line 113): the address of a saved setting's picture.

## ui/setUI.js

- `setActiveTab` (line 59): Helpers
- `mapTabIdToKey` (line 70): a tab button's id as the tab's name ("draw-tab" gives "draw").
- `applyTheme` (line 83): sets the page's colour theme for the tab.
- `restoreTab` (line 109): Lifecycle: Restore & Init
- `initTab` (line 119): clears the page and starts a tab (restored true after a rebuild).
- `activateTab` (line 132): shows a tab by the decision order: needsUpdate, then init; else saved, then restore; else init.
- `setUI` (line 176): switches tab; a newer click replaces one still waiting, and switches run one at a time.
- `activateWithReport` (line 192): switches to a tab through runSetUI, timed; a failure is reported with the stage that was running and thrown on.
- `runSetUI` (line 206): the work of one tab switch, noting each stage so a failure can say where it stopped.
- `handleTabChange` (line 243): --- Tab Handling Logic ---
- `onDomContentLoaded` (line 259): start-up: menus, overlays, canvas layers, the registry check, the tab buttons, then the Home tab.

## ui/settings.js

- `applyObjectDefaults` (line 180): a new object's parameters with the "New objects" settings that are set laid over them.
- `setting` (line 193): the value now: the file's if it has one, else the default.
- `applyOne` (line 202): copies a setting into the object that uses it, if it has an apply.
- `loadSettings` (line 211): reads utilities/settings.json (Node service) into uiState.settings and applies them.
- `changeSetting` (line 239): one setting set, the file written, applied at once.
- `resetSetting` (line 248): back to the default; the setting leaves the file.
- `saveMacro` (line 257): changes one control macro (applyMacro, which throws on numbers it cannot use) and writes the file.
- `writeFile` (line 269): the changed settings, grouped as on the page, to utilities/settings.json.
- `flatten` (line 292): the file's groups ({ "Drawing": { timeLimit: 3 } }) as one { key: value }.

## ui/thumbnailAuto.js

- `makeMissingPicture` (line 46): thumbSrc  the thumbnail path the list asked for and did not find label     the item's name, shown in place of the missing picture If thumbSrc belongs to a Ga...
- `showPicture` (line 71): in every list item on screen that is showing its name while waiting for thumbSrc, put the picture in place of the name.
- `saveThumbnailAfterRun` (line 94): Called just after a script was run and drawn for viewing.
- `pictureExists` (line 115): whether a picture file is there.

## ui/thumbnailMaker.js

- `isAnimatedSource` (line 52): whether a script's text uses a timer to animate.
- `makeThumbnail` (line 59): draws one target and writes its picture.
- `listThumbnailTargets` (line 73): every item that should have a thumbnail, in the sets chosen (Patterns, Gallery, Draw, Figures).
- `fetchJson` (line 144): a JSON file's contents, or null if it cannot be read.
- `regenerateThumbnails` (line 161): Makes every picture again, replacing the old ones (or only the targets handed in as onlyTargets, for "make the missing ones").
- `findMissingThumbnails` (line 191): Asks for each picture file.
- `renderTarget` (line 218): Draws the target on the shared canvas and returns the canvas, or null when the target is skipped.
- `prepareSharedCanvas` (line 275): Puts the shared canvas in #sketchpad on a white page, as running a script does.
- `pictureOfEntry` (line 293): draws a registry object with its defaults on the shared canvas and returns the picture as a data URL, size pixels square, with no file written (Phase A1: the...
- `loadImage` (line 313): a picture loaded into an Image, when it has loaded.

## ui/thumbnailPreview.js

- `hidePreview` (line 35): cancels a preview about to show, and hides the one showing.
- `wirePage` (line 43): once, the presses, keys, scrolls and resizes that hide the preview.
- `showPreview` (line 56): shows the preview of img beside it, on the side with more room.
- `previewThumbnail` (line 77): gives img its hover preview.

## ui/thumbnailSettings.js

- `loadThumbnailSettings` (line 45): Called once when this file loads (below).
- `saveThumbnailSettings` (line 60): keeps the thumbnail settings in the browser (on or off, size).
- `setThumbnailsOn` (line 70): turns pictures in the category lists on or off.
- `setThumbnailSize` (line 78): Returns the size actually set (clamped and rounded).
- `markListsForRedraw` (line 94): Each tab that lists its items with pictures builds its list again the next time it is opened (the same needsUpdate flag a manifest rebuild uses).
- `patternsThumb` (line 110): where a pattern's thumbnail picture is.
- `galleryThumb` (line 115): where a gallery item's thumbnail picture is.
- `figureThumb` (line 120): where a figure's thumbnail picture is.
- `drawThumb` (line 125): where a Draw object's thumbnail picture is.
- `thumbFromEntryPath` (line 142): Home lists entries from every tab, each with the path of its file: /patterns/<category>/<name>.js /gallery/<domain>/<category>/<name>.js (or an image)

## ui/thumbnails.js

- `markSelectedThumbnail` (line 7): thumbnails.js Thumbnail grids (draw, mark the selected one) and making a cropped canvas thumbnail.
- `renderThumbnailGrid` (line 22): a grid of pictures in a region, each running onClick when clicked.
- `buildCanvasThumbnailBase64` (line 67): Crops excess whitespace and scales the result to fit within w x h while MAINTAINING ASPECT RATIO.

## ui/toolKeys.js

- `toolKey` (line 31): one small key of the row, with its picture, its tooltip and the name a screen reader says.
- `toolRow` (line 61): a row holding the keys.
- `wordKey` (line 71): a key with words on it, under the row.

## ui/uiUtilities.js

- `declaredElement` (line 38): the element declared in index.html with this id (one of DECLARED), emptied, and put back at the end of host if it is not already in it (where a new one used ...
- `clearDivs` (line 48): the one shared teardown for every tab: stops recording the page's reading place, clears or hides each region listed in regions.js (and one more if the caller...
- `keepScroll` (line 105): Keeps a long view's reading place (2026-12-04).

## ui/undo.js

- `stacksOf` (line 81): the holder's undo record, made on first use.
- `copyFrom` (line 88): the book's copy, or null (reported) if it cannot be made.
- `sameRun` (line 99): true if a call with this key continues the run in progress.
- `pushStep` (line 105): adds one copy to past, unless it continues the run in progress.
- `rememberStep` (line 122): Call at the start of an action, before anything changes.
- `rememberCopyStep` (line 137): pushes a copy the caller took before trying an action that may be refused, so a refused action leaves no step.
- `armStep` (line 146): a copy taken as the mouse or a key goes down on the controls.
- `commitArmedStep` (line 155): a control has redrawn; if the state really changed since armStep, the armed copy becomes a step.
- `holdSteps` (line 169): runs fn with steps switched off, so a compound action is one step.
- `canUndoStep` (line 183): canUndoStep / canRedoStep: whether there is a step to take (caption menus grey the items).
- `canRedoStep` (line 187): a redo is available only while the future stack has entries.
- `undoStep` (line 199): / redoStep(book) Undo: a copy of the state now goes to future, the last copy in past comes back.
- `redoStep` (line 212): restore the next future state and retain the current state for undo.
- `undoMenuItems` (line 232): The caption menu's Edit group: a heading, then Undo and Redo, greyed when there is nothing to do.
- `registerUndoKeys` (line 248): Says what Ctrl+Z and Ctrl+Y do while tabName is the tab showing (uiState.activeTab).

## ui/utilities/utilities.js

- `ensureUtilitiesCacheLoaded` (line 57): reads the Tools and Lab lists.
- `getUtilitiesCache` (line 67): the Tools and Lab lists, each as { category: [entries] }.
- `initUtilityTab` (line 79): starts the Utilities tab: reads the lists and builds the subtabs and the first view.
- `restoreUtilityTab` (line 154): shows the Utilities tab again as it was left.
- `refreshUtilitiesFromManifestEdit` (line 186): reads the Utilities and Home lists again after an edit.

## ui/utilities/utilitiesActions.js

- `editUtilitiesManifestItem` (line 21): opens Edit Manifest for the utility shown (title, status).
- `archiveUtilitiesItem` (line 53): moves the utility shown to its archive folder, after asking.

## ui/utilities/utilitiesArtifacts.js

- `showArtifactList` (line 48): a card of the built-in artifacts, a picture each, and the catalog cards.
- `showArtifact` (line 77): one artifact on the canvas, with its controls and handles.
- `editArtifact` (line 126): opens a built-in artifact in Figures as a new figure holding it as its layer (Barry, 9 and 12 December: built-ins are editable like the catalog ones).
- `showCatalogTemplate` (line 141): One template of the catalog: its picture, and Edit and Archive.
- `editCatalogTemplate` (line 171): opens the template for editing in a subtab of Utilities, with the editing of a Figures tab (Build 528, item 43; the editor host is figureHost.js), and a note...

## ui/utilities/utilitiesCommands.js

- `wireUtilitiesCommandsButton` (line 41): the Commands button opens the Utilities Commands panel (setCommandsPanel in commandsButton.js), which here also has the timings (ui/instrument.js).
- `wireRemoveMissing` (line 69): the Remove missing manifest entries button.
- `wireTimings` (line 86): the Record timings box and its two buttons.
- `setUtilitiesCaption` (line 103): the caption for the utility shown: its category and title, and the menu.
- `getUtilitiesCaptionMenuItems` (line 149): the caption menu for a utility (Help, Show Script, Edit Manifest, Archive ...).

## ui/utilities/utilitiesDisplay.js

- `setUtilityCategories` (line 40): the categories view of Tools or Lab: a frame per category.
- `onUtilityItemClick` (line 88): runs the utility clicked in a categories frame.
- `runUtilityEntry` (line 121): loads and runs one utility script, with its caption and controls.
- `displayUtilityResult` (line 194): shows a utility's result (HTML) in #text.

## ui/utilities/utilitiesNav.js

- `editorTabs` (line 48): one subtab for each editor session that Utilities shows (Build 528, item 43): the template being edited, with a close mark.
- `buildUtilitiesAdapter` (line 69): the description of the Utilities subtabs (Tools, Lab, Artifacts, Settings, Result) for the shared subtab builder.
- `setUtilitySubtabs` (line 129): builds the Utilities subtab bar.
- `activateUtilitySubtab` (line 138): marks one Utilities subtab as active.
- `switchUtilityTab` (line 147): shows one Utilities subtab and remembers it.

## ui/utilities/utilitiesSettings.js

- `inchesToPixels` (line 35): "Inches to Pixels (300 DPI)", a number box for inches, and the pixels beside it.
- `showSettingsPage` (line 56): Builds the Settings page in #text.
- `settingRow` (line 99): one table row: name, value box, unit and default, Reset, note.

## ui/utilities/utilitiesState.js

- `getCurrentDomain` (line 38): Getters
- `getCurrentCategory` (line 40): the Utilities category shown.
- `getCurrentList` (line 42): the list being stepped through.
- `getCurrentIndex` (line 44): the position in that list.
- `getHasRunUtility` (line 45): Setters
- `setCurrentDomain` (line 51): Setters
- `setCurrentCategory` (line 53): records the category shown.
- `setCurrentList` (line 55): records the list being stepped through.
- `setCurrentIndex` (line 57): records the position in that list.
- `setHasRunUtility` (line 58): resetUtilitiesState() NOTE: hasRunUtility is NOT reset -- it persists for the session to keep the Result tab visible.
- `resetUtilitiesState` (line 67): NOTE: hasRunUtility is NOT reset -- it persists for the session to keep the Result tab visible.

## ui/visibility.js

- `put` (line 41): writes one element's display.
- `setShown` (line 47): records whether the element with this id shows, then shows or hides it.
- `showElement` (line 55): shows or hides an element; one with an id is recorded (setShown).
- `isShown` (line 63): what the state says about the element with this id (true when nothing is recorded).
- `applyVisibility` (line 70): puts every recorded fact on the page again (after a rebuild).

