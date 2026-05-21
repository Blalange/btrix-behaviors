import { stat } from "node:fs/promises";
import path from "node:path";

const requiredFiles = [
  "dist/behaviors.js",
  "dist/sites/fredrikstad-blad.js",
  "dist/index.html",
];

const missing: string[] = [];

for (const file of requiredFiles) {
  try {
    const result = await stat(path.resolve(file));
    if (result.size === 0) {
      missing.push(`${file} (empty)`);
    }
  } catch {
    missing.push(file);
  }
}

if (missing.length) {
  console.error("Missing build outputs:\n" + missing.join("\n"));
  process.exit(1);
}

console.log("Build outputs verified.");
