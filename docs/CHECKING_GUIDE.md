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

**See:** VS Code opens the object's file under `drawRegistry/`. No tab has Show Script now. (The menu item was seen; the editor opening: not run.)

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

**Do:** Home: press the Help key under the Commands button. Open a Tutorial, a docs file and a Build Document. Press Edit in VS Code on one. Press New reflection..., give a title, then reload the page.

**See:** A new tab shows the tree and the page. The link above the frame opens the page alone. VS Code opens the file; the reflection is listed after a reload. Say how a Markdown file shows with your Firefox extension. (The tree and its five groups were seen; a page in the frame and the Markdown reader: not run.)

**Code:** `help/browser.html`, `ui/helpBrowser.js`, `ui/home/homeNav.js`, `node/homeListRequests.mjs`.

### W116. Break apart: wedges slide

**Do:** Figures: insert an Inverse Star, press Break apart. Choose one wedge and move Slide. Choose the group row and drag an orange ring. Right-click a wedge end and weld a Line to it, then slide the wedge. Repeat with a Circular Parabola and a Regular Polygon.

**See:** One wedge per sector for each of the three objects, the picture unchanged. Slide moves a wedge along its bisector only, never below zero; the group row slides all together; a welded Line rides the wedge without turning or stretching; there is no Move, Scale or Rotate on a wedge and no way to take a wedge out of its group. Ctrl+Z puts the object back. (Probed by script for all three objects; the hand drag: not run.)

**Code:** `ui/figures/figureWedges.js`, `ui/figures/figureSlide.js`, `ui/figures/figureSealedControls.js`, `ui/figures/figureBreakApart.js`, `draw/drawRegular.js`.

### W117. Help key and Help button

**Do:** Home: look under the Commands button and at the subtabs. Press the Help key. Then open the Commands panel on Draw, Figures, Gallery, Patterns and Utilities and press Help.

**See:** Home has no Help subtab; a Help key sits under the Commands button and Home's Commands panel has no Help. Every other Commands panel has Help. All of them open the Help browser in a browser tab (the same tab is reused). (Home's key and the missing subtab were seen by script; the browser tab opening: not run.)

**Code:** `ui/commandsButton.js`, `ui/home/home.js`, `ui/home/homeNav.js`.

### W118. Figure tabs: close, open, Archive, Reset

**Do:** Figures: open two figures, close the one in the background, then drag a handle in the other. Open the same saved figure twice by double-clicking fast. Save As onto a name that is open in another tab. Archive a figure, and edit another while its Archive prompt is up. Press Reset after editing.

**See:** The active editor keeps working after a background tab closes; a closed tab's number is not used again; fast double opens give one editor; Save As onto an open file is refused with a notice; Archive leaves the tab alone if the figure changed meanwhile; Reset gives the saved figure, with undo able to bring the old one back. (Not run by hand; stage `build593` holds the checks.)

**Code:** `ui/figures/figuresNav.js`, `ui/figures/figuresSave.js`, `ui/figures/figureHost.js`, `ui/figures/figureModel.js`.

### W119. Inserts and containers

**Do:** Figures: insert a template that has layers in a non-default stacking order, and insert something broken (a hand-edited template file). Enter a container, change nothing, leave; enter again, change a line, leave, press Ctrl+Z, Ctrl+Y.

**See:** The template keeps its stacking order. The broken insert is refused and leaves the figure, selection and undo alone. A visit that changed nothing leaves no undo step; one that changed something is one undo step in the outer figure. (Not run by hand.)

**Code:** `ui/figures/figurePrepare.js`, `ui/figures/figureLayers.js`, `ui/figures/figureTemplateCatalog.js`, `ui/figures/figureEditors.js`.

### W120. Thumbnail, nail preview, nail image

**Do:** Figures: save a figure, edit it further without saving, look at the thumbnail. Open the nail preview and press Save image.

**See:** The thumbnail shows the saved version. The preview says Saved only after the PNG exists, or No image saved with a notice. (Not run by hand.)

**Code:** `ui/figures/figuresSave.js`, `ui/figures/figureImage.js`, `ui/figures/figureNailPreview.js`.

### W121. Show Script gone, Notes Edit

**Do:** Open a pattern, a Gallery item, a Utilities item and a Home item: look at the caption menu. Home > Notes > Edit, close with the x, Edit again, several times, fast.

**See:** No Show Script anywhere; Open in VS Code is there. No red error bar from Notes Edit. (The original intermittent error was not reproduced; the fix guards the editor's removal and reports a failure instead of throwing.)

**Code:** `ui/helpEditor.js`, `ui/overlay.js`, `ui/menuCmds.js`.

## Changes to check: controls

### RC1. Rectangle in a saved template

**Do:** Figures: new figure, insert a Rectangle, move it well off its starting place and drag one corner to resize it. Figures Commands > Save as template..., under a test category. Open another new figure, press the Template... key and choose the template you saved.

**See:** The rectangle is where you left it and the size you left it. (Tried in the app with the rectangle handed over as it is saved; the whole save and insert: not run.)

**Code:** `ui/figures/figureLayers.js`.

## Changes to check: break apart and wedges

## Changes to check: the look
