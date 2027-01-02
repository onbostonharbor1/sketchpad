// Ideabook · Spiral web with corner fans. Thread paths and nail spacing estimated from the board.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Spiral web with corner fans", ({corner,line,path,ring,n})=>{
  const rim=[ [.76,.78],[.12,.79],[-.4,.45],[-.6,.07],[-.56,-.39],
    [-.3,-.67],[.05,-.8],[.33,-.76],[.42,-.53],[.39,-.21],[.44,.2],[.76,.78] ];
  const hub=[.1,-.35];
  path(rim,0,false);
  // Each triangular web shares a spoke with the next.
  for(let i=0;i<rim.length-1;i++){
    const a=rim[i], b=rim[i+1];
    corner(a,hub,b,.15);
    corner(hub,a,b,.8);
    corner(a,b,hub,.55);
    line(hub,a,1);
  }
  const frame=ring(4,1.31,.125);
  path(frame);
  frame.forEach(([x,y])=>corner([x*.43,y],[x,y],[x,y*.43],.4));
  for(let i=0;i<=n*3;i++) {
    const t=i/(n*3), a=Math.PI*t;
    line([.4+.5*Math.sin(a),-.56+.35*Math.cos(a)],[.4+.5*Math.sin(a+.06),-.56+.35*Math.cos(a+.06)],.2);
  }
}, {
  "background": "#231f1c",
  "color": "#ab884c",
  "accent": "#fff7e2",
  "steps": 16,
  "lineWidth": 0.85
});

export function runPattern() {
  startHint(scriptInfo);
}
