// compile every chapter against real cues and print engine issues + sync drift (cheap, no rendering)
import { validate } from "../src/engine/validate";
import { buildChapters, FPS } from "../src/film/chapters";
for (const b of buildChapters()) {
  const r = validate(b.tl);
  const errs = b.tl.issues.filter((i) => i.level === "error");
  const drift = b.tl.sync.filter((s) => s.drift > 12);
  const bad = r.critical > 0 || errs.length > 0 || drift.length > 0;
  if (!bad) { console.log(`ok  ${b.c.id}`); continue; }
  console.log(`\n== ${b.c.id} ${((b.to - b.from) / FPS).toFixed(1)}s tl.duration=${b.tl.duration} (chapter ${b.to - b.from}) C${r.critical} M${r.major} m${r.minor} issues:${b.tl.issues.length} drift>12f:${drift.length}`);
  errs.forEach((e) => console.log("  ERROR", e.msg));
  b.tl.issues.filter((i) => i.level !== "error").slice(0, 3).forEach((e) => console.log("  warn", e.msg));
  drift.slice(0, 4).forEach((d) => console.log(`  drift ${d.what} ${d.drift}f`));
  r.violations.filter((v) => v.sev === "critical").slice(0, 6).forEach((v) => console.log(`  [${v.sev}] ${v.check}: ${v.msg}`));
}
