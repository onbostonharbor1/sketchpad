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
