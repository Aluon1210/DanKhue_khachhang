import { readFile, writeFile } from "node:fs/promises";

const css = await readFile(new URL("./font-source.css", import.meta.url), "utf8");
for (const match of css.matchAll(/\/\* (vietnamese|latin) \*\/\s*@font-face\s*\{([^}]+)\}/g)) {
  const [, subset, block] = match;
  const weight = block.match(/font-weight:\s*(\d+)/)[1];
  const url = block.match(/url\((https:[^)]+)\)/)[1];
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font request failed: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.toString("ascii", 0, 4) !== "wOF2") throw new Error("Invalid WOFF2 font");
  const file = `be-vietnam-pro-${weight}-${subset}.woff2`;
  await writeFile(new URL(`../../brand-web/frontend/public/phong-chu/${file}`, import.meta.url), bytes);
  console.log(`${file}: ${bytes.length} bytes`);
}
