/* classes/curveStitchClass.js

   CurveStitch: the plain object a curve-stitch pattern passes to the draw functions. The constructor
   takes any of its settings (colour, line width, midpoint, steps, number of nodes, radius, ellipse
   axes, rotate, scales, truncate, shorten, and the experimental spacingBias and jitter) and fills
   the rest from defaults. A missing ellipse gets axes of twice the radius, so createNodes
   (draw/createNodes.js) can rely on them whichever class built the object.

   Exports: CurveStitch.
*/

import { Point } from "./classes.js";

export class CurveStitch {
    constructor (s= {}) {
	const defaults = {
        color:       "black",
        lineWidth:   1,
        midBetween:  false,
        midpoint:    new Point(200, 200),

        steps:    20,
        numNodes:    4,
        ellipse:     { a: null, b: null },
        radius:      200,
        rotate:      0,

            truncate:    0,
            xScale:      1,
            yScale:      1,
            shorten:     0,

            both:        false,      // check this one out
            //            yIncrement:  1,
            // --------------------------------------------------------
            // NEW EXPERIMENTAL PARAMETERS
            // --------------------------------------------------------
            spacingBias: 0.0,     // -1 → +1 (non-uniform spacing)
            jitter:      0.0,     // pixel jitter amount
            jitterMode:  "xy", // "radial", "tangent", "xy"
            jitterSeed:  1     // the random jitter is seeded: the same seed gives the same nodes

	};
    const merged = Object.assign({}, defaults, s);

    // Assign all merged properties to this instance
    Object.assign(this, merged);

    // Normalize ellipse axes
    // Ensures thing.ellipse.a and thing.ellipse.b are always valid numbers
    // so that createNodes() (unified createNodes) can rely on them
    // unconditionally, regardless of which class constructed the thing.
    if (this.ellipse.a === null)
        this.ellipse = { a: this.radius*2,
                         b: this.radius*2 };
    }

}

