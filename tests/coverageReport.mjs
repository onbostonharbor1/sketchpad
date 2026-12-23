// tests/coverageReport.mjs
// ============================================================
// Reads the coverage that tests/coverageRun.mjs collected (browser pages
// and Node processes) and lists what no test ever ran (23 December 2026):
//   - source files no test loaded at all;
//   - for each file, how many functions never ran and how many lines of
//     code never ran;
//   - every function that never ran, with its line.
// A function that never ran is dead code or untested code. Written to
// COVERAGE_DIR/report.txt (default /tmp/sketchpad-coverage).
// Run: npm run test:coverage-report   (after npm run test:coverage)
// Needs the espree package, as ESLint does.
// ============================================================

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const espree = require("espree");
const repoRoot = process.cwd();
const coverageDir = process.env.COVERAGE_DIR || "/tmp/sketchpad-coverage";
const IN_SCOPE = /^(ui|draw|classes|drawRegistry|utilities|common|node)\/|^(main|drawMain)\.js$/;
const FUNCTION_TYPES = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;

// repo-relative path -> { source, ran } where ran[i] is 1 when the character at i was run by some test
const covered = new Map();


/* markRan: record that the ranges V8 reports with a count above zero ran, for one file. A different version of the same file is skipped. */
function markRan(relativePath, source, functions) {
  let record = covered.get(relativePath);
  if (!record) {
    record = { source, ran: new Uint8Array(source.length + 1) };
    covered.set(relativePath, record);
  }
  if (record.source !== source) return;
  const thisRun = new Uint8Array(source.length + 1);
  for (const fn of functions) {
    for (const range of fn.ranges) {
      const value = range.count > 0 ? 1 : 0;
      const end = Math.min(range.endOffset, source.length);
      for (let i = range.startOffset; i < end; i++) thisRun[i] = value;
    }
  }
  for (let i = 0; i < thisRun.length; i++) {
    if (thisRun[i]) record.ran[i] = 1;
  }
} // end markRan


/* readBrowserCoverage: the pages' records, matched to the files of the repo by the address they were served from. */
function readBrowserCoverage() {
  const dir = path.join(coverageDir, "browser");
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const entries = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    for (const entry of entries) {
      const relativePath = decodeURIComponent(new URL(entry.url).pathname).replace(/^\//, "");
      if (!/\.m?js$/.test(relativePath)) continue;
      if (relativePath.startsWith("node_modules") || relativePath.startsWith("@") || relativePath.includes("public/")) continue;
      if (!fs.existsSync(path.join(repoRoot, relativePath))) continue;
      markRan(relativePath, entry.source, entry.functions);
    }
  }
} // end readBrowserCoverage


/* readNodeCoverage: the records of Node processes (NODE_V8_COVERAGE), read against the files on disk. */
function readNodeCoverage() {
  const dir = path.join(coverageDir, "node");
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    for (const script of data.result || []) {
      if (!script.url.startsWith("file://")) continue;
      const absolute = fileURLToPath(script.url);
      if (!absolute.startsWith(repoRoot + "/")) continue;
      const relativePath = absolute.slice(repoRoot.length + 1);
      if (relativePath.startsWith("node_modules") || relativePath.startsWith("tests/")) continue;
      markRan(relativePath, fs.readFileSync(absolute, "utf8"), script.functions);
    }
  }
} // end readNodeCoverage


/* listSourceFiles: every JavaScript file in the parts of the repo the review covers (not gallery, patterns or logs). */
function listSourceFiles(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "public", "gallery", "patterns", "logfiles"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listSourceFiles(full, found);
    else if (/\.m?js$/.test(entry.name)) found.push(path.relative(repoRoot, full));
  }
  return found;
} // end listSourceFiles


/* parseSource: the syntax tree of a file, as a module and, failing that, as a script; null when neither parses. */
function parseSource(source) {
  for (const sourceType of ["module", "script"]) {
    try {
      return espree.parse(source, { ecmaVersion: "latest", sourceType, range: true, loc: true });
    } catch (error) {
      // try the next kind
    }
  }
  return null;
} // end parseSource


/* analyseFile: the functions of one file that never ran, and the count of code lines that never ran. */
function analyseFile(relativePath, record) {
  const tree = parseSource(record.source);
  if (!tree) return null;
  const neverRan = [];
  let functionCount = 0;

  /* visit: walk the tree; a function never ran when the first character of its body did not. */
  function visit(node, nameHint) {
    if (!node || typeof node.type !== "string") return;
    let hint = nameHint;
    if (node.type === "VariableDeclarator" && node.id && node.id.name) hint = node.id.name;
    if ((node.type === "MethodDefinition" || node.type === "Property") && node.key && (node.key.name || node.key.value)) hint = node.key.name || String(node.key.value);
    if (FUNCTION_TYPES.test(node.type)) {
      functionCount++;
      const firstCharacter = node.body.range[0] + (node.body.type === "BlockStatement" ? 1 : 0);
      if (!record.ran[firstCharacter]) {
        const name = (node.id && node.id.name) || hint || "(anonymous)";
        const lines = node.loc.end.line - node.loc.start.line + 1;
        neverRan.push(relativePath + ":" + node.loc.start.line + "  " + name + "  (" + lines + " lines)");
      }
    }
    for (const key of Object.keys(node)) {
      if (key === "loc" || key === "range") continue;
      const value = node[key];
      if (Array.isArray(value)) value.forEach((child) => visit(child, hint));
      else if (value && typeof value.type === "string") visit(value, hint);
    }
  } // end visit

  visit(tree, null);

  let offset = 0;
  let codeLines = 0;
  let linesNeverRun = 0;
  for (const text of record.source.split("\n")) {
    const trimmed = text.trim();
    const isCode = trimmed && !trimmed.startsWith("//") && !trimmed.startsWith("/*") && !trimmed.startsWith("*") && trimmed !== "}";
    if (isCode) {
      codeLines++;
      if (!record.ran[offset + text.indexOf(trimmed[0])]) linesNeverRun++;
    }
    offset += text.length + 1;
  }
  return { relativePath, functionCount, neverRan, codeLines, linesNeverRun };
} // end analyseFile


readBrowserCoverage();
readNodeCoverage();

const sourceFiles = listSourceFiles(repoRoot).filter((file) => IN_SCOPE.test(file));
const neverLoaded = sourceFiles.filter((file) => !covered.has(file));
const perFile = [];
for (const [relativePath, record] of covered) {
  if (!IN_SCOPE.test(relativePath)) continue;
  const result = analyseFile(relativePath, record);
  if (result) perFile.push(result);
}
perFile.sort((a, b) => b.neverRan.length - a.neverRan.length);

const functionTotal = perFile.reduce((sum, f) => sum + f.functionCount, 0);
const neverTotal = perFile.reduce((sum, f) => sum + f.neverRan.length, 0);
const report = [];
report.push("Files in scope: " + sourceFiles.length + "; loaded by some test: " + (sourceFiles.length - neverLoaded.length) + "; never loaded: " + neverLoaded.length);
report.push("Functions: " + functionTotal + "; never run by any test: " + neverTotal);
report.push("\n== Never loaded by any test ==\n" + neverLoaded.join("\n"));
report.push("\n== Per file: functions never run / functions; code lines never run / code lines ==");
for (const f of perFile) {
  if (f.neverRan.length || f.linesNeverRun > 20) report.push(f.relativePath + "  " + f.neverRan.length + "/" + f.functionCount + "  " + f.linesNeverRun + "/" + f.codeLines);
}
report.push("\n== Functions that never ran ==\n" + perFile.flatMap((f) => f.neverRan).join("\n"));
fs.writeFileSync(path.join(coverageDir, "report.txt"), report.join("\n"));
console.log(report.slice(0, 2).join("\n"));
console.log("Full report: " + path.join(coverageDir, "report.txt"));

// end coverageReport.mjs
