// Renders the 5 YouTube thumbnails (1280x720 JPG) into out/thumbnails/
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const OUT = process.env.THUMB_OUT || "out/thumbnails";
const only = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/thumbs/index.ts"), publicDir: path.resolve("assets") });
fs.mkdirSync(OUT, { recursive: true });
const ids = ["thumb-1-mela", "thumb-2-raat", "thumb-3-toka", "thumb-4-bus", "thumb-5-end"];
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id, inputProps: {} });
  await renderStill({ composition, serveUrl, frame: 0, output: `${OUT}/${id}.jpg`, imageFormat: "jpeg", jpegQuality: 94, scale: 1280 / 1920 });
  console.log("thumbnail", id);
}
