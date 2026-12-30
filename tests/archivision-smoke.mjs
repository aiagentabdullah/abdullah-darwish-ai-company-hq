import fs from "node:fs";
import assert from "node:assert/strict";

const app = fs.readFileSync("projects/archivision/app.js", "utf8");
const html = fs.readFileSync("projects/archivision/index.html", "utf8");
const css = fs.readFileSync("projects/archivision/app.css", "utf8");
const ids = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
const missing = [...new Set(ids)].filter((id) => !html.includes('id="' + id + '"') && !html.includes("id='" + id + "'"));
assert.deepEqual(missing, [], "Every statically referenced DOM id must exist in index.html");

for (const marker of [
  "function buildLayout(input,variant)",
  "function normalizeRooms(type,count,area)",
  "function updateChecks()",
  "function updateMaterials()",
  "function dimension(g,x1,y1,x2,y2,offset,label)",
  'data-layer="architecture"',
  'data-layer="dimensions"',
  'data-layer="electrical"',
  'data-layer="plumbing"',
  'function pointerDown(e)',
  'function pointerMove(e)',
  'function pointerUp()',
  'function readInput()',
  'function generate()',
  'function render()',
  'function updateSchedule()',
  'function snapshot()',
  'function selectRoom(id)',
  'addEventListener("wheel"',
  'localStorage.setItem("archivision-2d-project"',
  'URL.createObjectURL(blob)',
  'window.print()'
]) assert.ok(app.includes(marker), "Missing 2D studio feature: " + marker);

for (const id of ["buildingType","area","width","depth","units","floors","notes","proposalCards","planSvg","validationList","materialSchedule","roomSchedule","generate","exportSvg","print"]) {
  assert.ok(html.includes('id="' + id + '"'), "Missing required UI element: " + id);
}
for (const layer of ["architecture","dimensions","electrical","plumbing"]) {
  assert.ok(html.includes('data-layer="' + layer + '"'), "Missing layer toggle: " + layer);
}
for (const marker of [".layer-architecture",".layer-dimensions",".layer-electrical",".layer-plumbing",".proposal-grid",".drawing-layout"]) {
  assert.ok(css.includes(marker), "Missing layout or layer styling: " + marker);
}
assert.ok(html.includes("BuildingCode/BC.aspx?year=2024"), "Official SBC 2024 reference is missing");
console.log("ArchiVision 2D smoke checks passed. DOM references: " + new Set(ids).size);
