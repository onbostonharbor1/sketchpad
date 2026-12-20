// Ideabook · 206. Six small studies of ring chords.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, add, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Six small studies of ring chords", tools=>{
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const centre=[(i-1)*.66,j-.5];
    for(let k=0;k<tools.n*4;k++){
      const t=k/(tools.n*4);
      tools.line(add(centre,polar(t,.31)),add(centre,polar(t*(1.22+j*.54)+.12*i,.31)),i/2);
    }
  }
}, {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 34
});

export function runPattern() {
  startHint(scriptInfo);
}
