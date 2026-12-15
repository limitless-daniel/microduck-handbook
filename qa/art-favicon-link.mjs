import { readFile, writeFile } from "node:fs/promises";
const uri = (await readFile("qa/art-favicon-datauri.txt", "utf8")).trim();
const link = `    <link\n      rel="icon"\n      href="${uri}"\n    />\n`;
await writeFile("qa/art-favicon-link.txt", link, "utf8");
console.log("wrote qa/art-favicon-link.txt", link.length);
