# The figure solver

**Build 503**

Right-click a marked intersection of adjacent stitches on the curve to create an envelope anchor. Interior crossings are excluded. Changing Steps leaves the anchor at its original local position. An anchor alone adds no nail. If a protected layer cannot follow a drag, it stays in place and the broken lock identifies the separated weld. Container attachment points belong to the outer box. Shared wedge settings are applied outside the solver.

Written 15 December 2026; revised 23 December 2026. Covers `ui/figures/figureSolver.js` and its use in
`ui/figures/figureWeldMove.js` (`settle`, `buildModel`). `figureRectangleSide.js` was removed on 15 December: no code names
rectangles any more (see "Rectangles" below).

## What it is for

A figure is made of layers. Each layer is an array of points: its handles (`params.points`) and its
nails (the evenly spaced points along its lines). A **weld** says that some points, from two or more
layers, hold the same spot. When one point is dragged, every point welded to it has to follow, and so
on along the welds. The solver is the one place that works out where every point goes.

## Words

- **Point**: a handle or a nail. Each has an id.
- **Weld**: a set of points that must hold one spot.
- **Pull**: the point being dragged, set to a target spot. A pulled point is never moved by a weld.
- **Fixed point**: a point on a sealed container. Its shape cannot change, so the other side moves onto it.
- **Broken weld**: a weld whose points cannot all be met within the tolerance. It is reported, never refused.

## Rules

1. Handle movement takes precedence. The pulled point stays where it was put; the welds move the others.
2. A sealed point is fixed. A free point welded to it moves onto it.
3. Nothing is refused. A weld that cannot be met is shown broken (the broken-lock mark).
4. Utilities > Settings > Figure solver > Weld tolerance defaults to 0.5 px. After applying the solution, every pair of realised positions in a weld must be within that distance. A missing position also breaks the weld. The separate 0.5 px grouping of nail images is unchanged.

## How it works

`solveWelds(model, options)` is pure: plain data in, plain data out. No DOM, no imports, no drawing.

- The input is `{ points: Map id -> {x, y, fixed?}, welds: [[id, ...], ...], pull?: {id, x, y} }`.
- The anchors are the pulled point first, then the fixed points.
- A breadth-first walk starts at the anchors. Each weld is visited from a point whose spot is known,
  and its other points are set to that spot.
- A point reached twice keeps the spot it got first.
- At the end, any weld whose points still disagree beyond the tolerance is listed as broken.

The walk is exact: there is no iteration and no averaging, so a pull reaches the end of a chain in one walk.

The result is `{ points, broken }`. `points` is a new Map of spots; the input is not changed.

## Rectangles

A rectangle has four corners in order: `points[0]` to `points[3]`. A point welded to a side (the end of a parabola,
say) is moved like a point on any straight arm, by the general bend rule (`bendPlan`). The figure code no longer
names rectangles: an object declares whether a weld drag moves it whole (`movesAsWhole`, `declaresWhole` in
`figureWeldMove.js`), and the rectangle objects answer `rectangular !== false`. The right angles are kept by each
object's own `update` (`fitRectangle`). The earlier `lengthenRectangleSide` and `figureRectangleSide.js` are gone.

## Where it is used

- `figureWeldMove.js`: `settle` builds the solver's model of the figure (`buildModel`: the points, the welds, the
  pulls; points of a sealed container and curve (envelope) points are fixed), asks `solveWelds` where every welded
  point must be, and corrects the first point that is out of place, repeating until the welds agree. `placeOn`
  moves a single point (every weld move) and the bend rules decide how an arm gives way.
- `figureCurvePivot.js` (23 December): a Line welded to a curve point cannot move the point, so a drag of the Line turns
  and stretches it about the point before the weld is settled.

## Tests

`npm run test:welds` (`tests/welds.mjs`): the solver cases. The five rectangle-side cases went with `lengthenRectangleSide`.
The browser checks for the parabola and rectangle are in `home/checklist.md`, section 5 (PR1 to PR3).

## External box movement

The live editor treats a locked layer as fixed. A sealed container can follow a weld through an edge point. Translation follows the first displaced edge point. Full uses a two-point similarity transform when available and otherwise falls back to translation. The actual resulting positions determine broken marks at the configured tolerance (0.5 px by default). The inner figure is unchanged.
