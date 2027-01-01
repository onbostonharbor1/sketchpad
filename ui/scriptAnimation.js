/* scriptAnimation.js
   ============================================================
   The one animation loop for scripts (worklist item 274, Barry 31 December 2026)
   ============================================================
   A script that animates hands this file a frame function and does nothing else about
   timing. It does not call requestAnimationFrame and it does not cancel anything. This
   file owns the loop, so it is the one place that knows an animation is running and the
   one place that ends it.

   One animation runs at a time (the canvas is shared). Starting one ends the one that
   was running. The app ends it too, without asking the script:
     - the script runner, when it starts running a script (scriptRunner.js),
     - clearDivs, when any tab is left (uiUtilities.js).

   A frame function is called as frame(seconds, now): the seconds since the last frame
   (0 for the first) and the browser's time in milliseconds. It draws one frame. It
   returns false when the animation is over; any other return goes on. A frame that throws
   ends the animation and reports the error (errorReport.js), once. Each frame has the
   drawing time limit (drawState.js), as a script's first run has.

   Exports:
     startAnimation(frame)   ends any running animation and starts this one
     stopAnimation()         ends the running animation, if there is one
     isAnimating()           whether an animation is running
   ============================================================ */

import { startClock, stopClock } from "/draw/drawState.js";
import { reportError } from "/ui/errorReport.js";

// The running animation: its frame function, the browser's request for the next frame, and the time of the last frame.
const running = { frame: null, requestId: 0, lastMs: 0 };


/* stopAnimation: ends the running animation, if there is one. */
export function stopAnimation() {
  if (running.requestId) cancelAnimationFrame(running.requestId);
  running.requestId = 0;
  running.frame = null;
  running.lastMs = 0;
} // end stopAnimation


/* isAnimating: whether an animation is running. */
export function isAnimating() {
  return running.frame !== null;
} // end isAnimating


/* tick: one browser frame: calls the frame function, then asks for the next unless the animation ended. */
function tick(nowMs) {
  const frame = running.frame;
  if (!frame) return;
  const seconds = running.lastMs ? (nowMs - running.lastMs) / 1000 : 0;
  running.lastMs = nowMs;
  let goOn = true;
  startClock("Animation frame");
  try {
    goOn = frame(seconds, nowMs) !== false;
  } catch (err) {
    goOn = false;
    reportError("Animation frame", err);
  } finally {
    stopClock();
  }
  // The frame may have ended this animation, or started another, while it ran.
  if (goOn && running.frame === frame) {
    running.requestId = requestAnimationFrame(tick);
  } else if (running.frame === frame) {
    stopAnimation();
  }
} // end tick


/* startAnimation: ends any running animation and starts this frame function. */
export function startAnimation(frame) {
  if (typeof frame !== "function") throw new Error("startAnimation: the frame must be a function");
  stopAnimation();
  running.frame = frame;
  running.requestId = requestAnimationFrame(tick);
} // end startAnimation

// end scriptAnimation.js
