import type { SceneDef } from "../types";
import { Bench, INK, Sign, TinRoof, Tree } from "../furniture";

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const flick = 0.85 + Math.sin(f / 4.3) * 0.06 + Math.sin(f / 9) * 0.05;
  return (
    <g>
      <defs>
        <linearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10142e" />
          <stop offset="1" stopColor="#2c3560" />
        </linearGradient>
        <linearGradient id="bs-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d5a62" />
          <stop offset="1" stopColor="#43414a" />
        </linearGradient>
        <radialGradient id="bs-lamp">
          <stop offset="0" stopColor="#ffe3a0" stopOpacity={0.7} />
          <stop offset="0.55" stopColor="#ffe3a0" stopOpacity={0.18} />
          <stop offset="1" stopColor="#ffe3a0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1000} fill="url(#bs-sky)" />
      <g fill="#fff3df">
        {Array.from({ length: 30 }).map((_, i) => (
          <circle key={i} cx={-200 + ((i * 211) % 2400)} cy={-60 + ((i * 97) % 380)} r={1.5 + (i % 3) * 0.6} opacity={0.4 + 0.4 * Math.sin(f / 13 + i)} />
        ))}
      </g>
      <Tree x={1780} y={690} s={1} f={f} color="#27403f" />
      <Tree x={90} y={690} s={0.8} f={f} ph={2} color="#233a3b" />
      {/* distant town silhouette */}
      <g fill="#1b2142" stroke={INK} strokeWidth={4}>
        <rect x={300} y={430} width={180} height={260} />
        <rect x={500} y={360} width={150} height={330} />
        <rect x={1380} y={410} width={200} height={280} />
        <rect x={1600} y={470} width={140} height={220} />
      </g>
      <g fill="#ffd98a" opacity={0.85}>
        {[
          [330, 470],
          [400, 470],
          [330, 540],
          [530, 410],
          [590, 480],
          [1410, 450],
          [1490, 450],
          [1410, 530],
          [1640, 510],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={32} height={38} opacity={i % 4 === 0 ? 0.4 : 1} />
        ))}
      </g>
      {/* road + parked bus */}
      <rect x={-400} y={650} width={2720} height={170} fill="url(#bs-ground)" />
      <rect x={-400} y={644} width={2720} height={12} fill="#7a7580" stroke={INK} strokeWidth={3} />
      <g transform="translate(1240,730)">
        <rect x={-300} y={-250} width={600} height={240} rx={26} fill="#c9573b" stroke={INK} strokeWidth={6} />
        <rect x={-300} y={-120} width={600} height={40} fill="#e3a83b" stroke={INK} strokeWidth={5} />
        {[-250, -160, -70, 20, 110, 200].map((wx) => (
          <rect key={wx} x={wx} y={-216} width={70} height={74} rx={8} fill="#ffe7a8" stroke={INK} strokeWidth={5} opacity={0.9} />
        ))}
        <rect x={236} y={-216} width={50} height={84} rx={8} fill="#7d93a3" stroke={INK} strokeWidth={5} />
        <text x={-60} y={-90} fontSize={30} fontWeight={700} textAnchor="middle" fill={INK}>
          রাত্রিকালীন সার্ভিস
        </text>
        {[-190, 170].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy={0} r={46} fill="#2b2530" stroke={INK} strokeWidth={6} />
            <circle cx={wx} cy={0} r={20} fill="#9a9aa0" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <circle cx={300} cy={-60} r={20} fill="#fff1b8" opacity={flick} stroke={INK} strokeWidth={4} />
        <path d="M 320,-60 L 520,-20 L 520,-100 Z" fill="#fff1b8" opacity={0.12} />
      </g>
      {/* ground */}
      <rect x={-400} y={820} width={2720} height={600} fill="#4a4852" />
      <g stroke="#2d2b33" strokeOpacity={0.5} strokeWidth={3}>
        {[880, 950, 1030].map((y, i) => (
          <path key={y} d={`M ${-100 + i * 80},${y} q 90,-8 180,0 M ${800 + i * 70},${y + 10} q 80,-8 160,0`} fill="none" />
        ))}
      </g>
      {/* waiting shed (বাস কাউন্টার) */}
      <g>
        <rect x={140} y={430} width={620} height={390} fill="#b9a98a" stroke={INK} strokeWidth={5} />
        <rect x={190} y={500} width={190} height={150} fill="#ffe7a8" opacity={0.9} stroke={INK} strokeWidth={5} />
        <path d="M 190,575 L 380,575 M 285,500 L 285,650" stroke={INK} strokeWidth={4} />
        <rect x={430} y={480} width={280} height={160} fill="#f3ead6" stroke={INK} strokeWidth={4} />
        <text x={570} y={525} fontSize={26} textAnchor="middle" fontWeight={700} fill={INK}>
          নিখোঁজ বিজ্ঞপ্তি
        </text>
        <rect x={470} y={545} width={70} height={70} fill="#e8d9bf" stroke={INK} strokeWidth={3} />
        <circle cx={505} cy={572} r={15} fill="#c68e5f" stroke={INK} strokeWidth={2.5} />
        <rect x={560} y={545} width={110} height={14} fill={INK} opacity={0.5} />
        <rect x={560} y={570} width={90} height={14} fill={INK} opacity={0.4} />
        <rect x={110} y={380} width={26} height={440} rx={6} fill="#a07a4a" stroke={INK} strokeWidth={5} />
        <rect x={764} y={380} width={26} height={440} rx={6} fill="#a07a4a" stroke={INK} strokeWidth={5} />
        <TinRoof x={60} y={340} w={780} h={100} slope={24} color="#8e9296" />
        <Sign x={450} y={382} w={400} h={52} text="বাস কাউন্টার · থানা-রোড" bg="#2f7f7a" fg="#fff3df" size={30} />
      </g>
      {/* street lamp with moths */}
      <g transform="translate(1000,300)">
        <rect x={-8} y={0} width={16} height={520} fill="#4d4a55" stroke={INK} strokeWidth={5} />
        <path d="M -60,0 L 60,0 L 36,-28 L -36,-28 Z" fill="#4d4a55" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={6} rx={30} ry={8} fill="#fff1b8" opacity={flick} />
        <circle cx={0} cy={110} r={260} fill="url(#bs-lamp)" opacity={flick} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={Math.cos(f / 6 + i * 1.6) * (30 + i * 10)} cy={30 + Math.sin(f / 5 + i * 2.3) * 24} r={2.6} fill="#fff" />
        ))}
      </g>
    </g>
  );
};

const layers: SceneDef["layers"] = () => [{ key: "bench", y: 923, node: <Bench x={470} y={925} w={330} h={88} /> }];

const Overlay: SceneDef["Overlay"] = () => <rect x={-500} y={-400} width={3000} height={1800} fill="#4c5aa8" opacity={0.2} style={{ mixBlendMode: "multiply" }} />;

export const busStand: SceneDef = {
  id: "bus-stand",
  name: "বাসস্ট্যান্ডের রাত",
  en: "Night bus stand",
  blurb: "পাশের জেলার বাসস্ট্যান্ড — বাতির আলো, দাঁড়ানো বাস, নিখোঁজ বিজ্ঞপ্তি",
  time: "রাত",
  floor: { y0: 830, y1: 1030, s0: 0.92, s1: 1.04 },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "bench-L", kind: "sit", x: 400, y: 925, seatH: 88, face: 1, why: "বেঞ্চে বসে অপেক্ষা করছে", roles: ["*"] },
    { id: "bench-R", kind: "sit", x: 550, y: 925, seatH: 88, face: 1, why: "বেঞ্চে বসে অপেক্ষা করছে", roles: ["*"] },
    { id: "lamp", kind: "stand", x: 1000, y: 960, face: -1, why: "বাতির আলোর নিচে", roles: ["*"] },
    { id: "lamp2", kind: "stand", x: 1160, y: 985, face: -1, why: "বাতির আলোর নিচে", roles: ["*"] },
    { id: "bus", kind: "stand", x: 1500, y: 960, face: -1, why: "বাসের পাশে", roles: ["*"] },
  ],
  blocked: [{ x: 305, y: 836, w: 330, h: 92 }],
  points: { lamp: { x: 1000, y: 330 }, poster: { x: 570, y: 560 }, bus: { x: 1240, y: 500 }, sky: { x: 960, y: 150 } },
  entrances: { left: { x: -120, y: 970 }, right: { x: 2040, y: 970 } },
  Back,
  layers,
  Overlay,
  grade: { warm: "rgba(255,200,120,0.08)", dark: 0.5 },
};
