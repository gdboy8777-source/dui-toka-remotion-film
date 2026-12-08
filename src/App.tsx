import { useEffect, useState } from "react";
import { Player } from "@remotion/player";
import { Film, FILM_H, FILM_W, TOTAL_FRAMES } from "./film/Film";
import { FPS, buildChapters } from "./film/chapters";
import { CHAPTERS } from "./film/script";

const OWNER = "gdboy8777-source";
const REPO = "dui-toka-remotion-film";
const RAW = `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/assets`;
const REPO_URL = `https://github.com/${OWNER}/${REPO}`;

const mmss = (f: number) => {
  const s = Math.round(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [withSfx, setWithSfx] = useState(true);

  // compiling 19 chapters takes a moment – let the page paint first
  useEffect(() => {
    const id = setTimeout(() => {
      buildChapters();
      setReady(true);
    }, 60);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#120d1c] text-[#fff3df]">
      <header className="mx-auto max-w-6xl px-5 pt-8 pb-4">
        <p className="text-sm tracking-widest text-[#e3a83b] uppercase">Remotion · 2D code-animation · ছায়া-কাট Studio v3 style</p>
        <h1 className="mt-1 text-5xl font-bold leading-tight">দুইটা টোকা</h1>
        <p className="mt-1 text-xl text-[#ffe2a8]">একজন বাবার হারানো ছেলের গল্প — narrated short film, {mmss(TOTAL_FRAMES)} min</p>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16">
        <div className="overflow-hidden rounded-2xl border-4 border-[#2b1d33] bg-black shadow-[0_10px_0_#e3a83b55]" style={{ aspectRatio: `${FILM_W}/${FILM_H}` }}>
          {ready ? (
            <Player
              key={String(withSfx)}
              component={Film}
              inputProps={{ narrationSrc: `${RAW}/narration.wav`, sfxSrc: withSfx ? `${RAW}/sfx.wav` : undefined }}
              durationInFrames={TOTAL_FRAMES}
              fps={FPS}
              compositionWidth={FILM_W}
              compositionHeight={FILM_H}
              controls
              clickToPlay
              acknowledgeRemotionLicense
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-2xl text-[#e3a83b]">দৃশ্যগুলো সাজানো হচ্ছে…</div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#e3a83b] px-4 py-1.5">
            <input type="checkbox" checked={withSfx} onChange={(e) => setWithSfx(e.target.checked)} />
            subtle ambience &amp; SFX (≥ 8× quieter than the narration)
          </label>
          <a className="rounded-full bg-[#e3a83b] px-4 py-1.5 font-bold text-[#2b1d33]" href={`${REPO_URL}/releases/latest`} target="_blank" rel="noreferrer">
            ⬇ Download rendered MP4 (GitHub Release)
          </a>
          <a className="rounded-full border-2 border-[#fff3df55] px-4 py-1.5" href={`${REPO_URL}/actions`} target="_blank" rel="noreferrer">
            GitHub Actions renders
          </a>
          <a className="rounded-full border-2 border-[#fff3df55] px-4 py-1.5" href={REPO_URL} target="_blank" rel="noreferrer">
            Source repository
          </a>
        </div>
        <p className="mt-3 text-sm opacity-70">
          This page is a live preview (the animation is code, drawn frame by frame). The final MP4 is rendered by GitHub Actions — local machines are never used for rendering. Preview audio streams from the repository, so it needs a connection.
        </p>

        <h2 className="mt-10 text-2xl font-bold text-[#e3a83b]">Storyboard · {CHAPTERS.length} scenes, locked to the narration</h2>
        <ol className="mt-3 grid gap-3 md:grid-cols-2">
          {ready &&
            buildChapters().map((b, i) => (
              <li key={b.c.id} className="rounded-xl border-2 border-[#2b1d33] bg-[#1d1428] p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-bold">
                    {i + 1}. {b.c.label}
                  </span>
                  <span className="font-mono text-xs text-[#e3a83b]">
                    {mmss(b.from)}–{mmss(b.to)}
                  </span>
                </div>
                <p className="mt-1 text-sm opacity-75">
                  {b.tl.scene.name} · {b.tl.scene.time} · {b.tl.cast.map((c) => c.spec.name).join(", ")}
                </p>
                <p className="mt-2 line-clamp-2 text-sm opacity-90">{b.tl.narr[0]?.text ?? b.tl.lines[0]?.text}</p>
              </li>
            ))}
        </ol>
      </main>
    </div>
  );
}
