# Checking guide

Up to date through Build 579. This guide covers exactly the items in `home/checklist.md` under "Changes to check", in the checklist's order, each under its id. It is not a history: earlier guides are in git. `npm run check:guide` compares the ids in the two files; each build adds an entry here for every line it adds there (CLAUDE.md, Commit hygiene).

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards. Say "pass", "fail" or what you would change; tick the checklist line when you have looked.

## Changes to check: controls

### RC1. Rectangle in a saved template

**Do:** Figures: new figure, insert a Rectangle, move it well off its starting place and drag one corner to resize it. Figures Commands > Save as template..., under a test category. Open another new figure, press the Template... key and choose the template you saved.

**See:** The rectangle is where you left it and the size you left it. (Tried in the app with the rectangle handed over as it is saved; the whole save and insert: not run.)

**Code:** `ui/figures/figureLayers.js`.

### RAD1. Radiate Undo

**Do:** Draw > Radiate. Move X to 40, wait two seconds, move it to 80. Press Undo once. Then drag a handle and press Undo once.

**See:** Each Undo takes back only the last change. (The two moves were run in the app; the handle drag was not.)

**Code:** `drawRegistry/fundamental/radiate.js`.

## Changes to check: break apart and wedges

### BA9. Bisectors follow

**Do:** With the family chosen, move Move X, Rotate and Scale, and drag the diamond. Then choose one wedge and move it.

**See:** The grey bisectors go with the family, and stay put for one wedge or for Spread all. A figure broken apart before Build 539 does not follow: break apart again. (Diamond drag and Scale: not tried in the app.)

**Code:** `ui/figures/figureWedges.js`, `ui/figures/figureCentroid.js`, `ui/figures/figureSealedControls.js`.

## Changes to check: the look
