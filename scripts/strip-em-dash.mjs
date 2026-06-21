import fs from "node:fs";
import path from "node:path";

import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set([
  path.join(ROOT, "lib", "auth"),
  path.join(ROOT, "node_modules"),
  path.join(ROOT, ".git"),
]);

function shouldSkip(filePath) {
  for (const s of SKIP) {
    if (filePath.startsWith(s + path.sep) || filePath === s) return true;
  }
  return false;
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!shouldSkip(full)) walk(full, files);
    } else if (/\.(md|ts|tsx|sql|example|gitignore)$/.test(entry.name)) {
      if (!shouldSkip(full)) files.push(full);
    }
  }
  return files;
}

const targets = [
  ...walk(path.join(ROOT, "docs")),
  ...walk(path.join(ROOT, "app")),
  ...walk(path.join(ROOT, "components")),
  ...walk(path.join(ROOT, "lib")),
  ...walk(path.join(ROOT, "drizzle")),
  path.join(ROOT, "middleware.ts"),
  path.join(ROOT, "drizzle.config.ts"),
  path.join(ROOT, ".env.example"),
  path.join(ROOT, ".gitignore"),
].filter((f) => fs.existsSync(f) && !shouldSkip(f));

let changed = 0;
for (const file of targets) {
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes("\u2014")) continue;
  const next = text.replaceAll("\u2014", ", ");
  fs.writeFileSync(file, next, "utf8");
  changed++;
  console.log(file);
}
console.log(`Updated ${changed} files`);
