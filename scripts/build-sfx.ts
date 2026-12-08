// Builds ONE pre-mixed, very quiet SFX track (assets/sfx.wav) from the compiled timelines:
// footsteps (from the real step landings), the "two taps" + coins (from `count` actions), paper / money hand-overs,
// and a soft ambience bed per chapter. Everything is synthesized (no samples, no licences).
// LOUDNESS CONTRACT: sfx must stay far below the narration (viewer feedback: SFX were disturbing) – measured below.
import fs from "node:fs";
import { buildChapters, FPS } from "../src/film/chapters";
import cues from "../src/film/cues.json";
import type { Ambience } from "../src/film/script";

const SR = 16000;
const TAU = Math.PI * 2;
const total = Math.ceil((cues.total / FPS) * SR) + SR;
const out = new Float32Array(total);
let seed = 20240501;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const nz = () => rnd() * 2 - 1;

// ───────── loudness targets (narration RMS ≈ 0.0615, measured from the supplied wav) ─────────
const NARR_RMS = (() => {
  const w = fs.readFileSync("assets/narration.wav");
  let s = 0, n = 0;
  for (let i = 44; i + 1 < w.length; i += 2 * 8) { const v = w.readInt16LE(i) / 32768; s += v * v; n++; }
  return Math.sqrt(s / n);
})();
const AMB_RMS = NARR_RMS / 45; // ambience: ≈ -33 dB under the voice (v2: viewers said SFX were disturbing → much lower)
const STEP_PEAK = NARR_RMS * 0.22; // a single soft footfall, a few ms long
const TAP_PEAK = NARR_RMS * 0.5; // the story's key sound – still well below the voice
const COIN_PEAK = NARR_RMS * 0.12;

const lpf = (x: Float32Array, fc: number) => {
  const a = 1 - Math.exp((-TAU * fc) / SR);
  let y = 0;
  for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] = y; }
  return x;
};
const noise = (sec: number) => { const x = new Float32Array(Math.round(sec * SR)); for (let i = 0; i < x.length; i++) x[i] = nz(); return x; };
const band = (sec: number, lo: number, hi: number) => {
  const a = noise(sec); const b = Float32Array.from(a);
  lpf(a, hi); lpf(b, lo);
  for (let i = 0; i < a.length; i++) a[i] -= b[i];
  return a;
};
const rms = (x: Float32Array) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const scaleTo = (x: Float32Array, target: number) => { const r = rms(x) || 1; const g = target / r; for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
const peakTo = (x: Float32Array, target: number) => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); const g = target / (p || 1); for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
const add = (t: number, buf: Float32Array, fadeIn = 0, fadeOut = 0) => {
  const i0 = Math.round(t * SR);
  for (let i = 0; i < buf.length; i++) {
    const k = i0 + i; if (k < 0 || k >= out.length) continue;
    let g = 1;
    if (fadeIn && i < fadeIn * SR) g = i / (fadeIn * SR);
    if (fadeOut && i > buf.length - fadeOut * SR) g = Math.min(g, (buf.length - i) / (fadeOut * SR));
    out[k] += buf[i] * g;
  }
};

// ───────── one-shots ─────────
const thud = (wet: boolean) => {
  const n = Math.round(0.14 * SR); const x = new Float32Array(n); const nb = lpf(noise(0.14), wet ? 900 : 520);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] = Math.sin(TAU * 66 * t) * Math.exp(-t / 0.03) * 0.8 + nb[i] * Math.exp(-t / 0.022) * 1.6; }
  return x;
};
const tap = () => {
  const n = Math.round(0.12 * SR); const x = new Float32Array(n); const nb = lpf(noise(0.12), 3200);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] = Math.sin(TAU * 185 * t) * Math.exp(-t / 0.022) + Math.sin(TAU * 410 * t) * Math.exp(-t / 0.012) * 0.5 + nb[i] * Math.exp(-t / 0.005) * 0.9; }
  return x;
};
const coin = () => {
  const n = Math.round(0.22 * SR); const x = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] = (Math.sin(TAU * 3100 * t) + 0.7 * Math.sin(TAU * 4650 * t + 1) + 0.4 * Math.sin(TAU * 6100 * t)) * Math.exp(-t / 0.045); }
  return x;
};
const rustle = () => { const x = band(0.22, 1500, 5000); for (let i = 0; i < x.length; i++) x[i] *= Math.sin((i / x.length) * Math.PI) * (0.6 + 0.4 * nz()); return x; };
const chirp = () => {
  const n = Math.round((0.1 + rnd() * 0.12) * SR); const x = new Float32Array(n); const f0 = 2600 + rnd() * 1800, f1 = f0 + (rnd() - 0.4) * 1400;
  let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * (f0 + (f1 - f0) * u)) / SR; x[i] = Math.sin(ph) * Math.sin(u * Math.PI) ** 2; }
  return x;
};
const bellPing = () => { const n = Math.round(0.5 * SR); const x = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; x[i] = (Math.sin(TAU * 2350 * t) + 0.5 * Math.sin(TAU * 3510 * t)) * Math.exp(-t / 0.12); } return x; };
const dhol = () => { const n = Math.round(0.26 * SR); const x = new Float32Array(n); const nb = lpf(noise(0.26), 700); for (let i = 0; i < n; i++) { const t = i / SR; x[i] = Math.sin(TAU * (95 - 30 * t) * t) * Math.exp(-t / 0.07) + nb[i] * Math.exp(-t / 0.02) * 0.9; } return x; };

// ───────── ambience beds ─────────
const bed = (kind: Ambience, sec: number): Float32Array => {
  const n = Math.round(sec * SR);
  const slow = (t: number, f: number, ph = 0) => 0.5 + 0.5 * Math.sin(TAU * f * t + ph);
  const wind = () => { const w = lpf(noise(sec), 380); for (let i = 0; i < n; i++) w[i] *= 0.55 + 0.45 * slow(i / SR, 0.09, 1.3); return scaleTo(w, 1); };
  const rain = (soft: number) => { const r = band(sec, 900, 6500); for (let i = 0; i < n; i++) r[i] *= 0.85 + 0.15 * slow(i / SR, 0.21); return scaleTo(r, soft); };
  const crickets = (g: number) => {
    const x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; const gate = Math.max(0, Math.sin(TAU * 26 * t)) ** 2 * slow(t, 0.4, 0.7) * (0.5 + 0.5 * slow(t, 0.13)); x[i] = Math.sin(TAU * 4400 * t) * gate * g; }
    return x;
  };
  const crowd = (g: number) => { const c = band(sec, 220, 1100); for (let i = 0; i < n; i++) c[i] *= 0.6 + 0.4 * slow(i / SR, 0.37, 2) * slow(i / SR, 0.11); return scaleTo(c, g); };
  const sprinkle = (mk: () => Float32Array, per: number, g: number, into: Float32Array) => {
    for (let t = rnd() * per; t < sec - 0.5; t += per * (0.5 + rnd())) { const b = mk(); const k = Math.round(t * SR); for (let i = 0; i < b.length && k + i < n; i++) into[k + i] += b[i] * g; }
  };
  let x = new Float32Array(n);
  const mix = (a: Float32Array, g = 1) => { for (let i = 0; i < n; i++) x[i] += a[i] * g; };
  switch (kind) {
    case "rain-shop": mix(rain(1)); mix(wind(), 0.25); sprinkle(() => band(0.04, 1800, 3200), 0.35, 1.2, x); break;
    case "day-shop": mix(wind(), 0.8); sprinkle(chirp, 3.2, 0.08, x); break;
    case "memory-shop": mix(wind(), 0.9); sprinkle(chirp, 5, 0.06, x); x = lpf(x, 1700); break;
    case "eve-shop": mix(wind(), 0.8); mix(crickets(0.4)); sprinkle(chirp, 6, 0.05, x); break;
    case "mela-day": mix(crowd(1)); { const d = new Float32Array(n); for (let t = 3; t < sec - 1; t += 0.5) if (Math.floor(t / 4) % 2 === 0) { const b = dhol(); const k = Math.round(t * SR); for (let i = 0; i < b.length && k + i < n; i++) d[k + i] += b[i] * (Math.round(t * 2) % 4 === 0 ? 1 : 0.6); } mix(d, 0.9); } break;
    case "mela-night": mix(crowd(0.6)); mix(crickets(0.35)); mix(wind(), 0.3); break;
    case "bus-night": { const e = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; e[i] = (Math.sin(TAU * 52 * t) + 0.6 * Math.sin(TAU * 104 * t + 0.5) + 0.3 * Math.sin(TAU * 156 * t)) * (0.85 + 0.15 * Math.sin(TAU * 11 * t)); } mix(lpf(e, 220), 0.7); mix(crickets(0.35)); break; }
    case "home-eve": mix(wind(), 0.7); mix(crickets(0.25)); sprinkle(chirp, 5, 0.06, x); break;
    case "yard": mix(wind(), 0.8); sprinkle(chirp, 4, 0.07, x); break;
    case "home-night": mix(rain(0.8)); mix(crickets(0.3)); break;
    case "street": { const tr = lpf(noise(sec), 420); for (let i = 0; i < n; i++) tr[i] *= 0.4 + 0.6 * slow(i / SR, 0.07, 4) ** 2; mix(scaleTo(tr, 1)); sprinkle(bellPing, 11, 0.05, x); break; }
    default: mix(wind());
  }
  return scaleTo(x, kind === "rain-shop" || kind === "home-night" ? AMB_RMS * 0.9 : AMB_RMS);
};

// ───────── assemble from the timelines ─────────
let steps = 0, taps = 0;
for (const b of buildChapters()) {
  const t0 = b.from / FPS, len = (b.to - b.from) / FPS;
  const wet = b.c.amb === "rain-shop";
  add(t0 - 0.6, bed(b.c.amb, len + 1.2), 0.6, 0.6);
  const at = (f: number) => t0 + f / FPS;
  for (const id of Object.keys(b.tl.by)) {
    const scale = b.tl.cast.find((c) => c.id === id)?.spec.scale ?? 1;
    for (const m of b.tl.by[id].moves) {
      if (m.kind !== "walk") continue;
      for (const st of m.steps) {
        if (st.land < 0 || st.land > b.to - b.from) continue;
        add(at(st.land), peakTo(thud(wet), STEP_PEAK * (0.55 + 0.45 * Math.min(1, scale)) * (0.85 + 0.3 * rnd())));
        if (wet && rnd() < 0.5) add(at(st.land) + 0.01, peakTo(band(0.07, 1200, 4000), STEP_PEAK * 0.35));
        steps++;
      }
    }
    for (const u of b.tl.by[id].uses) {
      if (u.kind !== "count") continue;
      // two knocks on the counter, then the coins
      add(at(u.f0 + 8), peakTo(tap(), TAP_PEAK));
      add(at(u.f0 + 20), peakTo(tap(), TAP_PEAK * 0.92));
      [26, 31, 37].forEach((d, i) => add(at(u.f0 + d), peakTo(coin(), COIN_PEAK * (1 - i * 0.18))));
      taps += 2;
    }
  }
  for (const e of b.tl.exch) {
    if (e.kind === "money") add(at(e.fT), peakTo(coin(), COIN_PEAK));
    else if (e.kind === "paper") add(at(e.fT), peakTo(rustle(), COIN_PEAK * 0.7));
  }
  // the dhak in the fair, exactly when the narration says "ঢাকের শব্দ"
  if (b.c.id === "mela") {
    const meta = cues.chapters.find((c) => c.id === "mela")!;
    const it = cues.items[meta.first + 3];
    for (let k = 0; k < 10; k++) add(it.start / FPS + 0.1 + k * 0.42, peakTo(dhol(), NARR_RMS * (k % 3 === 0 ? 0.2 : 0.12)));
  }
}

// ───────── safety + report ─────────
let peak = 0;
for (let i = 0; i < out.length; i++) { out[i] = Math.max(-0.5, Math.min(0.5, out[i])); peak = Math.max(peak, Math.abs(out[i])); }
const win = SR; const winRms: number[] = [];
for (let i = 0; i + win < out.length; i += win) winRms.push(rms(out.subarray(i, i + win)));
winRms.sort((a, b) => a - b);
const p95 = winRms[Math.floor(winRms.length * 0.95)];
console.log(`narration RMS ${NARR_RMS.toFixed(4)} · SFX overall RMS ${rms(out).toFixed(5)} · loudest 1s window ${p95.toFixed(5)} · peak ${peak.toFixed(3)}`);
console.log(`ratio narration/SFX (RMS): overall ${(NARR_RMS / rms(out)).toFixed(1)}x · loudest ${(NARR_RMS / p95).toFixed(1)}x · footsteps ${steps} · two-tap knocks ${taps}`);
if (NARR_RMS / p95 < 25) { console.error("SFX too loud (must be ≥ 25x under the narration)"); process.exit(1); }

const pcm = Buffer.alloc(44 + out.length * 2);
pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + out.length * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(out.length * 2, 40);
for (let i = 0; i < out.length; i++) pcm.writeInt16LE(Math.round(out[i] * 32767), 44 + i * 2);
fs.writeFileSync("assets/sfx.wav", pcm);
console.log(`wrote assets/sfx.wav (${(pcm.length / 1e6).toFixed(1)} MB)`);
