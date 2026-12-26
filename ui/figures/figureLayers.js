/* figureLayers.js
   ============================================================
   Figures Tab -- Layers: Insert, Rebuild, Select, Delete, Show/Hide
   ============================================================
   Role:
     Keeps the layer data in a figure, and the live object behind
     each layer. Drawing the figure, the layer strip and controls, and
     Break Apart live in their own files (see "Split" below).

   A layer (data, in figure.layers[i]):
     { kind: "draw", id: "<registry key>", lid: "L1", objectVersion: 1,
       role: "stitch", includeInOutput: true, visible: true,
       color: "#rrggbb", params: {...}, transform: { angle, tx, ty } }
   (figureModel.js lists every field and the rules.)

   transform moves and turns the whole layer (Phase 7b, figureCentroid.js).
   The object keeps drawing in its own coordinates; drawLine maps them to the
   canvas through the transform of the layer being drawn (set here in
   redrawFigure, in drawState.transform). The same pass records the extent of
   what was drawn in instance.bounds, which gives the layer its centroid
   and bounding box.

   color is the layer's identity color: it fills the layer's number in the
   strip and the layer's points. It is not the color of the drawing. A new
   layer takes the next color of LAYER_COLORS; right-click the number of
   a layer in the strip to pick another.

   Each layer also has a live instance, kept in
   uiState.figures.tabs[tabId].instances[i] (same index). The instance
   is Object.create(<registry entry>) with its own params and
   elements, so two layers of the same object (two parabolas) do not
   share state. The instance is not part of the figure data.

   Data and instance share one params object: layer.params and
   instance.params are the same object in memory (insertLayer sets
   layer.params = instance.params). A slider or a handle drag changes
   instance.params, and the figure data sees the change at once with
   no copying. That is the "state is written through immediately"
   rule from CLAUDE.md.

   Layer numbers are stable: layer N is figure.layers[N-1] for good.
   Stacking is separate: figure.drawOrder lists layer indices, top
   first. Choosing a layer draws it on top while it is chosen, but does
   not change drawOrder (Tier A: a view change, so a click never alters
   the saved figure). Example, layers 1,2,3 inserted: order 3 2 1; click
   1: still 3 2 1, with 1 drawn on top. (Keep this layer on top, which
   moved a layer to the front of drawOrder for good, was dropped on
   2026-12-04; drawOrder stays, so saved figures draw the same.)

   Split (2026-11-01): this file used to hold the drawing, the layer
   panel and Break Apart as well. They moved, unchanged:
     figureDraw.js        redrawFigure() and the dimming rule
     figureLayerPanel.js  renderLayerPanel(): the number strip, the
                          active layer's controls, arming the mouse
     figureBreakApart.js  canBreakApart(), breakApartLayer()

   Architectural rules:
     * Does NOT build subtabs or switch them. That is figuresNav.js.
     * Never renumbers layers. A deleted layer keeps its number
       (deleteLayer marks it deleted).

   Exports:
     LAYER_COLORS
     listInsertableObjects()
     insertLayer(tabId, registryKey, { params, transform })
     rebuildInstances(tabId)
     selectLayer(tabId, index)
     deleteLayer(tabId)
     setLayerVisible(tabId, index, visible)
     toggleLayerLocked(tabId, index)
     toggleLayerSealed(tabId, index)
     toggleLayerInOutput(tabId, index)
     insertableGroups()
     insertContainer(tabId, source, name)
     chooseWedgeGroup(tabId, group)
     duplicateLayer(tabId)
     layersOfSet(ts)
     convertRectangleToPolygon(tabId, index)
   ============================================================ */

import { wedgeSet } from "./figureWedges.js";
import { uiState } from "/ui/uiState.js";
import { prepareFigure } from "./figurePrepare.js";
import { debugLog } from "/ui/debugLog.js";
import { deletePoint }      from "./figurePoints.js";
import { showWeldNotice }   from "./figurePointer.js";
import { centroidHit }      from "./figureCentroid.js";
import { snapshotWeldMembers, startStep, followOrStop, handleCanvasDelta, writeTargets, boxWeldCount, translateWholeLayer } from "./figureWeldMove.js";
import { weldHandleDrop, hasWeldTargetNear, weldTargetSpot } from "./figureWelds.js";
import { snapToTemplates } from "./figureNails.js";
import { frameSlideAt, applyFrameSlide } from "./figureFrameSlide.js";
import { pivotAboutCurvePoint } from "./figureCurvePivot.js";
import { snapToAlignmentGrid } from "./alignmentGrid.js";
import { redrawFigure }     from "./figureDraw.js";
import { renderLayerPanel } from "./figureLayerPanel.js";
import { newTransform, translateTransform, applyTransform } from "/draw/drawTransform.js";
import { withStringThingDefaults } from "/classes/classes.js";
import { containerStub } from "./figureContainers.js";
import { newLayerFields, isTemplateLayer, nextTemplateLetter, groupOf, layerLabel, layerName } from "./figureModel.js";
import { showNotice } from "/ui/notice.js";   // messages in place of pop-up boxes
import { registerTemplates } from "./figureTemplates.js";
import { registerArtifacts } from "/utilities/artifacts/artifacts.js";
import { isExperiment } from "/ui/draw/drawNotes.js";
import { rememberForUndo }  from "./figureUndo.js";
import { chainAfterWeld }   from "./figureChain.js";
import { setting, applyObjectDefaults } from "/ui/settings.js";

// Experiment switch: true = the last layer clicked goes on top.
// Identity colors handed out to layers in turn (dark enough for white text).
// Exported for figureLayerPanel.js, which gives an old layer with no color one.
export const LAYER_COLORS = [
  "#c0392b", "#2471a3", "#1e8449", "#d68910",
  "#7d3c98", "#117a8b", "#a04000", "#566573"
];
// Offset in canvas pixels per earlier layer of the same object.
const INSERT_STEP = () => setting("insertOffset");  // Utilities > Settings (S11); default 20


/* ============================================================
   listInsertableObjects()
   ------------------------------------------------------------
   Registry objects for the Insert pulldown: [{ key, name }],
   sorted by name.

   Read as a pipeline over the registry's keys:
     filter  drop any key whose entry is missing, and any marked
             in Draw's Experiment (ui/draw/drawNotes.js)
     map     turn each key into { key, name }
     sort    alphabetical by name (localeCompare is the
             language-aware string comparison)
   ============================================================ */
export function listInsertableObjects() {

  const reg = window.drawRegistry || {};

  return Object.keys(reg)
    .filter((key) => reg[key] && !reg[key].template && !reg[key].artifact)   // templates and artifacts have their own pulldown
    .filter((key) => !isExperiment(key))                                     // Draw's Experiment objects (25 December)
    .map((key) => ({ key, name: reg[key].name || key }))
    .sort((a, b) => a.name.localeCompare(b.name));

} // end listInsertableObjects


/* ============================================================
   insertableGroups()
   ------------------------------------------------------------
   The insertable objects in groups, for the Insert ... panel and the
   Insert... panel (S26, 2026-12-04): Shapes, Curves, then the other
   objects by their Draw category, A to Z. Each group is
   { title, objects }; a title is the category with a capital first
   letter.
   ============================================================ */
export function insertableGroups() {
  const reg = window.drawRegistry || {};
  const byCategory = new Map();
  for (const obj of listInsertableObjects()) {
    const category = reg[obj.key]?.category || "other";
    if (!byCategory.has(category)) byCategory.set(category, []);
    byCategory.get(category).push(obj);
  }
  const titled = (category) => { const words = category.replace(/_/g, " "); return words.charAt(0).toUpperCase() + words.slice(1); };
  const first  = ["shapes", "curves"].filter((c) => byCategory.has(c));
  const rest   = [...byCategory.keys()].filter((c) => !first.includes(c)).sort((a, b) => a.localeCompare(b));
  return [...first, ...rest].map((c) => ({ title: titled(c), objects: byCategory.get(c) }));
} // end insertableGroups


/* ============================================================
   insertLayer(tabId, registryKey)
   ------------------------------------------------------------
   Appends a new layer at the top of the stack with the object's
   default parameters, makes it active, and redraws.

   The optional third argument, { params, transform }, is used by
   Break Apart (a piece arrives with exact values) and by the tests
   (to place objects exactly). "= {}" at the end of the parameter list
   lets callers leave the whole third argument out.

   Steps:
     1. make a private instance of the registry object
     2. let it set itself up (init), then shift it if an identical
        object is already in the figure, so the two don't overlap
     3. record the layer data and the instance at the same index
     4. attach the callbacks that interactor.js and the weld code use
     5. put it on top, make it active, redraw
   ============================================================ */
export function insertLayer(tabId, registryKey, { params = null, transform = null, role = null } = {}) {
  debugLog(() => `insert layer ${registryKey} into ${tabId}`);

  registerTemplates();      // guide shapes are registry-shaped objects too (figureTemplates.js)
  registerArtifacts();      // and so are the template artifacts (utilities/artifacts/artifacts.js)

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) throw new Error("insertLayer: no figure for " + tabId);

  const entry = window.drawRegistry?.[registryKey];
  if (!entry) throw new Error("insertLayer: registry object not found: " + registryKey);
  rememberForUndo(tabId);               // Phase A4: one undo step (a no-op inside holdUndo)

  // The registry entry is a shared singleton. Make a private instance.
  // Object.create(entry) makes a new, empty object that falls back on
  // entry for anything it doesn't have itself -- so it shares entry's
  // functions (init, update, draw, infrastructure ...) but gets its own
  // params and elements below. structuredClone makes a deep copy, so
  // no nested point object is shared with the registry either.
  const instance    = Object.create(entry);
  instance.params   = structuredClone(entry.params);
  if (!params) applyObjectDefaults(instance.params);   // Settings > New objects (S11); a copy keeps its own
  instance.elements = null;
  // Break apart and a saved setting hand over the exact values the object has.
  if (params) Object.assign(instance.params, structuredClone(params));
  // A saved rectangle holds only its two opposite corners (a, b): the registry's own four must not stay, or
  // init() would keep them and lose the saved place.
  if (params?.a && params?.b && !params.points) delete instance.params.points;

  const figure = tabState.figure;
  // Colors cycle: the ninth layer gets the first color again ("%" is
  // the remainder after division).
  const color  = params?.color || LAYER_COLORS[figure.layers.length % LAYER_COLORS.length];

  instance.init();
  // Identical objects must not land on the same spot. init() fills in
  // the default positions, so the shift comes after it.
  const same = figure.layers.filter((l) => l.id === registryKey).length;
  if (same > 0 && !params) offsetParams(instance.params, same * INSERT_STEP());

  if (!tabState.instances) tabState.instances = [];

  const layer = {
    kind:      "draw",
    id:        registryKey,
    ...newLayerFields(figure.layers.length, entry),   // lid, objectVersion, role, includeInOutput
    visible:   true,
    color:     color,
    params:    instance.params,       // the same object, not a copy (see header)
    transform: transform ? { ...transform } : newTransform()   // { ...t } is a shallow copy
  };
  if (role) layer.role = role;           // "guide" for a template (figureTemplates.js)
  else if (entry.template) layer.role = "template";   // a template artifact is always template (Phase A1)
  if (isTemplateLayer(layer)) layer.letter = nextTemplateLetter(figure);   // shown as a, b ... (Phase A4)
  // 16 December (Barry, 17 December): a template starts sealed. Untick Sealed in its menu to change its shape.
  if (isTemplateLayer(layer)) layer.sealed = true;
  figure.layers.push(layer);
  tabState.instances.push(instance);

  // The new layer's index. Captured here, so the callbacks wireInstance()
  // attaches always refer to this layer, whatever happens to the stacking later.
  const index = figure.layers.length - 1;
  wireInstance(tabId, instance, layer, index);
  tabState.centroidSelected = false;
  figure.drawOrder.unshift(index);      // new layer goes on top (unshift adds at the front)
  figure.activeLayer = index;

  renderLayerPanel(tabId);
  redrawFigure(tabId);

} // end insertLayer


/* ============================================================
   insertContainer(tabId, source, name)   (17 December, stage 3)
   ------------------------------------------------------------
   Puts a copy of a whole figure in as one container layer (Barry, 17
   December: a copy, embedded in the figure file). The container is sealed
   as seen from this figure; its contents are free once you move in. It is
   made active and drawn; it has no points or welds of its own. The copy is
   taken at this moment, so the saved figure is not changed by later edits
   here, and this figure is not changed by edits to the saved one.
   ============================================================ */
export function insertContainer(tabId, source, name) {
  debugLog(() => `insert container ${name || ""} into ${tabId}`);
  const tabState = uiState.figures.tabs[tabId];
  if (!tabState || !tabState.figure) throw new Error("insertContainer: no figure for " + tabId);
  // The copy is prepared and checked in full before anything in the figure, or its undo steps, is touched (item 121).
  const embedded = prepareFigure(structuredClone(source), (tabState.editors?.length || 0) + 1);
  rememberForUndo(tabId);

  const figure   = tabState.figure;
  embedded.name  = name || embedded.name || "Container";
  const color    = LAYER_COLORS[figure.layers.length % LAYER_COLORS.length];
  const layer    = {
    kind: "container", id: "container", lid: "L" + (figure.layers.length + 1),
    objectVersion: 1, role: "stitch", includeInOutput: true, visible: true, color,
    params: {}, transform: newTransform(), sealed: true, weldTarget: "translate", figure: embedded
  };
  figure.layers.push(layer);
  const index = figure.layers.length - 1;
  if (!tabState.instances) tabState.instances = [];
  tabState.instances.push(containerStub(layer));
  tabState.centroidSelected = false;
  figure.drawOrder.unshift(index);
  figure.activeLayer = index;

  renderLayerPanel(tabId);
  redrawFigure(tabId);
} // end insertContainer


/* ============================================================
   wireInstance(tabId, instance, layer, index)
   ------------------------------------------------------------
   Attaches the callbacks that interactor.js and the weld code use to
   one layer's live object. Shared by insertLayer() and
   rebuildInstances(), so a reopened figure behaves like a fresh one.
   ============================================================ */
function wireInstance(tabId, instance, layer, index) {

  const figure = uiState.figures.tabs[tabId].figure;

  instance.redrawHandler = () => redrawFigure(tabId);
  // Read by interactor.js: where this layer's handles really are, and
  // whether the centroid has the press instead.
  instance.getTransform  = () => layer.transform;
  instance.yieldTo       = (x, y) => centroidHit(uiState.figures.tabs[tabId], x, y);
  // Phase 8: a handle's own weld followers. beforeMove snapshots this
  // layer's welded points; afterMove (called once the drag has synced and
  // redrawn the layer) compares and walks the weld graph outward.
  // weldSnapshot is a variable private to this one layer's callbacks
  // (a "closure"): each inserted layer has its own.
  // Both are told which handle h is moving, so a weld can still move this
  // layer's other handles (a tied corner travels together, Phase A1).
  // A step that would pull a weld apart is put back, with a note (D1,
  // 8 December): stepStart is the copy to put back (followOrStop).
  let weldSnapshot = null;
  let stepStart    = null;
  let stepHandle   = null;     // the handle's object-space place before the step (10 December: the group's delta)
  let stepPoints   = null;     // every handle's object-space place before the step (23 December: a pivot about a curve point)
  let stepTarget   = null;     // the canvas spot the step put the handle on
  instance.beforeMove = (h) => {
    // Phase A4: a drag, or a run of arrow presses, on one handle is one undo step.
    rememberForUndo(tabId, "handle:" + index + ":" + h);
    weldSnapshot = snapshotWeldMembers(figure, index);
    stepStart    = startStep(figure);
    stepHandle   = Number.isInteger(h) && instance.params.points?.[h] ? { ...instance.params.points[h] } : null;
    stepPoints   = instance.params.points ? instance.params.points.map((p) => ({ x: p.x, y: p.y })) : null;
    stepTarget   = null;
  };
  // A handle drag writes through the layer's one writer (writeTargets), the same as a weld move.
  // 22 December: a layer welded at two or more points to the box of a container that a weld may move cannot
  // change shape without pulling those welds apart, so the handle carries the whole layer by the drag, and the
  // welds carry the container (Barry: dragging a welded point drags the frame).
  instance.placeHandle = (h, x, y) => {
    const tabState = uiState.figures.tabs[tabId];
    const handle   = Number.isInteger(h) ? instance.params.points?.[h] : null;
    stepTarget = { x, y };
    if (handle && boxWeldCount(tabState.figure, index) >= 2) {
      const now = applyTransform(layer.transform, handle);
      translateWholeLayer(tabState.figure, index, x - now.x, y - now.y);
      return;
    }
    writeTargets(tabState, [{ layer: index, h, x, y }]);
  };
  instance.afterMove = (h) => {
    // TP12: a handle welded to a frame has slid along it (snapPoint below):
    // the frame's point goes with it first, so nothing tries to move the frame.
    if (instance.frameSlide) {
      applyFrameSlide(uiState.figures.tabs[tabId], index, h, instance.frameSlide);
      instance.frameSlide = null;
    }
    // Item 48: a layer welded to a curve point turns and stretches about it, so the weld is kept.
    if (Number.isInteger(h) && stepTarget) pivotAboutCurvePoint(uiState.figures.tabs[tabId], index, h, stepPoints, stepTarget);
    const delta   = stepHandle && instance.params.points?.[h]
      ? handleCanvasDelta(figure.layers[index], stepHandle, instance.params.points[h]) : null;
    const stopped = followOrStop(tabId, index, weldSnapshot, stepStart, Number.isInteger(h) ? h : null, delta);
    if (stopped) showWeldNotice(stopped);
  };
  // 2026-12-04: while a handle is dragged, the alignment grid pulls it onto
  // a line or intersection, unless something it would weld to is nearer
  // at hand (a template under the grid stays reachable). The grid's own
  // origin does not snap.
  // TP3: a template's points come before the grid: a handle near a guide
  // or weld template jumps to its nearest point (snapToTemplates).
  // 20 December (worklist item 16): it also notes where the handle would weld if released now,
  // so the figure's redraw rings that spot (tabState.weldRing, drawWeldRing in figureWeldMarks.js).
  // Shift held (free): nothing snaps, but the ring is still noted, since a release there still welds.
  instance.snapPoint = (h, at, { free = false } = {}) => {
    const tabState = uiState.figures.tabs[tabId];
    tabState.weldRing = null;
    if (instance.alignmentGrid) return at;
    if (free) {
      tabState.weldRing = weldTargetSpot(tabId, index, h, at);
      return at;
    }
    // TP12: a handle welded to a frame stays on the frame (figureFrameSlide.js).
    const slide = frameSlideAt(tabState, index, h, at);
    instance.frameSlide = slide;
    if (slide) return { x: slide.x, y: slide.y };
    tabState.weldRing = weldTargetSpot(tabId, index, h, at);
    if (hasWeldTargetNear(tabId, index, h, at)) return at;
    const onTemplate = snapToTemplates(uiState.figures.tabs[tabId], index, at);
    if (onTemplate) return onTemplate;
    return snapToAlignmentGrid(uiState.figures.tabs[tabId], at);
  };
  // Phase 8 next pass: a handle dropped on another handle welds there.
  // (Holding Alt on release no longer stops the weld: removed 20 December.)
  instance.onRelease = (h) => {
    const tabState  = uiState.figures.tabs[tabId];
    const hadRing   = !!tabState.weldRing;
    tabState.weldRing = null;                        // the drag is over: no ring
    const result = weldHandleDrop(tabId, index, h);
    if (hadRing && !result) redrawFigure(tabId);     // a drop that welded nothing redraws nothing: take the ring off
    if (result) { showWeldNotice(result.message); chainAfterWeld(tabId, index); }   // Chain Steps: the dropped layer takes the Steps of the layer it joins
  };

} // end wireInstance


/* ============================================================
   rebuildInstances(tabId)
   ------------------------------------------------------------
   For a figure that was read from a file (Phase 10): makes one live
   object per saved layer, in the same order, the way insertLayer()
   makes one. The layer's params object IS the instance's params (as
   in insertLayer). A deleted layer gets an object too, so the two
   arrays stay in step; nothing draws it.
   ============================================================ */
export function rebuildInstances(tabId) {

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState?.figure) throw new Error("Missing Figure editor for " + tabId);
  const figure   = tabState.figure;
  tabState.instances = [];
  registerTemplates();      // a saved figure may hold guide layers
  registerArtifacts();      // or template artifacts

  figure.layers.forEach((layer, index) => {
    // A container holds a whole figure, not a registry object (17 December): it gets a stand-in instance.
    if (layer.kind === "container") { tabState.instances.push(containerStub(layer)); return; }
    const entry = window.drawRegistry?.[layer.id];
    if (!entry) throw new Error("Saved figure uses \"" + layer.id + "\", which is not in the draw registry.");

    const instance    = Object.create(entry);
    instance.params   = layer.params;
    instance.elements = null;
    instance.init();
    if (!layer.transform) layer.transform = newTransform();
    wireInstance(tabId, instance, layer, index);
    tabState.instances.push(instance);
  });

} // end rebuildInstances


/* ------------------------------------------------------------
   offsetParams(params, d)
   Shifts whatever positions a registry object keeps: its points,
   midpoint, center or start. Objects with none of these are
   not moved.

   Registry objects are not uniform about where they keep their
   positions, so this tries the four common shapes. It moves only
   the handles array (params.points) for a Line or a Parabola; the
   object's own update() then reads the moved handles back into its
   named fields (pt1, line1_pt1 ...) on the next draw.
   ------------------------------------------------------------ */
function offsetParams(params, d) {

  if (Array.isArray(params.points)) {
    for (const pt of params.points) {
      if (typeof pt.x === "number") { pt.x += d; pt.y += d; }
    }
  }
  if (params.midpoint && typeof params.midpoint.x === "number") {
    params.midpoint.x += d;
    params.midpoint.y += d;
  }
  // A centre kept beside the handles (the circle guide, the circle /
  // ellipse artifact) moves with them, or update() would read the shifted
  // centre handle as a drag and move the other handles a second time.
  if (params.center && typeof params.center.x === "number") {
    params.center.x += d;
    params.center.y += d;
  }
  // "kx in params" asks whether params has a field named kx at all.
  for (const [kx, ky] of [["centerX", "centerY"], ["startX", "startY"]]) {
    if (kx in params && ky in params) {
      params[kx] += d;
      params[ky] += d;
    }
  }

} // end offsetParams


/* ============================================================
   selectLayer(tabId, index)
   ------------------------------------------------------------
   Makes a layer active (a click on its number in the strip).
   ============================================================ */
export function selectLayer(tabId, index) {
  debugLog(() => `select layer ${index} in ${tabId}`);

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState) return;

  const figure = tabState.figure;
  figure.activeLayer = index;
  tabState.selectedPoint = null;   // only the active layer's points can be selected
  tabState.centroidSelected = false;
  // A plain choice ends a set of layers (TP1, Ctrl+click); a catalog
  // template's layers are chosen together (TP6), so its box acts on all.
  // The wedges of a break apart are chosen one at a time while their group is open in the strip; with it closed,
  // the group's row chooses all of them (item 38, 22 December).
  const layer = figure.layers[index];
  const alone = layer && layer.wedge;      // item 42: a wedge's own row chooses it alone; the group row chooses all
  tabState.groupLayers = alone ? [] : groupOf(figure, index).filter((i) => i !== index);
  // A break apart's pieces (Inverse Star, polygons): with the breakup closed in the strip its row chooses every piece;
  // opened, a piece chooses its own wedge (its group), as above.
  if (layer && layer.breakup && !layer.wedge && !(tabState.openBreakups || []).includes(layer.breakup)) {
    tabState.groupLayers = figure.layers.map((l, i) => i).filter((i) => i !== index && figure.layers[i].breakup === layer.breakup && !figure.layers[i].deleted);
  }

  // drawOrder is not changed: redrawFigure() draws the active layer on top
  // (a view change).

  renderLayerPanel(tabId);
  redrawFigure(tabId);

} // end selectLayer


/* ============================================================
   chooseWedgeGroup(tabId, group)   (item 42, 22 December)
   ------------------------------------------------------------
   The group row of a wedge family was pressed: the family's first wedge becomes the chosen layer and every other
   wedge joins the chosen set, so the box, the sliders and the keys reach all of them together.
   ============================================================ */
export function chooseWedgeGroup(tabId, group) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState.figure;
  const members  = figure.layers.map((l, i) => i).filter((i) => figure.layers[i].wedge && figure.layers[i].group === group && !figure.layers[i].deleted);
  if (!members.length) return;
  selectLayer(tabId, members[0]);
  tabState.groupLayers = members.slice(1);
  renderLayerPanel(tabId);
  redrawFigure(tabId);
} // end chooseWedgeGroup


/* ============================================================
   leaveWedgeGroup(tabId, index)   (item 143, 26 December)
   ------------------------------------------------------------
   The wedge takes a group of its own, so the group row's Slide and its other settings no longer reach it. Its own
   Slide, Steps, Color and Line width still work. The other wedges and the group row stay as they are. One undo step.
   Returns true when the wedge left; false when it is not a wedge or is alone in its group already.
   ============================================================ */
export function leaveWedgeGroup(tabId, index) {
  const tabState = uiState.figures.tabs[tabId];
  const figure   = tabState?.figure;
  const layer    = figure?.layers[index];
  if (!layer || !layer.wedge || layer.deleted) return false;
  const family = figure.layers.filter((l) => l.wedge && l.group === layer.group && !l.deleted);
  if (family.length < 2) return false;
  rememberForUndo(tabId);
  layer.group = 1 + Math.max(0, ...figure.layers.map((l) => l.group || 0));
  tabState.groupLayers = (tabState.groupLayers || []).filter((i) => i !== index);
  selectLayer(tabId, index);   // the wedge alone is chosen; the strip and the sliders are rebuilt
  return true;
} // end leaveWedgeGroup


/* ============================================================
   duplicateLayer(tabId)  (Build 503; for a set of layers 21 December)
   ------------------------------------------------------------
   Copies the chosen layer, or, while a set of layers is chosen
   (Ctrl+click on layer numbers, tabState.groupLayers), every layer of
   the set, as new layers on top, each moved down and right by the
   insert step so it can be seen. A copy is a layer of its own: not in
   the original's group, not locked, and named "<name> copy". Its own
   green points come with it. Welds do not come with a copy, not even
   between copies. Locked and hidden layers (the chosen one too) are not
   duplicated, and a note says which. A copied wedge is a layer of its own, in no group.
   A template never joins a set. The copies become the chosen set, and
   the whole is one undo step.
   ============================================================ */
export function duplicateLayer(tabId) {
  const ts = uiState.figures.tabs[tabId];
  const figure = ts.figure;
  const chosen = figure.layers[figure.activeLayer];
  if (!chosen || chosen.deleted) return;

  // The layers asked for: the chosen one first, then the set in layer order.
  const asked = [figure.activeLayer, ...layersOfSet(ts)];

  // Which of them can be copied, and why the others cannot.
  const toCopy = [];
  const refused = [];
  for (const index of asked) {
    const layer = figure.layers[index];
    const why = [];
    if (layer.locked) why.push("locked");
    if (!layer.visible) why.push("hidden");
    if (why.length === 0) toCopy.push(index);
    else refused.push("layer " + layerLabel(figure, index) + " " + layerName(figure, index) + " is " + why.join(" and "));
  }

  if (toCopy.length === 0) {
    showNotice("Nothing was duplicated. " + refused.join("; ").replace(/^./, (letter) => letter.toUpperCase()) + ".", "news");
    return;
  }

  rememberForUndo(tabId);
  const copies = [];
  for (const index of toCopy) {
    copies.push(copyOneLayer(figure, index));
  }

  rebuildInstances(tabId);
  selectLayer(tabId, copies[0]);
  ts.groupLayers = copies.slice(1);                   // the copies are the chosen set
  ts.centroidSelected = ts.groupLayers.length > 0;    // a set shows its box at once
  renderLayerPanel(tabId);
  redrawFigure(tabId);
  if (refused.length > 0) showNotice("Not duplicated: " + refused.join("; ") + ".", "news");     // no Tick: it goes with the next action
} // end duplicateLayer


/* layersOfSet(ts): the layers added to the chosen one with Ctrl+click, in layer order, leaving out a
   template (it never joins a set) and a deleted layer. Empty when no set is chosen. */
export function layersOfSet(ts) {
  const figure = ts.figure;
  return [...new Set(ts.groupLayers || [])]
    .filter((index) => index !== figure.activeLayer)
    .filter((index) => figure.layers[index] && !figure.layers[index].deleted && !isTemplateLayer(figure.layers[index]))
    .sort((a, b) => a - b);
} // end layersOfSet


/* copyOneLayer(figure, index): the copy of layer index, pushed on top of the figure with its own
   green points; returns the new layer's number. */
function copyOneLayer(figure, index) {
  const layer = figure.layers[index];
  const copy = structuredClone(layer);
  const newIndex = figure.layers.length;
  copy.lid = "L" + (newIndex + 1);
  copy.name = (layer.name || layer.figure?.name || layer.params?.title || layer.id) + " copy";
  copy.color = LAYER_COLORS[newIndex % LAYER_COLORS.length];
  copy.locked = false;
  copy.visible = true;
  delete copy.group;
  delete copy.breakup;
  delete copy.groupName;
  if (isTemplateLayer(copy)) copy.letter = nextTemplateLetter(figure);
  copy.transform = translateTransform(copy.transform, INSERT_STEP(), INSERT_STEP());
  figure.layers.push(copy);
  figure.drawOrder.unshift(newIndex);
  // The layer's own points are copied too (not box magic points, which the copy makes for itself).
  for (const p of [...figure.points]) {
    if (p.layer === index && !p.magicDiv) {
      figure.points.push({ ...structuredClone(p), layer: newIndex, n: figure.nextPoint++ });
    }
  }
  return newIndex;
} // end copyOneLayer

/* ============================================================
   deleteLayer(tabId)
   ------------------------------------------------------------
   Deletes the active layer. Layer numbers never change, so the entry
   stays in figure.layers marked deleted (and hidden), and leaves
   figure.drawOrder, the strip and every drawing. Its points are
   deleted; deletePoint takes each out of its weld. A weld whose
   members were all on this layer disappears with it; a weld that also
   reaches other layers keeps its other members, unless that leaves
   fewer than two, in which case it is dropped too (removeFromWeld).
   Returns true when a layer was deleted.
   ============================================================ */
export function deleteLayer(tabId) {
  const current = uiState.figures.tabs[tabId]?.figure;
  if (current?.layers[current.activeLayer]?.locked) return;
  debugLog(() => `delete active layer in ${tabId}`);

  const ts = uiState.figures.tabs[tabId];
  const figure = ts?.figure;
  if (!figure || figure.activeLayer < 0) return false;

  const index = figure.activeLayer;
  rememberForUndo(tabId);

  // A catalog template goes as a whole: all of its layers (TP6).
  const doomed = figure.layers[index].wedge ? wedgeSet(ts, index)
    : figure.layers[index].breakup ? [...new Set([...groupOf(figure, index), index, ...(ts.groupLayers || []).filter((i) => figure.layers[i]?.breakup === figure.layers[index].breakup)])]
    : groupOf(figure, index);   // a wedge goes alone unless its group is chosen
  for (const li of doomed) {
    // Collect the numbers first: deletePoint changes figure.points.
    const numbers = figure.points.filter((p) => p.layer === li).map((p) => p.n);
    for (const n of numbers) deletePoint(figure, n);
    figure.layers[li].deleted = true;
    figure.layers[li].visible = false;
    figure.drawOrder = figure.drawOrder.filter((i) => i !== li);
  }

  // Next layer down the stack becomes active (the top one if none is below).
  const next = figure.drawOrder.find((i) => figure.layers[i].visible) ?? figure.drawOrder[0];
  figure.activeLayer  = next === undefined ? -1 : next;
  ts.selectedPoint    = null;
  ts.centroidSelected = false;

  renderLayerPanel(tabId);
  redrawFigure(tabId);
  return true;

} // end deleteLayer


/* ============================================================
   setLayerVisible(tabId, index, visible)
   ------------------------------------------------------------
   The Show checkbox in the caption bar. Hiding is for editing only:
   Show All and the final drawing still include hidden layers.
   ============================================================ */
export function setLayerVisible(tabId, index, visible) {
  debugLog(() => `layer ${index} visible ${visible} in ${tabId}`);

  const tabState = uiState.figures.tabs[tabId];
  if (!tabState) return;

  const figure = tabState.figure;
  rememberForUndo(tabId);
  figure.layers[index].visible = !!visible;
  tabState.centroidSelected = false;

  // A hidden layer has nothing to edit, so hiding the active layer makes the
  // next visible layer down the stack active (or, if none is below, any
  // visible layer). The stacking itself is left alone (unlike selectLayer,
  // which moves the layer to the front).
  // "a ?? b" gives b only when a is null or undefined (unlike "||", which
  // would also skip a layer index of 0).
  if (!visible && index === figure.activeLayer) {
    const order = figure.drawOrder;
    const isVisible = (i) => figure.layers[i].visible;
    const next  = order.slice(order.indexOf(index) + 1).find(isVisible) ?? order.find(isVisible);
    if (next !== undefined) {
      figure.activeLayer = next;
      tabState.selectedPoint = null;
    }
  }

  renderLayerPanel(tabId);
  redrawFigure(tabId);

} // end setLayerVisible


/* ------------------------------------------------------------
   Layer switches (20 December). The layer menu (figureLayerMenu.js)
   and the marks in the layer strip (figureLayerPanel.js) both use
   these, so each switch is written once. Each is one undo step.
   ------------------------------------------------------------ */

/* toggleLayerLocked: a locked layer cannot be edited, chosen for its handles or moved by welds. */
export function toggleLayerLocked(tabId, index) {
  const tabState = uiState.figures.tabs[tabId];
  const layer = tabState?.figure?.layers[index];
  if (!layer) return;
  rememberForUndo(tabId);
  layer.locked = !layer.locked;
  tabState.groupLayers = [];
  tabState.selectedPoint = null;
  renderLayerPanel(tabId);
  redrawFigure(tabId);
} // end toggleLayerLocked


/* toggleLayerSealed: a sealed template's shape is fixed; it moves only by its own sliders.
   Only a template can be sealed or unsealed (16 December). */
export function toggleLayerSealed(tabId, index) {
  const tabState = uiState.figures.tabs[tabId];
  const layer = tabState?.figure?.layers[index];
  if (!layer || !isTemplateLayer(layer)) return;
  rememberForUndo(tabId);
  layer.sealed = !layer.sealed;
  debugLog(() => `seal: layer ${index} ${layer.sealed ? "sealed" : "unsealed"} (${layer.role || layer.kind || layer.id})`);
  redrawFigure(tabId);
  renderLayerPanel(tabId);      // swaps the sliders and the handle arming (17 December)
} // end toggleLayerSealed


/* toggleLayerInOutput: whether a stitch layer's nails go into the nail image. Guides and
   templates never go in, so they are not switched. */
export function toggleLayerInOutput(tabId, index) {
  const tabState = uiState.figures.tabs[tabId];
  const layer = tabState?.figure?.layers[index];
  if (!layer || isTemplateLayer(layer)) return;
  rememberForUndo(tabId);
  layer.includeInOutput = layer.includeInOutput === false;
  renderLayerPanel(tabId);
  redrawFigure(tabId);
} // end toggleLayerInOutput

/* convertRectangleToPolygon(tabId, index)
   18 December (one-way): a rectangle whose Rectangular box is unticked becomes a polygon with its four
   corners. Same corners, same layer number. It cannot go back to a rectangle.
   21 December: its Regular box starts unticked, since the point of unticking Rect. is to drag one corner on
   its own (a ticked Regular would move the whole polygon by a corner drag).
   Returns true if the layer was converted. */
export function convertRectangleToPolygon(tabId, index) {
  const tabState = uiState.figures.tabs[tabId];
  const layer = tabState?.figure?.layers?.[index];
  if (!layer || layer.id !== "rectangle") return false;
  const old = layer.params;
  layer.id = "polygon";
  // The polygon's other settings (outline, stitch, skip, factor) come from StringThing's defaults, as every
  // object's do (withStringThingDefaults, classes/classes.js). Without them the converted polygon drew nothing.
  layer.params = withStringThingDefaults({ points: structuredClone(old.points), sides: 4, steps: old.steps * 4,   // a polygon counts steps in all, a rectangle per side
                   color: old.color, lineWidth: old.lineWidth, rectangular: false, square: old.square === true,   // the two boxes stay, greyed out
                   regular: false },
                   window.drawRegistry_polygon.controls);
  rebuildInstances(tabId);
  return true;
} // end convertRectangleToPolygon

// end figureLayers.js


