// src/rules.js + src/cli.js + src/index.js を Cloudflare API 直アップロード用の
// 単一ファイル dist/worker.js に束ねる。
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const strip = (s) => s
  .replace(/^import .*$/gm, "")
  .replace(/^export default /m, "const __default = ")
  .replace(/^export /gm, "");
const rules = readFileSync(new URL("../src/rules.js", import.meta.url), "utf8");
const cli = readFileSync(new URL("../src/cli.js", import.meta.url), "utf8");
let idx = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
idx = strip(idx).replace("const __default = {", "export default {");
const out = "// bundled from src/rules.js + src/cli.js + src/index.js (do not edit)\n"
  + strip(rules) + "\n" + strip(cli) + "\n" + idx;
mkdirSync(new URL("../dist", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/worker.js", import.meta.url), out);
console.log("dist/worker.js bytes:", out.length);
