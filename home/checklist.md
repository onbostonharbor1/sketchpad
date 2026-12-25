# To Do

## Changes to check: controls

- [ ] **Rectangle in a saved template** comes in where it was saved, not at the default corners. (RC1)
- [ ] **Radiate Undo** takes back one move at a time. (RAD1)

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

- [ ] **To Do checklist**: Hand-check list with ? guides, add item, purge. Impact if removed: Low. homeChecklist, homeTickList (about 400 lines) and part of the node list handling. Your hand checks need a new home. (F1)
- [ ] **Errors list**: Errors the app has logged. Impact if removed: Low. homeErrors (54 lines); the error list file is shared with the badges. (F2)
- [ ] **Categories by status**: Categories grouped by status. Impact if removed: Low. A Home view and its frame in navigation. (F3)
- [ ] **Results**: Results pictures. Impact if removed: Low. homeResults (about 200 lines). (F4)
- [ ] **Help: design, reflections, build documents**: Reading pages inside the app. Impact if removed: Low. Reading pages; homeHelp and helpTree are shared with Tutorials. (F5)
- [ ] **Tutorials 1-26**: Lessons inside the app; must be kept current. Impact if removed: Low in code. Removes lesson pages and the upkeep of keeping them true. (F6)
- [ ] **Notes**: Your notes. Impact if removed: Low. homeNotes (77 lines); uses the help editor. (F7)
- [ ] **Problem bar**: Shows problems at the top. Impact if removed: Low. homeAlert (168 lines); error reporting calls it, so unhook there. (F8)

## Features: Draw

- [ ] **Category filter and Recent**: Find an object by name or recent use. Impact if removed: Low. Part of categories.js (shared, 584 lines). Saves little. (F9)
- [ ] **Handles and arrow nudge**: Move and size by dragging or arrow keys. Impact if removed: High. interactor.js is used by about 22 files, Figures included. Not worth removing. (F10)
- [ ] **Undo and Redo in Draw**: Step back and forward. Impact if removed: Medium in Draw (drawUndo, 145 lines). Shared undo.js stays. (F11)
- [ ] **Sweep, with Random**: A grid of pictures across one or two settings; shared with Figures. Impact if removed: Medium-low. drawSweep (296) plus figureSweep (69). Also removes Sweep a layer in Figures. (F12)
- [ ] **Animate**: Animates the drawing. Impact if removed: Low. drawAnimate (219 lines). (F13)
- [ ] **Step**: Builds the drawing stitch by stitch; shared with Figures. Impact if removed: Medium. drawStep (167); Figures Step through goes too, and drawUtilities has hooks for it. (F14)
- [ ] **Break apart / Put together**: Splits an object into its pieces; also in Figures. Impact if removed: Medium-high. draw/breakApart, figureBreakApart (245) and parts of five objects and the layer menu. Wedges and Spread depend on it. (F15)
- [ ] **Secondaries (save, archive, delete)**: Saved variations of one object; Figures Insert offers them too. Impact if removed: High. secondaryObjects, secondaryRequests (313) and about 10 other files. Your saved variations would be lost. (F16)
- [ ] **Duplicate object**: Second copy of the object. Impact if removed: Low. (F17)
- [ ] **Reset Parameters**: Back to defaults. Impact if removed: Low. (F18)
- [ ] **Show Script (Draw)**: Shows the object's code. Impact if removed: Low. (F19)
- [ ] **Notes on an object**: Your note for one object. Impact if removed: Low. drawNotes; Figures also reads these notes. (F20)
- [ ] **Edit Manifest (Draw)**: Change name and listing data. Impact if removed: Low in Draw only; the same dialog serves six other places. (F21)
- [ ] **Save as PNG**: Picture file of the drawing. Impact if removed: Low to medium. drawExport (295) is shared with the menu commands. (F22)
- [ ] **Save as Pattern**: Turns the drawing into a pattern. Impact if removed: Medium-low. Part of drawExport and the writer service. (F23)
- [ ] **Guides tick boxes**: Show construction guides. Impact if removed: Low to medium. drawGuides and the guides control; templates and Figures have their own. (F24)
- [ ] **Wave, Waves, Shake**: Vary tab: points pushed in and out, or jittered. Impact if removed: Low to medium. shapers and ringShared; affects 11 curve and shape objects. Saved drawings using it change shape. (F25)
- [ ] **Growing chords**: A stitch whose reach grows line by line. Impact if removed: Low to medium. connectors and ringShared; same 11 objects. (F26)

## Features: Draw objects

- [ ] **Cycloid (now on Experiment)**: Impact if removed: Low. One file. A cycloid pattern also uses its drawing code. (F27)
- [ ] **Ellipse, chords in (inEllipse)**: Impact if removed: Low. One file; 4 pattern or gallery scripts call it. (F28)
- [ ] **Circular Parabola**: Wedges and Spread in Figures depend on it. Impact if removed: High. Break apart, wedges, Spread and saved figures lean on it. (F29)
- [ ] **Circular Parabola, multi**: Impact if removed: Medium. One file, but wedge code names it. (F30)
- [ ] **Inverse star**: Impact if removed: Medium-low. Its file, its break apart and wedge slide code. (F31)
- [ ] **Regular polygon**: Impact if removed: Low. Its file and break apart. (F32)
- [ ] **Archimedean spiral**: Impact if removed: Low. One file; ringShared stays. (F33)
- [ ] **Astroid**: Impact if removed: Low. One file; also named in curves and density plot code. (F34)
- [ ] **Cardioid**: Impact if removed: Low. One file; other code draws cardioids without it. (F35)
- [ ] **Epicycloid**: Impact if removed: Low. One file. (F36)
- [ ] **Hypocycloid**: Impact if removed: Low. One file. (F37)
- [ ] **Limacon**: Impact if removed: Low. One file. (F38)
- [ ] **Lissajous**: Impact if removed: Low. One file. (F39)
- [ ] **Rose**: Impact if removed: Low. One file; 1 script calls it. (F40)
- [ ] **Superellipse**: Impact if removed: Low. One file. (F41)
- [ ] **Line**: The basic line. Impact if removed: High. Figures, templates and many scripts use it. Keep. (F42)
- [ ] **Parabola**: Impact if removed: High. Figures keys, welding and notes use it. Keep. (F43)
- [ ] **Radiate**: Impact if removed: Low. Its file; the radiate drawing code is also used by patterns. (F44)
- [ ] **Parametrics**: Impact if removed: Medium. Its file, drawParametrics (188) and drawing notes. (F45)
- [ ] **Regular pursuit**: Impact if removed: Low. Its file and break apart. (F46)
- [ ] **Ellipse**: Impact if removed: Medium. Shared ellipse code and the ellipse template stay; Figures names it. (F47)
- [ ] **Polygon**: Impact if removed: Medium. Shared polygon code and the polygon template stay; Figures names it. (F48)
- [ ] **Rectangle**: Impact if removed: Medium. Figures templates and containers use rectangle code. (F49)
- [ ] **Linked circles**: Impact if removed: Low. Its file and drawLinkedCircles (183), if no script needs it. (F50)
- [ ] **Mystic rose**: Impact if removed: Low. One file; its drawing code stays for patterns. (F51)
- [ ] **Mystic rose ellipse**: Impact if removed: Low. One file. (F52)

## Features: Figures

- [ ] **Figure categories and catalog**: File figures into categories. Impact if removed: Medium-low. Catalog and category screens; figures already filed need somewhere to show. (F53)
- [ ] **Insert picture**: Put an image behind the figure. Impact if removed: Low to medium. The insert panel; figures holding pictures lose them. (F54)
- [ ] **Guides: ruler, alignment grid**: Aids that are not nailed. Impact if removed: Medium. alignmentGrid and part of figureTemplates; many files check for guides. (F55)
- [ ] **Templates: line, rectangle, polygon, circle, grid, curve, bounding box**: Frames that objects weld to. Impact if removed: High. Templates are what welds hang on: catalog, panel, frame slide and Utilities editing. (F56)
- [ ] **Insert Figure (containers)**: A figure used inside a figure; enter and leave. Impact if removed: High. figureContainers, figureEditors, insert (about 500 lines) and special cases in about 10 files. Big gain in simplicity. (F57)
- [ ] **Container edge welds: none, translate, full**: How a container's edges hold. Impact if removed: Low to medium. An option inside containers. (F58)
- [ ] **Layer names, lock, state marks**: Layer strip. Impact if removed: Low. Part of the layer panel. (F59)
- [ ] **Sealed layers**: A layer closed to changes. Impact if removed: High. Wedges and built-in frames depend on sealing; it cannot go alone. Special cases in 14 files. (F60)
- [ ] **Duplicate layer**: Impact if removed: Low. (F61)
- [ ] **Layer groups**: Group rows in the strip. Impact if removed: Medium. Threads through panel, centroid, undo and compare. (F62)
- [ ] **Move, turn, resize, stretch box**: Handles around a layer. Impact if removed: High. Core handles (figureCentroid, 744 lines). (F63)
- [ ] **Multiple selection (Ctrl+click)**: Impact if removed: Medium. Selection logic in pointer and panel; groups depend on it. (F64)
- [ ] **Welds (right-click, drop)**: Join points so they move together. Impact if removed: Keep. The point of Figures. (F65)
- [ ] **Weld on a third layer**: Impact if removed: Medium. Cases inside weld code; simplifies it somewhat. (F66)
- [ ] **Pin a weld**: Impact if removed: Low to medium. (F67)
- [ ] **Slide a weld (Alt-drag, frames)**: Impact if removed: Medium. figureFrameSlide (115) and hooks in layers. (F68)
- [ ] **Broken weld marks**: Disc shows a weld that could not hold. Impact if removed: Low. Removing it hides failures; not advised. (F69)
- [ ] **Crossing marks**: Where a right-click can weld. Impact if removed: Medium-low. figureMagic (315), but welds are then made only by dropping. (F70)
- [ ] **Curve points and pivot**: Weld to a point on a curve; layer turns about it. Impact if removed: Medium, worth it if unused. figureCurvePivot (128) plus cases in welds, points and the mover. (F71)
- [ ] **Break apart in Figures**: Splits a layer into pieces. Impact if removed: Medium-high. figureBreakApart and the layer menu; wedges go with it. (F72)
- [ ] **Wedges**: Wedge groups from a broken parabola. Impact if removed: Medium-high. figureWedges (143), group rows, spread, sealed cases. Special cases in 18 files. (F73)
- [ ] **Spread**: Pull wedges apart like petals; needs wedges. Impact if removed: Low. figureSpread (139) and a slider and handles. (F74)
- [ ] **Rigid move**: Impact if removed: Low to medium. (F75)
- [ ] **Show All, See points, Show Templates**: View switches. Impact if removed: Low. (F76)
- [ ] **Live Repeat**: Repeated copies of a layer that stay linked. Impact if removed: Low. figureRepeat (131) and small parts of draw and panel. drawTransform also has repeat code. (F77)
- [ ] **Sweep a layer**: Sweep grid for the chosen layer. Impact if removed: Low. figureSweep (69). (F78)
- [ ] **Step through**: Build the figure stitch by stitch. Impact if removed: Low. A command and a few hooks. (F79)
- [ ] **Compare Figures**: Overlay with saved version or another figure. Impact if removed: Low. figureCompare (177). Clean to remove. (F80)
- [ ] **Save as, Duplicate figure**: Impact if removed: Low to medium. (F81)
- [ ] **Save as template**: A figure becomes a reusable template. Impact if removed: Medium. Template saving; your own templates depend on it. (F82)
- [ ] **Archive, Reset, Edit Manifest (Figures)**: Impact if removed: Low to medium. Archive and manifest dialogs are shared. (F83)
- [ ] **Undo and Redo in Figures**: Expected everywhere. Impact if removed: Keep. (F84)
- [ ] **Nails preview**: Nail positions, ruler, rings on close nails. Impact if removed: Medium. figureNailPreview (290); nail positions are still needed for welds. (F85)
- [ ] **Save image for Snagit**: Impact if removed: Low to medium. figureImage (331). (F86)
- [ ] **Hit radius and weld snap radius**: How near is near enough. Impact if removed: Low. Two settings. (F87)
- [ ] **Zoom, pan, Fit**: Basic viewing. Impact if removed: Low gain. (F88)

## Features: Patterns and Gallery

- [ ] **Pattern categories and run**: Run patterns with Prev and Next. Impact if removed: Medium-low. About 1,000 lines of tab code plus 5,200 of pattern scripts, which could be archived. (F89)
- [ ] **Show Script, Notes, Help (Patterns)**: Impact if removed: Low. (F90)
- [ ] **Create Thumbnail, Edit Manifest, Archive (Patterns)**: Impact if removed: Low. (F91)
- [ ] **Ideabook**: Picture collection. Impact if removed: Low. Part of the Gallery tab. (F92)
- [ ] **Gallery patterns**: Picture collection. Impact if removed: Low. Part of the Gallery tab. (F93)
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

- [ ] **Error bar, log and badges**: Impact if removed: High. Used throughout; keep. (F110)
- [ ] **Resizable left column**: Impact if removed: Low. controlResize (75). (F111)
- [ ] **Standalone Draw (draw.bat)**: Impact if removed: Low. A separate page and entry file. (F112)
- [ ] **Codespace support**: Run it on GitHub. Impact if removed: Low. Setup files only. (F113)
- [ ] **Nested solver (common/solveNested)**: Not used by the app; kept at your direction, 20 December. Impact if removed: Low. 56 lines and its test. (F114)

## Features: found in the full sweep

Added 25 December after going through the menus, tabs, keys and commands.

- [ ] **Draw: Experiment subtab**: Keeps an object in Draw and out of Figures. Impact if removed: Low. One command, one subtab and a manifest flag; without it every object appears in Figures. (F115)
- [ ] **Control tabs (Shape, Vary and so on)**: Groups an object's sliders. Impact if removed: Low to medium. The control renderer; objects with many sliders become one long list. (F116)
- [ ] **Slider value typing and double-click reset**: Type an exact value, or go back to the default. Impact if removed: Low. Part of rangeWidget. (F117)
- [ ] **Outline and Show intersections tick boxes**: Draw the shape itself, or mark where lines cross. Impact if removed: Low. The intersection search stays for Parametrics and crossing marks. (F118)
- [ ] **Help on an object or page (Help, Create Help)**: Your own help pages, written in the app. Impact if removed: Low to medium. help.js and the help editor; the editor is shared with Notes and Reflections. (F119)
- [ ] **Open in VS Code**: Opens the file behind what is showing. Impact if removed: Low. A menu item and one service request. (F120)
- [ ] **Drawing time limit**: Stops a drawing that runs too long. Impact if removed: Low code, but a runaway script could then hang the page. Keep. (F121)
- [ ] **Commands panel**: The slide-in panel of each tab: Rebuild & Validate, Help and that tab's commands. Impact if removed: High. Most tabs put commands in it. (F122)
- [ ] **Several figures open at once**: New figures in their own subtabs. Impact if removed: High. Figures is built around them. (F123)
- [ ] **Save and open figures**: Save, the Save key, Ctrl+S, opening from Categories and Catalog. Impact if removed: Keep. (F124)
- [ ] **Add to / Remove from Categories**: Keeps a saved figure in Catalog only. Impact if removed: Low. One button and a manifest flag. (F125)
- [ ] **Layer colour**: Color... in the layer menu. Impact if removed: Low. (F126)
- [ ] **Delete layer**: Impact if removed: Keep. (F127)
- [ ] **Green points**: A click on a nail marks it; adds nothing to the template. Impact if removed: Low. A marker kept with the welding points. (F128)
- [ ] **Magic points on rectangles, polygons and containers**: Extra places on the sides to weld to. Impact if removed: Medium. Cases in the weld, point and container code, with its own tests. (F129)
- [ ] **Radials template**: Equal-angle lines from a centre. Impact if removed: Low. One file and its entry in the list of templates. (F130)
- [ ] **Ideabook Run script**: Hint scripts that redraw a picture's idea. Impact if removed: Low in code. The button, its overlay and the hint scripts with their shared routines. (F131)
- [ ] **Utilities Result subtab**: Shows what a tool reported. Impact if removed: Low, but the tools would need another place to report. (F132)

## Open issues

- [ ] **The checklist**: CLAUDE.md says both not to update it unless told and to add a line for every hand check. 12 December: it changes with every feature; 14 December: not in a build. (OI1)
- [ ] **Welding on drop**: A handle dropped on a handle welds (20 December). 9 December, weld templates: weld by click, not on drop. (OI2)
- [ ] **Parametrics placed or fitted**: The review proposed placed; you answered that fitting is fine with your scaling of the output. (OI3)
- [ ] **Tests in reports**: CLAUDE.md asks for test runs after every build. 12 December: do not mention tests unless asked; 18 December: when you say not to run them, do not. (OI4)

## Added Items
- [ ] **Drag to add a line or parabola**: drag from the Line or Parabola button into position on the canvas. Remove the pencil key. An end point or midpoint near an end point or midpoint of another object snaps to it and is welded, including the midpoint of a parabola (where its two lines join).
