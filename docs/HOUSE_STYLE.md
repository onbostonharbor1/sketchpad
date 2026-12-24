# House style

How Sketchpad's code is written. Barry is a retired technical writer and an old-time maintenance programmer who wants
to understand every line, so the rule above all the others is: plain, readable code over clever code.

Written 20 December 2026 from CLAUDE.md, Barry's corrections in the chat transcripts, and the review of ChatGPT's branch.
Each rule gives where it came from. The rules marked **(checked)** are caught by `npm run check:style`, which
`npm run lint:globals` runs too (tests/houseStyle.mjs); the cases already in the code when the check was written are
listed in tests/houseStyleKnown.json and are to be put right over time.

## Reading the code

- **Names say what a thing is**, so the code can be followed without searching back: `subtabs` or `subtabsEl`, not `el`.
  Loop counters (`i`, `j`, `k`) and short throwaways used within a few lines (`tmp`, `x`) are fine; an element or object
  that matters in the function is not. Where nearby code already names the same thing (`container` for `#subtabs`,
  `bar` for its `ul`), use that name. (CLAUDE.md; Barry, December)
- **One statement to a line, spaced out.** No compressed style: no chains of short-circuits standing in for `if`, no
  several assignments on one line, no one-line functions doing three things. (Barry, 20 December: "REWRITE ALL" of
  ChatGPT's compressed code.)
- **A header comment at the top of every file** says what the file does and lists what it exports. The Notes popup reads
  these headers. Imports come below the header. **(checked)** (CLAUDE.md)
- **A comment above every function**, starting with its name: `name: what it does`, and `} // end name` after it.
  `npm run dictionary` builds docs/FUNCTIONS.md from these comments. (CLAUDE.md; house practice)
- **Comments say why, with the date and who decided** when a rule comes from Barry ("Barry, 17 December"), so the reason
  survives the conversation.

## State

- **No hidden globals.** A value that lasts is declared in its state object, `uiState` (ui/uiState.js) or `drawState`
  (draw/drawState.js), with a comment saying what it is. **(checked: no `let` at the top level of a module)** (CLAUDE.md:
  "Resist globals")
- **State is written through at once**, so a tab switch needs no save tracking. (CLAUDE.md)
- **Never read state back from the page.** What is showing, what is chosen, what is open: all of it is in state; the page
  only shows it. (Barry, October: "dislikes reading state back from the DOM"; S13)
- **Settings** have their defaults in `SETTINGS` (ui/settings.js); code asks `setting(key)` each time. Changed values are
  in utilities/settings.json, which only the Settings page writes. (S11, 8 December)

## The page

- **index.html holds the page's fixed structure**, and is the single source of truth for it. No ad hoc divs: code fills
  the regions that are there. Dialogs are declared in index.html too (#nailPreviewDialog, #saveFigureDialog). (CLAUDE.md;
  Barry, October)
- **Elements are made only in the files on the list** (tests/houseStyleKnown.json, `elementFiles`); a new file that makes
  elements needs Barry's agreement. **(checked)** (20 December, worklist item 25)
- **Show and hide only through ui/visibility.js** (`setShown`, `showElement`); nothing else sets `style.display`.
  **(checked)** (S13, 7 December)
- **The one shared teardown** is `clearDivs()` (ui/uiUtilities.js). Anything added per tab to the permanent #button div
  carries the class `tab-extra`, which `clearDivs()` removes. (CLAUDE.md)
- **No innerHTML built with values pasted in**: build the elements, or use `textContent`. A fixed piece of markup with
  no values in it is fine. **(checked)** (20 December, Copilot's review)
- **No pop-up boxes.** No `window.alert`: messages go through `showNotice` (ui/notice.js) or, in Figures,
  `showWeldNotice`. **(checked)** A message that reports trouble keeps a Tick until it is ticked; news has no Tick and goes
  at the next press or key. (Barry, 13 December: "only error messages have ticks"; 20 December: no pop-up alerts)
  `window.confirm` and `window.prompt` remain in a few places (replacing them is open work, not a rule yet).
- **Economy of space** is "really, really important": keep the UI tight, prefer even spacing and short labels
  ("Line wid.") to wrapping, and consider an accordion or a pulldown for little-used controls. (Barry, 20 December)

## Drawing

- **Draw registry objects reach the canvas only through `drawLine`**, and for circles `drawCircle`
  (draw/drawUtilities.js). `drawState.final` is the only render-mode flag. (CLAUDE.md)
- **No `ctx.translate` or `ctx.rotate`.** A layer's transform is applied by `drawLine` through `drawState.transform`, and
  anything that shows or hits a handle maps through the same transform. (CLAUDE.md)
- **Controls are built on the UI side**, never in draw/. UI owns the definition; Draw owns the implementation; controls
  act by redefining the definition. (CLAUDE.md; Barry, 20 December)

## Draw registry objects

- **An object holds only what the user sets**: `params`, `controls`, `help` (23 December), and its `init`, `update` and `draw`. Values the code
  works out and helper methods go in draw code, not on the object. Never add a member to a registry object. (Barry,
  10 and 18 December, repeated)
- **Define the minimum.** StringThing (classes/classes.js) holds the defaults, so an object gives only how it differs.
  Prefer defining an object by its points (a parabola by start, corner and end) and letting code derive the rest.
  (Barry, 9 December)
- **How an object draws never changes.** A change in drawing is a new object, preferably derived from the old one.
  Experiments stay in Gallery, which is a playpen: its scripts are never promoted as they are, only their reusable code,
  pulled into draw files and then into a registry object. (Barry, autumn; CLAUDE.md)
- **Registry names are permanent**, because saved figures name them. A new name says what the object draws (`rose`,
  `rectangle`); an ambiguous one is recorded in docs/registryNames.md. (CLAUDE.md)
- **Do not add a registry object without Barry's go.** (Barry, 18 December)
- **Controls**: labels carry no colon (the renderer adds one); a count of points is `steps` everywhere; a slider with
  `unit: "radians"` shows degrees and stores radians; a handle is its index in `params.points` (no `handleNames`); a
  greyed control declares `disabledWhen` (with `why` when the reason cannot be said from the other control's label).
  (CLAUDE.md; 9 and 20 December)

## Changes

- **Reuse before inventing.** Understand the existing data flow, then reuse it or build something like it. A movement or
  behaviour a registry object already defines is used from that object, never written a second time in Figures.
  (CLAUDE.md; Barry, 16 December)
- **Do one thing and hand off.** Small functions, each doing one thing and handing on to a more general one
  (drawSquare, then drawRectangle, then drawPolygon). Extra code for clean lines of responsibility is worth it.
  (Barry, October and 9 December)
- **A global change goes all the way through**, saved files included: no compatibility shims, no adapters. (Barry,
  9 December)
- **Errors are caught only at the choke points** (a figure layer's draw, the Draw redraw, a tab switch, opening a file),
  which call `reportError(where, err)`. No try/catch scattered through the logic. (CLAUDE.md)
- **Each change touches as few files as possible**, and stands on its own. (Barry, October)

## Before a commit

- `npm run lint:globals`: no errors (seven warnings in gallery scripts are known and are Barry's), and the house-style
  check passing.
- `npm run check:imports` and `npm run check:ids`.
- `npm run dictionary` after adding or renaming functions.
- An entry in docs/BUILD_CHANGES.md, in the same commit, headed with the date, the branch and the build number.
