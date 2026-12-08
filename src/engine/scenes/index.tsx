import type { SceneDef, SceneId } from "../types";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";
import { shopRain, shopDay, shopMemory, shopEve } from "./shop";
import { melaDay, melaNight } from "./mela";
import { busStand } from "./busStand";

const open = (sc: SceneDef): SceneDef => ({ ...sc, spots: sc.spots.map((s) => ({ ...s, roles: ["*"] })) });

// dusk in the family courtyard: same painted yard, warm low sun + violet shade
const homeEve: SceneDef = {
  ...open(courtyard),
  id: "home-eve",
  name: "সন্ধ্যার উঠান",
  time: "সন্ধ্যা",
  Overlay: function HomeEveOverlay() {
    return <rect x={-500} y={-400} width={3000} height={1800} fill="#ff8f4f" opacity={0.34} style={{ mixBlendMode: "multiply" }} />;
  },
  grade: { warm: "rgba(255,170,100,0.2)", dark: 0.42 },
};
// the home at night (tin-shed room, lantern)
const homeNight: SceneDef = { ...open(rainyHome), id: "home-night", name: "রাতের ঘর", time: "রাত" };

export const SCENES: Record<SceneId, SceneDef> = {
  "tea-stall": teaStall,
  courtyard: open(courtyard),
  ghat,
  bazaar,
  flat,
  "rainy-home": rainyHome,
  street: open(street),
  lane,
  "shop-rain": shopRain,
  "shop-day": shopDay,
  "shop-memory": shopMemory,
  "shop-eve": shopEve,
  "mela-day": melaDay,
  "mela-night": melaNight,
  "bus-stand": busStand,
  "home-eve": homeEve,
  "home-night": homeNight,
};

export const SCENE_LIST: SceneDef[] = Object.values(SCENES);
