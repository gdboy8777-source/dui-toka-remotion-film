# Word-level transcription of the narration (runs on the GitHub runner) -> out/whisper.json
import json, sys, os
from faster_whisper import WhisperModel
os.makedirs("out", exist_ok=True)
model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
segs, info = model.transcribe("assets/narration.wav", language="bn", word_timestamps=True, beam_size=5,
                              vad_filter=False, condition_on_previous_text=False, temperature=0.0)
out = []
for s in segs:
    out.append({"start": s.start, "end": s.end, "text": s.text,
                "words": [{"w": w.word, "s": w.start, "e": w.end, "p": w.probability} for w in (s.words or [])]})
    print(round(s.start, 2), round(s.end, 2), s.text, flush=True)
json.dump({"duration": info.duration, "segments": out}, open("out/whisper.json", "w"), ensure_ascii=False)
