// Ideabook · IMG_2363. Nested square corner panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Nested square corner panels", tile(2,2,nests(4,4,.125,.76)), {
  "background": "#19151a",
  "color": "#a26c4a",
  "steps": 14
});

export function runPattern() {
  startHint(scriptInfo);
}
