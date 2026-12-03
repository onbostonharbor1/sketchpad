# Checks for the changes of 3 December

The one-line versions are in Home > Checklist, section 20. Four branches, each built on the one before:
`claude/checklist-items`, `claude/pursuit-breakapart`, `claude/linked-circles-damaged-file`, `claude/phase-15-menus`.
Checking out the last one gives you all of it.

**D1. Break apart for Pursuit (temp).** Figures > Create Figure > Insert Object > Pursuit (temp). Right-click the layer
number > Break apart. *See:* no change in the picture; the old layer is hidden and there is one Parabola layer per node.
Drag one of their handles: only that corner moves.

**D2. Linked Circles.** Its circles now go through `drawCircle` (draw/drawUtilities.js). The picture is unchanged and
the circles still show in Final. In the stepping view each circle is one step.

**D3, D4. Phase 15.** Each tab has `<tab>Commands.js` (panel, caption, menu) and `<tab>Actions.js` (what the menu items
do). The panel itself is written once: `setCommandsPanel` in ui/commandsButton.js. Two small differences from before:
Gallery now says "Running Global Rebuild..." like the others, and the Figures panel's Help closes the panel (it used to
stay open behind help).

**D5. Pursuit's Radius slider.** It does nothing, before and after today. Its `update()` sets the radius but not the
ellipse the nodes are placed on. A saved figure that is reopened would use the new radius, so the two disagree.

**Damaged figure files.** Nothing to check by hand; `npm run test:errors` feeds seven damaged files to the app.
