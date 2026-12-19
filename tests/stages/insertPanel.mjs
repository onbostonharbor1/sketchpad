/* tests/stages/insertPanel.mjs
   ------------------------------------------------------------
   One stage of the tab-switch test (npm run test:stage -- insertPanel).
   Worklist item 2 (built 19 December): the Insert Object panel has no large
   preview at its top, and its pictures are the size the Categories tab uses
   (uiState.thumbnails.size). Starts and ends on the Figures tab.
   ------------------------------------------------------------ */

export const title = "Insert Object panel: no preview, Categories picture size (worklist item 2)";

/* run: t is { page, problems, newFigure } from the runner. */
export async function run({ page, problems, newFigure }) {
  const issues = [];
  const say = (msg) => issues.push("insertPanel " + msg);

  await newFigure();
  await page.click("#figureInsertPictures");
  await page.waitForTimeout(400);

  const seen = await page.evaluate(async () => {
    const { uiState } = await import("/ui/uiState.js");
    const img = document.querySelector("#offcanvasPanel .insert-cell img");
    return {
      preview: !!document.getElementById("insertPreview"),
      cells: document.querySelectorAll("#offcanvasPanel .insert-cell").length,
      imgWidth: img ? img.width : null,
      categorySize: uiState.thumbnails.size
    };
  });
  if (seen.preview) say("the large preview (#insertPreview) is still in the panel");
  if (seen.cells === 0) say("the panel shows no pictures");
  if (seen.imgWidth !== seen.categorySize) say("pictures are " + seen.imgWidth + " px, the Categories size is " + seen.categorySize + " px");

  for (const i of issues) problems.push("[insertPanel] " + i);
}

// end insertPanel.mjs
