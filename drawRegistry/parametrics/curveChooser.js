/* drawRegistry/parametrics/curveChooser.js
   ============================================================
   Curve Chooser (curve library)
   ============================================================
   Every curve of the curve library in one object: a Curve control picks
   the rose, Lissajous, epicycloid, hypocycloid, astroid, cardioid, limacon,
   superellipse, Archimedean spiral or circular arc, and the settings of the chosen curve
   (and only those) are shown. Built by makeCurveObject (draw/factory.js);
   the equations are looked up from curveLibrary in draw/curves.js each time
   it draws, so this file holds no equation of its own.
   Extra settings: curve: rose, and each curve's own (k; a, b, phase; lobes;
   cusps; loop; power; turns; arcCentre, arcLength), and Lissajous Width and Height (xScale, yScale).

   The single-curve objects (Rose and the rest) stay: saved figures refer to
   them by name. Their settings have these names here too, so a setting keeps
   its meaning when the curve is changed.

   WHAT THE SETTINGS DO
   --------------------
   Curve: which curve is drawn.
   Petals (k) with Rose; Across (a), Up (b), Phase, Width and Height with Lissajous; Lobes
   with Epicycloid; Cusps with Hypocycloid; Loop with Limacon; Power with
   Superellipse; Turns with Archimedean Spiral; Centre angle and Arc length with Arc. Astroid and Cardioid have
   no setting of their own.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { curveLibrary } from "/draw/curves.js";

window.drawRegistry_curveChooser = makeCurveObject({
  name:        "Curve Chooser",
  id:          "curveChooser",
  tags:        ["parametric", "polar", "roulette", "spiral"],
  description: "Every curve of the curve library in one object: choose the curve, then its settings.",
  curve:       (params) => curveLibrary[params.curve] ?? curveLibrary.rose,

  params: { curve: "rose", k: 5, a: 3, b: 2, phase: 90, xScale: 1, yScale: 1, lobes: 3, cusps: 3, loop: 1.5, power: 4, turns: 3, arcCentre: 270, arcLength: 180 },
  help: {
    curve: "Which curve of the library is drawn. Only the settings of the chosen curve are shown.",
    k: "The curve is r = cos(k t). An odd k gives k petals, an even k gives 2k. A k that is not whole leaves the flower open.",
    a: "How many times the curve swings across. With Up it sets the figure: 3 and 2 make a pretzel; equal numbers an ellipse, line or circle.",
    b: "How many times the curve swings up and down. Large numbers give a tight weave.",
    phase: "Slides the across swing against the up swing, which appears to turn the figure; at some values it folds flat.",
    xScale: "How wide the Lissajous figure is, as a share of Size. 1 is full width; 0.5 half.",
    yScale: "How tall the Lissajous figure is, as a share of Size. 1 is full height; 0.5 half.",
    lobes: "How many bulges there are. 1 is the heart shape (cardioid), 2 the kidney shape (nephroid).",
    cusps: "The number of sharp points: 3 the deltoid, 4 the astroid; higher approaches a toothed circle.",
    loop: "Below 1 a dimpled oval (0 is a circle), 1 the heart shape, above 1 a second loop inside.",
    power: "2 is a circle, 4 a rounded square, 1 a diamond, below 1 a four-pointed star with hollow sides.",
    turns: "How many times the spiral goes round from the centre to its size. More turns put the coils closer.",
    arcCentre: "Where the middle of the arc sits on its circle, in degrees: 0 is the right, and it goes round clockwise, so 270 is the top.",
    arcLength: "How long the arc is, in degrees of its circle: 10 is a short piece, 180 a half circle, 270 three quarters."
  },
  controls: {
    curve: {
      widget: "select", label: "Curve", showsGroup: true, aboveTabs: true,
      options: [
        { value: "rose",              label: "Rose" },
        { value: "lissajous",         label: "Lissajous" },
        { value: "epicycloid",        label: "Epicycloid" },
        { value: "hypocycloid",       label: "Hypocycloid" },
        { value: "astroid",           label: "Astroid" },
        { value: "cardioid",          label: "Cardioid" },
        { value: "limacon",           label: "Limacon" },
        { value: "superellipse",      label: "Superellipse" },
        { value: "archimedeanSpiral", label: "Archimedean Spiral" },
        { value: "arc",               label: "Arc" }
      ]
    },
    k:      { widget: "range", min: 0, max: 12, step: 1, label: "Petals (k)", belongsToGroup: "rose" },
    a:      { widget: "range", min: 1, max: 9, step: 1, label: "Across (a)", belongsToGroup: "lissajous" },
    b:      { widget: "range", min: 1, max: 9, step: 1, label: "Up (b)", belongsToGroup: "lissajous" },
    phase:  { widget: "range", min: 0, max: 180, step: 5, label: "Phase", belongsToGroup: "lissajous" },
    xScale: { widget: "range", min: 0.1, max: 2, step: 0.1, label: "Width", belongsToGroup: "lissajous" },
    yScale: { widget: "range", min: 0.1, max: 2, step: 0.1, label: "Height", belongsToGroup: "lissajous" },
    lobes:  { widget: "range", min: 1, max: 12, step: 1, label: "Lobes", belongsToGroup: "epicycloid" },
    cusps:  { widget: "range", min: 2, max: 12, step: 1, label: "Cusps", belongsToGroup: "hypocycloid" },
    loop:   { widget: "range", min: 0, max: 3, step: 0.1, label: "Loop", belongsToGroup: "limacon" },
    power:  { widget: "range", min: 0.2, max: 10, step: 0.1, label: "Power", belongsToGroup: "superellipse" },
    turns:  { widget: "range", min: 1, max: 12, step: 0.5, label: "Turns", belongsToGroup: "archimedeanSpiral" },
    arcCentre: { widget: "range", min: 0, max: 360, step: 5, label: "Centre angle", belongsToGroup: "arc" },
    arcLength: { widget: "range", min: 10, max: 270, step: 5, label: "Arc length", belongsToGroup: "arc" }
  }
});

// end curveChooser.js
