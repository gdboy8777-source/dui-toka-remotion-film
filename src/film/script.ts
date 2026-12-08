import type { Action, Emotion, GestureName, RoleSlot, SceneId, Story } from "../engine/types";

// ─────────────────────────────────────────────────────────────────────────────
//  "দুইটা টোকা" — the full storyboard, written as beats (pure data).
//  Every `N(...)` is one narrated sentence; every `S(...)` is a quoted line that a character acts out.
//  The ORDER of N/S items is exactly the order of the sentences in the recorded narration; their timing
//  comes from the real audio (see scripts/align.mjs → cues.json).
// ─────────────────────────────────────────────────────────────────────────────

type X = { emo?: Emotion; emo2?: Emotion; mix?: number; g?: GestureName };
const N = (text: string): Action => ({ t: "narrate", text });
const S = (who: string, to: string | string[], text: string, x: X = {}): Action => ({ t: "say", who, to, text, ...x });
const par = (...actions: Action[]): Action => ({ t: "par", actions });
const seq = (...actions: Action[]): Action => ({ t: "seq", actions });
const wait = (frames: number): Action => ({ t: "wait", frames });
const emote = (who: string, emo: Emotion): Action => ({ t: "emote", who, emo });
/** weeping: tears + sobs for `dur` frames (hands wipe the eyes / cover the face) */
const weep = (who: string, dur: number, mode: "wipe" | "cover" | "sob" = "wipe", emo: Emotion = "cry"): Action => ({ t: "cry", who, dur, mode, emo });
/** run out of the picture: wait, run to a spot, keep running through an entrance, gone */
const dash = (who: string, delay: number, spot: string | { near: string; gap?: number }, via: string, speed = 2): Action => ({
  t: "fork",
  actions: [{ t: "seq", actions: [wait(delay), { t: "walk", who, to: spot, speed }, { t: "vanish", who, via, speed }] }],
});
const look = (who: string, at: string, dur = 50): Action => ({ t: "look", who, at, dur });
const react = (who: string, kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt" | "startle" | "slowblink" | "sob" | "brow" | "smile" | "leanin" | "back", dur = 26): Action => ({ t: "react", who, kind, dur });
const enter = (who: string, from: string, to: string | { near: string; gap?: number }): Action => ({ t: "fork", actions: [{ t: "enter", who, from, to }] });
const walk = (who: string, to: string | { near: string; gap?: number }): Action => ({ t: "fork", actions: [{ t: "walk", who, to }] });
const sit = (who: string, spot: string): Action => ({ t: "fork", actions: [{ t: "sit", who, spot }] });
const count = (who: string): Action => ({ t: "fork", actions: [{ t: "use", who, kind: "count" }] });
const give = (from: string, to: string, prop: "paper" | "money" | "phone", by: "giver" | "receiver" | "none" = "giver"): Action => ({ t: "give", from, to, prop, by });
const giveBg = (from: string, to: string, prop: "paper" | "money" | "phone", by: "giver" | "receiver" | "none" = "giver"): Action => ({ t: "fork", actions: [give(from, to, prop, by)] });

const role = (id: string, arch: string, spot: string, extra: Partial<RoleSlot> = {}): RoleSlot => ({ id, pool: [arch], spot, ...extra });

export type Ambience = "rain-shop" | "day-shop" | "mela-day" | "mela-night" | "bus-night" | "home-eve" | "home-night" | "street" | "yard" | "memory-shop" | "eve-shop";

export interface Chapter {
  id: string;
  label: string;
  scene: SceneId;
  amb: Ambience;
  roles: RoleSlot[];
  beats: Action[];
}

export const CHAPTERS: Chapter[] = [
  // ───────────────────────── 1 · the rainy morning (hook) ─────────────────────────
  {
    id: "hook",
    label: "বর্ষার সকাল",
    scene: "shop-rain",
    amb: "rain-shop",
    roles: [role("kader", "kaderOld", "counter", { props: ["cup"] }), role("naim", "naimYoung", "front", { hidden: true, props: ["money"] })],
    beats: [
      par(N("পনেরো বছর আগে গ্রামের বৈশাখী মেলা থেকে আমার পাঁচ বছরের ছেলেটা হারাইয়া গেছিল।"), look("kader", "cashbox", 110), emote("kader", "sad")),
      par(N("এত বছর পর এক বর্ষার সকালে একটা যুবক আমার দোকানে এসে কাজ চাইল।"), enter("naim", "right", "front"), emote("kader", "neutral")),
      par(N("তারে প্রথম দেখায় চিনতে পারি নাই।"), react("kader", "tilt", 40), look("kader", "naim", 60)),
      par(N("কিন্তু কয়েন গুনতে গিয়া যখন সে টেবিলে দুইবার টোকা দিল,"), count("naim")),
      par(N("আমার হাতের চায়ের কাপটা কেঁপে উঠল।"), emote("kader", "surprised"), react("kader", "startle", 22), seq(wait(14), react("kader", "gasp", 26))),
      par(N("এই দুইবার টোকা দেওয়ার অভ্যাসটা আমার ছেলেকে আমি নিজেই শিখাইছিলাম।"), emote("kader", "teary"), look("kader", "cashbox", 80), react("kader", "sigh", 40)),
    ],
  },
  // ───────────────────────── 2 · who we are ─────────────────────────
  {
    id: "family",
    label: "কাদেরের সংসার",
    scene: "shop-day",
    amb: "day-shop",
    roles: [
      role("kader", "kaderYoung", "counter"),
      role("rahima", "rahimaYoung", "front", { hidden: true }),
      role("naim", "naimChild", "front2", { hidden: true }),
    ],
    beats: [
      par(N("আমার নাম কাদের।"), emote("kader", "happy")),
      par(N("বাজারের মাথায় ছোট্ট একটা মুদি দোকান আছে।"), look("kader", "sign", 70), react("kader", "nod", 30)),
      par(N("স্ত্রী রহিমা আর একমাত্র ছেলে নাঈমরে নিয়া আমার সংসার ছিল।"), enter("rahima", "right", "front"), seq(wait(26), enter("naim", "right", { near: "rahima", gap: 170 })), emote("rahima", "happy"), emote("naim", "joy")),
      par(N("নাঈম যখন পাঁচ বছরের, তখন পাশের মাঠে বৈশাখী মেলা বসছিল।"), walk("naim", "front2"), look("kader", "naim", 50), emote("kader", "happy")),
    ],
  },
  // ───────────────────────── 3 · the fair, midday ─────────────────────────
  {
    id: "mela",
    label: "বৈশাখী মেলা",
    scene: "mela-day",
    amb: "mela-day",
    roles: [
      role("kader", "kaderYoung", "wheel"),
      role("friend", "uncle", "far"),
      role("toyman", "vegseller", "toy"),
      role("rahima", "rahimaYoung", "gate", { hidden: true }),
      role("naim", "naimChild", "gate", { hidden: true, props: ["balloon"] }),
    ],
    beats: [
      par(N("সেদিন ছেলের হাতে একটা লাল বেলুন ছিল।"), enter("rahima", "left", "gate"), seq(wait(24), enter("naim", "left", { near: "rahima", gap: 130 })), emote("naim", "joy")),
      par(N("রহিমা তার হাত ধরে হাঁটতেছিল।"), walk("rahima", "mid2"), walk("naim", { near: "rahima", gap: 110 })),
      par(N("আমি একটু দূরে দাঁড়াইয়া পরিচিত এক লোকের সঙ্গে কথা বলতে গেছিলাম।"), walk("kader", { near: "friend", gap: 200 }), emote("kader", "happy"), emote("friend", "happy")),
      par(N("এর মধ্যে নাগরদোলার পাশে ঢাকের শব্দ হইতেই নাঈম হাত ছাড়াইয়া খেলনার দোকানের দিকে দৌড় দিল।"), look("naim", "wheel", 36), emote("naim", "surprised"), react("naim", "startle", 16), seq(wait(26), emote("naim", "joy")), dash("naim", 40, { near: "toyman", gap: 150 }, "right-back", 2.8), seq(wait(150), look("rahima", "toy", 50))),
      par(N("রহিমা ভাবছিল, সে হয়তো আমার কাছে গেছে।"), look("rahima", "kader", 80), emote("rahima", "neutral"), react("rahima", "tilt", 40)),
      par(N("আমি ভাবছিলাম, মায়ের সঙ্গেই আছে।"), look("kader", "rahima", 70), emote("kader", "happy")),
      par(N("কিছুক্ষণ পর দুইজনের চোখাচোখি হইতেই বুঝলাম, নাঈম আমাদের কারও কাছেই নাই।"), walk("kader", { near: "rahima", gap: 260 }), emote("kader", "worried"), emote("rahima", "worried"), seq(wait(40), emote("kader", "surprised"), react("kader", "gasp", 24), wait(12), emote("rahima", "surprised"), react("rahima", "gasp", 24)), seq(wait(96), react("kader", "shake", 40), emote("kader", "nervous"), wait(14), react("rahima", "tilt", 40), emote("rahima", "nervous"))),
    ],
  },
  // ───────────────────────── 4 · the night of the fair ─────────────────────────
  {
    id: "search",
    label: "মেলার রাত",
    scene: "mela-night",
    amb: "mela-night",
    roles: [
      role("kader", "kaderYoung", "mid2"),
      role("vendor", "vegseller", "toy"),
      role("police", "policeman", "far", { hidden: true }),
      role("rahima", "rahimaYoung", "gate", { hidden: true }),
    ],
    beats: [
      par(N("প্রথমে ভাবছিলাম, হয়তো আশপাশেই খেলতেছে।"), emote("kader", "worried"), look("kader", "toy", 60)),
      par(N("পুরো মেলা খুঁজলাম।"), walk("kader", "wheel")),
      par(N("দোকানদারদের জিজ্ঞেস করলাম।"), walk("kader", { near: "vendor", gap: 240 }), seq(wait(60), react("vendor", "shake", 40))),
      par(N("মাইকে নাম ঘোষণা হইল।"), look("kader", "mic", 70), look("vendor", "mic", 70)),
      par(N("পুলিশ আইল।"), enter("police", "right", { near: "kader", gap: 210 })),
      par(N("রাত বাড়তে লাগল, মেলার দোকানপাটও বন্ধ হইতে শুরু করল।"), walk("police", "far"), emote("kader", "tired"), enter("rahima", "left", "gate")),
      par(N("কিন্তু আমার ছেলের কোনো খোঁজ মিলল না।"), emote("kader", "sad"), sit("rahima", "bench-L"), seq(wait(30), emote("rahima", "teary"))),
      par(N("রহিমা রাস্তার পাশে বসে শুধু একটা কথাই বলতেছিল,"), look("kader", "rahima", 80), weep("rahima", 120, "wipe")),
      S("rahima", "kader", "কাদের, আমার ছেলেটারে ফিরায়া দাও।", { emo: "cry", g: "open" }),
      par(N("সেই রাতে আমি তারে কোনো সান্ত্বনা দিতে পারি নাই।"), walk("kader", "bench-R"), emote("kader", "sad"), weep("rahima", 130, "cover")),
      par(N("নিজেরেও পারি নাই।"), sit("kader", "bench-R"), react("kader", "sigh", 40), emote("kader", "teary"), seq(wait(30), weep("kader", 80, "wipe", "teary"))),
    ],
  },
  // ───────────────────────── 5 · showing the photograph ─────────────────────────
  {
    id: "photo",
    label: "খোঁজাখুঁজি",
    scene: "street",
    amb: "street",
    roles: [
      role("kader", "kaderYoung", "near-R", { hidden: true, props: ["paper"] }),
      role("p1", "officeman", "near-R"),
    ],
    beats: [
      par(N("এরপর শুরু হইল খোঁজাখুঁজি।"), enter("kader", "right", { near: "p1", gap: 260 }), emote("kader", "worried")),
      par(
        N("কত থানায় গেছি, কত মানুষের হাতে ছেলের ছবি দিছি, তার হিসাব নাই।"),
        seq(give("kader", "p1", "paper"), react("p1", "shake", 40), wait(16), give("p1", "kader", "paper"), emote("kader", "teary"), react("kader", "sigh", 50)),
      ),
    ],
  },
  // ───────────────────────── 6 · the wrong boy ─────────────────────────
  {
    id: "busstand",
    label: "বাসস্ট্যান্ড",
    scene: "bus-stand",
    amb: "bus-night",
    roles: [
      role("kader", "kaderYoung", "lamp", { hidden: true }),
      role("stray", "strayBoy", "bench-L"),
      role("police", "policeman", "bench-R"),
    ],
    beats: [
      par(N("একদিন খবর আইল, পাশের জেলার বাসস্ট্যান্ডে একটা ছোট ছেলে পাওয়া গেছে।"), look("police", "stray", 80), emote("stray", "tired")),
      par(N("আমি আর দেরি করি নাই।"), emote("stray", "sad"), react("stray", "sigh", 30)),
      par(N("রাতেই রওনা দিলাম।"), enter("kader", "left", { near: "stray", gap: 260 }), emote("kader", "nervous")),
      par(N("গিয়া দেখি, ছেলেটা অন্য কারও সন্তান।"), look("kader", "stray", 90), seq(wait(30), emote("kader", "teary"), react("kader", "sigh", 50)), look("stray", "kader", 60)),
    ],
  },
  // ───────────────────────── 7 · "don't stop searching" ─────────────────────────
  {
    id: "promise",
    label: "রহিমার কথা",
    scene: "home-eve",
    amb: "home-eve",
    roles: [role("rahima", "rahimaYoung", "door-step"), role("kader", "kaderYoung", "yard-right", { hidden: true })],
    beats: [
      par(N("ফিরে আসার সময় রহিমা আমার দিকে তাকাইয়া বলছিল,"), enter("kader", "right", "yard-center"), look("rahima", "kader", 70), emote("kader", "tired"), emote("rahima", "teary")),
      par(S("rahima", "kader", "যতদিন বাঁচি, খোঁজা বন্ধ কইরো না।", { emo: "teary", emo2: "restrained-anger", mix: 0.3, g: "chest" }), react("kader", "nod", 40)),
    ],
  },
  // ───────────────────────── 8 · years pass ─────────────────────────
  {
    id: "years",
    label: "বছর গড়াইল",
    scene: "shop-day",
    amb: "day-shop",
    roles: [role("kader", "kaderOld", "counter"), role("neighbor", "uncle", "street", { hidden: true })],
    beats: [
      par(N("বছর গড়াইতে লাগল।"), look("kader", "cashbox", 60), emote("kader", "tired")),
      par(N("মানুষজন একসময় বলা শুরু করল,"), enter("neighbor", "right", "front")),
      S("neighbor", "kader", "কাদের, আর কত খুঁজবা? পনেরো বছর হইতে চলল। হয়তো আর ফিরব না।", { emo: "worried", g: "shrug" }),
      par(N("কিন্তু বাপের মন কি আর এত সহজে আশা ছাড়তে পারে?"), emote("kader", "restrained-anger"), react("kader", "shake", 40)),
      par(N("দোকানের ক্যাশবাক্সে নাঈমের একটা ছোট ছবি রাখতাম।"), look("kader", "cashbox", 80), walk("neighbor", "street")),
      par(N("প্রতিদিন দোকান খোলার আগে ছবিটার দিকে একবার তাকাইতাম।"), emote("kader", "teary"), react("kader", "sigh", 40)),
    ],
  },
  // ───────────────────────── 9 · the memory: two taps ─────────────────────────
  {
    id: "memory",
    label: "দুই টোকার গল্প",
    scene: "shop-memory",
    amb: "memory-shop",
    roles: [role("kader", "kaderYoung", "counter"), role("naim", "naimChild", "front", { props: ["money"] })],
    beats: [
      par(N("নাঈম ছোটবেলায় আমার দোকানে বসে টাকা গুনতে খুব পছন্দ করত।"), emote("naim", "joy"), emote("kader", "happy"), look("kader", "naim", 60)),
      par(N("কয়েন হাতে নিলেই আগে টেবিলে দুইবার টোকা দিত, তারপর গুনত।"), count("naim")),
      par(N("একদিন জিজ্ঞেস করছিলাম,"), look("kader", "naim", 50), react("kader", "tilt", 30)),
      S("kader", "naim", "এই দুই টোকা দিস ক্যান?", { emo: "happy", g: "open" }),
      par(N("সে হাসতে হাসতে বলছিল,"), emote("naim", "laugh")),
      S("naim", "kader", "টাকা ঘুমায় থাকে আব্বা। টোকা দিলে জাইগা ওঠে!", { emo: "joy", g: "explain" }),
      par(N("আমি মজা কইরা বলছিলাম,"), react("kader", "laugh", 30)),
      S("kader", "naim", "তাইলে সব টাকা গোনার আগে জাগায়া নিবি।", { emo: "laugh", g: "point" }),
      par(N("সেই থেকে অভ্যাসটা তার মধ্যে রয়ে গেছিল।"), count("naim"), emote("kader", "happy")),
    ],
  },
  // ───────────────────────── 10 · fifteen years later ─────────────────────────
  {
    id: "arrival",
    label: "পনেরো বছর পর",
    scene: "shop-rain",
    amb: "rain-shop",
    roles: [role("kader", "kaderOld", "counter", { props: ["cup"] }), role("naim", "naimYoung", "front", { hidden: true })],
    beats: [
      par(N("পনেরো বছর পর এক বর্ষার সকালে দোকানে একটা লম্বা, শুকনা যুবক আইল।"), enter("naim", "right", "front"), react("kader", "tilt", 40)),
      par(N("গায়ে পুরনো শার্ট, কাঁধে একটা ব্যাগ।"), look("kader", "naim", 90), emote("naim", "nervous")),
      par(N("সে বলল,"), emote("naim", "shy")),
      S("naim", "kader", "চাচা, দোকানে কোনো কাজ আছে? মাল ওঠানো, ঝাড়ু দেওয়া, হিসাব করা সব পারি।", { emo: "nervous", emo2: "happy", mix: 0.3, g: "open" }),
      par(N("আমি জিজ্ঞেস করলাম,"), emote("kader", "neutral")),
      S("kader", "naim", "বাড়ি কই তোমার?", { emo: "neutral", g: "talk" }),
      par(N("সে বলল,"), emote("naim", "tired")),
      S("naim", "kader", "এখন পাশের শহরে থাকি। ছোটবেলায় এক বাসস্ট্যান্ডে আমারে পাওয়া গেছিল।", { emo: "tired", g: "talk" }),
      S("naim", "kader", "এক নিঃসন্তান দম্পতি আমারে মানুষ করছে। আমার পালক আব্বা দুই বছর আগে মারা গেছেন।", { emo: "teary", g: "rest" }),
      S("naim", "kader", "পালক মা অসুস্থ। এখন তার চিকিৎসার খরচ চালানোর জন্য কাজ খুঁজতেছি।", { emo: "worried", g: "open" }),
      par(N("কথাগুলো শুনে তার প্রতি মায়া জন্মাইল।"), emote("kader", "teary"), react("kader", "sigh", 40)),
      par(N("আমি বললাম,"), emote("kader", "neutral")),
      S("kader", "naim", "কাজ করতে পারবা তো?", { emo: "happy", g: "open" }),
      par(N("সে হাসল। বলল,"), emote("naim", "happy")),
      S("naim", "kader", "চেষ্টা করলে সব পারমু চাচা।", { emo: "happy", g: "chest" }),
      par(N("আমি তারে দোকানের কাজে রাখলাম।"), react("kader", "nod", 40), walk("naim", "counter2")),
    ],
  },
  // ───────────────────────── 11 · the noon coins + the scar ─────────────────────────
  {
    id: "scar",
    label: "দুপুরের পয়সা",
    scene: "shop-day",
    amb: "day-shop",
    roles: [role("kader", "kaderOld", "counter"), role("naim", "naimYoung", "counter2", { props: ["money"] })],
    beats: [
      par(N("দুপুরে কিছু খুচরা পয়সা গুনতে দিলাম।"), look("kader", "naim", 60), emote("naim", "neutral")),
      par(N("আর তখনই সে টেবিলে টক টক করে দুইবার টোকা দিল।"), count("naim")),
      par(N("আমার বুকের ভেতরটা কেমন জানি কেঁপে উঠল।"), emote("kader", "surprised"), react("kader", "gasp", 30)),
      par(N("আমি জিজ্ঞেস করলাম,"), emote("kader", "nervous")),
      S("kader", "naim", "এইভাবে টাকা গুনো ক্যান?", { emo: "nervous", g: "talk" }),
      par(N("সে হেসে বলল,"), emote("naim", "laugh")),
      S("naim", "kader", "জানি না চাচা। ছোটবেলা থেইকাই এমন করি।", { emo: "happy", g: "scratch" }),
      par(N("আমি কিছুক্ষণ তার মুখের দিকে তাকাইয়া রইলাম।"), look("kader", "naim", 130), emote("kader", "suspicious")),
      par(N("তারপর জিজ্ঞেস করলাম,"), emote("kader", "nervous")),
      S("kader", "naim", "তোমার ডান কানের পেছনে এই বাঁকা দাগটা কিসের?", { emo: "nervous", g: "point" }),
      par(N("সে বলল,"), react("naim", "tilt", 30)),
      S("naim", "kader", "পালক আব্বা বলতেন, ছোটবেলায় নাকি পড়ে গিয়া কেটে গেছিল।", { emo: "neutral", g: "scratch" }),
      S("naim", "kader", "আমারে যখন বাসস্ট্যান্ডে পাওয়া গেছিল, তখনও দাগটা ছিল।", { emo: "neutral", g: "talk" }),
      par(N("এইবার আমার বুকটা ধড়ফড় করতে লাগল।"), emote("kader", "nervous"), react("kader", "gasp", 30)),
      par(N("নাঈমও ছোটবেলায় কাঠের টুল থেকে পড়ে ওই জায়গায় কেটে গেছিল।"), look("kader", "cashbox", 80), emote("kader", "teary")),
      par(N("আমি নিজ হাতে তার ক্ষত ধুইয়া ওষুধ লাগাইছিলাম।"), look("kader", "naim", 90)),
      par(N("তবু নিজেকে সামলাইয়া রাখলাম।"), emote("kader", "forced-smile"), react("kader", "nod", 30)),
      par(N("শুধু অভ্যাস আর একটা দাগ দেইখা কাউরে নিজের সন্তান বলা যায় না।"), react("kader", "shake", 40), emote("kader", "worried")),
    ],
  },
  // ───────────────────────── 12 · telling Rahima ─────────────────────────
  {
    id: "tell",
    label: "সন্ধ্যার ঘর",
    scene: "home-night",
    amb: "home-night",
    roles: [role("rahima", "rahimaOld", "cot-edge"), role("kader", "kaderOld", "by-door", { hidden: true })],
    beats: [
      par(N("সন্ধ্যায় বাড়ি গিয়া রহিমারে সব খুলে বললাম।"), enter("kader", "door", { near: "rahima", gap: 250 }), look("rahima", "kader", 80)),
      par(N("সব শুনে সে কিছুক্ষণ চুপ কইরা রইল।"), emote("kader", "worried"), emote("rahima", "surprised"), react("rahima", "gasp", 30)),
      par(N("তারপর বলল,"), emote("rahima", "teary")),
      S("rahima", "kader", "কাল আমারে দোকানে নিয়া যাইবা।", { emo: "teary", emo2: "relieved", mix: 0.3, g: "chest" }),
    ],
  },
  // ───────────────────────── 13 · the lullaby ─────────────────────────
  {
    id: "lullaby",
    label: "ঘুমপাড়ানি ছড়া",
    scene: "shop-day",
    amb: "day-shop",
    roles: [role("kader", "kaderOld", "counter"), role("naim", "naimYoung", "counter2"), role("rahima", "rahimaOld", "street", { hidden: true })],
    beats: [
      par(N("পরদিন রহিমা দোকানে আইল।"), enter("rahima", "right", "front"), look("naim", "rahima", 60)),
      par(N("ছেলেটারে দূর থেকে দেখেই তার চোখ ভিজে উঠল।"), look("rahima", "naim", 120), emote("rahima", "teary"), react("rahima", "slowblink", 20)),
      par(N("তবু সে নিজের আবেগ সামলাইয়া কাছে গিয়া বসলো।"), sit("rahima", "bench-L"), emote("rahima", "teary"), seq(wait(60), react("rahima", "nod", 30))),
      par(N("জিজ্ঞেস করল,"), walk("naim", "bench-front"), look("rahima", "naim", 60)),
      S("rahima", "naim", "বাবা, ছোটবেলায় তোমারে ঘুম পাড়াইতে তোমার মা একটা ছড়া বলত, এমন কিছু মনে আছে?", { emo: "worried", emo2: "happy", mix: 0.3, g: "open" }),
      par(N("ছেলেটা বলল,"), react("naim", "tilt", 40)),
      S("naim", "rahima", "পুরা মনে নাই। তবে একটা সুর মনে আছে। কেউ গাইলে বুকের ভিতর কেমন জানি লাগে।", { emo: "shy", g: "chest" }),
      par(N("রহিমা কাঁপা গলায় আস্তে আস্তে সেই পুরনো ঘুমপাড়ানি ছড়াটা গাইতে শুরু করল।"), emote("rahima", "teary"), look("kader", "rahima", 100), emote("kader", "teary")),
      S("rahima", "naim", "চাঁদের আলো জানালাতে, ঘুমাইয়া পড় আমার সাথে...", { emo: "teary", emo2: "relieved", mix: 0.35, g: "rest" }),
      par(N("ছেলেটা চুপ কইরা শুনতেছিল।"), look("naim", "rahima", 100), emote("naim", "teary"), react("naim", "slowblink", 22)),
      par(N("তারপর অজান্তেই ছড়ার পরের লাইনটা বলে উঠল।"), react("naim", "tilt", 40)),
      S("naim", "rahima", "ভোরের পাখি ডাকলে আমায় জাগাইও...", { emo: "teary", emo2: "surprised", mix: 0.3, g: "rest" }),
      par(N("রহিমা আর নিজেকে ধরে রাখতে পারল না।"), react("rahima", "sigh", 30), weep("rahima", 120, "wipe"), emote("kader", "teary")),
      par(N("চোখের পানি মুছতে মুছতে মুখ ঢাইকা কাঁদতে লাগল।"), react("kader", "sigh", 40), weep("rahima", 200, "wipe"), seq(wait(110), weep("rahima", 100, "cover"))),
      par(N("ছেলেটা অবাক হইয়া জিজ্ঞেস করল,"), emote("naim", "surprised"), react("naim", "gasp", 24)),
      S("naim", "kader", "চাচা, আপনারা কাঁদতেছেন ক্যান? কী হইছে?", { emo: "worried", emo2: "teary", mix: 0.3, g: "open" }),
      par(N("আমি তার সামনে বসে বললাম,"), sit("kader", "bench-R"), emote("kader", "teary")),
      S("kader", "naim", "বাবা, তোমারে একটা কথা কই। পনেরো বছর আগে আমাদের একটা পাঁচ বছরের ছেলে হারাইয়া গেছিল।", { emo: "teary", g: "open" }),
      S("kader", "naim", "তার ডান কানের পেছনেও এমন দাগ ছিল।", { emo: "teary", g: "talk" }),
      S("kader", "naim", "আর টাকাও তোমার মতো দুইবার টোকা দিয়া গুনত।", { emo: "teary", emo2: "happy", mix: 0.3, g: "chest" }),
      par(N("ছেলেটা কিছুক্ষণ আমার দিকে তাকাইয়া রইল।"), look("naim", "kader", 110), emote("naim", "disbelief")),
      par(N("তারপর বলল,"), emote("naim", "worried")),
      S("naim", "kader", "কিন্তু আমার তো মা-বাপ আছে। যারা আমারে এতদিন মানুষ করছে।", { emo: "worried", emo2: "teary", mix: 0.4, g: "fold" }),
      par(N("আমি তার হাতটা ধরলাম।"), walk("naim", { near: "kader", gap: 250 }), react("kader", "leanin", 50)),
      par(N("কইলাম,"), emote("kader", "teary"), emote("rahima", "teary")),
      S("kader", "naim", "আমরা বলতেছি না তারা তোমার মা-বাপ না। তারা তোমারে আগলাইয়া মানুষ করছে।", { emo: "teary", g: "open" }),
      S("kader", "naim", "আমরা শুধু জানতে চাই, তুমি আমাদের হারানো ছেলেটা কি না।", { emo: "teary", emo2: "happy", mix: 0.2, g: "chest" }),
      par(N("ছেলেটা সেদিন আর কিছু কয় নাই।"), emote("naim", "teary"), react("naim", "sigh", 40), emote("rahima", "teary")),
    ],
  },
  // ───────────────────────── 14 · the DNA test ─────────────────────────
  {
    id: "dna",
    label: "পরীক্ষা",
    scene: "street",
    amb: "street",
    roles: [
      role("naim", "naimYoung", "near-L", { hidden: true, props: ["paper"] }),
      role("kader", "kaderOld", "near-L", { hidden: true }),
      role("rahima", "rahimaOld", "near-L", { hidden: true }),
    ],
    beats: [
      par(N("কয়েক দিন পর সে নিজের ইচ্ছায় রাজি হইল।"), enter("naim", "left", "near-L"), react("naim", "nod", 40)),
      par(N("আমরা তার পুরনো কাগজপত্র, নিজের কাছে রাখা ছেলের ছবি আর থানায় করা হারানোর ডায়েরির তথ্য মিলাইলাম।"), enter("kader", "left", { near: "naim", gap: 210 }), seq(wait(40), enter("rahima", "left", { near: "kader", gap: 200 })), seq(wait(150), giveBg("naim", "kader", "paper"))),
      par(N("তারপর শহরে গিয়া DNA পরীক্ষা করাইলাম।"), walk("naim", "near-R"), seq(wait(20), walk("kader", { near: "naim", gap: 200 })), seq(wait(40), walk("rahima", { near: "kader", gap: 200 }))),
      par(N("রিপোর্ট আসতে কয়েক সপ্তাহ লাগল।"), emote("rahima", "worried"), emote("kader", "nervous"), react("kader", "sigh", 40)),
    ],
  },
  // ───────────────────────── 15 · the weeks of waiting ─────────────────────────
  {
    id: "waiting",
    label: "অপেক্ষার রাত",
    scene: "home-night",
    amb: "home-night",
    roles: [role("rahima", "rahimaOld", "cot-edge"), role("kader", "kaderOld", "mid")],
    beats: [
      par(N("এই কয়েক সপ্তাহ রহিমার ঘুম ঠিকমতো হইত না।"), emote("rahima", "tired"), react("rahima", "sigh", 40), seq(wait(60), emote("rahima", "teary"))),
      par(N("প্রতিদিন আমারে জিজ্ঞেস করত,"), look("rahima", "kader", 70)),
      S("rahima", "kader", "কাদের, রিপোর্টে যদি না মিলে?", { emo: "worried", g: "fidget" }),
      par(N("আমি বলতাম,"), walk("kader", { near: "rahima", gap: 200 }), emote("kader", "neutral")),
      S("kader", "rahima", "তাইলে আবার আগের মতো খুঁজমু। কিন্তু এইবার অন্তত একটা আশার মুখ দেখছি।", { emo: "relieved", emo2: "worried", mix: 0.25, g: "open" }),
    ],
  },
  // ───────────────────────── 16 · the report ─────────────────────────
  {
    id: "report",
    label: "রিপোর্ট",
    scene: "courtyard",
    amb: "yard",
    roles: [
      role("rahima", "rahimaOld", "pidi", { props: ["paper"] }),
      role("kader", "kaderOld", "yard-center"),
      role("naim", "naimYoung", "yard-right", { hidden: true }),
    ],
    beats: [
      par(N("শেষমেশ রিপোর্ট আইল।"), enter("naim", "right", { near: "kader", gap: 260 }), look("kader", "rahima", 50)),
      par(N("আমাদের অনুমান সত্যি হইল।"), emote("kader", "surprised"), react("kader", "gasp", 30)),
      par(N("ছেলেটা আমাদেরই নাঈম।"), emote("kader", "teary-joy"), emote("rahima", "teary-joy"), react("rahima", "gasp", 30)),
      par(N("রহিমা রিপোর্টটা বুকে চেপে অনেকক্ষণ কাঁদল।"), react("rahima", "sigh", 30), weep("rahima", 190, "sob"), emote("kader", "teary-joy")),
      par(N("আমি ছেলের সামনে দাঁড়াইয়া শুধু বললাম,"), walk("kader", { near: "naim", gap: 150 })),
      S("kader", "naim", "বাবা, তোরে এতদিন পর পাইছি।", { emo: "teary-joy", g: "chest" }),
      par(N("কিন্তু নাঈমের চোখেও পানি থাকলেও তার মুখে আনন্দের পাশাপাশি একটা চিন্তা দেখা গেল।"), emote("naim", "teary"), react("naim", "sigh", 40), seq(wait(70), emote("naim", "worried"))),
      par(N("সে আস্তে কইল,"), look("naim", "kader", 60)),
      S("naim", "kader", "আমি যাদের বাবা-মা বলে জানছি, তারা আমারে নিজের সন্তানের মতো মানুষ করছে। এখন আমি আপনাদের কাছে আসলে পালক মায়ের কী হইব?", { emo: "worried", emo2: "teary", mix: 0.4, g: "open" }),
      S("naim", "kader", "উনি তো এখন অসুস্থ। আমি উনারে একা ছাড়তে পারমু না।", { emo: "cry", g: "chest" }),
      par(N("আমি তার মাথায় হাত রাখলাম।"), walk("kader", { near: "naim", gap: 105 }), emote("kader", "teary"), emote("naim", "teary")),
      par(N("কইলাম,"), emote("kader", "teary-joy")),
      S("kader", "naim", "তুই কারও কাছে ঋণী হইয়া থাকিস না, বাবা। যারা তোকে মানুষ করছে, তাদের ভুলে যাস না।", { emo: "teary-joy", g: "open" }),
      S("kader", "naim", "আমরা তোকে আবার পাইছি, কারও কাছ থেইকা কেড়ে নিতে চাই না।", { emo: "teary-joy", g: "chest" }),
    ],
  },
  // ───────────────────────── 17 · the phone call ─────────────────────────
  {
    id: "call",
    label: "দুই মা",
    scene: "courtyard",
    amb: "yard",
    roles: [
      role("rahima", "rahimaOld", "pidi"),
      role("kader", "kaderOld", "yard-right"),
      role("naim", "naimYoung", "yard-center", { props: ["phone"] }),
    ],
    beats: [
      par(N("সেদিনই নাঈম তার পালক মায়ের সঙ্গে ফোনে কথা বলল।"), walk("naim", { near: "rahima", gap: 210 }), emote("naim", "teary"), look("kader", "naim", 100)),
      par(N("রহিমাও কথা বলল।"), giveBg("naim", "rahima", "phone", "receiver"), emote("rahima", "teary"), look("rahima", "naim", 60)),
      par(N("দুইজন নারী অনেকক্ষণ কাঁদলেন।"), react("rahima", "sigh", 40), weep("rahima", 170, "wipe"), seq(wait(20), weep("naim", 140, "wipe", "teary")), seq(wait(40), emote("kader", "teary"))),
      par(N("একজন জন্ম দিছিলেন, আরেকজন বুক দিয়া আগলাইয়া মানুষ করেছিলেন।"), emote("rahima", "teary-joy"), emote("naim", "teary-joy"), emote("kader", "teary")),
    ],
  },
  // ───────────────────────── 18 · months later ─────────────────────────
  {
    id: "after",
    label: "কয়েক মাস পর",
    scene: "shop-day",
    amb: "day-shop",
    roles: [
      role("kader", "kaderOld", "counter"),
      role("naim", "naimYoung", "counter2", { props: ["money"] }),
      role("rahima", "rahimaOld", "street", { hidden: true, props: ["money"] }),
    ],
    beats: [
      par(N("কয়েক মাস পর নাঈম আমার দোকানে নিয়মিত কাজ শুরু করল।"), emote("kader", "happy"), emote("naim", "happy"), look("kader", "naim", 70)),
      par(N("ছুটির দিনে সে পালক মায়ের কাছে যায়।"), walk("naim", "street"), emote("naim", "happy")),
      par(N("রহিমাও তার খোঁজ নেয়, ওষুধের টাকা পাঠায়।"), enter("rahima", "right", "front"), walk("naim", "front2"), seq(wait(60), giveBg("rahima", "naim", "money"))),
      par(N("ধীরে ধীরে দুই পরিবারের মধ্যে সম্পর্ক তৈরি হইল।"), emote("rahima", "happy"), emote("naim", "happy"), react("rahima", "nod", 40)),
      par(N("এখন দোকানের ক্যাশবাক্সে নাঈমের ছোটবেলার ছবির পাশে তার বর্তমানের একটা ছবিও রাখা আছে।"), look("kader", "cashbox", 120), emote("kader", "relieved")),
      par(N("মাঝে মাঝে সে পয়সা গুনতে গিয়া এখনো টেবিলে দুইবার টোকা দেয়।"), walk("naim", "counter2"), seq(wait(40), count("naim"))),
      par(N("আমি তাকাইয়া মুচকি হাসি।"), look("kader", "naim", 90), emote("kader", "happy"), react("kader", "nod", 40)),
    ],
  },
  // ───────────────────────── 19 · the closing reflection ─────────────────────────
  {
    id: "ending",
    label: "ফিরে আসা",
    scene: "shop-eve",
    amb: "eve-shop",
    roles: [
      role("kader", "kaderOld", "counter"),
      role("naim", "naimYoung", "counter2", { props: ["money"] }),
      role("rahima", "rahimaOld", "bench-R"),
    ],
    beats: [
      par(N("পনেরো বছর আগে মেলার ভিড়ে আমি ছেলের হাত হারাইছিলাম।"), look("kader", "cashbox", 120), emote("kader", "teary")),
      par(N("এত বছর পর বুঝলাম, সন্তানকে ফিরে পাওয়া মানে শুধু তাকে নিজের ঘরে ফিরাইয়া আনা না।"), emote("kader", "neutral"), look("kader", "sky", 100)),
      par(N("তার জীবনের যে মানুষগুলো তাকে বাঁচাইয়া রাখছে, তাদের ভালোবাসা আর সম্মানটুকুও বুঝতে হয়।"), react("kader", "nod", 50), emote("kader", "relieved")),
      par(N("আমার ছেলে ফিরে আইছে।"), look("kader", "naim", 80), emote("kader", "joy")),
      par(N("তার জীবনে এখন দুইটা পরিবার, দুইজন মা-বাবার ভালোবাসা।"), look("rahima", "naim", 100), emote("rahima", "teary-joy"), emote("naim", "happy")),
      par(N("আর আমার কাছে ওই দুইটা টোকা এখনো সবচেয়ে মধুর শব্দ।"), count("naim"), emote("kader", "happy")),
      par(N("কারণ ওই শব্দটাই আমাকে পনেরো বছর পর আমার ছেলের কাছে ফিরাইয়া দিছে।"), look("kader", "naim", 160), emote("kader", "joy"), emote("rahima", "joy")),
    ],
  },
];

export const story = (c: Chapter): Story => ({
  key: "ch-" + c.id,
  title: c.label,
  en: c.label,
  scene: c.scene,
  logline: c.label,
  roles: c.roles,
  beats: c.beats,
});

/** narrated sentences + quoted lines in the exact order the compiler consumes audio cues */
export function itemsOf(beats: Action[]): { kind: "narrate" | "say"; text: string }[] {
  const out: { kind: "narrate" | "say"; text: string }[] = [];
  const walkA = (a: Action) => {
    if (a.t === "narrate") out.push({ kind: "narrate", text: a.text });
    else if (a.t === "say") out.push({ kind: "say", text: a.text });
    else if (a.t === "par" || a.t === "seq") a.actions.forEach(walkA);
  };
  beats.forEach(walkA);
  return out;
}

export const ALL_ITEMS = CHAPTERS.flatMap((c) => itemsOf(c.beats).map((it) => ({ ...it, chapter: c.id })));
