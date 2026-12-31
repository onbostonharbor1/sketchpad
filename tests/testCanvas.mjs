/* tests/testCanvas.mjs
   ------------------------------------------------------------
   The canvas size the browser tests run at (Barry, 30 December 2026):
   800 x 800, whatever utilities/settings.json says, so that changing
   the canvas on the Settings page does not change what the tests see.

   It works inside the page, on the answer to readSettings, so the
   settings file is not touched and a test's own page.route calls are
   not in the way. If a test writes the settings, the file's own canvas
   size is put back into what is written.

   Every test that opens a page calls pinCanvas(page) before page.goto.

   Exports:
     pinCanvas(page)
   ------------------------------------------------------------ */

const TEST_CANVAS = { canvasWidth: 800, canvasHeight: 800 };


/* pinCanvas: makes every load of this page use the test canvas size. */
export async function pinCanvas(page) {
  await page.addInitScript((testCanvas) => {
    const realFetch = window.fetch.bind(window);
    let fileCanvas = {};          // the canvas size the settings file really has

    window.fetch = async (url, options) => {
      if (url !== "/dispatch") return realFetch(url, options);
      const request = JSON.parse(options.body);

      if (request.requestName === "writeSettings") {
        const drawing = { ...request.payload.settings.Drawing };
        for (const key of Object.keys(testCanvas)) delete drawing[key];
        request.payload.settings.Drawing = { ...drawing, ...fileCanvas };
        return realFetch(url, { ...options, body: JSON.stringify(request) });
      }

      const response = await realFetch(url, options);
      if (request.requestName !== "readSettings" || !response.ok) return response;

      const answer = await response.json();
      const drawing = { ...answer.settings?.Drawing };
      fileCanvas = {};
      for (const key of Object.keys(testCanvas)) {
        if (drawing[key] !== undefined) fileCanvas[key] = drawing[key];
      }
      answer.settings = { ...answer.settings, Drawing: { ...drawing, ...testCanvas } };
      return new Response(JSON.stringify(answer), { headers: { "Content-Type": "application/json" } });
    };
  }, TEST_CANVAS);
} // end pinCanvas
