# To Do

Shown on Home, To Do, where each line has a checkbox. Every line says where to click and what you should see,
using the names as they appear on screen. The **Checking guide** (Home, Help, Build Documents, Checking guide) has
the same ids, with longer steps and pictures where a line is not enough.
If something does not match, Add item saying what you saw, and tell me.
Revised 4 December 2026: the dated sections are folded into the topics they belong to, ticked and stale lines are gone,
and the sections are numbered from 1. Ids are kept, so the Checking guide still matches. Lines an automated test
already checks are left out.
6 December 2026 (Phase A4): points mode is gone, so its lines went; section 5 now holds all of Figures, undo and the
new way of working included (FG1e went: with joins and slides refused, a weld no longer comes apart in ordinary use).
9 December 2026: section 6 is rewritten for the respecified templates (TP1 to TP13).

## 1. Starting up and the tests on the PC

## 2. Every tab, menus and Commands

## 3. Home and Help

## 4. Draw

## 5. Figures
- [x] RC2 Figures, Insert Object, Shapes, Rectangle, then Commands or the layer panel: the Square tick box is there; ticking it makes the rectangle square about its corner opposite corner 1 (12 December: a check, the control is in the object file; no code change)
- [ ] IU1 Figures, Inverse Star, then Commands, Break apart (or the layer menu): the object becomes one Parabola per wedge, each a separate layer, welded at its shared radial and at the centre. The picture does not change; there is no Wedge object (13 December, item 12)
- [ ] WG1 Draw, Curve Stitch, Inverse Star: the Wedge object is gone from the library and from Insert Object; Figures' Break apart pieces are Parabolas, not Wedges (13 December, item 12)
- [ ] RC3 Draw, Shapes, Rectangle: a Rectangular tick box, ticked by default, keeps the corners at right angles. Unticked, a dragged corner moves alone and the others stay put. Square still makes the sides equal (13 December)
- [ ] DS1 Drag a weld mark (a point shared by two or more layers): every layer welded to it, directly or through other layers, moves by the same amount; bend rules apply where an arm would otherwise be pulled apart. Drag a free handle (one with no weld mark): only that handle moves, even when the template or another line is welded nearby (reworded 13 December; 12 December; 8 December, D1)
- [ ] WL1 Figures: right-click a layer's number (or use the layer menu) and tick "Locked weld" with a weld selected: the weld does not slide when Alt-dragged, and Delete refuses to remove it (13 December, item 16). A plain drag still moves the welded group. Untick to unlock (12 December, 13 December)
- [ ] WL2 Figures: the "Locked weld" item is in the layer menu, not the Commands panel. Greyed when no weld is selected; ticked when the selected weld is locked (13 December, item 16)
- [ ] DE1 Draw, open an object, caption menu, Edit Manifest: change the title or status, press OK: the object's card in Draw shows the new title. Cancel leaves it as it was (12 December; 14 December, item 14)
- [ ] DP1 Draw, Commands: the Draw Maintenance panel holds Do not use in Figures, then Save as PNG, Save as Pattern, Save as Secondary and Delete Secondary. The caption menu no longer has the three saves or Delete Secondary. Save as Secondary is greyed on a secondary; Delete Secondary is greyed unless a secondary is open (12 December; 14 December, item 14)
- [ ] RC1 Insert Object, Shapes, Rectangle (or Draw, Shapes, Rectangle): four red handles, one on each corner. Drag one: the corner opposite it stays put and the other two follow, so it stays a rectangle. Rotation (°) turns it about its middle; Square makes the sides equal with the corner opposite corner 0 moving; Steps sets the points on each side, every corner a point (12 December; 14 December, item 14)
- [ ] BA1 Figures: a Rectangle, Break apart: four Lines, one side each, and each side is welded to the sides it meets at a corner (the four corners stay one point each). (13 December, item 20)
- [ ] BA2 Figures: a Circular Parabola (and Circular Parabola (Multi), each copy), Break apart: one Parabola per radial, each with two arms (the spoke and the rim arc beside it). The pieces that meet at the centre or on the rim are welded there (13 December, item 9)
- [ ] GD1 Draw, Inverse Star: tick Bisector guide: grey lines start at the centre and bisect each wedge between two neighbouring nodes. Untick: they go. A guide is never recorded as arms and is not stitched (13 December, item 1)
- [ ] GD2 Figures, Inverse Star (or another object with a centre), Break apart: a grey Bisectors guide appears as its own layer, one bisector from the centre per wedge. Nothing is drawn for its weld. Move the object's centre point: the guide moves with it (13 December, item 2)
- [ ] GD3 Figures, Break apart on an object with a centre: the centre weld is locked. Alt-drag does not slide it and Delete does not remove it (13 December, item 7)
- [ ] RM1 Figures, Break apart an object, then select one piece and open the layer menu: Rigid move is ticked. Move the piece: every piece welded to it moves by the same amount. Untick Rigid move: moving that piece moves it alone. Tick again to restore (13 December, items 4 and 21)
- [ ] MS1 Draw, Curve Stitch, Regular Polygon with a Figures Break apart: each wedge is its own layer; moving one moves the pieces welded to it at its radials (13 December, item 8)
- [ ] MS2 Draw, Shapes, Rectangle and any object with a Sweep settings or Animate button: Sweep settings and Animate are the dialog titles; Step is the menu item (13 December, item 11)
- [ ] MS3 Figures, a figure: Alt-press on a weld slides it along its line; Alt-press on a handle moves that handle as a plain press does. No other Alt action (13 December, item 10)
- [ ] AT1 Automated: tests/stages/dec13.mjs (run in the complete tab test, and alone with npm run test:stage -- dec13) checks the 13 December items: centre guide, rigid move, template carry, Regular Polygon and Circular Parabola pieces, Edit Manifest greyed, and the Inverse Star guide control. It does not check the picture of a Draw break apart display or the order of drawing (13 December)
- [ ] RP1 Figures, Regular Polygon, Break apart: each radial wedge is one piece, and the pieces weld where they share a radial (13 December, item 8)
- [ ] TM1 Figures, a template (guide or frame) chosen, with objects welded to it: move, turn or resize the template with the box; the welded objects move, turn or stretch with it. A template has no weld of its own added (13 December, item 6)
- [ ] TM2 Figures: a template is an ordinary object with a role. An object welded to a template moves, turns and resizes with it; the template also moves when the object does, as with any weld. A frame is not held back when something welded to it cannot follow (13 December, item 5). The frame stage test (tests/stages) still expects the old frame rules and is not yet rewritten
- [ ] DB1 Draw, an object with pieces (Inverse Star, for example), caption menu: Break apart. Ticked, its pieces are drawn behind it as a display; not saved and not part of the object. Unticked, they go. Greyed for an object with no pieces (13 December, item 3)
- [ ] RG1 Draw, Curves and Draw, Shapes: every curve and shape (Archimedean Spiral, Astroid, Cardioid, Epicycloid, Hypocycloid, Limacon, Lissajous, Rose, Superellipse, Polygon, Ellipse) draws as before, and its Size, Steps, Spacing, Outline, Stitch, Skip, Factor, Color and Line width work. One check of each is enough (12 December; 14 December, item 14)
- [ ] FB1 Figures, Commands panel, Break apart: with a layer chosen that has pieces, the button is enabled; it breaks that layer apart, the same as the layer menu. Greyed when the layer cannot break apart (12 December, decided 10 December)
- [ ] DR1 Draw: change a Square, Rotation or Line Size control on a Rectangle: the red handles move to the new corners, not left on the old ones (12 December, Draw only; Figures draws its own handles)
- [ ] FM1 Figures, a saved figure, caption menu, Edit Manifest: change the title or status, press OK: the figure's card in Figures, its category shows the new title. On an unsaved figure, Edit Manifest is shown greyed out, not hidden. The open figure's tab shows the new title at once (13 December, item 13)
- [ ] FP1 Figures, Commands: Save, Save As..., Save as template... and Archive are buttons in the panel, under the Editing settings. Save and Save As... ask for a category and name the first time. Archive is greyed for an unsaved figure. Archive moves the saved file to the archive folder and closes the figure's tab; edits since the last save are named in the question first (reworded 13 December; 12 December)
- [ ] FN1 Figures: a note that is not an error (for example "Weld: layers 3, 2. Drag to slide it along a line; Delete removes it.") has no Tick and goes at your next mouse press or key press. A refusal or stop ("Stopped: ...", "Not moved: ...", "Locked: ...") keeps its Tick (13 December)

## 6. Templates (respecified 9 December)
A template is a guide (grey, drawn against, never welded) or a weld template (blue, a frame: what is welded to it rides it).
Both come from Template...; your own are saved with Save as template... and kept in Utilities, Templates.

Stretching and sets of layers (TP1)

Riding a frame (TP2)
- [ ] TP2a Template..., Artifacts, Rectangle, then a Line across it; right-click where the Line crosses each side: two square weld marks (TP5). Drag the rectangle's diamond, turn it, resize it, or move Size %: the Line rides along, both marks stay dark
- [ ] TP2b Drag a corner of that rectangle with Rectangular ticked (the default): the corners stay at right angles and the opposite corner stays put, and the Line stretches with it. Untick Rectangular and the dragged corner moves alone. Square ticked makes the sides equal (13 December; 9 December's parallelogram rule is replaced)
- [ ] TP2c Weld a Circular Parabola (or any object) to a rectangle or a circle template at one place only, then move or stretch the template: it rides just the same
- [ ] TP2d Two templates overlapping: a right-click where they cross says "Two templates cannot be welded together."

Template points and guides (TP3)
- [ ] TP3a A Rectangle template's controls: one Steps slider, the same count on all four sides, with Rectangular and Square tick boxes; each side's points show as small dots. A Circle / Ellipse has one Points slider, its dots spaced evenly round it (13 December: the four Side sliders are removed)
- [ ] TP3b Weld a Line's end to a side between two dots, then change that side's points: the weld stays where it was (it may then sit between dots)
- [ ] TP3c Template..., Guides: Rectangle, Polygon, Circle / Ellipse, Grid, Ruler, Alignment grid, Bounding box. A guide is grey and has the same controls; a right-click on it welds nothing
- [ ] TP3d Drag another layer's handle near a template (guide or weld template): it jumps to the nearest dot; with the alignment grid showing, its Snap decides (to lines: anywhere on a side; off: no jump); Shift drags freely

Locked templates, marks, undo (TP4, TP5)
- [ ] TP4a With another layer chosen, a template shows no handle rings and a press on its corner does nothing; choose the template (its letter) and its handles work
- [ ] TP4b Delete a template layer: everything else stays where it is; the welds to it go
- [ ] TP5a A weld to a template is a dark square; between two ordinary layers it is a dark disc. Ctrl+Z after riding, sliding or welding puts the whole figure back

Your own templates (TP6, TP10)
- [ ] TP6a Build a small figure (a rectangle template and a line welded across it), then caption, Save as template...: asks a category and a name; the figure itself is unchanged
- [ ] TP6b In another figure, Template..., Templates lists it as "category: name"; insert it: one letter in the strip; choose it: its box moves, turns and stretches the whole of it; weld something to it: that rides it; it is not in Final or the Snagit image
- [ ] TP10a Utilities, Templates (it was Artifacts): Built-in (six pictures, click one to try it), then a card per category of your own with its picture; click one: Edit and Archive
- [ ] TP10b Edit: Figures opens it as its own figure with a note that figures holding a copy keep theirs; change it and Save: a figure that already had it is unchanged; Save As makes a variant
- [ ] TP10c Archive: it leaves the list (moved to that category's archive folder)
- [ ] TP10d Flattened artifacts you made before still insert from Template..., Artifacts and are listed under Flattened
- [ ] TE1 Utilities, Templates, Built-in: click a picture, then Edit: a new Figures figure opens holding that template as its layer. Change it, then Save as template...: it appears in the catalog under its category. Flattened artifacts: Edit does the same (12 December, worklist "Templates editable"; Barry, 9 and 12 December: editable and saved)

Template lines, sliding a weld (TP8, TP12)
- [ ] TP8a Tick Template lines (left, under See points): Show All and Final also draw the guides and templates; caption, Save image for Snagit... puts them in grey under the nails. Untick: as before
- [ ] TP12a A Line's end welded to a rectangle template: Alt-drag that end anywhere: it slides along the rectangle dot to dot, never leaves it, and the rectangle does not move; bring it near another template's side: it is welded there instead. Delete on the mark still unwelds

Kept from before (reworded)
- [ ] A1b Rectangle template, then a Parabola: drop a Parabola corner on a rectangle corner: "Welded."; drag the rectangle's other corners or move Size %: the Parabola rides
- [ ] A1d Alt-drag an attached handle: it slides along its line and stays welded; a plain drag moves the welded group with it; click a weld mark and press Delete: "Weld removed." (reworded 12 December: "Pulled loose." is gone)
- [ ] A2a Parabola button: its corner is joined (a weld disc there); drag the corner: both arms go together. Click its weld disc and press Delete to part them; Draw's Parabola and the Insert panel's are not joined
- [ ] A2b Template..., Guides, Alignment grid: grey lines over the whole canvas; its sliders change Horizontal spacing, Vertical spacing and Rotation; drag its red origin handle to move it
- [ ] A2c With the grid showing, drag a handle of another layer near an intersection: it snaps there while you drag; Snap: to lines snaps to the nearer line instead; Snap: off stops snapping
- [ ] A2d Hold Shift while dragging: the handle moves freely; the arrow keys nudge without snapping
- [ ] A2e A handle dragged onto a weld template's corner lying under the grid still welds (the corner wins over the grid)
- [ ] A2f Template..., Alignment grid again: the same grid is chosen, not a second one; the grid is not in Final or the Snagit image
- [ ] A3a Template..., Artifacts, Curve: two end handles; Bulge bows it either way, Skew leans the bow toward one end, Points sets the markers, evenly spaced along it
- [ ] A3b Attach a Curve's two ends to two corners of a Rectangle template, then drag the rectangle's corners: the curve rides and keeps its shape

Still to spec (from Q4 and S4)
- [ ] TPo Draggable alignment marks; inside an inserted template, only the handles not held by its own welds should be grabbable (now all of them are, while it is chosen)

## 7. Making categories (outside Figures)
- [ ] C1 Draw: ask me to give an object a new category (or change one's category value): after a restart, Draw shows the new category, and Patterns has a folder of the same name
- [ ] C2 Make a new folder in gallery/Ideabook (or gallery/Scripts) by hand with one picture (or script) in it: it appears as a category with its picture, with no manifest entry needed; delete it again
- [ ] C3 An empty new folder in Gallery or Patterns: no card for it and no error
- [ ] C4 Save as Pattern from an object in one of the newer Draw categories (Circles, say): it lands in Patterns, Circles
- [ ] C5 Figures, Save As... with a new category name: a new card appears in Figures, Categories
- [ ] C6 Utilities, Tools, Stuff, Create Category: type the number of a library, then a name: "Created. It will appear when it has its first item."; the folder is there and listed in that library's directoryRegistry.json. A name already there (any capitals) or one Windows refuses (a:b) is refused. For Draw, Patterns gets the same folder (TP13)

## 8. Patterns, Gallery and Utilities
- [ ] SB1 Utilities, Settings: the page starts with "Sketchpad build 502, 12 December 2026" (12 December; the build number and date are in ui/build.js)
- [ ] Z2 Utilities, Commands (Utilities Maintenance): one grey rule under Help, and no New category row (it is Create Category, in Stuff)
- [ ] Z1 Utilities, Tools, Stuff, Write Nothing writes nothing and returns nothing: it shows "(Script executed — no HTML returned)"
- [ ] LG1 Keep logs for (Utilities, Settings, Housekeeping; set to 7 days): a log older than 7 days goes by itself, with no button. Restart Sketchpad: old manifest and other logs are gone from utilities/logfiles. Open Utilities, Tools, Stuff, Show Logs: old error logs are gone too, unless one still has an error not yet ticked (Home, Errors). Empty the setting: nothing is deleted (12 December, worklist "Logs auto-delete")
- [ ] ST1 Utilities, Tools, Thumbnails: Thumbnail size and Thumbnails on or off are there. Utilities, Settings no longer has a Thumbnails group (12 December)
- [ ] ST2 Utilities, Settings: each group (Drawing, Figures: seeing, and so on) is a heading you click to open or close. All start closed, and each stays as you left it when you switch tabs. A changed value still takes effect at once (reworded 13 December; 12 December)

## 9. Help and tutorials (revised 4 December)

## 10. Decisions still yours

## 11. Open software tasks

Everything still to be coded, in no particular order. A line goes when it is built.

- [ ] S7 Incorporate pursuit into draw registry
- [ ] S8 **Delete Pursuit** (temp): the file, its import in main.js, its registry entry, its tests and approved picture, the help mention
- [ ] S16 Develop joined shapes algorithms
- [ ] S32 Chords in Ellipse, part 2 (part 1, Taper smooth, built 6 December; TS1): if facets remain after Taper smooth, local crowding opposite the start point (Rotation moves it), with Spacing (how tight) and Width (how far it takes to return to normal), the count unchanged; it would replace today's whole-loop Spacing, and Closest at goes. Waits for Barry to look

## 12. Version 1.0
- [ ] VB1 Break apart pieces move as one, for objects not built around a centre (Parabola, Rectangle and the rest): after a break apart, moving one piece moves them all by the same amount, and a checkbox in the layer menu (normally checked) turns it off. The bisector-line rule and the centre template come with the centre-based objects first (12 December)
- [ ] VB2 Controls as macros (Barry, 9 December; deferred to version 1, no instances yet). A control may be { widget: "macro", type: "guides" }, filled from one table in ui/controls/builders/conventions.js; any field written beside it overrides the table's. The starting value comes from the class defaults (normally false), and params list only differences. Replaces the name-only form (truncate: true), which nothing uses. First use: the background guides (VB1). The macro's third member, kind, picks which background is drawn (not "style", which is the group macro's type). One param, guides, holds false or a kind name, so a saved file needs the key only when a background is on. Background guides never record arms, so they cannot collect nails. Open: the kind names, and whether a group macro is used at all in the first version (deferred).
- [ ] Test frame capability
- [ ] Finish joined shapes scripts
- [ ] Welding where the visible curves (the stitching) cross, not only where the lines the points sit on cross
- [ ] Using an algorithm to define the placement of objects
- [ ] Creation of magic points: green points expected to become magic points (lobe tips, cusps, middles; the Phase 8b kinds removed in Phase A4). General strategy (Barry, 6 December): a weld on a magic point keeps its relative position when the object changes, as S38's welds do when a Line's count changes
- [ ] Welding a Line to a crossing point: a right-click right on a purple crossing mark welds the two lines where they cross, and nothing moves; a Line's end can then join that weld, so the image puts a nail at the crossing. Details in the note "Welding a Line to a Crossing Point" (Home, Help, Build Documents)

- [ ] Controls as macros (its own session; Barry, 9 December): a control may be { widget: "macro", type: "truncate" }, filled from one table (ui/controls/builders/conventions.js), any field written beside it overriding the table's (max: 15); groups become macros too (type: "style"); the starting value comes from the class defaults, so params list only differences. Replaces the name-only form (truncate: true), which nothing uses

## 13. Parametrics
- [ ] S2 Parametrics: answer the design questions, then build
- [ ] S12 Simplified-curve overlay
- [ ] Magic points for parametric curves
- [ ] Stringify parametric curves
- [ ] TP9 Chained point counts (parked here with parametrics): link a group of counts so changing one changes all
- [ ] Templates respecified (TP1 to TP13) were built 9 December; their checks are in section 6. TP9 is the one left, above

## Added Items
- [ ] Enhancement: I set up a system whereby a parameter type is really a control; that is, declaring line width expands. In the old days, this would have been an CPP expansion. Specifically, there is a control called "line width", and the system knows how to do dal with it.
- [ ] Play with figure 83


## 9. Moved from the nine docs checklists (13 December; to validate)

Barry (13 December): these lines were moved here from docs/CHECKLIST_*.md, which are deleted. Each is kept as written. Barry validates which are live; nothing is removed until he does.

### From CHECKLIST_A4.md

# Checklist: Phase A4, undo and the new way of working in Figures (6 December 2026)

The hand checks for Phase A4 (PHASES.md, "Phase A4"). Each id matches a line in Home > To Do, section 5 (Figures). The automated
tests (`npm run test:stage -- undo` and `npm run test:stage -- interaction`) already check the arithmetic; these checks
are about how it feels and looks in real use.

Words: a **nail** (or point) is one of the evenly spaced points on a layer's lines, where the stitching ends. A **green
point** is a marker you put on one. A **weld** joins points of two or more layers and shows as a dark **disc**. The
**small plus** shows which nail the mouse is on.

## Undo

**U1.** A new figure, Line button. Press Ctrl+Z. *See:* the Line goes. Ctrl+Y. *See:* it comes back. Open caption
**v**: under Edit, Undo (Ctrl+Z) and Redo (Ctrl+Y). On a new figure both are grey.

**U2.** With a Parabola: drag a handle and let go; slide Steps; Color... and pick a colour; drag the layer's blue diamond.
After each, Ctrl+Z. *See:* each change goes back in one step, and Steps shows its old value again.

**U3.** Right-click a layer's number > Delete layer. *See:* no question; the caption says "Layer N deleted. Ctrl+Z brings
it back." Ctrl+Z. *See:* the layer is back. Break apart a polygon, then Ctrl+Z. *See:* the polygon is back whole in one
step.

**U4.** Save As with a new name, change something, Ctrl+Z. *See:* the change goes; the figure keeps its new name.

## Points

**P1.** *See:* under Show All there is no Points Mode tick box.

**P2.** Two Parabolas. Rest the mouse on an arm of the one that is not chosen. *See:* a small black plus on the nail
nearest the mouse (within the hit radius).

**P3.** Click there. *See:* a green dot the size of a handle, with a black ring (selected); the other layer is now the
chosen one (its number highlighted, its sliders shown); the caption says "Green point on layer N".

**P4.** Arrow keys. *See:* the green point steps along its line one nail at a time, in the arrow's direction; with Shift,
ten. On a ring (Mystic Rose, a circle scaffold) it goes on round past the start.

**P5.** Drag the green point. *See:* it jumps nail to nail along its line (never off it) with the plus on it. Delete. *See:*
it goes. Escape, or a click on empty canvas, deselects a green point without deleting it.

**P6.** *See:* the handles of the layers that are not chosen show as pale red rings. Press one and drag. *See:* that layer
becomes the chosen one and the handle follows the mouse, in one motion.

**X1.** Two Parabolas whose arms cross. *See:* a small purple ring with a cross where the chosen layer's arms cross the
other's. Choose the other layer: the marks are for that one's crossings now. Two curves that only look as if they cross
(their stitching crosses, their arms do not) get no mark.

## Welds

**R1.** Right-click a crossing mark. *See:* "Welded: layers 1, 2." and a dark disc. The chosen layer did not move; the
other moved a little (a few pixels at most) so that its nearest nail lies exactly on the chosen layer's nail.

**R2.** *Changed by S37 (6 December), see CHECKLIST_dec6 B1 and B3:* the second weld now bends the joining arm instead
of being refused. As built in A4: Two Parabolas placed so their arms cross twice. Weld one crossing, then right-click the
other. *See:* "Not welded: it would pull another weld apart." Nothing moves. (If the nails already meet at the second
crossing it welds.)

**R3.** Right-click empty canvas. *See:* a message saying there is nothing to weld and that the stitching can't be welded.
Two plain Lines crossing, right-click the crossing. *See:* the same kind of message: a Line's only points are its ends.

**R4.** Put a green point on a Parabola's arm where another layer's arm passes, and right-click the green point. *See:* it
becomes a weld disc. Add a third Parabola whose arm passes through the weld and right-click the disc. *See:* "Welded:
layers 1, 2, 3."

**R5.** Template... > Artifacts > Rectangle. Drag a Parabola's corner near the middle of a side and right-click there.
*See:* the rectangle does not move; the Parabola's corner goes onto the side's nearest point, even though the Parabola is
the chosen layer.

**W2.** Click a weld disc. *See:* a black ring round it; the caption names its layers. Delete. *See:* "Weld removed.";
nothing moves.

**W3.** Drag a weld disc along one layer's arm. *See:* it moves nail to nail along that arm, and the other layer slides
along with it, whole. Start a drag across the other way. *See:* now it goes along the other layer's arm and the first layer
follows.

**W4.** *Changed by S37 (6 December), see CHECKLIST_dec6 B2:* the other layer bends to follow. As built in A4: Two
layers welded at two places (R2 with nails that meet). Drag either disc, or use the arrow keys on it. *See:* "Not moved:
it would pull another weld apart." and it stays.

**W5.** Drop a Line's end on another Line's end (an end-to-end join). Drag the joint. *See:* both Lines bend; the joint goes
anywhere, not only along a line. Arrow keys after a click on it: 1 px nudges.

**W6.** Drag a Line's end near the middle of a Parabola's arm and right-click. Then drag the Line's end handle. *See:* it
slides along the Parabola's arm.

## Templates and output

**T1.** Template... > Guides > Rectangle, then Artifacts > Line. *See:* in the strip, under the numbered layers, a and b.
Delete a, insert another template. *See:* it is a again.

**T2.** Caption **v** > Save image for Snagit... and Final. *See:* the same nails as before Phase A4: green points and weld
discs are in neither.

### From CHECKLIST_dec3.md

# Checks for the changes of 3 December

The one-line versions are in Home > To Do, section 20. Five branches, each built on the one before:
`claude/checklist-items`, `claude/pursuit-breakapart`, `claude/linked-circles-damaged-file`, `claude/phase-15-menus`, `claude/todo-and-weld`.
Checking out the last one gives you all of it.

**D2. Linked Circles.** Its circles now go through `drawCircle` (draw/drawUtilities.js). The picture is unchanged and
the circles still show in Final. In the stepping view each circle is one step.

**D3, D4. Phase 15.** Each tab has `<tab>Commands.js` (panel, caption, menu) and `<tab>Actions.js` (what the menu items
do). The panel itself is written once: `setCommandsPanel` in ui/commandsButton.js. Two small differences from before:
Gallery now says "Running Global Rebuild..." like the others, and the Figures panel's Help closes the panel (it used to
stay open behind help).

**W1. Tied corner (branch `claude/todo-and-weld`).** Dragging a handle used to mark its whole layer as moved, so the
other handle tied to it stayed behind. `followTiedHandle` (ui/figures/figureWeldMove.js) now moves that one handle.

**Damaged figure files.** Nothing to check by hand; `npm run test:errors` feeds seven damaged files to the app.

### From CHECKLIST_dec6.md

# The 6 December batch: what was built, and how to check it

Barry, 6 December 2026, while he was away: the items in To Do section 11 that were defined well enough to build. Built
on `claude/figures-redo`. The short lines are in Home > To Do (sections 2, 4, 5 and 8); the steps are here.

| Item | What | Files |
|---|---|---|
| S37 | Bend before refusing a weld | `ui/figures/figureWeldMove.js`, `figureWelds.js` |
| S36 | A larger plus over a point | `ui/figures/figureWeldMarks.js` |
| S33 | The objects with no lines, checked | (tests only) |
| S28 | Spacing for every curve and shape | `draw/ringObject.js` |
| S32 | Chords in Ellipse: Taper smooth (part 1) | `draw/drawEllipse.js`, `drawRegistry/inEllipse.js`, `classes/ellipseClass.js` |
| S31 | Show Script on every caption menu | `ui/draw/drawCommands.js`, `ui/figures/figuresCommands.js`, `ui/menuCmds.js` |
| S35 | The date made, in pattern scripts | `ui/draw/drawExport.js` |
| S34 | Undo in Draw and in scripts | `ui/undo.js` (new), `ui/draw/drawUndo.js` (new), `ui/scriptUndo.js` (new), `ui/figures/figureUndo.js` |

Left for Barry, because each needs his design or a decision first: S4, S5, S6, S7 and S8 (they conflict), S10, S11,
S13, S14, S16, S18, S32's second part, section 12 and Parametrics.

Help and tutorials are not revised (they wait for his word). Pages that will need it: Tutorial 7 and the Overview
`figures.html` (bending; the refusal message), `figuresUndo.html` (undo is now shared), any page naming the Notes popup's
Show Script button, and the Draw and Gallery pages (Undo and Redo; Spacing on curves; Taper smooth).

## S37 Bend before refusing

**B1.** Two Parabolas whose arms cross twice (insert two and drag one so its arms cross both of the other's). Right-click
one crossing: "Welded". Right-click the other. *See:* "Welded" again; the joining Parabola's arm bends about its corner,
its far end moving, and neither layer shifts. Of the points near the second crossing, the one that moves the far end least
is used.

**B2.** Then drag either weld disc along a line, use the arrow keys on it, or drag a handle of either Parabola. *See:* the
other Parabola bends to follow (its free end moves); both discs stay dark, none red.

**B3.** A Parabola whose one arm crosses both arms of the other. Weld one crossing, right-click the other. *See:* "Not
welded: it would pull another weld apart, and bending the line does not help (both its ends are held, the other weld is
on the same line, or it is a ring or a curve)." Nothing moves.

How it decides: a move is tried the plain way first (handle, else shift the whole layer). If that pulls another weld
apart, everything is put back and tried again with the layers welded elsewhere bending: the arm's end that is not held
(not in a weld, not a corner shared with another handle) moves so the point lands. A join or slide that still pulls a weld
apart is refused; a drag keeps whichever try leaves fewer welds apart.

A fix that came with it: a refused join or slide used to be put back with each object's update(), which reads restored
handles as a drag of the old shape (a Parabola's middle handle moves the whole arm), so a refusal could leave an arm
shifted. It is now rebuilt with init(), as when a figure is opened.

## S36 The plus

**P4.** Rest the mouse on a Parabola's arm. *See:* the plus is a little larger: arms 10 px, backing 11 px (were 7 and 8).

## S33 The objects with no lines

Checked by the tests (stage batchDec6) and by hand in a script: Circular Parabola, Circular Parabola (Multi), Chords in
Ellipse and Pursuit (temp) insert and draw with no error; a right-click on them says "Nothing to weld here ..."; a handle
dropped on another layer's handle welds, and dragging one makes the other follow. Boxes (temp) is not in the draw registry
at all (`drawRegistry/boxes.js` is loaded but never listed), so it cannot be inserted.

**OL1.** If you want to see it: insert two of any of them and drop one's handle on the other's.

## S28 Spacing for curves and shapes

**SP1.** Draw > Rose (or any curve or shape). *See:* Spacing and Closest at (°) under Points. Raise Spacing: the points
crowd toward Closest at (degrees round from the first point) and spread smoothly apart opposite it; the number of points
stays the same, and they stay on the curve. Spacing 0 is exactly as before, and saved files without it read as 0. The
same sliders show on a curve layer in Figures.

## S32 Taper smooth (part 1)

**TS1.** Draw > Chords in Ellipse, Mode Taper (Both). Move Taper smooth from 0 to 1. *See:* the tapers get longer (by up
to half again at 1) and the span of the chords eases in and out along an S-curve instead of a straight ramp, so there is
no corner where a taper meets the steady chords; the taper-out steps one node at a time at the hand-over. 0 draws exactly
as before. Start Taper and End Taper use it too.

Part 2 (local crowding opposite the start point, replacing the whole-loop Spacing) was to be built only if facets remain;
that needs your eye, so it waits (To Do S32).

## S31 Show Script

**SS1.** Draw > any object > caption menu v > Show Script. *See:* the side panel with the object's file from
drawRegistry/. Figures: Show Script is grey until the figure is saved; then it shows the saved figure's file
(figures/<category>/<name>.json). Patterns, Gallery, Utilities and Home had it already. Notes on any tab now has only
Open in VS Code.

## S35 The date made

**MD1.** Draw > any object > Save as Pattern. Open it in Patterns, caption v > Notes. *See:* a line "Made: 6 December 2026,
18:42" (the day and time it was saved) in its header. Only Save as Pattern's scripts get it; figures, flattened artifacts
and Draw's saved settings are JSON, not scripts, and are left alone.

## S34 Undo in Draw and in scripts

**UN1.** Draw > Parabola. Drag a handle, Ctrl+Z: it goes back; Ctrl+Y: it comes again. Move a slider, Ctrl+Z: the old
value, and the slider shows it. Caption menu v: an Edit group (Undo, Redo, grey when there is nothing to do), then the
object's items under Object. Reset Parameters is one Ctrl+Z. Each open object has its own list; a copied object starts
with none.

**UN2.** Gallery > Scripts > Curve Stitch > Joined Parabolas (M×N). Change Parabolas/Row, Ctrl+Z; drag a shared point,
Ctrl+Z. *See:* each comes back. The caption menu ends with Edit > Undo, Redo, but only for a script with sliders or handles
(scriptInfo); for any other script the menu is as before. Each run of a script starts with no steps. A script that keeps
state of its own outside its params comes back only partly.

How it is built: `ui/undo.js` keeps the lists, the steps, the arming of sliders and the Ctrl+Z / Ctrl+Y keys for every
tab; each tab gives it a "book" saying where the list lives, how to copy (Figures the figure, Draw and scripts the params)
and how to put a copy back. Figures' undo works as before through it. Patterns: a generated pattern has no sliders, so
there is nothing to undo; a hand-written pattern with scriptInfo gets the same undo as a Gallery script.

## To Do: bold and italic (added later on 6 December)

**TD1.** Home > To Do, Add item: `Check **two words** and *one*`. *See:* "two words" in bold and "one" in italics. In
the file (VS Code) the line reads as typed. An italic's text must start and end with something other than a space, so
`2 * 3 * 4` and a lone `*` stay as typed. Nothing in a line is read as HTML. Home > Errors uses the same list but leaves
its messages exactly as written. (`ui/home/homeTickList.js` withMarks; To Do turns it on with `marks: true`.)

### From CHECKLIST_dec7.md

# The 7 December batch: what was built, and how to check it

Barry, 7 December 2026: "update the code with the to do items", the items he raised on 6 and 7 December. Built on
`claude/figures-redo`. The short lines are in Home > To Do (sections 2 and 5).

| Item | What | Files |
|---|---|---|
| S40 | The alignment grid dimmed less when another layer is chosen | `ui/figures/figureDraw.js` |
| S38 | The Line's own points; Size and Turn | `drawRegistry/drawLine.js` |
| S42 | Points on Circular Parabola, its Multi, Chords in Ellipse, Pursuit | `draw/drawRegular.js`, those four registry files |
| S41 | Resize a layer by a corner of its box | `draw/drawTransform.js`, `ui/figures/figureCentroid.js` |
| S39 | Join two points of the same object | `ui/figures/figureWelds.js`, `ui/figures/figureWeldMove.js` |
| S13 | Show and hide held in state, one function | `ui/visibility.js` (new), 31 files |
| S14 | #categories and #drawControls declared in index.html | `index.html`, `ui/uiUtilities.js`, `ui/categories.js`, the renderer |
| S10 | One way for every tab to come back | `ui/setUI.js` and the six tab files |

Help and tutorials are not revised (they wait for Barry's word).

## S40
**G1.** A figure with the alignment grid; choose another layer. *See:* the grid at 60% strength, the other layers at 20%.

## S38 The Line
**L1.** Insert a Line. Points (2 to 60): that many evenly spaced points, ends included; the plus, green points and
right-click welds use them; Final and the nail image show every one. Size and Turn move the two ends about the middle by
however far the slider moves; nothing else is kept, so a saved figure opens with Size at 1 and Turn at 0 and the line
where it was left. A Line saved before has 2 points and looks as before.
**L2.** Weld something to an inner point, then change Points: the weld keeps its fraction along the line.

## S42 Points on the objects that had none
**SP2.** Circular Parabola (spokes and rim), Circular Parabola (Multi) (each copy), Chords in Ellipse (its ring), Pursuit
(its sides). The lines come from the same functions the drawing uses. A spoke's outer end is not a handle, so it cannot
bend: a second weld that would pull the first apart is refused.

## S41 Resize
**RS1.** Click the centroid; each corner of the box has a small square. Drag one: the layer grows or shrinks about its
centroid by the ratio of the mouse's distance from it now to at the press, proportions kept, never below 5%. It is a
`scale` in the layer's transform (none means 1), so the object is untouched. Welded layers follow; Ctrl+Z undoes; line
widths do not change. Shrinking packs the nails closer.

## S39 Two points of one object
**J1.** A Parabola from Insert Object has a loose corner. Right-click it: "Corner joined: layer N".
**J2.** Two arms of one Parabola crossing: right-click there. The nearer arm's point stays; the other's comes by its handle,
else its arm bends. "Joined: two points of layer N". Later drags keep the join: the other point follows by its handle or
by bending, never by shifting the layer. Refused, with a message, on a curve or shape (its points are fixed by its formula)
or when it would pull another weld apart. Not built: dropping a handle on a point partway along a line of its own object
(right-click does it; a handle dropped on another handle already welds).

## S13 Show and hide
**VS1.** `ui/visibility.js` is the only place `style.display` is set. A fixed element (with an id) is recorded in
`uiState.visibility` and applied; one built by code is set directly. setUI applies the record again after every tab
switch. Nothing should look different.

## S14 Declared containers
**VS2.** `#categories` (inside `#text`) and `#drawControls` (inside `#action`) are written in index.html. A tab switch
takes them out of the page; `declaredElement` puts them back, emptied, where a new one used to be added. Nothing should
look different.

## S10 Coming back to a tab
**RT1.** The convention is in setUI.js's header: state written as it changes, `uiState[tab].saved` for where a tab was
left, restore() when it is set, init otherwise. The save() hooks, never called, are gone. Each tab should come back as
before.

### From CHECKLIST_dec7b.md

# The second 7 December batch: what was built, and how to check it

Barry, 7 December 2026: "do items on your worklist", the six items he raised that evening while welding in Figures and
checking N6. Built on `claude/figures-redo`. Home > To Do (`home/checklist.md`) is not touched; the checks are here.

| Item | What | Files |
|---|---|---|
| W1 | An old weld already apart (red) no longer blocks a new weld | `ui/figures/figureWeldModel.js` (`apartPoints`, `newlyApart`), `figureWelds.js`, `figurePointer.js` |
| W2 | How the blue-green weld in `weldProblem.json` came apart | (finding, no change: see below) |
| W3 | Pivot-stretch: a line welded once turns and stretches about that weld | `ui/figures/figureWeldMove.js` (`heldOnArm`, `planBend`, `whyNoBend`), `figureWelds.js` |
| W4 | Crossing marks: a cross only where a right-click welds; hollow where it would not | `ui/figures/figureMagic.js`, `figureWelds.js` (`weldAtClick` with `trial`), `figureDraw.js`, `figurePointer.js` |
| W5 | Figures notes stay until Tick | `ui/figures/figurePointer.js` (`showWeldNotice`), `css/wrapper.css` |
| W7 | See points: every layer's points drawn on its lines; Ctrl+right-click flips it | `ui/figures/figures.js`, `figuresNav.js` (`setSeePoints`), `figureDraw.js` (`drawSeePoints`), `figurePointer.js` |
| W6 | A list of choices marks the chosen one (Parametrics' pattern variant) | `ui/controls/widgets/accordionWidget.js`, `drawRegistry/parametrics.js`, `css/parameterControls.css`, `selectWidget.js` |

Help and tutorials are not revised (they wait for Barry's word). Tutorial 7 still describes the old refusal message.

## W1 An old red weld
**R1.** Open `figures/test/weldProblem.json`. Right-click where pink, green and blue cross (upper left). *See:* "Welded:
layers 2, 3, 1." The red weld on the right stays red.

## W2 How the weld came apart (finding)
Resizing, turning and moving a layer by its centroid carry welded partners along: tried on `weldProblem.json`, the welds
that were whole stayed whole. What pulls a weld apart is a handle drag that asks too much: a layer welded to another in
two places cannot follow both by shifting or bending, and the drag goes ahead anyway, leaving the weld it could not keep
red. In the figure, dragging blue's far end did this to the three-way weld. A join, slide or right-click is refused in
that case; a drag is not. Whether a drag should stop instead is a question for Barry.

## W3 Pivot-stretch
**P1.** Insert a Circular Parabola, then a Line across it (Points 7) crossing a spoke and the rim. Right-click the spoke
crossing: welded. Right-click the rim crossing. *See:* welded; both ends of the Line moved, the Line turned a little and
stretched about the first weld, and both weld discs are dark.
**P2.** With the Line welded in those two places, right-click a third crossing. *See:* refused, and the message names
each layer and why it cannot move (a ring cannot bend; the Line is already welded at two places, or its nearest point is
already in a weld).
**P3.** A Parabola arm welded partway along whose corner is held is still refused (an end must be free on both sides).

## W4 Crossing marks
**M1.** Two Lines crossing, Points 2. *See:* a hollow purple ring (no cross) at the crossing. Right-click it: "Not
welded: layer N has no point near here ... Raise its Points, or drag an end onto the other line."
**M2.** Raise Points on both to 3. *See:* the ring gets its cross, at the nail where the weld will go. Right-click: welded.
**M3.** While dragging a handle or a slider, no marks. Let go: they come back, worked out for the new shape.
**M4.** A dense figure (two Circular Parabola (Multi) layers crossing): after a quarter of a second the tries stop and the
rest of the crossings show as grey hollow rings (not tried). A right-click on one still tries.
**M5.** A crossing that already has a weld disc has no mark.

## W5 Notes stay
**N1.** Make any right-click weld or refusal. *See:* the note in the caption stays, with a Tick button. Tick clears it; the
next note replaces it.
**N2.** A long note that wraps onto a second line in the caption moves the canvas down. A drag started just as that
happens still goes the way the mouse goes (the press point is worked out again on the first move).

## W6 Chosen choice
**C1.** Draw > Parametrics > Parametrics. *See:* in Select Pattern Variant, the chosen variant is bold with a tick. Choose
the other: the tick moves.
**C2.** Drop-down lists (selects) already showed their choice; a choice stored as a number now matches its option too.

## W7 See points
**S1.** In a figure, tick See points (left panel, under Show All). *See:* a small dot in the layer's colour on every point
of every visible layer's lines; green points, weld discs and handles stay on top. Untick: the dots go.
**S2.** Ctrl+right-click on the canvas: See points ticks; again: unticks. It never welds. The tick box follows.
**S3.** With the dots showing, right-click a crossing: the weld lands on the point the cross marks.

### From CHECKLIST_ideabook-scripts.md

# Checklist: what to check by hand on `claude/ideabook-scripts`

Branch from `claude/v1-errors` (2 Nov 2026). Hint scripts for the Ideabook, and a Run script button to see them.
Passes here: `lint:globals` (0 errors), `check:imports`, `check:ids`, `test:tabs`, `test:node` (115 passed),
`test:regression`, `test:scripts`, `test:errors`, `test:history`, and the new `test:ideabook` (the button, and all 282
hint scripts run without an error). Whether a hint is any use is for you.

**Setup.** `git fetch`, `git checkout claude/ideabook-scripts`, restart Vite and the Node service.

**I1. The button.** Gallery > Ideabook > Pursuit, open any image: **Run script** beside Prev and Next. Press it: the
hint is drawn in place of the photo, with its sliders on the left, and the button reads **Show image**. Next or Prev go
back to photos. In 3D, scans, ideas or generative (no scripts yet) the button is greyed.

**I2. The hints.** Pursuit 14, To Build 19, working 20, ok 95, possible 134 (3 not attempted). Each script's header
says what the image seems to be, what it is built from, and what was guessed; the Notes popup reads it. Images
with a figure number point to the figureNN() in the first StringThing.html that drew them. Four in To Build and three
point templates run your existing patterns (First Build, Overlapping Stars). Each folder's `scripts/_notDone.txt`
lists what has no script and why.

**I3. The shared routines.** `gallery/Ideabook/scripts/ideabookRoutines.js`: points, joining rules, stars, zigzags,
symmetry; its header lists them all. `stitchWith` is written as the proposed extension of `stitcher()`. Everything
draws through `drawLine`.

**I4. The pursuit engine.** `gallery/Ideabook/scripts/pursuitEngine.js`, in its own file to become a draw function.
Its header maps each script in `gallery/Scripts/Pursuit/` to the setting that covers it.

**Names.** A script is named after its image, except that `& , # ? % + ;` become `_` (the dev server will not serve
them in a file name).

**Undo:** revert the branch's commits, or simply delete the `scripts` folders; nothing else depends on them.

### From CHECKLIST_tier-a.md

# Checklist: what to check by hand on `claude/tier-a` (and `claude/codespaces`)

Each item is also a line on Home > To Do, where you tick it. Each says what to do and what failure looks like.
Undo for any item: `git revert` the commit named.

**Setup.** `git fetch`, `git checkout claude/tier-a`, `npm install`, restart Vite and the Node service
(`sketchpad.bat`).

**T1. Shapers and connectors** (a8f4411). `npm run test:shapers`: "20 shaper and connector tests passed". Read
`draw/shapers.js` and `draw/connectors.js`: each function has a block comment, and the header lists them
alphabetically. Nothing uses them yet except the tests; the Ideabook routines are yours to rewire. Failure: a test
fails, or a function you can't follow. Tell me which.

**T2. Step through the drawing** (50b9521). Draw > Cycloid > caption menu v > **Step through the drawing**. The left
column shows `|<  <  >  >|`, a slider and "Line N of N: (x, y) to (x, y), colour". The last line is red. Press `|<`:
only line 1 shows, in red, with a dot at its start. Press `>` a few times, drag the slider, move a Cycloid slider:
the drawing changes and stepping carries on. **Done stepping** draws everything again. Switch tabs while stepping and
come back: stepping has ended. Failure: lines missing after Done; the readout not matching the red line.

**T3. Errors as a checklist** (19e56b3, then the Show all and Purge change). Make an error: F12 console,
`setTimeout(() => { throw new Error("probe") }, 0)`. The red bar lists it with a **Tick** button. Tick it: it leaves
the bar. Make it again and reload: Home's yellow bar says "1 error is not yet ticked". Home > **Errors**: it's listed
with a checkbox. Tick it: it goes. Tick **Show all**: it's back, greyed and ticked. **Purge ticked**, then OK: it's gone
even with Show all. `utilities/logfiles/errors_<today>.txt` still has every line, plus "Acknowledged:" and "Purged:"
lines. Failure: an error that reappears after a tick without happening again.

**T4. Home > Notes** (19e56b3; help editor 2026-11-28). Shows `help/Notes/notes.html`, formatted. **Edit** opens it in
the help editor (TinyMCE); Save, then close the window: the new text shows.

**T5. Home > To Do.** This list. Tick an item: it goes. **Show all**: ticked items show greyed; untick one and it's
back. Type in the box and **Add item** (or press Enter): it's added at the end. **Purge ticked**, then OK: ticked lines
are removed from `home/checklist.md`. Open the file in VS Code: it's a plain Markdown task list, and you can edit it
there too.

**C1. A Codespace from the iPad** (claude/codespaces). On github.com, open the repository, choose the branch, then
Code > Codespaces > Create codespace. Wait for setup: it runs `npm install`, then `npm run dev:all`. Open port 5173
(Ports panel, or the pop-up). Sketchpad opens. Draw works. Figures > Save As works (it uses the Node service), and the
error log is written. Stop the Codespace when done (github.com/codespaces). Failure: "The Node service did not answer";
tell me what the terminal shows.

**C2. The PC after the Codespaces change.** Start as usual. Save a figure, Utilities > Show Logs, Regenerate
thumbnails: all still work. Failure: "did not answer" messages while the Node service window is running.

**T6. Inches and one-sheet SVG** (de9b798). Figures: a figure with discs. Caption menu: **Print size...** asks in inches
(type 8). **Nail size...** asks in inches; a new figure shows clearance 0.187 (3/16). **Print units: inches (switch)**
changes the questions to millimetres. **Save template as one SVG...**: answer OK for colours. A file downloads; open it
in a browser or Inkscape: nails in red, green, orange, blue, yellow in turn, and a 100 mm line at the top. Print it at
actual size and measure the line. Cancel instead gives black nails. **Print template...** still gives sheets. Failure:
wrong size; the line isn't 100 mm.

**T7. Sweep over two settings.** Draw > Cycloid > Sweep a setting... Choose a second setting with 2 pictures: a grid,
first setting across and second down, each labelled with both values. Click one: both sliders take its values. Type
"3, 5, 8" in a list box: those values are used instead of From and To.

**T8. Regression report views.** After any intended drawing change, `npm run test:regression`, then open
`tests/regression/report.html` (through Vite: http://localhost:5173/tests/regression/report.html). Each change shows
approved, now, an overlay (blue approved, red now, black where they agree), a flicker picture (click to start and stop)
and a difference picture (changed pixels in red). An item that legitimately varies a little can get its own allowance
in `tests/regression/tolerance.json`.

**T9. Function dictionary.** `npm run dictionary`, then open `docs/FUNCTIONS.md`: every function alphabetically, with
file:line and a line about it. "(no comment)" marks the functions still owed a block comment.

**T10. Controls by name alone.** `npm run test:controls`: 6 pass. Read `ui/controls/builders/conventions.js`. In a
script, `controls: { lineWidth: true, style: "group" }` gives a line-width slider and colour, line width and
transparency, with no further definition. Nothing existing changed (the regression test passes).

**T11. Intersections mark.** Figures: two crossing lines, Points Mode. The crossing is a purple ring with a cross;
middles are still open black diamonds. Clicking either still places a disc there.

**T12. Layer order.** Figures with three layers: click layer 1; it's drawn on top. Click layer 2; layer 2 is drawn on top
and layer 1 drops back to where it was. Choose layer 1, caption menu **Keep this layer on top**, then click layer 2:
layer 1 stays above the others below layer 2. Save and reopen: the kept order is saved; clicks never changed the file.

**T13. Clipping shapers.** `npm run test:shapers`: 22 pass. `inside(points, shape)` keeps the points inside a closed
shape, and `outside` those outside, for nails within a boundary or a hole in a pattern.

**T14. The deferred list.** `docs/TIERS.md` section 5 lists what wasn't built and what each item needs from you.

## 4 November, later

**H. Home > Help** (d62487e). Home > **Help**: contents tree left, page right. Three groups with counts. **Design** is the
Help browser's Overview, by subfolder. **Reflections** are your own topics, by title: **New reflection...** asks for a
title, creates `help/Reflections/<title>.html` and opens the help editor (the one the Help browser uses); **Edit**
edits a chosen reflection (greyed for the other groups). **Build Documents** are the docs/ documents A to Z: Markdown
converted to HTML, PDFs shown in a frame (not copied: they stay in docs/). After a docs/ change run
`npm run help:builddocs`. The Help browser shows the two new folders too. Failure: a group empty while the Node
service is running; an unformatted Markdown page; a reflection not listed after it was made.

**L. Lists from the folders** (0eb4a8e, d47f9a0). Every list (Patterns, Gallery, Utilities, Figures, Draw saved settings)
and the Home list come from the files in the folders (`node/libraryIndex.mjs`). manifest.json files are now only notes:
titles, statuses, order. Checks: the lists look as before (they were compared item by item and are identical); a new
file appears on reload without a manifest edit; a removed file leaves without breaking anything; Edit Manifest, Save
figure and Archive still work; `sketchpad.bat` no longer runs the manifest maintenance at start-up (Rebuild & Validate
still does). Failure: a category or item missing; a status not shown on Home. Undo: `git revert d47f9a0 0eb4a8e`.

**K. Comments** (1e9a6be). A comment above every function (299 added, comments only). `npm run dictionary` lists them in
`docs/FUNCTIONS.md`. Read a few files you know and tell me any comment that is wrong or unclear.


**O. Help Overview** (04efbad). Six pages have a "Changes, 3 to 5 November 2026" section at the top; four older pages
(dataFlow, sketchpadArchitecture, fileLayer, gallery) have a note that lists now come from the folders. Seven new pages
under Subsystems. Tell me anything wrong or missing.

## 5 November

**Checklist rewritten.** `home/checklist.md` was reviewed and rewritten by area (setting up, tabs, Home, Help, errors,
lists, Draw, curve library, Figures, scripts, Codespace, tests, reading, decisions), about 150 checks. Older ids (F, E, I,
T, H, L, K, O, C) are kept where the check is the same, so the details here and in the older checklists still apply.

**P. Curve library and shape palette** (76f3986). Twelve new Draw objects in two new categories: curves (Rose, Lissajous,
Epicycloid, Hypocycloid, Astroid, Cardioid, Limacon, Superellipse, Archimedean Spiral) and shapes (Rectangle, Polygon,
Ellipse). Each has a centre handle (moves it) and a size handle (resizes it; the Size slider follows, and moving the
slider moves the handle), Points, Outline (tick box), Stitch (None, Chords with Skip, Times table with Factor, All pairs; Skip and Factor shown only for their stitch), colour and line
width, and its own setting. In Figures: Rectangle, Polygon and Ellipse buttons in the caption beside Line and Parabola,
and a Curve... list; discs sit on any of a curve's points, and weld like any other disc. Names, including the three
ambiguous ones (polygon, ellipse, archimedeanSpiral), are in `docs/registryNames.md`. Run Regenerate thumbnails for Draw
once to give them pictures. Failure: an object that draws nothing at its defaults; a size handle that does not resize;
discs that do not follow the curve. Undo: `git revert 76f3986`.

**5 November, later.** The explicit, step-by-step version of every check, with pictures, is docs/CHECKING_GUIDE.md (Home > Help > Build Documents > Checking guide).

**Start-up port check** (f055db9, 16 November). `npm run check:ports` now runs first and stops the start if port 5173 or 5174 is already in use (before, `predev` ran it beside the servers with a single `&`, which could not stop anything). The Node service also exits with a plain message if its own port is taken. Checked on Linux only (busy and free ports, exit codes, the `&&` chain); the Windows launch through `sketchpad.bat` is what SP1 to SP4 cover. Failure: the second window keeps going instead of stopping; the first Sketchpad stops working when the second is started; a stray `node` still holds 5174 after you close the window (that case is not fixed: end it in Task Manager). Undo: `git revert f055db9`.

### From CHECKLIST_v1-errors.md

# Checklist: what to check by hand on `claude/v1-errors`

Branch from `claude/v1-finish` (2 Nov 2026). It makes errors visible, adds the registry and figure-file checks, and adds
Script history (VS Code's saved versions of a script, to run or compare).
Everything below passes here: `lint:globals` (0 errors), `check:imports`, `check:ids`, `test:tabs`, `test:node` (112
passed, 0 failed), `test:regression` (no drawing changed), `test:scripts`, and the new `test:errors` and `test:history`.

**Setup.** `git fetch`, `git checkout claude/v1-errors`, `npm install`, start as usual. Restart Vite if it was running
while files changed.

**E1. Error bar.** Start the app: no red bar. To see one, open the browser console (F12) and type
`setTimeout(() => { throw new Error("test") })`: a red bar appears above the page on every tab, saying what failed,
where, and that it was written to the error log. Do it again: "[2 times]". Dismiss clears it.

**E2. Error log.** Utilities > Tools > Show Logs: the list now has groups, Error logs first. Today's
`errors_<date>.txt` has one line per error, with its time. The "test" error from E1 is there once, not twice.

**E3. Start-up summary.** Reload: the Home tab's yellow bar says "The newest error log has N errors" with the latest
few, and its own Dismiss. A manifest problem, when there is one, shows above it as before.

**E4. A failing figure layer.** Hard to cause by hand; `test:errors` does it: the bar names the figure and layer
("Figure ..., layer 1 (drawLine): ..."), and the other layers still draw. Before, the figure lost that layer silently.

**E5. Validate Draw Registry.** Utilities > Tools > Validate Draw Registry: #text now lists every object as OK or
with its problems, from the same check that runs at start-up. The drawing check found one real breach of your
drawLine rule: **Linked Circles strokes its circles itself (`drawOneCircle`), not through `drawLine`.** Not changed;
your call. Parametrics shows grey "drawing not checked here": it fits itself to the Draw tab's canvas, which the
Utilities tab does not have. Click a name for detail, as before.

**E6. Figure files.** Utilities > Tools > Check Figure Files: one line per saved figure, OK or its problems. Opening a
figure with problems still opens it, as before, but names each problem in the error bar and the log.

**E7. Script history.** Open a pattern or gallery script, caption menu v > Script history...: the side panel lists every
version VS Code saved of that script, newest first. **Run** draws that version on the canvas, with its own sliders; the
file is not touched, and the panel's top line says which version is showing. **Diff** shows what that save changed (red
"-" removed, green "+" added, a few lines around each change); **against now** compares it with the file as it is.
**Run the file as it is now** goes back. Check: edit a script in VS Code, save, run it in Sketchpad, change it, save,
run, then open Script history: both saves are there. VS Code's limit is now 500 versions per file
(`.vscode/settings.json`); it applies from when VS Code reloads the setting. If the panel says there are no saved
versions for a script you have saved, tell me: it looks in `%APPDATA%\Code\User\History`.

**Undo:** `git revert 1a85701` (Script history), `git revert 45e1759` (errors and checks).

### From CHECKLIST_v1-finish.md

# Checklist: what to check by hand on `claude/v1-finish`

Everything below passes the automated checks in the Linux sandbox: `lint:globals` (0 errors, the 7 known warnings),
`check:imports`, `check:ids`, `test:tabs`, and the new `test:scripts`. `test:node` shows 100 passed and 2 failed ("app
Origin is allowed", "no Origin is allowed"); this branch does not change the Node service or that test, so the two
failures were there before. Please run `npm run test:node` on the PC and tell me what it prints.

The sandbox cannot see Windows, your real files, real printing, or how things feel to use. That is what this list is for.
Each item says what to do, what a failure looks like, and how to undo. Guesses on open questions are in
`docs/old/V1_FINISH_PLAN.md` (decisions G-1 to G-18); reverse any of them by saying so.

**Setup.** `git fetch`, `git checkout claude/v1-finish`, `npm install`, start as usual (`sketchpad.bat`). If many files
change while Vite is running, stop and restart it.

**F1. Figure files (item 1).** Make a figure with two objects and a weld; Save As. Open the saved `.json` in VS Code:
it has `format: 1`, `createdBy`, `units`, `scale`, `nail`, and each layer has `lid` ("L1", "L2"), `objectVersion`,
`role` and `includeInOutput`. Close and reopen the figure: everything as left. `docs/FIGURE_FORMAT_V1.md` describes every
field. Failure: Save refuses with "not in the expected form" (tell me the message). Undo: `git revert c433871`.

**F2. Settings stay private (item 2).** Draw > Cycloid: change the radius and colour. Figures: insert a Cycloid. It starts
with the defaults, not your Draw values. Patterns: run the Cycloid pattern made from Draw, then go back to Draw: your values
are still there. Failure: a Figures Cycloid starts with the Draw values. Undo: `git revert a49bfea`.

**F3. Scripts in any order (item 3).** Patterns and Gallery: run many scripts, then `curvedArcsInnerStar`,
`complicatedParabolas` and `arcsAndInner`. Each draws. Circled numbers in pattern scripts start from the beginning each
time. `npm run test:scripts` runs all 185 in order and shuffled. Failure: one of the three fails after others have run.
Undo: `git revert 05db9fe`.

**F4. Magic points (item 4).** Figures: insert two crossing lines, tick Points Mode: small open diamonds at the middle of
each line and where they cross. Click a diamond: a disc lands exactly there. Move one line: the disc on the crossing stays
on the crossing. Insert Parametrics: its lobe tips (and cusps on some settings) have diamonds. Failure: a disc that leaves
the crossing, or diamonds in odd places (tell me where). Undo: `git revert c0bfd6c`.

**F5. Print aids (item 5).** On a figure with discs, caption menu v:
1. Print size...: give the width you want in mm. The menu now shows the scale.
2. Nail size...: give diameter and clearance (default 2, 3).
3. Show nail spacing problems: pairs too close are ringed in red; the message counts them.
4. Leave layer out of print: the layer's number gets a dashed box; its discs are not printed.
5. Print template...: a new window. Page 1 has the 100 mm calibration line and scale bar. **Print it at 100% (Actual
   size) on your printer and measure the line with a ruler. It must be 100 mm.** Then check a nail sheet against the
   figure; a large figure spans several sheets with + marks in the overlap.
Failure: the line is not 100 mm (tell me what it measures and your printer settings), or nails in the wrong place. Undo:
`git revert 2355814`.

**F6. Templates (item 6).** Figures caption: Template... > Rectangle, Circle, Ruler, Bounding box. Each is grey; drag its
handles; the ruler's length shows beside the layer name (in mm once the print size is set). Show All and Final leave them
out; they never print. The X beside a guide's number hides it; choosing the same template again brings it back. Menu >
Use layer as scaffold on an ordinary layer: its number goes italic; it shows in Show All but not in Final or the print.
Undo: `git revert a448989`.

**F7. Break apart Inverse Star (item 7).** Insert Inverse Star, menu > Break apart: it becomes two Parabolas per node
and the picture does not change. Circular Parabola and Mystic Rose were not done (see decision G-7). Undo:
`git revert 8dac5da`.

**F8. Parametrics handles (item 8).** Draw > Parametrics: two red dots. Drag the centre one: the curve moves. Drag the
other: the curve grows or shrinks. Same in Figures (there the centre drag moves the layer). Undo: `git revert 2e15f8f`.

**F9. Sweep (item 9).** Draw > any object > caption menu v > Sweep a setting...: choose a setting, range and number of
pictures, press Sweep. Click a picture: the object takes that value and the slider follows. This is my guess at the Sweep
tool; tell me if it is what you meant. Undo: `git revert 24fce1e`.

**F10. Insert by picture (item 10).** Figures: Insert... (beside the Insert Object list) opens pictures of every object;
rest the mouse on one to see it large; click to insert. Pictures come from Utilities > Tools > Thumbnails > Regenerate
(Draw). Undo: `git revert 9d81a16`.

**F11. Pursuit (temp) (item 11).** Its centre is now a red dot to drag, and the text box that used to appear among its
controls is gone. Undo: `git revert 1cfee9c`.

**F12. Survey (item 12).** Nothing to check in the app. `docs/V2_LEGACY_SURVEY.md` lists what the scripts rely on; skim it
for anything you know is wrong.

**F13. Regression test (item 14).** With the app running: `npm run test:regression`. It draws the 14 Draw objects at their
defaults and all 185 scripts, twice each, and compares them with the approved copies in `tests/regression/` (made here in
the sandbox). Expect PASS, with 3 unstable (barnsleyFern, voronoi, ribbonAnimated draw differently each time) and 2 that
fail on their own both then and now. On Windows the pictures may differ slightly from the sandbox's: if many scripts
report "picture: ... pixels differ" and nothing else, run `npm run test:regression -- accept` once on the PC and commit
`tests/regression/` so the approved copies are yours. To see it work: change a colour in a pattern, run it, open
`tests/regression/report.html`, then undo the change. Undo the whole item: `git revert` the regression commit.

**Not done on this branch, on purpose:** the file boundary (14), the commands pattern (15), one restore shape, the
`!important` and show/hide cleanup, `validateDrawRegistry`, and the Node follow-ups. Version 2 replaces them.

