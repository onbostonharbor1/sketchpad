# Checking guide

Up to date through Build 578. This guide covers exactly the items in `home/checklist.md` under "Changes to check", in the checklist's order, each under its id. It is not a history: earlier guides are in git. `npm run check:guide` compares the ids in the two files; each build adds an entry here for every line it adds there (CLAUDE.md, Commit hygiene).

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

### CT1. Controls tabs

**Do:** Draw > Chords in Ellipse, then Draw > a Line. In Figures, insert a Line, then a Polygon. Open a Gallery script. Click Shape, then choose another layer. In Utilities > Tools open a tool with a setting.

**See:** Standard, Shape and Vary over the controls. Standard reads Steps, Move X, Move Y, Scale, Rotate, Color, Line wid., with the missing ones greyed (in Figures, Move X, Move Y and Scale are live for any unlocked layer since Build 545). Vary is greyed. The tab you chose stays chosen. The Utilities tool has no tabs. (Gallery scripts: not tried in the app beyond the test.)

**Code:** `ui/controls/builders/tabs.js`, `ui/controls/rendering/renderer.js`.

### CT2. Control macros

**Do:** Utilities > Tools > Stuff > Control Macro Defaults. Look at translateX, translateY, scale and rotate. Change one range, then put it back.

**See:** Each has min, max, step and default like Steps. An object with its own range keeps it. (Not run in the app.)

**Code:** `ui/controls/builders/conventions.js`, `utilities/Tools/Stuff/controlMacroDefaults.js`.

## Changes to check: break apart and wedges

### BA8. Family chosen after break apart

**Do:** Figures: insert a Circular Parabola and Break apart. Without clicking anything, move Move X.

**See:** The group row is chosen and every wedge moves.

**Code:** `ui/figures/figureBreakApart.js`.

### BA9. Bisectors follow

**Do:** With the family chosen, move Move X, Rotate and Scale, and drag the diamond. Then choose one wedge and move it.

**See:** The grey bisectors go with the family, and stay put for one wedge or for Spread all. A figure broken apart before Build 539 does not follow: break apart again. (Diamond drag and Scale: not tried in the app.)

**Code:** `ui/figures/figureWedges.js`, `ui/figures/figureCentroid.js`, `ui/figures/figureSealedControls.js`.

### BA10. Spread all

**Do:** After a break apart, Shape tab: move Spread all. Choose one wedge and move it again. Then drag a wedge out of the group in the layer strip and choose it.

**See:** Every wedge spreads, whether the family or one wedge is chosen. For the wedge you took out, Spread all is greyed.

**Code:** `ui/figures/figureSealedControls.js`, `ui/figures/figureSpread.js`.

## Changes to check: the look

### LK3. One-line sliders

**Do:** In Draw open a Circular Parabola. Rest the pointer on a slider's row, press `>`, and click the value to type one.
**See:** Label, track and value are on one line. The step keys and limits appear without anything moving.
**Code:** `css/parameterControls.css`

### LK4. Flat buttons

**Do:** In Figures insert two layers, then press ⋯ at the right of the caption and click the eye on a layer's row.
**See:** Buttons have no shadow. The menu opens, and the eye hides the layer and turns faint.
**Code:** `css/keys.css`, `ui/caption.js`, `ui/figures/figureLayerPanel.js`

### LK6. Canvas

**Do:** Open any Draw object and point at −, +, Fit.
**See:** The surround is white; the three keys are faint until pointed at.
**Code:** `css/wrapper.css`
