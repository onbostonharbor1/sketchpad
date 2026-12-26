# To Do

## Changes to check: 25 December cleanup

- [ ] **Patterns menu** has Edit Manifest and Archive, and no Create Thumbnail. (W108)
- [ ] **Draw** has no Save as PNG, no Undo or Redo keys and no Undo or Redo in its menu; a handle move, a slider and Reset still put the star on the subtab. (W109, W111)
- [ ] **Open in VS Code** in Draw's menu opens the object's own file in VS Code; Show Script is gone from Draw (other tabs keep it). (W110)
- [ ] **Category lists** have no filter box and no Recent column, on Draw, Figures and Gallery. (W112)
- [ ] **Reset** is the last button of every script panel (Gallery, Patterns, Utilities), puts the settings back to what the script declared, and Undo takes it back. The five Curve Stitch scripts have no Reset of their own. copilotAnimation's Reset (it restarts the simulation) is unchanged. (W113)
- [ ] **Errors** show only in the red error bar: each has a Tick checkbox; after a restart the errors still open in the logs and the last manifest check's problems are in it; Home has no alert bar and no Errors subtab. (W114)
- [ ] **Home > Help** opens a browser tab with Tutorials, Design, Reflections, Build Documents and docs; a page opens in the frame, its link opens it alone; New reflection and Edit in VS Code open files in VS Code. Check how a Markdown file from docs shows with your Firefox extension. (W115)

## Changes to check: controls

- [ ] **Rectangle in a saved template** comes in where it was saved, not at the default corners. (RC1)

## Version 1.2

- [ ] **Chained point counts**: a group of counts where changing one changes all, held to the narrowest range. (TP9)
- [ ] **Grouping macros**: Decide whether to have groupings of macros, and how a member's own setting works inside a grouping. Keep the guide kind separate from the group type. (VB3)
- [ ] **Reflection**: Discuss whether reflecting a wedge is useful. No reflect command is planned until then. (BA6)
- [ ] **Chords in Ellipse**: Taper smooth, Spacing and Closest at were deleted on 21 December. If the inner curve still shows facets, crowd the chords locally opposite the start point (Rotation moves that place): one setting for how tight, one for how far it takes to return to normal, and the count does not change. (S32)

## Joined Shapes

- [ ] **Joined shapes** scripts finish (Gallery > Scripts > Curve Stitch: Joined Parabs, Joined Parabs Band, Joined Parabs Band Linked, Many Joined Parabs). Figure out a joined shaped algorithm. joined shapes can have multiple objects.

## Pursuit curves

- [ ] **Pursuit**: Finish bringing into the draw registry: Pursuit (temp) is in Draw; the pursuit engine in the Ideabook scripts (pursuitEngine.js) is still to become a draw function. (S7)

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

- [ ] **Results**: Results pictures. Impact if removed: Low. homeResults (about 200 lines). (F4)

## Features: Draw

- [ ] **Guides tick boxes**: *NEED MORE INFORMATION** Show construction guides. Impact if removed: Low to medium. drawGuides and the guides control; templates and Figures have their own. (F24)
- [ ] **Growing chords**: *NEED MORE INFORMATION* A stitch whose reach grows line by line. Impact if removed: Low to medium. connectors and ringShared; same 11 objects. (F26)

## Features: Draw objects


## Features: Figures

- [ ] **Insert Figure (containers)**: A figure used inside a figure; enter and leave. Impact if removed: High. figureContainers, figureEditors, insert (about 500 lines) and special cases in about 10 files. Big gain in simplicity. (F57)
- [ ] **Container edge welds: none, translate, full**: *NEED MORE INFORMATION* How a container's edges hold. Impact if removed: Low to medium. An option inside containers. (F58)
- [ ] **Layer names, lock, state marks**: Layer strip. Impact if removed: Low. Part of the layer panel. (F59)
- [ ] **Sealed layers**: A layer closed to changes. Impact if removed: High. Wedges and built-in frames depend on sealing; it cannot go alone. Special cases in 14 files. (F60)
- [ ] **Layer groups**: Group rows in the strip. Impact if removed: Medium. Threads through panel, centroid, undo and compare. (F62)
- [ ] **Weld on a third layer**: Impact if removed: Medium. Cases inside weld code; simplifies it somewhat. (F66)
- [ ] **Pin a weld**: Impact if removed: Low to medium. (F67)
- [ ] **Slide a weld (Alt-drag, frames)**: Impact if removed: Medium. figureFrameSlide (115) and hooks in layers. (F68)
- [ ] **Curve points and pivot**: Weld to a point on a curve; layer turns about it. Impact if removed: Medium, worth it if unused. figureCurvePivot (128) plus cases in welds, points and the mover. (F71)
- [ ] **Break apart in Figures**: Splits a layer into pieces. Impact if removed: Medium-high. figureBreakApart and the layer menu; wedges go with it. (F72)
- [ ] **Wedges**: Wedge groups from a broken parabola. Impact if removed: Medium-high. figureWedges (143), group rows, spread, sealed cases. Special cases in 18 files. (F73)
- [ ] **Spread**: Pull wedges apart like petals; needs wedges. Impact if removed: Low. figureSpread (139) and a slider and handles. (F74)
- [ ] **Rigid move**: Impact if removed: Low to medium. (F75)
- [ ] **Show All, See points, Show Templates**: View switches. Impact if removed: Low. (F76)
- [ ] **Live Repeat**: Repeated copies of a layer that stay linked. Impact if removed: Low. figureRepeat (131) and small parts of draw and panel. drawTransform also has repeat code. (F77)
- [ ] **Sweep a layer**: Sweep grid for the chosen layer. Impact if removed: Low. figureSweep (69). (F78)
- [ ] **Compare Figures**: Overlay with saved version or another figure. Impact if removed: Low. figureCompare (177). Clean to remove. (F80)
- [ ] **Nails preview**: Nail positions, ruler, rings on close nails. Impact if removed: Medium. figureNailPreview (290); nail positions are still needed for welds. (F85)
- [ ] **Save image for Snagit**: Impact if removed: Low to medium. figureImage (331). (F86)
- [ ] **Hit radius and weld snap radius**: How near is near enough. Impact if removed: Low. Two settings. (F87)

## Features: Patterns and Gallery

- [ ] **Scripts and Run overlay**: Scripts that draw, by category. Impact if removed: Medium. Script runner is shared with Patterns and Home; hundreds of scripts stop being reachable. (F94)
- [ ] **Control hover help, script Undo, script history**: Impact if removed: Low to medium. scriptUndo and history serve other tabs too. (F95)

## Features: Utilities

- [ ] **Check Missing Images**: Impact if removed: Low. 41 lines. (F96)
- [ ] **Check Figure Files**: Guards saved figures. Impact if removed: Low. 89 lines. (F97)
- [ ] **Validate Draw Registry**: Guards the draw objects. Impact if removed: Low. 223 lines. (F98)
- [ ] **Create Category**: Impact if removed: Low to medium. Also offers the save-as dialog. (F99)
- [ ] **Get Equation of Line**: Impact if removed: Low. 32 lines. (F100)
- [ ] **Control Macro Defaults**: Impact if removed: Low. 89 lines. (F101)
- [ ] **Show Logs, Debug log on/off**: Impact if removed: Low. But you lose a way to diagnose faults. (F102)
- [ ] **Regenerate thumbnails, size, on/off**: Impact if removed: Medium if thumbnails go (about 700 lines, many callers); low for just these commands. (F103)
- [ ] **Lab: Backgrounds, Color**: Experiments. Impact if removed: Low. About 950 lines, nothing depends on them. (F104)
- [ ] **Templates subtab**: Edit templates. Impact if removed: Medium. Editing goes; templates stay. Removes the Figures host in Utilities, one of the tangles. (F105)
- [ ] **Settings**: All preferences, in groups. Impact if removed: High for all of it; low for single settings. (F106)
- [ ] **Print image (inches to pixels)**: In Settings. Impact if removed: Low. (F107)
- [ ] **Rebuild & Validate, remove missing entries**: Repairs the file lists. Impact if removed: Low, but you lose repair of the file lists. (F108)
- [ ] **Record timings**: Measures speed. Impact if removed: Low. instrument.js (108) and calls in about 7 files. (F109)

## Features: App-wide

- [ ] **Nested solver (common/solveNested)**: Not used by the app; kept at your direction, 20 December. Impact if removed: Low. 56 lines and its test. (F114)

## Features: found in the full sweep

Added 25 December after going through the menus, tabs, keys and commands.

- [ ] **Outline and Show intersections tick boxes**: Draw the shape itself, or mark where lines cross. Impact if removed: Low. The intersection search stays for Parametrics and crossing marks. (F118)
- [ ] **Green points**: A click on a nail marks it; adds nothing to the template. Impact if removed: Low. A marker kept with the welding points. (F128)

## Open issues

- [ ] **Welding on drop**: A handle dropped on a handle welds (20 December). 9 December, weld templates: weld by click, not on drop. (OI2)
- [ ] **Parametrics placed or fitted**: The review proposed placed; you answered that fitting is fine with your scaling of the output. (OI3)

## Added Items
- [ ] **Drag to add a line or parabola**: drag from the Line or Parabola button into position on the canvas. Remove the pencil key. An end point or midpoint near an end point or midpoint of another object snaps to it and is welded, including the midpoint of a parabola (where its two lines join).
