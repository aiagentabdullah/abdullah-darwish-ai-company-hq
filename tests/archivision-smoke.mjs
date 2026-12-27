import fs from "node:fs";
import assert from "node:assert/strict";

const app = fs.readFileSync("projects/archivision/app.js", "utf8");
const html = fs.readFileSync("projects/archivision/index.html", "utf8");
const ids = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
const missing = [...new Set(ids)].filter((id) => !html.includes('id="' + id + '"') && !html.includes("id='" + id + "'"));

assert.deepEqual(missing, [], "Every statically referenced DOM id must exist in index.html");
for (const marker of [
  "function parseBrief(text)",
  "const designPalettes=",
  "function applyDesignPalette()",
  "function generate(alternate=false)",
  "function exportOBJ()",
  "GLTFLoader",
  "importedGlbBuffer",
  "async function render3d()",
  "const fixtureMetal=",
  "new THREE.PointLight",
  "new THREE.CylinderGeometry(.16,.22,.34,18)",
  "new THREE.SphereGeometry(.045,14,10)",
  "function surfaceProps(THREE,kind)",
  "function render3d()",
  '$("obj").onclick=exportOBJ;'
]) {
  assert.ok(app.includes(marker), "Missing required feature: " + marker);
}
assert.ok(html.includes('id="generateAlt"'), "Alternative design control is missing");
assert.ok(html.includes('id="designStyle"'), "Design style selector is missing");
assert.ok(html.includes('id="obj"'), "Blender OBJ export control is missing");
assert.ok(html.includes('id="loadPbr"'), "Real PBR material library control is missing");
assert.ok(html.includes('id="gltfFile"'), "Blender GLB import control is missing");
assert.ok(html.includes('id="clearGlb"'), "Clear imported GLB control is missing");
assert.ok(html.includes("Powered by Poly Haven"), "Poly Haven attribution is missing");
for (const asset of ["wood_floor", "marble_01", "fabric_leather_01", "white_plaster_02", "concrete_floor_01"]) assert.ok(app.includes(asset), "Missing PBR asset: " + asset);
console.log("ArchiVision smoke checks passed. DOM references: " + new Set(ids).size);
