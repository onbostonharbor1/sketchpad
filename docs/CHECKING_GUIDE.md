# Checking guide

Barry, 5 November 2026; revised 28 November 2026, when every line was checked against the app on claude/tier-a.
This is the long form of Home > Checklist. Each section below matches a section of the
checklist, and each check has the same id (S1, HM2, P12 ...). For each: exactly what to click, and exactly what you
should see. Pictures show what a correct result looks like. Open this page in Home > Help > Build Documents
("Checking guide") beside the checklist, or in VS Code (docs/CHECKING_GUIDE.md).

Words used: the **left column** is the narrow coloured panel on the left; the **subtabs** are the second row of tabs
(Categories, Errors ...); the **caption** is the bar under the subtabs with the item's name and a **v** button at its
right, which opens the **caption menu**; the **Commands** button is at the top of the left column.

"(auto: test:x)" on a checklist line means an automated test already checks it; check it by hand only if you want to
see it yourself.

If something does not match: on Home > Checklist type what you saw in the box and press Add item, and tell me.

---

## 0. Setting up

**S1.** In a VS Code terminal in C:\Users\barry\Desktop\sketchpad type, one at a time:
`git fetch`, `git checkout claude/tier-a`, `git pull`, `npm install`.
*See:* `git checkout` says "Switched to branch 'claude/tier-a'" (or "Already on"); `npm install` ends without
"ERR!".

**S2.** Close any window running Vite or the Node service. Double-click `sketchpad.bat`.
*See:* the window does **not** print "Starting Sketchpad Maintenance..." any more (that step was removed). The browser
opens Sketchpad.

**S3.** *See:* the Home tab, with **no red bar** across the top of the page area.

**S4.** Utilities tab > subtab **Tools** > category frame **Thumbnails** > **Regenerate thumbnails**. In the side panel
choose **All** and press **Regenerate**. Wait (gallery pictures take about 90 seconds).
*See:* "Made ... pictures. Skipped 5. Failed 1." (the 5 are animated scripts; the 1 is voronoi, which has never loaded).
Thumbnails were already made and committed on 5 November, so this only confirms the tool still works.

---

## 1. Every tab still works

**A1.** Click Home, Draw, Patterns, Figures, Gallery, Utilities, then the same six again.
*See:* each tab shows its usual first view both times; no red bar.

**A2.** Draw > Categories > click **Cycloid**. Move its Radius slider. Click Utilities, then Draw.
*See:* the Cycloid subtab is still open, with the Radius where you left it.

**A3.** Patterns > Categories > click any pattern. Click Gallery, then Patterns.
*See:* the same pattern is showing.

**A4.** On each tab press the **Commands** button (top of the left column).
*See:* a side panel slides in from the right titled "... Maintenance"; its X closes it.

**A5.** On any tab press the caption menu **v** > **Help**.
*See:* the Help browser; its tree now also has folders **BuildDocs** and **Reflections**, and no title starts with
"Help Treatise".

---

## 2. Home

![Home, Categories subtab](/docs/images/check/01-home-categories.png)

**HM1.** Click Home. *See:* subtabs **Categories, Errors, Checklist, Help, Notes** (as in the picture). A **Results**
subtab appears only after you open an item.

**HM2.** Categories. *See:* one frame per status, such as Queue, fix, Examine, favorite, working. Ideabook pictures are
no longer there (their status codes were removed on 5 November, as you asked).

**HM3.** Click a script in a frame. *See:* the Results subtab opens and the script draws on the canvas; Prev and Next in
the caption step to the other items with the same status.

**HM4.** Click a picture item (if a frame has one). *See:* it shows in Results.

**HM5.** If a frame holds a Draw object, click it. *See:* the Draw tab opens on that object.

**HM6.** *See:* the yellow alert bar at the top of Home appears only when an error has not been ticked, or when the
last manifest check found problems. Its **Dismiss** hides it.

![Home, Notes subtab](/docs/images/check/06-home-notes.png)

**T4.** Home > **Notes**. *See:* your notes (help/Notes/notes.html), formatted, under an **Edit** button. Press **Edit**: the help editor opens with the notes. Add a line and press **Save**, then close the window:
your line shows on the tab.

![Home, Checklist subtab](/docs/images/check/04-home-checklist.png)

**T5.** Home > **Checklist** (this list). Tick any item. *See:* it disappears. Tick **Show all (ticked too)**: it is
back, greyed. Untick it: it is an ordinary item again.

**T5a.** Type "test item" in the box and press **Add item**. *See:* "test item" appears at the end of the list.

**T5b.** Tick "test item", press **Purge ticked**, then OK. *See:* "test item" is gone for good; headings stay.

**T5c.** Open home/checklist.md in VS Code. *See:* plain lines starting "- [ ]" (or "- [x]" when ticked). Change one
line, save, click another Home subtab and back to Checklist: your change shows.

**T5d.** Look at Home > Checklist. *See:* bold headings ("2. Home", "3. Home > Help" ...) above their items, the same
section numbers as this guide. Tick the last unticked item of a section: its heading goes too (Show all brings it back).

**T5e.** Type "test heading item" and press **Add item**. *See:* it appears at the bottom under the bold heading **Added
Items** (your own section). In VS Code, home/checklist.md has it as the last line of the "## Added Items" section, even
if more sections come after that section in the file. Tick and Purge it when done; the heading stays.

**T5f.** Tick an item and press **Purge ticked**. *See:* the question "Delete the 1 ticked item(s)?" (Cancel keeps it).
There is a clear gap after "Show all (ticked too)", between that row and the New item box, and between the box and the
list.

**T4a.** On Home > Notes, click another subtab and come back. *See:* the notes again. There is only the **Edit** button:
no Open in VS Code, no Reload (closing the editor already shows what you saved).

---

## 3. Home > Help

![Home, Help subtab, a build document](/docs/images/check/05-home-help.png)

**H1.** Home > **Help**. *See:* buttons **New reflection...** and **Edit**, a contents tree on the left and a page area
on the right (as in the picture).

**H2.** *See:* three groups: **Design (n)**, **Reflections (n)**, **Build Documents (n)**.

**H3.** Open Design. *See:* folders Design Notes, Subsystems, Tabs; open one and click a page: it shows on the right.
No title starts with "Help Treatise".

**H4.** Open Build Documents. *See:* the current docs, A to Z: the checklists, Checking guide, FIGURE_FORMAT_V1,
FUNCTIONS, registryNames, TIERS and the PDFs. The superseded ones (now in docs/old) are not listed.

**H5.** Click **Tier A** (TIERS). *See:* real headings, tables with lines, and lists, not raw Markdown with # and |.

**H6.** Click a PDF entry, such as Sketchpad V2 Functional Specification RevB. *See:* the PDF inside the page; the link
**Open the PDF on its own** opens it in a browser tab.

**H7.** Press **New reflection...**, type "My first reflection", OK. *See:* the help editor opens on a page headed
"My first reflection".

**H8.** Type a sentence in the editor, press **Save**, then close the overlay (its X). *See:* under Reflections,
"My first reflection" is listed; click it: your sentence shows.

**H9.** With it chosen, press **Edit**. *See:* the editor with your sentence; change it, Save: the change shows.

**H2a.** *See:* four groups: **Design (42)**, **Reflections (n)**, **Build Documents (18)** and **Tutorials (22)**. Build
Documents are listed by their titles, not their file names: TIERS is "What comes next in Sketchpad (Tier A)", FUNCTIONS
is "Function dictionary", registryNames is "Registry names".

**H10.** Click a Design page (Design > Tabs > Home Tab — How It Works), press **Edit**, add a word, **Save**, close the
window (X). *See:* the page on the right now has your word. Do the same with a Tutorial. (Remove the word afterwards.)

**H10a.** Click a Build Documents page. *See:* **Edit** is greyed. Rest the mouse on it: "Made from docs/NAME.md: edit
that file in VS Code, then run npm run help:builddocs". A Build Document is a copy that the next help:builddocs
overwrites, so editing it here would be lost.

**H10b.** Rest the mouse on one of the four "Checklist: what to check by hand on ..." entries. *See:* the full title, which
tells them apart.

**H10c.** Click "What comes next in Sketchpad (Tier A)" (the last Build Document). *See:* the tree keeps its arrows and
folder icons; it does not slide sideways. Long titles are cut off at the tree's edge instead (the tooltip has them).

**H11.** Press **New reflection...** and type "My first reflection" again. *See:* "A reflection already uses the file
My_first_reflection.html. Choose another title."; nothing is overwritten.

**H12.** Edit any docs/*.md file (add a word), save, then in a terminal run `npm run help:builddocs`. Back in Help,
click that document. *See:* your word.

**H13.** Build Documents > **Registry names**. *See:* a table of the twelve new objects; polygon, ellipse and
archimedeanSpiral are marked ambiguous, each with the reason.

---

## 4. Errors

![The red error bar with Tick](/docs/images/check/02-error-bar-tick.png)

**T3.** Press F12 to open the browser console, type
`setTimeout(() => { throw new Error("probe") }, 0)` and press Enter.
*See:* the red bar on every tab, as in the picture: "An error: Uncaught error: probe" with a **Tick** button and **Tick all**
at the right. There is no Dismiss: an error goes when it is ticked. (A line under it appears only if the error could
not be written to the log, or there are more errors than the bar shows.)

**T3e.** Make the error again before ticking. *See:* the same line now ends "[2 times]". The log (E2) has one line for
each time, not two.

**T3a.** Press **Tick**. *See:* the red bar goes. Open utilities/logfiles/errors_<today>.txt in VS Code: a line
"Acknowledged: Uncaught error: probe".

**T3b.** Make the same error again (repeat T3), then reload the page (F5). *See:* Home's yellow bar says
"1 error is not yet ticked (Home > Errors; latest last):", then the error with its time, the log's name, and **Dismiss**.

![Home, Errors subtab](/docs/images/check/03-home-errors.png)

**T3c.** Home > **Errors**. *See:* the error with a checkbox (as in the picture). Tick it: it disappears.

**T3d.** Tick **Show all**: it is back, greyed and ticked. Press **Purge ticked**, OK. *See:* it is gone even with Show
all. The log file still has every line, plus "Purged: Uncaught error: probe".

**E2.** Utilities > Tools > frame **Stuff** > **Show Logs**. *See:* in the left column "Error logs (newest first)" with
dates; click today's: a heading and one line per error, each with its time.

**E4.** A figure layer that fails is too hard to cause by hand; `npm run test:errors` breaks one on purpose and checks
that the red bar names the figure and layer ("Figure ..., layer 1 (drawLine): ...") and that the other layers still draw.

**E5.** Utilities > Tools > frame **Registry** > **Validate Draw Registry**. *See:* a line per object, OK or its problem,
ending "26 objects, 1 with problems." The one is linkedCircles ("draws outside drawLine: drawOneCircle (stroke)"), known
and left for you to decide. parametrics says "drawing not checked here" (it needs the Draw tab's canvas).

**E6.** Utilities > Tools > Registry > **Check Figure Files**. *See:* "Figure file check", one line per saved figure (OK or
its problems), then "N figure file(s) in M categories".

---

## 5. Lists from the folders

Since 4 November every list is worked out from the files in the folders. manifest.json files only add titles,
statuses and order.

**L1.** Look through Patterns, Gallery (Ideabook, Patterns, Scripts), Utilities (Tools, Lab) and Figures.
*See:* the same categories and items as before.

**L1a.** Draw > Categories. *See:* 8 frames, including **curves** (9 items) and **shapes** (3). Chords in Ellipse,
Circular Parabola and Parametrics have a small **>** button on the right of their item (it opens their saved settings);
no other item has one.

**L2.** Home > Categories. *See:* the same items as before, apart from Ideabook pictures.

**L3.** With Sketchpad on Patterns, in VS Code copy patterns/circles/armsInCircles.js to patterns/circles/copyTest.js
(do not touch manifest.json). Click the **Categories** subtab. *See:* "copyTest.js" in circles, and the page did not
reload (you are still on Patterns).

**L4.** Delete copyTest.js and click **Categories** again. *See:* it is gone; the rest of circles is fine; no red bar.

**L4a.** Copy any picture into gallery/Ideabook/ok (manifest untouched); Gallery > click **Ideabook**. *See:* the picture
is in the list, without a reload. Delete it afterwards.

**L4b.** Run a pattern, then edit its file in VS Code and save. *See:* Sketchpad stays where it is (no reload, no jump to
Home). Open the pattern again: it runs your edited version.

**L5.** Patterns, open a pattern, caption menu > **Edit Manifest**: change its title; Save. *See:* the new title in the
list. Set a status (for example Queue): Home > Categories shows it under Queue.

**L6.** Figures: make a figure and **Save As** into a new category. *See:* Figures > Categories lists it.

**L7.** Archive a test item (caption menu > Archive). *See:* it leaves its list; its file is in the archive folder.

**L8.** Home > **Home Commands** > **Rebuild & Validate** (Patterns Commands has the same button). *See:* a report under
the button.

**L9.** Gallery > Ideabook > a category: step with Next. *See:* the same order as before.

---

## 6. Draw

![Draw categories, with the new curves and shapes frames](/docs/images/check/07-draw-categories.png)

**D1.** Draw > Categories: open each object in turn. *See:* each draws something.

**D2.** Drag a red handle. *See:* the drawing follows. Click a handle and press the arrow keys: it moves 1 pixel each
press, 10 with Shift held.

**D3.** Move a slider, pick a colour, change a list (such as Stitch on a curve). *See:* the drawing changes at once.

**D4.** Caption menu v: **Save as PNG** (a .png downloads), **Save as Pattern** (it then runs in Patterns), **Copy
Object**, **Reset Parameters** (the sliders go back to their defaults). The menu also has Help (greyed), Notes, Sweep a
setting..., Step through the drawing and Save as Secondary.

**D5.** Caption menu v > **Save as Secondary** saves the current settings under a name. *See:* the object's item in Draw >
Categories gets a **>** button; press it: the saved settings open.

![Stepping through a drawing](/docs/images/check/08-draw-stepping.png)

**T2.** Draw > Cycloid > caption menu **v** > **Step through the drawing**. *See:* in the left column (as in the
picture) the title "Step through the drawing", buttons `|<  <  >  >|`, a slider, the line "Line N of N: (x, y) to
(x, y), blue", and **Done stepping**.

**T2a.** Press `|<`. *See:* one short line only, drawn thick and red, with a red dot at its start; "Line 1 of ...".
Press `>`: line 2 is added. Drag the slider: the drawing grows or shrinks; the readout always describes the red line.

**T2b.** While stepping, move the Radius slider. *See:* the drawing changes size and stepping carries on.

**T2c.** Press **Done stepping**. *See:* the whole drawing again and the stepping controls gone. Start stepping again,
click another tab and come back: stepping has ended.

**F9.** Draw > any object > caption menu v > **Sweep a setting...**. *See:* a side panel "Sweep a setting" with Setting,
From, To, Pictures, "or list", and the same for a Second setting. Choose a setting and press **Sweep**: one picture per
value. Click a picture: the object takes that value and the slider follows.

![Sweep over two settings](/docs/images/check/09-draw-sweep-two-settings.png)

**T7.** Draw > Cycloid > caption menu > **Sweep a setting...**. Choose a **Second setting**, set its Pictures to 2,
press **Sweep**. *See:* a grid (as in the picture): the first setting changes across, the second down; each picture is
labelled with both values. Click one: both sliders take its values.

**T7a.** Type `3, 5, 8` in the first **or list** box and Sweep. *See:* exactly three columns, for 3, 5 and 8.

---

## 7. Curve library and shape palette

![Rose in Draw](/docs/images/check/10-draw-rose.png)

**P1.** Draw > Categories. *See:* frame **curves** with Archimedean Spiral, Astroid, Cardioid, Epicycloid,
Hypocycloid, Limacon, Lissajous, Rose, Superellipse; frame **shapes** with Ellipse, Polygon, Rectangle.

**P2.** Open **Rose**. *See:* (as in the picture) the rose, two red handles (centre and, to the right, size), and the
controls Size, Points, Stitch, Skip, Factor, Petals (k), Color, Line wid. Petals 5: five petals; 4: eight petals.

**P3.** **Lissajous**: change a, b and Phase. *See:* a 3, b 2 a pretzel shape; other values other figures.

**P4.** **Epicycloid**: Lobes 3 gives three bumps outward; more lobes, more bumps.

**P5.** **Hypocycloid**: Cusps 3 a curved triangle (deltoid), 4 a four-pointed star, more a star with more points.

**P6.** **Astroid** (a four-pointed star) and **Cardioid** (a heart, its dent at the centre) draw.

**P7.** **Limacon**: Loop 0.5 an oval, 1 a heart, 2 a loop inside a loop.

**P8.** **Superellipse**: Power 2 a circle, 4 a rounded square, 1 a diamond, 0.5 a star with curved sides.

**P9.** **Archimedean Spiral**: Turns changes the number of turns; the curve's end is not joined back to its start.

**P10.** **Rectangle** (Height / width), **Polygon** (Sides), **Ellipse** (Height / width) each change shape.

**P11.** On any of them, drag the **centre** handle. *See:* the whole object moves.

**P12.** Drag the **size** handle (the one to the right). *See:* the object grows or shrinks, and the Size slider
moves to match.

**P13.** Move the **Size** slider. *See:* the size handle moves with it.

**P14.** Move **Points** from 3 to 400. *See:* few points (a coarse outline) to many (a smooth one).

![Rose stitched as a times table](/docs/images/check/11-draw-rose-times-table.png)

**P15.** Change **Stitch**: None draws no stitch lines; Chords joins each point to the point Skip further on (move
Skip); Times table joins point i to point i x Factor (as in the picture; try negative and fractional Factors); All
pairs joins every pair (slow above about 150 points). *See:* Skip is shown only for Chords and Factor only for Times
table; the other values keep their settings while hidden (set Skip 7, switch to Times table and back: still 7).

**P15a.** Untick and tick **Outline** with each stitch. *See:* the shape itself comes and goes under the stitch lines;
Outline with Stitch None is the plain shape, as a new curve opens; neither leaves only the handles. Open **Sweep**
with Stitch at None: Skip and Factor are not offered; set Chords and Skip is.

**P16.** Try odd settings: Rose Petals 0, Superellipse Power 0.2, Polygon with Points 3. *See:* something odd is drawn,
not nothing, and no red bar.

**P17.** Turn on Final mode (as you normally do). *See:* only the points of the curve.

![Figures with the palette](/docs/images/check/12-figures-palette.png)

**P18.** Figures > Categories > **Create Figure**. *See:* in the caption, only Line, Parabola and Template... (the
picture shows the older caption, which also had Rectangle, Polygon, Ellipse and Curve...). Left column > **Insert...**:
*See:* the panel starts with a **Shapes** group (Ellipse, Polygon, Rectangle), then **Curves** (the nine curves), then
**Other objects**; no object appears twice.

**P19.** From the Insert... panel, insert Rectangle, Polygon, Ellipse and Rose, one at a time. *See:* four layers in the
number strip, each drawn.

![Points mode on curve layers](/docs/images/check/13-figures-points-mode-curve.png)

**P20.** Tick **Points Mode**. *See:* the layers' points (as in the picture); purple marks where shapes cross. Click on
one of the active curve's points: a disc appears there. Untick Points Mode, drag the curve's centre or size handle:
the disc moves with the curve.

**P21.** Put a disc on the rose and one on the polygon, then weld them as usual. *See:* the weld mark.

**P22.** With Points Mode ticked, *see:* Line, Parabola, Insert Object and Insert... are greyed.

**P23.** Caption menu > **Print size...**, Print width 8 (inches), OK; then **Print template...**. *See:* nails at the curve
points on the sheets.

**P24.** **Save As**, close the figure, open it again. *See:* the same curves with the same settings.

**P25.** Draw > Rose > caption menu > **Save as Pattern**. *See:* no red bar; Patterns now has a **curves** category
holding the new pattern (rose plus a date stamp), and it runs.

**P25a.** Patterns > Categories. *See:* a category for every Draw category, with the same name: curves and shapes (made
at start-up, empty until something is saved there), unicorns and parametrics (the hand-made unicorn and parametric,
renamed to match Draw on 2 December), and no Parametrics or unicorn.

**P26.** Read draw/curves.js, draw/ringObject.js and drawRegistry/rose.js. Can you follow them? Note anything unclear.

---

## 8. Figures

**F1.** Make a figure with two objects and a weld; **Save As...**. Open the saved .json in VS Code. *See:* `format: 1`,
`createdBy`, `units`, `scale`, `nail`, and on each layer `lid` ("L1", "L2"), `objectVersion`, `role` and
`includeInOutput` (docs/FIGURE_FORMAT_V1.md explains each). Close and reopen the figure: everything as left.

**F2.** Draw > Cycloid: change Radius and Color. Figures: insert a Cycloid. *See:* it starts with the defaults, not your
Draw values. Back in Draw: your values are still there.

**F4.** New figure, press **Line** twice, drag one so they cross, tick **Points Mode**. *See:* small black open diamonds at
the middle of each line. Click one: a disc lands exactly there.

**F4a.** Insert **Parametrics**, tick Points Mode. *See:* diamonds at its lobe tips (and at cusps on some settings).

![An intersection mark](/docs/images/check/14-figures-intersection-mark.png)

**T11.** New figure; press Line twice; drag the second line so it crosses the first; tick Points Mode. *See:* where
they cross, a **purple ring with a cross** (as in the picture); the middles of lines are black open diamonds. Click the
purple mark: a disc lands exactly there.

**T6.** Figure with discs, caption menu > **Print size...** (under PRINT). *See:* a dialog with Print width, Nail
diameter and Clearance, in **inches** (the only unit; millimetres were removed on 2 December). Type 8 in Print width, OK.
*See:* resting on Print size... shows the scale in inches per 100 px.

**T6a.** Print size... on a new figure. *See:* Nail diameter 0.079 and Clearance 0.187 (3/16 inch
clearance). Type 0 in Nail diameter and OK: *See:* a red line names Nail diameter and the dialog stays open; nothing
changed.

**T6b.** **Figures Commands** (top left). *See:* below Rebuild & Validate and Help, an **Editing (every figure)**
section: Hit radius and Weld snap radius, and no Print units. Close the panel; Print size..., OK without typing, open
again: *See:* 0.079 and 0.187 exactly (OK never nudges a value). Open the panel again, type 150 in Hit radius and press Tab: *See:* a red line names Hit radius and the box goes back.

![The one-sheet SVG, nails coloured in turn](/docs/images/check/15-one-sheet-svg.png)

**T6c.** Caption menu > **Save template as one SVG...**, answer **OK** to colours. Open the downloaded file in a browser.
*See:* (as in the picture) the name and a line at the top, then the nails, coloured red, green, orange, blue, yellow in
turn. Save again answering **Cancel**: black nails.

**T6d.** Print the SVG from the browser at **Actual size** (100%). Measure the line at the top. *See:* exactly 4 inches.

**T6e.** **Print template...**. *See:* the cover sheet gives every size in inches only: the
size of the template, a 4 inch calibration line, a scale bar in half inches, the nail sizes, a 3/8 inch overlap.

**T6f.** Caption menu > **Show nail spacing problems** on a figure with close nails. *See:* red rings and a message
counting them; then Print template still works.

**T6g.** Right-click a layer's number > **Leave layer out of print**. *See:* its number in the strip gets a dashed box; its
discs are left out of Print template.

Print template... and Save template as one SVG... are greyed until the print width is set (Print size...) and the figure
has discs.

**F6.** Caption **Template...** > Rectangle, Circle, Ruler, Bounding box. *See:* each adds a grey guide with handles to
drag; the ruler shows its length beside its number (in inches once the print width is set). Show All and Final leave guides
out; they never print. The X beside a guide's number hides it.

**F6a.** Right-click an ordinary layer's number > **Use layer as scaffold**. *See:* its number goes italic; it shows with Show
All but not in Final or the print.

**F7.** Insert **Inverse Star** (Insert Object list), right-click its layer number > **Break apart**. *See:* it becomes Parabolas and the
picture does not change.

**F8.** Draw > **Parametrics**: two red handles; drag the centre one: the curve moves; drag the other: it grows or
shrinks. In Figures the centre handle moves the layer.

**F10.** Figures left column > **Insert...**. *See:* a side panel "Insert an object" with a picture of every object (26);
rest the mouse on one to see it large; click to insert it.

**F11.** Insert **Pursuit (temp)**. *See:* one red centre handle to drag, and no text box among its controls (the old point
picker was removed on 14 November).

**T12.** Figure with three layers. Click layer 1 in the number strip. *See:* layer 1 is drawn over the others. Click
layer 2: layer 2 is now on top and layer 1 goes back under.

**T12a.** Right-click layer 1's number > **Keep this layer on top**, then click layer 2. *See:* layer 2 on top while
chosen, and layer 1 above layer 3.

**T12b.** Save As, close, reopen. *See:* the kept order; clicks alone did not change the saved file.

**FG1.** Drag a handle and let go within 10 px of another layer's handle. *See:* it snaps exactly onto it and they weld
("Welded." in the caption); moving one moves the other.

**FG1a.** Drag a handle across another handle on the way somewhere else. *See:* no weld (welds happen only on release). A
wrong weld is undone with a right-click on it in Points Mode.

**FG1b.** Figures Commands > Weld snap radius 3 (Tab). Drop a handle about 6 px from another: no weld. Set it
back to 10.

**FG1c.** Insert a Parabola; drag one of its corner handles onto its other corner handle. *See:* the corner is tied, as a
right-click on the corner does.

**FG1d.** *See:* the weld mark on a handle is a + larger than the handle's red dot, not a white ring.

**FG1e.** Move one welded member so the welded discs no longer meet. *See:* the weld mark turns red.

**FG2.** Layer menu (right-click a number) > **Delete layer**, and caption menu > **Copy**, work on any figure. **Archive** and **Reset** are greyed until the
figure has been saved; then Reset goes back to the saved figure and Archive moves it to the archive.

**FG3.** Drag a layer's centroid (the diamond): it moves; drag the bounding box's handle: it rotates. A right-press on the
diamond does nothing.

**FG4.** Figures Commands > change Hit radius. *See:* in Points Mode, clicks pick a point from that distance.

**FG5.** Open the caption menu on a figure. *See:* grey headings FIGURE, LAYER, VIEW, PRINT, and no Hit
radius, Weld snap radius, Nail size, Print units, Break apart, Delete layer or Delete selected point (the Delete key deletes a
selected point).

**FG5a.** With layer 2 chosen, right-click layer 1's number. *See:* layer 1 becomes the chosen layer and a menu opens to
its right headed "Layer 1 · ..." with Colour..., Keep this layer on top, Use layer as scaffold, Leave layer out of print,
Break apart, Delete layer. **Colour...** opens the colour chooser (the right-click used to do this directly). Caption menu >
**Layer...** opens the same menu under the v button.

**FG5b.** In Print size..., Cancel, and also close it with its x. *See:* the drawing and the red handles come back each
time; drag a handle to be sure.

---

## 9. Patterns, Gallery and Utilities

**F3.** Run many patterns and gallery scripts, then Patterns > curve_stitch > **curvedArcsInnerStar.js**, Patterns >
figures > **Complicated Parabolas** and Gallery > Scripts > Curve Stitch > **Arcs and Inner**. *See:* each draws;
circled numbers start from 1 each time.

**E7.** Edit a pattern in VS Code, save, change it, save again. In Sketchpad open it, caption menu > **Script
history...**. *See:* a side panel listing both saves, newest first. **Run** draws that version (the file is not
touched); **Diff** shows what that save changed (red "-", green "+"); **against now** compares with the file now; **Run
the file as it is now** goes back. If it says there are no saved versions for a script you saved, tell me.

**I1.** Gallery > Ideabook > **pursuit**, open a picture. *See:* **Run script** beside Prev and Next. Press it: the hint is
drawn with its sliders on the left and the button reads **Show image**. Next goes back to pictures.

**I1a.** In 3D, scans, ideas or generative (no hint scripts): the Run script button is greyed.

**I2.** Spot-check a few hints in each Ideabook folder. Caption menu > **Notes** shows what each hint guessed. Each
folder's scripts/_notDone.txt lists what has no script and why.

**I3.** Read gallery/Ideabook/scripts/ideabookRoutines.js: its header lists every routine; all draw through drawLine.

**I4.** Read gallery/Ideabook/scripts/pursuitEngine.js: its header maps each script in Gallery > Scripts > Pursuit to the
setting that covers it.

**F12.** Skim docs/V2_LEGACY_SURVEY.md (what the scripts rely on) for anything you know is wrong.

**G1.** *See:* pictures in the category frames of Patterns, Gallery, Draw and Figures. Utilities > Tools > Thumbnails:
untick **Thumbnails on**: names instead of pictures; tick it again. Move **Thumbnail size**: the pictures resize.

**G1a.** Utilities > Tools > Thumbnails > **Thumbnail size**. *See:* on the right "Pictures are drawn N by N pixels", on the
left the slider "Picture size (pixels)". Change it and open a list: the pictures resize.

**G1b.** Open **Regenerate thumbnails**, **Thumbnail size** and **Thumbnails on or off** in turn. *See:* each shows its own
instructions on the right ("Choose which pictures, then press Regenerate...", "Pictures are drawn ...", "Pictures in
category lists are on..."), never "(Script executed — no HTML returned)".

**G1c.** **Regenerate thumbnails**, Which pictures: **All**, **Regenerate**, OK. *See:* "Making pictures: n of m" while it
works (gallery pictures take about 90 seconds), then "Made N pictures...".

**G2.** Utilities > Tools > frame **ManifestFiles** > **Check Missing Images**. *See:* "Checking pictures: n of m", then the
items with no picture (since 14 November, few or none).

**G3.** *See:* pictures for Alternating Shapes, the two Joined Parabolas bands, the Combinations, voronoi and the animated
scripts (made on 14 November), and for names with & or , such as Patterns > curve_stitch > Circular Parabola & Inner Star.

**G4.** Copy a picture into gallery/Ideabook/ok and click Gallery > **Ideabook**. *See:* its name first, then within a
few seconds its picture; gallery/Ideabook/ok/images has a new thumb_ file. Copy a pattern in VS Code, open it in
Patterns > Categories (its name shows), run it, then click **Categories**: it now has a picture made from that drawing.
Delete both files afterwards.

**GS1.** Gallery > Scripts > Curve Stitch > **Alternating Shapes**, then **Alternating Shapes, each defined**. *See:* each
draws; its sliders change it.

**GS2.** Gallery > Scripts > Curve Stitch > **Joined Parabolas with a band**, then **Joined Parabolas with a linked band**.
*See:* each draws; its sliders change it.

---

## 10. Codespace (the iPad)

**C1.** On the iPad, in Safari: github.com > onbostonharbor1/sketchpad > branch **claude/tier-a** > green **Code**
button > **Codespaces** > **Create codespace on claude/tier-a**. *See:* a browser VS Code; a terminal runs npm install,
then npm run dev:all.

**C1a.** In VS Code's **Ports** panel, open port **5173** (the globe icon). *See:* Sketchpad in a new tab (an address
ending in -5173.app.github.dev).

**C1b.** Draw: open an object. Figures: make a figure and **Save As**. *See:* both work (Save needs the Node service).

**C1c.** *See:* the same lists as on the PC; Home > Help opens.

**C1d.** In the Codespace's VS Code: commit and push anything you made there; then at github.com/codespaces stop the
Codespace.

**C2.** Back on the PC: Save a figure; Utilities > Show Logs; Regenerate thumbnails for Draw. *See:* all work, with no
"The Node service did not answer" while the Node service window is open.

---

## 11. Tests to run on the PC

In a VS Code terminal, with sketchpad.bat running. Each should end with PASS, or "0 failed", or "tests passed".

**R1** `npm run test:tabs` (about 8 minutes). **R2** `npm run test:regression`. **R3** `npm run test:errors`.
**R4** `npm run test:node`. **R5** `npm run test:history`. **R6** `npm run test:ideabook`.
**R7** `npm run test:shapers` (27 tests), `npm run test:controls` (6 tests) and `npm run test:intersections` (11 tests).
**R7a** `npm run test:scripts` and `npm run test:combinable` (the second rewrites combinable.md with today's date: put it
back with `git checkout`). **R8** `npm run lint:globals`: "0 errors" (7 known warnings); `npm run check:imports` and
`npm run check:ids`: no problems.

If a browser test fails oddly after you edited code, close and restart Vite first (see Help > Design > Subsystems >
Tests and checks).

**T8.** After a deliberate drawing change, run R2 and open http://localhost:5173/tests/regression/report.html.
*See:* for each change: approved, now, an overlay (blue old, red new, black where both), a flicker picture (click to
start and stop) and a difference picture (changed pixels in red).

**F13.** `npm run test:regression` draws every Draw object at its defaults and every script, twice each, and compares them
with the approved copies in tests/regression/. Expect PASS. If many scripts report only "pixels differ" on Windows, run
`npm run test:regression -- accept` once and commit tests/regression/, so the approved copies are your PC's.

---

## 12. Reading

**O1.** Help > Design > Tabs (Home, Draw, Figures) and Subsystems (The Manifest System, nodeLayer, Parameter Controls):
the section "Changes, 3 to 5 November 2026" at the top of each.

**O2.** Help > Design > Subsystems: the eight new pages: Lists from the folders, Errors and checklists, Stepping through
a drawing, Shapers and connectors, Home Help, Running in a Codespace, Tests and checks, Curve library and shape
palette.

**O3.** Help > Design > Subsystems: the pages added on 14 and 16 November, **Other Source Files — A Short Guide** and **The
Node Service — What node/ Does**.

**T1, T10, K1, K2, K3, T9.** Read the files named on the checklist line; note anything unclear with Add item. (K2: 791
functions, 1 without a comment.)

## 13. Decisions still yours

**Q1 to Q5.** Not checks: answer them when you are ready (tell me in chat). (Q6, deleting the leftover branches, is done:
GitHub has only main, claude1 and claude/tier-a.)

---

## 14. Added 6 November: stepping in Figures, intersections, time limit

![Stepping in Figures](/docs/images/check/16-figures-stepping.png)

**N1.** Figures > Categories > Create Figure. Press **Parabola**, then insert **Rose** from Insert... (Curves). Caption menu **v** >
**Step through the drawing**. *See:* (as in the picture) in the left column: `|<  <  >  >|`, a slider, a checkbox
**Active layer only**, and the readout "Line N of N (layer 2): ...".

**N2.** Press `|<`. *See:* only line 1, red, of layer 1 (the parabola, drawn first because it is the bottom layer);
"(layer 1)" in the readout. Drag the slider to the right: the parabola fills in, then the rose (layer 2) starts.

**N3.** Tick **Active layer only**. *See:* the parabola is drawn in full; only the rose (the active layer) is stepped; the
count drops to the rose's lines.

**N4.** Press **Done stepping**: everything is drawn and the controls go. Start again, click another tab and back:
stepping has ended.

**N5.** Draw > Parametrics (or the Parametrics layer in a figure): tick **Show intersections**. *See:* red dots where the
curve crosses itself, in the same places as before 6 November.

**N6.** With Show intersections on, move the sliders that add points or loops to their highest. *See:* the drawing and its
dots appear within about a second; the page does not freeze.

**N7.** Figures: two crossing lines, or a rose over a polygon; tick **Points Mode**. *See:* purple rings with a cross at the
crossings, as in section 8 (T11).

**N8.** Terminal: `npm run test:intersections`. *See:* "20,000 points: ... crossings in ... ms" (tens of milliseconds) and
"11 intersection tests passed."

**N9.** Draw > Rose: Points 400, Stitch **All pairs**. *See:* a dense drawing in well under 2 seconds; no red bar.

![The time-limit message](/docs/images/check/17-time-limit-message.png)

**N10.** Press F12 for the console and paste, then press Enter:

`(async () => { const s = await import("/draw/drawState.js"); const u = await import("/draw/drawUtilities.js"); s.startClock("my endless test"); try { for (;;) u.drawLine({x:0,y:0},{x:Math.random()*500,y:300}); } catch (e) { console.log(e.message); } finally { s.stopClock(); } })()`

*See:* within about 2 seconds the console prints "Drawing stopped: my endless test ran longer than 2 s ...", and the page
still responds. (In normal use the same message appears in the red bar, as in the picture, which was made with a very short
limit.)

**N11.** Run a handful of patterns and gallery scripts you know, including slow ones. *See:* each draws as before; no
"Drawing stopped" message.

**N12.** Help > Design > Subsystems: read **Intersections: a fast, tunable search**, **The time limit on drawings**, and the
section "In Figures" of **Stepping through a drawing**.

---

## 15. Added 6 November: tutorials and the help PDF

**U1.** Home > Help. *See:* a fourth group, **Tutorials (22)**, listed 01 The big picture to 22 Working practices.

**U2.** Open any tutorial. *See:* a short introduction and a list of its sections, then each section with four parts: **Read**
(files and functions), **What happens**, **Watch it** (a breakpoint or a console line) and **Try** (an exercise).

**U3.** Do one tutorial's Watch it and Try steps for real. If a function it names is not where it says, or something behaves
differently, Add item on the checklist saying which section.

**U4.** With sketchpad.bat running, in a terminal: `npm run help:pdf -- C:\Users\barry\Desktop\Sketchpad-Help.pdf`.
*See:* "Wrote ... (61 pages of help in 4 parts)". The PDF has a cover, a contents list with links, and four parts: Design:
Tabs, Design: Subsystems, Design: Design Notes, Tutorials; about 180 printed pages with page numbers.

## 16. Added 6 November: combinations

CB1 to CB4. A combination (gallery/Scripts/Combinations/) draws two existing gallery scripts as one drawing, with one set
of controls showing at a time (Controls for) and the first script's handles. The scripts are imported unchanged. The
analyzer (checkCombinable in combine.js) is run by npm run test:combinable, which writes combinable.md. Help: Overview >
Subsystems > Combinations.

---

## 17. Start-up port check (16 November)

**SP1.** Start with sketchpad.bat as usual. *See:* it opens and works.

**SP2.** With it running, double-click sketchpad.bat again. *See:* the second window says a port is in use (5173 and 5174)
and stops; the first Sketchpad is unaffected.

**SP3.** Close only the Vite window, leaving the Node service running, then run sketchpad.bat. *See:* the check names port
5174 and stops.

**SP4.** Close Sketchpad's windows the way you normally do, then start again. *See:* it starts. If it says a port is busy,
find the stray node in Task Manager and note how you closed the windows (Add item).

---

## 18. Changed 27 and 28 November

**Z1.** A script that writes its own text and returns nothing keeps that text (see G1b). A script that writes nothing at
all still shows "(Script executed — no HTML returned)".

**Z2.** Read Help > Design > Subsystems > **Home Help** and Help > Design > Tabs > **Home Tab — How It Works**. *See:* Notes
described as edited in the help editor, and Edit open for Design and Tutorial pages.
