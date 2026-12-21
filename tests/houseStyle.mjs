/* tests/houseStyle.mjs
   ------------------------------------------------------------
   The house-style check (worklist item 25, 20 December 2026). It
   catches, whoever writes the code, the mechanical rules that are
   easy to break and dull to look for by eye:

     alert         no window.alert (messages go through showNotice,
                   ui/notice.js)
     display       style.display is set only in ui/visibility.js
     innerHTML     no innerHTML built with values pasted in (a template
                   with ${...}, or strings joined with +); build the
                   elements, or use textContent
     moduleLet     no let at the top level of a module: a value that
                   lasts goes in uiState or drawState
     header        every file starts with its header comment, and no
                   import comes before it
     elements      document.createElement only in the files allowed to
                   make elements (the list below)

   Which files: the app's own code (ui, draw, classes, drawRegistry,
   utilities, common, main.js, drawMain.js). Gallery and Patterns
   scripts are Barry's playpen and are not checked; nor are archive
   folders.

   The first four are read by ESLint from the code itself (so comments
   and strings never count); the header and the elements list are
   read here.

   Known cases: the code had cases of most rules before the check
   existed. They are listed in tests/houseStyleKnown.json, each as its
   file, its rule and the text of its line (not the line number, which
   moves). A known case passes; anything new fails. A known case that
   has gone is reported, so the list can shrink. The elements rule
   keeps a list of files instead: those that made elements on 20
   December. Barry trims either list as the code is put right.

   Run:  npm run check:style            (also run by npm run lint:globals)
         npm run check:style -- known    write the cases found now as the
                                         known list (after a review)
   Exit code 1 if anything new is found.
   ------------------------------------------------------------ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import globals from "globals";

const root      = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KNOWN     = path.join(root, "tests", "houseStyleKnown.json");
const FOLDERS   = ["ui", "draw", "classes", "drawRegistry", "utilities", "common"];
const TOP_FILES = ["main.js", "drawMain.js"];
const SKIP_DIR  = /^(node_modules|archive|dist|\.git)$/;


/* ------------------------------------------------------------
   The ESLint rules. Each is an AST selector (a pattern over the
   parsed code) and the message it gives, which starts with the
   rule's name in brackets.
   ------------------------------------------------------------ */
const SELECTOR_RULES = [
  { name: "alert",
    selector: "CallExpression[callee.name='alert'], CallExpression[callee.object.name='window'][callee.property.name='alert']",
    message: "[alert] window.alert: use showNotice (ui/notice.js)." },
  { name: "display",
    selector: "AssignmentExpression[left.property.name='display'][left.object.property.name='style']",
    message: "[display] style.display is set only in ui/visibility.js (setShown, showElement)." },
  { name: "innerHTML",
    selector: "AssignmentExpression[left.property.name='innerHTML'][right.type='TemplateLiteral'][right.expressions.length>0], " +
              "AssignmentExpression[left.property.name='innerHTML'][right.type='BinaryExpression']",
    message: "[innerHTML] innerHTML built with values pasted in: build the elements, or use textContent." },
  { name: "moduleLet",
    selector: "Program > VariableDeclaration[kind='let'], Program > ExportNamedDeclaration > VariableDeclaration[kind='let']",
    message: "[moduleLet] let at the top level of a module: a value that lasts goes in uiState or drawState." }
];

// The one file allowed to set style.display.
const DISPLAY_FILE = "ui/visibility.js";


/* appFiles: every .js file of the app's own code, as paths from the repository's top, sorted. */
function appFiles() {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (!SKIP_DIR.test(entry.name)) walk(full); }
      else if (entry.name.endsWith(".js")) files.push(path.relative(root, full).split(path.sep).join("/"));
    }
  };
  for (const folder of FOLDERS) if (fs.existsSync(path.join(root, folder))) walk(path.join(root, folder));
  for (const file of TOP_FILES) if (fs.existsSync(path.join(root, file))) files.push(file);
  return files.sort();
} // end appFiles


/* lineOf: the text of line number n (counted from 1) of a file, trimmed: how a case is known. */
function lineOf(file, n) {
  const lines = fs.readFileSync(path.join(root, file), "utf8").split("\n");
  return (lines[n - 1] || "").trim();
} // end lineOf


/* selectorCases: what the ESLint rules find, as { file, rule, line, text }. */
async function selectorCases(files) {
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,          // the repository's eslint.config.mjs (globals only) is not used here
    overrideConfig: [{
      languageOptions: { ecmaVersion: 2024, sourceType: "module", globals: { ...globals.browser } },
      rules: { "no-restricted-syntax": ["error", ...SELECTOR_RULES.map(({ selector, message }) => ({ selector, message }))] }
    }]
  });
  const results = await eslint.lintFiles(files);
  const cases = [];
  for (const result of results) {
    const file = path.relative(root, result.filePath).split(path.sep).join("/");
    for (const message of result.messages) {
      if (message.fatal) {
        cases.push({ file, rule: "parse", line: message.line, text: message.message });
        continue;
      }
      const rule = (message.message.match(/^\[(\w+)\]/) || [])[1];
      if (!rule) continue;
      if (rule === "display" && file === DISPLAY_FILE) continue;
      cases.push({ file, rule, line: message.line, text: lineOf(file, message.line) });
    }
  }
  return cases;
} // end selectorCases


/* headerCases: files whose first thing is not a comment: an import above the header, or no header. */
function headerCases(files) {
  const cases = [];
  for (const file of files) {
    const text  = fs.readFileSync(path.join(root, file), "utf8");
    const start = text.trimStart();
    if (!start.startsWith("/*") && !start.startsWith("//")) {
      const firstLine = start.split("\n")[0].trim();
      cases.push({ file, rule: "header", line: 1, text: firstLine });
    }
  }
  return cases;
} // end headerCases


/* elementFiles: the files that call document.createElement, ignoring comments. */
function elementFiles(files) {
  return files.filter((file) => {
    const text = fs.readFileSync(path.join(root, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^[ \t]*\/\/.*$/gm, "");
    return /\bcreateElement\s*\(/.test(text);
  });
} // end elementFiles


/* caseKey: a case as the known list holds it. */
function caseKey(c) {
  return c.file + " | " + c.rule + " | " + c.text;
} // end caseKey


/* ---- run ---------------------------------------------------- */
const files     = appFiles();
const found     = [...await selectorCases(files), ...headerCases(files)];
const makers    = elementFiles(files);

if (process.argv.includes("known")) {
  const known = { cases: found.map(caseKey).sort(), elementFiles: makers };
  fs.writeFileSync(KNOWN, JSON.stringify(known, null, 2) + "\n");
  console.log("house style: " + known.cases.length + " known cases and " + makers.length + " element files written to tests/houseStyleKnown.json");
  process.exit(0);
}

const known       = fs.existsSync(KNOWN) ? JSON.parse(fs.readFileSync(KNOWN, "utf8")) : { cases: [], elementFiles: [] };
const knownCases  = new Set(known.cases);
const knownMakers = new Set(known.elementFiles);

const newCases  = found.filter((c) => !knownCases.has(caseKey(c)));
const newMakers = makers.filter((file) => !knownMakers.has(file));
const foundKeys = new Set(found.map(caseKey));
const goneCases = known.cases.filter((key) => !foundKeys.has(key));

for (const c of newCases) {
  const rule = SELECTOR_RULES.find((r) => r.name === c.rule);
  const why  = rule ? rule.message : c.rule === "header" ? "[header] the file must start with its header comment, imports below it." : c.text;
  console.log("NEW  " + c.file + ":" + c.line + "  " + why + "\n       " + c.text);
}
for (const file of newMakers) {
  console.log("NEW  " + file + "  [elements] makes elements with document.createElement but is not on the allowed list.");
}
if (goneCases.length) {
  console.log("Gone (put right; npm run check:style -- known takes them off the list):\n  " + goneCases.join("\n  "));
}

const problems = newCases.length + newMakers.length;
console.log("house style: " + files.length + " files, " + problems + " new problem(s), " +
            (found.length - newCases.length) + " known case(s).");
process.exitCode = problems ? 1 : 0;
