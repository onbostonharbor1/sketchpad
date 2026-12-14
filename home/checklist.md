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
