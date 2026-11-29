"""Tempo de cada palavra de uma fala curta (gancho, pergunta) com o faster-whisper. Grava <arquivo>.words.json.

uso: python scripts/tempos_fala.py audio1.mp3 [audio2.mp3 ...]     (pula o que já tem .words.json)
"""
import json
import os
import sys

_m = None


def tempos(path):
    global _m
    out = os.path.splitext(path)[0] + '.words.json'
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(path):
        return json.load(open(out, encoding='utf-8'))
    if _m is None:
        from faster_whisper import WhisperModel
        _m = WhisperModel('small', device='cpu', compute_type='int8')
    import subprocess
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    segs, _ = _m.transcribe(audio, language='pt', word_timestamps=True)
    ws = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
    json.dump(ws, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return ws


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(p, ' '.join(f"{w['w']}@{w['s']}" for w in tempos(p)))
