/*
====================================================================
createNodes(thing)
--------------------------------------------------------------------
PURPOSE:
- The universal generator for Ellipse and Circle nodes.
- Uses arc-length sampling to ensure perfectly even spacing.
- Optionally applies Spacing Bias (remapping) and Jitter (noise). The jitter is seeded (jitterSeed), so the same
  settings always give the same nodes: a redraw does not move them, and a template can be made again.
- If jitter and bias are 0 (class defaults), output is standard.

PIPELINE:
1. Sample: Create a high-resolution run of points round the ellipse.
2. Place: biased (draw/shapers.js) puts numNodes points along that run, evenly by arc length, or
   crowded toward one end by spacingBias.
3. Jitter: jittered (draw/shapers.js) displaces the points based on jitterMode if jitter > 0.
   The same two functions serve the curve library's Vary tab, so there is one copy of the logic.
====================================================================
*/
import { biased, jittered, toRadians } from "./shapers.js";

// The seed used when an object has no jitterSeed (an older saved figure).
const DEFAULT_JITTER_SEED = 1;



/* createNodes: the points (nodes) round an object's ellipse or circle, from its settings: how many, rotation,
   x and y scale, spacing bias and jitter. */
export function createNodes(thing) {
    const {
        numNodes, rotate, xScale, yScale,
        spacingBias, jitter, jitterMode, midpoint
    } = thing;
    const width  = thing.ellipse.a * xScale;
    const height = thing.ellipse.b * yScale;
    const radiusX = width / 2;
    const radiusY = height / 2;
    const rotationRad = toRadians(rotate);
    const cosR = Math.cos(rotationRad);
    const sinR = Math.sin(rotationRad);

    // Internal helper for raw parametric points
    const pointAtAngle = (theta) => {
        const rawX = radiusX * Math.cos(theta);
        const rawY = radiusY * Math.sin(theta);

        return {
            x: midpoint.x + rawX * cosR - rawY * sinR,
            y: midpoint.y + rawX * sinR + rawY * cosR
        };
    };

    // --- STEP 1: Sampling ---
    // A high-resolution run of points round the ellipse, one more than the samples, ending where it began
    const samples = Math.max(2048, numNodes * 16);
    const samplePoints = new Array(samples + 1);
    for (let i = 0; i <= samples; i++) {
        samplePoints[i] = pointAtAngle((i * 2 * Math.PI) / samples);
    }

    // --- STEP 2: Place the nodes, evenly by arc length or crowded by spacingBias ---
    const placed = biased(samplePoints, Number(spacingBias) || 0, true, numNodes);

    // --- STEP 3: Apply Jitter ---
    return jittered(placed, Number(jitter) || 0, jitterMode, thing.jitterSeed ?? DEFAULT_JITTER_SEED, true, Number(thing.jitterDetail) || 4, thing.jitterDistribution || "uniform");
} // end createNodes
