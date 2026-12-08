import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { EpisodeFrame } from "../engine/Episode";
import { FONT } from "../engine/fonts";
import { SCENES } from "../engine/scenes";
import { TOTAL_FRAMES, buildChapters } from "./chapters";
import type { Built } from "./chapters";

export const FILM_W = 1920;
export const FILM_H = 1080;
export { TOTAL_FRAMES };

export type FilmProps = {
  narrationSrc: string;
  sfxSrc?: string;
  debug?: boolean;
};

const ChapterView: React.FC<{ b: Built; debug: boolean }> = ({ b, debug }) => {
  const f = useCurrentFrame();
  const len = b.to - b.from;
  // the chapter's own fade in/out must land exactly on the cut, even if the acting ran long
  const tl = React.useMemo(() => (b.tl.duration === len ? b.tl : { ...b.tl, duration: len }), [b, len]);
  const scene = SCENES[b.c.scene];
  const tag = interpolate(f, [8, 26, 96, 116], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <EpisodeFrame tl={tl} f={f} handheld={0.7} bubbles boil grain debug={debug} />
      {b.from > 0 && (
        <div style={{ position: "absolute", left: 56, top: 44, opacity: tag, transform: `translateY(${(1 - tag) * -14}px)`, fontFamily: FONT }}>
          <div style={{ background: "rgba(24,16,30,0.78)", color: "#fff3df", border: "3px solid #e3a83b", borderRadius: 16, padding: "8px 22px", fontSize: 34, fontWeight: 700 }}>
            {b.c.label}
            <span style={{ opacity: 0.7, fontWeight: 500, fontSize: 26, marginLeft: 14 }}>· {scene.time}</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const TitleCards: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [6, 30, 120, 150], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endStart = TOTAL_FRAMES - 80;
  const e = interpolate(f, [endStart, endStart + 22, TOTAL_FRAMES - 6], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      {f < 160 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 70, opacity: a, fontFamily: FONT }}>
          <div style={{ textAlign: "center", transform: `scale(${0.96 + a * 0.04})`, background: "rgba(24,16,30,0.72)", border: "4px solid #e3a83b", borderRadius: 36, padding: "18px 56px 22px" }}>
            <div style={{ fontSize: 124, fontWeight: 700, color: "#fff3df", textShadow: "0 6px 0 #2b1d33, 0 0 40px rgba(227,168,59,0.55)", WebkitTextStroke: "3px #2b1d33", paintOrder: "stroke fill" }}>দুইটা টোকা</div>
            <div style={{ marginTop: 6, fontSize: 40, fontWeight: 600, color: "#ffe2a8", textShadow: "0 3px 0 #2b1d33" }}>একজন বাবার হারানো ছেলের গল্প</div>
          </div>
        </AbsoluteFill>
      )}
      {f > endStart && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(18,13,28,${e * 0.92})`, fontFamily: FONT }}>
          <div style={{ opacity: e, textAlign: "center", color: "#fff3df" }}>
            <div style={{ fontSize: 96, fontWeight: 700, textShadow: "0 5px 0 #2b1d33" }}>সমাপ্ত</div>
            <div style={{ fontSize: 34, color: "#e3a83b", marginTop: 8 }}>দুইটা পরিবার · দুইজন মা-বাবার ভালোবাসা</div>
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

export const Film: React.FC<FilmProps> = ({ narrationSrc, sfxSrc, debug = false }) => {
  const chapters = React.useMemo(() => buildChapters(), []);
  return (
    <AbsoluteFill style={{ background: "#120d1c" }}>
      {chapters.map((b) => (
        <Sequence key={b.c.id} from={b.from} durationInFrames={b.to - b.from} premountFor={20}>
          <ChapterView b={b} debug={debug} />
        </Sequence>
      ))}
      <TitleCards />
      {/* narration = master audio. SFX are pre-mixed far below it (see scripts/build-sfx.ts) */}
      <Audio src={narrationSrc} volume={1} />
      {sfxSrc ? <Audio src={sfxSrc} volume={1} /> : null}
    </AbsoluteFill>
  );
};
