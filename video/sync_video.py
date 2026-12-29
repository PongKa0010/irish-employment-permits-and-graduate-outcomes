"""Time the video to one continuous voice-over take, leaving the audio untouched.

The take reads the VOICEOVER.md lines in order, with a longer pause between lines.
The longest pauses mark where each line starts. The video is then stretched or
squeezed between those points (src/warp.json) so each line's visual appears
LEAD seconds before the line is spoken.

    python3 sync_video.py takes/full.mp3     -> src/warp.json, public/voice.mp3
then render and add the take:
    npx remotion render src/index.ts Screencast out/screencast.mp4
    ffmpeg -i out/screencast.mp4 -i public/voice.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out/screencast_voice.mp4
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

FPS = 30
LEAD = 0.3
HERE = Path(__file__).parent

# frame (in the unwarped video) on which each line's visual appears, from src/Screencast.tsx
CUE = {
    "01": 0, "02": 320, "03": 500, "04": 680, "05": 910, "06": 1490,
    "07": 1840, "08": 2080, "09": 2350, "10": 2590,
    "11": 2740, "12": 2890, "13": 3070,
    "14a": 3340, "14b": 3450, "14c": 3560, "14d": 3670, "14e": 3780, "14f": 3890,
    "15": 4060, "16": 4480, "17": 4931, "18": 5411, "19": 5807,
    "20": 6387, "21": 6807, "22": 7147, "23": 7699,
}
SOURCE_END = 7957   # frames in the unwarped video

take = Path(sys.argv[1])
names = re.findall(r"^\*\*(\d\d[a-f]?) · ", (HERE / "VOICEOVER.md").read_text(encoding="utf-8"), re.M)
assert set(names) == set(CUE)

length = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(take)],
                              capture_output=True, text=True, check=True).stdout)
log = subprocess.run(["ffmpeg", "-i", str(take), "-af", "silencedetect=n=-40dB:d=0.35", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
gaps = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)],
                [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]))
first = gaps[0][1] if gaps and gaps[0][0] <= 0.05 else 0.0
between = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[: len(names) - 1])
starts = [first] + [e for _, e in between]          # where each line's first sound is

anchors = [[40, 0]]   # the voice starts at once, so open on the title already in place
print(f"{'line':5} {'spoken at':>9}  {'stretch':>7}")
for n, t in zip(names, starts):
    out = max(anchors[-1][1] + 1, round((t - LEAD) * FPS))
    if CUE[n] > anchors[-1][0]:
        ratio = (out - anchors[-1][1]) / (CUE[n] - anchors[-1][0])
        anchors.append([CUE[n], out])
        print(f"{n:5} {t:8.2f}s  x{ratio:5.2f}")
total = round(length * FPS)
anchors.append([SOURCE_END, total])
print(f"end   {length:8.2f}s  x{(total - anchors[-2][1]) / (SOURCE_END - anchors[-2][0]):5.2f}")

(HERE / "src/warp.json").write_text(json.dumps({"frames": total, "anchors": anchors}, indent=1))
shutil.copy(take, HERE / "public/voice.mp3")
print(f"src/warp.json: {len(anchors)} anchors, {total} frames ({length:.2f}s)")
