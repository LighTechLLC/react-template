#!/usr/bin/env bun
/**
 * CLI: скачивает OpenAPI spec (JSON/YAML) и сохраняет в один файл.
 * Позволяет регулярно обновлять spec, если бекенд меняется.
 * Пример:
 *   bun scripts/download-spec.mjs --url https://example.com/openapi.json
 *   bun scripts/download-spec.mjs --url https://example.com/openapi.json --out ./spec/my.yaml
 */

import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import yaml from "js-yaml";
import minimist from "minimist";

const args = minimist(process.argv.slice(2), {
  string: ["url", "out"],
  alias: { u: "url", o: "out" },
});

const url = args.url || process.env.SPEC_URL;
if (!url) {
  console.error(
    "❌ SPEC URL not provided. Use --url, SPEC_URL env, or package.json specUrl",
  );
  process.exit(1);
}

// Путь к файлу, который будем всегда перезаписывать
const outPath = args.out || process.env.SPEC_OUT || "./spec/openapi.yaml";
const outDir = path.dirname(outPath);

console.log(`[spec] URL: ${url}`);
console.log(`[spec] output: ${outPath}`);

// 1️⃣ Скачиваем spec
const res = await fetch(url);
if (!res.ok)
  throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
const text = await res.text();

// 2️⃣ Конвертируем JSON -> YAML если нужно
let yamlText;
const trimmed = text.trim();
const looksLikeJson = trimmed.startsWith("{") || trimmed.startsWith("[");
if (looksLikeJson) {
  try {
    const obj = JSON.parse(text);
    yamlText = yaml.dump(obj, { noRefs: true });
    console.log("✅ JSON -> converted to YAML");
  } catch {
    yamlText = text;
    console.log("⚠️ JSON parse failed -> saving raw");
  }
} else {
  yamlText = text;
  console.log("✅ YAML -> saving as-is");
}

// 3️⃣ Создаём директорию (если нет) и перезаписываем файл
await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(outPath, yamlText, "utf8");
console.log(
  `💾 saved ${Buffer.byteLength(yamlText, "utf8")} bytes to ${outPath} (overwritten if existed)`,
);
