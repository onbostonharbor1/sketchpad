/* drawAnimate.js
   ============================================================
   Draw Tab -- Animate a setting (S18, Barry, 8 December 2026)
   ============================================================
   Role:
     Draw > caption Commands > "Animate a setting...", under "Sweep a
     setting...". Choose a setting of the open object (and, if wanted, a
     second one), a range and a number of frames, as in Sweep; Start runs
     the frames one after another, slowly, in an overlay. Nothing changes
     in the main display or in the object while it runs.

   The overlay (the "forms" layer of #overlayContainer, ui/overlay.js; no
   new divs in index.html), large, with the controls on the left as in the
   other tabs and the Ideabook hint scripts' overlay:
     Setting, From, To, Frames     what to animate (Sweep's choices,
                                   drawSweep.js sweepableSettings)
     Second setting, From, To      optional; both settings move together,
                                   frame by frame
     Seconds per frame (slider)    how long each frame stays on screen
     Start/Restart                 from the first frame
     Stop                          pause on the frame showing
     < Step, Step >                one frame back or forward (while stopped)
     Use these values              gives the open object the values of the
                                   frame on screen and redraws the main
                                   display; marks the subtab as changed
   It runs once, from From to To, and stops on the last frame; it does not
   repeat. Each frame is drawn in full before it is shown, so a slow
   object just runs slower; no frame is skipped.

   How a frame is drawn: a private copy of the object (drawInstance.js)
   with the frame's values draws on the shared canvas, the picture is
   copied into the overlay's canvas, and the open object is drawn again
   (drawActiveTab), as Sweep's pictures are made.

   Exports:
     frameValues(def, from, to, count)   count values, one per frame
     openAnimatePanel()
   ============================================================ */

import { uiState }            from "/ui/uiState.js";
import { resetCanvas }        from "/draw/drawState.js";
import { makeDrawInstance }   from "/ui/draw/drawInstance.js";
import { drawActiveTab }      from "/ui/draw/drawRunner.js";
import { sweepableSettings, asStored } from "/ui/draw/drawSweep.js";
import { markTabDirty }       from "/ui/draw/drawNav.js";
import { overlayManager }     from "/ui/overlay.js";
import { showElement }        from "/ui/visibility.js";
import { setting } from "/ui/settings.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes

const FRAME_PX   = 800;     // the overlay's picture, pixels across (shown as large as the overlay allows)
const RATE_MIN   = 0.2;     // seconds per frame, fastest
const RATE_MAX   = 3;       // slowest
const RATE_START = () => setting("animateRate");       // where the slider starts  // Utilities > Settings (S11); default 1


/* ------------------------------------------------------------
   frameValues(def, from, to, count)
   count values from "from" to "to", one per frame, each on one of the
   slider's steps (def: { min, max, step }) and inside its range. Unlike
   Sweep's values, a value may repeat (a small range over many frames),
   so two settings keep the same number of frames and move together.
   ------------------------------------------------------------ */
export function frameValues(def, from, to, count) {
  const out = [];
  const step = Number(def.step) || 1;
  const base = Number.isFinite(def.min) ? def.min : 0;
  for (let i = 0; i < count; i++) {
    const raw = count === 1 ? from : from + (to - from) * i / (count - 1);
    let v = base + Math.round((raw - base) / step) * step;
    if (Number.isFinite(def.min)) v = Math.max(def.min, v);
    if (Number.isFinite(def.max)) v = Math.min(def.max, v);
    out.push(Number(v.toFixed(6)));
  }
  return out;
} // end frameValues


/* drawFrame: one frame (overrides { key: value }) into the overlay's canvas,
   then the open object drawn again on the shared canvas. */
function drawFrame(info, overrides, target) {
  const shared = window.drawCanvas;
  const params = Object.assign(structuredClone(info.parameters), asStored(info, overrides));
  const inst   = makeDrawInstance(Object.getPrototypeOf(info.drawRegistry) || info.drawRegistry, params);
  resetCanvas();
  try {
    inst.init();
    inst.update(inst.params);
    inst.draw();
  } catch (err) {
    console.warn("Animate: " + JSON.stringify(overrides) + " failed to draw:", err);
  }
  const c = target.getContext("2d");
  c.fillStyle = "#fff";
  c.fillRect(0, 0, target.width, target.height);
  c.drawImage(shared, 0, 0, shared.width, shared.height, 0, 0, target.width, target.height);
  drawActiveTab();                 // the open object, as it was
} // end drawFrame


/* ============================================================
   openAnimatePanel()
   Opens Animate a setting for the open Draw object.
   ============================================================ */
export function openAnimatePanel() {
  const tabId = uiState.draw.activeSubtab;
  const info  = uiState.draw.tabs[tabId];
  if (!info || info.type !== "object") return;
  const settings = sweepableSettings(info);
  if (!settings.length) { showNotice("This object has no slider settings to animate."); return; }

  const options = settings.map((x) => "<option value='" + x.key + "'>" + x.label + "</option>").join("");
  // Laid out as the Ideabook hint scripts' overlay (galleryResults.js): a large
  // panel, the controls on the left as everywhere else, the picture beside them.
  const row = (html) => "<div class='animRow'>" + html + "</div>";
  overlayManager.show("forms",
    "<div id='animateView' style='display:flex; gap:16px; align-items:flex-start; height:100%;'>" +
    "<div id='animateControls' style='flex:0 0 330px; max-height:78vh; overflow-y:auto;'>" +
    row("<label>Setting <select id='animSetting'>" + options + "</select></label>") +
    row("<label>From <input id='animFrom' type='number' style='width:6em'></label> " +
        "<label>To <input id='animTo' type='number' style='width:6em'></label>") +
    row("<label>Frames <input id='animCount' type='number' min='2' max='200' value='20' style='width:5em'></label>") +
    row("<label>Second setting <select id='animSetting2'><option value=''>(none)</option>" + options + "</select></label>") +
    row("<label>From <input id='animFrom2' type='number' style='width:6em'></label> " +
        "<label>To <input id='animTo2' type='number' style='width:6em'></label>") +
    row("<label>Seconds per frame<br><input id='animRate' type='range' min='" + RATE_MIN + "' max='" + RATE_MAX +
        "' step='0.1' value='" + RATE_START() + "' style='width:220px'> <span id='animRateText'></span></label>") +
    row("<button id='animStart' type='button'>Start</button> " +
        "<button id='animStop' type='button'>Stop</button>") +
    row("<button id='animBack' type='button'>&lt; Step</button> " +
        "<button id='animForward' type='button'>Step &gt;</button>") +
    row("<button id='animUse' type='button'>Use these values</button>") +
    row("<span id='animFrameText'></span>") +
    "</div>" +
    "<div style='flex:1 1 auto; min-width:0; text-align:center;'>" +
    "<canvas id='animCanvas' width='" + FRAME_PX + "' height='" + FRAME_PX + "' style='border:1px solid #999; height:74vh; width:auto; max-width:100%;'></canvas>" +
    "</div>" +
    "</div>");
  document.getElementById("overlayTitle").textContent = "Animate: " + (info.drawRegistry?.name || "");
  const panel = document.getElementById("overlayPanel");          // the overlay's Close puts its size back (overlay.js)
  panel.style.width = "92vw";  panel.style.maxWidth  = "92vw";
  panel.style.height = "86vh"; panel.style.maxHeight = "86vh";
  showElement(document.getElementById("overlayContainer"), true, "block");

  const $ = (id) => document.getElementById(id);
  const canvas = $("animCanvas");

  // The run, while the overlay is open: the frames' values, which frame is
  // showing, and the timer (null while stopped).
  const run = { frames: [], index: -1, timer: null };

  const fill = (sel, from, to) => {
    const x = settings.find((y) => y.key === sel.value);
    if (x) { from.value = x.min; to.value = x.max; }
  };
  $("animSetting").onchange  = () => fill($("animSetting"), $("animFrom"), $("animTo"));
  $("animSetting2").onchange = () => fill($("animSetting2"), $("animFrom2"), $("animTo2"));
  fill($("animSetting"), $("animFrom"), $("animTo"));

  const rateText = () => { $("animRateText").textContent = Number($("animRate").value).toFixed(1) + " s"; };
  $("animRate").oninput = rateText;
  rateText();

  // The frames, from the choices: [{ key: value, ... }] in order.
  const buildFrames = () => {
    const a = settings.find((x) => x.key === $("animSetting").value);
    const b = settings.find((x) => x.key === $("animSetting2").value);
    const n = Math.min(200, Math.max(2, Number($("animCount").value) || 2));
    const valuesA = frameValues(a, Number($("animFrom").value), Number($("animTo").value), n);
    const valuesB = b && b.key !== a.key ? frameValues(b, Number($("animFrom2").value), Number($("animTo2").value), n) : null;
    return valuesA.map((v, i) => (valuesB ? { [a.key]: v, [b.key]: valuesB[i] } : { [a.key]: v }));
  };

  const labelOf = (frame) => Object.entries(frame)
    .map(([k, v]) => (settings.find((x) => x.key === k)?.label || k) + " " + v).join(", ");

  const show = (i) => {
    run.index = i;
    drawFrame(info, run.frames[i], canvas);
    $("animFrameText").textContent = "Frame " + (i + 1) + " of " + run.frames.length + ": " + labelOf(run.frames[i]);
    $("animUse").textContent = "Use " + labelOf(run.frames[i]);
  };

  const stop = () => { if (run.timer) { clearTimeout(run.timer); run.timer = null; } };

  // One tick: the next frame after the chosen time, until the last frame.
  // Stops by itself when the overlay has been closed.
  const tick = () => {
    run.timer = null;
    if (document.getElementById("animCanvas") !== canvas) return;            // the overlay was closed or reused
    if (run.index + 1 >= run.frames.length) return;                         // the last frame: no repeat
    show(run.index + 1);
    run.timer = setTimeout(tick, Number($("animRate").value) * 1000);
  };

  $("animStart").onclick = () => {
    stop();
    run.frames = buildFrames();
    show(0);
    run.timer = setTimeout(tick, Number($("animRate").value) * 1000);
  };
  $("animStop").onclick = stop;
  $("animBack").onclick = () => { stop(); if (run.index > 0) show(run.index - 1); };
  $("animForward").onclick = () => {
    stop();
    if (!run.frames.length) { run.frames = buildFrames(); show(0); return; }
    if (run.index + 1 < run.frames.length) show(run.index + 1);
  };
  $("animUse").onclick = () => {
    if (run.index < 0) return;
    stop();
    markTabDirty(tabId);          // using a frame changes the object: mark the subtab's label
    Object.assign(info.parameters, asStored(info, run.frames[run.index]));
    info.onParamChange?.();
    drawActiveTab();                             // the main display, at the new values
  };
} // end openAnimatePanel

// end drawAnimate.js
