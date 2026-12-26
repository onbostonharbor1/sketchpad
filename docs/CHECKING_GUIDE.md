# Checking guide

Up to date through Build 592. This guide covers exactly the items in `home/checklist.md` under "Changes to check", in the checklist's order, each under its id. It is not a history: earlier guides are in git. `npm run check:guide` compares the ids in the two files; each build adds an entry here for every line it adds there (CLAUDE.md, Commit hygiene).

Save anything you make while checking under a test name (TestLine, Outer, Board) in a test category, and archive it afterwards. Say "pass", "fail" or what you would change; tick the checklist line when you have looked.

## Changes to check: 25 December cleanup

### W108. Patterns menu

**Do:** Patterns: open a pattern and open the caption menu.

**See:** Edit Manifest and Archive are there; Create Thumbnail is not. (Not run.)

**Code:** `ui/patterns/patternsCommands.js`, `ui/menuCmds.js`.

### W109, W111. Draw without Save as PNG, Undo and Redo

**Do:** Draw: open an object. Look at the Commands panel, the keys under it and the caption menu. Drag a handle, move a slider and use Reset Parameters.

**See:** No Save as PNG, no Undo or Redo key, no Undo or Redo in the menu. Each change puts the star on the subtab. (Not run.)

**Code:** `ui/draw/drawCommands.js`, `ui/draw/drawActions.js`, `ui/draw/drawRunner.js`.

### W110. Open in VS Code

**Do:** Draw: open an object, open the caption menu, choose Open in VS Code.

**See:** VS Code opens the object's file under `drawRegistry/`. Show Script is not in Draw's menu but is in Gallery's. (The menu item was seen; the editor opening: not run.)

**Code:** `ui/menuCmds.js` (`makeOpenInVsCodeItem`), `ui/draw/drawCommands.js`.

### W112. Category lists

**Do:** Open Draw, Figures (Categories) and Gallery.

**See:** No filter box above the cards and no Recent column at the left. (Draw's list was checked in the app; the others: not run.)

**Code:** `ui/categories.js`.

### W113. Reset on script panels

**Do:** Gallery: run Curve Stitch > manyRowsColumns. Change Rows, drag a point, press Reset at the foot of the panel, then press Undo.

**See:** The settings and points go back to the first picture; Undo brings your changes back. (Reset was tried in the app on manyRowsColumns by script; the Undo: not run.)

**Code:** `ui/scriptUndo.js`, `ui/scriptRunner.js`.

### W114. Errors in the red bar

**Do:** Start the app. Look at the bar at the top. Tick one error with its checkbox, then restart the app.

**See:** Errors still open from earlier runs, and any problems of the last manifest check, are listed, each with a Tick checkbox. A ticked one is gone after the restart (a manifest problem comes back while it is still a problem). Home has no alert bar and no Errors subtab. (The list at start-up was seen; the restart after a tick: not run.)

**Code:** `ui/errorReport.js`, `ui/errorChecklist.js`, `main.js`.

### W115. Help in a browser tab

**Do:** Home > Help. Open a Tutorial, a docs file and a Build Document. Press Edit in VS Code on one. Press New reflection..., give a title, then reload the page.

**See:** A new tab shows the tree and the page. The link above the frame opens the page alone. VS Code opens the file; the reflection is listed after a reload. Say how a Markdown file shows with your Firefox extension. (The tree and its five groups were seen; a page in the frame and the Markdown reader: not run.)

**Code:** `help/browser.html`, `ui/helpBrowser.js`, `ui/home/homeNav.js`, `node/homeListRequests.mjs`.

## Changes to check: controls

### RC1. Rectangle in a saved template

**Do:** Figures: new figure, insert a Rectangle, move it well off its starting place and drag one corner to resize it. Figures Commands > Save as template..., under a test category. Open another new figure, press the Template... key and choose the template you saved.

**See:** The rectangle is where you left it and the size you left it. (Tried in the app with the rectangle handed over as it is saved; the whole save and insert: not run.)

**Code:** `ui/figures/figureLayers.js`.

## Changes to check: break apart and wedges

## Changes to check: the look
