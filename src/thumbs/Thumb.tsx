import React from "react";
import { AbsoluteFill } from "remotion";
import { EpisodeFrame } from "../engine/Episode";
import { FONT } from "../engine/fonts";
import { buildChapters } from "../film/chapters";
import type { ThumbSpec } from "./thumbs";

const TONES = {
  red: ["#ff5a45", "#c3201a"],
  blue: ["#4f9bff", "#1f56c4"],
  green: ["#3fcf7a", "#1b8a4b"],
  purple: ["#b46cff", "#6a2bb8"],
} as const;

export const Thumb: React.FC<{ spec: ThumbSpec }> = ({ spec }) => {
  const b = React.useMemo(() => buildChapters().find((c) => c.c.id === spec.chapter)!, [spec.chapter]);
  const len = b.to - b.from;
  const tl = React.useMemo(() => (b.tl.duration === len ? b.tl : { ...b.tl, duration: len }), [b, len]);
  const [c1, c2] = TONES[spec.badgeTone ?? "red"];
  const outline = "#241633";
  const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${outline}`, paintOrder: "stroke fill" as const });
  return (
    <AbsoluteFill style={{ background: "#120d1c" }}>
      <EpisodeFrame tl={tl} f={spec.frame} handheld={0} bubbles={false} caption={false} boil grain debug={false} />
      {/* soft shade on the ground strip only (below every face) so the title stays readable */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 380, background: "linear-gradient(to top, rgba(20,12,30,0.62), rgba(20,12,30,0))" }} />
      {/* badge pill */}
      <div style={{ position: "absolute", left: 60, top: 52, fontFamily: FONT }}>
        <div
          style={{
            background: `linear-gradient(to bottom, ${c1}, ${c2})`,
            color: "#fff",
            fontSize: 66,
            fontWeight: 700,
            padding: "6px 52px 14px",
            borderRadius: 999,
            border: `7px solid ${outline}`,
            boxShadow: `0 9px 0 ${outline}`,
            textShadow: `0 4px 0 rgba(0,0,0,0.35)`,
            lineHeight: 1.25,
          }}
        >
          {spec.badge}
        </div>
      </div>
      {/* title */}
      <div style={{ position: "absolute", ...(spec.align === "right" ? { right: 66, textAlign: "right" as const } : { left: 66 }), bottom: 40, fontFamily: FONT, fontWeight: 700, lineHeight: 1.18 }}>
        <div style={{ fontSize: 136, color: "#fffaf0", ...stroke(22), textShadow: `0 10px 0 ${outline}` }}>{spec.line1}</div>
        <div style={{ fontSize: 136, color: "#ffd21f", ...stroke(22), textShadow: `0 10px 0 ${outline}` }}>{spec.line2}</div>
      </div>
    </AbsoluteFill>
  );
};
