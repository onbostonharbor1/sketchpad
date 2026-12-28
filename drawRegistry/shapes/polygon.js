/* drawRegistry/shapes/polygon.js
   ============================================================
   Polygon (18 December: a free polygon; 19 December: the Regular box)
   ============================================================
   Made once as a regular polygon: sides corners on a circle of radius
   radius about midpoint, the first corner at the top (the StringThing
   names: midpoint, radius, sides, steps, outline, stitch, skip, factor). After that its corners are the
   object: params.points, one handle per corner. Its other settings are StringThing's defaults
   (classes/classes.js); params keeps only its differences from them.
     regular  ticked (the default): a corner drag moves the whole polygon (a translate),
              so it stays regular, and sides rebuilds it as a regular polygon about its
              centre. Unticked: a corner drag moves only that corner; the two sides
              that meet it follow. Older saves with no regular count as ticked.
     freed    set by the first unticked drag that moves a corner. Regular is then greyed
              and cannot be ticked again. Sides is greyed while Regular is unticked.
     sides   while Regular is ticked: rebuilds the regular polygon with that many corners.
             (Unticked, Sides is greyed and does nothing.)
     steps   points round the outline, corner to corner
     outline, stitch, skip, factor, gapLeast, gapMost, colour, line width: as the other shapes
             (ringShared.js), and every side is drawn with the same settings.
   Drawing and the corner rules are in draw/drawPolygonOutline.js.
   ============================================================ */

import { StringThing }                 from "/classes/classes.js";
import { STITCHES, upgradeOldStitch }  from "/draw/ringShared.js";
import { regularCorners }              from "/draw/curves.js";
import { drawPolygonOutline, startPolygonCorners, updatePolygonCorners } from "/draw/drawPolygonOutline.js";

window.drawRegistry_polygon = {
  name:        "Polygon",
  id:          "polygon",
  version:     4,                        // whole numbers; raise when params change meaning (2: corners are the handles; 3: size is radius, the rest from StringThing; 4: Regular, a corner drag translates when ticked)
  firstOrder:  true,
  source:      "internal",
  tags:        ["shape"],
  description: "A polygon, made regular and then free: each corner is a handle.",
  status:      "",
  hover:       "",
  background:  null,
  overlays:    [],
  transforms:  [],
  elements:    null,
  interactive: true,

  // Only the differences from StringThing's defaults (midpoint 250,250; radius 200; steps 20; color black).
  params: {
    midpoint:  { x: 300, y: 300 },      // where a new polygon is made (its centre); used only when it is made
    radius:    150,                     // its radius when it is made; used only when it is made
    steps:     120,
    divisions: 2,                       // magic points per side: 2 is the midpoint (19 December, worklist item 1)
    turn:      0,                       // Rotate (degrees) about the centre of the corners (19 December)
    zoom:      1,                       // Scale about the centre of the corners (19 December)
    translateX:    0,                       // Move X: moves every corner (19 December)
    translateY:    0,                       // Move Y: moves every corner (19 December)
    wave:      0,
    waveCount: 8,
    jitter:    0,
    jitterMode: "xy",
    jitterSeed: 1,
    jitterDetail: 4,
    jitterDistribution: "uniform",
    color:     "#0044cc",
    regular:   true,                    // Regular: a corner drag translates the whole polygon (19 December)
    freed:     false,                   // set by an unticked drag that moves a corner; then Regular is greyed
    points:    []                       // the corners, each a handle; made by init, then kept
  },

  controls: {
    regular:   { widget: "checkbox", label: "Regular", disabledWhen: { key: "freed", value: true,
                 why: "Greyed since a corner was dragged on its own: the polygon is no longer regular." } },
    sides:     { widget: "macro", type: "count", label: "Sides", min: 3, disabledWhen: { key: "regular", value: false } },
    rectangular: { widget: "checkbox", label: "Rect.", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    square:    { widget: "checkbox", label: "Square", onlyWhen: "rectangular", disabledWhen: { key: "rectangular", value: false } },
    steps: { widget: "macro", type: "steps" },
    divisions: { widget: "range", min: 1, max: 5, step: 1, label: "Magic points" },
    turn:      { widget: "range", min: -180, max: 180, step: 1, label: "Rotate (°)" },
    zoom:      { widget: "range", min: 0.1, max: 3, step: 0.05, label: "Scale" },
    translateX:    { widget: "macro", type: "translateX" },
    translateY:    { widget: "macro", type: "translateY" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    gapLeast:  { widget: "macro", type: "gapLeast", belongsToGroup: "allPairs" },
    gapMost:   { widget: "macro", type: "gapMost", belongsToGroup: "allPairs" },
    wave:      { widget: "macro", type: "wave" },
    waveCount: { widget: "macro", type: "waveCount" },
    jitter:    { widget: "macro", type: "jitter" },
    jitterMode: { widget: "macro", type: "jitterMode" },
    jitterSeed: { widget: "macro", type: "jitterSeed" },
    jitterDetail: { widget: "macro", type: "jitterDetail" },
    jitterDistribution: { widget: "macro", type: "jitterDistribution" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init: makes the corners once, from midpoint, radius and sides (StringThing's names). Saved corners are kept as they
     are. An object saved before Regular has none: it counts as ticked (as Rectangular does). */
  init() {
    const p = this.params;
    upgradeOldStitch(p);
    if (p.regular === undefined) p.regular = true;
    if (p.points.length === 0) {
      const thing = new StringThing(p);
      p.points = regularCorners(thing.midpoint, thing.radius, Math.max(3, Math.round(Number(thing.sides) || 5))).map((q) => ({ ...q }));
    }
    this.elements = startPolygonCorners(p);
  },

  /* update: runs after each change. Ticked Regular: a corner dragged since the last update moves the whole
     polygon by its move (a translate); a change to Sides rebuilds the regular polygon about its centre.
     Unticked: a corner dragged moves alone (its sides follow by themselves), and the first such drag
     sets freed, which greys Regular. */
  update() {
    updatePolygonCorners(this.params, this.elements);
  },

  /* draw: the outline and stitch lines (draw/drawPolygonOutline.js). */
  draw() {
    drawPolygonOutline(this.params);
  }
};

// end polygon.js
