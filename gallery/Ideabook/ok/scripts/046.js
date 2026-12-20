// Ideabook · 046. Squares nested through an eighth turn.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Squares nested through an eighth turn", nests(4,8,.125,.76), {
  "background": "#ffffff",
  "color": "#222222",
  "steps": 14,
  "turn": 45
});

export function runPattern() {
  startHint(scriptInfo);
}
