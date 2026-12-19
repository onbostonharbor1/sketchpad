/* tests/stages/figurePickers.mjs
   ------------------------------------------------------------
   Helpers shared by the stage files (not a stage itself, so not in
   stageList.mjs). Since 19 December the Template select and the Insert
   Object menu are gone: a template is chosen in the Template... panel
   (figureTemplatePanel.js) and an object in the Insert Object panel
   (figureInsertPanel.js). These helpers make the same insert the panel
   makes, so a stage can build its figure without the panel's clicks.
   ------------------------------------------------------------ */

/* pickTemplate(page, value): inserts a template choice ("guideRuler",
   "artifact:templateRectangle", "tpl:<category>/<file>") as the Template
   panel's button does. */
export async function pickTemplate(page, value) {
  await page.evaluate(async (v) => {
    const figs = await import("/ui/figures/figureTemplates.js");
    const st   = (await import("/ui/uiState.js")).uiState;
    figs.insertTemplate(st.figures.activeSubtab, v);
  }, value);
}

/* catalogOption(page, category, title): the "tpl:" value of a saved template,
   or null when the catalog has none with that category and file name. */
export async function catalogOption(page, category, file) {
  return page.evaluate(async ([cat, f]) => {
    const c = await import("/ui/figures/figureTemplateCatalog.js");
    for (const k of await c.loadTemplateCatalog()) {
      if (k.category !== cat) continue;
      for (const it of k.items) if (it.path === f) return "tpl:" + k.category + "/" + it.path;
    }
    return null;
  }, [category, file]);
}
