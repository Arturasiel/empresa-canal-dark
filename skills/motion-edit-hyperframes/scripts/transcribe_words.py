# usage: python3 transcribe_words.py vo.wav words.json --lang pt [--model small]
# Word-level timestamps (faster-whisper). Use these as the clock: each on-screen word appears ON its start time.
# NOTE: in Claude's cloud sandbox the Hugging Face model download is blocked -> run this in the Higgsfield
# sandbox (sandbox_exec has faster-whisper + internet) or on the owner's machine.
import json, argparse
from faster_whisper import WhisperModel
ap = argparse.ArgumentParser(); ap.add_argument("media"); ap.add_argument("out")
ap.add_argument("--lang", default="pt"); ap.add_argument("--model", default="small")
a = ap.parse_args()
m = WhisperModel(a.model, compute_type="int8")
segs, info = m.transcribe(a.media, language=a.lang, word_timestamps=True, vad_filter=False)
W = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(W, open(a.out, "w"), ensure_ascii=False, indent=0)
print(" ".join(f"{x['w']}[{x['s']}]" for x in W))
