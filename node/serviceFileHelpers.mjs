/* ===========================================================
   serviceFileHelpers.mjs  (Node.js)
   -----------------------------------------------------------
   Small file helpers shared by the request files: read and write JSON, check that a
   directory or file exists, make a timestamp for a file name, find a free file name.
   Called by the dispatcher in sketchpadService.mjs.
   =========================================================== */

import { RequestError } from "./safePaths.mjs";
import fs from "fs";
import path from "path";


/* ===========================================================
   HELPER FUNCTIONS
=========================================================== */


/* -----------------------------------------------------------
   readJsonFileSync(filePath)

   Reads and parses a JSON file.
----------------------------------------------------------- */
export function readJsonFileSync(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
} // end readJsonFileSync


/* -----------------------------------------------------------
   writeJsonFileSync(filePath, data)

   Writes formatted JSON with a trailing newline.
----------------------------------------------------------- */
export function writeJsonFileSync(filePath, data) {
  writeFileAtomicSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
} // end writeJsonFileSync


/* -----------------------------------------------------------
   writeFileAtomicSync(filePath, data, encoding?)

   Writes to a temporary file in the same folder, then renames it
   over the real file. A crash or a full disk in the middle leaves
   the old file whole, never a half-written one. If the rename is
   refused (Windows can refuse while another program has the target
   open), the original stays intact.
   data: a string (give encoding, e.g. "utf8") or a Buffer.
----------------------------------------------------------- */
export function writeFileAtomicSync(filePath, data, encoding) {
  const dir  = path.dirname(filePath);
  const tmp  = path.join(dir, "." + path.basename(filePath) + "." + process.pid + "." + Date.now() + ".tmp");
  try {
    fs.writeFileSync(tmp, data, encoding);
    retryWhileBusy(() => fs.renameSync(tmp, filePath));
  } catch (err) {
    try { retryWhileBusy(() => fs.unlinkSync(tmp)); } catch { /* no temp file to remove */ }
    throw err;
  }
} // end writeFileAtomicSync


/* -----------------------------------------------------------
   retryWhileBusy(action)

   On Windows a rename or delete fails for a moment when another program
   has the file open (VS Code, Windows Defender, the search indexer):
   EPERM, EBUSY or EACCES. This tries again every 50 ms for up to half a
   second before giving up, which is what left stray .tmp files beside
   home/checklist.md (found 3 December 2026). Any other error is thrown
   at once.
----------------------------------------------------------- */
function retryWhileBusy(action) {
  const pause = new Int32Array(new SharedArrayBuffer(4));
  for (let attempt = 1; ; attempt++) {
    try {
      return action();
    } catch (err) {
      const busy = ["EPERM", "EBUSY", "EACCES"].includes(err.code);
      if (!busy || attempt >= 10) throw err;
      Atomics.wait(pause, 0, 0, 50);       // a plain 50 ms wait (Node has no sleep for synchronous code)
    }
  }
} // end retryWhileBusy


/* -----------------------------------------------------------
   assertDirectoryExists(dir, message)

   Fail-fast directory existence check.
----------------------------------------------------------- */
export function assertDirectoryExists(dir, message) {
  if (!fs.existsSync(dir)) throw new Error(message);
  if (!fs.statSync(dir).isDirectory()) throw new Error(message);
} // end assertDirectoryExists


/* -----------------------------------------------------------
   assertFileExists(file, message)

   Fail-fast file existence check.
----------------------------------------------------------- */
export function assertFileExists(file, message) {
  if (!fs.existsSync(file)) throw new Error(message);
  if (!fs.statSync(file).isFile()) throw new Error(message);
} // end assertFileExists


/* -----------------------------------------------------------
   makeTimestampForFilename()

   Returns: YYYYMMDD_HHMMSS
----------------------------------------------------------- */
/* -----------------------------------------------------------
   freeFileName(dir, filename)

   filename if dir has no file of that name; otherwise the first free one
   of name_v2.ext, name_v3.ext, ... Used when archiving, so a file never
   replaces an earlier archived file of the same name.
----------------------------------------------------------- */
export function freeFileName(dir, filename) {
  if (!fs.existsSync(path.join(dir, filename))) return filename;
  const { name, ext } = path.parse(filename);
  for (let version = 2; ; version++) {
    const candidate = name + "_v" + version + ext;
    if (!fs.existsSync(path.join(dir, candidate))) return candidate;
  }
} // end freeFileName


/* -----------------------------------------------------------
   makeTimestampForFilename()
   The date and time now, written so it can be part of a file name.
----------------------------------------------------------- */
export function makeTimestampForFilename() {

  const d = new Date();

  const mm   = String(d.getMonth() + 1).padStart(2, "0");
  const dd   = String(d.getDate()).padStart(2, "0");

  const hh   = String(d.getHours()).padStart(2, "0");
  const min  = String(d.getMinutes()).padStart(2, "0");
  const ss   = String(d.getSeconds()).padStart(2, "0");

  return mm + dd + "_" + hh + min + ss;

} // end makeTimestampForFilename


/* decodeBase64: the bytes of base64 text. Text that is not base64 is refused, so no empty or broken file is written. */
export function decodeBase64(text, label) {
  const clean = String(text).replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+\/]+={0,2}$/.test(clean)) throw new RequestError(label + " is not base64");
  return Buffer.from(clean, "base64");
} // end decodeBase64


/* freeStamp: base + a time stamp, with _2, _3 ... added while one of the files it would name is already there. */
export function freeStamp(base, pathsFor) {
  const stamped = base + makeTimestampForFilename();
  let name = stamped;
  for (let n = 2; pathsFor(name).some((file) => fs.existsSync(file)); n++) name = stamped + "_" + n;
  return name;
} // end freeStamp
