# Checking guide

Up to date through Build 517 (sections "Build 507" to "Build 517" at the end). From now on each build adds its section in the same commit (CLAUDE.md, Commit hygiene).

## Build 505 review

- **UI8–UI10.** Compare the two rows of tabs with Build 504. Check lighter command keys. Open Compare Figures, swap the drawings, press Escape and drag a handle. Click a slider number. Enter an off-step value, cancel with Escape, then enter a valid value. Undo should restore the original.
- **WL3 and W7.** Reset Weld tolerance to 0.5 px. A separation of 0.50 passes and 0.51 breaks. Check three points at 0, 0.3 and −0.3 px. The outer pair fails even though each is close to the first. Change Steps at a retained envelope point and check it stays at the same position.
- **BA7.** Compact layers changes the list presentation. Break apart two objects, undo and repeat the second. Save and reopen. Check the two families remain independent and new numbers keep increasing.
- **QA2.** Restart the service and check for a clean module load. Turn tracing on, open a saved Figure and inspect crossings before clicking one. Check that the trace names only the actual click. Turn tracing off.
- **Ideabook.** Open the source and Run script side by side. Check the outline, openings, number of repeated motifs and thread directions. Try Steps and size. Pay particular attention to photographed boards where the camera angle obscures nail placement.

## Version 1.1 review on chatgpt/sketchpad-improvements

Use the IDs in Home > To Do. These are manual checks for Build 503. TP13 remains deferred. Use temporary documents and record any original settings before changing them. The older sections below give historical examples.

### Layout and commands

**UI1, UI2 and V5.** Open a Line at normal window size and narrow the window to 1024 × 768. Verify controls remain visible without a Panel button. Zoom twice, enable Pan, drag the view and turn Pan off. Click Fit and drag an endpoint. The pointer and handle should agree. Where Draw X and Draw Y appeared, check Width and Height against the previous values, units and saved drawing.

**UI3.** In a new Figure open Insert ... (formerly Insert Object). Note the group headings, spacing, picture size and hover preview. Close it and open Template. Compare the same details using a guide, a frame and a saved template. A missing picture should leave a readable choice. Pick one and confirm the correct template appears once.

**UI4 and UI5.** In Figures insert a Line and a Parabola using the two left-hand drawings. Tab to each button and check the name. Trigger a weld message and resize the window. The message should remain centred without covering commands on the right. Switch through the six tabs. Compare each raised key with its tab colour. Press and hold a key, release it, then toggle Pan. Pressing should look temporary and the selected mode should stay obvious. Check disabled Redo and keyboard focus.

**UI6 and UI7.** Inspect the Show row with a hidden layer, a template and a visible Line. Switch All, points and templates independently. Changing one should leave the other two checkmarks alone. Check the active layer’s own visibility separately. Inspect Commands, Insert ... and Template at normal and narrow widths. Check grouping, spacing, keyboard order and readable labels. Compare raised keys on subtabs, numbered layers and panel commands.

**CAT1 and CAT2.** Save two Figures in the same category. In Figures Commands tick Add to Catalog for only one. Open Catalog, select that category and open the item. It should open as a Figure. Verify that the catalogued item is absent from both opening Categories and Insert ... while the other Figure remains available as before. Restart and check again. Clear the checkbox and verify normal listing returns without duplicating or deleting the file. Check that changing Catalog membership leaves Home status alone.

### Defaults, settings and build information

**MC1 and MC2.** Start with a control using `{ widget: "macro", type: "lineWidth" }`. Check “Line wid.” at 0.25, 0.50 and 3. In Utilities > Tools > Stuff > Control Macro Defaults, change the maximum to 4 and step to 0.5 with minimum 0.5. Reopen the control. Verify a second control with an explicit maximum of 2 retains it. The label should stay fixed. Try a zero step and a maximum below the minimum. Check that the previous valid defaults survive. Restore the originals. Check an older drawing with a line wider than 3 for accidental changes.

**MC3, MC4 and UT3.** Compare Steps, Color, Opacity, Rotation, Size, Shorten, Truncate and lineWidth with their defaults. Change two macros, restart and open both an older saved Figure and a new one. Both should pick up the changes. Verify a control with an explicit override retains that field while other fields inherit changes. Test code overrides for label and widget even though neither is editable in the defaults panel. Reset one macro and verify the other remains customized. Check an unrelated setting also survives restart.

**UT1.** Find Inches to Pixels in Settings. At 300 pixels per inch enter 2.5 and expect 750 pixels. Clear the input, then try letters. No previous result should be presented as current. Record the canvas dimensions. Set different width and height, restart and check the canvas dimensions separately from the zoomed display. Restore both values. Check Tools > Stuff for duplicate commands.

**UT2.** Start the unified sequence at Build 503. Compare the automatically recorded date and branch in the Settings header with the same entry in Build Changes. Reload and restart without rebuilding. The number and date should stay the same. A static copy without Git information should still open without inventing a branch.

### Welds and containers

**WL1, W1, W2 and W6.** Make two one-step Lines cross halfway. Right-click the purple mark. Compare endpoints before and after. The arms should stay still and Nails should still show four distinct ends. Join a third Line at the disc and look for a single cross at the junction. Select the weld and check all participating rows. Repeat with a handle drop, then slide, lock, attempt another slide and unlock. Undo, redo, save and reopen. Check actual point separation against Figure solver > Weld tolerance. The nail grouping distance is separate.

**WL2.** Attach a Line to a container box. Set up a second constraint so dragging the Line would force the container to distort. The Line must still move. Compare the container with its starting position and shape. It should be unchanged and the weld should show a broken lock or similarly clear mark. Undo and verify the original connection.

**W3 and W7.** On a Parabola compare intersections that trace its apparent outside curve with a crossing deep inside the fan. Only the former qualify as stitch targets. Record an eligible crossing’s position. Welding there alone adds no nail. Joining a Line endpoint there supplies a nail. Change Steps so the original crossing disappears. The saved position should remain valid without a broken mark or a jump to a different crossing. Save, reopen and verify again.

**CN11–CN13.** Keep a Line outside a container. Try to attach it to a visible interior point, then to a box edge. Only the edge should accept it. Move the container, rotate it and scale it uniformly. Compare the proportions and angle of its contents after each change. Try unequal scaling and check that the container stays undistorted. Check that no mode grants access to an inner point. Save and reopen each example.

**CN12 depth boundary.** Start at the outer document, depth zero. Insert a Figure containing seven nested containers to reach eight. Save and reopen. Try adding a ninth level both from inside and by importing the whole assembly. Keep a separate copy of any older deeper file. Verify a clear explanation and no silent truncation or overwrite.

### Break apart and backgrounds

**BA1, BA3, BA4 and H16-5.** Save a five-radial Circular Parabola and capture its nail preview. Break apart and compare the outer arcs at their midpoints and ends. Expect five automatically created wedge containers, ten for two five-radial copies in Multi. Inspect each spoke and adjacent arc. No weld may span two wedges, including where their centres or rim ends coincide. Move one wedge away and check its neighbours stay put. Undo, save and reopen. Repeat the independent breakup check with Regular Pursuit.

**BA2 and BA5.** Mark the two radial directions. Translate and rotate one wedge independently. Change point count, colour, line width and uniform scale in turn. Verify each change reaches all wedges across every Multi copy even after one has moved away. Check that no weld was created. Try skew and moving a single radial. The included angle must stay fixed. Mark the original centre before moving a wedge. Double the scale and verify that each distance from this mark doubles. A second breakup should remain unchanged. BA6 is discussion only.

**VB1, VB2 and VB3.** Compare the same drawing with guides off and with each proposed background. Save and inspect a copy. The default off state should omit the guides key. Enable one guide, then deliberately combine two. Reopen the Figure and verify the selected backgrounds. Older drawings with a single kind should still open. Reopen and compare the guide, construction arms and nail image. Guides must never add attachment arms or nail crosses. If group macros are adopted, check that overriding a single member preserves the other defaults.

### Browsing and follow-up

**BR1.** Open seven distinct items in each of Figures Categories, Draw and Gallery Scripts. Expect six references, newest first. Reopen the third and verify it moves to the top without duplication. Check Patterns, Utilities, Catalog and other Gallery views have no Recent list. Add an item externally and confirm it defaults to New. Change another item’s status to show it on Home. Opening the Home entry should take you to its source. Browsing alone must not add independent objects to Home.

**BR2.** Save a Figure, then move one Line without saving. Overlay the current drawing with the saved version. Both Line positions should be visible through the transparency. Swap the top and bottom drawings. Close comparison and verify the live Figure is still unsaved, its undo history is intact and the saved version is unchanged. Repeat with two saved variations.

**TP13.** Only if a dedicated editor is built, edit a template while an unrelated Figure is open. Switch between them, undo a change and save the template. Confirm the Figure’s contents, save target and undo history stay independent. Otherwise use TP10 to check the existing Figures workflow.

**QA1.** Inspect remaining visual differences. Keep all unrelated approved images unchanged.

## Historical checks

Status note, 18 December 2026: the list was rewritten and renumbered. Its sections now run 1 to 8 and its container checks
are CN1 to CN11 (they were C1 to C9, which clashed with the category checks in section 19). The checks of 17 and 18 December
have their long form in section 21 below. The list's section numbers still do not match this guide's; search for the id.
The branch in use for these checks is `claude/array-welds`.

Barry, 5 November 2026; revised 28 November 2026, when every line was checked against the app on claude/tier-a;
added to 4 December 2026. Status note, 14 December 2026: this is the long form of Home > To Do as it stood in early
December. Since then the list has been reworked: a ticked line is removed, so most of the ids in this guide (135 of 203 on 14 December)
are no longer on the list; in the list, ids now stand at the **end** of each line, in parentheses; and the checks that were in the nine
`docs/CHECKLIST_*.md` files are in Home > To Do, section 9 ("Moved from the nine docs checklists"), where each line
carries its own steps. The checks for the 9 to 14 December work (templates TP1 to TP12, Break apart, welds, Rectangle,
Save and Save As, Settings) are in the list's own lines and have no long form here. This guide was not re-run against the
app on 14 December: treat its steps as what was true on 6 December, and its branch names (`claude/tier-a`) as history; the
branch now in use is `punch-list`. Section numbers below do not match the list's; search for the id. Section 19 holds the
ids added on 3 and 4 December. For each: exactly what to click, and exactly what you should see. Pictures show what a correct
result looks like. Open this page in Home > Help > Build Documents ("Checking guide") beside the checklist, or in VS Code
(docs/CHECKING_GUIDE.md).

Words used: the **left column** is the narrow coloured panel on the left; the **subtabs** are the second row of tabs
(Categories, Errors ...); the **caption** is the bar under the subtabs with the item's name and a **v** button at its
right, which opens the **caption menu**; the **Commands** button is at the top of the left column.

"(auto: test:x)" on a checklist line means an automated test already checks it; check it by hand only if you want to
see it yourself.

If something does not match: on Home > To Do type what you saw in the box and press Add item, and tell me.

---

## 0. Setting up

**S1.** In a VS Code terminal in C:\Users\barry\Desktop\sketchpad type, one at a time:
`git fetch`, `git checkout punch-list`, `git pull`, `npm install`.
*See:* `git checkout` says "Switched to branch 'punch-list'" (or "Already on"); `npm install` ends without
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

![Home, To Do subtab](/docs/images/check/04-home-checklist.png)

**T5.** Home > **Checklist** (this list). Tick any item. *See:* it disappears. Tick **Show all (ticked too)**: it is
back, greyed. Untick it: it is an ordinary item again.

**T5a.** Type "test item" in the box and press **Add item**. *See:* "test item" appears at the end of the list.

**T5b.** Tick "test item", press **Purge ticked**, then OK. *See:* "test item" is gone for good; headings stay.

**T5c.** Open home/checklist.md in VS Code. *See:* plain lines starting "- [ ]" (or "- [x]" when ticked). Change one
line, save, click another Home subtab and back to Checklist: your change shows.

**T5d.** Look at Home > To Do. *See:* bold headings ("2. Home", "3. Home > Help" ...) above their items, the same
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

**P23.** Caption menu > **Save image for Snagit...**. *See:* a PNG of the nails at the curve points in
Downloads.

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

**T6.** Figure with discs, caption menu. *See:* the last group is **IMAGE** with **Save image for Snagit...**; there is
no Print size..., Print template..., Save template as one SVG... or Show nail spacing problems (removed 2 December:
Snagit sizes and tiles the picture).

**T6a.** **Save image for Snagit...**. *See:* no question; a PNG named after the figure lands in Downloads. Open it:
white, about 4000 pixels on its longer side, each nail a thin crosshair coloured red, green, orange, blue, yellow in
turn; welded discs and discs on one spot are one crosshair.

**T6c.** Open the PNG in Snagit, resize it to the width you want and tile it. *See:* the crosshair centres stay sharp.

**T6d.** **Figures Commands** (top left). *See:* below Rebuild & Validate and Help, an **Editing (every figure)**
section with Hit radius and Weld snap radius only. Type 150 in Hit radius and press Tab: *See:* a red line names Hit
radius and the box goes back.

**T6g.** Right-click a layer's number > **Leave layer out of image**. *See:* its number in the strip gets a dashed box; its
nails are left out of the next Save image for Snagit.

**F6.** Caption **Template...** > Rectangle, Circle, Ruler, Bounding box. *See:* each adds a grey guide with handles to
drag; the ruler shows its length in pixels beside its number. Show All and Final leave guides
out; they are never in the image. The X beside a guide's number hides it.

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

**FG1d.** *See:* a weld shows as a dark disc; on a handle, the handle's red dot sits inside it (Phase A4).

(FG1e, a weld mark turning red when its points come apart, went in Phase A4: joins and slides that would pull a weld apart are refused.)

**FG2.** Layer menu (right-click a number) > **Delete layer**, and caption menu > **Copy**, work on any figure. **Archive** and **Reset** are greyed until the
figure has been saved; then Reset goes back to the saved figure and Archive moves it to the archive.

**FG3.** Drag a layer's centroid (the diamond): it moves; drag the bounding box's handle: it rotates. A right-press on the
diamond does nothing.

**FG4.** Figures Commands > change Hit radius. *See:* in Points Mode, clicks pick a point from that distance.

**FG5.** Open the caption menu on a figure. *See:* grey headings FIGURE, LAYER, VIEW, PRINT, and no Hit
radius, Weld snap radius, Nail size, Print units, Break apart, Delete layer or Delete selected point (the Delete key deletes a
selected point).

**FG5a.** With layer 2 chosen, right-click layer 1's number. *See:* layer 1 becomes the chosen layer and a menu opens to
its right headed "Layer 1 · ..." with Colour..., Keep this layer on top, Use layer as scaffold, Leave layer out of image,
Break apart, Delete layer. **Colour...** opens the colour chooser (the right-click used to do this directly). Caption menu >
**Layer...** opens the same menu under the v button.

**FG5b.** (Retired 2 December with the Print size dialog.)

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

## 10. Local service check

**C2.** On the PC: Save a figure; Utilities > Show Logs; Regenerate thumbnails for Draw. *See:* all work, with no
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

**Z2.** Read Help > Design > Subsystems > **Home Help** and Help > Design > Tabs > **Home Tab — How It Works**. *See:* Notes
described as edited in the help editor, and Edit open for Design and Tutorial pages.

## 19. Added 3 and 4 December

### Home, menus and Draw

**T9.** In a terminal in the sketchpad folder (with Sketchpad running): `npm run test:stage`. *See:* the stages that can run
alone. Then `npm run test:stage -- batch`. *See:* "ran: 4 December batch (about 10 s)" and PASS.

**B1.** Gallery > Ideabook > 3D, open a picture. *See:* Run script in pale grey with a pale border; resting the mouse on it
does not turn it coloured, and clicking does nothing.

**H1.** Home > To Do; scroll a good way down (wheel or scroll bar). Click Draw, then Home, then To Do. *See:* the list where
you left it. (A reload of the page starts at the top: the places are kept for the session only.)

**H2.** Home > Help > Tutorials, open a long one (7, Figures) and scroll halfway. Open a reflection, then the tutorial again.
*See:* halfway down. Click Draw, then Home > Help. *See:* the same tutorial, still halfway.

**H3.** The same with Home > Errors and Home > Notes.

**D5.** Draw > Circles > Chords in Ellipse. *See:* two new sliders, Spacing and Closest at (°), between End Skip and Color.
Move Spacing to about 0.6. *See:* the nodes crowd on the left side (180° from the start, which is on the right) and spread
out on the right; the inner curve loses its corners. Move Closest at: the crowded place moves round. Spacing back to 0:
the drawing is as before.

### Figures

**FG5a.** With two layers, choose layer 2 and right-click layer 1's number. *See:* layer 1 chosen and a menu beside it:
Color..., Break apart, Delete layer. Caption **v** > Layer... *See:* the same menu.

**FG8.** Right-click a layer's number > Color... and pick a colour. *See:* the number's coloured chip changes as you pick
(or, with some colour choosers, the moment it closes), without clicking anything else.

**FG9.** Insert a Line and drag its right-hand handle to the far right of the canvas. Open Insert... (left column). *See:* the
handle does not show through the panel's dark backdrop; resting the mouse on any picture in the panel shows it large at the
top; clicking one inserts it and the panel closes.

**FG12.** Click Insert Object (left column). *See:* a menu: Shapes ▸, Curves ▸, then groups named by Draw category (Circles,
Curve stitch, Fundamental, Unicorns ...), and single objects (Parametrics, Pursuit) on their own. Rest the mouse on Curves.
*See:* the curves beside it. Click Astroid. *See:* an Astroid layer.

**FG13.** Open Insert... *See:* the same groups, each a bordered box; a long group scrolls inside its box.

(FG10 and FG11, the points-mode click weld, went with points mode in Phase A4: see section 20.)

### Templates and artifacts

**A1a.** Figures, a new figure, Template... *See:* two groups. Guides: Rectangle, Circle, Ruler, Alignment grid, Bounding box.
Artifacts: Rectangle, Polygon, Circle / Ellipse, Line, Grid, Curve, Bounding box, then any you have flattened. Choose
Artifacts > Rectangle. *See:* a blue rectangle with square markers at its corners, its layer number in italics. Insert a
Parabola and choose it: the rectangle stays full strength (not dimmed). Caption **v** > Final and Save image for Snagit:
no rectangle in either.

**A1b–A1k.** As written on the To Do list; each says where to click and what to see. Since Phase A4 (6 December) a
scaffold is attached by right-click, and a weld part way along a side slides along it when dragged.

**A2a–A2j.** As written on the To Do list. For A2c, the snap happens while you drag, within the Weld snap radius of a line
or intersection (Figures Commands); further away the handle moves freely.

**A3a.** Template... > Artifacts > Curve. *See:* a blue curve bowing up between two red end handles, with square markers along
it. Move Bulge to −60: it bows down. Skew to 30: the bow leans toward the right end. Points to 20: twenty markers, evenly
spaced along the curve (not bunched at the ends).

**A3b.** Insert a Rectangle artifact and a Curve. Drag each of the Curve's end handles onto a rectangle corner. *See:*
"Attached." each time. Drag a rectangle corner: the curve's end goes with it and the curve keeps its bow.

**A3c.** Insert a Parabola; drag one of its arm ends onto a Curve marker. *See:* "Attached." Drag another between two markers:
"Attached (slides).", and dragging that end slides it along the curve.

**A3d.** In a figure with a Rectangle artifact and a Curve, caption **v** > Flatten into artifact..., name it. *See:* the
message's attach-point count is the rectangle's four corners plus the Curve's markers (and any crossings), not hundreds.

**A3e.** Insert the flattened artifact and the alignment grid. Drag the artifact's corner near a grid intersection. *See:* it
snaps there. Hold Shift: it moves freely.

**A3f.** Choose the flattened artifact's layer, tick Points Mode, click on one of its lines. *See:* a disc on the line.

### Making categories outside Figures

**C1.** Tell me which object should go in a new Draw category (or change a registry file's `category:` yourself). Restart
Sketchpad. *See:* Draw > Categories has a card for it, and the folder patterns/<category> now exists (made at start-up).

**C2.** In File Explorer make gallery/Ideabook/zzTest and copy one picture into it. In Gallery > Ideabook, *see:* a ZZTEST card
with that picture, though no manifest mentions it. Delete the folder afterwards.

**C3.** Make an empty folder gallery/Ideabook/zzEmpty. *See:* no card for it, and no red error bar. Delete it.

**C4.** Draw > Circles > Chords in Ellipse > **v** > Save as Pattern. *See:* the new pattern in Patterns > Circles.

**C5.** Figures, a figure > **v** > Save As..., type a new category name. *See:* in Figures > Categories, a card with that name.

### Patterns, Gallery and Utilities

**I1a.** Gallery > Ideabook > 3D (or scans, ideas, generative): open a picture. *See:* Run script greyed (pale), and nothing
happens under the mouse.

**I5.** Gallery > Ideabook > Pursuit, open a picture, Run script. *See:* an overlay over the page titled "Hint script:" and the
picture's name: the drawing large on the left, its sliders in a column on the right. Move a slider: the drawing changes.

**I6.** Close the overlay (× at its top right). *See:* the picture as before, Run script still there; pressing it again opens
the overlay again.

**G4.** Gallery > Ideabook. *See:* each card shows about six rows of pictures; a longer card scrolls inside itself. Scroll one
card part way and scroll the page down; go to Draw and back. *See:* both where you left them.

### Help

**HT1.** Home > Help > Tutorials. The revised ones say "revised 4 December 2026" under the title: 2, 4, 5, 7, 8, 11, 12, 16,
19, 21 and 22, with 14 and 18 corrected; 23 (Templates, scaffolds and flattening) is new. Read 23 and 7.

**HT2.** Home > Help > Build Documents. *See:* the documents rebuilt on 4 December (this guide among them).

## 20. Phase A4, 6 December: undo and the new way of working in Figures

The steps for U1–U4, P1–P6, X1, R1–R5, W2–W6, T1 and T2 (To Do section 5, with the rest of Figures) are in the Build Documents page
**CHECKLIST_A4** (docs/CHECKLIST_A4.md), each with what you should see. In short: Ctrl+Z and Ctrl+Y undo and redo
any change to a figure; points mode is gone; a click on a nail puts a green point there; right-click where two layers'
lines cross welds them; a weld disc is selected by a click, removed with Delete and slid along a line by dragging; any
layer's handle can be grabbed; template layers show as letters.

## 21. Checks of 17 and 18 December: rectangles, Insert Figure, containers, and the polygon and centre work

Not run by Claude against the saved tests; the one-off checks Claude made are listed on the To Do line before each group.

**H15-2.** Insert Object > Shapes > Rectangle. Set its **Rotation (°)** slider to about 30. Caption **v** > Save As..., give it a name. Close the figure, then open the saved figure. *See:* the rectangle is in the same place and at the same angle.

**H15-6.** Commands > **Insert Figure...** (in the Commands panel above Archive). *See:* a card for each category, with the saved figures under it. Click a figure's card. *See:* it appears in your figure as one container.

**CN1.** Insert Object > Container > choose a saved figure. *See:* one layer, sealed, with its contents drawn where the figure puts them. 

**CN2.** Insert the same saved figure again. *See:* two containers. Enter one (right-click its number > Enter container) and add a line. Leave, and enter the other. *See:* the new line is only in the first.

**CN3.** Choose a container's layer number. *See:* the three sliders (rotate, move, size) act on the whole container. Choose another layer: the sliders do nothing to the container.

**CN4.** Right-click the container's number > Enter container. *See:* its contents alone. Add a line, then Leave container. *See:* back in the figure, and the container holds the new line.

**CN5.** Make a change inside a container, then press Ctrl+Z. *See:* only the change inside is taken back. Insert a container, make a change outside, then press Ctrl+Z twice. *See:* the outside change goes, then the insert of the container.

**CN6.** Enter a container, insert a second container there, and enter that one. Leave, then Leave again. *See:* back at the outer figure.

**CN7.** Select a container. *See:* a dashed grey box round its contents, always shown and dimmed. Rotate it with its slider. *See:* the box turns with it. (The centroid is not shown; it was not built.)

**CN8.** Insert a Line and a container so that one end of the line lies near the container's top side. Right-click on that side, near the line's end. *See:* the line's end welds to the box.

**CN9.** With the weld from CN8 in place, move the container with its slider. *See:* the welded line end moves with it.

**CN10.** Change something inside the container (add a line). *See:* the box grows or shrinks to take it in, and the welded line stays welded.

**CN11.** An outside Line must not attach to an internal point. Refusal is intentional. Check that a separate click on the container box still allows a box attachment.

**H16-1.** Insert Object > Shapes > Polygon. *See:* a regular polygon. Drag one corner; the polygon is no longer regular. Change **Sides**: corners are added or removed at the end. A moved polygon never goes back to regular.

**H16-2.** Template... > Artifacts > Line. *See:* a line from (200, 200), with its middle point computed. Change **Rotate**. *See:* the line turns about its middle.

**H16-3.** Insert Object > Shapes > Rectangle. Untick **Rect.**. *See:* a polygon with the same four corners, and its outline runs through all four corner handles. (Checked once by Claude in the app.)

**H16-4.** Insert Object > Container, then Caption **v** > Final. *See:* the container's contents, and no dashed box. Back in Show All: the dashed grey box is there, dimmed.

**H16-5.** Figures: Insert Object > Curve stitch > Circular Parabola (Multi). Right-click its layer number > Break apart. *See:* the object splits into pieces. Repeat with Insert Object > Pursuit. (Break apart on Circular Parabola, Inverse Star and Regular Polygon was checked by Claude; these two were not.)

**H16-6.** Insert Object > Shapes > Inverse Star. Tick **Bisector guide** in its controls. *See:* bisector lines through its centre. Drag its centre handle (the red dot at the middle). *See:* the bisectors move with the centre.

**H16-7.** Break apart on an Inverse Star. *See:* the centre guide appears at the centre handle.

## Build 506

**UI6 and LY1.** Change a slider, double-click the track, then compare the readout and drawing with the starting value. Rename a Line with Enter, duplicate it and drag the copy. Verify that the original stays put. Lock the copy and try the handle, controls and Delete. Reopen the saved figure and verify the name and lock. Unlock it and undo the change.

**CN14 and CN15.** Weld two opposite box corners to separate Lines. Lock the second Line. Move the first endpoint sideways. Translate should follow the move and mark the conflicting weld with a bar. Undo and repeat with Full. Both endpoints should coincide with the box and its contents should keep their proportions. Double-click into two nested boxes and select the outermost breadcrumb. Check that edits made inside survived.

**V5 and W7.** Pan after zooming, turn Pan off and drag a Draw handle, welded box corner and template corner. Repeat after Fit. Check both ends of the welded Line. Change Steps after welding an envelope point. Save and reload with a current reader. The same local position should survive. Keep files containing envelope points away from older readers that lack that point kind.

**IB2.** Look for the changing triangular fans on 76, alternating strips on IMG_9402 and shell ribs converging on one hub on 318. The pictures are construction estimates.

Builds 507 to 515 follow, one section per build, newest last. Each section names the changes you have to look at, with the
id used in Home > To Do where there is one. The steps for Builds 507 to 514 were written from docs/BUILD_CHANGES.md and the
code, and were not run in the app unless a line says so. A build with nothing to look at (508, 510) is listed with a line
saying so.

## Build 507

**Step keys.** Draw: open any object. *See:* each slider's two small arrow keys have the arrow inside the key, not pushed off its edge.

**Guides row.** Draw > Shapes > Inverse Star. *See:* a Guides row below the sliders, a closed fold of tick boxes. Open it and tick a guide. *See:* the guide lines draw. Click Nails in Figures with the same object inserted. *See:* the guides are left out and add no nails.

**Crossing marks and curve points.** Figures: cross two Lines and right-click at the crossing. *See:* a cross appears only where the right-click welds. Insert a Parabola and tick Show > Curve points. *See:* small hollow diamonds on the curve; untick and they go. (W1 and W7 in To Do check the weld itself.)

**Pin weld.** Select a weld. *See:* the Lock Weld item is now called Pin weld, and a broken weld shows an open padlock, which the note names. (BW1 has the steps.)

**Container weld target.** Insert a saved figure as a container, right-click its layer number. *See:* Edge welds offers none, translate and full, and none is the setting a new container starts with.

**Weld tolerance.** Utilities > Settings > Figure solver. *See:* Weld tolerance reads 1 px on a fresh checkout.

**Figures left side.** *See:* two rows of keys (Insert ..., Template..., Save, Undo, Redo, Copy, Nails), then a Show box with All, Points, Templates and Curve points. Save carries a red dot while the figure has unsaved changes.

**Layer strip.** *See:* each row shows its name unless the Names key at the top of the strip hides names. Each row ends in four marks (shown, sealed, locked, in the nail image) and each is clickable.

**Zoom and pan.** In Figures, turn the mouse wheel over the canvas. *See:* it zooms about the pointer and never goes below the fitted size or above 4×. Hold the space bar and drag. *See:* the view pans; there is no Pan button. Switch to another figure tab and back. *See:* each figure keeps its own view.

**No pop-up boxes.** Cause a message (for example, try to weld two wedges). *See:* the message is on the figure's notice line or in the notice bar, never in a browser pop-up. Trouble keeps its Tick; news goes at your next press.

**Voronoi.** Gallery > Generative > Voronoi, with the network off if you can. *See:* it draws; Sites and Seed change it at once; Evenness and Show sites are there; Final leaves nothing but the lines.

**Nails preview.** Figures > Nails. *See:* the nail image over a ruler in inches (24, longer when the picture needs it) and a width you can type or drag. Save image for Snagit. *See:* the PNG has the width you chose at 300 dots per inch.

## Build 508

Nothing to look at: house style through code ChatGPT had added, behaviour unchanged. Two places you can see it: hover over a picture in a category list (the larger preview appears and goes away, leaving nothing on the page), and open Compare Figures (its panel keeps its size).

## Build 509

**Zoom about the visible middle.** In Figures, zoom with the keys. *See:* the drawing grows about the middle of the part of the canvas you can see, not the middle of the whole canvas area, which can run below the window. Space + drag keeps working after the pointer has left and re-entered the canvas.

## Build 510

Nothing to look at: the tab-switch test and some stages were brought up to date. Run `npm run test:tabs` to see it pass.

## Build 511

**WR1 and Alt.** Drag a Line's end onto another end holding Alt, then let go. *See:* the two are welded; Alt no longer stops the weld.

**Weld shared with a locked layer.** Weld a locked Line to a free one and drag the disc. *See:* it moves, taking the member that can move.

**BW1.** Pin a weld and press Delete. *See:* nothing is deleted, and Ctrl+Z does not undo an empty step. Break a weld by moving a layer that cannot keep it. *See:* the note says "Moved. A weld could not be kept, so it is broken", with no Tick, and the disc shows an open padlock.

**Refused weld.** Break apart a Circular Parabola, then drag one wedge's handle onto another wedge's. *See:* a note "Not welded" with the reason, after a handle drop and after a right-click on a crossing mark; Ctrl+Z has no extra step.

**Pattern error text.** *See:* a pattern's error appears as plain text in the bar, never as formatted page content.

**Ellipse defaults.** Open a saved Ellipse that leaves one axis out. *See:* the missing axis takes its own default and the other is kept.

## Build 512

**Save As dialog.** Figures > Save As (or the first Save). *See:* one dialog with the categories in a list, New category... to type one, and the name; an empty name or empty new category is not accepted.

**Greyed controls say why.** In Draw open Polygon and untick Regular. Hover over a greyed control. *See:* "Available when Regular is ticked." On a polygon whose corner was dragged, Regular says that a corner was dragged on its own.

**WN1.** Click a weld disc. *See:* the note names each layer by number and name and says "Drag moves it; Alt + drag slides it along a line".

**WR1.** Drag a Line's end toward another end. *See:* a dashed ring on the end it will weld to, before you let go; it shows with Shift held, and goes when you let go.

**WP1.** Weld a Line across a Parabola's arm, then lower Steps until that nail is gone. *See:* a note names the layer that lost its point and the layers it was welded to; Ctrl+Z brings it back.

**FAM1.** Break apart a Circular Parabola, right-click one wedge's number > Leave family. *See:* the wedge takes a family number of its own; changing its Steps changes no other wedge; Ctrl+Z puts it back. The item is greyed for a wedge already on its own.

## Build 513

**HS1.** Run `npm run lint:globals`. *See:* it also runs the house-style check (`npm run check:style`) and both pass. Read tests/houseStyleKnown.json: the cases already in the code and the files allowed to make elements.

**WT1.** Run `npm run test:weld-moves`. *See:* cases for two welds on one line, a chain of three, a closed cycle, a locked and a free layer sharing a weld, and undo after a move that spread.

## Build 514

Documentation only. Read Help > Design > Subsystems > Welds (new), Tutorial 7 and its six new sections (containers, wedges and families, magic and curve points, the weld solver, the layer strip and menu, the view and Catalog), and docs/PARAMETRICS.md, docs/HOUSE_STYLE.md and docs/DECISIONS.md. Say what is wrong or missing.

## Build 515

Checked by Claude in the running app, one probe per change; the steps are what to repeat by hand.

**H1.** Utilities > Settings. *See:* each group looks like a category frame (a coloured heading bar, a white body) and still opens and closes. Inches to Pixels is inside the group called Print Image. Type 2.5. *See:* 750 pixels.

**V4.** Draw, filter box: type Line, open the Line, go to Patterns and back. *See:* Draw's box still says Line and only the Line group shows; Patterns has its own empty box. Clear Draw's box. *See:* every group comes back, and stays so after another trip.

**H3.** Figures. *See:* the caption is one row: title, then the Line and Parabola keys, then any weld note, then the caption's buttons flush right.

**H4.** Home > Help > Overview > Tabs > Keyboard and mouse. Read it against what the app does. Say what is missing or wrong.

**H5.** In Draw, Figures and Gallery > Scripts open a few objects or figures, then go back to Categories. *See:* under the Commands button the heading Recent and up to six pictures, newest first, no frame and no count. Click one: it opens. Type in the filter box: Recent does not change. In Figures, Recent shows only after you have opened a saved figure.

**H6.** Draw > Polygon, untick Regular. *See:* the whole Sides row (label, 3 and 24, value, slider) turns grey, and hovering says why. Tick Regular: the row is normal.

**H7.** Utilities > Tools > Stuff > Control Macro Defaults. *See:* rows in the order color, lineWidth, opacity, rotation, shorten, size, steps, truncate.

**H8.** Draw > Chords in Ellipse, Ellipse, Rose, Astroid, Superellipse. *See:* none has Taper smooth, Spacing or Closest at, and each draws as before. Open figures/aConstainer/aContainer and figures/test2/enclosedInEllipse. *See:* they open without an error.

**H9.** Figures Commands > Copy Figure. *See:* a new subtab Untitled N with the same layers, unsaved, no category; the original unchanged. The Copy key is gone from the small keys and from the caption's menu. With no figure the button is grey.

**H10.** Choose a layer, Ctrl+click two more, right-click one > Duplicate layers. *See:* three copies, each moved down and right, and the copies are the chosen set. One Ctrl+Z takes all back. Lock one layer and hide another and repeat. *See:* they are not copied, and a note without a Tick says "Not duplicated: layer 3 Parabola is locked; layer 5 Line is hidden." Copy two wedges of one family together: one new family. Welds are not copied.

**H11.** Figures Commands > Save as template..., Utilities > Tools > Stuff > Create Category, and Ctrl+S on an unsaved figure. *See:* each asks in the same two-line form (Save as template: Category list with New category... and a Name line; Create Category: a Library list, a Category name line, a Create button).

**H12.** Right-click a layer's row anywhere (end of the row, the name, the space beside the number). *See:* the layer menu opens, not the browser's. Right-click the eye or the padlock. *See:* the menu opens and nothing toggles.

**CAT2.** Figures Commands > Add to Catalog. *See:* the panel is built again and the button reads Remove from Catalog. Save: the figure is in Catalog and in Categories with a cat's face on its picture. Reopen: the button still reads Remove from Catalog. Remove and Save: the cat goes. Ctrl+Z undoes a click. With no figure, a template, or inside a container, the button is grey and hovering says why.

**S32.** The Taper smooth, Spacing and Closest at controls are gone (see H8). Chords in Ellipse part 2 is in To Do under To add.

Known fault in Build 515, not yet fixed (worklist 21 December, item 19): in Figures, Recent stays in the left column after a figure is opened.

## Build 516

Checked by Claude in the running app, one probe per change (no test suite was run); the steps are what to repeat by hand. Not run: a handle drag in Figures for the subtab mark, and the Rectangle to Polygon drag by hand beyond one corner.

**H13.** In Draw type in the filter box and leave the pointer off it. *See:* a × at the right end, visible. Click it. *See:* the text goes and the list returns to every item.

**H14.** Draw > Polygon, drag a handle; then Ellipse, press a handle and an arrow key. *See:* the tab label shows " *" after each.

**H15.** Figures, new figure. *See:* the subtab has no " *". Insert a layer. *See:* "Untitled 1 *" and the dot. Save As. *See:* both go. Ctrl+Z. *See:* both come back.

**H16.** Figures, open a figure, go to Draw and back. *See:* no Recent in the figure's left column; Categories still shows Recent. Draw and Gallery > Scripts: none inside an open object or script.

**H17.** Figures, insert a Rectangle, untick Rect. *See:* a Polygon with Regular unticked. Drag a corner. *See:* only that corner moves.

**W8.** Weld a Line end on nail 5 of a Parabola (Steps 20), select the Parabola, set Steps 10. *See:* the weld and the Line's end on the nail nearest (nail 3 of 10). Steps 20. *See:* nail 5 again. Not run by hand: Ctrl+Z after a Steps change on a weld made with the mouse.

**H18.** Home > Help. *See:* no Worklist or Remaining Phases page; Build Documents lists 21; the Checking guide has "Build 516".

**T23.** Tutorial 7, section 7.20. Do the ten tasks. *See:* each behaves as written; say which does not.

## Build 517

Checked by Claude in the running app: each script runs from its card's path, draws, and its sliders redraw; the pictures were looked at. Not run by hand: a Parametric curve through `fourierSmoothed` (not wired in), and the Final mode of each script.

**G1.** Gallery > Scripts > Generative > Strange Maps. *See:* a blue cloud with lace in it (Peter de Jong, Spacing 1). Choose Clifford, Popcorn (Orbits 30) and Gingerbread man (Orbits 30). *See:* each draws a different shape. Spacing 10. *See:* far fewer, evenly spread points. Draw as Connected. *See:* a web of lines.

**G2.** Fourier Smooth. *See:* a star with nine spikes, drawn smoothed in colour over a thin grey original. Harmonics 1. *See:* a circle. Harmonics 3. *See:* a rounded blob. Change Source. *See:* the same with a wobbly ring and a random polygon.

**G3.** Epicycles and Superformula. *See:* a looping curve (Epicycles) and a five-pointed star (Superformula). Move Seed, Circles, Falloff and m, n1, n2, n3. *See:* the shape changes at once. Raise Skip. *See:* the outline turns into chords.
