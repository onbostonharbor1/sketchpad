// Ideabook · Figure 151. Four linked diamonds around a hub.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four linked diamonds around a hub", tile(2,2,rosette(4,.2,0,1,true)), {
  "background": "#e9eaff",
  "color": "#3032cc",
  "steps": 25
});

export function runPattern() {
  startHint(scriptInfo);
}
