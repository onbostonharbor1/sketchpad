# Design decisions

Barry's design decisions for Sketchpad, by subject, each with its date. Written on 20 December 2026 from CLAUDE.md, the
project transcripts, the build notes and Barry's answers to the reviews. Where a later decision replaced an earlier one,
the later one is given and the earlier one noted. The last section lists the places where the written rules disagree,
for Barry to settle.

How the code is written is in docs/HOUSE_STYLE.md. How a weld behaves, in full, is in Help > Design > Subsystems > Welds.

## What Sketchpad is for

- Two purposes (27 October and 1 November): a printable point template for pounding nails into wood; and a place to
  sketch, where exploring designs is cheap. The second is a main function, not a side effect. When a choice trades one
  against the other, Barry decides.
- Since December his interest has moved towards exploring curves, nesting and repetition: a drawing as one formula, or a
  set of formulas on layers (4 December). Parametrics are discussed in docs/PARAMETRICS.md.
- The template ends as an image only: Sketchpad makes the picture; Barry sizes and tiles it in Snagit, in inches. No
  scale bar, no tiled PDF, no SVG, no nail numbers (28 October, 2 December).
- Figures is not to be redone from scratch (20 December).

## Welds

- A weld is a shared point: its points hold the same spot (14 December).
- A weld is never refused because of where things would go. The point dragged goes where it is dragged; the solver moves
  the rest; a weld that cannot be kept is shown broken (a red disc with an open padlock) and the move goes ahead
  (14 December; WL2). Earlier rules refused a move that would pull a weld apart; that is gone.
- A broken weld is normal behaviour, so its note is news, with no Tick: "do the movement but break the lock"
  (20 December).
- Only error messages keep a Tick; other notes go at the next press (13 December).
- Weld tolerance 1 px (put back from 0.5 on 20 December).
- Holding Alt when a handle is released no longer stops it welding (20 December: "remove this capability"). Pulling a
  handle loose with Alt went on 12 December; Alt + drag on a weld slides it.
- Pin weld (renamed from Lock Weld on 20 December, so "lock" means only a locked layer): a pinned weld does not slide and
  cannot be deleted. Welds made by code (a break apart's centre) are pinned (13 December).
- Two templates never weld; a guide never welds; two wedges never weld (9 and 20 December).
- A locked layer never moves; a weld that would move it breaks instead (20 December).
- Rigid move, in the layer menu for break-apart pieces only, ticked to start: moving a piece moves the pieces welded to
  it (13 December). A Rectangle moves whole on a weld drag when Rect. is ticked (15 December).
- Let him do what he can see is a bad idea, unless it is harmful: an action he can see the result of is not blocked
  (17 December).
- Welds and points were, in Barry's first definition, on their own layers (restated 20 December; not how the code holds
  them now; see docs/PARAMETRICS.md).

## Templates and containers

- Say "template", never "scaffold" (15 and 16 December). Guides are drawn grey to draw against and never print; weld
  templates (frames) carry what is welded to them and never follow (9 December).
- A container holds a whole figure, copied in; it is a grouping over arrays, with no geometry of its own (17 December).
  Its inside points are private; from outside only its box can be welded (CN11).
- Edge welds: none is the default, the original definition (17 December, restored 20 December); translate and full are
  chosen per container.
- A weld on a container's box keeps its place along the side when the box changes size, and the welded object is
  translated, not reshaped (17 and 19 December).
- Undo is per editor (17 December). At most eight containers deep (20 December).

## Break apart and wedges

- Circular Parabola break apart gives wedges, and wedges are containers (20 December: "I DECIDED THAT WEDGES ARE
  CONTAINERS"; from the 1.1 list). This replaced the 14 December definition (Parabolas whose rim arm is an arc), which
  is kept in claude/DESIGN_curvature.md.
- A wedge's angle is fixed; it moves and turns on its own. Points, colour, width and size change across its family, about
  the original centre (BA1 to BA5).
- A wedge can leave its family (20 December, worklist item 24).
- Mystic Rose does not need Break apart (3 December).

## Draw objects

- A rectangle is a special case of a polygon: two corners and a rotation, with a Square box; unticking Rect. makes it a
  polygon (9 and 18 December).
- A Polygon is made regular once; Regular ticked moves it whole; the first unticked corner drag frees it for good
  (19 December).
- A Line is its two ends; everything else comes from the defaults (18 December).
- Control ranges come from shared macros; an object that needs a larger range overrides it (20 December: "IF I NEED
  LARGER, I CAN OVERRIDE INDIVIDUALLY").

## The UI

- Economy of space is "really, really important"; even spacing and short labels (20 December).
- No pop-up alerts (20 December).
- Catalog figures are also listed in Categories, marked with a diamond (20 December: "MAKE THE CHANGE, BUT NOTE I MAY
  CHANGE MY MIND").
- Curve points: kept, behind Show > Curve points, off to start, hollow diamonds (20 December).
- Layer names shown by default, with clickable state marks in the rows (20 December).
- Zoom with the wheel, pan with space + drag, the view kept per figure (20 December).
- The Nails preview has a ruler (24 inches, longer when needed) to set the image's size (20 December).
- Not wanted: an inches readout under the canvas, Recent shared between machines (no iPad), names under the Insert
  pictures, Inches to Pixels next to the nail image (20 December).

## Builds, branches and tests

- Each build has a number, and its heading in docs/BUILD_CHANGES.md names the branch (20 December). Renumbering the
  existing builds was stopped: the 1.1 list (UT2) says one series from Build 503.
- Version 1.0 is on main (20 December). Further work is merged only after Barry has validated it and gone over the open
  decisions.
- Gallery matters little for testing (20 December).
- Copilot reviews the code but never changes it (20 December).

## Where the written rules disagree

These are places where CLAUDE.md, the code's comments or earlier notes say different things. The first column is what
the code does now. The first four rows are facts of the code, and CLAUDE.md was corrected to match on 20 December (the
interactor's onGrab comment is still to be corrected); the rest are Barry's to settle.

| Subject | Now | Disagreeing text |
|---|---|---|
| Alt on a welded handle | Alt + drag on a weld slides it; nothing pulls a handle loose (figureWelds.js, 12 December). | CLAUDE.md, Templates: "Alt-drag pulls loose"; ui/interactor.js's comment on onGrab: "Alt-press pulls a welded handle loose". |
| Refusing a move | Nothing is refused; a weld breaks (figureWeldMove.js, 14 December). | CLAUDE.md, Figures interaction: "a join or slide is refused only if that fails too". |
| Ticks on notes | Only error notes keep a Tick (13 December). | CLAUDE.md: "Figures notes (showWeldNotice) stay until their Tick". |
| Branches | Work is on the last branch worked on (now chatgpt/sketchpad-improvements). | CLAUDE.md: work goes onto claude1, and the repo has only main and claude1. |
| The checklist | CLAUDE.md: add a line for every hand check a phase needs; also, do not update it unless told. | Barry, 12 December: the checklist changes with every feature, without asking; 14 December: do not change it in a build. |
| Where the worklist lives | The worklist is in the project (claude/worklist-...md); claude/WORKLIST.md is no longer used (14 December). | CLAUDE.md: "remove it from the worklist file in the same commit"; docs/WORKLIST.md is still in the repo. |
| Welding on drop | A handle dropped on a handle welds, with a ring shown first (Phase 8, 20 December). | 9 December, weld templates: "welding is by click, not on drop, since drop-welding gave accidental welds". |
| Parametrics placed or fitted | Open (docs/PARAMETRICS.md). | The review proposed placed; Barry answered that fitting is fine with his scaling of the output. |
| Tests in reports | CLAUDE.md asks for test runs after every build. | Barry, 12 December: do not mention tests when reporting unless asked; 18 December: when he says not to run tests, do not. |
