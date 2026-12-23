// tests/serviceBadRequests.mjs
// ============================================================
// Bad requests must not stop the Node service (23 December 2026, review).
// Starts a copy of the service on a spare port (5198) and sends it request
// lines it cannot parse as an address ("//" and "//x:y", which made
// new URL() throw and ended the service), a wrong Host, and an unknown
// path. After each the service must still answer a good request.
// Pure Node; does not touch the running service on 5174.
// Run: npm run test:service-bad-requests
// ============================================================

import net from "node:net";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const PORT = 5198;
const service = spawn("node", ["node/sketchpadServer.mjs"], { env: { ...process.env, SKETCHPAD_PORT: String(PORT) }, stdio: "ignore" });
await new Promise((resolve) => setTimeout(resolve, 1500));


/* sendRaw: write text straight onto a socket, as the request, and return the first line of the reply ("" when none came). */
function sendRaw(text) {
  return new Promise((resolve) => {
    const socket = net.connect(PORT, "127.0.0.1", () => socket.write(text));
    let reply = "";
    socket.on("data", (chunk) => { reply += chunk.toString(); });
    socket.on("error", () => resolve(reply.split("\r\n")[0]));
    socket.on("close", () => resolve(reply.split("\r\n")[0]));
    setTimeout(() => { socket.destroy(); }, 800);
  });
} // end sendRaw


const failures = [];
const host = "Host: 127.0.0.1:" + PORT + "\r\n";
const cases = [
  ["address //", "GET // HTTP/1.1\r\n" + host + "\r\n", /^HTTP\/1\.1 400/],
  ["address //x:y", "GET //x:y HTTP/1.1\r\n" + host + "\r\n", /^HTTP\/1\.1 400/],
  ["wrong Host", "GET / HTTP/1.1\r\nHost: evil.example\r\n\r\n", /^HTTP\/1\.1 403/],
  ["unknown path", "GET /nothing HTTP/1.1\r\n" + host + "\r\n", /^HTTP\/1\.1 404/]
];
for (const [name, text, expected] of cases) {
  const first = await sendRaw(text);
  if (!expected.test(first)) failures.push(name + ": got '" + first + "'");
  const after = await sendRaw("GET /nothing HTTP/1.1\r\n" + host + "\r\n");
  if (!/^HTTP\/1\.1 404/.test(after)) failures.push("the service did not answer after " + name + ": got '" + after + "'");
}

service.kill();
for (const f of failures) console.log("FAIL  " + f);
console.log("service bad requests: " + cases.length + " cases, " + failures.length + " failed");
assert.equal(failures.length, 0);
