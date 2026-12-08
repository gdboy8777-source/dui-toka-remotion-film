// exports the ordered narration/dialogue items → tools/items.json (used by the forced aligner)
import fs from "node:fs";
import { ALL_ITEMS } from "../src/film/script";
fs.mkdirSync("tools", { recursive: true });
fs.writeFileSync("tools/items.json", JSON.stringify(ALL_ITEMS.map((i) => ({ chapter: i.chapter, text: i.text })), null, 1));
console.log("items:", ALL_ITEMS.length);
