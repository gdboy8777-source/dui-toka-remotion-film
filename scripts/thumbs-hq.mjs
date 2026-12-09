// High-quality thumbnails: 1920x1080 JPG (q100, under YouTube's 2MB limit when possible) + 3840x2160 PNG (4K master)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const OUT = process.env.THUMB_OUT || "thumbnails/hq";
const only = process.argv.slice(2);
const ids = ["thumb-1-mela", "thumb-2-raat", "thumb-3-toka", "thumb-4-bus", "thumb-5-end"];
const serveUrl = await bundle({ entryPoint: path.resolve("src/thumbs/index.ts"), publicDir: path.resolve("assets") });
fs.mkdirSync(OUT, { recursive: true });
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id, inputProps: {} });
  await renderStill({ composition, serveUrl, frame: 0, output: `${OUT}/${id}-1920x1080.jpg`, imageFormat: "jpeg", jpegQuality: 100, scale: 1 });
  await renderStill({ composition, serveUrl, frame: 0, output: `${OUT}/${id}-3840x2160.png`, imageFormat: "png", scale: 2 });
  console.log("rendered", id);
}
