import { readFileSync, writeFileSync } from "node:fs";

function embed(pyPath, jsPath, constName) {
  const src = readFileSync(new URL(pyPath, import.meta.url), "utf8");
  // テンプレートリテラル形式で埋め込む（エディタへ行単位で転記できる形）。
  // バックスラッシュだけを二重化すれば、他の文字はそのまま置ける。
  if (src.includes("`") || src.includes("${")) throw new Error("python source contains backtick or ${; cannot embed as template literal");
  const body = src.replace(/\\/g, "\\\\");
  writeFileSync(
    new URL(jsPath, import.meta.url),
    "// 自動生成: " + pyPath + " から embed-cli.mjs が生成。直接編集しない。\nexport const " + constName + " = `" + body + "`;\n"
  );
  console.log(`embedded ${pyPath} -> ${jsPath} (template literal form)`);
}

embed("../tools/hoikuen.py", "../src/cli.js", "CLI_SOURCE");
embed("../tools/patrol.py", "../src/patrol.js", "PATROL_SOURCE");
