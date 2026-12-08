// The five YouTube thumbnails for "দুইটা টোকা".
// `chapter` + `frame` (local frame inside that chapter) pick the exact still of the film that is used as the picture.
// Text always sits in the bottom-left ground strip, so it never covers a character's face.
export interface ThumbSpec {
  id: string;
  chapter: string;
  frame: number;
  line1: string;
  line2: string;
  badge: string;
  badgeTone?: "red" | "blue" | "green" | "purple";
  /** a small kicker line above the title (optional) */
  align?: "left" | "right";
}

export const THUMBS: ThumbSpec[] = [
  { id: "thumb-1-mela", chapter: "mela", frame: 640, line1: "মেলায় হারালো", line2: "পাঁচ বছরের ছেলে", badge: "পুরা গল্প", badgeTone: "red" },
  { id: "thumb-2-raat", chapter: "search", frame: 675, line1: "রাত বাড়ল, তবুও", line2: "ছেলের খোঁজ নাই", badge: "হৃদয়বিদারক", badgeTone: "purple" },
  { id: "thumb-3-toka", chapter: "hook", frame: 300, line1: "দুইটা টোকা", line2: "চিনে ফেলল বাবা", badge: "১৫ বছর পর", badgeTone: "blue" },
  { id: "thumb-4-bus", chapter: "busstand", frame: 240, line1: "গিয়া দেখি,", line2: "অন্য কারও ছেলে", badge: "সত্য ঘটনা", badgeTone: "green", align: "right" },
  { id: "thumb-5-end", chapter: "ending", frame: 520, line1: "সবচেয়ে মধুর শব্দ", line2: "ওই দুইটা টোকা", badge: "পুরা গল্প", badgeTone: "red" },
];
