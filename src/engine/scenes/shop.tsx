import type { SceneDef, SceneId } from "../types";
import { Bench, BananaPlant, Cat, Cloud, Counter, Crow, INK, Palm, Rain, Sign, TinRoof, Tree, Birds } from "../furniture";

type Variant = "rain" | "day" | "memory" | "eve";

const SKY: Record<Variant, [string, string]> = {
  rain: ["#7f8c9b", "#b7c0c6"],
  day: ["#a9d8ea", "#fbe7bd"],
  memory: ["#a9d8ea", "#fbe7bd"],
  eve: ["#7d6aa3", "#f6b26e"],
};

const sack = (x: number, y: number, label: string, c: string, w = 92) => (
  <g key={x + label}>
    <path d={`M ${x - w / 2},${y} L ${x + w / 2},${y} L ${x + w / 2 - 4},${y - 96} Q ${x},${y - 112} ${x - w / 2 + 4},${y - 96} Z`} fill={c} stroke={INK} strokeWidth={4.5} />
    <path d={`M ${x - w / 2 + 6},${y - 96} Q ${x},${y - 84} ${x + w / 2 - 6},${y - 96}`} fill="none" stroke={INK} strokeWidth={3} />
    <rect x={x - 26} y={y - 70} width={52} height={32} rx={4} fill="#fff3df" opacity={0.92} stroke={INK} strokeWidth={2.5} />
    <text x={x} y={y - 47} fontSize={20} fontWeight={700} textAnchor="middle" fill={INK}>
      {label}
    </text>
  </g>
);

function makeBack(v: Variant): SceneDef["Back"] {
  const [s0, s1] = SKY[v];
  const rainy = v === "rain";
  const gid = "shop-" + v;
  return ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <defs>
          <linearGradient id={gid + "-sky"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s0} />
            <stop offset="1" stopColor={s1} />
          </linearGradient>
          <linearGradient id={gid + "-ground"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={rainy ? "#8d7458" : "#c2a274"} />
            <stop offset="1" stopColor={rainy ? "#6f5944" : "#a58056"} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1000} fill={`url(#${gid}-sky)`} />
        {v === "eve" && <circle cx={1450} cy={470} r={120} fill="#ffd9a0" opacity={0.85} />}
        {!rainy && <Cloud x={300} y={120} f={f} s={1.2} speed={0.12} color={v === "eve" ? "#ffd2b0" : "#fff"} />}
        {!rainy && <Cloud x={1300} y={200} f={f} s={0.9} speed={0.09} color={v === "eve" ? "#ffd2b0" : "#fff"} />}
        {rainy && (
          <g opacity={0.8}>
            <Cloud x={250} y={90} f={f} s={1.7} speed={0.05} color="#8f99a5" />
            <Cloud x={1000} y={60} f={f} s={1.9} speed={0.04} color="#7f8995" />
            <Cloud x={1650} y={110} f={f} s={1.6} speed={0.06} color="#8f99a5" />
          </g>
        )}
        {v === "day" && <Birds f={f} y={150} n={4} speed={1.2} />}
        {/* far tree line + market row */}
        <g opacity={rainy ? 0.75 : 0.95}>
          <Tree x={1050} y={650} s={0.75} f={f} color={rainy ? "#4f7a50" : "#6aa056"} />
          <Tree x={1230} y={655} s={0.6} f={f} ph={2} color={rainy ? "#46704a" : "#5a9250"} />
          <Palm x={1580} y={650} h={400} f={f} ph={1} lean={-24} />
          <Palm x={1690} y={650} h={450} f={f} ph={3} lean={28} />
        </g>
        <g>
          <rect x={1340} y={330} width={320} height={330} fill="#d8c6a8" stroke={INK} strokeWidth={5} />
          <rect x={1670} y={380} width={330} height={280} fill="#b9c8cf" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <rect x={1370 + c * 95} y={365} width={58} height={60} fill="#7d93a3" stroke={INK} strokeWidth={4} />
              <rect x={1700 + c * 100} y={410} width={60} height={56} fill="#8fa3ad" stroke={INK} strokeWidth={4} />
            </g>
          ))}
          <Sign x={1500} y={560} w={230} h={60} text="ফার্মেসি" bg="#3b9a5a" fg="#fff3df" size={36} />
          <Sign x={1840} y={580} w={230} h={56} text="দর্জি ঘর" bg="#8e5aa8" fg="#fff3df" size={32} />
        </g>
        {/* road */}
        <rect x={-400} y={640} width={2720} height={150} fill={rainy ? "#58555e" : "#6b6670"} />
        <rect x={-400} y={634} width={2720} height={12} fill="#9a948a" stroke={INK} strokeWidth={3} />
        <g stroke="#e8dfb8" strokeWidth={6} strokeDasharray="60 50" opacity={0.6}>
          <line x1={-400} x2={2320} y1={716} y2={716} />
        </g>
        {/* dirt ground */}
        <rect x={-400} y={790} width={2720} height={600} fill={`url(#${gid}-ground)`} />
        <g stroke="#7a5a3c" strokeOpacity={0.25} strokeWidth={3}>
          {[830, 880, 940, 1010].map((y, i) => (
            <path key={y} d={`M ${-100 + i * 60},${y} q 80,-8 160,0 M ${700 + i * 90},${y + 12} q 70,-8 140,0 M ${1500 - i * 70},${y} q 60,-6 120,0`} fill="none" />
          ))}
        </g>
        {rainy && (
          <g>
            {[
              [1250, 880, 150],
              [1500, 990, 190],
              [760, 1030, 170],
              [1780, 900, 130],
            ].map(([px, py, pw], i) => (
              <g key={i}>
                <ellipse cx={px} cy={py} rx={pw} ry={pw * 0.17} fill="#9fb2c2" opacity={0.65} stroke={INK} strokeOpacity={0.3} strokeWidth={2.5} />
                {[0, 1].map((k) => {
                  const t = ((f + i * 11 + k * 14) % 28) / 28;
                  return <ellipse key={k} cx={px + (i % 2 ? -30 : 40)} cy={py + 2} rx={8 + t * 26} ry={2 + t * 5} fill="none" stroke="#fff" strokeOpacity={0.8 * (1 - t)} strokeWidth={2.5} />;
                })}
              </g>
            ))}
          </g>
        )}

        {/* ───── the grocery shop (মুদি দোকান) ───── */}
        <g>
          <rect x={150} y={250} width={780} height={560} fill="#c8a86a" stroke={INK} strokeWidth={5} />
          <g stroke={INK} strokeOpacity={0.2} strokeWidth={3}>
            {Array.from({ length: 22 }).map((_, i) => (
              <line key={i} x1={150 + i * 36} x2={150 + i * 36} y1={250} y2={810} />
            ))}
          </g>
          {[400, 520, 640].map((sy, si) => (
            <g key={sy}>
              <rect x={190} y={sy} width={700} height={14} fill="#7a4d2e" stroke={INK} strokeWidth={4} />
              {Array.from({ length: 9 }).map((_, i) => {
                const c = ["#d9503f", "#e3a83b", "#3b9a5a", "#3b6ea5", "#c9573b", "#8e5aa8"][(i + si * 2) % 6];
                const k = (i + si) % 3;
                return k === 0 ? (
                  <g key={i}>
                    <rect x={206 + i * 76} y={sy - 66} width={56} height={66} rx={8} fill="#e8eef0" fillOpacity={0.85} stroke={INK} strokeWidth={4} />
                    <rect x={204 + i * 76} y={sy - 78} width={60} height={14} rx={4} fill={c} stroke={INK} strokeWidth={3.5} />
                    <circle cx={234 + i * 76} cy={sy - 28} r={16} fill="#d6a64f" stroke={INK} strokeWidth={3} opacity={0.9} />
                  </g>
                ) : k === 1 ? (
                  <g key={i}>
                    <rect x={208 + i * 76} y={sy - 58} width={52} height={58} fill={c} stroke={INK} strokeWidth={4} />
                    <rect x={216 + i * 76} y={sy - 40} width={36} height={22} fill="#fff3df" opacity={0.9} />
                  </g>
                ) : (
                  <g key={i}>
                    <path d={`M ${214 + i * 76},${sy} L ${254 + i * 76},${sy} L ${250 + i * 76},${sy - 60} L ${244 + i * 76},${sy - 76} L ${224 + i * 76},${sy - 76} L ${218 + i * 76},${sy - 60} Z`} fill="#d6a64f" fillOpacity={0.9} stroke={INK} strokeWidth={4} />
                    <rect x={222 + i * 76} y={sy - 86} width={24} height={12} fill={c} stroke={INK} strokeWidth={3} />
                  </g>
                );
              })}
            </g>
          ))}
          <path d="M 200,300 Q 520,345 880,300" fill="none" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 14 }).map((_, i) => {
            const px = 215 + i * 49;
            const py = 300 + Math.sin((i / 14) * Math.PI) * 28 + 6;
            const c = ["#d9503f", "#e3a83b", "#3b9a5a", "#3b6ea5", "#8e5aa8"][i % 5];
            return (
              <g key={i} transform={`translate(${px},${py}) rotate(${Math.sin(f / 18 + i) * 4})`}>
                <path d="M -10,0 L 10,0 L 12,44 L -12,44 Z" fill={c} stroke={INK} strokeWidth={3} />
                <circle cy={22} r={5} fill="#fff3df" opacity={0.8} />
              </g>
            );
          })}
          {sack(260, 800, "চাল", "#d9c8a0")}
          {sack(372, 800, "ডাল", "#c98f4a", 86)}
          <g transform={`translate(740,350) rotate(${Math.sin(f / 36) * 1.2})`}>
            <line x1={0} y1={-70} x2={0} y2={0} stroke={INK} strokeWidth={3.5} />
            <path d="M -70,0 L 70,0" stroke={INK} strokeWidth={5} />
            {[-70, 70].map((px) => (
              <g key={px}>
                <path d={`M ${px},0 L ${px - 30},56 M ${px},0 L ${px + 30},56`} stroke={INK} strokeWidth={2.5} />
                <path d={`M ${px - 36},56 Q ${px},84 ${px + 36},56 Z`} fill="#b6bcc2" stroke={INK} strokeWidth={3.5} />
              </g>
            ))}
          </g>
          <rect x={118} y={180} width={26} height={630} rx={6} fill="#a07a4a" stroke={INK} strokeWidth={5} />
          <rect x={1000} y={180} width={26} height={630} rx={6} fill="#a07a4a" stroke={INK} strokeWidth={5} />
          <TinRoof x={50} y={140} w={1050} h={110} slope={26} color={rainy ? "#8e9296" : "#aeb0ad"} />
          <Sign x={560} y={188} w={460} h={64} text="কাদের মুদি স্টোর" bg="#2f7f7a" fg="#fff3df" size={38} />
          <Crow x={300} y={142} f={f} ph={1.5} />
          {rainy && (
            <g stroke="#cfe3f3" strokeWidth={3} strokeLinecap="round" opacity={0.85}>
              {[250, 480, 700, 930].map((dx, i) => {
                const t = ((f * 1.2 + i * 9) % 22) / 22;
                return <line key={dx} x1={dx} x2={dx} y1={256 + t * 70} y2={268 + t * 70} />;
              })}
            </g>
          )}
        </g>
      </g>
    );
  };
}

const makeLayers = (v: Variant): SceneDef["layers"] => (ctx) => {
  const f = ctx.f;
  return [
    {
      key: "counter",
      y: 800,
      node: (
        <g>
          <Counter x={560} y={800} w={700} h={150} />
          <rect x={300} y={620} width={72} height={20} fill="#f4efe4" stroke={INK} strokeWidth={3.5} />
          <rect x={300} y={612} width={72} height={10} fill="#a14f3b" stroke={INK} strokeWidth={3} />
          <g>
            <rect x={470} y={586} width={52} height={50} rx={8} fill="#e8eef0" fillOpacity={0.85} stroke={INK} strokeWidth={4} />
            <rect x={468} y={576} width={56} height={14} rx={4} fill="#d9503f" stroke={INK} strokeWidth={3.5} />
            <circle cx={496} cy={612} r={13} fill="#d6a64f" stroke={INK} strokeWidth={3} />
          </g>
          {/* the CASH BOX with Naim's photo(s) */}
          <g transform="translate(790,640)">
            <rect x={-56} y={-44} width={112} height={44} rx={5} fill="#3f6b57" stroke={INK} strokeWidth={4.5} />
            <path d="M -56,-44 L -44,-66 L 44,-66 L 56,-44 Z" fill="#4f8068" stroke={INK} strokeWidth={4.5} />
            <rect x={-12} y={-30} width={24} height={14} rx={3} fill="#e3a83b" stroke={INK} strokeWidth={3} />
            <g transform="translate(-86,0) rotate(-6)">
              <rect x={-24} y={-70} width={48} height={64} rx={3} fill="#a07a4a" stroke={INK} strokeWidth={3.5} />
              <rect x={-17} y={-63} width={34} height={50} fill="#f1e7da" stroke={INK} strokeWidth={2} />
              <circle cx={0} cy={-46} r={9} fill="#c68e5f" stroke={INK} strokeWidth={2} />
              <path d="M -13,-14 Q 0,-36 13,-14 Z" fill="#e3a83b" stroke={INK} strokeWidth={2} />
            </g>
            {v === "eve" && (
              <g transform="translate(-134,2) rotate(5)">
                <rect x={-22} y={-62} width={44} height={58} rx={3} fill="#a07a4a" stroke={INK} strokeWidth={3.5} />
                <rect x={-15} y={-55} width={30} height={44} fill="#f1e7da" stroke={INK} strokeWidth={2} />
                <circle cx={0} cy={-40} r={9} fill="#c68e5f" stroke={INK} strokeWidth={2} />
                <path d="M -14,-11 Q 0,-32 14,-11 Z" fill="#b8c4cf" stroke={INK} strokeWidth={2} />
              </g>
            )}
          </g>
        </g>
      ),
    },
    {
      key: "bench",
      y: 923,
      node: (
        <g>
          <Bench x={1125} y={925} w={430} h={88} />
          {v !== "rain" && <Cat x={1720} y={1000} f={f} dir={-1} />}
        </g>
      ),
    },
  ];
};

const makeFront = (v: Variant): SceneDef["Front"] =>
  function ShopFront({ ctx }) {
    const f = ctx.f;
    return (
      <g opacity={0.95}>
        <g transform={`translate(30,1100) rotate(${Math.sin(f / 40) * 2},0,0)`}>
          <BananaPlant x={0} y={60} s={1.3} f={f} />
        </g>
        <rect x={1820} y={620} width={26} height={600} fill="#a07a4a" stroke={INK} strokeWidth={5} />
        {v === "rain" && <Rain f={f} x={-200} y={-100} w={2400} h={1300} n={90} speed={36} opacity={0.5} seed="shopfront" />}
      </g>
    );
  };

const makeOverlay = (v: Variant): SceneDef["Overlay"] =>
  function ShopOverlay() {
    const tint = v === "rain" ? ["#7f93aa", 0.2] : v === "eve" ? ["#ff9a55", 0.28] : v === "memory" ? ["#d9a766", 0.42] : null;
    if (!tint) return null;
    return <rect x={-500} y={-400} width={3000} height={1800} fill={tint[0] as string} opacity={tint[1] as number} style={{ mixBlendMode: "multiply" }} />;
  };

function make(v: Variant, id: SceneId, name: string, time: string, grade: SceneDef["grade"]): SceneDef {
  return {
    id,
    name,
    en: "Village grocery shop",
    blurb: "বাজারের মাথার ছোট মুদি দোকান — চাল-ডালের বস্তা, ক্যাশবাক্স, কাউন্টার",
    time,
    floor: { y0: 820, y1: 1020, s0: 0.92, s1: 1.04 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "counter", kind: "stand", x: 560, y: 790, face: 1, counter: true, why: "কাউন্টারের পেছনে দাঁড়িয়ে দোকান সামলায়", roles: ["*"] },
      { id: "counter2", kind: "stand", x: 330, y: 790, face: 1, counter: true, why: "কাউন্টারের পেছনে, বস্তার পাশে দাঁড়িয়ে কাজ করে", roles: ["*"] },
      { id: "front", kind: "stand", x: 780, y: 945, face: -1, why: "কাউন্টারের সামনে দাঁড়িয়েছে", roles: ["*"] },
      { id: "front2", kind: "stand", x: 1000, y: 962, face: -1, why: "কাউন্টারের সামনে দাঁড়িয়েছে", roles: ["*"] },
      { id: "bench-L", kind: "sit", x: 1020, y: 925, seatH: 88, face: -1, why: "বেঞ্চে বসেছে", roles: ["*"] },
      { id: "bench-R", kind: "sit", x: 1240, y: 925, seatH: 88, face: -1, why: "বেঞ্চে বসেছে", roles: ["*"] },
      { id: "bench-front", kind: "stand", x: 1440, y: 985, face: -1, why: "বেঞ্চের সামনে দাঁড়িয়ে কথা শুনছে", roles: ["*"] },
      { id: "street", kind: "stand", x: 1560, y: 960, face: -1, why: "রাস্তা দিয়ে যেতে যেতে থেমেছে", roles: ["*"] },
    ],
    blocked: [
      { x: 210, y: 640, w: 700, h: 170 },
      { x: 955, y: 836, w: 330, h: 92 },
      { x: 118, y: 180, w: 30, h: 640 },
      { x: 1000, y: 180, w: 30, h: 640 },
    ],
    points: {
      cashbox: { x: 790, y: 590 },
      cups: { x: 560, y: 616 },
      counter: { x: 640, y: 620 },
      road: { x: 1100, y: 690 },
      sign: { x: 560, y: 190 },
      sky: { x: 960, y: 150 },
    },
    entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
    Back: makeBack(v),
    layers: makeLayers(v),
    Front: makeFront(v),
    Overlay: makeOverlay(v),
    grade,
  };
}

export const shopRain = make("rain", "shop-rain", "বর্ষার সকালে মুদি দোকান", "বর্ষার সকাল", { warm: "rgba(170,200,230,0.10)", dark: 0.42 });
export const shopDay = make("day", "shop-day", "মুদি দোকান", "দিন", { warm: "rgba(255,226,160,0.12)", dark: 0.25 });
export const shopMemory = make("memory", "shop-memory", "স্মৃতির দোকান", "স্মৃতি", { warm: "rgba(255,210,150,0.2)", dark: 0.42 });
export const shopEve = make("eve", "shop-eve", "সন্ধ্যার মুদি দোকান", "গোধূলি", { warm: "rgba(255,190,120,0.18)", dark: 0.34 });
