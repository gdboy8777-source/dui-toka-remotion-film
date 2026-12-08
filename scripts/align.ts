// Aligns the storyboard items to the REAL narration audio.
// usage: npx tsx scripts/align.ts   → writes src/film/cues.json
//
//  PRIMARY  : tools/forced.json = acoustic forced alignment (MMS CTC, tools/force_align.py) of the exact script text
//             against assets/narration.wav. Every word has a measured start/end; an item = first word … last word,
//             snapped to the nearest real speech onset / offset of the energy envelope.
//  FALLBACK : the old pause-DP (text-length guess) – only used when no matching forced.json exists.
import fs from "node:fs";
import { ALL_ITEMS, CHAPTERS } from "../src/film/script";

const FPS = 30;
const wav = fs.readFileSync("assets/narration.wav");
let p = 12, dataOff = 0, dataLen = 0, sr = 24000;
while (p < wav.length - 8) {
  const id = wav.toString("ascii", p, p + 4), sz = wav.readUInt32LE(p + 4);
  if (id === "fmt ") sr = wav.readUInt32LE(p + 12);
  if (id === "data") { dataOff = p + 8; dataLen = Math.min(sz, wav.length - dataOff); break; }
  p += 8 + sz + (sz % 2);
}
const n = Math.floor(dataLen / 2);
const hop = Math.round(sr * 0.01);
const m = Math.floor(n / hop);
const env = new Float32Array(m);
for (let i = 0; i < m; i++) {
  let s = 0;
  for (let k = 0; k < hop; k++) { const v = wav.readInt16LE(dataOff + (i * hop + k) * 2) / 32768; s += v * v; }
  env[i] = Math.sqrt(s / hop);
}
const sorted = [...env].sort((a, b) => a - b);
const thr = Math.max(sorted[Math.floor(m * 0.97)] * 0.08, 0.003);
const duration = n / sr;

let first = 0; while (first < m && env[first] < thr) first++;
let last = m - 1; while (last > 0 && env[last] < thr) last--;
// pauses
type Pause = { a: number; b: number; len: number; spoken: number };
const pauses: Pause[] = [];
let spokenAcc = 0, prevEnd = first;
for (let i = first; i <= last; ) {
  if (env[i] < thr) {
    let j = i; while (j <= last && env[j] < thr) j++;
    if (j - i >= 28) {
      spokenAcc += (i - prevEnd) * 0.01;
      pauses.push({ a: i * 0.01, b: j * 0.01, len: (j - i) * 0.01, spoken: spokenAcc });
      prevEnd = j;
    }
    i = j;
  } else i++;
}
const totalSpoken = spokenAcc + (last - prevEnd) * 0.01;

// ── text coverage check against the supplied script
const norm = (s: string) => s.normalize("NFC").replace(/[\s\u200c\u200d“”"‘’'।,?!.…\-–—:;()]/g, "");
const scriptTxt = norm(fs.readFileSync("assets/script.txt", "utf8"));
const mine = norm(ALL_ITEMS.map((i) => i.text).join(""));
let cover = "OK — the storyboard text equals the supplied script";
if (scriptTxt !== mine) {
  let k = 0; while (k < Math.min(scriptTxt.length, mine.length) && scriptTxt[k] === mine[k]) k++;
  cover = `MISMATCH at char ${k}: script «${scriptTxt.slice(Math.max(0, k - 20), k + 30)}» vs storyboard «${mine.slice(Math.max(0, k - 20), k + 30)}»`;
}
console.log("coverage:", cover, `(${scriptTxt.length} vs ${mine.length})`);

const M = ALL_ITEMS.length, P = pauses.length;
const w = ALL_ITEMS.map((i) => [...norm(i.text)].length + 4);
const W = w.reduce((a, b) => a + b, 0);
const t0 = first * 0.01, t1 = (last + 1) * 0.01;
const f = (s: number) => Math.round(s * FPS);

let items: { start: number; end: number }[];
const cut: number[] = []; // seconds – cut point between item i and item i+1 (chapter boundaries use these)
let method = "";

const forcedPath = "tools/forced.json";
const forced = fs.existsSync(forcedPath) ? JSON.parse(fs.readFileSync(forcedPath, "utf8")) : null;
const forcedOk = forced && Math.abs(forced.audioSeconds - duration) < 0.05 && forced.result.length === forced.words.length &&
  forced.words_per_item.length === M && forced.words_per_item.reduce((a: number, b: number) => a + b, 0) === forced.result.length;

if (forcedOk) {
  method = "forced-alignment";
  const edge = (t: number, rising: boolean) => {
    const c = Math.round(t * 100);
    let best = -1, bd = 1e9;
    for (let i = Math.max(4, c - 25); i <= Math.min(m - 6, c + 25); i++) {
      const ok = rising
        ? env[i] >= thr && env[i - 1] < thr && env[i - 2] < thr && env[i - 3] < thr
        : env[i] >= thr && env[i + 1] < thr && env[i + 2] < thr && env[i + 3] < thr;
      if (ok && Math.abs(i - c) < bd) { bd = Math.abs(i - c); best = i; }
    }
    return best < 0 ? t : rising ? best * 0.01 : (best + 1) * 0.01;
  };
  let k = 0;
  const sec: { s: number; e: number }[] = [];
  forced.words_per_item.forEach((cnt: number) => {
    const ws = forced.result.slice(k, k + cnt); k += cnt;
    sec.push({ s: edge(ws[0].start, true), e: edge(ws[cnt - 1].end, false) });
  });
  sec[0].s = Math.min(sec[0].s, t0);
  sec[M - 1].e = Math.max(sec[M - 1].e, t1);
  for (let i = 0; i < M - 1; i++) {
    if (sec[i].e > sec[i + 1].s - 0.05) { const mid = (sec[i].e + sec[i + 1].s) / 2; sec[i].e = mid - 0.025; sec[i + 1].s = mid + 0.025; }
    cut.push((sec[i].e + sec[i + 1].s) / 2);
  }
  items = sec.map((x, i) => ({ start: f(i === 0 ? t0 : x.s - 0.04), end: Math.max(f(x.s) + 8, f(i === M - 1 ? t1 : x.e + 0.04)) }));
} else {
  method = "pause-DP (fallback)";
  console.warn("!! no matching tools/forced.json – using the text-length DP fallback (may drift)");
  const RATE = W / totalSpoken;
  const LAMBDA = 1.6;
  const itemCost = (i: number, s0: number, s1: number) => {
    const d = w[i] / RATE, act = s1 - s0;
    const sig = 0.28 * d + 0.35;
    return ((act - d) / sig) ** 2;
  };
  const reward = (j: number) => LAMBDA * Math.min(pauses[j].len, 1.4);
  const INF = 1e18;
  const dp: number[][] = Array.from({ length: M - 1 }, () => new Array(P).fill(INF));
  const bk: number[][] = Array.from({ length: M - 1 }, () => new Array(P).fill(-1));
  for (let j = 0; j < P; j++) dp[0][j] = itemCost(0, 0, pauses[j].spoken) - reward(j);
  for (let i = 1; i < M - 1; i++) {
    for (let j = i; j < P; j++) {
      let best = INF, bj = -1;
      for (let jp = i - 1; jp < j; jp++) {
        if (dp[i - 1][jp] >= INF) continue;
        const c = dp[i - 1][jp] + itemCost(i, pauses[jp].spoken, pauses[j].spoken);
        if (c < best) { best = c; bj = jp; }
      }
      if (bj >= 0) { dp[i][j] = best - reward(j); bk[i][j] = bj; }
    }
  }
  let bj = 0, bestTot = INF;
  for (let j = 0; j < P; j++) {
    if (dp[M - 2][j] >= INF) continue;
    const c = dp[M - 2][j] + itemCost(M - 1, pauses[j].spoken, totalSpoken);
    if (c < bestTot) { bestTot = c; bj = j; }
  }
  const chosen: number[] = new Array(M - 1);
  for (let i = M - 2; i >= 0; i--) { chosen[i] = bj; bj = bk[i][bj]; }
  items = ALL_ITEMS.map((_, i) => {
    const s = i === 0 ? t0 : pauses[chosen[i - 1]].b - 0.04;
    const e = i === M - 1 ? t1 : pauses[chosen[i]].a + 0.04;
    return { start: f(s), end: Math.max(f(s) + 8, f(e)) };
  });
  for (let i = 0; i < M - 1; i++) cut.push((pauses[chosen[i]].a + pauses[chosen[i]].b) / 2);
}

// diagnostics
let worst = 0, shortest = 99;
items.forEach((it, i) => {
  const secs = (it.end - it.start) / FPS;
  const cps = [...norm(ALL_ITEMS[i].text)].length / secs;
  worst = Math.max(worst, Math.abs(cps - W / totalSpoken));
  shortest = Math.min(shortest, secs);
});
console.log(`method: ${method} · audio ${duration.toFixed(2)}s · ${P} pauses · ${M} items · shortest ${shortest.toFixed(2)}s · speech-rate spread ${worst.toFixed(1)} chars/s`);
const bad = items.map((it, i) => ({ i, cps: [...norm(ALL_ITEMS[i].text)].length / ((it.end - it.start) / FPS) })).filter((x) => x.cps > 22 || x.cps < 3.5);
console.log("suspicious rate items:", bad.map((b) => `${b.i}:${b.cps.toFixed(1)}`).join(" ") || "none");
bad.forEach((b) => console.log("  ", b.i, ((items[b.i].end - items[b.i].start) / FPS).toFixed(2) + "s", ALL_ITEMS[b.i].text.slice(0, 40)));

// chapters = [cut point between the last item of the previous chapter and the first of this one, next cut)
const total = Math.ceil(duration * FPS) + 75;
const chapters: { id: string; label: string; from: number; to: number; first: number; count: number }[] = [];
let idx = 0;
CHAPTERS.forEach((c, ci) => {
  const cnt = ALL_ITEMS.filter((x) => x.chapter === c.id).length;
  const from = ci === 0 ? 0 : f(cut[idx - 1]);
  chapters.push({ id: c.id, label: c.label, from, to: 0, first: idx, count: cnt });
  idx += cnt;
});
chapters.forEach((c, i) => (c.to = i < chapters.length - 1 ? chapters[i + 1].from : total));
fs.writeFileSync("src/film/cues.json", JSON.stringify({ fps: FPS, total, audioSeconds: duration, method, items, chapters }, null, 1));
console.log(chapters.map((c) => `${c.id} ${(c.from / FPS).toFixed(1)}–${(c.to / FPS).toFixed(1)}s (${c.count})`).join("\n"));
