import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const TARGET_DIR = path.resolve("src/gen/types");
const SEARCH_PATTERN = /\[key: string\]: string\[\] \| null;/g;
const REPLACEMENT = "[key: string]: string[] | undefined;";

function replaceInFile(filePath) {
  const source = readFileSync(filePath, "utf8");
  const updated = source.replace(SEARCH_PATTERN, REPLACEMENT);

  if (updated !== source) {
    writeFileSync(filePath, updated, "utf8");
  }
}

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (stats.isFile() && fullPath.endsWith(".ts")) {
      replaceInFile(fullPath);
    }
  }
}

try {
  walk(TARGET_DIR);
} catch (error) {
  if (error && error.code === "ENOENT") {
    console.warn(`Directory not found: ${TARGET_DIR}`);
  } else {
    console.error(error);
    process.exitCode = 1;
  }
}
