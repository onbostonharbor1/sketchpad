/* patterns/parametrics/param30.js

   Parametric curve, example 30: x = cos t + (1/1.45) sin 195t and y = sin t + (1/1.45) cos
   201t. A unit circle with a large (0.69) wobble of frequency 195 on x and 201 on y.

   Parametric curve, over t from 0 to 2 pi, with the number of points chosen automatically from
   maxFreq 201 at 30 samples per cycle. Drawn with drawParametric from a Parametric object.
*/

import { drawParametric }    from "/draw/drawParametrics.js";
import { Parametric }                    from "/classes/parametric.js";

export function runPattern() {

let s = {
		// Domain now lives in the object, not in runPattern helper calls.
		// numPoints can be 0 to mean “auto-choose from maxFreq”.
		domain: {
			tMin: 0,
			tMax: 2 * Math.PI,

			// Either supply numPoints explicitly, OR let it be computed.
			numPoints:       0,
			maxFreq:         201,
			samplesPerCycle: 30
		},


        funcX: function(t) { return Math.cos(t) + (1/1.45)*Math.sin(195*t) ; },
	    funcY: function(t) { return Math.sin(t) + (1/1.45)*Math.cos(201*t) ; }
	};

	let thing = new Parametric(s);

	drawParametric(thing);

} // end test
