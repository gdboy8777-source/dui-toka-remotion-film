// The recorded narration contains one block TWICE (items 94–111: "ছেলেটা বলল, পুরা মনে নাই…" → "যারা আমারে এতদিন মানুষ করছে").
//   take 1: 334.4s – 401.9s     take 2: 403.0s – 467.3s     (found with per-chunk Whisper + forced alignment, see tools/)
// The script / storyboard has that block once, so everything after it was ~65s out of step with the pictures.
// We keep take 1 and cut the whole repeat out – both cut points lie in digital silence, so the splice is inaudible.
// usage: node scripts/dedupe-narration.mjs   (tools/source/narration.original.wav → assets/narration.wav)
import fs from "node:fs";
const CUT_A = 402.5;   // inside the pause after take 1 (401.95 – 402.98 is digital silence)
const CUT_B = 468.46;  // after the stray click at 468.36, before the next sentence starts at 468.72
const src = fs.readFileSync("tools/source/narration.original.wav");
let p = 12, sr = 24000, ch = 1, off = 0, len = 0;
while (p < src.length - 8) {
  const id = src.toString("ascii", p, p + 4), sz = src.readUInt32LE(p + 4);
  if (id === "fmt ") { ch = src.readUInt16LE(p + 10); sr = src.readUInt32LE(p + 12); }
  if (id === "data") { off = p + 8; len = Math.min(sz, src.length - off); break; }
  p += 8 + sz + (sz % 2);
}
if (ch !== 1) throw new Error("expected mono");
const n = len / 2;
const a = Math.round(CUT_A * sr), b = Math.round(CUT_B * sr);
const X = Math.round(0.012 * sr); // 12ms crossfade (both sides are silence anyway)
const out = Buffer.alloc((n - (b - a)) * 2);
src.copy(out, 0, off, off + a * 2);
src.copy(out, a * 2, off + b * 2, off + len);
for (let i = 0; i < X; i++) {
  const t = i / X, s1 = src.readInt16LE(off + (a - X + i) * 2), s2 = src.readInt16LE(off + (b - X + i) * 2);
  out.writeInt16LE(Math.round(s1 * (1 - t) + s2 * t), (a - X + i) * 2);
}
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + out.length, 4); hdr.write("WAVEfmt ", 8); hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(sr, 24); hdr.writeUInt32LE(sr * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
hdr.write("data", 36); hdr.writeUInt32LE(out.length, 40);
fs.writeFileSync("assets/narration.wav", Buffer.concat([hdr, out]));
console.log(`original ${(n / sr).toFixed(2)}s → deduped ${(out.length / 2 / sr).toFixed(2)}s (removed ${(CUT_B - CUT_A).toFixed(2)}s)`);
