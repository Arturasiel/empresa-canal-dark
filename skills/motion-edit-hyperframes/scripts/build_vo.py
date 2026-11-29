# usage: python3 build_vo.py <dir_with_l1.wav..lN.wav> [--gap 0.28] [--long-gap-after 1,5,6,8]
# Trims leading/trailing silence of each TTS line, lays them on one track with tight gaps (the "jump-cut" feel
# of the reference edits: no air between phrases), loudnorm -16 LUFS. Writes vo.wav + lines.json (line starts = cue points).
import subprocess, json, sys, glob, os, argparse
ap = argparse.ArgumentParser(); ap.add_argument("dir"); ap.add_argument("--gap", type=float, default=0.28)
ap.add_argument("--long-gap-after", default=""); ap.add_argument("--lead", type=float, default=0.15)
a = ap.parse_args(); os.chdir(a.dir)
longs = {int(x) for x in a.long_gap_after.split(",") if x}
n = len(glob.glob("l*.wav")); t = a.lead; segs = []
for i in range(1, n + 1):
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"l{i}.wav","-af","silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,aresample=48000","-ac","1",f"t{i}.wav"],check=True)
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"t{i}.wav"]))
    segs.append({"line": i, "start": round(t, 3), "dur": round(d, 3)}); t += d + (0.45 if i in longs else a.gap)
inp, flt = [], []
for k, s in enumerate(segs):
    inp += ["-i", f"t{s['line']}.wav"]; ms = int(s["start"] * 1000); flt.append(f"[{k}]adelay={ms}|{ms}[a{k}]")
flt.append("".join(f"[a{k}]" for k in range(len(segs))) + f"amix=inputs={len(segs)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[o]")
subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",";".join(flt),"-map","[o]","-ar","48000","vo.wav"],check=True)
json.dump(segs, open("lines.json","w"), indent=1); print(segs, "total", round(t, 2))
