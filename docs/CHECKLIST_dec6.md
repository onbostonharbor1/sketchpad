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
