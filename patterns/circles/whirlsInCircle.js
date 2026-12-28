/* patterns/circles/whirlsInCircle.js

   Figure 209a: Whirls in a circle. A 200-node circle (radius 200, centred at (200, 227)) with
   its nodes marked, closed with a blue outline. Then a second pass draws blue chords from every
   node to the node `skip` places further round, going round twice. The skip starts at 16 and
   grows by 2 after every 10 chords, so the chords turn into a spiral whirl instead of a regular
   star.
*/

import { Ellipse, START_END, FULL, TAPER, START_TAPER, END_TAPER }
                       from "/classes/ellipseClass.js";
import { Point }       from "/classes/classes.js";
import { createNodes } from "/draw/createNodes.js";

import { drawLines, drawLine, drawNodes }
                       from "/draw/drawUtilities.js";

export function runPattern() {
	// printTitle("Figure 209a");
	let radius = 600;
	let center = new Point(400,427);
	let s = { midpoint:     center,
	      numNodes:     200,
	      skip:         20,
	      startSkip:    0,
	      endSkip:      0,
	      withinCirc:   FULL,
	      color:        "black",
        lineWidth:    .5,
	      radius:       radius };
	let thing = new Ellipse(s);
	let nodes = createNodes(thing);
  drawNodes(thing,nodes);
  thing.lineWidth = .5;
  // true means CLOsE
	drawLines(nodes,0,nodes.length,"blue", true);

	let skip = 16;
	let ctr  = 0;
	let multiplier = 2.0;
	for (let i=0; i < multiplier*nodes.length; i++) {
	    let j = i % nodes.length;
	    let k = i+skip;
	    k = k % nodes.length;
	    drawLine(nodes[j], nodes[k], "blue");
	    ctr++;
	    if (ctr==10){
			skip+=2;
			ctr = 0;
	    }
	}
}
