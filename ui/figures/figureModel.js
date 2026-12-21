/* figureModel.js
   ============================================================
   Figures Tab -- The Figure Data Model
   ============================================================
   Role:
     Plain data and small helper functions for one figure. No DOM,
     no imports, no drawing. A figure lives in
     uiState.figures.tabs[tabId].figure.

   A figure is plain data, nothing but numbers, strings, arrays and
   plain objects. That is on purpose: it can be copied with
   structuredClone(), written to a file with JSON.stringify() (Save
   As, Phase 10), and compared or snapshotted (a possible undo). The
   live drawing objects (instances) that draw each layer are kept
   beside it in tabState.instances, never inside it.

   A figure, field by field. The saved file is exactly this object,
   so this list is also the file format; docs/FIGURE_FORMAT_V1.md has
   the same list with the rules Version 2 relies on to import it.
     format      -- 1. The layout of the saved file. From 1 November 2026
                    the layout may only GAIN fields; nothing is renamed
                    or removed, so every file stays importable.
     createdBy   -- "sketchpad-v1"
     name        -- display name, "Untitled 1" until Save As names it
     category    -- null until Save As picks one
     units       -- "px": coordinates are canvas pixels
     scale       -- millimetres per pixel, or null. Unused since
                    2026-12-02 (true-size printing was replaced by the
                    Snagit image); kept because the format only gains fields
     nail        -- { diameter, clearance } in millimetres. Unused since
                    2026-12-02, kept for the same reason
     nextPoint   -- the next point number to hand out. Numbers are
                    never reused, even after a point is deleted, so
                    a number names one point for good (welds refer to
                    points by number).
     points      -- every point of every layer, in one flat array:
                    green points and weld members (Phase A4). Since
                    Phase A4 only anchored and handle points are made;
                    "free" is from older files and is dropped when
                    drawn (figurePoints.js has the details):
                      { n, kind: "anchored", layer, arm, f, x, y, dx, dy, feature? }
                      { n, kind: "free",     layer, x, y, dx, dy, ox, oy }
                      { n, kind: "handle",   layer, h, x, y, dx, dy }
                    An anchored point sits at fraction t along an
                    infrastructure arm of its layer's object and
                    follows it. A free point sits where it was put,
                    stored in its layer's object space (ox, oy). A
                    handle point rides on handle number h (an index
                    into the object's params.points).
                    "layer" is the layer's index, which is permanent.
     layers      -- one entry per inserted object (figureLayers.js):
                      { kind, id, lid, objectVersion, role,
                        includeInOutput, visible, color, params,
                        transform, deleted? }
                    kind "draw" (the default; absent in older files) is
                    a registry object. kind "container" (17 December) is
                    a whole figure placed as one unit:
                      { kind: "container", id: "container", lid, role: "stitch",
                        includeInOutput, visible, color, params: {},
                        transform, sealed: true, figure: { ...a complete figure... } }
                    A wedge stores its breakup number and original centre in the parent.
                    The catalog flag belongs to the saved Figure.
                    weldTarget: none (the default: only its own sliders move it), translate, or
                    full (move, turn and resize from two welds) (Barry, 17 December).
                    Optional name and locked belong to the layer, not its contents.
                    The embedded figure is a copy (Barry, 17 December). It
                    has its own layers, points, welds, drawOrder, nextPoint
                    and format, and is checked by checkFigureFormat as a
                    figure of its own. Only a container inside a parent is
                    a child; every other object is a sibling.
                    id is the draw registry key; lid ("L1", "L2" ...)
                    the layer's permanent name; objectVersion the
                    object's version when inserted; role "stitch",
                    "guide", "template" or "image". A layer's number is
                    its index plus one and never changes; a deleted
                    layer stays, marked deleted.
                    letter (Phase A4, 2026-12-06): a template layer
                    (role "guide" or "template") is shown in the strip
                    by a letter, "a", "b" ..., not its number, and
                    after the numbered layers. The letter is the
                    lowest one free when the layer is made, so a
                    deleted template's letter is used again; the
                    number stays the layer's real name.
     drawOrder   -- layer indices, top of the stack first. Kept
                    separate from layers so restacking never
                    renumbers anything.
     activeLayer -- index into layers, -1 when there are none. Only
                    the active layer can be edited.
     welds       -- added by figureWeldModel.js on the first weld (absent
                    until then):
                      [ { members: [ { layer, n }, ... ] }, ... ]
                    Each entry ties together points that must stay
                    on the same spot.

   Exports:
     createEmptyFigure(name)
     newLayerFields(index, entry)
     isTemplateLayer(layer)
     groupOf(figure, layerIndex)   a catalog template's layers (TP6)
     nextTemplateLetter(figure)
     layerLabel(figure, index)
     upgradeFigureV1(figure)
     checkFigureFormat(figure)
     snapshotOfFigure(figure)
     hasUnsavedChanges(tabState)
     nextUntitledName(tabs)
     nextFigureTabId(tabs)
   ============================================================ */

// A new, empty figure. Called by openNewFigureTab() in figuresNav.js.
// "welds" is not listed here; figureWeldModel.js creates it the first
// time two points are welded, and every reader allows for it being
// missing (figure.welds || []).
export function createEmptyFigure(name) {
  return {
    format:      1,     // the saved-file layout; it may only gain fields (see the header)
    createdBy:   "sketchpad-v1",
    name,               // shorthand for  name: name
    category:    null,
    units:       "px",
    scale:       null,  // unused since 2026-12-02; the format only gains fields (see the header)
    nail:        { diameter: 2, clearance: 4.76 },  // unused since 2026-12-02, as above
    nextPoint:   1,
    points:      [],
    layers:      [],
    drawOrder:   [],   // layer indices, top of the stack first
    activeLayer: -1
  };
} // end createEmptyFigure


// The figure as text, for telling whether it changed since it was last
// saved or opened. activeLayer is left out: choosing a layer to look at
// is not a change to the figure.
export function snapshotOfFigure(figure) {
  // Selection, derived extents and allocation counters are not drawing edits.
  return JSON.stringify(figure, (key,value) =>
    key === "activeLayer" || key === "extent" || key === "nextBreakup" ? undefined : value);
} // end snapshotOfFigure


/* rootFigureOf(tabState): the outermost figure, with every open editor's
   figure written into the container it came from. With no editor open it is
   the figure on the tab. Used by save, so a save inside a container saves the
   whole figure. */
export function rootFigureOf(tabState) {
  if (!tabState?.figure) return null;
  if (!tabState.editors?.length) return tabState.figure;
  let current = tabState.figure;
  for (let k = tabState.editors.length - 1; k >= 0; k--) {
    const frame = tabState.editors[k];
    frame.figure.layers[frame.index].figure = current;
    current = frame.figure;
  }
  return current;
} // end rootFigureOf

// True when closing this figure subtab would lose work. tabState.savedSnapshot
// is set when the figure is saved or opened; a figure never saved counts as
// unsaved once it has a layer.
export function hasUnsavedChanges(tabState) {
  const figure = rootFigureOf(tabState);
  if (!figure) return false;
  if (tabState.savedSnapshot === undefined) return figure.layers.length > 0;
  return tabState.savedSnapshot !== snapshotOfFigure(figure);
} // end hasUnsavedChanges


// Smallest "Untitled N" not used by an open figure tab.
// tabs is uiState.figures.tabs: an object keyed by tab id, one of which
// ("tab-categories") has no figure, hence the "if (f)".
export function nextUntitledName(tabs) {
  const used = new Set();          // a Set holds each value once; .has() asks
  for (const id in tabs) {         // "for ... in" walks an object's keys
    const f = tabs[id].figure;
    if (f) used.add(f.name);
  }
  let n = 1;
  while (used.has("Untitled " + n)) n++;
  return "Untitled " + n;
} // end nextUntitledName


// Smallest "tab-figure-N" id not used in the tabs object. A closed
// tab's id becomes free again, unlike a point number: tab ids are
// only screen bookkeeping and nothing else refers to them.
export function nextFigureTabId(tabs) {
  let n = 1;
  while (tabs["tab-figure-" + n]) n++;
  return "tab-figure-" + n;
} // end nextFigureTabId

/* ============================================================
   newLayerFields(index, entry)
   ------------------------------------------------------------
   The format fields every new layer gets, beside kind, id, visible,
   color, params and transform (figureLayers.js insertLayer). index is
   the layer's position in figure.layers; entry its registry object.
   ============================================================ */
export function newLayerFields(index, entry) {
  return {
    lid:             "L" + (index + 1),
    objectVersion:   (entry && entry.version) || 1,
    role:            "stitch",
    includeInOutput: true,
    // Added 15 December 2026 (the format only gains fields). sealed: its shape
    // cannot change; only its own transform moves it. designOnly: never appears
    // in the final display. attachable: welds may attach to it.
    sealed:          false,
    designOnly:      false,
    attachable:      true
  };
} // end newLayerFields


/* ============================================================
   isTemplateLayer(layer) / nextTemplateLetter(figure) /
   layerLabel(figure, index)
   ------------------------------------------------------------
   Template layers (guides and templates) go by letters (Phase A4).
   letterName(0) is "a", 25 "z", 26 "aa", 27 "ab" and so on.
   layerLabel is what the strip, the caption and messages call a
   layer: its letter if it is a template, otherwise its number.
   ============================================================ */
/* groupOf(figure, layerIndex): the layer indices of the template group the
   layer belongs to (TP6: a template from the catalog is several layers with
   one layer.group), itself alone when it has none; deleted ones left out. */
export function groupOf(figure, layerIndex) {
  const g = figure.layers[layerIndex]?.group;
  if (!g) return [layerIndex];
  return figure.layers.map((l, i) => i).filter((i) => figure.layers[i].group === g && !figure.layers[i].deleted);
} // end groupOf


// Recognise template roles independently of the layer's visibility.
export function isTemplateLayer(layer) {
  return !!layer && (layer.role === "guide" || layer.role === "template");
} // end isTemplateLayer

// Convert a template index to its alphabetic layer label.
function letterName(k) {
  const a = "a".charCodeAt(0);
  return k < 26 ? String.fromCharCode(a + k)
                : letterName(Math.floor(k / 26) - 1) + String.fromCharCode(a + (k % 26));
} // end letterName

// The lowest letter not held by a template layer that still exists.
export function nextTemplateLetter(figure) {
  const used = new Set(figure.layers.filter((l) => !l.deleted && isTemplateLayer(l) && l.letter).map((l) => l.letter));
  let k = 0;
  while (used.has(letterName(k))) k++;
  return letterName(k);
} // end nextTemplateLetter

// Choose the displayed layer number or template letter.
export function layerLabel(figure, index) {
  const layer = figure.layers[index];
  if (isTemplateLayer(layer) && layer.letter) return layer.letter;
  return String(index + 1);
} // end layerLabel


/* ============================================================
   upgradeFigureV1(figure)
   ------------------------------------------------------------
   Fills in any format field a figure is missing, with its default, so
   a file written before a field existed opens the same as a new one.
   Changes the figure in place and returns it. Every field added to the
   format later gets a line here.
   ============================================================ */
// Depth counts container boundaries. Refuse the entire import before changing the destination.
export const MAX_DEPTH = 8;
// Count enclosing containers from zero and reject an overdeep document before editing.
export function checkDepth(figure, depth = 0) {
  if (depth > MAX_DEPTH) throw new Error("Maximum nesting is eight containers. The original file has not been changed.");
  for (const layer of figure?.layers || []) if (layer?.kind === "container") checkDepth(layer.figure,depth+1);
}

// Upgrade legacy layer data recursively after checking the nesting limit.
export function upgradeFigureV1(figure, depth = 0) {
  if (!depth) checkDepth(figure);
  if (figure.format    === undefined) figure.format    = 1;
  if (figure.createdBy === undefined) figure.createdBy = "sketchpad-v1";
  if (figure.units     === undefined) figure.units     = "px";
  if (figure.scale     === undefined) figure.scale     = null;
  if (figure.nail      === undefined) figure.nail      = { diameter: 2, clearance: 3 };
  delete figure.templates;     // an early placeholder; templates are layers with a role
  figure.layers.forEach((layer, i) => {
    if (layer.params && "guides" in layer.params) {
      const guides = layer.params.guides;
      if (typeof guides === "string" && guides) layer.params.guides = [guides];
      else if (!guides || (Array.isArray(guides) && !guides.length)) delete layer.params.guides;
    }
    if (layer.kind === "container" && layer.figure) upgradeFigureV1(layer.figure,depth+1);
    if (layer.id === "drawLine" && !layer.params?.points && layer.params?.pt1 && layer.params.pt2) {
      layer.params.points = [layer.params.pt1,layer.params.pt2];
    }   // a container is a figure of its own
    if (layer.lid             === undefined) layer.lid             = "L" + (i + 1);
    if (layer.objectVersion   === undefined) layer.objectVersion   = 1;
    if (layer.role            === undefined) layer.role            = "stitch";
    if (layer.includeInOutput === undefined) layer.includeInOutput = true;
    if (isTemplateLayer(layer) && !layer.deleted && !layer.letter) layer.letter = nextTemplateLetter(figure);
  });
  return figure;
} // end upgradeFigureV1


/* ============================================================
   checkFigureFormat(figure)
   ------------------------------------------------------------
   The problems that would make a figure file unreadable later, as a
   list of plain sentences; an empty list means the figure is fine.
   Save refuses to write a figure with problems.
   ============================================================ */
// Editing visibility is independent of fabrication, even inside a container.
export function outputsNails(layer) {
  return !!layer && !layer.deleted && !layer.designOnly &&
    (layer.role ?? "stitch") === "stitch" && layer.includeInOutput !== false;
}

const ROLES = ["stitch", "guide", "template", "image"];
// What a weld from outside may move on a container (17 December): none (the default, a rigid frame
// from outside), translate, or full (translate, turn and size). Only "none" is applied so far.
const WELD_TARGETS = ["none", "translate", "full"];
const POINT_KINDS = ["envelope", "anchored", "free", "handle", "magic", "box"];

/* checkFigureFormat: every problem found in a figure's data, as sentences (empty when sound); used when a
   figure file is opened. */
export function checkFigureFormat(figure, depth = 0) {
  const record = v => v && typeof v === "object" && !Array.isArray(v);
  if (!record(figure)) return ["expected a figure object"];
  if (depth > MAX_DEPTH) return ["container nesting exceeds eight levels"];
  const problems = [];
  const need = (cond, msg) => { if (!cond) problems.push(msg); };
  need(figure.nextBreakup === undefined || (Number.isSafeInteger(figure.nextBreakup) && figure.nextBreakup > 0), "invalid next breakup number");
  need(figure.format === 1, "format is not 1");
  need(figure.createdBy === "sketchpad-v1", "createdBy is missing");
  need(figure.units === "px", "units is not \"px\"");
  if ("catalog" in figure) need(typeof figure.catalog === "boolean","invalid Catalog membership");
  need(figure.scale === null || (Number.isFinite(figure.scale) && figure.scale > 0), "scale is not empty or a positive number");
  need(Number.isInteger(figure.nextPoint) && figure.nextPoint >= 1, "nextPoint is not a whole number");
  need(figure.nail && Number.isFinite(figure.nail.diameter) && Number.isFinite(figure.nail.clearance) && figure.nail.diameter > 0 && figure.nail.clearance >= 0, "nail is not { diameter, clearance } in millimetres");
  if (!Array.isArray(figure.layers) || !Array.isArray(figure.points) || !Array.isArray(figure.drawOrder)) {
    problems.push("layers, points or drawOrder is not a list");
    return problems;                 // nothing below can be checked without them
  }

  for (const key of ["layers","points","welds"]) {
    const list = figure[key] === undefined && key === "welds" ? [] : figure[key];
    if (!Array.isArray(list)) return [key + " must be a list"];
    const bad = list.findIndex(v => !record(v));
    if (bad >= 0) return [key + "[" + bad + "] must be an object"];
  }
  const lids = new Set();
  figure.layers.forEach((l, i) => {
    const at = "layer " + (i + 1) + ": ";
    if (l.wedge) {
      const part = l.figure?.layers?.[0];
      need(l.kind==="container" && l.sealed===true && Number.isSafeInteger(l.wedge.source) && l.wedge.source >= 0 &&
        [l.wedge.pivot?.x,l.wedge.pivot?.y].every(Number.isFinite) &&
        l.figure?.layers?.length===1 && ["circularParabola","circularParabolaMulti"].includes(part?.id) &&
        Number.isInteger(part.params?.sector) && part.params.sector>=0 && part.params.sector<part.params.numNodes,
        at+"invalid circular wedge");
    }
    need(l.locked === undefined || typeof l.locked === "boolean", at + "invalid layer lock");
    need(l.name === undefined || typeof l.name === "string", at + "invalid layer name");
    need(l.kind === undefined || l.kind === "draw" || l.kind === "container", at + "invalid kind");
    if (l.kind === "container") need(l.id === "container" && (l.role === "stitch" || l.role === "template"), at + "invalid container role or id");
    if (l.id === "drawLine" && !l.deleted) {
      const pts = l.params?.points;
      need(Array.isArray(pts) && [0,1].every(i => Number.isFinite(pts[i]?.x) && Number.isFinite(pts[i]?.y)),
           at + "Line needs two finite endpoints");
    }
    need(typeof l.id === "string" && l.id, at + "no object id");
    // A container (17 December) carries a whole figure; that figure is checked as one of its own.
    if (l.kind === "container") {
      need(l.figure && typeof l.figure === "object", at + "container has no figure");
      need(l.weldTarget === undefined || WELD_TARGETS.includes(l.weldTarget), at + "container weldTarget is not one of " + WELD_TARGETS.join(", "));
      if (l.figure && typeof l.figure === "object") {
        for (const problem of checkFigureFormat(l.figure, depth + 1)) problems.push(at + "container: " + problem);
      }
    }
    need(l.lid === "L" + (i + 1), at + "lid should be L" + (i + 1));
    need(!lids.has(l.lid), at + "lid repeated"); lids.add(l.lid);
    need(Number.isInteger(l.objectVersion) && l.objectVersion > 0, at + "objectVersion is not a whole number");
    need(ROLES.includes(l.role), at + "role is not one of " + ROLES.join(", "));
    need(typeof l.includeInOutput === "boolean", at + "includeInOutput is not true or false");
    // The 15 December flags are optional in older files; when present they are true or false.
    for (const flag of ["sealed", "designOnly", "attachable"]) {
      if (l[flag] !== undefined) need(typeof l[flag] === "boolean", at + flag + " is not true or false");
    }
    need(record(l.params), at + "no params");
    const t = l.transform;
    for (const key of ["angle","tx","ty"]) need(Number.isFinite(t?.[key]), at + "invalid transform." + key);
    if (t?.scale !== undefined) need(Number.isFinite(t.scale) && t.scale > 0, at + "invalid transform.scale");
    if (t?.m != null) {
      const {a,b,c,d} = t.m;
      const det = a*d-b*c;
      need([a,b,c,d,det].every(Number.isFinite) && det !== 0, at + "invalid transform.m");
    }
    for (const key of ["visible","deleted"]) if (key in l) need(typeof l[key] === "boolean", at + key + " must be boolean");
    if (l.letter !== undefined) need(typeof l.letter === "string" && /^[a-z]+$/.test(l.letter), at + "letter is not lower-case letters");
  });
  const numbers = new Set();
  for (const p of figure.points) {
    const at = "point " + p.n + ": ";
    need(Number.isInteger(p.n) && p.n > 0 && p.n < figure.nextPoint, at + "number not below nextPoint");
    need(!numbers.has(p.n), at + "number repeated"); numbers.add(p.n);
    need(Number.isFinite(p.x) && Number.isFinite(p.y), at + "invalid coordinates");
    if (p.kind==="envelope") need(Number.isFinite(p.local?.x) && Number.isFinite(p.local?.y),at+"invalid curve anchor");
    need(POINT_KINDS.includes(p.kind), at + "unsupported point kind");
    need(Number.isInteger(p.layer) && p.layer >= 0 && p.layer < figure.layers.length, at + "layer does not exist");
    if (p.kind === "anchored") need(typeof p.arm === "string" && typeof p.f === "number" && p.f >= 0 && p.f <= 1, at + "anchored without arm and f");
    if (p.kind === "box" && p.magicDiv !== undefined) need(Number.isInteger(p.magicJ) && Number.isInteger(p.magicDiv) && p.magicDiv > 1 && p.magicJ >= 1 && p.magicJ < p.magicDiv, at + "box magic point without magicJ and magicDiv");
    if (p.kind === "magic") need(Number.isInteger(p.side) && Number.isInteger(p.j) && Number.isInteger(p.div) && p.div > 1 && p.j >= 1 && p.j < p.div, at + "magic without side, j and div");
    if (p.feature !== undefined) need(typeof p.feature === "string" && p.feature, at + "feature is not a name");
    if (p.kind === "handle" && figure.layers[p.layer]?.id === "drawLine") need(p.h < 3, at + "invalid Line handle");
    if (p.kind === "handle")   need(Number.isInteger(p.h) && p.h >= 0, at + "handle without h");
  }
  // drawOrder names each layer at most once, and only layers that exist.
  const ordered = new Set();
  for (const i of figure.drawOrder) {
    need(Number.isInteger(i) && i >= 0 && i < figure.layers.length, "drawOrder names layer " + i + ", which does not exist");
    need(!ordered.has(i), "drawOrder names layer " + i + " twice"); ordered.add(i);
  }
  figure.layers.forEach((l,i) => need(l.deleted || ordered.has(i), "drawOrder omits layer " + i));
  need(figure.activeLayer === -1 || (Number.isInteger(figure.activeLayer) && figure.activeLayer >= 0 && !figure.layers[figure.activeLayer]?.deleted && figure.activeLayer < figure.layers.length),
       "activeLayer names a layer that does not exist");
  // Each layer's object must be in the draw registry (registry names are permanent).
  if (typeof window !== "undefined" && window.drawRegistry) {
    figure.layers.forEach((l, i) => {
      if (l.kind !== "container" && !l.deleted && typeof l.id === "string" && !window.drawRegistry[l.id]) {
        problems.push("layer " + (i + 1) + ": object \"" + l.id + "\" is not in the draw registry");
      }
    });
  }
  const byNumber = new Map(figure.points.map(p => [p.n,p]));
  const used = new Set();
  for (const [wi,w] of (figure.welds || []).entries()) {
    need(Array.isArray(w.members) && w.members.length >= 2, "a weld has fewer than two members");
    if (!Array.isArray(w.members)) continue;
    w.members.forEach((m,mi) => {
      const path = "welds[" + wi + "].members[" + mi + "]";
      const point = byNumber.get(m?.n);
      need(point && point.layer === m.layer && !figure.layers[m.layer]?.deleted, path + " invalid point or layer");
      need(!used.has(m?.n), path + " repeated point");
      used.add(m?.n);
    });
    need(w.pinned === undefined || typeof w.pinned === "boolean", "a weld's pinned is not true or false");
    need(w.invisible === undefined || typeof w.invisible === "boolean", "a weld's invisible is not true or false");
  }
  return problems;
} // end checkFigureFormat

// end figureModel.js
