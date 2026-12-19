# Build changes

What changed in each build. Each build has a header with its date, its branch and its build number. Numbering starts
at Build 1 with the 18 and 19 December work; the 13 December page and the 31 October batch record were removed.
Commit messages hold the full detail: the commit hashes are given where an item is one commit or a reverted one.

## 2026-12-19 · claude/array-welds · Build 3

**Backed out from Build 2**
- Worklist item 5 (a line rides a template only when the template moved whole) is backed out: figureWeldMove.js, figureWelds.js, interactor.js and figureLayers.js are restored to their state before Build 2, and followOrStop and propagateAfterChange take their old arguments. The sealed controls keep item 1.
- Worklist item 6 (a corner dropped on its own partner does not weld) is backed out with the same files. Its stage checks are removed from tests/stages/dec19.mjs, and the checklist lines W19-5 and W19-6 are removed.
- The parabola joining is not fixed by these; see the open worklist item 1.

## 2026-12-19 · claude/array-welds · Build 2

**Figures: sealed templates, the insert buttons and templates**
- A sealed template's Rotate and Scale keep its centroid where it is: the layer turns and sizes about its centre, not the drawing origin. The translate sliders follow. (worklist item 1)
- The Insert Object menu is removed. The Insert... button is now Insert Object and opens the category frames panel. (worklist item 2)
- Template... is a button beneath Insert Object. It opens a panel of frames: Guides, Artifacts, then one frame per saved-template category. The caption select is removed. (worklist item 3)
- Show All, Final and Template lines no longer hide guides and templates; one Show Templates checkbox replaces them. Templates show while editing so they can be welded to; Show All, Final, printing and the Snagit image show them only when it is ticked. The alignment grid is never in the final drawing (proposed; Barry to decide). (worklist item 4)

**Welds**
- A layer rides a template only when that template moved as a whole. A weld slid along a rectangle, or a rectangle corner dragged, moves only the welded end of the line. (worklist item 5)
- A corner handle dropped back on its own coinciding partner (a parabola's corner) does not weld. The Parabola button still joins its corner. (worklist item 6)

**Tests**
- New stage: tests/stages/dec19.mjs (items 1 to 6). Stages templates, batchDec4 and scaffoldArtifacts now use the panels (tests/stages/figurePickers.mjs). The full run has not been done.

## 2026-12-18 to 2026-12-19 · claude/array-welds · Build 1

**Figures and Insert Figure**
- Insert Figure... is in the Commands panel, above Archive. It shows one card per category, drawn by the Categories tab's renderer. Saved figures are no longer in the Insert Object menu. (22c64cd, 1941a89, 60a3333)
- A saved figure with no picture gets one when it is opened. (a78b982)
- Ctrl+S saves the figure on screen, as the Save button does. (b33657a)
- A figure opened from Utilities (edit a template or built-in artifact) remembers its tab and returns there on close. (4bc44d4)

**Rectangle and Polygon**
- A rectangle stores its two opposite corners and its rotation; its decompose() is removed, and rectangleCornersFromPair moves to draw/drawUtilities.js. (d227300)
- Unticking Rect. turns a rectangle into a polygon with the same four corners. Its outline runs through all four corners, and the converted polygon draws. (b9e190d, 68a1a1e, 5fd5061)
- Polygon: StringThing carries its members (sides, outline, stitch, skip, factor, points) with defaults. (e6ffbc6)
- Polygon: made regular once; after that its corners belong to the object, and Sides adds or removes corners at the end. (f10b289)
- The Rectangular box is labelled Rect. (7916697). After a rectangle is made a polygon, its Rect. and Square boxes are greyed out and cannot be clicked. (73f57bc, cdc08c0, 0b30557) Shared control code changed for this: a checkbox may declare disabledWhen.

**Line**
- A Line is defined by its two ends only (points[0] and points[1]). init() computes the middle; colour, line width, steps and rotate come from the StringThing defaults. (115bc04, d497fad, dcce4dd and its reverts)

**Container**
- A container shows a dashed grey box round its contents, always, dimmed. It is not drawn in Final output. (2898e1d)
- A centroid-and-diamond change to containers was made and reverted (57f4924, reverted by fbbcfd5).

**Centre and break apart**
- Inverse Star and Regular Polygon: params.midpoint is the centre handle (points[0]) and is kept equal to it. center() is removed; draw/centre.js reads the centre. (5bf474a)
- Break apart rules are in draw/breakApart.js. decompose() is removed from Circular Parabola, Circular Parabola (Multi), Inverse Star, Regular Polygon and Regular Pursuit. (043ee7d)

**Tests and checklist**
- Test stage files brought up to the current code: scaffoldArtifacts, batchDec4, tabSwitch and stageList. (24bea99, 11dea55, 713e4dc, efcad7f, a0edce5, 2e12028). Not run.
- home/checklist.md rewritten and renumbered; the Checking guide's status note and section 21 added; section 16 added for the 18 December checks. (68af5b9, 204b9e4, 13fdced)
- CLAUDE.md: start-of-session rules, and the rule not to update home/checklist.md unless told to. (c7b4dff, 146efe6)

**Checked and not checked**
- Checked in the app by Claude: a rectangle made a polygon keeps its outline; break apart on Circular Parabola, Inverse Star and Regular Polygon; the centre handle moves midpoint.
- Not checked: the container box, the Line's Rotate, break apart on Regular Pursuit and Circular Parabola (Multi), and the saved tests.
