"""Put the gold sector table into viz/index.html, so the page is one file that works offline."""
import json
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "gold" / "python_pandas" / "permits_vs_graduates_by_sector_2020_2026.csv"

SHORT = {
    "A": "Agriculture & fishing",
    "B to E": "Industry",
    "F": "Construction",
    "G": "Wholesale & retail",
    "H": "Transport & storage",
    "I": "Hospitality",
    "J": "ICT",
    "K,L": "Finance & real estate",
    "M": "Professional & scientific",
    "N": "Admin & support",
    "O": "Public administration",
    "P": "Education",
    "Q": "Health & social care",
    "R-U": "Other services",
}

df = pd.read_csv(SRC)
df["code"] = df["sector_group"].map(lambda s: re.search(r"\(([^)]+)\)$", s).group(1))
assert set(df["code"]) == set(SHORT), set(df["code"]) ^ set(SHORT)

sectors = []
for code, g in df.groupby("code"):
    sectors.append({
        "code": code,
        "name": SHORT[code],
        "full": re.sub(r" \([^)]*\)$", "", g["sector_group"].iloc[0]),
        # graduates is null where CSO has not published the year yet (2024 on)
        "years": {str(r.year): {"permits": int(r.permits), "graduates": None if pd.isna(r.graduates) else int(r.graduates)}
                  for r in g.itertuples()},
    })

page = ROOT / "viz" / "index.html"
html = page.read_text()
start, end = "// DATA START (written by viz/build_data.py, do not edit by hand)\n", "// DATA END"
head, rest = html.split(start)
_, tail = rest.split(end)
data = f"// from {SRC.name}\nconst SECTORS = {json.dumps(sectors, separators=(',', ':'))};\n"
page.write_text(head + start + data + end + tail)
print("wrote data for", len(sectors), "sectors into", page)
