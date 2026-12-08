import type { SceneDef, SceneId } from "../types";
import { Bench, Cloud, INK, Palm, Tree, Birds } from "../furniture";

type V = "day" | "night";

const BAL = ["#e04b3f", "#e3a83b", "#3b9a5a", "#3b6ea5", "#8e5aa8", "#d9708a"];

const Person: React.FC<{ x: number; y: number; c: string; f: number; i: number; s?: number; night?: boolean }> = ({ x, y, c, f, i, s = 1, night }) => {
  const bob = Math.abs(Math.sin(f / 8 + i * 1.7)) * 4;
  const sway = Math.sin(f / 40 + i) * (night ? 24 : 9);
  return (
    <g transform={`translate(${x + sway},${y - bob}) scale(${s})`} opacity={night ? 0.9 : 0.96}>
      <path d="M -16,0 L -13,-62 Q 0,-76 13,-62 L 16,0 Z" fill={c} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-86} r={14} fill="#c68e5f" stroke={INK} strokeWidth={4} />
      <path d="M -14,-90 Q 0,-110 14,-90 Q 0,-98 -14,-90 Z" fill="#2b1d33" />
    </g>
  );
};

function makeBack(v: V): SceneDef["Back"] {
  const night = v === "night";
  return ({ ctx }) => {
    const f = ctx.f;
    const angle = f * 0.35;
    const closing = night ? 150 : 0;
    return (
      <g>
        <defs>
          <linearGradient id={"mela-sky-" + v} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#171a43" : "#8fd0e8"} />
            <stop offset="1" stopColor={night ? "#5a3f6e" : "#fdeec2"} />
          </linearGradient>
          <linearGradient id={"mela-gr-" + v} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#6d5a52" : "#cfae7c"} />
            <stop offset="1" stopColor={night ? "#4f4140" : "#a98459"} />
          </linearGradient>
          <radialGradient id="mela-glow">
            <stop offset="0" stopColor="#ffd98a" stopOpacity={0.75} />
            <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1000} fill={`url(#mela-sky-${v})`} />
        {night ? (
          <g fill="#fff3df">
            {Array.from({ length: 36 }).map((_, i) => (
              <circle key={i} cx={-200 + ((i * 197) % 2400)} cy={-60 + ((i * 83) % 420)} r={1.6 + (i % 3) * 0.7} opacity={0.5 + 0.4 * Math.sin(f / 15 + i)} />
            ))}
            <circle cx={260} cy={150} r={54} fill="#fff1c9" />
            <circle cx={282} cy={138} r={50} fill="#2a2656" />
          </g>
        ) : (
          <>
            <Cloud x={340} y={120} f={f} s={1.2} speed={0.12} />
            <Cloud x={1250} y={190} f={f} s={1} speed={0.1} />
            <Birds f={f} y={140} n={5} speed={1.4} />
          </>
        )}
        {/* distant tree line */}
        <g opacity={night ? 0.7 : 0.95}>
          <Tree x={80} y={680} s={0.9} f={f} color={night ? "#2f4a45" : "#5f9a52"} />
          <Tree x={620} y={690} s={0.7} f={f} ph={2} color={night ? "#2a4440" : "#6aa056"} />
          <Palm x={1840} y={690} h={420} f={f} ph={2} lean={-26} />
        </g>

        {/* ───── Nagordola (Ferris wheel) ───── */}
        <g transform="translate(1390,450)">
          <path d="M -120,350 L 0,0 L 120,350" fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
          <path d="M -120,350 L 0,0 L 120,350" fill="none" stroke="#a07a4a" strokeWidth={8} strokeLinejoin="round" />
          <circle r={250} fill="none" stroke={INK} strokeWidth={13} />
          <circle r={250} fill="none" stroke="#c9573b" strokeWidth={7} />
          <circle r={160} fill="none" stroke={INK} strokeWidth={8} />
          <circle r={160} fill="none" stroke="#e3a83b" strokeWidth={4} />
          <g transform={`rotate(${angle})`}>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4;
              const px = Math.cos(a) * 250;
              const py = Math.sin(a) * 250;
              return (
                <g key={i}>
                  <line x1={0} y1={0} x2={px} y2={py} stroke={INK} strokeWidth={8} />
                  <line x1={0} y1={0} x2={px} y2={py} stroke="#a07a4a" strokeWidth={4} />
                  <g transform={`translate(${px},${py}) rotate(${-angle})`}>
                    <path d="M -40,6 L 40,6 L 34,66 L -34,66 Z" fill={BAL[i % 6]} stroke={INK} strokeWidth={5} />
                    <path d="M -34,6 Q 0,-26 34,6" fill="none" stroke={INK} strokeWidth={5} />
                    <circle cx={-12} cy={20} r={9} fill="#c68e5f" stroke={INK} strokeWidth={3} />
                    <circle cx={12} cy={20} r={9} fill="#e6bd92" stroke={INK} strokeWidth={3} />
                  </g>
                </g>
              );
            })}
          </g>
          <circle r={22} fill="#e3a83b" stroke={INK} strokeWidth={6} />
          {night &&
            Array.from({ length: 20 }).map((_, i) => {
              const a = (i * Math.PI * 2) / 20;
              return <circle key={i} cx={Math.cos(a) * 250} cy={Math.sin(a) * 250} r={7} fill="#ffe29a" opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} />;
            })}
        </g>

        {/* ───── stalls along the back ───── */}
        {/* balloon seller */}
        <g>
          <rect x={150} y={560} width={360} height={230} fill="#d8c6a8" stroke={INK} strokeWidth={5} />
          <path d="M 120,560 L 540,560 L 510,490 L 150,490 Z" fill="#d9503f" stroke={INK} strokeWidth={5} />
          <g stroke="#fff3df" strokeWidth={10} opacity={0.9}>
            <line x1={200} y1={492} x2={186} y2={558} />
            <line x1={290} y1={492} x2={284} y2={558} />
            <line x1={380} y1={492} x2={384} y2={558} />
            <line x1={470} y1={492} x2={482} y2={558} />
          </g>
          {Array.from({ length: 11 }).map((_, i) => {
            const bx = 170 + i * 31 + Math.sin(f / 20 + i) * 4;
            const by = 410 - (i % 4) * 26 + Math.sin(f / 16 + i * 2) * 6;
            return (
              <g key={i}>
                <path d={`M 330,560 Q ${bx + 20},${by + 100} ${bx},${by + 34}`} fill="none" stroke={INK} strokeWidth={1.8} />
                <ellipse cx={bx} cy={by} rx={22} ry={27} fill={BAL[i % 6]} stroke={INK} strokeWidth={3.5} />
                <ellipse cx={bx - 7} cy={by - 10} rx={5} ry={8} fill="#fff" opacity={0.45} />
              </g>
            );
          })}
          <rect x={160} y={715} width={340} height={14} fill="#7a4d2e" stroke={INK} strokeWidth={4} />
          <rect x={160} y={560 + 0} width={340} height={closing * 0.8} fill="#8f8f95" stroke={INK} strokeWidth={4} opacity={night ? 1 : 0} />
        </g>
        {/* toy shop (খেলনার দোকান) */}
        <g>
          <rect x={640} y={540} width={420} height={250} fill="#c8a86a" stroke={INK} strokeWidth={5} />
          <path d="M 610,545 L 1090,545 L 1060,470 L 640,470 Z" fill="#3b6ea5" stroke={INK} strokeWidth={5} />
          <g stroke="#fff3df" strokeWidth={10} opacity={0.9}>
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={690 + i * 90} y1={472} x2={680 + i * 95} y2={544} />
            ))}
          </g>
          <rect x={700} y={448} width={300} height={50} rx={8} fill="#e3a83b" stroke={INK} strokeWidth={5} />
          <text x={850} y={485} fontSize={34} fontWeight={700} textAnchor="middle" fill={INK}>
            খেলনার দোকান
          </text>
          {/* hanging toys: tin drums, cars, whistles, kites, dolls */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${680 + i * 68},${550}) rotate(${Math.sin(f / 22 + i) * 5})`}>
              <line x1={0} y1={0} x2={0} y2={26} stroke={INK} strokeWidth={2.5} />
              {i % 3 === 0 && (
                <g transform="translate(0,26)">
                  <rect x={-20} y={0} width={40} height={30} rx={4} fill="#d9503f" stroke={INK} strokeWidth={4} />
                  <ellipse cx={0} cy={0} rx={20} ry={6} fill="#e8eef0" stroke={INK} strokeWidth={3.5} />
                </g>
              )}
              {i % 3 === 1 && (
                <g transform="translate(0,26)">
                  <rect x={-22} y={8} width={44} height={20} rx={5} fill="#3b9a5a" stroke={INK} strokeWidth={4} />
                  <circle cx={-12} cy={30} r={7} fill="#2b1d33" />
                  <circle cx={12} cy={30} r={7} fill="#2b1d33" />
                </g>
              )}
              {i % 3 === 2 && (
                <g transform="translate(0,26)">
                  <path d="M 0,-4 L 22,22 L 0,50 L -22,22 Z" fill="#e3a83b" stroke={INK} strokeWidth={4} />
                  <path d="M 0,-4 L 0,50 M -22,22 L 22,22" stroke={INK} strokeWidth={2.5} />
                </g>
              )}
            </g>
          ))}
          <rect x={655} y={715} width={390} height={14} fill="#7a4d2e" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={680 + i * 70} y={683} width={42} height={32} rx={5} fill={BAL[(i + 2) % 6]} stroke={INK} strokeWidth={3.5} />
          ))}
          <rect x={640} y={540} width={420} height={closing} fill="#8f8f95" stroke={INK} strokeWidth={4} opacity={night ? 1 : 0} />
        </g>
        {/* sweets stall */}
        <g>
          <rect x={1650} y={580} width={330} height={210} fill="#e1b9a0" stroke={INK} strokeWidth={5} />
          <path d="M 1620,585 L 2010,585 L 1985,520 L 1645,520 Z" fill="#8e5aa8" stroke={INK} strokeWidth={5} />
          <rect x={1700} y={498} width={230} height={46} rx={8} fill="#fff3df" stroke={INK} strokeWidth={5} />
          <text x={1815} y={532} fontSize={30} fontWeight={700} textAnchor="middle" fill={INK}>
            মিষ্টি-বাতাসা
          </text>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={1710 + i * 70} cy={730} rx={30} ry={16} fill={["#f2c34a", "#f7e2b8", "#d9708a", "#e3a83b"][i]} stroke={INK} strokeWidth={4} />
          ))}
        </g>

        {/* far crowd between stalls */}
        {Array.from({ length: night ? 5 : 15 }).map((_, i) => (
          <Person key={i} x={120 + i * (night ? 400 : 128) + (i % 3) * 20} y={790 + (i % 3) * 6} c={BAL[(i * 3) % 6]} f={f} i={i} s={0.72} night={night} />
        ))}

        {/* ground */}
        <rect x={-400} y={800} width={2720} height={600} fill={`url(#mela-gr-${v})`} />
        <g stroke="#7a5a3c" strokeOpacity={0.25} strokeWidth={3}>
          {[840, 890, 950, 1020].map((y, i) => (
            <path key={y} d={`M ${-100 + i * 60},${y} q 80,-8 160,0 M ${700 + i * 90},${y + 12} q 70,-8 140,0 M ${1500 - i * 70},${y} q 60,-6 120,0`} fill="none" />
          ))}
        </g>
        {/* bunting across the top */}
        {[0, 1].map((r) => (
          <g key={r}>
            <path d={`M -100,${70 + r * 60} Q 480,${170 + r * 40} 960,${90 + r * 60} T 2020,${80 + r * 60}`} fill="none" stroke={INK} strokeWidth={3} />
            {Array.from({ length: 24 }).map((_, i) => {
              const t = i / 23;
              const x = -60 + t * 2040;
              const y = 120 + r * 60 + Math.sin(t * Math.PI * 2 + r) * 34;
              return <path key={i} d={`M ${x - 16},${y} L ${x + 16},${y} L ${x + Math.sin(f / 9 + i) * 3},${y + 40} Z`} fill={BAL[(i + r) % 6]} stroke={INK} strokeWidth={3} />;
            })}
          </g>
        ))}
        {night && (
          <g>
            {[300, 850, 1700].map((gx) => (
              <circle key={gx} cx={gx} cy={620} r={190} fill="url(#mela-glow)" opacity={0.8 + 0.1 * Math.sin(f / 7 + gx)} />
            ))}
          </g>
        )}
      </g>
    );
  };
}

const makeLayers = (): SceneDef["layers"] => () => [
  {
    key: "bench",
    y: 923,
    node: <Bench x={330} y={925} w={330} h={88} />,
  },
];

const makeFront = (v: V): SceneDef["Front"] =>
  function MelaFront({ ctx }) {
    const f = ctx.f;
    return (
      <g opacity={0.92}>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${1500 + i * 70},${1060 - Math.abs(Math.sin(f / 30 + i)) * 4}) scale(1.5)`}>
            <path d="M -18,0 L -14,-62 Q 0,-78 14,-62 L 18,0 Z" fill={v === "night" ? "#3b3550" : "#6b5a7a"} />
            <circle cx={0} cy={-88} r={15} fill={v === "night" ? "#4a3a45" : "#7a5a48"} />
          </g>
        ))}
      </g>
    );
  };

const makeOverlay = (v: V): SceneDef["Overlay"] =>
  function MelaOverlay() {
    if (v === "night") return <rect x={-500} y={-400} width={3000} height={1800} fill="#5a5aa0" opacity={0.28} style={{ mixBlendMode: "multiply" }} />;
    return <rect x={-500} y={-400} width={3000} height={1800} fill="#ffe3a0" opacity={0.08} style={{ mixBlendMode: "multiply" }} />;
  };

function make(v: V, id: SceneId, name: string, time: string, grade: SceneDef["grade"]): SceneDef {
  return {
    id,
    name,
    en: "Baishakhi fair",
    blurb: "গ্রামের বৈশাখী মেলা — নাগরদোলা, বেলুন, খেলনার দোকান, পতাকা-মালা",
    time,
    floor: { y0: 830, y1: 1030, s0: 0.92, s1: 1.04 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "gate", kind: "stand", x: 250, y: 950, face: 1, why: "মেলার ভিড়ের মাঝে", roles: ["*"] },
      { id: "mid", kind: "stand", x: 600, y: 960, face: 1, why: "মেলার মাঝখানে", roles: ["*"] },
      { id: "mid2", kind: "stand", x: 420, y: 985, face: 1, why: "মেলার মাঝখানে", roles: ["*"] },
      { id: "toy", kind: "stand", x: 940, y: 940, face: -1, why: "খেলনার দোকানের সামনে", roles: ["*"] },
      { id: "wheel", kind: "stand", x: 1350, y: 960, face: -1, why: "নাগরদোলার নিচে", roles: ["*"] },
      { id: "far", kind: "stand", x: 1620, y: 975, face: -1, why: "মেলার ওপাশে", roles: ["*"] },
      { id: "bench-L", kind: "sit", x: 260, y: 925, seatH: 88, face: 1, why: "রাস্তার পাশে বসে", roles: ["*"] },
      { id: "bench-R", kind: "sit", x: 400, y: 925, seatH: 88, face: 1, why: "রাস্তার পাশে বসে", roles: ["*"] },
    ],
    blocked: [{ x: 165, y: 836, w: 330, h: 92 }],
    points: {
      toy: { x: 850, y: 600 },
      wheel: { x: 1390, y: 450 },
      mic: { x: 960, y: 220 },
      sky: { x: 960, y: 150 },
      balloons: { x: 330, y: 430 },
    },
    entrances: { left: { x: -120, y: 970 }, right: { x: 2040, y: 970 }, "right-back": { x: 2040, y: 908 }, "left-back": { x: -120, y: 908 } },
    Back: makeBack(v),
    layers: makeLayers(),
    Front: makeFront(v),
    Overlay: makeOverlay(v),
    grade,
  };
}

export const melaDay = make("day", "mela-day", "বৈশাখী মেলা", "দিন", { warm: "rgba(255,226,160,0.12)", dark: 0.25 });
export const melaNight = make("night", "mela-night", "রাতের মেলা", "রাত", { warm: "rgba(255,190,110,0.10)", dark: 0.5 });
