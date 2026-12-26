/* figurePrepare.js
   ============================================================
   Figures -- Getting a figure ready before it is used (worklist item 121)
   ============================================================
   Role:
     A figure that comes from outside the editor (a file being opened, a saved figure or a template being
     inserted, a container's source) goes through one preparation before anything in the editor is changed:
     its format is filled in (upgradeFigureV1), the objects it needs are registered (templates and
     template artifacts join the draw registry only when Figures first needs them), and the whole of it is
     checked, at the depth it will sit at, with the same check Save uses (checkFigureFormat). A figure that
     fails stops here, with the problems named, and the editor is as it was.

   Exports:
     prepareFigure(figure, depth, what)   fills in, registers and checks a figure in place; returns it, or throws
   ============================================================ */

import { checkDepth, upgradeFigureV1, checkFigureFormat } from "./figureModel.js";
import { registerTemplates } from "./figureTemplates.js";
import { registerArtifacts } from "/utilities/artifacts/artifacts.js";


/* prepareFigure(figure, depth, what): the figure, upgraded and checked, or an Error naming what is wrong.
   figure is changed in place (a caller that must keep its source passes a copy). depth is how many containers
   the figure will sit inside. what is the word for the message ("figure", "template"). */
export function prepareFigure(figure, depth = 0, what = "figure") {

  if (!figure || !Array.isArray(figure.layers)) throw new Error("the file is not a " + what);
  checkDepth(figure, depth);                    // too deep: refused before anything is changed
  upgradeFigureV1(figure);                      // fills in any field added to the format since the file was written
  registerTemplates();                          // the registry names the guide and artifact layers use
  registerArtifacts();
  const problems = checkFigureFormat(figure, depth);
  if (problems.length) throw new Error(problems.slice(0, 8).join("\n"));
  return figure;

} // end prepareFigure

// end figurePrepare.js
