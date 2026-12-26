# Sketchpad user manual

Updated 20 December 2026 for Build 505 on chatgpt/sketchpad-improvements. Section 14 retains the earlier December testing notes.

Sketchpad is for two things. One is a printable point template for pounding nails into wood, to make curve-stitch work. The
other is a place to sketch: to try designs by changing how objects are drawn and how they relate to each other. The manual
covers both. Help (Home > Help, which opens a browser tab) has the Tutorials, which go deeper into how the program works inside.

## Builds 503–505

In Figures Commands, check Add to Catalog and save. Open Catalog and find the drawing under its original category. Clear the check and save to return it to Categories and the insertion list. Compare Figures lets you adjust opacity and swap two drawings without editing either.

Break apart a Circular Parabola or Multi to get one sealed container per sector per copy. Move or rotate a single wedge. Points, width, colour and scale affect all surviving wedges from that breakup. Scaling uses the original centre, including for wedges you have moved. The angle and curved rim stay fixed.

Right-click a marked intersection of adjacent stitches on the curve to create an envelope anchor. Interior crossings are excluded. Changing Steps leaves the anchor at its original local position. An anchor alone adds no nail. If a protected layer cannot follow a drag, it stays in place and the broken lock identifies the separated weld.

Open Utilities > Tools > Stuff > Control Macro Defaults. Choose a macro, edit its parameters and press Apply. Reset restores that macro alone. Explicit fields on individual controls take precedence. Reopen an older drawing to check its controls. In Settings, convert inches at 300 pixels per inch and set the canvas dimensions separately.

## Workspace changes on 20 December

- Pause over a picture for about 400 ms to see its name and a larger image. Utilities > Settings > Drawing > Thumbnail preview size controls this view. Reset restores 300 px. The grid has its own size. A 200 px source can look soft when enlarged.
- Click a slider's number for direct entry. The controls stay visible. Use + and − to zoom, Pan to drag the view and Fit to reset it. These controls leave geometry and the Snagit image unchanged.
- In Figures click » for layer names, group and visibility information. Select a layer with Enter. The document controls offer Save, Undo, Redo, Copy and Nails. An asterisk on Save means the document has changes.
- Ctrl+S inside a container saves the enclosing document. Leave the container before resetting or archiving the document. In Utilities > Templates, Edit on one of your saved templates opens it in a subtab of Utilities ("T name ×"), with the editing of Figures; Edit on a built-in template opens a new figure in Figures.
- Follow Home > To Do for the current acceptance checks. Section 14 records earlier testing.

## Contents

1. Starting and stopping
2. The screen
3. Words this manual uses
4. Home
5. Draw
6. Figures
7. Templates
8. Patterns and Gallery
9. Utilities
10. Errors and logs
11. Keys and mouse
12. Where things are saved
13. When something goes wrong
14. Newest behaviour that has not been run

---

## 1. Starting and stopping

Double-click `sketchpad.bat` in the sketchpad folder. It starts two programs in one window: a small Node service that reads
and writes your files, and the Vite server that serves the page. Then it opens Sketchpad in your browser.

- If either port (5173 for the page, 5174 for the service) is already in use, the start stops with a message. Close the
  other window that is running Vite or the Node service and start again.
- `draw.bat` starts only Draw, in its own page.
- To stop, close the window the batch file opened. Your work in a figure is not saved until you save it (section 6.10).
- Sketchpad can also run in a GitHub Codespace, for example from an iPad.

## 2. The screen

The row of main tabs along the top is **Home, Draw, Patterns, Figures, Gallery, Utilities**.

Under it, each tab has its own row of **subtabs** (Categories, and one for each thing you have opened).

Down the left is the **left column**. At its top is the **Commands** button, which opens a panel for that tab: housekeeping
buttons such as Save or Rebuild & Validate. Below it are that tab's own controls (Show All and the Insert buttons in
Figures, for example).

Under the subtabs is the **caption**: the name of what you are looking at, buttons for that tab, and a **v** button at its
right. The v button opens the **caption menu**, which holds that item's commands (Help, Notes, Edit Manifest, Save image...).

In the middle is the **canvas**, where drawings appear. The item's **controls** (sliders, tick boxes, colour pickers) are in the
panel beside it.

A red **error bar** appears across every tab when something has gone wrong (section 10).

## 3. Words this manual uses

| Word | Meaning |
|---|---|
| **Object** | A thing Sketchpad can draw: a Line, a Parabola, an Inverse Star, a Rose. Each has a name, controls and handles. |
| **Handle** | One of an object's own red dots. Dragging it reshapes the object. In Figures the chosen layer's handles are red; other layers' show as pale rings, and you can grab those too. |
| **Steps** | The number of points along a line. The stitches run between them. |
| **Nail** (or **point**) | One of the evenly spaced points along a line where stitching ends. The nail image marks these. |
| **Green point** | A marker you put on a nail with a click, in Figures. It is only a marker: it adds nothing to the template. |
| **Weld** | Points of two or more layers held together as one. Shown as a dark disc, or a dark square if a template is involved. |
| **Layer** | One object inserted in a figure. Layers have numbers that never change. |
| **Figure** | A design made of layers, saved as a file. |
| **Template** | A layer you draw against (a **guide**, grey) or attach to (a **frame**, drawn blue: what is welded to it rides along when it moves). Your own saved figures can be templates too. |
| **Secondary** | A saved set of control values for one Draw object. |
| **Category** | A folder. A category is what is in the folder; no list has to be kept. |

## 4. Home

Home opens first. Its subtabs:

- **Categories**: a frame for each status, with the items that have it. Click an item to run a script or show a picture
  here, or, for a built-in Draw object, to open it in Draw.
- **Results**: appears once you have chosen something; shows it.
- (The Errors subtab is gone: errors show in the red error bar, section 10.)
- **Checklist**: Home > To Do, the list of things to check by hand. Each line has a box; a line with a **?** at its end opens its entry in the Checking guide below it (kept open until you close it). Show all, Purge ticked, and Add item
  are at the top: type what you saw in the box and press Add item.
- **Help**: opens a browser tab with the Tutorials, Design (the Overview), Reflections (your own topics; New reflection and Edit in VS Code), Build Documents and the Markdown files of `docs/`. Reload the tab (F5) to list new topics.
- **Notes**: the Notes page, shown formatted; Edit changes it.

Home has no problem bar: problems, and errors you have not ticked, show in the red error bar.

## 5. Draw

Draw shows one object at a time, with its controls.

### 5.1 Opening an object

The **Categories** subtab lists every object as a picture card, grouped by category (Curve Stitch, Curves, Shapes, Circles
and others). Click a card to open the object in its own subtab. An object with saved settings has a **>** beside its picture:
click it to open one of them (a secondary).

You can have several objects open; each keeps its place when you switch tabs and come back.

### 5.2 Working with an object

- **Controls** are in the panel beside the canvas. Changing one redraws at once. A control that is an angle is shown in
  degrees. A control called **Steps** sets the number of points on a line.
- **Handles**: the red dots on the canvas. Drag one to reshape the object. A pressed handle is selected; the arrow keys
  nudge it 1 pixel, or 10 with Shift. The Rectangle has a handle on each of its four corners; dragging one keeps it a
  rectangle (the opposite corner stays put). Rotation turns it; Square makes the sides equal; Rectangular unticked lets a
  corner move alone.
- **No undo in Draw**: use Reset Parameters to go back to the object's own values. Figures and scripts have Ctrl+Z and Ctrl+Y, and every script panel ends with a Reset button.
- A drawing that runs longer than the **Drawing time limit** (2 seconds by default) is stopped, with "Drawing stopped" in
  the error bar. What it had drawn stays.

### 5.3 The caption menu (v)

| Item | What it does |
|---|---|
| Help, Open in VS Code, Notes | The help page for Draw; opens the object's own file in VS Code; its notes. |
| Edit Manifest | Change the object's title or status. OK saves it; the object's card shows the new title. |
| Duplicate | A second copy of the object, as a new subtab. |
| Reset Parameters | Puts every control back to the object's own values. |
| Sweep settings... | Pictures of the object across a range of one setting, or a grid for two; either may be a typed list ("3, 5, 8"). Click a picture to use it. |
| Animate... | Runs the object slowly through a range of one or two settings, in an overlay, with the controls on the left; use the values of any frame. A Seconds per frame slider sets the pace. |
| Step | Draws the object one line at a time; the current line is red. |
| Break apart / Put together | Only on objects that can: Inverse Star, Circular Parabola and Regular Polygon become wedge containers over a grey bisector guide (Figures). Each wedge slides only along its bisector (Slide). Put together returns the object. Greyed for other objects. |
| Save Secondary, Archive Secondary | Only when a saved setting is open. |

### 5.4 The Commands panel

Press **Commands** at the top of the left column. The Draw panel holds:

- **Add to Experiment** / **Remove from Experiment**: moves the object to the Experiment subtab, out of Figures' Insert, or back.
- **Save as Pattern**: the drawing as a script, in the Patterns category with the same name as the object's Draw category.
- **Save as Secondary**: saves the current control values as a variation of this object, with a picture. Greyed when a
  secondary is already open.
- **Delete Secondary**: deletes the open secondary for good (file, picture and list entry). Greyed unless one is open.

## 6. Figures

Figures is where objects come together into one design.

### 6.1 Starting a figure

On the **Categories** subtab, saved figures show as cards by category. Press **Create Figure** (left column) to open a new
figure in its own subtab, "Untitled 1". Click a saved figure's card to open it. Closing a figure with unsaved changes asks
first.

### 6.2 What is on the screen

- Click the Line or Parabola icon to insert directly, or drag from it onto the figure. Read messages in the centre and find the menu at the right. Show All, See points and Show Templates share a group. Show affects the chosen layer. A new figure opens with Show Templates ticked and Show All not. **Curve points** (off to start) shows hollow diamonds where neighbouring strings of a curve cross; right-click one to keep it, and right-click it again with a Line end near to weld them. A Line welded to a kept curve point keeps the weld when you drag it: dragging either end turns and stretches the Line about the point.
- **Layer strip**, beside the canvas: a chip for each layer in its colour, numbers first, then templates by letter (a, b ...).
  Click one to choose that layer. Right-click for the layer menu. A hidden layer's label is struck through.
- **Controls panel**: the chosen layer's controls, the same as in Draw.

The chosen layer is drawn on top at full strength. The others are drawn fainter (Settings > Figures: seeing, "Other layers'
strength"). Pressing any layer's handle, green point or nail chooses that layer.

### 6.3 Inserting objects

- **Line** and **Parabola** in the caption insert one at once, or drag from either onto the figure: an end or middle near one on another object snaps to it and is welded. The Parabola comes with its corner welded: dragging the corner
  moves both arms. Click its weld disc and press Delete to part them.
- Open **Insert ...** or **Template** for grouped pictures. Hover for a preview.
- A second copy of an object lands a little right and down from the first (Settings > "New layer offset").

An object on Draw's Experiment subtab is not offered. An object with saved settings has a > beside its picture; picking a setting inserts a copy of it.

### 6.4 Shaping, moving, turning, resizing

- **Shape**: drag a handle. Any layer's handle works; pressing another layer's handle chooses it first. Arrow keys nudge the
  selected handle (1 pixel, 10 with Shift).
- **Move or turn a whole layer**: the **diamond** at the centre of the chosen layer. Drag it to move the layer. Click it and a
  box appears with a round handle above it: drag that to turn.
- **Resize**: the box has a small square at each corner; drag one to resize.
- **Stretch**: it also has a square in the middle of each side; drag one to stretch the layer in that direction only (a
  circle in it becomes an ellipse).
- **A set of layers**: Ctrl+click another layer's number. The box goes round all of them and they move, turn, resize and stretch
  together. A plain click on a number ends the set. A set is not saved.

### 6.5 Nails and green points

Each line of an object is divided into nails. Moving the mouse over a layer shows a small plus on the nail under it. **Click**
to put a green point there. Drag it, or use the arrow keys, to move it along its line; **Delete** removes it. Green points
mark places for you; they add nothing to the template.

### 6.6 Welds

A weld holds points of two or more layers together.

- **Make one** by right-clicking a marked intersection of two unambiguous construction arms. Both stay in place. A weld by itself adds no stitch end. Right-click near the mark for a nail snap. The chosen layer, or a template, stays; the other comes to it. At
  bare lines each layer is tried in turn as the one that stays. Or **drop a handle on another layer's handle**: the two ends
  weld ("Welded.").
- **Add a third layer**: right-click a weld disc where another layer's line passes.
- **Where a weld may be made**: purple **crossing marks** show on the chosen layer where a right-click would weld. While you hold
  a drag or a slider, grey rings show every crossing where it is now; let go and each becomes a mark or a hollow ring.
- **Select**: click a weld disc.
- **Slide**: Alt-drag a weld disc and it slides along its line from nail to nail, staying welded. A locked weld does not slide.
- **Remove**: select it and press Delete ("Weld removed.").
- **Lock**: right-click a layer's number with a weld selected and tick **Lock Weld**. A locked weld does not slide and Delete
  refuses to remove it. A break apart makes its centre weld locked.
- **Dragging**: drag a weld's disc (without Alt) to move the weld's own points. A drag that would pull another weld apart is
  refused: the drag stops where every weld still holds, and a note says so ("Stopped: ..."). Move the mouse back and the drag
  follows again.
- **Red disc**: a weld whose members no longer meet shows red.

A note that is only information goes at your next press. A refusal ("Stopped: ...", "Not moved: ...", "Locked: ...") stays
until you press its **Tick**.

### 6.7 The layer menu

Right-click a layer's number, or use caption menu > Layer.... It holds:

| Item | What it does |
|---|---|
| Color... | The layer's drawing colour. |
| Break apart | See 6.8. Greyed if the layer cannot be broken apart. |
| Delete layer | Deletes the layer without asking. Ctrl+Z brings it back. |
| Lock Weld | Locks the selected weld (ticked when it is locked). Greyed with no weld selected. |
| Rigid move | On the pieces of a break apart, ticked by default: moving one piece moves every piece welded to it by the same amount. Unticked, it moves alone. |

### 6.8 Break apart

A combined object becomes separate layers that you can move on their own, with the picture unchanged. Use the **Break apart**
button in the Commands panel, or the layer menu.

| Object | Pieces |
|---|---|
| Inverse Star | One sealed wedge container per sector, like a Circular Parabola. |
| Regular Polygon | One sealed wedge container per sector, like a Circular Parabola. |
| Circular Parabola | One sealed container per sector, with its curved rim and no welds between wedges. |
| Rectangle | Four Lines, one per side, welded at the corners. |

The wedges of a Circular Parabola, Inverse Star or Regular Polygon show as a group row above them in the layer strip. Click the row to choose the whole family. A wedge has one movement, **Slide**: it moves along its own bisector, away from or toward the centre, and cannot be moved sideways, turned or resized. With the family chosen, Slide moves every wedge the same distance and each wedge shows an orange ring at its tip: drag a ring, or move the slider; zero closes them. A drag or a slider change is one undo step. Choose one wedge and Slide moves it alone, and Color, Steps and Line width can differ from wedge to wedge.

The original object is deleted (its points leave their welds, as Delete layer does). For ordinary pieces with a centre, a grey **Bisectors** guide layer appears, one bisector from the centre per wedge, welded to the centre; it moves with the centre. Ctrl+Z
puts the whole object back.

### 6.9 Seeing the work

- **Show All** draws every layer at full strength, hidden ones too.
- **See points** draws a dot on every point.
- A layer's **Show** box hides or shows it. A hidden layer still counts in Show All.
- **Step through the drawing** (caption menu > View): draws the whole figure in drawing order, or the chosen layer only, one
  line at a time.

### 6.10 Saving

Save, Save As..., Save as template... and Archive are buttons in the **Commands** panel, under the Editing settings.

- **Save**: the first time it asks for a category and a name. After that it writes the figure again.
- **Save As...**: asks for a category and a name each time. A new category name makes a new category.
- **Save as template...**: puts the figure in the template catalog (section 7). The figure itself is unchanged.
- **Archive**: moves the saved file to its category's archive folder and closes the tab. Edits since the last save are named
  in the question first. Greyed for an unsaved figure.
- **Edit Manifest** (caption menu): the figure's title and status. Greyed, not hidden, for an unsaved figure.

The Commands panel also holds two numbers, **Hit radius** and **Weld snap radius** (1 to 50 pixels): how near a click must be, and
how near a dropped handle must land to weld.

### 6.11 Undo and redo

Ctrl+Z and Ctrl+Y, or caption menu > Edit, undo and redo every change in the figure: a move, a weld, a slider. Changes made
close together with the same handle or slider are one step (the pause is a setting, 1.5 seconds). Undo keeps 50 steps for each
figure (a setting).

### 6.12 The nail image

Click **Nails** to inspect the exact image and download it from the preview. Hidden stitch layers count, including layers inside nested containers. Deleted, design-only and output-disabled layers are skipped. A failed drawing, clipped crosshair or image over 64 megapixels stops export. Check the image at its intended physical size in Snagit.

Caption menu > Image > **Save image for Snagit...** downloads the nails (the stitch ends) as one PNG, named after the figure,
about 4000 pixels on its longer side, with a thin coloured crosshair on each nail. Sizing and tiling are done in Snagit.
Green points and welds are never in it. With **Template lines** ticked, guides and templates are drawn in grey under the
nails. The size, margin and crosshair are in Settings > Nail image.

## 7. Templates

A template is a layer in a figure that is drawn against or attached to. There are two kinds:

- A **guide**: grey, drawn against, never welded. Nothing welds to it.
- A **frame**: blue. Whatever is welded to it rides along when it moves, turns, resizes or stretches. Two templates never weld
  to each other ("Two templates cannot be welded together.").

Templates show in the layer strip by letter (a, b ...).

### 7.1 Inserting one

The **Template...** pull-down in the Figures caption has:

- **Guides**: Rectangle, Polygon, Circle / Ellipse, Grid, Ruler, Alignment grid, Bounding box.
- **Artifacts**: the built-in frames (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve, Bounding box).
- **Templates**: your own, from the catalog, as "category: name".

A template's controls set its points: a Rectangle has one **Steps** slider (the same on all four sides) with **Rectangular** and
**Square**; a Circle / Ellipse has one **Points** slider; a Curve has two end handles, **Bulge** and **Skew**. Its points show as
small dots. Another layer's handle dragged near a template jumps to the nearest dot (with the alignment grid showing, the
grid's **Snap** decides; Shift drags freely).

A template cannot be grabbed by accident: with another layer chosen it shows no handle rings. Choose the template by its
letter and its handles work. Deleting a template layer leaves everything else where it is and removes the welds to it.

### 7.2 Using one

- **Attach** a layer by welding it: right-click where it meets the frame, or drop a handle on a corner. Then move, turn or
  resize the frame and the layer rides.
- A weld on a frame slides along it from dot to dot when you Alt-drag its disc.
- Dragging a corner of a Rectangle template keeps it a rectangle with the opposite corner fixed (with Rectangular ticked).

### 7.3 The alignment grid

Template... > Guides > **Alignment grid**: grey lines across the whole canvas, with Horizontal spacing, Vertical spacing and
Rotation, and a red origin handle you can drag. A handle you drag near an intersection snaps to it. **Snap: to lines** snaps to
the nearer line; **Snap: off** stops snapping. Shift drags freely. There is one grid per figure.

### 7.4 Your own templates

Build a figure, then Commands > **Save as template...** and give a category and a name. In another figure, Template... >
Templates lists it. Inserting it adds its layers as one group: choose one and its box moves, turns and stretches the whole
group. It is a copy: there is no link back to the catalog, so changing the catalog template later does not change figures
that already hold a copy.

Templates are also managed in **Utilities > Templates** (section 9.3).

## 8. Patterns and Gallery

**Patterns** holds saved pattern scripts, one category frame for each folder. Click one to run it on the canvas, with its
category's thumbnails beside it and **Prev** and **Next** in the caption (they wrap round). The caption menu has Help, Show
Script, Notes, Edit Manifest and Archive.

Every Draw category has a Patterns folder of the same name; Save as Pattern puts a drawing in the matching one.

**Gallery** is three collections, each with its own subtab: **Ideabook** and **Patterns** (pictures) and **Scripts** (scripts
that draw). Click an item to see it in the Results subtab, labelled Images or Drawings, with Prev and Next. In the Ideabook,
**Run script** opens a hint script in an overlay, the drawing beside its sliders; Close returns to the picture. For the revised boards, use Steps to change thread density and Rotate to align the drawing with the photo. Depending on the design, adjust the hub, petal width, rows or skip growth. The scripts approximate the construction from the image.

Scripts in Gallery are a playpen. They run on the canvas, with their controls, and are never promoted as they are.

A category card shows about six rows of pictures, then scrolls (a setting).

## 9. Utilities

Utilities runs helper scripts and holds settings. Its subtabs are **Tools**, **Lab**, **Templates** and **Settings**; a
**Result** subtab appears after the first run and runs the last script again.

### 9.1 Tools

Tools show text. Their categories are:

| Category | Tools |
|---|---|
| ManifestFiles | Check Missing Images. |
| Registry | Check Figure Files; Validate Draw Registry. |
| Stuff | **Create Category** (section 9.5); Get Equation of Line; Control Macro Defaults; **Show Logs**. |
| Thumbnails | Regenerate thumbnails; Thumbnail size; Thumbnails on or off. |

### 9.2 Lab

Lab scripts draw on the canvas: Backgrounds (Basic background) and Color (Change Color HSL/RGB, Show Colors, Transition between
2 colors).

### 9.3 Templates

The built-in templates and your saved ones, as cards:

- **Built-in**: the built-in templates (Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve). Click one to try it with its
  controls. **Edit** opens it in Figures as a new figure holding that template as its layer; change it, then Save as template....
- **One card per category** of your own, with its picture. Click one: **Edit** opens it in a subtab of Utilities beside the
  others, named "T name ×", with the editing of Figures (layer strip, tool row, caption, canvas, mouse and keys), and a
  note that figures already holding a copy keep theirs; change it and **Save** (overwrites it) or **Save As** (a variant).
  The × closes the subtab and returns to the template list.
  **Archive** takes it off the list, into that category's archive folder.

### 9.4 Settings

One page for every configurable number. A **build number and date** is at its head. Each group is a heading you click to
open or close; they start closed and stay as you left them. A changed value takes effect at once. A **?** explains each one.
Values are kept in `utilities/settings.json`.

| Group | What it holds |
|---|---|
| Drawing | Drawing time limit (2 s); Canvas width and height (800; they take effect at the next start). |
| New objects | A starting Line width, Color, Radius, Nodes, Steps or Skip for every new object. Empty: each object keeps its own. |
| Figures: seeing | How strongly other layers, the alignment grid and other layers' green points are drawn; sizes of dots, marks, discs, the plus, the box and its handles; whether See points starts ticked. |
| Figures: reaching and grabbing | Right-click weld reach (40 px); click slop; how near a press must be to grab a handle, the centroid or a corner square; arrow-key steps; points per Shift+arrow when sliding a weld; new layer offset; how long crossing marks are checked. |
| Undo | Steps kept (50); the pause that separates two steps (1.5 s). |
| Nail image | Picture size (4000 px), margin, crosshair size. |
| Lists and Home | Rows of pictures in a card; errors listed in the error bar (5). |
| Sweep and Animate | Sweep picture size; Animate's starting rate. |
| Housekeeping | **Keep logs for** (days; empty keeps all); Record timings from the start. |

The Thumbnail settings are in Tools > Thumbnails, not here.

### 9.5 Create Category

Utilities > Tools > Stuff > **Create Category**. It asks for a library by number (Patterns, Gallery > Scripts, Gallery >
Ideabook, Gallery > Patterns, Draw, Utilities > Tools, Utilities > Lab), then a name. It makes the folder: "Created. It will appear
when it has its first item." A name that is already there (in any capitals) or one Windows refuses is refused. For a Draw
category, the Patterns folder of the same name is made too.

### 9.6 The Commands panel

Rebuild & Validate (rebuilds every manifest and refreshes the tabs), Help, then **Record timings** with Show timings and Clear
timings. Use Rebuild & Validate after adding files by hand.

## 10. Errors and logs

When something fails (a drawing, opening a file, switching a tab), Sketchpad shows a red **error bar** on every tab, and
writes the error to a log, `utilities/logfiles/errors_<date>.txt`. The bar lists the different errors, up to a setting.

- Each error has a **Tick** checkbox (errors are ticked one at a time); it stays until ticked. Errors you have not ticked, and the problems the last manifest check found, are in the bar again at the next start-up. The bar is the one place errors show.
- An item with an open error has a **badge** on its card.
- **Show Logs** (Utilities > Tools > Stuff) shows the logs. Figure errors distinguish file reading and validation from editor reconstruction. A thumbnail failure can occur after the drawing is safely saved.
- **Debug log on or off** in the same menu records the current session's editor activity, breakup numbers and weld separations. Simulated crossing clicks are excluded from the click list. Turn it off after investigating.
- **Keep logs for** (Settings > Housekeeping): logs older than that many days delete themselves: at start-up for the manifest
  and other logs, and when Show Logs opens for error logs. An error log that still holds an error you have not ticked is kept.
  Empty: keep every log.
- At start-up Sketchpad checks the Draw registry; a figure file is checked when it is opened, and Save refuses a figure that
  fails the check.

## 11. Keys and mouse

| Do this | In | Result |
|---|---|---|
| Ctrl+Z, Ctrl+Y | Figures, scripts | Undo, redo. |
| Arrow keys | A selected handle, green point or layer | Nudge 1 pixel; Shift 10. On a selected weld, Shift+arrow slides it by several points. |
| Click a nail | Figures | A green point. |
| Right-click where lines meet | Figures | Weld. |
| Click a weld disc | Figures | Select it. |
| Delete | Figures | Remove the selected green point or weld, unless the weld is locked. |
| Alt-drag a weld disc | Figures | Slide it along its line, still welded (not if it is locked). |
| Shift while dragging | Figures, with the grid showing | Drag freely, without snapping. |
| Click the diamond | Figures | The box: round handle to turn, squares to resize and stretch. |
| Ctrl+click a layer's number | Figures | Add it to the set that moves together. |
| Plain click on a number | Figures | Choose that layer; ends a set. |
| Right-click a layer's number | Figures | The layer menu. |

## 12. Where things are saved

| What | Where |
|---|---|
| Figures | `figures/<category>/<name>.json`. Archived ones go to the category's archive folder. |
| Your templates | `templates/<category>/<name>.json`. |
| Pattern scripts | `patterns/<category>/`. |
| Draw secondaries, their pictures, and an object's notes | `drawRegistry/<category>/<key>/` and `drawRegistry/<category>/manifest.json`. |
| Settings | `utilities/settings.json`. |
| Logs | `utilities/logfiles/`. |
| The To Do list | `home/checklist.md`. |
| Documents shown in Help > Build Documents | `docs/`. |

A figure's file format is the field list in the header of `ui/figures/figureModel.js`. A category is a folder: a folder with an item in it appears as a
category with no list to keep; an empty folder shows nothing.

## 13. When something goes wrong

| What you see | What to do |
|---|---|
| Sketchpad will not start; "port in use" | Another Vite or Node window is open. Close it and run `sketchpad.bat` again. |
| A list is missing a file you added by hand | Utilities > Commands > Rebuild & Validate. |
| "Drawing stopped" | The drawing ran past the time limit (Settings > Drawing). What was drawn stays. Lower the Steps, or raise the limit. |
| "Stopped: ..." in Figures | The move would pull a weld apart. Move less, or part the weld first. Press Tick. |
| "Locked: ..." | A locked weld. Untick Lock Weld in the layer menu. |
| "Two templates cannot be welded together." | Weld the layer to one template. |
| A layer deleted by mistake | Ctrl+Z. |
| Handles do not match the picture | Draw redraws the red handles after a control changes; if they are left behind, tell me with Add item in Home > Checklist. |
| Something does not match this manual | In Home > Checklist type what you saw and press Add item. |

## 14. Historical testing notes from 14 December

From the commit messages on `punch-list` for 13 and 14 December. None of this has been run; the hand checks are in Home >
Checklist, and some lines there are older than the change.

- **Dragging a weld** moves the weld's own points only, and is refused when it would pull another weld apart (commits f698b1e,
  cad2b9a, a9917a9). The Checklist line DS1 still describes the older behaviour, where dragging a weld moved every layer
  welded to it.
- **Break apart in Figures** deletes the original object instead of hiding it (d145b53). The tooltip on the Commands panel's
  Break apart button still says "The original is hidden."
- **Break apart in Draw** (Inverse Star only): wedges over the bisector guide, sliding along their bisectors (0e5f473).
- **Circular Parabola break apart** now preserves curvature. See section 6.8.
- **Wedge** is a registered object again (fb976a0). Checklist line WG1 still says it is gone.
- **Lock Weld** is the layer-menu item's name (8e884bb); the Checklist lines WL1 and WL2 call it "Locked weld".

## Layers and container navigation

Right-click the layer number. Choose Rename layer, type the name and press Enter. Escape cancels. Layer details shows names. Duplicate layer creates an offset, unlocked copy with independent settings. Outside welds stay with the original. A copied container retains its internal welds. Lock layer protects the geometry and prevents deletion. Use Unlock layer to edit again.

Double-click the container row or its box on the canvas to enter. Choose a parent in the path above the controls to return. Wedges remain sealed.

In the layer menu, Edge welds · translate moves the box without changing its shape. Full can also rotate and scale uniformly when two edge welds determine the new position. A bar on a weld marks a conflict. Outside points never attach to the contents.

Double-click the slider track to restore the control default or, if none was supplied, the value first displayed for this object. Click the number to type an exact value.
