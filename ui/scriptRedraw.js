/* scriptRedraw.js
   ============================================================
   The one way a script is redrawn: clear the canvas, then draw
   ============================================================
   A gallery script draws on a clean canvas and leaves the cleaning
   to the app, as a Draw object does. The first run is cleaned by
   the runner (scriptRunner.js). Every redraw after it (a slider or
   other control, a button, a handle drag, Undo) comes through here.

   noteScript   the runner names each scriptInfo it runs.
   redraw       clears the canvas if the holder is a script, then has
                it draw. Controls and handles are shared with Draw and
                Figures, whose redraw cleans for itself, so theirs is
                only passed on.
   clearCanvas  for a script that draws outside a redraw, such as an
                animation's next frame.

   Exports: noteScript, isScript, redraw, clearCanvas
   ============================================================ */

// The scriptInfo objects the runner has run. A WeakSet forgets one once
// nothing else holds it.
const scripts = new WeakSet();


/* noteScript: the runner says this scriptInfo belongs to a script. */
export function noteScript(info) {
  if (info) scripts.add(info);
} // end noteScript


/* isScript: whether the runner has run this scriptInfo. */
export function isScript(info) {
  return scripts.has(info);
} // end isScript


/* clearCanvas: the whole canvas painted white, as a first run finds it,
   whatever transform is set. */
export function clearCanvas() {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
} // end clearCanvas


/* redraw: draws info's picture again, on a clean canvas if it is a script.
   A script that sets no redrawHandler is brought up to date and drawn. */
export function redraw(info) {
  if (scripts.has(info)) clearCanvas();
  if (typeof info.redrawHandler === "function") {
    info.redrawHandler();
    return;
  }
  if (typeof info.update === "function") info.update(info.params);
  if (typeof info.draw === "function")   info.draw();
} // end redraw

// end scriptRedraw.js
