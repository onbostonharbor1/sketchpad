# To Do

## Changes to check: 27 December

- [ ] **Weld on a spoke tip resizes the object**: The object's radius changes to meet the weld; a weld that would pull another weld apart is refused with a note; welds are found about 20 px around the click. (B604)
- [ ] **Spokes weld starts then tips; no crash on a rim nail**: The starts weld first, then the tips, and one Undo takes both back. The rim weld gives no red error. (B606)
- [ ] **Centroid drop welds; disc over the centroid; cursors**: A dashed ring shows the handle it would weld to; on release the two sit together and weld. The weld disc shows over the diamond. The cursor is a resize arrow over corners and side squares and a hand over a handle or point. (B607)
- [ ] **Layers welded at two spots move together; Alt-drag a weld**: The other layer takes the same move and the welds stay. A layer with one shared spot, a locked layer and a template layer are left alone. The Alt-drag slides the weld with no crash. (B608, B609)
- [ ] **Welds on Regular Polygon Touch and Corner**: Figures: insert two Regular Polygon Touch layers (or Corner) and right-click where their corners meet. They weld; Nails shows nails along the sides. (B632)

## Changes to check: 28 December

- [ ] **Swirl Flow Stitch (Gallery > Scripts > Generative)**: Curves start along a line and follow a flow bent by swirl handles; neighbouring curves are stitched. Start = Circle starts them round a circle; Reverse crosses the strings; Show flow lines draws the curves in grey; dragging a handle redraws. (W218)
- [ ] **Reflect and Stitch**: A curve and its reflection in a line you place with two handles, with a thread from each nail to its mirror image. Offset joins to a mirror nail further along. Ties and Curve and reflection can each be switched off. (W220)
- [ ] **Reflective Network**: Seeded nodes above a mirror line, joined by the Link rule, reflected, with vertical ties. The same Seed gives the same picture; Moment scrubs the nodes along small loops (0 and 1 are the same). (W221)
- [ ] **Stitched Containers (trial)**: Three to six overlapping stitched circles, each with a handle at its centre; dragging a handle moves that circle and its pattern. (W222)
- [ ] **Intersections: near misses, mark size and colour (Parametrics)**: Parametrics, Show intersections ticked, shows Near miss (px), Mark size and Mark colour; unticked, they are hidden. At 0, 4 and red the picture is as before. Raising Near miss also marks places where lines pass within that many pixels without crossing. (W224)
- [ ] **All pairs: Least gap and Greatest gap**: With Stitch = All pairs (Curve Chooser, Ellipse, Polygon), Least gap and Greatest gap limit how far apart two points may be along the list. 120 points, closed: defaults 7,140 lines; Greatest gap 10 leaves 1,200, a band of short chords round the rim; Greatest gap 40 leaves 4,800 and opens a hole in a circle's middle half its radius across; Least gap 10 leaves 6,060 and Least gap 50 leaves 1,260, which only trims the rim: the long chords still run through the middle, so Least gap alone does not open the middle. (W227)
- [ ] **Notes: several notes, pins and delete**: Home > Notes: make two new notes, pin one, delete one, and look at the Help browser's Notes group. (W229)
- [ ] **Match step points**: Right-click a layer's number, then Match step points on a line welded at both ends to one other line; Figures Commands > Check matches. (W231)
- [ ] **Right-click weld that cannot be kept**: Right-click where two lines cross and an existing weld would be pulled apart: the weld is made and the broken one shows red. (W232)
- [ ] **Place mode**: Place and Done buttons; zoom to the selected point; strip; one screen pixel arrow steps; markers keep their size. (W235)
- [ ] **Magic points on Regular Polygon, Corner and Touch**: Magic points on the curve-stitch regular polygons: slider and points on every side (W240)
- [ ] **Inspector**: Inspector pane at the right of a figure: layers, selection, Delete (newGUI; the welds list moved to the Weld tab, W250) (W242)
- [ ] **Figures Commands headings, and the search finds them**: Figures Commands panel grouped under Figure, Library, Welds; Ctrl+K finds its commands (newGUI) (W243)
- [ ] **Tool palette**: Tool palette on a figure: Move, Weld, Nail, Pan, Place and keys M W N H (newGUI) (W244)
- [ ] **Layers in the Inspector, Undo and Redo**: Layers in the Inspector; Undo and Redo at the right of the tab bar (newGUI; the Library is now the Insert panel, W249; the controls are back in the left column, W250) (W245)

## Changes to check: 25 December cleanup


## Changes to check: controls


## Optional Changes

- [ ] **Magic points: hold Steps to a multiple while one is welded**: (Barry, 27 December: "Ok. The first."; scale inside the figure, "needed for figuring out where magic points will occur"). Part of the parametrics design (`docs/PARAMETRICS.html`). A magic point is a named place on a curve (the tip of lobe 3, a cusp top) that is an index into the layer's own array, not a separate layer or an interpolated spot. While anything is welded to one, Steps is held to a multiple of the curve's count (lobes, cusps, petals) so the index exists; a slider that would break it stops at the nearest multiple, with a notice. The magic-point names exist since Build 616 (`draw/magicPoints.js`, which also says which nail each falls on); what is not settled is the figure's own scale, "scale inside", and what a weld on a magic point that is off a nail does (at a Steps that is not a multiple the nearest nail is only near it).
- [ ] **Crossings near a tangent: decide what shows**: (Barry, 27 December, from the intersections discussion). Two curves that nearly touch cross at a very shallow angle, and the crossing appears and disappears with small changes. First, find out what the Figures crossing marks and Curve points do today when two lines come close to touching and move apart (a probe with two lines, one moved a pixel at a time). Then decide, with Barry, whether a mark below a limit crossing angle is hidden, shown differently, or held once made, and whether a weld on a crossing that has vanished is shown broken, as a weld that cannot be met is. Nothing is changed until the probe has been looked at.
- [ ] **Harmonograph as a library curve, if a setting is worth printing**: (Barry, 27 December: "Please add as additional worklist items."). Only after the four-pendulum script (item 180, built in Build 618) has shown a combination worth keeping, and only if Barry decides to promote it (promotion is his call, CLAUDE.md). Promote the formula into `draw/curves.js` as `harmonograph`, an open curve with `turns` (the spiral already works this way), so it gets Steps, Even spacing (which matters here, since the pen slows as it decays and nails bunch near the centre if spaced evenly in `t`), outline and stitch from `makeCurveObject`, and a place in the Curve Chooser (item 171). Reduce the settings to a number that suits sliders: two pendulums per axis, the second given as a ratio of the first, and damping shared. The name is permanent API (CLAUDE.md), to be recorded in `docs/registryNames.md`.

## Version 1.2

- [ ] **Cursor over every grab point in Figures** (the rest of the mouse-over, after the first step of handles, magic points and the bounding box's squares and corners): a weld disc (a sliding one gets its own look), the centroid, the rotation handle, `not-allowed` over a locked or pinned handle, and `grabbing` during a drag. The hover must give the answer the press would: one hit-test function used by both, in the press's priority order. It must be quick on a layer with hundreds of nails and skip work during a drag. (Barry 27 December)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)

## Joined Shapes

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.

## Pursuit curves

- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)
- [ ] **Break aprt**: needs definition

## Picture Frames

- [ ] **Picture frames**: test out and create system for creating them. This is probably a tab within utilities

## Parametrics

- [ ] Answer the design questions, then build. Still open: the inputs, how accurate the overlay must be, how magic points are named, string connections, and what happens when linked counts have different ranges. docs/PARAMETRICS.md has the discussion and your 20 December answers. (S2)
- [ ] The simplified-curve overlay: a parametric shown as its actual curve and as a simplified one. (S12)
- [ ] Magic points on parametric curves.
- [ ] Stringify parametric curves: stitch one curve's points to another layer's.

## Jitter, etc.

- [ ] what functions added to vary
- [ ] create nodes work

## Features: keep or drop

One line per feature, from the feature list of 25 December. Say which to drop.

## Features: Home


## Features: Draw


## Features: Draw objects


## Features: Figures


## Features: Patterns and Gallery


## Features: Utilities


## Features: App-wide


## Features: found in the full sweep

Added 25 December after going through the menus, tabs, keys and commands.


## Open issues

Collected 31 December 2026: questions to Barry that are not yet answered, and findings not yet looked into.

- [ ] **The "More" menu**: the list of what goes in the More menu.
- [ ] **Retire the caption `...` menu and Figures Commands**: decide whether they go, now that the icon bar and the Inspector carry their keys.
- [ ] **Arrow keys on a whole object**: should the arrow keys nudge a whole object, not only a selected handle?
- [ ] **Old scripts and patterns**: you keep the nine old pursuit scripts, `pursuit4` and the polar Patterns files for now, and will archive them yourself.
- [ ] **Move X, Move Y and Scale in Rose Family**: in a test they moved the handles but not the drawing. Find out whether this is Rose Family only or every Draw object, then fix.
- [ ] **Rose Family by hand**: Build 665 to 667 (W268, W270) have been tested by a script only.


## Added Items
