import React from "react";
import warp from "./warp.json";
import { AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
// Metropolis, as in the EITI data visualisation style guide; local files so rendering needs no network
const sans = "Metropolis, ui-sans-serif, system-ui, sans-serif";
const code = "ui-monospace, Menlo, monospace";
const fontWait = delayRender("Metropolis");
Promise.all([300, 400, 500, 700].map((w) =>
  new FontFace("Metropolis", `url(${staticFile(`fonts/metropolis-latin-${w}-normal.woff2`)}) format("woff2")`, { weight: String(w) })
    .load().then((font) => document.fonts.add(font)),
)).then(() => continueRender(fontWait), () => continueRender(fontWait));   // fall back to the system sans if a file fails

// Photo of our hand sketch in public/ (null shows a placeholder)
const SKETCH: string | null = "sketch.jpg";

// same colours as viz/index.html (EITI palette)
const C = {
  paper: "#FFFFFF",
  card: "#FFFFFF",
  ink: "#132856",
  muted: "#5A6782",
  faint: "#6B7690",
  hair: "#E5E5E5",
  band: "#F0F1F4",
  grad: "#1BC2EE",
  permit: "#F29F05",
  permitLight: "#FBD27A",
};
const EASE = Easing.bezier(0.32, 0.72, 0, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: EASE });
const fmt = (v: number) => Math.round(v).toLocaleString("en-IE");

// scene timings in frames (30 fps); VOICEOVER.md follows the same timings
export const SCENES = {
  title: [0, 300],
  why: [300, 580],
  data: [880, 930],
  explore: [1810, 900],
  design: [2710, 1290],
  demo: [4000, 2367],
  findings: [6367, 750],
  limits: [7117, 570],
  close: [7687, 270],
} as const;
export const TOTAL = 7957;   // 4:25

const reveal = (f: number, at: number, dur = 26, dist = 40): React.CSSProperties => {
  const t = ease(f, at, at + dur);
  return { opacity: t, transform: `translateY(${(1 - t) * dist}px)` };
};
const Out: React.FC<{ len: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ len, children, style }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 1 - ease(f, len - 16, len), ...style }}>{children}</AbsoluteFill>;
};

// plain upper-case label, like the figure number in the EITI guide
const Eyebrow: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 20, letterSpacing: "0.08em", textTransform: "uppercase", color: C.muted, ...style }}>{children}</div>
);
// navy text with a highlighter underline in the series colour (coloured text would fail contrast)
const Mark: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <span style={{ boxShadow: `inset 0 -0.2em 0 ${c}` }}>{children}</span>
);

// flat panel with a navy top rule
const Bezel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; inner?: React.CSSProperties }> = ({ children, style, inner }) => (
  <div style={{ background: C.card, border: `1px solid ${C.hair}`, borderTop: `3px solid ${C.ink}`, ...style }}>
    <div style={{ overflow: "hidden", ...inner }}>{children}</div>
  </div>
);

const H2: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <h2 style={{ fontFamily: sans, fontWeight: 700, fontSize: 68, lineHeight: 1.1, color: C.ink, margin: "34px 0 0", letterSpacing: "-0.01em", ...style }}>{children}</h2>
);
const P: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <p style={{ fontFamily: sans, fontSize: 30, lineHeight: 1.4, color: C.muted, margin: "26px 0 0", ...style }}>{children}</p>
);

// source line under a scene, as the EITI guide puts a source under every figure
const Source: React.FC<{ at?: number; children: React.ReactNode }> = ({ at = 30, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 150, right: 150, bottom: 78, fontFamily: sans, fontSize: 19, lineHeight: 1.4, color: C.faint, ...reveal(f, at, 24, 10) }}>{children}</div>
  );
};

/* A browser window around a 1280 x 1000 page (the recorded clips are that size at 2x). */
type Cam = [number, number, number, number][]; // [frame, zoom, centre x, centre y] in page pixels
const camAt = (f: number, cam: Cam) => {
  const fr = cam.map((c) => c[0]);
  const v = (i: number) => (cam.length === 1 ? cam[0][i] : interpolate(f, fr, cam.map((c) => c[i]), { ...clamp, easing: EASE }));
  const k = v(1);
  const tx = Math.min(0, Math.max(1280 - 1280 * k, 640 - v(2) * k));
  const ty = Math.min(0, Math.max(1000 - 1000 * k, 500 - v(3) * k));
  return `translate(${tx}px, ${ty}px) scale(${k})`;
};
const Browser: React.FC<{ width: number; children: React.ReactNode; cam?: Cam; style?: React.CSSProperties }> = ({ width, children, cam, style }) => {
  const f = useCurrentFrame();
  const s = width / 1280;
  return (
    <div style={{ width, borderRadius: 6, overflow: "hidden", background: C.card, boxShadow: `0 0 0 1px ${C.hair}, 0 20px 40px -30px rgba(19,40,86,0.25)`, ...style }}>
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", background: "#F4F5F7", borderBottom: `1px solid ${C.hair}` }}>
        {["#D5D8DF", "#D5D8DF", "#D5D8DF"].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
        ))}
        <div style={{ marginLeft: 18, padding: "6px 18px", borderRadius: 3, background: "#E9EBEF", fontFamily: sans, fontWeight: 500, fontSize: 15, color: C.muted }}>
          viz/index.html · runs offline
        </div>
      </div>
      <div style={{ width, height: 1000 * s, overflow: "hidden", position: "relative" }}>
        <div style={{ width: 1280, height: 1000, transform: `scale(${s})`, transformOrigin: "0 0" }}>
          <div style={{ width: 1280, height: 1000, transformOrigin: "0 0", transform: cam ? camAt(f, cam) : undefined }}>{children}</div>
        </div>
      </div>
    </div>
  );
};
const Clip: React.FC<{ name: string; freezeAt?: number }> = ({ name, freezeAt }) => {
  const v = <OffthreadVideo src={staticFile(`ux/${name}.mp4`)} muted style={{ width: 1280, height: 1000, display: "block" }} />;
  return freezeAt === undefined ? v : <Freeze frame={freezeAt}>{v}</Freeze>;
};

/* 1. Title */
const Title = () => {
  const f = useCurrentFrame();
  const words = ["Irish", "Job", "Market", "Prospects"];
  return (
    <Out len={SCENES.title[1]} style={{ padding: "0 170px", justifyContent: "center" }}>
      <div style={reveal(f, 6)}>
        <Eyebrow>DCU · CSC1143 Data Visualisation · 2026</Eyebrow>
      </div>
      <h1 style={{ fontFamily: sans, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color: C.ink, margin: "44px 0 0", letterSpacing: "-0.02em" }}>
        {words.map((w, i) => (
          <span key={w} style={{ display: "inline-block", marginRight: 44, ...reveal(f, 18 + i * 7, 30, 70) }}>
            {w}
          </span>
        ))}
      </h1>
      <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 48, color: C.muted, marginTop: 18, ...reveal(f, 48) }}>New Graduates vs Overseas Hiring</div>
      <P style={{ fontSize: 34, maxWidth: 1300, marginTop: 44, ...reveal(f, 66) }}>
        Who fills Ireland's jobs: its own <Mark c={C.grad}>new graduates</Mark>, or overseas hires on <Mark c={C.permit}>employment permits</Mark>? Fourteen sectors, 2020 to 2026.
      </P>
      <Authors style={{ position: "absolute", left: 170, bottom: 90, ...reveal(f, 90) }} />
    </Out>
  );
};

/* 2. Why: permits issued per year */
const PERMITS: [number, number][] = [
  [2017, 11361], [2018, 13398], [2019, 16383], [2020, 16419], [2021, 16275], [2022, 39955], [2023, 30981], [2024, 39390], [2025, 31044],
];
const Why = () => {
  const f = useCurrentFrame();
  const H = 520, BW = 76, GAP = 26;
  const grow = (i: number) => ease(f, 40 + i * 12, 90 + i * 12);
  const shown = PERMITS.reduce((m, [, v], i) => Math.max(m, v * grow(i)), 0);
  return (
    <Out len={SCENES.why[1]} style={{ padding: "110px 150px", flexDirection: "row", gap: 110 }}>
      <div style={{ width: 640 }}>
        <div style={reveal(f, 4)}>
          <Eyebrow>Why this question</Eyebrow>
        </div>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 140, lineHeight: 1, color: C.permit, marginTop: 50, fontVariantNumeric: "tabular-nums", ...reveal(f, 20) }}>
          {fmt(shown)}
        </div>
        <P style={{ marginTop: 16, ...reveal(f, 30) }}>employment permits a year at the peak, up from 11,361 in 2017.</P>
        <P style={{ ...reveal(f, 200) }}>
          Ireland also turns out about <Mark c={C.grad}><b style={{ fontWeight: 700 }}>33,600</b></Mark> Irish graduates a year (NFQ 7+, 2019).
        </P>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        <svg width={9 * (BW + GAP)} height={H + 50} style={{ overflow: "visible" }}>
          {PERMITS.map(([y, v], i) => {
            const h = (v / 40000) * H * grow(i);
            const hi = y === 2022;
            return (
              <g key={y}>
                <rect x={i * (BW + GAP)} y={H - h} width={BW} height={h} rx={1} fill={hi ? C.permit : C.permitLight} />
                <text x={i * (BW + GAP) + BW / 2} y={H + 36} textAnchor="middle" style={{ fontFamily: sans, fontWeight: 500, fontSize: 20, fill: C.muted }}>{y}</text>
              </g>
            );
          })}
          <line x1={0} x2={9 * (BW + GAP) - GAP} y1={H} y2={H} stroke={C.ink} strokeOpacity={0.25} />
        </svg>
        <div style={{ fontFamily: sans, fontSize: 22, color: C.faint, marginTop: 14, ...reveal(f, 140) }}>Employment permits issued, DETE. 2026 left out (January to September only).</div>
      </div>
      <AbsoluteFill style={{ background: C.paper, padding: "0 170px", justifyContent: "center", opacity: ease(f, 380, 410) }}>
        <Eyebrow style={{ alignSelf: "flex-start" }}>Our question</Eyebrow>
        <H2 style={{ fontSize: 96, maxWidth: 1500, ...reveal(f, 390, 30, 50) }}>
          Which sectors lean on <Mark c={C.permit}>permit workers</Mark> rather than <Mark c={C.grad}>new graduates</Mark>, and how has that changed since 2020?
        </H2>
      </AbsoluteFill>
    </Out>
  );
};

/* 3. Data: raw -> silver -> gold */
const Tier: React.FC<{ at: number; name: string; tone: string; big: string; unit: string; lines: string[] }> = ({ at, name, tone, big, unit, lines }) => {
  const f = useCurrentFrame();
  return (
    <Bezel style={{ width: 480, ...reveal(f, at, 30, 50) }} inner={{ padding: "34px 38px 38px", height: 440 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 16, height: 16, borderRadius: 99, background: tone }} />
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 20, letterSpacing: "0.08em", color: C.muted }}>{name}</div>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 92, color: C.ink, lineHeight: 1, marginTop: 26 }}>{big}</div>
      <div style={{ fontFamily: sans, fontSize: 26, color: C.ink, marginTop: 6 }}>{unit}</div>
      {lines.map((l, i) => (
        <div key={l} style={{ fontFamily: sans, fontSize: 22, color: C.muted, marginTop: i ? 6 : 26, ...reveal(f, at + 30 + i * 8, 22, 14) }}>{l}</div>
      ))}
    </Bezel>
  );
};
const Arrow: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = ease(f, at, at + 24);
  return (
    <svg width={80} height={30} style={{ flex: "none" }}>
      <path d="M4 15 H70 M58 5 L72 15 L58 25" fill="none" stroke={C.ink} strokeOpacity={0.4} strokeWidth={2.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
    </svg>
  );
};
const ASSERTS = [
  'assert sector_annual["difference"].eq(0).all()',
  'assert (q2.groupby("year")["permits"].sum() == issued).all()',
  'assert c["Irish graduates"] == 33630 and c["EU/EEA and UK graduates"] == 2600',
];
const Data = () => {
  const f = useCurrentFrame();
  const swap = ease(f, 580, 610);
  return (
    <Out len={SCENES.data[1]} style={{ padding: "100px 150px" }}>
      <div style={reveal(f, 4)}>
        <Eyebrow>The data · medallion pipeline in pandas</Eyebrow>
      </div>
      <div style={{ opacity: 1 - swap, transform: `translateY(${-swap * 40}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 60 }}>
          <Tier at={30} name="RAW" tone="#C9A27A" big="31" unit="files · 63 MB, untouched" lines={["DETE employment permits", "CSO and HEA graduate data", "Eurostat residence permits", "Dept of Justice visas"]} />
          <Arrow at={140} />
          <Tier at={150} name="SILVER" tone="#9FA3A8" big="1.32M" unit="cleaned rows · 23 tables" lines={["Long format, one value per row", "Source file and row kept", "Excel layouts change every year"]} />
          <Arrow at={260} />
          <Tier at={270} name="GOLD" tone="#D8B24A" big="9" unit="tables · 1,763 rows" lines={["One table per question", "Permits and graduates joined", "on NACE sector letters"]} />
        </div>
        <P style={{ ...reveal(f, 380) }}>Five publishers, mostly messy Excel sheets with a different layout each year.</P>
      </div>
      <Source>Sources: DETE employment permit statistics; CSO Higher Education Outcomes (HEO01, HEO08, HEO10, HEO17, HEO18); HEA; Eurostat; Department of Justice (data.gov.ie).</Source>
      <AbsoluteFill style={{ padding: "230px 150px 0", opacity: swap }}>
        <div style={{ display: "flex", gap: 70 }}>
          <div style={{ width: 760 }}>
            <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.ink }}>{Math.round(62 * ease(f, 610, 700))}</div>
            <div style={{ fontFamily: sans, fontSize: 34, color: C.ink, marginTop: 4 }}>assert checks across the notebooks</div>
            <P>They re-add every published total, so a cleaning mistake stops the notebook instead of reaching the chart.</P>
            <div style={{ marginTop: 34 }}>
              {ASSERTS.map((a, i) => (
                <div key={a} style={{ fontFamily: code, fontSize: 19, color: C.ink, background: C.band, borderRadius: 2, padding: "12px 18px", marginTop: 10, ...reveal(f, 640 + i * 14, 20, 14) }}>
                  {a}
                </div>
              ))}
            </div>
          </div>
          <Bezel style={{ width: 760, alignSelf: "flex-start", ...reveal(f, 760, 30, 50) }} inner={{ padding: "40px 46px" }}>
            <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 18, letterSpacing: "0.08em", color: C.muted }}>THE CHECKS FOUND TWO ERRORS IN OUR BRIEF</div>
            <div style={{ fontFamily: sans, fontSize: 30, color: C.ink, marginTop: 26, lineHeight: 1.35 }}>
              ICT, not Health, was the largest permit sector in 2022: <b style={{ fontWeight: 600 }}>10,832</b> vs 9,791.
            </div>
            <div style={{ height: 1, background: C.hair, margin: "26px 0" }} />
            <div style={{ fontFamily: sans, fontSize: 30, color: C.ink, lineHeight: 1.35 }}>Eurostat's low-reliability flag starts in 2021, not 2016.</div>
          </Bezel>
        </div>
      </AbsoluteFill>
    </Out>
  );
};

/* 4. Exploration: draft charts */
const DRAFTS = [
  { file: "q1_permits_by_year.png", q: "Q1", take: "Permits more than tripled from 2017 and peaked in 2022." },
  { file: "q4_graduates_vs_permits.png", q: "Q4", take: "Permits were about half the number of Irish graduates, and three times the international graduates (2019)." },
  { file: "q5_graduates_stay_or_leave.png", q: "Q5", take: "Only 12 to 27% of non-Irish graduates can be found in Irish records a year later." },
];
const Explore = () => {
  const f = useCurrentFrame();
  const at = [30, 270, 540];
  const end = ease(f, 780, 810);
  return (
    <Out len={SCENES.explore[1]} style={{ padding: "90px 150px" }}>
      <div style={{ ...reveal(f, 4), opacity: 1 - end }}>
        <Eyebrow>Exploration · draft charts, not our final graph</Eyebrow>
      </div>
      {DRAFTS.map((d, i) => {
        const on = ease(f, at[i], at[i] + 30);
        const next = i < 2 ? ease(f, at[i + 1], at[i + 1] + 30) : end;
        return (
          <div
            key={d.file}
            style={{
              position: "absolute", left: 150, top: 200, width: 1620, display: "flex", gap: 70, alignItems: "center",
              opacity: on * (1 - next), transform: `translateX(${(1 - on) * 120 - next * 120}px)`,
            }}
          >
            <Bezel style={{ width: 1060, flex: "none" }} inner={{ padding: 26, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={staticFile(`drafts/${d.file}`)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
            </Bezel>
            <div>
              <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: "0.08em", color: C.muted }}>{d.q} · ONE OF SEVEN</div>
              <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 44, lineHeight: 1.2, color: C.ink, marginTop: 22 }}>{d.take}</div>
            </div>
          </div>
        );
      })}
      <AbsoluteFill style={{ padding: "0 170px", justifyContent: "center", opacity: end }}>
        <Eyebrow style={{ alignSelf: "flex-start" }}>So we narrowed it down</Eyebrow>
        <H2 style={{ fontSize: 100, maxWidth: 1500 }}>
          Where do <Mark c={C.permit}>permit workers</Mark> go, compared with <Mark c={C.grad}>new graduates</Mark>?
        </H2>
      </AbsoluteFill>
      <div style={{ opacity: 1 - end }}><Source>Exploratory figures, not for marking. Sources: DETE employment permit statistics; CSO Higher Education Outcomes.</Source></div>
    </Out>
  );
};

/* 5. Design process and choices */
// boxes are in page pixels, measured on the recorded page; still = play clip frame (255 is 2023, 345 is 2025)
const CHOICES: { title: string; note: string; cite: string; box: [number, number, number, number]; still: number; swatch?: boolean }[] = [
  { title: "One shared scale, fixed across years", note: "Position on a common scale is read most accurately.", cite: "Cleveland & McGill, 1984", box: [150, 260, 720, 28], still: 255 },
  { title: "Sorted by permits per graduate", note: "Sectors that lean most on permits rise to the top.", cite: "Knaflic, 2015", box: [421, 298, 230, 564], still: 255 },
  { title: "A break-even line", note: "Above it, permits outnumber new graduates.", cite: "Robbins & Heiberger, 2011", box: [92, 644, 1096, 38], still: 255 },
  { title: "Cyan and orange", note: "Distinct under colour-blindness simulation.", cite: "EITI, 2024; WCAG 2.1", box: [92, 300, 1096, 128], still: 255, swatch: true },
  { title: "Missing years shown, not invented", note: "No CSO graduates after 2023: marked ≈ as estimates.", cite: "EITI, 2024", box: [92, 298, 330, 564], still: 345 },
  { title: "Story steps carry the reader", note: "Author-driven first, then free exploration.", cite: "Segel & Heer, 2010", box: [86, 10, 462, 70], still: 255 },
];
const Stage: React.FC<{ at: number; n: string; label: string; children: React.ReactNode }> = ({ at, n, label, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 500, ...reveal(f, at, 30, 50) }}>
      <Bezel inner={{ height: 400, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>{children}</Bezel>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 20, letterSpacing: "0.08em", color: C.muted, marginTop: 22 }}>{n}</div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: C.ink, marginTop: 6 }}>{label}</div>
    </div>
  );
};
const Design = () => {
  const f = useCurrentFrame();
  const swap = ease(f, 590, 620);
  const starts = [630, 740, 850, 960, 1070, 1180];
  const active = starts.reduce((a, s, i) => (f >= s ? i : a), 0);
  // highlight ring follows the active choice
  const pos = (j: number) =>
    interpolate(f, starts.flatMap((s) => [s, s + 24]), CHOICES.flatMap((c, i) => [CHOICES[Math.max(0, i - 1)].box[j], c.box[j]]), { ...clamp, easing: EASE });
  const s = 1100 / 1280;
  return (
    <Out len={SCENES.design[1]} style={{ padding: "90px 150px" }}>
      <div style={{ opacity: 1 - swap }}>
        <div style={reveal(f, 4)}>
          <Eyebrow>Design process</Eyebrow>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 70 }}>
          <Stage at={30} n="01" label="Sketch on paper">
            {SKETCH ? (
              <Img src={staticFile(SKETCH)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 10 }} />
            ) : (
              <div style={{ margin: 30, inset: 0, position: "absolute", borderRadius: 2, border: `2px dashed ${C.faint}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: sans, fontSize: 24, color: C.muted, padding: 30 }}>
                Photo of our hand sketch goes here (public/sketch.jpg)
              </div>
            )}
          </Stage>
          <Arrow at={170} />
          <Stage at={180} n="02" label="Static draft">
            <Img src={staticFile("drafts/main_sector_butterfly_draft.png")} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 14 }} />
          </Stage>
          <Arrow at={350} />
          <Stage at={360} n="03" label="Interactive page">
            <div style={{ width: 480, height: 375, overflow: "hidden" }}>
              <div style={{ width: 1280, height: 1000, transform: `scale(${480 / 1280})`, transformOrigin: "0 0" }}>
                <Clip name="play" freezeAt={255} />
              </div>
            </div>
          </Stage>
        </div>
      </div>
      <AbsoluteFill style={{ padding: "90px 150px", flexDirection: "row", gap: 60, opacity: swap }}>
        <div style={{ width: 520 }}>
          <Eyebrow>Design choices</Eyebrow>
          {CHOICES.map((c, i) => (
            <div key={c.title} style={{ marginTop: i ? 20 : 44, opacity: f < starts[i] ? 0 : i === active ? 1 : 0.38, transition: "none", ...(f < starts[i] + 26 ? reveal(f, starts[i], 26, 20) : {}) }}>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 31, lineHeight: 1.15, color: C.ink }}>{c.title}</div>
              <div style={{ fontFamily: sans, fontSize: 22, color: C.muted, marginTop: 6, display: "flex", alignItems: "center", gap: 12 }}>
                {c.swatch && [C.grad, C.permit].map((x) => <span key={x} style={{ width: 20, height: 20, borderRadius: 2, background: x, flex: "none" }} />)}
                <span>{c.note} <span style={{ color: C.faint }}>({c.cite})</span></span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ position: "relative", overflow: "hidden", borderRadius: 22, alignSelf: "flex-start" }}>
          <Browser width={1100}>
            <Clip name="play" freezeAt={CHOICES[active].still} />
          </Browser>
          <div
            style={{
              position: "absolute", left: pos(0) * s - 6, top: 44 + pos(1) * s - 6, width: pos(2) * s + 12, height: pos(3) * s + 12,
              borderRadius: 3, boxShadow: `0 0 0 3px ${C.ink}, 0 0 0 9999px rgba(255,255,255,0.55)`, opacity: ease(f, starts[0], starts[0] + 20),
            }}
          />
        </div>
      </AbsoluteFill>
    </Out>
  );
};

/* 6. Live demo of the real page */
const STEPS = [
  { name: "play", len: 420, title: "Play", note: "Runs 2020 to 2026. From 2024 the graduate bars fade: the CSO has not published those years.",
    cite: "Animated transitions: Heer & Robertson, 2007",
    cam: [[0, 1, 640, 500], [45, 1, 640, 500], [65, 1.5, 330, 190], [100, 1.5, 330, 190], [130, 1, 640, 500], [268, 1, 640, 500], [292, 1.35, 360, 460], [352, 1.35, 360, 460], [380, 1, 640, 500]] as Cam },
  { name: "story", len: 451, title: "Story steps", note: "Four moments: each sets the year, picks out the sectors that matter and adds a caption.",
    cite: "Martini-glass narrative: Segel & Heer, 2010",
    cam: [[0, 1.4, 420, 150], [40, 1.4, 420, 150], [75, 1, 640, 500]] as Cam },
  { name: "hover", len: 480, title: "Hover for details", note: "A plain reading, both counts, the trend, and cues worked out from the data.",
    cite: "Details on demand: Shneiderman, 1996",
    cam: [[0, 1, 640, 500], [40, 1.3, 760, 500], [255, 1.3, 760, 500], [280, 1.3, 760, 460], [360, 1.3, 760, 460], [385, 1.3, 760, 760], [450, 1.3, 760, 760], [475, 1, 640, 500]] as Cam },
  { name: "keys", len: 396, title: "Keyboard only", note: "Tab into the chart, up and down between sectors, left and right through the years.",
    cite: "Keyboard access: WCAG 2.1",
    cam: [[0, 1.45, 430, 200], [100, 1.45, 430, 200], [125, 1.15, 640, 500]] as Cam },
  { name: "table", len: 520, title: "The numbers behind it", note: "A plain table, folded away until needed: permits, graduates or permits per graduate. Estimates are marked ≈.",
    cite: "Exact values, without a second graph",
    cam: [[0, 1, 640, 500]] as Cam },   // no zoom: the table needs its full width so sector names stay in frame
];
const KEYS: [number, string][] = [[24, "←"], [55, "←"], [86, "←"], [117, "Tab"], [166, "↓"], [206, "↓"], [246, "→"], [295, "→"], [344, "→"]];
const INTRO = 60;
const Demo = () => {
  const f = useCurrentFrame();
  let t = INTRO;
  const seq = STEPS.map((s) => { const from = t; t += s.len; return { ...s, from }; });
  const cur = seq.reduce((a, s) => (f >= s.from ? s : a), seq[0]);
  const local = f - cur.from;
  const last = seq[seq.length - 1];
  const keyNow = cur.name === "keys" ? KEYS.filter(([k]) => local >= k && local < k + 26).pop() : undefined;
  return (
    <Out len={SCENES.demo[1]} style={{ padding: "0 0 40px 120px", flexDirection: "row", alignItems: "center", gap: 60 }}>
      <div style={{ width: 400 }}>
        <div style={reveal(f, 4)}>
          <Eyebrow>Figure 1 · the real page, live</Eyebrow>
        </div>
        <div key={cur.name} style={{ marginTop: 56, ...reveal(f, Math.max(cur.from, 10), 24, 24) }}>
          <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 22, color: C.muted, letterSpacing: "0.08em" }}>
            {String(seq.indexOf(cur) + 1).padStart(2, "0")} / {String(seq.length).padStart(2, "0")}
          </div>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 56, lineHeight: 1.1, color: C.ink, marginTop: 14 }}>{cur.title}</div>
          <P style={{ fontSize: 28 }}>{cur.note}</P>
          <div style={{ fontFamily: sans, fontSize: 20, color: C.faint, marginTop: 18 }}>{cur.cite}</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 50 }}>
          {seq.map((s) => (
            <div key={s.name} style={{ height: 4, flex: 1, borderRadius: 9, background: C.hair, overflow: "hidden" }}>
              <div style={{ height: "100%", background: C.ink, transformOrigin: "left", transform: `scaleX(${interpolate(f, [s.from, s.from + s.len], [0, 1], clamp)})` }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", ...reveal(f, 0, 30, 60) }}>
        <Browser width={1160} cam={cur.cam.map(([fr, ...r]) => [fr + cur.from, ...r]) as Cam}>
          {seq.map((s) => (
            <Sequence key={s.name} from={s.from} durationInFrames={s === last ? SCENES.demo[1] - s.from : s.len} layout="none">
              {s === last ? <FreezeAfter len={s.len} name={s.name} /> : <Clip name={s.name} />}
            </Sequence>
          ))}
          {f < INTRO && <Clip name="play" freezeAt={0} />}
        </Browser>
        {keyNow && (
          <div style={{ position: "absolute", right: 36, bottom: 36, minWidth: 92, height: 92, padding: "0 24px", borderRadius: 20, background: C.ink, color: C.paper, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 40, fontWeight: 600, opacity: 1 - ease(f - cur.from, keyNow[0] + 16, keyNow[0] + 26), boxShadow: "0 20px 40px -18px rgba(0,0,0,0.5)" }}>
            {keyNow[1]}
          </div>
        )}
      </div>
    </Out>
  );
};
// plays a clip, then holds its last frame
const FreezeAfter: React.FC<{ len: number; name: string }> = ({ len, name }) => {
  const f = useCurrentFrame();
  return f < len ? <Clip name={name} /> : <Clip name={name} freezeAt={len - 1} />;
};

/* 7. Findings */
// sectors with more permits than new graduates; from 2024 against 2023 graduates (estimate)
const OVER: [string, number, boolean][] = [["2020", 4, false], ["2021", 4, false], ["2022", 8, false], ["2023", 9, false], ["2024", 9, true], ["2025", 8, true]];
const Findings = () => {
  const f = useCurrentFrame();
  const yi = Math.min(OVER.length - 1, Math.max(0, Math.floor((f - 60) / 56)));
  const [yr, n, est] = OVER[yi];
  const shown = f < 60 ? 0 : n;
  return (
    <Out len={SCENES.findings[1]} style={{ padding: "100px 150px" }}>
      <div style={reveal(f, 4)}>
        <Eyebrow>What it shows</Eyebrow>
      </div>
      <div style={{ display: "flex", gap: 90, marginTop: 60, alignItems: "center" }}>
        <div style={{ width: 760, ...reveal(f, 20) }}>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 180, lineHeight: 0.95, color: C.ink }}>
            4 <span style={{ color: C.faint }}>→</span> <Mark c={C.permit}>9</Mark>
          </div>
          <P style={{ fontSize: 34, color: C.ink }}>of 14 sectors had more permit workers than new graduates, 2020 to 2023.</P>
          <P style={{ fontSize: 26, ...reveal(f, 400) }}>Measured against 2023 graduates, it stays at 8 or 9 through 2025.</P>
        </div>
        <div style={reveal(f, 40)}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 74px)", gap: 14 }}>
            {Array.from({ length: 14 }, (_, i) => (
              <div key={i} style={{
                height: 74, borderRadius: 2, background: i < shown ? (est ? C.permitLight : C.permit) : "rgba(27,194,238,0.3)",
              }} />
            ))}
          </div>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 52, color: C.ink, marginTop: 24, display: "flex", alignItems: "baseline", gap: 18 }}>
            {f < 60 ? "" : yr}
            {f >= 60 && est && <span style={{ fontFamily: sans, fontSize: 24, color: C.muted }}>estimate, vs 2023 graduates</span>}
          </div>
        </div>
      </div>
      <Source>Measure: permits issued ÷ graduates working in the sector one year after graduating (NFQ levels 7 to 10). Sources: DETE; CSO HEO08 and HEO18.</Source>
      <div style={{ display: "flex", gap: 40, marginTop: 60 }}>
        <Bezel style={{ flex: 1, ...reveal(f, 440, 30, 40) }} inner={{ padding: "30px 38px" }}>
          <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 18, letterSpacing: "0.08em", color: C.muted }}>HEALTH & SOCIAL CARE · 2023</div>
          <div style={{ fontFamily: sans, fontSize: 32, color: C.ink, marginTop: 14 }}>
            <Mark c={C.permit}>10,037 permits</Mark> vs <Mark c={C.grad}>4,210 new graduates</Mark>
          </div>
        </Bezel>
        <Bezel style={{ flex: 1, ...reveal(f, 520, 30, 40) }} inner={{ padding: "30px 38px" }}>
          <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 18, letterSpacing: "0.08em", color: C.muted }}>GRADUATES FINDING WORK · CSO HEO18</div>
          <div style={{ fontFamily: sans, fontSize: 32, color: C.ink, marginTop: 14 }}><b style={{ fontWeight: 700 }}>81%</b> working one year after graduating, 83% after two</div>
        </Bezel>
      </div>
    </Out>
  );
};

/* 8. Limits */
const LIMITS = [
  { t: "Not the same people", d: "The counts can overlap: an international graduate may also hold a permit." },
  { t: "Permits include renewals", d: "Renewals were 14 to 17% of permits in 2017 to 2019, so 9 sectors could be 8." },
  { t: "Graduates stop at 2023", d: "The CSO has not published later years, so 2024 to 2026 use 2023 graduates and are marked as estimates." },
];
const Limits = () => {
  const f = useCurrentFrame();
  return (
    <Out len={SCENES.limits[1]} style={{ padding: "110px 150px" }}>
      <div style={reveal(f, 4)}>
        <Eyebrow>Limits we kept in mind</Eyebrow>
      </div>
      <div style={{ display: "flex", gap: 40, marginTop: 80 }}>
        {LIMITS.map((l, i) => (
          <Bezel key={l.t} style={{ flex: 1, ...reveal(f, 30 + i * 130, 30, 50) }} inner={{ padding: "44px 44px 52px", height: 440 }}>
            <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 20, color: C.muted, letterSpacing: "0.08em" }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 46, lineHeight: 1.1, color: C.ink, marginTop: 26 }}>{l.t}</div>
            <P style={{ fontSize: 28 }}>{l.d}</P>
          </Bezel>
        ))}
      </div>
    </Out>
  );
};

/* 9. Close */
const Authors: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ display: "flex", gap: 56, fontFamily: sans, fontSize: 24, color: C.ink, ...style }}>
    <span><b style={{ fontWeight: 700 }}>Sami Haroon</b> · samiharoon.khan2@mail.dcu.ie</span>
    <span><b style={{ fontWeight: 700 }}>Zhou Hao</b> · zhou.hao@mail.dcu.ie</span>
  </div>
);
const Close = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "0 170px", justifyContent: "center" }}>
      <div style={reveal(f, 4)}>
        <Eyebrow>Thank you</Eyebrow>
      </div>
      <H2 style={{ fontSize: 104, ...reveal(f, 12, 30, 60) }}>
        Irish Job Market Prospects
        <span style={{ display: "block", fontSize: 64, fontWeight: 400, color: C.muted, marginTop: 18 }}>In 9 of 14 sectors, overseas hires now outnumber new graduates.</span>
      </H2>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 80, fontFamily: sans, fontSize: 26, color: C.muted, ...reveal(f, 40) }}>
        <Authors />
        <span style={{ fontFamily: sans, fontSize: 20, lineHeight: 1.5, maxWidth: 1500 }}>Data: DETE · CSO · HEA · Eurostat · Department of Justice. Key references: Cleveland & McGill (1984); Robbins & Heiberger (2011); Segel & Heer (2010); Heer & Robertson (2007); Shneiderman (1996); EITI (2024). Full references and AI declaration in the report. Narration: ElevenLabs voice clone of Sami Haroon.</span>
      </div>
    </AbsoluteFill>
  );
};

const PARTS: [keyof typeof SCENES, React.FC][] = [
  ["title", Title], ["why", Why], ["data", Data], ["explore", Explore], ["design", Design],
  ["demo", Demo], ["findings", Findings], ["limits", Limits], ["close", Close],
];

/* Chapter rail along the bottom */
const CHAPTERS: [keyof typeof SCENES, string][] = [
  ["why", "Why"], ["data", "Data"], ["explore", "Explore"], ["design", "Design"], ["demo", "Demo"], ["findings", "Findings"], ["limits", "Limits"],
];
const Rail = () => {
  const f = useCurrentFrame();
  const vis = ease(f, SCENES.why[0], SCENES.why[0] + 24) * (1 - ease(f, SCENES.close[0] - 12, SCENES.close[0] + 12));
  return (
    <div style={{ position: "absolute", left: 150, right: 150, bottom: 30, display: "flex", gap: 10, opacity: vis }}>
      {CHAPTERS.map(([k, label]) => {
        const [a, len] = SCENES[k];
        const on = f >= a && f < a + len;
        return (
          <div key={k} style={{ flex: len }}>
            <div style={{ height: 3, borderRadius: 9, background: C.hair, overflow: "hidden" }}>
              <div style={{ height: "100%", background: C.ink, opacity: on ? 0.75 : 0.3, transformOrigin: "left", transform: `scaleX(${interpolate(f, [a, a + len], [0, 1], clamp)})` }} />
            </div>
            <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 8, color: on ? C.ink : C.faint }}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};
const Inner = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    {PARTS.map(([k, Part]) => (
      <Sequence key={k} from={SCENES[k][0]} durationInFrames={SCENES[k][1]}>
        <Part />
      </Sequence>
    ))}
    <Rail />
  </AbsoluteFill>
);

// The voice-over is one continuous take; warp.json (from sync_video.py) maps each output frame
// to a frame of the timeline above, so every scene appears just before its line is spoken.
const OUT = warp.anchors.map((a) => a[1]);
const SRC = warp.anchors.map((a) => a[0]);
export const DURATION = warp.frames;
export const Screencast = () => {
  const f = useCurrentFrame();
  return (
    <Freeze frame={Math.round(interpolate(f, OUT, SRC, clamp))}>
      <Inner />
    </Freeze>
  );
};
