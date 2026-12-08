# Acoustic forced alignment (MMS CTC) of the exact script text against narration.wav -> out/forced.json
# Every word gets a real start/end time, so item boundaries come from the audio itself (no text-length guessing).
import json, re, os, sys, torch
from ctc_forced_aligner import (load_audio, load_alignment_model, generate_emissions, preprocess_text,
                                get_alignments, get_spans, postprocess_results)
os.makedirs("out", exist_ok=True)
items = json.load(open("tools/items.json", encoding="utf-8"))
PUNCT = re.compile(r"[“”\"‘’'।,?!.…\-–—:;()\u200c\u200d]")
words_per_item, all_words = [], []
for it in items:
    ws = PUNCT.sub(" ", it["text"]).split()
    words_per_item.append(len(ws)); all_words += ws
text = " ".join(all_words)
device = "cpu"
model, tok = load_alignment_model(device, dtype=torch.float32)
wav = load_audio("assets/narration.wav", model.dtype, model.device)
emissions, stride = generate_emissions(model, wav, batch_size=4)
tokens_starred, text_starred = preprocess_text(text, romanize=True, language="ben", split_size="word")
segments, scores, blank = get_alignments(emissions, tokens_starred, tok)
spans = get_spans(tokens_starred, segments, blank)
res = postprocess_results(text_starred, spans, stride, scores)
print("words in:", len(all_words), "words out:", len(res), flush=True)
json.dump({"words_per_item": words_per_item, "words": all_words, "result": res}, open("out/forced.json", "w", encoding="utf-8"), ensure_ascii=False)
