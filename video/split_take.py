"""Split one long voice-over take into the clips of VOICEOVER.md.

The take is the whole script read in order, with a long pause between clips.
The N-1 longest silences become the cut points (N = number of clips), so short
pauses inside a clip never cause a cut.

    python3 split_take.py full.mp3            -> vo/01.m4a, vo/02.m4a, ... vo/23.m4a
"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
take, out = Path(sys.argv[1]), HERE / "vo"
names = re.findall(r"^\*\*(\d\d[a-f]?) · ", (HERE / "VOICEOVER.md").read_text(encoding="utf-8"), re.M)

log = subprocess.run(["ffmpeg", "-i", str(take), "-af", "silencedetect=n=-40dB:d=0.4", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
gaps = sorted(zip(starts, ends), key=lambda g: g[1] - g[0], reverse=True)[: len(names) - 1]
if len(gaps) < len(names) - 1:
    sys.exit(f"found {len(gaps)} pauses, need {len(names) - 1}: add longer pauses between clips")
gaps.sort()
shortest = min(e - s for s, e in gaps)
print(f"{len(names)} clips, shortest gap between clips {shortest:.2f}s")

out.mkdir(exist_ok=True)
cuts = [0.0] + [(s + e) / 2 for s, e in gaps] + [None]
for name, a, b in zip(names, cuts, cuts[1:]):
    # cut on the input side, so the trim below cannot pull in the next clip
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}"] + (["-to", f"{b:.3f}"] if b else []) + ["-i", str(take)]
    # trim the long gap back to about half a second either side of the speech
    cmd += ["-af", "silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,"
            "adelay=500:all=1,apad=pad_dur=0.5", "-c:a", "aac", "-b:a", "192k", str(out / f"{name}.m4a")]
    subprocess.run(cmd, check=True)
print(f"wrote {len(names)} clips to {out}/ ; now run ./add_voice.sh")
