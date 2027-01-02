/* draw/factory.js
   ============================================================
   The factories that build Draw registry objects
   ============================================================
   A factory takes what is particular to an object (its name, its settings,
   what draws it or the equations that define it) and returns the registry
   object. The object carries no functions but init, update and draw.
   This file builds objects and never draws: the drawing is in the draw
   files.

   Exports: makeStitchObject, makeCurveObject
   ============================================================ */

import { CurveStitch }  from "/classes/curveStitchClass.js";
import { Point }        from "/classes/classes.js";
import { CONVENTIONS }  from "/ui/controls/builders/conventions.js";
import { STITCHES, ringInit, ringUpdate, ringDraw } from "/draw/ringShared.js";
import { curvePoints }  from "/draw/curves.js";


/* header: the fields every registry object has; what an object says for itself replaces them. */
function header(info) {
  return {
    version: 1, firstOrder: true, source: "internal", hover: "", background: null,
    overlays: [], transforms: [], elements: null, interactive: true,
    ...info
  };
} // end header


/* controlsByName: the standard control for each setting that has one, then the object's own. */
function controlsByName(params, controls) {
  const named = {};
  for (const key in params) {
    if (controls[key]) named[key] = controls[key];
    else if (CONVENTIONS[key]) named[key] = { widget: "macro", type: key };
  }
  return named;
} // end controlsByName


/* makeStitchObject: an object drawn from a CurveStitch, with one handle, its middle.
   drawStitch(thing)  the draw function
   params             every setting, with its value to start
   controls           only those that are not the standard control for the setting's name
   info               name, id, description, tags and any other header field */
export function makeStitchObject({ draw: drawStitch, params, controls = {}, ...info }) {
  return {
    ...header(info),
    params: { ...params, points: [] },
    controls: controlsByName(params, controls),

    /* init: the one handle, the middle. */
    init() {
      const p = this.params;
      if (!p.points.length) p.points.push({ ...(p.midpoint || { x: 300, y: 300 }) });
      p.midpoint = { x: p.points[0].x, y: p.points[0].y };
    },

    /* update: the settings given, and the middle where its handle is. */
    update(incoming = {}) {
      Object.assign(this.params, incoming);
      this.params.midpoint = { x: this.params.points[0].x, y: this.params.points[0].y };
    },

    /* draw: a CurveStitch of the settings, handed to the draw function. The starting values lie under
       the saved ones, so an older saved object without a setting still draws. */
    draw() {
      const settings = { ...params, ...this.params };
      for (const key in params) {
        if (typeof params[key] === "number") settings[key] = Number(settings[key]);
      }
      settings.midpoint = new Point(settings.points[0].x, settings.points[0].y);
      drawStitch(new CurveStitch(settings));
    }
  };
} // end makeStitchObject


/* makeCurveObject: a curve given by its equations (draw/curves.js), with a centre and a size handle,
   an outline and a choice of stitch (draw/ringShared.js).
   curve              { x, y } or { r }, and turns and open where they apply; or a function from the settings
                      to one (the Curve Chooser), looked up each time it draws
   params, controls   only the curve's own settings
   info               name, id, description, tags and any other header field */
export function makeCurveObject({ curve, params = {}, controls = {}, ...info }) {
  return {
    ...header({ version: 2, status: "", ...info }),

    params: {
      midpoint: { x: 300, y: 300 }, size: 150, steps: 120, outline: true, stitch: "none",
      evenSpacing: 0, skip: 10, factor: 2, grow: 0.4, gapLeast: 1, gapMost: 0, rangeFrom: 0, rangeTo: 100,
      spacingBias: 0, jitter: 0, jitterMode: "xy", jitterSeed: 1, jitterDetail: 4, jitterDistribution: "uniform", wave: 0, waveCount: 8, color: "#0044cc",
      ...params,
      points: []
    },

    controls: {
      size:      { widget: "macro", type: "radius", label: "Size" },
      steps:     { widget: "macro", type: "steps" },
      evenSpacing: { widget: "macro", type: "evenSpacing" },
      outline:   { widget: "macro", type: "outline" },
      stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
      skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
      grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
      factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
      gapLeast:  { widget: "macro", type: "gapLeast", belongsToGroup: "allPairs" },
      gapMost:   { widget: "macro", type: "gapMost", belongsToGroup: "allPairs" },
      rangeFrom: { widget: "macro", type: "rangeFrom" },
      rangeTo:   { widget: "macro", type: "rangeTo" },
      ...controls,
      spacingBias: { widget: "macro", type: "spacingBias" },
      jitter:    { widget: "macro", type: "jitter" },
      jitterMode: { widget: "macro", type: "jitterMode" },
      jitterSeed: { widget: "macro", type: "jitterSeed" },
      jitterDetail: { widget: "macro", type: "jitterDetail" },
      jitterDistribution: { widget: "macro", type: "jitterDistribution" },
      wave:      { widget: "macro", type: "wave" },
      waveCount: { widget: "macro", type: "waveCount" },
      color:     { widget: "macro", type: "color" },
      lineWidth: { widget: "macro", type: "lineWidth" }
    },

    /* init: the two handles, from the midpoint and the size, if not set yet. */
    init() {
      ringInit(this);
    },

    /* update: keeps the handles and the size in step. */
    update() {
      ringUpdate(this);
    },

    /* draw: the outline if ticked, then the stitch lines, from the curve's points. */
    draw() {
      const p = this.params;
      const equations = typeof curve === "function" ? curve(p) : curve;
      ringDraw(p, curvePoints(equations, p.points[0], p.size, p.steps, p), !equations.open);
    }
  };
} // end makeCurveObject

// end factory.js
