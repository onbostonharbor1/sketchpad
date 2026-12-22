# Sketchpad phases

Barry's numbered list is the authority. It replaces the older "slice" numbering in the spec doc.
Do one phase at a time. After each, stop and wait for him to review, play with it and say go.

| Phase | What | Status |
|---|---|---|
| 1 | Tests and safe fixes | Done, merged |
| 2 | Hygiene | Done, merged |
| 3 | Help and script viewing (the Notes popup only) | Done, merged |
| 4 | Draw prerequisites: final flag, `drawLine` routing | Done, merged |
| 5 | Figures shell: Create Figure, Untitled N subtabs, caption menu | Done, merged |
| 6a | Insert objects (see below) | Done, merged |
| 6b | Points mode: click-to-place discs (anchored or free) on the active layer, global `nextPoint`, Points Mode checkbox, final display in points mode, a "Hit radius" subcommand (default 5 px) for tuning. Model below | Done, merged |
| 6c | Layer colors: each layer has a color, shown on its number in the strip and changeable there; that layer's numbered points are drawn as circled numbers in the same color. Retire the old coded-number display (printCircNum and `drawState.ctr`), which only existed to name join points when numbers were coded by hand | Done, merged |
| 7 | Handle and drag: arrow-key nudging, 1 px, 10 px with Shift, of the object's own handles. (The "nudge a number label" part is dropped: discs have no visible numbers.) | Done, merged |
| 7b | Centroid and bounding box: every object has a visible centroid. Drag the centroid to move the object anywhere. Selecting a centroid shows a bounding box; grabbing the handle on the box rotates the object about the centroid | Done, merged |
| 7c | Break apart an object into its pieces (own phase: it changes existing drawing code). A composite object, such as a polygon of stitched parabolas, is replaced by separate layers (Lines, Parabolas) that can be moved, welded and deleted on their own. Needs a `decompose()` on each object that supports it. Barry's route: redo the drawing commands so they can produce their objects as separate segments, and break apart uses that | Done, merged |
| 7d | `infrastructure()` for every array-built object, then the node-ring objects (see "Phase 7d") | Done, merged |
| 8 | Welds (see "Phase 8 spec" and "Phase 8 as built"). Two bugs found in real use and fixed the same day | Done, merged into `claude1` 2026-10-27 |
| Batch 1 (branch `claude/batch-1`, from sweep-1) | Barry's answered items done without a hold between them: tab-activation cleanup (unused last-tab write and dead commented code removed; a launch intent now runs inside the switch that asked for it), Cycloid radius recheck (works; test added), **Delete layer** (Figures caption menu; layer keeps its number, marked `deleted`; its discs go; a weld keeps its members on other layers and is dropped when fewer than two remain; asks first, no undo). **Instrumentation** (`ui/instrument.js`): off by default; "Record timings", "Show timings" and "Clear timings" in Utilities > Commands, or `?instrument` on the address to record from start-up. It times tab switches, manifest loads, file requests and Node service calls, and lists the slowest first. Already built before this batch: Utilities redisplay (restore redraws the last result) and the hit radius (Figures caption menu item, global in `uiState.figures.hitRadius`) | Built; for Barry's review |
| 8, next pass | A handle dropped on another handle welds (see "Phase 8, next pass" and "as built") | Built on `claude/phase-8-next-on-sweep`, merged into `claude/batch-1` |
| 8b | Magic points: more candidate kinds (midpoints, tops of loops, cusps), needed as weld targets and for parametric objects | Built on `claude/v1-finish` (middles, crossings, lobe tips, cusps; Parametrics got infrastructure) |
| 9 | Print aids: scale bar; minimum nail-spacing check (needs nail size and highlight-vs-list answers from Barry) | Built on `claude/v1-finish` with guesses G-1 to G-3, G-13 to G-16: print size, nail size, spacing highlight and count, true-size template with calibration line and tiling |
| 10 | Save and recovery (Save As, category and manifest creation, reload) | Built on `claude/batch-1` (see "Phase 10 as built") |
| 11 | Figure follow-ups: now "finish Break apart" | Pursuit (temp) done on `claude/pursuit-breakapart`; Barry 3 Dec: no others needed |
| 12 | Thumbnails (the Insert list becomes icons with a larger preview on mouseover) | Built on `claude/v1-finish` (Insert... panel; the list stays) |
| 13 | Sweep tool | Built on `claude/v1-finish` as guessed (G-6): Draw > Sweep a setting, a grid of pictures over one setting |
| 14 | Filesystem boundary refactor (C3) | Eliminated (Barry, 3 Dec) |
| 15 | Investigate redoing the older tabs' command and caption code with `ui/figures/figuresCommands.js` as the pattern (Barry, 2026-10-27: it reads cleaner than the others). Investigate and report first; rebuild only after he decides | Built on `claude/phase-15-menus` (Barry, 3 Dec: he prefers consistency) |

| T1 | Tier A step 1: shapers (point-array operations) and connectors (ways of stitching) as pure functions; `drawPairs`; tests | Built on `claude/tier-a` |
| T2 | Tier A step 2: stepping view on the Draw tab (Step through the drawing) | Built on `claude/tier-a` |
| T3 | Tier A step 3: error checklist (Tick in the bar, Home > Errors), Home > Notes | Built on `claude/tier-a` |
| T4 | Tier A, 4 Nov: Codespaces, Home > Checklist, Show all and Purge, inches and one-sheet SVG, clipping, Sweep over two settings, regression views, function dictionary, intersections mark, controls by name, layer on top. Deferred items were in the Tier A document, since deleted. | Built on `claude/tier-a` |
| T7 | Stepping in Figures; fast tunable intersections; time limit on drawings | Built on `claude/tier-a` |
| T6 | Curve library (9 curves) and shape palette (rectangle, polygon, ellipse) | Built on `claude/tier-a` |
| T5 | Home > Help (Design, Reflections, Build Documents), lists from the folders (manifests are notes only), comment sweep | Built on `claude/tier-a` |
| A1 | Scaffold artifacts: templates that other layers weld to by being dropped on them (see "Phase A1: scaffold artifacts") | Built 2026-12-03 on `claude1`; hand checks in Home > To Do section 22; docs and help deferred |
| A2 | Templates: Parabola button joins its corner; alignment grid guide with snapping (Shift drags freely); Flatten into artifact (one shape from a figure, four corners reshape it; `flatArtifact`, files in `utilities/artifacts/flat/`) | Built 2026-12-04 on `claude1`; hand checks in Home > To Do section 23; docs and help deferred |
| A3 | 4 December batch: S15 node spacing (Spacing, Closest at), S19 side panels above the canvas, S20 Keep this layer on top removed, S21 reading places (keepScroll), S22 points-mode click welds and joins, S23 greyed caption buttons look greyed, S24 picture cards scroll after about six rows, S25 hint scripts in an overlay, S26 grouped Insert Object menu, S27 Curve artifact; To Do regrouped; docs, tutorials (23 new) and CLAUDE.md revised | Built 2026-12-04 on `claude/batch-dec4`, waiting for review and fast-forward into `claude1` |
| A4 | Figures interaction redo, undo first: points mode goes; green points on nails; right-click welds at crossings; weld points slide along lines; any layer can be grabbed; templates attach by right-click (see "Phase A4") | Built 2026-12-06 on `claude/figures-redo` (on top of `claude/batch-dec4`); hand checks in Home > To Do section 5 and home/checklist.md, section 9; docs and tutorials revised |
| A5 | 6 December batch (built while Barry was away): S37 bend before refusing a weld (the arm's free end moves so a second weld between two layers can be made, slid and dragged); S36 larger plus; S33 objects with no lines checked; S28 Spacing and Closest at for every curve and shape; S32 part 1, Chords in Ellipse Taper smooth; S31 Show Script on every caption menu (Notes keeps Open in VS Code); S35 Made: line in Save as Pattern scripts; S34 undo in Draw and scripts through one shared `ui/undo.js` | Built 2026-12-06 on `claude/figures-redo`; hand checks in To Do sections 2, 4, 5 and 8, steps in `home/checklist.md, section 9`; help and tutorials wait |
| A6 | 7 December batch, the items Barry raised: S40 grid dimmed less; S38 the Line's own points, Size and Turn; S42 points on Circular Parabola, its Multi, Chords in Ellipse and Pursuit; S41 resize a layer by a box corner (scale in the transform); S39 join two points of one object; S13 show/hide in uiState through ui/visibility.js; S14 #categories and #drawControls declared in index.html; S10 one restore convention, dead save() hooks removed | Built 2026-12-07 on `claude/figures-redo`; hand checks in To Do sections 2 and 5, steps in `home/checklist.md, section 9`; help and tutorials wait |

## Remaining (decided with Barry, 3 December 2026)

1. Undo / redo (now the first part of Phase A4).
2. Templates phase: alignment grids (built 2026-12-04, A2), alignment marks, scaffolding with one-way attachment and release,
   asset manager, and whether an object placed on a template follows it when the template moves. (A4 redoes how
   templates attach.)
3. Review of near-neighbour nails before output.
4. Badges, as a Home category.
5. Incorporate pursuit into the draw registry.

The weld corner split (checklist W1) is fixed on `claude/todo-and-weld`.

Dropped: crash recovery, tags, Ideabook rewiring, magic points near the cursor, restructuring / engine hooks, message
dispatcher, CSS !important pass, a separate drawing pass, the filesystem boundary refactor.

Barry's "Deferred" and "Dropped" lists belong here too. Paste them in from his original list; they are not
reproduced above.

## Phase A4: Figures interaction redo (Barry, 2026-12-05)

Barry: "Every time I play with figures, it feels awkward. I think the best approach is to throw out the interaction
model and create something different from scratch. We will substantially redo templates." How objects are placed on
the canvas does not change, and neither does the layer model. Points mode mostly goes. One phase, undo first. Nothing
here was built until Barry's go on 6 December; see "A4 as built" at the end of this section.

Words used below:
- **Nail**: one of the evenly spaced points of an infrastructure line, where stitch lines end and a nail goes in.
- **Green point**: a marker on a nail. It is only a marker: it adds nothing to the template.
- **Weld point**: a place where lines of two or more layers are welded.
- **Top**: the top layer as drawn. That is the chosen layer if it is one of the layers concerned, otherwise the
  highest in `drawOrder`.

### 1. Undo (first)

This is built as the 27 October proposal (Home > Help > Design > Design Notes > Undo in Figures). Phase 10's
`rebuildInstances` is the rebuild path the proposal asked for.
- Before each action, take one copy of the figure. `structuredClone` works because the figure is plain data, the
  same data the file holds. Undo puts the copy back and rebuilds the drawing objects the way Open does. No action has
  to know how to reverse itself.
- Each action is one step:
  - a drag, taken on its first movement (a click that moves nothing is no step);
  - a slider slide, taken on its first movement (the proposal said on release, but by then the figure has already
    changed);
  - a run of arrow-key presses on one thing;
  - Insert, Delete layer, Break apart, Flatten, a template, a color, Hide and Show, a weld, a green point, a Delete.
- Keys: Ctrl+Z undoes; Ctrl+Y and Ctrl+Shift+Z redo. They are left to the browser while you type in a text box.
  Undo and Redo also go in the Figures caption menu, greyed when there is nothing to undo or redo.
- Each figure subtab has one stack, kept in its tabState and not saved with the figure, 50 steps deep:
  - a new action after an undo clears redo;
  - opening a figure starts a fresh stack;
  - Save is not undone.
- Undo clears selections, since the thing selected may be gone.
- This covers Figures only. Draw's sliders could get the same later.

### 2. Points mode goes

The Points Mode checkbox goes, along with the tools greyed while it was on, the offset cursor, free discs, placing
discs, and disc numbering. Everything below happens in normal mode. Final and the Snagit image are unchanged: they
draw every layer's nails, and green points and weld marks never print.

### 3. Any layer can be grabbed

- Pressing a handle, a green point or a weld point on any visible layer makes that layer the chosen one: it is drawn
  on top and its sliders show. The drag carries on in the same motion.
- The chosen layer's handles are red, as now. Other visible layers' handles show as pale red rings, so you can see
  what there is to grab.
- Where two things overlap without being welded, the top one wins.
- Nothing on a hidden layer can be clicked or grabbed.
- The centroid and the rotate box stay with the chosen layer.

### 4. Green points

- A click on a nail of any visible layer marks it with a green point, and that layer becomes the chosen one. A green
  point looks like a handle, but green.
- A click on a handle selects the handle, as now. Ends need no green point, since they are weld points already.
- While the mouse is over a nail, the small plus shows where a click will land. Nails are often 15 px apart, so this
  tells you which one you will get.
- A click on a green point selects it, shown by a black ring as on a selected handle. Delete removes it. Deleting
  always takes the Delete key: no click deletes anything.
- Dragging a green point moves it along its line, nail to nail. The small plus shows the nail it will land on.
  Points off a line are gone ("abandoned for now").
- The arrow keys step a selected green point to the neighbouring nail that lies in that arrow's direction; with
  Shift, 10 nails. Handles keep their 1 px nudge (10 px with Shift).
- If its line's step count changes, a green point keeps its fraction along the line (today's rule, so a middle point
  stays in the middle). It may then sit between nails until it is next dragged or stepped.

### 5. Crossings

Where lines of different layers cross, a light mark shows in normal mode. It is the purple ring with a cross that
points mode uses now. Marks are worked out on each redraw, as now.

### 6. Welding by right-click

- Right-click where lines of two or more layers come within the hit radius of the click:
  - the top layer's nail nearest the click is the weld point, which may be a little off from where you clicked;
  - the top layer stays put;
  - each other layer comes to it, so that its nail nearest the weld point lands exactly on it.
- The exception: a template (scaffold) always stays, so things come to the frame, not the frame to them.
- The others come by the follow rule (section 8). A layer whose nail is one of its own handles moves just that
  handle. Any other layer shifts whole. At a plain crossing both nails are mid-line, so the second object shifts.
- A weld can hold any number of layers. Right-clicking a weld point where another layer's line passes adds that
  layer. Right-clicking a green point where another layer's line passes makes it a weld point.
- Right-click never deletes. If only one line is within reach, a right-click does nothing except show a short
  caption message. The browser's own menu is suppressed over the canvas.
- Lines of the same layer are not welded by right-click, since a layer cannot shift onto itself. A Parabola's own
  corner stays tied, as now.

### 7. Weld points

- A weld point is shown by the disc, dark with a white edge, red when its members no longer meet. The small plus is
  now only the drag indicator.
- A click selects a weld point. Delete removes the weld and its marks; nothing moves.
- Dragging a weld point where any member sits mid-line:
  - the point travels along a line, nail to nail, with the plus showing where it will land;
  - the line is the one whose direction at that point best matches the way you drag. It is decided after the first
    few pixels (the 4 px click slop) and kept until you let go ("self evident");
  - the layer that owns that line does not move. Every other member follows by the follow rule.
- Dragging a weld point where every member is at its own handle (an end-to-end join): the point is free. It moves
  anywhere and every handle in it follows, reshaping each object, as now. The alignment grid snaps this kind of
  drag, and Shift drags freely.
- A press on a handle that is in a weld drags the weld point by the two rules above. Alt-press still pulls the
  handle loose.
- The arrow keys step a selected weld point to the neighbouring nail, choosing the line the same way as a drag.

### 8. The follow rule: one rule everywhere

When a weld point moves, each member layer that has to follow does one of two things:
- if the weld sits at one of its handles, that handle moves, and the object reshapes;
- otherwise the whole layer shifts.

The same rule applies whether a weld point, a green point or a handle was dragged, and when a right-click brings
layers together. Followers cascade through further welds, as now.

This replaces today's three cases. The middle case goes: a weld mid-arm, where that arm has a handle at each end,
used to move both ends. So a Parabola welded mid-arm now shifts whole instead of reshaping.

### 9. Ends are weld points

Dropping a handle on another layer's handle still welds them; Shift drops without welding. Dropping a handle on the
middle of a line no longer welds, on scaffolds too. Right-click to weld.

### 10. Templates

Barry, 2026-12-06: he will respecify templates later. Settled now: scaffolds attach by right-click, like any other
weld. The rest of this section is a placeholder until he does.

- Scaffolds attach by right-click, like any other weld. The auto-weld on dropping onto a scaffold's outline goes.
- Beads stop being a special case. A handle welded part way along a scaffold line is a weld point, and dragging it
  slides along the line by section 7.
- Attach points become nails. Scaffold lines already carry evenly spaced points:
  - 10 per side for Rectangle, Polygon and flattened shapes;
  - the rim points of Circle / Ellipse;
  - Line's divisions, Grid's points and Curve's nails.
- `attachPoints()` goes. The hollow markers stay where they mark nails (Line's divisions, Grid's points, Curve's
  nails). A flattened template's recorded places (ends, corners, crossings) become nails on its lines, so what was
  attachable stays attachable.
- Grid: a handle welded to a grid point that is not a corner slides along its row. Today it moves the whole grid;
  the new behaviour follows from section 7.
- Guides (grey lines to draw against, and the alignment grid) cannot be welded to, as now.

### 11. What goes

- Points mode, including:
  - the points-mode click weld (S22: `weldByClick`, `moveDiscOnto`, built 4 December);
  - right-click toggling (`toggleWeldAt`) and right-click unwelding (`removeWeldAtMark`).
- Phase 8b's magic points as places to mark or weld. Middles, lobe tips and cusps that are not nails can no longer be
  used, since points are now nails only. The crossing finder stays, for the crossing marks. Deferred (Barry,
  2026-12-06): he expects green points to become magic points, with the parametrics To Do item (S2).
- Beads (`slideBead`, the `slide` field), automatic scaffold discs (`auto`, `dropUnweldedAutoDiscs`),
  `scaffoldTarget`, `discOnScaffold`, and the attach markers that do not sit on nails (Rectangle's and Polygon's
  corners, which are handles anyway).
- The middle case of the follow rule.
- The one saved figure, `figures/test/archive/two parabs.json`, with its thumbnail (Barry: "Just delete the existing
  figure."). Deleted 2026-12-06, ahead of the phase. There is no converter: Open drops point kinds it no longer knows.

### 12. Data

The figure stays plain data, and the format only gains fields. Points keep their `n`, since welds refer to them by
it. Two kinds are still made:
- `anchored`: a green point, or a weld member on a line;
- `handle`: a weld member at a handle.

`free` points are no longer made. `figure.welds` is unchanged. The file-format note (FIGURE_FORMAT_V1.md, since deleted) is not to be updated: figureModel.js lists every field.

### 13. Code, roughly

- New:
  - `ui/figures/figureUndo.js`: the stacks;
  - `ui/figures/figureNails.js`: a line's nails, the nail nearest a place, and the neighbouring nail in a
    direction.
- `figurePointer.js` is rewritten as the normal-mode pointer: clicks, right-click, dragging green and weld points,
  Delete, and the arrow keys.
- `interactor.js` gets:
  - a way to start a drag on a given handle, so one press can switch layers and drag;
  - one selection at a time across handles and points.
- `figureWelds.js`, `figureWeldMove.js`, `figurePoints.js`, `figureMagic.js` and `figureWeldMarks.js` lose the
  removals above and gain the weld disc, the drag plus, right-click joining and the single follow rule.
- `figuresNav.js`, `figureDraw.js`, `alignmentGrid.js`, `figureCentroid.js`, `figureLayerMenu.js`, `figuresSave.js`
  and `ui/thumbnailMaker.js` lose their points-mode references.
- Scaffold artifacts lose `attachPoints()`. In `flatArtifact`, the recorded places become nails.

### 14. Tests and checks

- New stages `tests/stages/undo.mjs` and `tests/stages/interaction.mjs`, written from this note:
  - every action is undone and redone back to the same figure;
  - green points: mark, select, delete, drag, arrow keys;
  - right-click joining: which layer stays, a three-layer weld;
  - weld drag along a line, with the line chosen by direction; end-to-end drag; the follow rule;
  - grabbing any layer; crossing marks; templates attached by right-click.
- `tabSwitch.mjs` has about 15 points-mode checks. The A1, A2 and A3 stages lean on auto-weld, beads and the
  points-mode click. All of these are rewritten or removed along with the code.
- Regression is unaffected: it draws Draw objects, patterns and gallery scripts, not figures.
- To Do: the points-mode lines go. New lines are added for the hand checks, with details in
  `home/checklist.md, section 9`.

### 15. Docs, on Barry's word

- Tutorials 3, 7, 14 and 23.
- The Overview's Figures page, and its pointDragging, intersections, curvesShapes and ui_utilities pages.
- The Undo design note, which becomes "as built".
- CLAUDE.md's Figures and Templates paragraphs.

### 16. Calls made in this note (Barry has not ruled on these; each is easy to change)

1. A template always stays put when joining, whatever the drawing order.
2. Other layers' handles show as pale red rings.
3. The small plus shows over a nail before a click, not only while dragging.
4. A green point keeps its fraction when the step count changes, rather than snapping to a nail.
5. The weld disc is dark; it does not take a layer's color.
6. With undo in place, Delete layer no longer asks first.
7. A flattened template's recorded places become nails (waits for Barry's templates respecification).
8. A hold after undo, so it can be tried on Figures as they are now before the interaction changes. Undo is what
   makes the rest safe to play with.

Suggested, for the templates respecification: a Divisions slider on Rectangle, Polygon and Circle / Ellipse, so
the spacing of what can be welded to is his.

### 17. Order

This goes on a branch (`claude/figures-redo`) from `claude1`, after A3 is fast-forwarded in. Undo comes first, then
the hold (call 8), then the interaction and templates.

### A4 as built (2026-12-06)

Barry's answers to the last round (6 December): green points will become magic points later (deferred; "Creation of
magic points" is an After release item); templates will be respecified later, so section 10 is a placeholder; a
two-place weld refuses the move; crossing marks for the chosen layer only; lines lying on top of each other are
theoretical (doing it for real would need point reuse); undo redraws the sliders and does not take back files; "nail"
and "point" mean the same; rings wrap; accidental marks are fine; the caption names a selected weld's layers. Also new:
template layers show as letters, a, b ..., after the numbered layers. Then "Execute" (build all of it, no hold after
undo), and revise the help and tutorials.

Built on `claude/figures-redo`, branched from `claude/batch-dec4` (A3 had not been fast-forwarded yet), in three
commits: undo with the letters, the interaction model with points mode removed, then the tests.

Where it differs from the note, or goes further (each easy to change):
- **Template layers** keep their letter in `layer.letter` (the lowest free one when the layer is made). The strip lists
  numbered layers, then lettered ones; the caption and the layer menu use the letter too (`layerLabel` in
  `figureModel.js`).
- **Right-click needs a nail within 40 px** of the weld point (`NAIL_REACH`, `figureWelds.js`). A plain Line's only
  nails are its ends, so without this a right-click where two Lines cross dragged an end across the canvas.
- **A Parabola corner** reached by a right-click weld brings the corner's other handle into the weld
  (`cornerPartners`), as dropping a handle there always did, so the corner stays whole.
- **A dissolved weld's last point goes too** (`removeFromWeld`): deleting a layer or pulling a handle loose would
  otherwise leave stray green points.
- **An end-to-end join** (every member at a handle) is selected by a click, so Delete removes it, but its arrow keys
  nudge the handle 1 px as for any handle; it does not step along a line.
- **Green point drags choose the layer at the end**: a green point on another layer becomes that layer's when you let
  go, so the panel is not rebuilt mid-drag.
- **The nail image** (Save image for Snagit) always uses the stitch ends. Until A4, a figure with any discs printed only
  its discs; green points are markers, so that rule went.
- **Templates (section 10)**: only what the new model forces. Scaffolds attach by right-click; the auto-weld on dropping
  onto an outline or attach point, beads and the automatic discs are gone. `attachPoints()` and the hollow markers stay
  until Barry respecifies templates; a flattened template's recorded places are not nails yet (call 7 waits).
- **Undo** follows the 27 October proposal with two changes: a slider's step is taken when the mouse or a key goes down
  on the controls (kept only if a change follows), and a refused right-click weld leaves no step (`rememberCopy`). Undo
  keeps the figure's name and category, so a Save As is never undone.
- **Points mode leftovers**: `figure.points` keeps `anchored` and `handle` points only; an older file's `free` points are
  dropped when it is drawn. `figureMagic.js` keeps only the crossing marks.

Files: new `ui/figures/figureUndo.js` and `ui/figures/figureNails.js`; `figurePointer.js` rewritten; `figureWelds.js`,
`figureWeldMove.js`, `figureWeldModel.js`, `figureWeldMarks.js`, `figurePoints.js`, `figureMagic.js` cut down and
extended; `interactor.js` gained `pressInteractor` and `clearInteractorSelection`; points-mode references gone from
the rest.

Tests: new stages `tests/stages/undo.mjs` and `tests/stages/interaction.mjs`; the scaffold, templates and 4 December
stages attach by right-click; in `tests/tabSwitch.mjs` the points-mode stages are gone and the 7b, 7d, 8, delete-layer,
save and nail-image stages use green points, right-click welds and stitch-end nails.

## Phase A1: scaffold artifacts (Barry, 2026-12-03)

Barry: "this is fundamental." Templates come in two kinds. A **guide** is lines only, to draw against (Template... as
now). A **scaffold** is a real object that other layers hold on to: drop a handle on it and it welds; move or reshape
the scaffold and everything attached follows. His example: a bounding box with a parabola welded to each corner;
dragging the box's corners reshapes all four parabolas. Scaffolds are the first **artifacts**: reusable pieces kept
and managed apart from the Draw objects. Real artifact management (making, editing, archiving your own) is later;
this phase is the rudimentary version.

Built on `claude1` directly (Barry, 2026-12-03), with its checklist lines added as it is built.

### Decisions (Barry)

1. Pulls are two-way: dragging an attached handle also moves the scaffold point it holds, which moves everything
   else attached to that point.
2. Rectangle and polygon have free corners: every corner is its own handle, so a rectangle can be pulled into any
   four-sided shape. Their layer controls (size, number of sides) still work.
3. Circle and ellipse are one artifact for now: with its handles and controls a circle is an ellipse with equal
   radii. (Barry is ambivalent; rectangle and polygon stay separate because the difference is too fundamental.
   Either can change later.)
4. Touching the outline is a weld: a handle dropped on a scaffold's outline (not just its corners) welds there.
5. Changing a polygon's number of sides re-forms it as a regular polygon. For now only a warning in the caption
   says so; welds on corners that no longer exist are dropped.
6. Template... in Figures lists two groups: **Guides** (Rectangle, Circle, Ruler, Bounding box, as now) and
   **Artifacts**.
7. Artifacts are built in (registry objects, so saved figures can name them) but stored apart from the Draw
   objects, in `utilities/artifacts/`. They do not appear in Draw's lists, and do not get a Patterns category.
8. Utilities gets an **Artifacts** subtab. Its one category card shows a picture of each artifact; clicking one
   shows it on the canvas with its controls and handles, to try it. Nothing more for now.

### The artifacts (registry names are permanent)

| Registry name | Shown as | Handles | Attach points (drop here: rides that point) | Outline (drop here: rides along it) |
|---|---|---|---|---|
| `scaffoldRectangle` | Rectangle | 4 free corners | the corners | the 4 sides |
| `scaffoldPolygon` | Polygon | every corner, free; centre | the corners | the sides |
| `scaffoldEllipse` | Circle / Ellipse | centre, a horizontal and a vertical radius handle (starts as a circle) | none | the outline |
| `scaffoldLine` | Line | the 2 ends; slider: equal divisions | the ends and the division points | the line |
| `scaffoldGrid` | Grid | 4 free corners; sliders: rows, columns | every grid point | none |

Template... also offers **Bounding box (artifact)**: a `scaffoldRectangle` the size of the chosen layer's box.
Scaffolds use the existing scaffold role: italic number in the strip, shown while working and in Show All, never
in Final or the nail image.

### How attaching works

- **Auto-weld on drop.** Drop any layer's handle within the weld snap radius (Figures Commands, 10 px) of a
  scaffold: on an attach point it snaps there exactly; otherwise on the outline it snaps to the nearest outline
  point. Either way it welds at once. No Points Mode, no discs to place first. (Under the hood each attachment
  is a weld between the handle's disc and a disc anchored on the scaffold, made automatically.)
- **Following.** Dragging a scaffold handle, changing its controls, or moving and turning it (centroid and rotate
  box) moves every attached handle with its point, as welds already do.
- **Two-way.** Dragging an attached handle at a corner moves that corner (corners are handles). Dragging one
  attached to an outline slides it along the outline like a bead on a wire, and the scaffold stays put; to move
  the scaffold, use its own handles. (The bead is a first try: Barry may want to explore circle behaviour.)
  Dragging one attached to a grid point that is not a corner moves the whole grid.
- **Detaching**, since there is no undo: Alt-drag pulls a handle off without welding (and drops onto a scaffold
  without attaching); right-clicking a weld mark in normal mode removes that weld.
- **Markers.** A scaffold's attach points show as small hollow squares, so you can see where things will hold
  before you drop.

### Comes along with it

- The corner-tie bug (Welding walk-through, Walk-through 3): two handles of one layer tied together now travel
  together. Free-cornered scaffolds need the same rule.
- Tests (tab tests: insert each artifact, auto-weld on corner and outline, follow, bead slide, Alt-drag, right-click
  unweld, polygon warning, Utilities > Artifacts list and display, Template... groups, artifacts absent from Draw and
  Patterns; Node: artifacts folder). Checklist lines in a new section. Docs and help wait, as agreed.

### Open, to explore after it is built

- Circle behaviour when dragging an attached handle (bead, or pull the circle).
- Whether rectangle and polygon, or circle and ellipse, should become one artifact each.
- Artifact management proper: making your own (for example from a figure layer), editing, archiving.

## Phase 6b as built

- Left column: Show All, a Points Mode checkbox, Insert Object (6c made Show All a checkbox). Points Mode shows only the layers' points (it
  sets `drawState.final` while the layers draw) and adds click handling from `figurePointer.js`.
- Only the active layer can be changed. A click (press and release without moving) on a disc of the active layer
  selects it (reach is the larger of the hit radius and the 9 px marker). A click within the hit radius of an
  infrastructure point of the active layer makes an anchored disc. A click anywhere else makes a free disc,
  which belongs to the active layer. Delete or Backspace, or "Delete selected point" in the caption menu,
  removes the selected disc. Numbers are never reused. Changing layer or mode clears the selection.
- Anchored discs are not dragged. The object's own handles (red dots) are live on the active layer in both
  modes through the existing interactor. A press that moves is a drag; a press that does not move is a click,
  so a disc can be placed on a handle (an end point). (6c lets free discs be dragged.)
- The selected disc has a thick red rim plus a second red ring just outside it.
- Anchored discs keep their exact fraction along the arm when the step count or the object changes, and ride
  along when a handle is dragged.
- Discs are drawn in both modes, at full strength on every layer, with their numbers inside for now (6c makes
  them unnumbered and colored). The Numbers button is gone.
- Caption menu "Hit radius (N px)..." sets `uiState.figures.hitRadius` (default 5; one value for now, not saved).
- Line and Parabola define `infrastructure()`; other registry objects have none yet, so on them only free points.
- Files: `figurePoints.js` (data, picking, drawing), `figurePointer.js` (mouse, keyboard).

## Phase 6c as built

- Each layer has `color` in its layer data (`figure.layers[i].color`), handed out in turn from `LAYER_COLORS` in
  `figureLayers.js`. The layer's number in the strip sits on a chip in that color. Right-click the chip to pick a
  color (a hidden native color input; Coloris was not used).
- Discs are filled with their layer's color and drawn without numbers. Numbers stay as hidden ids.
- Discs of layers other than the active one are drawn at 50% (`DISC_DIM_ALPHA` in `figurePoints.js`; layers
  themselves stay at 20%). A hidden layer's discs are hidden unless Show All.
- Points mode now follows the same visibility and dimming rules as lines mode. It only changes what a layer
  draws (just its points) and what a click does.
- Show All is a checkbox. In points mode the Line, Parabola and Insert Object tools are grayed and inactive.
  Layer buttons, the Show checkbox and the object controls stay active. "Delete selected point" is enabled only
  in points mode with a disc selected.
- A free disc can be dragged in points mode (press clear of the handles, move). An anchored disc cannot. A press
  on a handle still belongs to the interactor.
- Hit radius stays 5.
- Not done, on purpose: `printCircNum` and `drawState.ctr` are still in `draw/drawUtilities.js`. No registry
  object (nothing a Figure layer can be) calls them, so Figures never shows coded numbers. They are called by
  pattern and gallery scripts (`patterns/circles/armsInCircles.js`, `patterns/stuff/*`, `OverlappingStars.js`,
  `overlappingStars1.js` and others), so deleting them would break those. Retire them when those scripts are
  rewritten or dropped.

## 6b revisions requested by Barry (built; the wording below is his original request)

- Points mode becomes one checkbox. Remove the Numbers button; one command only.
- In points mode only the active layer can be changed: clicks pick candidates on the active layer only, a new
  free point belongs to the active layer, and points of other layers cannot be selected or dragged. Other layers
  stay as they are, dimmed.
- Entering points mode lets him click straight away to insert a disc (no second command).
- Showing every layer's points in points mode stays as built, for now. Barry is unsure it is a good idea.
- Numbers are no longer displayed (Barry does not expect to need them). They stay as hidden identity (global
  `nextPoint`, never reused) for welds and saving. The circles are drawn unnumbered, filled with the layer color
  (6c). The show/hide numbers control is dropped unless he asks for it again.
- LATEST (supersedes the drag items above): the only draggable points are the object's own handles, the ones
  that existed before Figures. Placed circles come along for the ride: an anchored circle follows its
  infrastructure line proportionally, and nothing drags a circle itself. Reason: any arbitrary draggable point
  would force every drawing routine to know how to respond, which is much more design work.
  Built: the object handles stay active in both modes on the active layer; circle dragging is removed; points
  mode only adds click-to-place and delete.
- Free discs drag (6c). Done in 7b: a free disc is stored in its layer's object space (`ox`, `oy`), so it
  travels with the layer.
- Welds are made only between points that have placed discs. An object's end point is not weldable until
  a circle has been placed on it. (Retracted: an earlier suggestion that handles are automatically weldable.)
- Numbers are ids. Existing code already resolves a point given as a number: `numbersToPoints` in
  `draw/drawUtilities.js` looks the number up as an index into `drawState.pts`. Figure point numbers should
  plug into the same kind of lookup when welds and saving arrive, so a point can be given as just a number.

## Phase 6a as built

- Insert Object list in the left command area (figure tabs only); Create Figure only on Categories.
- Line and Parabola buttons centered in the gray caption bar, with the active layer's name and a Show checkbox.
- Layer numbers in the gray strip left of the canvas. Clicking a number selects the layer and moves it to the
  top (`figure.drawOrder`; switch `MOVE_TO_FRONT_ON_SELECT` in `figureLayers.js`). Numbers never change.
- Layers other than the active one are dimmed (20%) while editing.
- Same-type inserts are offset 20 px per earlier copy.
- Show All (left, under the Commands button) previews every layer at full strength, hidden ones included. Not saved.
- Hiding a layer is an editing aid only. The final drawing always shows everything, except future guide layers
  (kind `template`).

## Work list for the end, in order

1. Check Coloris (third-party HSV colour control).
2. Update `validateDrawRegistry` once the JSON structure is robust.
3. Cycloid radius control does not work in the app; recheck.
4. Simplify tab activation (Home `saved` = null, await the launch-intent `setUI`, remove dead commented blocks
   and the `LAST_TAB_KEY` write).
5. Utilities: redisplay the last result when returning to the tab.
6. One restore shape: delete dead save/restore code, document one convention. Do it after item 5. Do not make
   Draw and Utilities restore without live testing.
7. Figure templates: ready-made guide shapes (rectangles, circles) inserted as `template` layers, excluded from
   Show All and the final drawing. Includes a temporary ruler drawn between any two places, to measure where a
   point should go. Design with Barry first.
   Also in this item (Barry, 2026-10-26):
   - A "Create bounding box" command: makes a template layer showing the bounding box of an object. Not the
     transient rotation box that 7b shows when a centroid is selected.
   - UI: a pulldown list to insert a template, on the caption-bar line next to the Line and Parabola buttons.
   - Merge is ELIMINATED (Barry, 2026-10-26): "I think there are other ways to do what I'm thinking."
   - Every template layer carries an X that dismisses it. Open: does dismiss hide or destroy? Recommended: hide
     (see the note below).
8. Utilities command that sets a global hit radius. A figure always opens with the global value. Optional; drop
   it if unused.
9. HTML help files. Always the very last item, after anything added later. Ask which pages to write.

## Point model (Phase 6b onward; Barry's design)

- Points are created only in points mode, by clicking. Never automatic. Hit radius is 5 canvas pixels (a
  constant in the state object; the setting command is item 8 of the end list).
- Numbers come from `figure.nextPoint`, stick to their point forever, and are never reused, even after delete.
- Two kinds of lines: infrastructure lines (the skeleton of an object) and stitch lines drawn between points on
  the infrastructure. Numbers can only go on infrastructure points. Stitch lines cannot be numbered.
- Anchored point: sits on an infrastructure line at a fraction t of its length. It follows its object.
  When the step count changes, the point always keeps its exact percentage along the line (no snapping,
  increase or decrease), so it may no longer sit on a stitch endpoint.
- Free point: an arbitrary place on the canvas, tied to nothing. Barry drags it to where it belongs.
- A click in points mode takes the nearest candidate (an infrastructure point) within the hit radius. A click
  outside every hit radius, on empty canvas, makes a free point. No modifier key.
- Placed circles are not dragged. They ride along with the object (see the latest revision below). A circle can be deleted. Near points are not welded; only an explicit weld (Phase 8) makes
  two points one.
- A point's label can be nudged slightly without moving the point (offset stored with the point; Phase 7).
- A free point belongs to a layer: the topmost layer (`drawOrder[0]`) when it was clicked. It does not follow
  that layer, but it takes the layer's color (6c). Point circles may be filled with the layer color.
- Registry objects must say which of their lines are infrastructure. 6b covers Line and Parabola only.

## Vocabulary

- **Handle**: one of the object's own draggable red dots (`params.points`). The only draggable points.
- **Disc**: Barry's working name for the filled circle placed on a layer (formerly "drag circle"). Not draggable;
  it rides along with its object.
- **Numbered point**: the data record behind a disc; anchored or free (see the point model).
- **Infrastructure line**: a line that carries discs. Stitch lines do not.
- **Centroid**: the visible center of an object: the center of its bounding box (Phase 7b, built).

## Disc rules (Barry)

- A disc tied to a point on an infrastructure line stays at that point. It can be deleted, or it can move to
  follow changes in the line (staying proportional), e.g. a middle disc stays in the middle when the line gets
  longer or shorter.
- If the point a disc is anchored to disappears, the disc disappears too (Barry, 2026-10-26; Phase 8 acts on it).
- A free disc moves only when dragged (points mode, 6c). It can be deleted. Anchored discs are not dragged.
- Attachment between objects: both ends of the green parabola in his example follow the blue object when it is
  rotated or enlarged. Rules are needed for what happens when the blue object gets more or fewer sides or
  end points, so that an attached end still has a place to stay. Formalize before Phase 8.

## Open design questions


- 6c: answered. Discs have no numbers and the Numbers button is gone; the old coded numbers remain in the draw
  utilities for his pattern scripts (see Phase 6c as built).
- 7b mechanism (accepted: Option A, refined): no canvas operations (no ctx move or rotate). Each layer has a
  transform (move, rotate, later scale) held in `drawState` while that layer draws, and `drawLine` maps its two
  end points through it (and `displayPoint` for dots). Nearly all drawing already goes through `drawLine`. The
  exceptions are `draw/drawSpirals.js` (24 direct ctx calls), `draw/drawLinkedCircles.js` (4) and the circle and
  text helpers, which need small changes. One function maps object space to canvas space for everything else
  (infrastructure, drag circles, picking, welds), so no layer is special and different transforms can coexist.
  Welds compare points in canvas space.
- 8 / 7c: dragging a welded point. SUPERSEDED by "Phase 8 spec" (no leader and follower; the dragged end drives).
- 7b: how to rotate. Option A: every layer gets a transform (move, rotate, later scale) applied around its
  centroid when it draws, so all objects work without changes; the cost is that drag circles and infrastructure
  positions must be mapped through the same transform. Option B: rewrite each object's own params. Option A is
  proposed.
- 7b: one rotation handle on the bounding box, or several? ANSWERED in 7b: one, on a stem above the top edge.
  The corners are left free for scaling later.
- Dragging an anchored point: today it slides only along its arm. He said circles can be dragged to where they
  are needed. Should a drag off the arm detach it and turn it into a free point (keeping number and layer)?
- Phase 8: dragging point 10 onto point 20 leaves two numbers at one place. Does a printed template need one
  number per hole (so a weld still has to merge numbers), or are two numbers at one spot acceptable? Revisit
  the scope of Phase 8 when it arrives. (decide when the phase arrives)

- Phase 8: weld rule (which layer moves, freezing, automatic or asked), weldable objects (line types first).
- Merge: eliminated (Barry, 2026-10-26). Nothing to decide.
- Phase 10: whether `visible` is saved; the Save As filesystem steps are in `node/createFigureService.mjs`
  (new category directory, help mirror, manifest) and need exclusive create, temp-then-rename manifest,
  empty-slug rejection and duplicate-name suffixes.
- Parametric objects have no draggable points yet; lobe numbering is the first idea.

## Phase 8 spec (revised 2026-10-27, after the array/infrastructure() critique; replaces the 2026-10-26 version)

Carried over unchanged from the 2026-10-26 spec:
- A weld joins discs on different layers. Discs are explicit only; nothing is added to the numbered array
  automatically. A weld is a group of two or more discs at one place (8 parabolas on one center is one group).
  Joining a group means welding to any member. Groups are stored in the figure data as lists of
  `{layer, n}` (layer number and disc number), so stacking order does not matter.
- A weld can be anywhere on an object. It is not a draggable point itself. If one of its discs is draggable
  (a disc on a handle, or a free disc), dragging it moves the weld, and the other members and their objects
  follow. If none is draggable, the weld moves along with the objects.
- Creating a weld does not move anything: the discs must already be coincident, or nearly so. Moving the second
  disc to the first at creation is rejected as wrong.
- Moving: a handle dragged or nudged on the active layer drives. The move spreads outward through the welds;
  each layer moves at most once per drag. Followers reshape (their other handles stay). Hooks into `moveHandle`.
- Moving a welded object as a whole (7b centroid drag) pulls its partners.
- A weld that cannot be satisfied (both ends already moved) is left alone and drawn in red.
- Unweld: remove a disc from a group or dissolve the group. A group down to one disc dissolves.
- If a member disc disappears (a step change or trim removes it, or it is deleted), it leaves the weld. If the
  point a disc is anchored to disappears, the disc disappears too (Barry, 2026-10-26: a disc and its point are
  two objects, and he calls this a debatable feature). Today an anchored disc whose arm disappears still keeps
  its last position (`refreshPoints`); Phase 8 changes that to removing the disc.
- A weld group is one nail on the printed template (Phase 9 counts a group once). Merged numbers: one hole per group.
- A weld group has its own symbol, not the stacked disc colors. Barry's first idea is a plus sign. Proposed: a
  black plus on a white halo, so it reads over any layer color and doubles as the nail-center mark.
- Welds are saved with the figure (Phase 10).

Revised by the critique (my reconstruction of that discussion — Barry to confirm or correct, since it was never
written down at the time):
- Ring rule dropped. The 2026-10-26 spec rejected any weld that would close a loop of welds. Discussion concluded
  this was unnecessary: since a weld only ever joins discs that already coincide, a "loop" of welds just means
  several objects sharing one point, which is exactly what a hub is. Nothing is rejected for topology; a weld is
  only ever rejected for not coinciding (see "Creating a weld" above).
- Corner handling, replacing "a Parabola corner is two handles at one spot; welding a corner joins both arm ends
  to the group": the Parabola's two corner handles (arm1 end, arm2 start) stay independent by default — this is
  deliberate (Barry's fan and bowtie drawings, Phase 7 finding) and is not touched. A weld group may include two
  members from the *same* layer, which is how a corner gets tied on purpose: welding one corner handle to the
  other creates a group of two same-layer members. Unwelding separates them again. Nothing about an unwelded
  object changes.

New (2026-10-27):
- How a weld is created: right-click. Left-click already owns disc placement/selection/drag in points mode, so
  right-click is free and unambiguous. A right-click on or near a disc toggles its weld membership:
  - Not welded, and another layer's disc is within hit radius: join them into a group (creating the anchored disc
    first, same as a left-click would, if the click landed on a bare infrastructure point with no disc there yet).
    This also covers tying a Parabola corner to itself, per the point above.
  - Already welded: remove just that disc from its group (the group dissolves at one member, per "Unweld" above).
  - Nothing within hit radius and no disc under the click: nothing to weld; report it (see below), place no disc.
  Needs `event.preventDefault()` on the interaction layer's `contextmenu` (and the right mousedown) so the browser's
  own context menu doesn't appear.
- Mid-arm disc rule stands as proposed and is good enough to build: a driven weld end meeting a mid-arm disc
  (its position derived from two handles) translates the arm that carries it by the move; the object's other
  handles stay. Barry: "sounds correct, but usage will determine if kept" — build it, expect it may change once
  it's actually used.
- Notices: a short message in the caption bar (as before) *and* a mark drawn on the disc itself, so a red
  unsatisfiable weld or a rejected attempt is visible without reading the caption bar first.

Scope: `infrastructure()` exists today for Line, Parabola, Regular Polygon, Inverse Star, Radiate (Phase 7d).
Mystic Rose, Mystic Rose (Ellipse), Cycloid, and Linked Circles stitch single node to single node with no
subdivided arm — their candidates are just the already-computed node array, no new arc math needed, and giving
them `infrastructure()` is a small addition once welds are otherwise working. Circular Parabola / Circular
Parabola (Multi) need real arc math for their perimeter arms (see the three-point/curvature-arc discussion,
2026-10-27) and stay deferred. Parametrics has no node array yet at all and is its own future phase.

Order: 7b, 7c, 7d, 8 done.

## Phase 8 as built (2026-10-27)

Built against the spec above, on `claude/phase-8`. New file `ui/figures/figureWelds.js` holds all of it:
the weld data (`figure.welds = [{ members: [{layer, n}, ...], }]`, not yet saved -- Phase 10),
`toggleWeldAt()` (the right-click action), `snapshotWeldMembers()` / `propagateAfterChange()` (the
move-propagation), and `drawWeldMarks()` (the plus-sign notice on the disc).

Right-click (`figurePointer.js`, points mode only): suppressed on both the right mousedown and the
`contextmenu` event, so the browser's own menu never appears. Right-clicking a disc already in a group drops
it out (dissolving the group if that leaves fewer than two members); right-clicking one that is not in a
group, with another disc (any layer, **including the same layer**, for tying a corner on purpose) within hit
radius, welds them; right-clicking a bare infrastructure point numbers it first, but only if that lands it on
an existing disc, so right-clicking empty infrastructure never litters the figure with an unweldable lone
disc. A short message shows in the caption bar either way (a plain `<span>` appended there, self-clearing
after 2.5s -- simpler than threading a real notice API through `ui/caption.js` for one phase).

Move propagation hooks into two places, both already noted in interactor.js and figureCentroid.js as
Phase 8's future hook points:
- `ui/interactor.js`'s `moveHandle()` gained two optional settings, `beforeMove`/`afterMove`, called
  immediately before and after a drag or arrow-key move (`armInteractor` passes them through from
  `instance.beforeMove`/`instance.afterMove`, undefined for the Draw tab or any layer with no welds, so
  nothing changes there).
- `figureCentroid.js`'s `setTransform()` (the 7b move/turn drag) snapshots and propagates around its own
  `redraw()` call the same way.

Both snapshot `snapshotWeldMembers()` (the layer's own welded discs' canvas positions) just before the
change and hand it to `propagateAfterChange()` just after. That walks the weld graph outward, breadth-first,
from every welded disc that actually moved, choosing for each neighbor reached:
1. the neighbor sits exactly at one of its own object's handles (an arm end that is a real handle) -- move
   that one handle by the same canvas delta;
2. the neighbor is mid-arm and *both* ends of that specific arm are real handles (Line, Parabola, Radiate)
   -- move both, so the arm reshapes and the object's other handles stay (the provisional mid-arm rule);
3. anywhere else (Regular Polygon, Inverse Star, a node ring -- the arm's ends are not handles at all) --
   translate the whole layer, the same mechanism as the 7b centroid drag.
A layer moves at most once per call; a second weld edge that would move it again is left alone, which is
how an unsatisfiable weld shows up (its members no longer coincide -- see below). This matches the point
made while discussing the spec: finding the right move is runtime coordinate-matching against the target
layer's own handles, not a per-object-type table, so it keeps working as `infrastructure()` is widened to
more objects later.

The plus-sign notice (`drawWeldMarks()`, called from `redrawFigure()` right after `drawFigurePoints()`):
one mark per weld group, at any one member's current position (a white halo so it reads over any layer
color, with a black plus -- or red if the group's members have drifted apart). Nothing about satisfied/
unsatisfied is stored on the weld; it is recomputed from the current disc positions on every draw, which is
simpler than trying to keep a stored flag in sync with everything that can move a disc.

Disc disappearance (`figurePoints.js`'s `refreshPoints()`, a real behavior change from before): an anchored
point whose arm has gone, or whose index has fallen outside the arm's current `from..to` (an object was
replaced, or Shorten Top / Trim Bottom trimmed its spot away), is now removed outright instead of kept at
its last known position. `deletePoint()` and this new case both call `removeFromWeld()` first, so a
vanished member leaves its weld the same way an explicit unweld does (dissolving the group if that leaves
it under two members).

Not built (not asked for, or explicitly out of scope): saving welds with the figure (Phase 10, same as the
spec says); any attempt to detect or reject a weld whose two members, once satisfied, would form an
unreachable cycle before the drag happens (the design relies entirely on the after-the-fact "members no
longer coincide" check, never a topological one, matching "ring rule dropped").

Tests (`tests/tabSwitch.mjs`, "8 ..." stages): weld creation and direct handle-to-handle propagation (two
Lines joined end to end), the independence of the follower's other end, unweld, a right-click on empty
canvas doing nothing, the whole-layer-translate fallback (a Line welded to a Regular Polygon node), a
disc (and its weld) disappearing when Shorten Top trims its arm away, and the corner-tie fix below. Two of
the drag-derived assertions use a 1 px tolerance (`Math.abs(...) > 1`) rather than the stricter `near()`,
the same reasoning the existing 7b rotate test already uses: a real mouse-driven drag, not a computed
position.

### Bug found in real use (2026-10-27, same day, same branch): a Parabola corner welded to something else split

Barry built a Parabola and a Line, welded them at the shared corner, went back to lines mode and dragged
the welded end -- and the two objects separated instead of staying joined. Two separate things were
actually wrong, found by reproducing it directly rather than guessing from the screenshots:

1. **Reachability.** A Parabola's two corner handles (`line1_pt2` and `line2_pt1`, say) are separate
   fields, independent by default (Phase 7's "fan/bowtie" finding) -- only one of them is ever the disc a
   corner click lands on, because `findCandidate`'s own tie-break always prefers the first arm it checks.
   So welding "the corner" only ever grabbed `line1_pt2`; `line2_pt1` was a different field entirely and
   nothing told it to move. The spec's own words ("a weld group may contain two members from the same
   layer, which is how a corner gets tied on purpose") described the fix but there was no way to actually
   reach it from one right-click, since right-clicking an already-anchored spot only ever finds the ONE
   disc sitting there. Fixed with `cornerPartners()` in `figureWelds.js`: whenever `toggleWeldAt()` makes a
   weld, it also checks the clicked disc's own layer for another arm with a candidate at the exact same
   spot, numbers it if it isn't already (the same rule as a bare infrastructure point: only when it has
   something to join), and welds it into the same group. One right-click on a corner now reaches both of
   its handles, not just the one `findCandidate` happens to prefer.
2. **A real propagation bug, found while fixing (1).** Once the weld correctly had three members (the
   Line's end plus both of the Parabola's corner handles), only the Line's end and ONE of the two Parabola
   handles actually moved on drag -- confirmed by direct reproduction, not supposition. Cause: the "a layer
   moves at most once per drag" guard (meant to catch a real conflict -- two different weld paths both
   wanting to move the same layer, possibly to different places) was keyed on the layer alone, so the
   SECOND corner handle on the SAME layer was refused just because the first one had already touched that
   layer, even though they are two different, non-conflicting handles. `applyFollowerMove()`'s guard is now
   keyed on what was actually touched -- `moved.get(layerIndex) = { whole, handles: Set<index> }` -- so a
   second whole-layer-translate or a second move of the SAME handle index is still refused (the real
   conflict case, unchanged), but two different handle indices on one layer are both allowed. This is also
   the mechanism that will let an N-way weld hub (Barry's "8 parabolas sharing one center" example from the
   spec discussion) move all N without this same guard getting in the way.

Regression test added ("8 corner tie"): the exact repro -- a Parabola and a Line sharing a corner, one
right-click, drag the Line, check that BOTH of the Parabola's own corner fields followed, not just one.

### Second bug found in real use (2026-10-27, same branch): the weld never reached the Parabola

Same setup, a Parabola and a Line meeting at the Parabola's far end. The right-click said "Welded (corner
tied)" -- odd, since neither end is a corner -- and dragging the Line left the Parabola behind. Barry's
figure dump settled it: both welded discs were on the Line's layer, and the Parabola had no disc at all.
Three things combined:

1. **Discs go on the active layer only.** With the Line active, a click at the Parabola's end, a little
   more than the hit radius from any point of the Line, made a free disc on the Line's layer.
2. **A right-click also acted as a left button.** Neither `interactor.js` nor the click code in
   `figurePointer.js` checked which button was pressed. A right-press within 10 px of a handle grabbed it,
   and the smallest hand movement dragged it under the cursor -- here, exactly onto that free disc. On
   release, the click code also ran, and could select or place a disc before the weld code looked (on
   Windows the context-menu event comes after the button comes up). Both now ignore everything but the
   left button.
3. **`cornerPartners()` treated a free disc as a corner.** A free disc has no arm, so every arm of its own
   layer counted as "another arm", and the Line's own start (now under the free disc) was tied to it. It
   now looks only at anchored discs.

Tests added: "8 right-click is only a weld toggle" (a jittering right-press on a handle moves nothing and
places nothing) and "8 a free disc on its own object's handle is not a corner".

Point (1) is a usability problem, not a bug, and is what the next item is for.

## Phase 8, next pass (Barry, 2026-10-27): a handle dropped on another handle welds

When a handle of one object is dropped on a handle of another, the two weld, with no points mode and no
discs to place first. This removes the step that went wrong above: no one has to remember which layer is
active.

Barry's answers (2026-10-31), which replace the open questions that stood here:

- **When.** On release only.
- **How close.** 10 px, and the dropped handle snaps exactly onto the other. He wants to be able to change
  the value: Figures Commands > "Weld snap radius (N px)...", `uiState.figures.snapRadius`.
- **Which handles.** Any handle. A wrong weld is easy to remove.
- **Same object.** Do it: a Parabola's corner handle dropped on its own twin ties the corner. His general
  rule: if he does something unwise, let him, unless the action is harmful.
- **Discs** and **undoing**: as proposed (a disc on each side; right-click in points mode unwelds).

Two small things found while documenting (2026-10-27), to fix in the same pass:

- **The weld mark is hidden.** The + is drawn on the main canvas; handles are drawn on the interaction
  layer above it. A weld on a handle has the handle's dot (radius 5) right over the + (arms 5), so only the
  white halo shows and it reads as a ring. Barry expected a +. Fix: draw the + larger than a handle, or draw
  it on the interaction layer after the handles.
- **The centroid ignores the mouse button.** `figureCentroid.js`'s mousedown does not check `e.button`, so a
  right-press on the diamond starts a move (lines mode only; the diamond is hidden in points mode). Same
  one-line fix as the interactor and points-mode handlers got.
  (Both fixed in this pass; see below.)

## Phase 8, next pass as built (2026-10-31, `claude/phase-8-next`, on top of `claude/sweep-1`)

- `ui/interactor.js`: an optional `onRelease(index)` setting, called when the mouse comes up after the pressed
  handle actually moved. A press and release without moving (selecting a handle) is not a drop. The Draw tab
  passes nothing, so nothing changes there.
- `ui/figures/figureLayers.js`: each layer's instance gets `onRelease`, which calls `weldHandleDrop()` and shows
  its message in the caption bar (`showWeldNotice`, now exported from `figurePointer.js`).
- `ui/figures/figureWelds.js`, `weldHandleDrop(tabId, layer, h)`:
  1. Finds the nearest other handle of any visible layer, the same layer included, within the snap radius.
     None: an ordinary drag, nothing is said.
  2. Snaps the dropped handle exactly onto it. This is an ordinary move, so anything already welded to the
     dropped handle follows it the last few pixels.
  3. Gives each handle a disc (an existing one if there is one) and joins them in one group, with
     `cornerPartners()` as for a right-click. Dropping on a Parabola corner ties both of its corner handles.
- New disc kind, `"handle"` (`figurePoints.js`): `{ n, kind: "handle", layer, h, x, y }`. A weld needs a disc on
  each side, and some handles have no infrastructure point under them: a Line's midpoint, the far end of a
  trimmed Parabola arm. A handle disc rides on handle number h and moves that handle when its weld moves
  (`applyFollowerMove`). An anchored disc is still used wherever an infrastructure point sits under the handle,
  so the existing weld code handles every case it handled before. Phase 10 has to save this kind too.
- Weld mark: halo 11, arms 10 (were 7 and 5), so the + reaches past a handle's dot (radius 5, drawn over it on
  the interaction layer). The halo now covers the discs under it; the + stands for the group, as the Phase 8
  spec said.
- `figureCentroid.js`: the mousedown ignores every button but the left, like the interactor.
- Known effect of "any handle, same layer": a Parabola corner handle dragged less than the snap radius from its
  twin ties the corner. Right-click in points mode undoes it.
- Tests (`tests/tabSwitch.mjs`, "8 next" stages): drop, snap and weld across layers, with the notice, the + visible
  past the handle and the weld then carrying the other line; dragging across a handle on the way does not weld;
  the snap radius setting; a handle disc on a Line's midpoint, with the weld then sliding that Line; a Parabola
  corner dropped on its twin; a right-press on the centroid moves nothing. Checked that these fail with the drop
  weld switched off.

## Phase 7 as built

- A press on a handle selects it (orange with an outer ring); a press anywhere else clears the selection. The arrow
  keys then move it 1 px, or 10 px with Shift, in lines mode and points mode, on the active layer. Ignored while
  the keyboard is in a slider, list or text box. The interactor is shared, so the Draw tab nudges handles too.
- Dragging and nudging both go through one function, `moveHandle` in `ui/interactor.js`. Phase 8's weld
  propagation hooks in there.
- Selecting a handle does not move it. In points mode, clicking a handle also places a disc on it.
- Fixes from the 6c review findings (below): a press on empty canvas is always a click where it went down, even
  if it slips; only a press on a handle must stay still to count as a click. Hiding the active layer makes the
  next visible layer down active (stacking untouched); a hidden active layer ignores clicks in points mode and
  shows a not-allowed cursor, and its handles are off. Objects without `params.points` (`parametrics`,
  `regularPursuit`) get a working click layer in points mode.
- Test helper note: hiding the active layer changes the Show checkbox to the next layer, so tests click it
  instead of using `setChecked`.

## Phase 7b as built

Built directly on `claude1` (Barry: Phase 7 was already merged, no new branch).

- Every layer has `layer.transform = { angle, tx, ty }` (identity at first). `draw/drawTransform.js` holds the
  math. The object keeps drawing in its own coordinates ("object space"); the transform turns those into canvas
  pixels. No ctx.translate or ctx.rotate anywhere.
- `drawLine` maps both ends through `drawState.transform` and notes them in `drawState.bounds`. Both are null
  except while a figure layer draws (`redrawFigure` sets and clears them), so the Draw tab and the patterns are
  unchanged. `drawCircle` and `drawLinkedCircles` map their centers; the radius is unchanged. `displayPoint` is
  NOT mapped (it receives points `drawLine` has already mapped).
- Handles are stored in object space and shown, hit and dragged in canvas space (`interactor.js`: `toCanvas`,
  `toObject`; an instance supplies `getTransform`). Arrow keys nudge in canvas directions.
- Infrastructure arms are mapped by `figurePoints.js` before a disc is found or placed. A free disc keeps
  object-space `ox`, `oy` and gets `x`, `y` recomputed on every redraw, so free and anchored discs both travel
  with the layer.
- Centroid (`ui/figures/figureCentroid.js`): the center of the bounds of everything the layer drew (object space),
  so it needs no per-object code. Drawn as a diamond on the "bbox" overlay for the active visible layer. Drag it to
  move the layer. Click it to select it (orange): a dashed bounding box (bounds + 6 px) and one round rotation
  handle on a stem above the top edge appear. Drag that handle to turn the layer about the centroid. With the
  centroid selected the arrow keys move the layer 1 px (10 with Shift). A press anywhere else on the canvas, a
  layer change, hiding the layer or switching mode deselects.
- Decisions I made (Barry to confirm or reverse):
  - One rotation handle, no corner handles yet (corners stay free for scale).
  - Centroid = center of the bounding box, not an average of points.
  - The centroid wins a press over a handle under it. A Line's midpoint handle is exactly under its centroid, so on
    a Line the midpoint handle is no longer reachable; dragging the centroid does the same visible thing but edits
    the transform instead of the object's numbers. The nudge test now uses the centroid for that case.
  - Lines mode only. In points mode the centroid is hidden and clicks go to discs, because a Line's midpoint is
    both its centroid and the natural place for a disc.
  - Only the active layer shows a centroid. Show All (preview) and final mode hide it.
  - No Shift-snap for rotation angles.
  - Moving a welded member is a Phase 8 matter (see Weld hubs).
- Not mapped: `draw/drawSpirals.js` (direct ctx dots, used by scripts only) and `draw/background.js`. Nothing in the
  registry reaches them; if a future registry object uses them it will not follow the transform.
- Tests: Part 7b in `tests/tabSwitch.mjs` (identity at first, bounds, move, rotate a quarter turn about the
  centroid, handle drag after rotation, free and anchored discs travel, points mode hides the centroid, deselect,
  every registry object produces bounds). Two older nudge checks changed because of the Line midpoint rule above.

## Phase 7c as built

Barry's route: the object already has all its points, so hand them to the Parabola and give each its own layer.

- Caption "v" menu, **Break apart**: enabled when the active layer is visible, its object has a `decompose()`, and
  the tab is in lines mode (like Insert). It replaces the object with its pieces.
- `decompose()` on a registry object returns `[{ key, params }]` (registry key and full params for that piece).
  Only `regularPolygon` has one so far: one Parabola per pair of neighboring sides. The points come from
  `regularPolygonParabolas(thing)` in `draw/drawRegular.js`, which uses the same nodes, lines and arms as
  `drawRegularPolygon`, minus the drawing. Shorten is built into the points and step count (the pieces start with
  Trim and Shorten at 0), so each Parabola draws exactly the stitches the polygon drew. Color and line width carry over.
- `breakApartLayer(tabId)` in `figureLayers.js`: each piece goes in through `insertLayer(tabId, key, { params,
  transform })`, on top of the stack, with a copy of the layer's transform, so a moved or rotated polygon breaks
  apart in place. The last piece becomes active.
- The original layer is hidden, not deleted (layer numbers are never reused; delete-layer is Phase 11). Its discs
  stay with it. Show it again from its number to get it back; Show All draws it too, on top of the pieces.
- Pieces start at the polygon's step count. A Parabola's Steps slider stops at 30 and a polygon's at 64, so a piece
  of a 64-step polygon draws 64 until the slider is touched.
- Test: the picture is compared pixel for pixel before and after (default polygon, and a shortened 7-node one),
  and again for a moved and turned layer. All identical.
- Not done: the other composite objects (inner star, inverse star, circular parabola, mystic rose and the rest).
  Each needs its own `decompose()` the same way; the Parabola ones are the same few lines.

## Phase 7d: infrastructure() widened to every array-built object

Discussion before Phase 8 (2026-10-27) surfaced the bigger pattern behind welds: most registry objects build an
array (nodes, or arms derived from lines) and then operate on it generically, shape-blind. `infrastructure()`
(Phase 6b, scoped to Line and Parabola only) is the existing, narrow instance of exactly this. Before welds reach
into every object, candidate points should come from one widened `infrastructure()`, not a pile of per-object
methods. This phase does that widening. It is preliminary work, not Phase 8 itself.

Survey (`draw/drawRegular.js`, `draw/drawUnicorns.js`, `draw/drawLinkedCircles.js`):
- Already array-built, straight arms (fit the existing `{id, a, b, steps, from, to}` shape as-is):
  Regular Polygon (outer arms), Inverse Star (radial and outer arms), Radiate (the base segment).
- Already array-built, but the arm is a run of actual points along a curve, not a formula between two ends
  (needs the new explicit-points shape below): Circular Parabola / Circular Parabola (Multi) (the perimeter arms),
  Linked Circles (points around each circle), Mystic Rose / Mystic Rose (Ellipse), Cycloid (both are a full ring
  of nodes, not split into arms at all).
- Not array-built yet: Parametrics. Points mode there draws every raw sample because there is no node array to
  draw instead (Barry's screenshot). Building one is its own future phase (the "internal model vs. simplified
  display model" discussion, lobe numbering, snap-to-nodes) — out of scope here.
- Boxes (temp) and Pursuit (temp) are skipped. Boxes shares the registry id `inverseStar` with the real Inverse
  Star object (a leftover collision, not touched). Pursuit has no `params.points` at all, so it already gets no
  mouse in points mode (6c review finding, Phase 7) — `infrastructure()` would have nothing to attach to until
  that's given handles, which is a different fix.

Found doing this survey, not yet fixed: `createNodes()` calls `Math.random()` directly when Jitter is nonzero, so
two calls with the same params return different points. Every object above that uses `createNodes()` would get an
`infrastructure()` that doesn't match what was actually drawn, whenever Jitter is on. Fix: the draw function
caches the node/arm array it just built (on `this.elements`, the way Line and Parabola already cache their Line
objects); `infrastructure()` reads that cache instead of recomputing. This also stops `infrastructure()` from
doing the geometry twice per redraw.

Decisions I'm making (Barry to confirm or reverse):
- Widened shape (designed now, built in the follow-up pass with its first real user): an infrastructure arm is
  either `{id, a, b, steps, from, to}` (today's formula, for a straight run) or `{id, points, from, to}` (an
  explicit array, for an arc or a ring), with `steps = points.length - 1` so `t = i/steps` still maps back to
  index `i`. This phase does not add the second shape or touch `armPoint()` in `figurePoints.js`, since nothing
  built here would exercise it; untested code for a shape no object uses yet is a liability, not a head start.
- A full ring (Mystic Rose, Cycloid) is one arm whose `points` is the whole node array and whose `a`/`b` don't
  apply; `from`/`to` cover the whole ring since there's no trim control on these objects today.
- New optional registry method `center()`: the object's own true center, for the pentagon question Barry raised
  (its bounding box isn't centered on the drag handle, because a pentagon has no point opposite its one
  flat-topped vertex). Regular Polygon and Inverse Star get one: it's just the handle the user already drags, so
  it's a one-line win. This phase adds the method but does not wire it into `figureCentroid.js` — the 7b diamond
  still uses the bounding box center for every object, unchanged. Whether the diamond should switch to `center()`
  when an object has one, and what that does to the rotation pivot and the box/stem drawn around a center that's
  no longer the box's own middle, is a 7b-behavior change and is Barry's call, not folded in here silently.
- This phase builds `infrastructure()` (and `center()` where it's a one-line win) for the straight-arm group:
  Regular Polygon, Inverse Star, Radiate. The curved/ring group (Circular Parabola family, Linked Circles, Mystic
  Rose family, Cycloid) needs the explicit-points shape and the jitter-cache fix together and is left for a
  follow-up pass once this group is tested and reviewed — same scoping discipline as 7c's decompose() rollout.
  No jitter control is exposed on any object today (checked every registry file), so none of this is a live bug
  yet — it would become one the moment a Jitter slider is added to a `createNodes()`-based object.

### 7d, second pass (2026-10-27, same phase, before Phase 8): Barry caught an overgeneralization in the survey
above. The real split isn't "curved vs. straight," it's whether a stitch runs along a subdivided arm or connects
two single nodes directly. Mystic Rose, Mystic Rose (Ellipse), Cycloid, and Linked Circles all stitch node to
node — every "arm" is just the already-computed node array, nothing to subdivide, no arc math needed. Only
Circular Parabola / Circular Parabola (Multi) actually need the deferred arc-math work, because their perimeter
side is a genuine subdivided envelope. Built in this pass:
- The explicit-points arm shape from the "Decisions" section above is now real: `armPoint()` in
  `ui/figures/figurePoints.js` resolves `arm.points[Math.round(t * arm.steps)]` when an arm has `points`, falling
  back to the straight-line formula otherwise. No jitter risk for any of these four (confirmed: none exposes a
  Jitter control), so `infrastructure()` calls `createNodes()` fresh, same as Regular Polygon and Inverse Star.
- `infrastructure()` on Mystic Rose, Mystic Rose (Ellipse), Cycloid: one `"ring"` arm, `points` = the full node
  array from `createNodes()`.
- `infrastructure()` on Linked Circles: one arm per circle (`"circle0"`, `"circle1"`, ...), `points` = that
  circle's rim, via a new exported `circlePoints(center, radius, numPoints)` in `draw/drawLinkedCircles.js` (the
  same angle formula the stitching loop already used inline, pulled out so it isn't duplicated).
- Also built, unrelated to infrastructure() but placed in the same phase per Barry: the points-mode cursor
  (`ui/figures/figurePointer.js`). The system crosshair sits dead center on the real cursor position, burying the
  disc being dragged right when you need to see it land near another one. Replaced with a small custom cursor (an
  inline SVG data URI, no new asset file) — a dot joined by a thin line to the actual cursor position, with the
  CSS cursor hotspot set to the blank end of the line so nothing is drawn over the point you're actually
  pointing at. `CURSOR_OFFSET` (14px) is how far away the visible dot sits; chosen to clear a disc's drawn radius
  (9px) plus its selected halo (4px). Tune by eye; it's one constant.
- Still deferred, unchanged: Circular Parabola / Circular Parabola (Multi) (needs real arc math — see the
  three-point/curvature-arc discussion below), Parametrics (no node array yet), Boxes and Pursuit (temp, skipped
  per the first pass above).
- Tests: new "7d mystic rose / mystic rose ellipse / cycloid / linked circles" blocks in `tests/tabSwitch.mjs`
  check arm shape, point counts, and node 0's position against each object's live params; one real click (Mystic
  Rose, node 0) confirms the click-to-disc pipeline end to end, same as the Regular Polygon check in the first
  pass; one check confirms the points-mode interaction layer's cursor is the custom one, not the plain crosshair.

### Three-point / curvature-arc discussion (2026-10-27, for the deferred Circular Parabola work)
Barry recalled a StringThing-era utility, `arcPoints(a, b, r_frac, n)` (with `getCenter`/`getP3`/`midpoint`/
`slope`/`inverseSlope`/`yIntercept`), that defines a circular arc from two endpoints plus one curvature fraction
and samples n points — simpler than a three-point circumcenter fit (one fewer free value, no near-collinear
degenerate case). This is the right shape for an eventual Arc primitive: two draggable endpoints plus a
curvature control, regenerated under dragging the way Parabola's straight arms already are. Caveat: it's a
circular arc, one curvature value, so it only covers Circular Parabola's perimeter when Width and Height are
equal; an independently-scaled ellipse isn't reachable this way (same boundary the three-point idea had).
Unlike 7c's Break apart, there's no existing registry object an arc piece could reuse — Parabola only knows
straight arms — so this is a new primitive to design, not a reuse. Not built; kept here for whenever the curved
group is picked back up.

## 6c review findings (Barry's testing, 2026-10-26; fixed in Phase 7)

- Points mode, first click did nothing for Barry and he could not reproduce it. Three causes found:
  1. A press that moves more than 4 canvas px (`CLICK_SLOP` in `figurePointer.js`) counts as a drag, and a drag
     on empty canvas does nothing, silently. A 6 px slip makes no disc; a 2 px slip does.
  2. With the active layer hidden, a click makes a disc on that hidden layer, and discs of hidden layers are not
     drawn, so it looks like nothing happened.
  3. Registry objects with no `params.points` (`parametrics`, `regularPursuit`): `armInteractor` hides the shared
     interaction layer and returns, so points mode gets no mouse at all on those layers.
- Hiding the active layer leaves it active (nothing changes `activeLayer`), and every other layer stays dimmed.
  Barry saw the layer underneath become active and undimmed; not reproduced. Proposed rule: hiding the active
  layer makes the next visible layer down (in `drawOrder`) active.

## Weld hubs (Barry, 2026-10-26: e.g. 8 parabolas welded to one center point)

- Model a weld as a group (one record listing every disc at that point), not as pairwise welds. Dragging any
  member's handle moves all members; each object moves once per drag.
- Revises the ring rule: joining a group is always consistent, since the points coincide. Reject only a weld that
  would tie two different places into one loop.
- A group is one nail on the printed template. Phase 9's nail-spacing check counts each group once. This also
  answers the Phase 8 question about merged numbers (one hole per group).
- Display: the stacked discs show only the top layer's color; a group probably wants its own marker.
- A Parabola corner is two handles at one spot (end of arm 1, start of arm 2). Welding a corner means both arm
  ends get a disc and join the group.
- 7b: moving a hub member by its centroid pulls the partners (Barry, in the Phase 8 spec above). Phase 7b leaves
  welds alone because welds do not exist yet; Phase 8 hooks into the centroid move (`setTransform` in
  `ui/figures/figureCentroid.js`) the way it hooks into `moveHandle`.

## Dismissing a template (X on a template layer): open

- Recommended: the X hides the layer (`visible = false`). Layer numbers never change and layers are never deleted
  yet, so a destroy would need delete-layer rules first (numbers never reused, discs on the layer, welds to it).
  A template is already left out of Show All and the final drawing, so a hidden one costs nothing and can be
  shown again from its number in the strip. Delete-layer belongs with Phase 11 follow-ups.
- Open: inserting the same template again while a hidden copy exists: show the hidden one or add a new layer.
  Other inserts add a new layer offset 20 px.



## Phase 10 as built (2026-10-31, branch `claude/batch-1`)

- A saved figure is `figures/<category>/<name>.json`, plain JSON of the figure data (`ui/figures/figureModel.js`), with
  `format: 1` and an empty `templates` list reserved. Status lives in the category's `manifest.json`, not in the file
  (Barry: that is where Edit Manifest and Home look). A new category also gets a line in `figures/directoryRegistry.json`,
  an empty manifest and a `help/figures/<category>` folder.
- Node: `saveFigure` in `node/figureFiles.mjs` (atomic write; refuses bad names; `status: "exists"` unless `overwrite`;
  a replace keeps the manifest status). Reading needs no request: the browser fetches the file.
- UI (`ui/figures/figuresSave.js`): caption menu **Save** (same place if saved or opened before, else asks) and **Save As...**
  (browser prompts for category and name; a taken name asks before replacing). Clicking a figure in the Categories list opens it
  in a new subtab (`openSavedFigure`; an already-open one is just shown); live objects are rebuilt per layer
  (`rebuildInstances` in `figureLayers.js`).
- Closing a figure subtab asks when it has changes since it was saved or opened, or was never saved and has layers
  (`hasUnsavedChanges`; choosing a different active layer does not count as a change).
- Saved and reopened: layers (including `visible`, color, transform, deleted marks), discs, `nextPoint`, welds, stacking.
  Not saved: mode, selection, Show All.
- Home: `maintain_manifests.mjs` now includes `figures/` in the Home list (figures that have a status); `figures` was added to
  the folders Edit Manifest and Archive may touch (`safePaths.mjs`). Clicking a figure in Home sets a launch request
  (`uiState.launch.figurePath`) and Figures opens it. A newly saved figure shows in Home after the next manifest rebuild, like
  other new items. A figure's name is its file name; the manifest title (Edit Manifest) only changes the list.
- Copy, Archive and Reset (Figures caption menu): **Copy** opens an unsaved "<name> copy" in a new subtab. **Archive** moves the
  saved file to `figures/<category>/archive/` and drops its manifest entry (the service call the other tabs use); the figure
  stays open, unsaved. **Reset** reads the saved file again and discards changes since (needs a saved figure with changes).
  Archive and Reset ask first.
- Not built: the move-to-another-category command (not needed yet), Show Script for figures.


## Thumbnails in the category lists (2026-10-31, branch `claude/batch-1`; Barry's design)

- Category frames in Draw, Patterns, Gallery, Figures and Home show a picture for each item, not its name. Utilities lists
  keep names. The name is the hover text, and it comes back if an item's picture file is missing. Home uses the pictures made
  for the other tabs (derived from each entry's path; Utilities tools have none).
- Files: `<category>/images/thumb_<name>.png` (Patterns, Gallery, Figures) and `drawRegistry/<key>/images/thumb_<key>.png`
  (Draw), 200 by 200. How big they are drawn on screen is a separate setting, so changing size never remakes a file.
- Settings (`ui/thumbnailSettings.js`, `uiState.thumbnails`, remembered in localStorage): on or off, and size 40 to 200.
- Node: `writeThumbnail` (`node/thumbnailRequests.mjs`). No hash and no scan at start-up (Barry): a picture is made when an item
  is saved (Figures Save; Create Pattern, Create Gallery PNG and saved Draw settings now write 200 by 200 instead of 50 by 50),
  and by the regenerate tool.
- Utilities > Tools > Thumbnails: **Thumbnails on or off**, **Thumbnail size**, **Regenerate thumbnails** (All or one set:
  Patterns, Gallery scripts, Gallery images, Draw, Figures; runs scripts on the canvas, skips animated ones, lists failures)
  and, in Tools > ManifestFiles, **Check Missing Images** (lists items without a picture; writes nothing).

- Color control (2026-10-31): Coloris removed; `colorPicker` controls use the browser's `<input type="color">` (`ui/controls/widgets/colorWidget.js`, with `toHexColor`). No transparency in the chooser. This also removed the Runbook Job 1 group D `!important` lines (the Coloris rules in `css/parameterControls.css`).
