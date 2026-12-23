/* tests/coverage/playwrightCoverage.cjs
   ============================================================
   Preload for the coverage run (tests/coverageRun.mjs), 23 December 2026.
   Loaded with node --require. It wraps playwright's chromium.launch so that
   every page a test opens records which JavaScript ran, and writes that to
   COVERAGE_DIR/browser when the test closes the browser. The tests
   themselves are not changed.
   Exports: none (it patches playwright when loaded).
   ============================================================ */

const fs = require("fs");
const path = require("path");

const outputDir = path.join(process.env.COVERAGE_DIR || "/tmp/sketchpad-coverage", "browser");
fs.mkdirSync(outputDir, { recursive: true });

let playwright = null;
try {
  playwright = require(require.resolve("playwright", { paths: [process.cwd()] }));
} catch (error) {
  playwright = null;
}

if (playwright) {
  const chromium = playwright.chromium;
  const realLaunch = chromium.launch.bind(chromium);
  let fileCounter = 0;

  /* launch: the real launch, with every new page set to record coverage and the record saved on close. */
  chromium.launch = async function launch(...args) {
    const browser = await realLaunch(...args);
    const pages = [];
    const realNewPage = browser.newPage.bind(browser);
    const realClose = browser.close.bind(browser);

    browser.newPage = async function newPage(...pageArgs) {
      const page = await realNewPage(...pageArgs);
      try {
        await page.coverage.startJSCoverage({ resetOnNavigation: false });
        pages.push(page);
      } catch (error) {
        // a page that cannot record coverage is used as it is
      }
      return page;
    };

    browser.close = async function close(...closeArgs) {
      for (const page of pages) {
        try {
          const entries = await page.coverage.stopJSCoverage();
          const kept = entries.filter((entry) => entry.url.startsWith("http://localhost:5173") && entry.source);
          fs.writeFileSync(path.join(outputDir, process.pid + "-" + (fileCounter++) + ".json"), JSON.stringify(kept));
        } catch (error) {
          // the page was closed already; its record is lost
        }
      }
      return realClose(...closeArgs);
    };

    return browser;
  }; // end launch
}

// end playwrightCoverage.cjs
