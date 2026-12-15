import { readFile, writeFile } from "node:fs/promises";
let svg = await readFile("qa/art-favicon-a.svg", "utf8");
svg = svg.replace(/\r?\n\s*/g, " ").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
svg = svg.replace(/"/g, "'");
const uri = "data:image/svg+xml," + encodeURIComponent(svg).replace(/%20/g, " ").replace(/%27/g, "'");
await writeFile("qa/art-favicon-datauri.txt", uri + "\n", "utf8");
console.log("SVG len:", svg.length, "URI len:", uri.length);
console.log(uri);
