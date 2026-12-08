// Renders review stills (one bundle, many frames) – runs on the GitHub runner, never locally.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const cues = JSON.parse(fs.readFileSync("src/film/cues.json", "utf8"));
const frames = [];
cues.chapters.forEach((c, i) => {
  const len = c.to - c.from;
  const pts = c.id === "lullaby" || c.id === "arrival" || c.id === "scar" || c.id === "report" ? [0.15, 0.4, 0.65, 0.9] : [0.2, 0.55, 0.85];
  pts.forEach((p) => frames.push({ f: c.from + Math.round(len * p), tag: `${String(i + 1).padStart(2, "0")}-${c.id}-${Math.round(p * 100)}` }));
});
frames.push({ f: 40, tag: "00-title" }, { f: cues.total - 40, tag: "99-end" });

const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts"), publicDir: path.resolve("assets") });
const props = {};
const comp = await selectComposition({ serveUrl, id: "Film", inputProps: props });
fs.mkdirSync("out/stills", { recursive: true });
for (const { f, tag } of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: `out/stills/${tag}.jpg`, imageFormat: "jpeg", jpegQuality: 82, inputProps: props, scale: 0.75 });
  console.log("still", tag, f);
}
