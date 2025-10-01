import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import yaml from "js-yaml";

export class CreateSpec {
  _url = "";
  _strategy = null;
  _outPath = "";
  _outDir = "";

  constructor({ url, strategy, outDir, outPath }) {
    this._url = url;
    this._outDir = outDir;
    this._outPath = outPath;
    this._strategy = strategy;
  }

  async generate() {
    const text = await this._strategy.download(this._url);

    await this._createFile(text);
  }

  async _createFile(text) {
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

    await fs.mkdir(this._outDir, { recursive: true });
    await fs.writeFile(this._outPath, yamlText, "utf8");
    console.log(
      `💾 saved ${Buffer.byteLength(yamlText, "utf8")} bytes to ${this._outPath} (overwritten if existed)`,
    );
  }
}
