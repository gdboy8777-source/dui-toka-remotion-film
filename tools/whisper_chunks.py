# Transcribe each pause-delimited speech chunk separately (short clips => reliable text AND times) -> out/chunks.json
import json, os, wave, numpy as np
from faster_whisper import WhisperModel
os.makedirs("out", exist_ok=True)
w = wave.open("assets/narration.wav"); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop = sr // 100; m = len(a) // hop
env = np.sqrt((a[: m * hop].reshape(m, hop) ** 2).mean(1))
thr = max(np.sort(env)[int(m * 0.97)] * 0.08, 0.003)
quiet = env < thr
chunks, i = [], 0
while i < m:
    if not quiet[i]:
        j = i
        while j < m:
            if quiet[j]:
                k = j
                while k < m and quiet[k]: k += 1
                if k - j >= 28: break   # a pause >= 0.28s ends the chunk
                j = k
            else: j += 1
        chunks.append((i / 100, j / 100)); i = j
    else: i += 1
START = float(os.environ.get("FROM", "340"))
chunks = [c for c in chunks if c[1] > START]
print(len(chunks), "chunks", flush=True)
model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
out = []
for s, e in chunks:
    seg = a[max(0, int((s - 0.25) * sr)): int((e + 0.25) * sr)]
    seg = np.interp(np.arange(0, len(seg), sr / 16000), np.arange(len(seg)), seg).astype(np.float32)
    ss, _ = model.transcribe(seg, language="bn", beam_size=5, vad_filter=False, condition_on_previous_text=False, temperature=0.0)
    t = " ".join(x.text.strip() for x in ss)
    out.append({"s": s, "e": e, "text": t}); print(f"{s:.1f}-{e:.1f}  {t}", flush=True)
json.dump(out, open("out/chunks.json", "w"), ensure_ascii=False)
