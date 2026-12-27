import fs from "node:fs";
import assert from "node:assert/strict";

const app = fs.readFileSync("projects/archivision/app.js", "utf8");
const html = fs.readFileSync("projects/archivision/index.html", "utf8");
const ids = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
const missing = [...new Set(ids)].filter((id) => !html.includes('id="' + id + '"') && !html.includes("id='" + id + "'"));

assert.deepEqual(missing, [], "Every statically referenced DOM id must exist in index.html");
for (const marker of [
  "function parseBrief(text)",
  "function generate(alternate=false)",
  "function exportOBJ()",
  "function surfaceProps(THREE,kind)",
  "function render3d()",
  '$("obj").onclick=exportOBJ;'
]) {
  assert.ok(app.includes(marker), "Missing required feature: " + marker);
}
assert.ok(html.includes('id="generateAlt"'), "Alternative design control is missing");
assert.ok(html.includes('id="obj"'), "Blender OBJ export control is missing");
console.log("ArchiVision smoke checks passed. DOM references: " + new Set(ids).size);
