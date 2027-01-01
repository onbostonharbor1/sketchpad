# To Do

## Changes to check: 27 December

- [ ] **Weld on a spoke tip resizes the object**: The object's radius changes to meet the weld; a weld that would pull another weld apart is refused with a note; welds are found about 20 px around the click. (B604)
- [ ] **Spokes weld starts then tips; no crash on a rim nail**: The starts weld first, then the tips, and one Undo takes both back. The rim weld gives no red error. (B606)
- [ ] **Centroid drop welds; disc over the centroid; cursors**: A dashed ring shows the handle it would weld to; on release the two sit together and weld. The weld disc shows over the diamond. The cursor is a resize arrow over corners and side squares and a hand over a handle or point. (B607)
- [ ] **Layers welded at two spots move together; Alt-drag a weld**: The other layer takes the same move and the welds stay. A layer with one shared spot, a locked layer and a template layer are left alone. The Alt-drag slides the weld with no crash. (B608, B609)
- [ ] **Home Scrapbook subtab**: Scrapbook lists the ticked items in frames by status; Categories lists the rest. The eight old favorites are in Scrapbook. An open error puts a red dot on the subtab holding the item, and each view has its own Errors frame. (B605)
- [ ] **Even spacing on library curves**: At 0 the points are as before, bunched at the cusps; at 1 they are evenly spaced along the curve. (B610)
- [ ] **Vary tab: Spacing bias, Jitter, Jitter mode, seed and spread**: The ranges are small (Jitter 0 to 4, Spacing bias -0.1 to 0.2): the change is sensed more than seen. Shake is gone. At 0 every curve draws as before. Bell leaves most points near home and sends a few further. (B611, B614)
- [ ] **Curve Chooser**: Only the chosen curve's settings show. The single-curve objects still work. (B612)
- [ ] **Harmonographs**: The first two carry their real titles and draw as before; the third has two pendulums on each axis with decay. (B617, B618)
- [ ] **Voronoi V2 handles and nine Turtletoy scripts**: A dragged site redraws its cells at once; changing Seed lays the handles out again. Each turtletoy script draws and its header names the author, address and licence. (B619)
- [ ] **Differential growth and flow field scripts**: Each draws a loop or flow lines and reruns after a drag. No two lines cross in the growth scripts. Nail spacing above 0 gives evenly spaced nails. (B620, B621)
- [ ] **Mesh scripts**: The mesh redraws at each drag; differentialMesh grows from a small grid or a loop without tangling. (B622)
- [ ] **Sand Spline and Convex Hull**: Sand Spline scatters dots about a curve. The hull and its strings follow each drag. (B623)
- [ ] **Branching Growth**: A tree of circles grows from each seed without overlaps and stays on the canvas; Marks changes what is drawn. (B625)
- [ ] **Helper files out of the Generative list**: No engine or helper file (repulsion, verlet, meshes and the Engine files) appears; they live in the lib folder. No error says a module has no runPattern(). (B626)
- [ ] **Docs brought up to date**: Parametrics matches the code after Build 623; Gallery Scripts covers the scripts with their attribution; the tutorials name Even spacing, the Vary tab and the Curve Chooser. (B624)
- [ ] **Curve control above the tabs**: Draw > Curve Chooser, and a Curve Chooser layer in Figures. The Curve control stands above the Standard / Shape / Vary buttons; choosing a curve shows only that curve's settings. (B627)
- [ ] **Nails preview: Save Images and alignment marks**: Figures > Nails preview. The buttons read Add mark and Save Images. Add mark puts a black cross in the picture; drag it; right-click removes it; Ctrl+Z undoes. Save Images writes two files, the nail image and a second one, <name> canvas.png, the Draw canvas shrunk to fit 8.5 x 11 inches. The marks appear in the saved nail image; reopening the figure keeps them. Utilities > Settings has Alignment mark arm and line width. (B628)
- [ ] **Save image for Snagit left the commands**: Figures caption menu and Figures Commands: no Image heading and no Save image for Snagit item. (B629)
- [ ] **Welds on Regular Polygon Touch and Corner**: Figures: insert two Regular Polygon Touch layers (or Corner) and right-click where their corners meet. They weld; Nails shows nails along the sides. (B632)
- [ ] **Single-curve objects and Old Inner Star removed**: Draw has no Curves category, and Curve Stitch has no Old Inner Star. Curve Chooser (Parametrics) still offers every curve. Figures > Insert... has no Curves group; the Figures list no longer has the test2 category; no error bar at start-up. (B631)
- [ ] **Curve Chooser moved; two new Curve Stitch objects**: Draw > Parametrics lists Curve Chooser (it no longer sits in Curves). Draw > Curve Stitch has Regular Polygon Corner and Regular Polygon Touch; both draw, with a Steps slider, and have no Break apart. The old single-curve objects are gone (see B631). (B630)

## Changes to check: 28 December

- [ ] **Check Missing Images: Make missing pictures button**: Utilities > Tools > Check Missing Images. When pictures are missing, a Make missing pictures button stands under the list. Press it: only those pictures are made, then the page says how many were made, which scripts were skipped because they animate (not errors) and which failed, and lists what is still missing. With nothing missing there is no button. (W216)
- [ ] **No filter box above the category lists**: Home, Draw, Patterns, Figures > Categories, Gallery and Utilities lists have no search box above the frames. Recent still shows under Commands. (W217)
- [ ] **Swirl Flow Stitch (Gallery > Scripts > Generative)**: Curves start along a line and follow a flow bent by swirl handles; neighbouring curves are stitched. Start = Circle starts them round a circle; Reverse crosses the strings; Show flow lines draws the curves in grey; dragging a handle redraws. (W218)
- [ ] **Planet Stitch**: Earth and Venus, 365 nails and 365 threads, draw the five-fold rose. The other pairs and Custom change the pattern; Drift turns it slowly so threads miss the nails. (W219)
- [ ] **Reflect and Stitch**: A curve and its reflection in a line you place with two handles, with a thread from each nail to its mirror image. Offset joins to a mirror nail further along. Ties and Curve and reflection can each be switched off. (W220)
- [ ] **Reflective Network**: Seeded nodes above a mirror line, joined by the Link rule, reflected, with vertical ties. The same Seed gives the same picture; Moment scrubs the nodes along small loops (0 and 1 are the same). (W221)
- [ ] **Stitched Containers (trial)**: Three to six overlapping stitched circles, each with a handle at its centre; dragging a handle moves that circle and its pattern. (W222)
- [ ] **Curve Chooser: Lissajous Width and Height**: With Curve = Lissajous, Width and Height stretch the figure across and up (0.1 to 2). They are hidden for the other curves. At 1 and 1 the picture is as before. (W223)
- [ ] **Intersections: near misses, mark size and colour (Parametrics)**: Parametrics, Show intersections ticked, shows Near miss (px), Mark size and Mark colour; unticked, they are hidden. At 0, 4 and red the picture is as before. Raising Near miss also marks places where lines pass within that many pixels without crossing. (W224)
- [ ] **All pairs: Least gap and Greatest gap**: With Stitch = All pairs (Curve Chooser, Ellipse, Polygon), Least gap and Greatest gap limit how far apart two points may be along the list. 120 points, closed: defaults 7,140 lines; Greatest gap 10 leaves 1,200, a band of short chords round the rim; Greatest gap 40 leaves 4,800 and opens a hole in a circle's middle half its radius across; Least gap 10 leaves 6,060 and Least gap 50 leaves 1,260, which only trims the rim: the long chords still run through the middle, so Least gap alone does not open the middle. (W227)
- [ ] **Gallery: Archive or Delete ends without an error**: Archive or Delete on a Gallery script (caption menu) finishes without the red error "getCategoryMap ... not yet loaded". The page reloads and shows the next script of the category (the one before, if the last was removed), or the category list if it was the only one. Delete removes the file; Archive moves it. (W225)
- [ ] **Notes: several notes, pins and delete**: Home > Notes: make two new notes, pin one, delete one, and look at the Help browser's Notes group. (W229)
- [ ] **Placeholder thumbnails**: Utilities > Tools > Check Missing Images: a script that animates or fails gets the Picasso placeholder, and a failed one is listed again at the next check. (W230)
- [ ] **Match step points**: Right-click a layer's number, then Match step points on a line welded at both ends to one other line; Figures Commands > Check matches. (W231)
- [ ] **Right-click weld that cannot be kept**: Right-click where two lines cross and an existing weld would be pulled apart: the weld is made and the broken one shows red. (W232)
- [ ] **Figures category list from the folders**: A new figure in a new category shows in Figures > Categories. (W233)
- [ ] **Refresh keeps the tab and subtab**: F5 returns to the same tab and subtab. (W234)
- [ ] **Place mode**: Place and Done buttons; zoom to the selected point; strip; one screen pixel arrow steps; markers keep their size. (W235)
- [ ] **Show welds panel**: Figures Commands > Show welds lists the figure's welds, with how each was made; select and delete from the list. (W236)
- [ ] **Move to category**: Caption menu > Move to category... on a Patterns or Gallery item moves it, with its picture, help page and hint script, to another category of the same list. (W237)
- [ ] **Fast gate and pre-push hook**: npm run hooks:install once; then every git push runs the fast gate first (about 15 seconds). (W238)
- [ ] **Command search and gesture card**: Command search (Ctrl+K) and the gesture card (?), on branch newGUI (W239)
- [ ] **Magic points on Regular Polygon, Corner and Touch**: Magic points on the curve-stitch regular polygons: slider and points on every side (W240)
- [ ] **Status line**: Status line under the canvas: hint, zoom and error count (newGUI) (W241)
- [ ] **Inspector**: Inspector pane at the right of a figure: layers, selection, Delete (newGUI; the welds list moved to the Weld tab, W250) (W242)
- [ ] **Figures Commands headings, and the search finds them**: Figures Commands panel grouped under Figure, Library, Welds; Ctrl+K finds its commands (newGUI) (W243)
- [ ] **Tool palette**: Tool palette on a figure: Move, Weld, Nail, Pan, Place and keys M W N H (newGUI) (W244)
- [ ] **Layers in the Inspector, Undo and Redo**: Layers in the Inspector; Undo and Redo at the right of the tab bar (newGUI; the Library is now the Insert panel, W249; the controls are back in the left column, W250) (W245)
- [ ] **Error badge opens the red bar**: The red error bar no longer opens by itself at start-up; the status line's badge opens it (newGUI) (W246)
- [ ] **Undo and Redo beside the tabs**: Undo and Redo sit at the right of the tab bar, above the strip under the tabs. (W247)
- [ ] **Tab bar strip, icons, no search box**: The strip under the main tabs runs to the right border; Undo and Redo are pictures; no Search commands box (newGUI) (W248)
- [ ] **Insert panel replaces the Library pane**: The Insert key opens the groups; the mouse over a group shows its pictures; the left column has no Library (newGUI) (W249)
- [ ] **Controls back in the left column; Weld tab**: The controls are in the left column again; a Weld tab follows Vary with the welds list and the selected weld (newGUI) (W250)
- [ ] **Caption menu order**: The caption menus of Patterns, Gallery, Draw and Figures list their commands in the order you gave. (W251)
- [ ] **Move to category keeps imports working**: Moving a script that other scripts import changes the import paths too, and Archive or Delete refuses such a script. (W252)
- [ ] **Move to category: alphabetical list**: The categories in the Move to category dialog are in alphabetical order. (W253)
- [ ] **Edit Manifest: Show in scrapbook**: On Home, the Edit Manifest dialog has a Show in scrapbook checkbox with no text after it. (W254)
- [ ] **Icon bar**: A column of icons at the left of the canvas holds the tools, the figure keys and the zoom keys; nothing lies over the drawing, and there is no blank band above the canvas (newGUI). (W255)
- [ ] **Weld tool shows the weld information; narrower layer column**: The Weld tool brings the Weld tab forward on the left; the layer column at the right is narrower (newGUI). (W256)
- [ ] **Moved scripts still run (catch up of 31 December)**: After the file moves (polar16 and polar17 to Patterns > parametrics, the Ideabook ok and possible pictures to Builds, joinedParabsBand to Combinations, alternatingShapes and manyRowsColumns to Multiple, arcsAndInner to builds) every moved script opens and draws, and the scripts that import them have the new paths (newGUI). (W257)
- [ ] **Prev and Next zones leave the icon bar alone**: On Patterns and Gallery, a click on a zoom key zooms and does not change the item (newGUI). (W258)
- [ ] **One light tint on the icon bar, caption row and Inspector**: The icon bar, the caption row and the Inspector have one light tint of the tab's colour; the canvas stays white (newGUI). (W259)
- [ ] **No divider above the top group of the icon bar**: The icon bar has no line above its first group (newGUI). (W260)
- [ ] **Selection readout beside the Line and Parabola keys**: On a figure the selection readout is in the caption row, right of the Line and Parabola keys (newGUI). (W261)
- [ ] **Cornu spiral gallery script**: Gallery > Scripts > Spiral has a Cornu Spiral script: a true Euler spiral with a Stitch control (newGUI). (W262)
- [ ] **Pursuit, all controls**: Gallery > Scripts > Pursuit has a script with every chase control and a Show points checkbox (newGUI). (W263)
- [ ] **Pursuit, break apart**: Gallery > Scripts > Pursuit has a copy of the script with Break apart and Distance (newGUI). (W264)
- [ ] **Rose Family**: Draw > Parametrics has Rose Family, and Figures can insert it (newGUI). (W265)
- [ ] **Ideabook picture 0514 restored**: Gallery > Ideabook > ok has picture 0514 again, matching its hint script (newGUI). (W266)
- [ ] **Home keeps its zoom keys**: The zoom keys at the lower left of Home are still there after a visit to another tab (newGUI). (W267)
- [ ] **Rose Family in Draw**: Rose Family has a picture and a flyout of 14 saved settings in Draw > Categories (newGUI). (W268)
- [ ] **Narrow Inspector with the names off**: On a figure, the layer column shrinks to the numbers when the names are hidden (newGUI). (W269)
- [ ] **Rotate and hover text**: Rose Family's Rotate is on the Standard tab, and every control shows a hover text over its slider (newGUI). (W270)
- [ ] **Rose Family nails and Skip**: Rose Family has Nails, Skip, an Outline tick box and a live Vary tab (newGUI). (W271)
- [ ] **Rose Family second harmonic**: Rose Family has Second amplitude, multiplier and phase (newGUI). (W272)
- [ ] **Rose Family Width and Height**: Rose Family has Width and Height sliders (newGUI). (W273)
- [ ] **Rose Family Copies**: Rose Family has a Copies slider (newGUI). (W274)
- [ ] **Density scripts list their own controls**: The nine density scripts have their controls written out in each file (newGUI). (W275)
- [ ] **Density and Fourier scripts after the move**: The density and Fourier helper files now sit in lib folders in Gallery > Scripts (newGUI). (W276)

## Changes to check: 25 December cleanup


## Changes to check: controls


## Optional Changes

- [ ] **A Point scaffold**: (Barry, 27 December: "Add points tbd to worklist."). To be decided. A free point that other layers weld to: a hub or anchor with no parent curve (for example three curves welded to one point), placed by hand, as the scaffold artifacts (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve in `utilities/artifacts/`) are. It would be the way to have points on their own layer, for the cases where there is nothing to derive them from. The design is open: its handle, how it draws, whether it appears in the printed template, and whether it is just the existing green point promoted to a layer.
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

- [ ] **voronoiCells.js on v1.1**: should the gallery script `voronoiCells.js` also be on `v1.1`?
- [ ] **The "More" menu**: the list of what goes in the More menu.
- [ ] **Retire the caption `...` menu and Figures Commands**: decide whether they go, now that the icon bar and the Inspector carry their keys.
- [ ] **Pre-push hook**: run `npm run hooks:install` once in the clone on your PC, so the fast gate runs before every push.
- [ ] **Arrow keys on a whole object**: should the arrow keys nudge a whole object, not only a selected handle?
- [ ] **The `?` card for v1.1**: does v1.1 get the `?` card?
- [ ] **Zoom keys on category pages**: Home shows the zoom keys under its cards; Patterns, Gallery and Utilities hide them on their category lists. Keep it so, or show them there too?
- [ ] **Old scripts and patterns**: you keep the nine old pursuit scripts, `pursuit4` and the polar Patterns files for now, and will archive them yourself.
- [ ] **Move X, Move Y and Scale in Rose Family**: in a test they moved the handles but not the drawing. Find out whether this is Rose Family only or every Draw object, then fix.
- [ ] **Tests not run**: the full `tabSwitch` suite and the nightly suites have not been run since Build 659; `batchDec4` failed before Build 660 at "S27 attach to a nail" and is not investigated.
- [ ] **Rose Family by hand**: Build 665 to 667 (W268, W270) have been tested by a script only.


## Added Items
