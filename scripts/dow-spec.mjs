#!/usr/bin/env bun
/**
 * CLI: скачивает OpenAPI spec (JSON/YAML) и сохраняет в один файл.
 * Позволяет регулярно обновлять spec, если бекенд меняется.
 * Пример:
 *   bun scripts/download-spec.mjs --url https://example.com/openapi.json
 *   bun scripts/download-spec.mjs --url https://example.com/openapi.json --out ./spec/my.yaml
 */

import path from "node:path";
import process from "node:process";
import minimist from "minimist";
import { CreateSpec } from "./create-spec.mjs";
import { DjangoStrategy } from "./strategies/djangoStrategy.mjs";
import { PublicStrategy } from "./strategies/publicStrategy.mjs";

const strategies = {
  Public: PublicStrategy,
  Django: DjangoStrategy,
};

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

const strategyArg = args.strategy || process.env.SPEC_STRATEGY;

if (!strategyArg) {
  console.error(
    "❌ SPEC STRATEGY not provided. Use --strategy, or SPEC_STRATEGY env",
  );
  process.exit(1);
}

const strategy = new strategies[strategyArg]();

if (!strategy) {
  console.error("❌ SPEC STRATEGY is incorrect.");
  process.exit(1);
}

console.log(`[spec] using strategy: ${strategyArg}`);

const constructorSpec = new CreateSpec({
  url,
  outDir,
  outPath,
  strategy,
});

await constructorSpec.generate();
