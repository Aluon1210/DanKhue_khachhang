import { writeFile } from "node:fs/promises";

const response = await fetch("https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600&display=swap", {
  headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" },
});
if (!response.ok) throw new Error(`Font CSS request failed: ${response.status}`);
const css = await response.text();
await writeFile(new URL("./font-source.css", import.meta.url), css);
console.log(css);
