"""Put the voice-over clips vo/NN.* on the video, each starting on the frame its visual appears.

Every clip's speech start is measured and placed LEAD seconds after its cue frame.
A clip that would run into the next one first has its long inner pauses tightened,
then is sped up (at most 10%). Each clip is levelled to -16 LUFS.

    python3 add_voice.py                         -> out/screencast_voice.mp4
    python3 add_voice.py --video out/screencast_4k.mp4 --out out/screencast_voice_4k.mp4
"""
import argparse
import re
import subprocess
import tempfile
from pathlib import Path

FPS = 30
LEAD = 0.15   # speech starts just after the visual, which reads as natural
GAP = 0.25    # minimum silence before the next clip's speech

# frame on which each clip's visual appears (scene start + reveal, from src/Screencast.tsx)
CUE = {
    # 02 is long for its scene: it starts with the scene, and 03 half a second after its line appears
    "01": 0, "02": 306, "03": 515, "04": 680, "05": 910, "06": 1490,
    "07": 1840, "08": 2080, "09": 2350, "10": 2590,
    "11": 2740, "12": 2890, "13": 3070,
    "14a": 3340, "14b": 3450, "14c": 3560, "14d": 3670, "14e": 3780, "14f": 3890,
    "15": 4060, "16": 4480, "17": 4931, "18": 5411, "19": 5807,
    "20": 6387, "21": 6807, "22": 7147, "23": 7699,
}

HERE = Path(__file__).parent
ap = argparse.ArgumentParser()
ap.add_argument("--vo", default=str(HERE / "vo"))
ap.add_argument("--video", default=str(HERE / "out/screencast.mp4"))
ap.add_argument("--out", default=str(HERE / "out/screencast_voice.mp4"))
args = ap.parse_args()


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True, check=True).stdout)


def speech_span(f):
    """(first sound, last sound) in seconds."""
    log = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=n=-40dB:d=0.15", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    d = dur(f)
    gaps = list(zip(starts, ends + [d] * (len(starts) - len(ends))))
    on = gaps[0][1] if gaps and gaps[0][0] <= 0.05 else 0.0            # leading silence
    off = gaps[-1][0] if gaps and gaps[-1][1] >= d - 0.05 else d       # trailing silence (ffmpeg may close it at the end)
    return on, off


names = re.findall(r"^\*\*(\d\d[a-f]?) · ", (HERE / "VOICEOVER.md").read_text(encoding="utf-8"), re.M)
assert set(names) == set(CUE), "VOICEOVER.md blocks and CUE frames differ"
video_len = dur(args.video)
tmp = Path(tempfile.mkdtemp())
inputs, filters, rows = [], [], []

def ff(src, dst, af):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ar", "48000", "-ac", "1", dst], check=True)


for k, n in enumerate(names):
    found = sorted(Path(args.vo).glob(f"{n}.*"))
    if not found:
        print(f"missing {n} (skipped)")
        continue
    cue = CUE[n] / FPS
    limit = (CUE[names[k + 1]] / FPS + LEAD - GAP) if k + 1 < len(names) else video_len - 0.4
    f = str(tmp / f"{n}.wav")
    ff(str(found[0]), f, "anull")                   # work on plain wav so every cut is sample-exact
    on, off = speech_span(f)
    note = ""
    if cue + LEAD + (off - on) > limit:            # too long: shorten long inner pauses, never the words
        ff(f, str(tmp / f"{n}.p.wav"), "silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-50dB:stop_silence=0.35")
        f, note = str(tmp / f"{n}.p.wav"), "pauses tightened"
        on, off = speech_span(f)
        need = (off - on) / (limit - cue - LEAD)
        if need > 1:                                # still too long: speed up a little
            tempo = min(need, 1.10)
            ff(f, str(tmp / f"{n}.t.wav"), f"atempo={tempo:.3f}")
            f, note = str(tmp / f"{n}.t.wav"), f"pauses tightened, speed x{tempo:.2f}"
            on, off = speech_span(f)
    pre = min(0.3, on, cue + LEAD)                  # keep up to 0.3 s of room tone before the speech
    tail = min(0.4, dur(f) - off)
    # cut to speech plus a little air, soft 20 ms edges, then level it on its own
    ff(f, str(tmp / f"{n}.c.wav"), f"atrim=start={on - pre:.4f}:end={off + tail:.4f},asetpts=PTS-STARTPTS,"
       f"afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse")
    ff(str(tmp / f"{n}.c.wav"), str(tmp / f"{n}.n.wav"), "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11")
    start = cue + LEAD - pre                        # where the prepared clip begins on the video
    rows.append((n, cue, cue + LEAD, cue + LEAD + (off - on), limit, note))
    inputs += ["-i", str(tmp / f"{n}.n.wav")]
    i = len(inputs) // 2
    filters.append(f"[{i}:a]adelay={round(start * 1000)}:all=1[a{i}]")

assert inputs, "no clips found"
mix = "".join(f"[a{i}]" for i in range(1, len(inputs) // 2 + 1))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", args.video, *inputs, "-filter_complex",
                ";".join(filters) + f";{mix}amix=inputs={len(inputs) // 2}:normalize=0,alimiter=limit=0.89[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-t", f"{video_len:.3f}",
                "-movflags", "+faststart", args.out], check=True)

print(f"{'clip':5} {'visual':>7} {'speech':>15} {'next ok by':>10}  note")
for n, cue, a, b, limit, note in rows:
    m = lambda t: f"{int(t // 60)}:{t % 60:05.2f}"
    flag = "" if b <= limit + 0.03 else "  OVERLAP"
    print(f"{n:5} {m(cue):>7} {m(a)}-{m(b)} {limit - b:9.2f}s  {note}{flag}")
print(f"{args.out} ({len(rows)} clips)")
