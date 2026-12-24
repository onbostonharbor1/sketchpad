/* ============================================================
   Joined Parabolas: many parabolas in a row, many rows
   ============================================================
   WHAT IT DRAWS

   A mesh of stitched parabolas that share their end points. Drag one
   red handle and every parabola that uses that point changes shape, so
   neighbours reshape together.

   ONE PARABOLA

   A parabola here is three points: a start, an apex and an end. It is
   stitched between two straight sides, start-to-apex and apex-to-end.
   Each side is divided into "steps" equal parts, and each stitch joins
   the next point on the first side to the next point on the second.
   The stitches leave a curve: the parabola.

   THE POINTS

   The points start as a regular grid with two kinds of line, taking
   turns from the top down:

     outer line    numParabs points
     band line     numParabs - 1 points, each halfway between two of the
                   outer points above and below it

   With numParabs 3 and numRows 2:

        o       o       o        grid line 0   outer   (3 points)
            o       o            grid line 1   band    (2 points)
        o       o       o        grid line 2   outer   (3 points)

   There are numRows outer lines and numRows - 1 band lines between
   them: 2 * numRows - 1 grid lines in all. (The drawing above is
   numRows 2.) With one row there is no band line, so nothing to join,
   and nothing is drawn.

   All the points are kept in one list, params.points, in reading order:
   top grid line first, left to right along each line. The red handles
   are that list.

   HOW A SCRIPT LIKE THIS IS PUT TOGETHER

     scriptInfo     everything about the script in one object: its
                    settings (params), its sliders (controls) and its
                    functions.
     init           called once, at the start: makes the points.
     update         called before every draw: remakes the points if a
                    count changed.
     draw           draws the parabolas.
     runPattern     the app calls this to start the script.

   The app does the rest. It builds the sliders from "controls", shows a
   red handle on each of params.points because "interactive" is true,
   and after a slider move or a drag it wipes the canvas and calls
   redrawHandler. That is why nothing here clears the canvas.

   UNDO (Ctrl+Z, Ctrl+Y)

   The app gives a script Undo for free by keeping copies of params, and
   only of params. So everything that must come back has to be in there,
   including the note of which counts the points were made for (madeFor).
   Kept anywhere else, Undo would bring back the old counts and points,
   the script would think the counts had just changed, and it would make
   the points again, losing the drags.

   READING NOTES FOR THE LANGUAGE

     this           inside a function written as  name() { ... }  in an
                    object, "this" is that object: here, scriptInfo.
     a % b          the remainder of a divided by b. i % 2 is 0 for even
                    i and 1 for odd i.
     x ? y : z      y if x is true, otherwise z.
     [p, q, r]      a list of three things.
     list.push(p)   adds p to the end of the list.
   ============================================================ */

// What this script borrows from the rest of Sketchpad.
import { StringThing } from "/classes/classes.js";          // the settings object the drawing functions read
import { drawManyParabs } from "/draw/drawUtilities.js";    // stitches a whole list of parabolas
import { armInteractor } from "/ui/interactor.js";          // puts the red drag handles on a list of points
import { redraw } from "/ui/scriptRedraw.js";               // wipes the canvas and draws the script again

// The grid as first made: where its top-left point is, and the distance
// between neighbouring points across and down. In pixels.
const LEFT = 100;
const TOP = 50;
const ACROSS = 100;
const DOWN = 100;


// "export" lets the app see it. "const" means the name scriptInfo always
// refers to this same object; what is inside it can still change.
export const scriptInfo = {
  title: "Joined Parabolas (M×N)",
  interactive: true,                     // true: show the drag handles

  // The settings. Each slider writes into the entry of the same name.
  params: {
    numParabs: 3,                        // outer points along a row
    numRows:   2,                        // outer lines of points
    steps:     19,                       // stitches in each parabola
    color:     "blue",
    lineWidth: 1,
    points:    [],                       // filled by seedPoints
    // The counts the present points were made for, such as
    // { numParabs: 3, numRows: 2 }. null means "make them".
    madeFor:   null
  },

  // The controls, in the order shown. "macro" means a ready-made control:
  // "type" picks it, and anything else written here overrides its usual
  // setting (label, min, max).
  controls: {
    numParabs: { widget: "macro", type: "count", label: "Parabolas/Row", min: 2 },
    numRows:   { widget: "macro", type: "count", label: "Rows" },
    steps:     { widget: "macro", type: "steps" },
    lineWidth: { widget: "macro", type: "lineWidth", max: 6 },
    color:     { widget: "macro", type: "color" },
    reset: {
      widget: "button",
      label: "Reset",
      fullRow: true,                     // the button gets a line to itself
      action() {
        // Forget the counts the points were made for, so that update
        // makes the points again. Drags are lost (Undo brings them back).
        this.params.madeFor = null;
        redraw(this);
      }
    }
  },

  /* init: make the points if there are none. A combination script calls
     this and expects the points to exist afterwards. */
  init() {
    if (this.params.points.length === 0) this.update(this.params);
  },

  /* update: if Parabolas/Row or Rows changed, make the points afresh.
     A change of steps, colour or width keeps the points, so drags survive.
     "||" means "or". */
  update(params) {
    // "?." reads from madeFor only if there is one; "||" means "or".
    const countsChanged =
      params.numParabs !== params.madeFor?.numParabs ||
      params.numRows   !== params.madeFor?.numRows;
    if (!countsChanged) return;          // "!" means "not"; return leaves the function here

    this.seedPoints(params);
    params.madeFor = { numParabs: params.numParabs, numRows: params.numRows };
    armInteractor(this);                 // new points, so new handles
  },

  /* draw: list the parabolas, then stitch them all. */
  draw() {
    // StringThing copies the settings and supplies a default for anything
    // they leave out. drawManyParabs reads steps, color and lineWidth
    // from it. It is made fresh each draw, so it is never out of date.
    const thing = new StringThing(this.params);
    drawManyParabs(thing, this.buildParabs(this.params));
  },

  /* seedPoints: fill params.points with the starting grid, line by line
     from the top. */
  seedPoints(params) {
    const numParabs = params.numParabs;
    const gridLines = 2 * params.numRows - 1;

    // Emptying the list this way keeps it the same list, which matters
    // because the handles are attached to it.
    params.points.length = 0;

    for (let line = 0; line < gridLines; line++) {
      const isOuter = line % 2 === 0;    // even lines are outer, odd are bands

      // A band line has one point fewer and starts half a space in.
      const count = isOuter ? numParabs : numParabs - 1;
      const start = isOuter ? LEFT : LEFT + ACROSS / 2;

      for (let i = 0; i < count; i++) {
        params.points.push({ x: start + i * ACROSS, y: TOP + line * DOWN });
      }
    }
  },

  /* buildParabs: the list of parabolas, each given as [start, apex, end].
     Nothing is moved or copied: each entry refers to points that are in
     params.points, which is why a drag shows in every parabola using
     that point. */
  buildParabs(params) {
    const numParabs = params.numParabs;
    const gridLines = 2 * params.numRows - 1;

    // Where each grid line begins in the one long list of points. With
    // numParabs 3 the lines begin at 0, 3, 5, 8, ...
    const lineStart = [];
    let next = 0;
    for (let line = 0; line < gridLines; line++) {
      lineStart.push(next);
      next += line % 2 === 0 ? numParabs : numParabs - 1;    // "+=" adds to next
    }

    // pointAt: the point at a given place along a given grid line, both
    // counted from 0. "=>" is a short way of writing a small function.
    const pointAt = (line, place) => params.points[lineStart[line] + place];

    const parabolas = [];

    // Take each pair of neighbouring grid lines in turn: 0 and 1, 1 and 2,
    // and so on. One of the two is outer and the other is a band.
    for (let line = 0; line < gridLines - 1; line++) {
      const outerLine = line % 2 === 0 ? line : line + 1;
      const bandLine  = line % 2 === 0 ? line + 1 : line;

      // 1. A zigzag between the two lines:
      //    outer 0, band 0, outer 1, band 1, ... outer last.
      const zigzag = [];
      for (let i = 0; i < numParabs; i++) {
        zigzag.push(pointAt(outerLine, i));
        if (i < numParabs - 1) zigzag.push(pointAt(bandLine, i));
      }

      // 2. Every run of three neighbouring points along the zigzag is one
      //    parabola: (0,1,2), then (1,2,3), then (2,3,4) ... Sharing two
      //    points with the one before is what joins them.
      for (let k = 0; k < zigzag.length - 2; k++) {
        parabolas.push([zigzag[k], zigzag[k + 1], zigzag[k + 2]]);
      }

      // 3. The two outside edges. Once for each outer line that has
      //    another outer line below it (line + 2): a parabola down the
      //    left side and one down the right, with the band line's end
      //    point as the apex.
      if (line % 2 === 0) {
        const nextOuter = line + 2;
        parabolas.push([pointAt(line, 0),             pointAt(bandLine, 0),             pointAt(nextOuter, 0)]);
        parabolas.push([pointAt(line, numParabs - 1), pointAt(bandLine, numParabs - 2), pointAt(nextOuter, numParabs - 1)]);
      }
    }

    return parabolas;
  }
};


/* runPattern: the app calls this to start the script. */
export function runPattern() {
  scriptInfo.init();
  scriptInfo.redrawHandler();
} // end runPattern


/* redrawHandler: bring the points up to date, then draw. The app calls it
   after a control or a handle changes something, having wiped the canvas. */
scriptInfo.redrawHandler = () => {
  scriptInfo.update(scriptInfo.params);
  scriptInfo.draw();
};
