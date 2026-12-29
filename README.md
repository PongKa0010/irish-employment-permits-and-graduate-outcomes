# Irish Job Market Prospects

**New Graduates vs Overseas Hiring.** Who fills Ireland's jobs: its own new graduates, or overseas hires
on employment permits? A sector-by-sector comparison, 2020 to 2026.

DCU CSC1143/CSC1175 Data Visualisation assignment by **Sami Haroon** (samiharoon.khan2@mail.dcu.ie)
and **Zhou Hao** (zhou.hao@mail.dcu.ie).

Open `viz/index.html` in any browser to use the chart. It works offline.

**Finding:** permit workers outnumber new graduates in 9 of 14 sectors in 2023, up from 4 in 2020.

Project status, findings and what is left: [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md).

## What is in this repo

```
data/raw/                     original files, exactly as downloaded (do not edit)
data/silver/notebook_pandas/  cleaned tables made by notebook 01
data/gold/python_pandas/      tables that answer the project questions (notebooks 02 and 03)
notebooks/
  01_pandas_data_cleaning_EN.ipynb            main cleaning notebook (all raw files)
  01_data_audit_of_permits_sector_2025.ipynb  first audit of one permit file
  02_permits_vs_graduates_by_sector.ipynb     joins permits and graduates by sector (the chart's data)
  03_gold_tables.ipynb                        one gold table per project question (Q1 to Q7)
  04_draft_charts.ipynb                       exploratory draft charts for Q1 to Q7 and the main chart
figures/drafts/               PNG drafts made by notebook 04
viz/index.html                the main chart as a one-page brief
viz/build_data.py             writes the gold sector table into viz/index.html
viz/fonts/                    Metropolis font files (public domain)
video/                        the screencast (Remotion), voice-over script in video/VOICEOVER.md
docs/DESIGN.md                design system: colours, type, layout, components
docs/PROJECT_STATUS.md        status, checked findings, caveats, what is left
docs/report/                  report draft (Word), to finish and export as PDF for Loop
requirements.txt              Python packages
```

## Data sources

| Files in `data/raw/` | Source | What it is |
|---|---|---|
| `permits_sector_*.xlsx` | [DETE employment permit statistics](https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/statistics/) | Permits issued by sector and month, 2017 to 2026 |
| `permits_nationality_*.xlsx` | DETE (same page) | Permits issued by nationality, 2017 to 2026 |
| `permits_companies_2026.xlsx` | DETE (same page) | Permits by employer, 2026 |
| `HEO08.csv`, `HEO10.csv` | [CSO Higher Education Outcomes](https://data.cso.ie/table/HEO08) | Graduates by sector of employment, one to ten years after graduating |
| `HEO01.csv`, `HEO17.csv` | CSO Higher Education Outcomes | Graduates by nationality (HEO01) and domicile (HEO17) |
| `HEO18.csv.gz` | CSO Higher Education Outcomes | Graduate outcomes: working, studying, not found |
| `eurostat_migr_resfirst_IE.csv` | [Eurostat migr_resfirst](https://ec.europa.eu/eurostat/databrowser/view/migr_resfirst/default/table) | First residence permits, Ireland |
| `eurostat_migr_reschange_IE.csv` | [Eurostat migr_reschange](https://ec.europa.eu/eurostat/databrowser/view/migr_reschange/default/table) | Change of residence permit reason, Ireland |
| `doj_visa_applications_year_nationality.csv` | Department of Justice | Visa applications and decisions |
| `Graduates_for_2024.csv`, `Graduates_for_2025.csv` | [HEA graduate data](https://hea.ie/statistics/data-for-download-and-visualisations/access-our-data/access-our-data-graduates/) | NFQ level 7+ graduates by field of study and domicile, 2024 and 2025 (rounded to 5) |

2026 is partial: permits run January to September, visas to 31 August. CSO graduate outcomes stop at 2023
(the 2022 graduates, one year on). The HEA files count all graduates by field of study, not graduates
working in each sector, so the chart does not use them (see `docs/PROJECT_STATUS.md`).

## Setup

You need Python 3.12 or newer and git.

```bash
git clone https://github.com/SamiHK/DCU-mcm-irish-employment-permits-data-visualizations.git
cd DCU-mcm-irish-employment-permits-data-visualizations
```

macOS or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Windows:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Quick check that the data is there (prints permits issued per year, 11361 for 2017 and 29989 for 2026):

```bash
python -c "import pandas as pd; t = pd.read_csv('data/silver/notebook_pandas/permits_nationality_reported_totals_2017_2026.csv'); print(t[t.measure == 'issued'][['year', 'reported_total']].to_string(index=False))"
```

## Run the notebooks

Run them in order, 01 to 04, with Run All in Jupyter Lab, or all at once:

```bash
cd notebooks
for nb in 01_pandas_data_cleaning_EN 02_permits_vs_graduates_by_sector 03_gold_tables 04_draft_charts; do
  jupyter nbconvert --to notebook --execute --inplace $nb.ipynb
done
```

Each takes seconds. Every check uses `assert` (62 in total), so a mistake stops the notebook instead
of reaching the chart. To run notebooks 01 to 03 without writing files, set `EXPORT_CSV = False` where each one defines it.

On macOS or Linux, `git status` then shows the silver `.gz` files as changed. The data is identical; only
the line endings differ because they were first made on Windows. Undo it with `git checkout -- data/silver`.

## Cleaned tables

In `data/silver/notebook_pandas/`. Every table is in long format (one row per value) and keeps
`source_file` and `source_row`, so any number can be traced back to the raw file.

| Table | Use it for |
|---|---|
| `permits_sector_annual_2020_2026.csv` | Permits by sector and year |
| `permits_sector_monthly_2020_2026.csv` | Permits by sector and month |
| `permits_sector_legacy_monthly_2017_2019.csv` | Old sector groups, 2017 to 2019 (not comparable with 2020 on) |
| `permits_nationality_2017_2026.csv` | Permits by country and year |
| `permits_nationality_reported_totals_2017_2026.csv` | Official yearly totals |
| `heo01.csv.gz`, `heo08.csv.gz`, `heo10.csv.gz`, `heo17.csv.gz`, `heo18.csv.gz` | CSO graduate counts, sectors and outcomes |
| `eurostat_migr_reschange_ie.csv.gz` | Students changing to work or other permission |
| `visa_applications_long.csv` | Visa decisions by year and nationality |

Useful columns: `value_status` (`reported`, `missing_in_source`, or why a value is blank),
`is_partial_year` (`True` for 2026), `low_reliability` (Eurostat's own flag).

## Gold tables

In `data/gold/python_pandas/`. Notebook 03 checks the project brief's numbers against them with `assert`.

| Table | Question |
|---|---|
| `permits_vs_graduates_by_sector_2020_2026.csv` | Main chart: permits and new graduates per sector; graduates blank after 2023 (notebook 02) |
| `q1_permits_by_year_2017_2026.csv` | Q1 permits issued, refused and withdrawn per year, with a full-year pace for 2026 |
| `q2_permits_by_nationality_2017_2026.csv` | Q2 permits and share by nationality and year |
| `q3_permits_by_sector_2020_2026.csv` | Q3 permits and share by NACE section and year |
| `q4_graduates_vs_permits_2017_2019.csv` | Q4 NFQ 7+ graduates by nationality group against permits issued |
| `q5_graduates_working_in_ireland_2010_2022.csv` | Q5 share working in Ireland one year on, Irish and non-Irish, with `coverage_pct` |
| `q5_graduates_not_captured_by_years_since.csv` | Q5 share not found in Irish records, by years since graduating |
| `q6_student_status_changes_2008_2025.csv` | Q6 students moving from study to work or other permission |
| `q7_long_term_visa_refusals_2017_2026.csv` | Q7 long-term visa refusal rate, with suppressed cell counts |

## The chart

`viz/index.html` is a single file with the data inside it, so it opens offline from any folder.
It reads top to bottom as a brief: the finding, two guiding questions, Figure 1, the numbers behind it,
and method and limits. Figure 1 is the only graph on the page.

- **Figure 1:** new graduates on the left, permits on the right, one row per sector, sorted by permits
  per graduate, with a dashed line where they are equal. Four story steps (2020, 2022, 2023, 2025) set
  the year and pick out the sectors that matter. Play runs 2020 to 2026; from 2024 the graduate bars
  repeat 2023 and are marked as estimates.
- **Hover or keyboard:** a card with a plain-language reading, both counts and their change, a trend line
  and cues from the data. Tab into the chart, up and down between sectors, left and right through the years.
- **The numbers behind it:** a plain table, folded by default, with permits per graduate, permits and graduates.

After the gold table changes, refresh the data in the page with `python3 viz/build_data.py`.

## Style

The page and the video follow the
[EITI data visualisation style guide](https://eiti.org/sites/default/files/EITI%20data%20visualisation%20style%20guide.pdf)
(September 2024): Metropolis with weight for hierarchy, navy text, a flat white page, cyan for graduates,
orange for permits, and a grey band for estimated years. The colour pairs pass a colour-blindness check and
every text colour meets 4.5:1 contrast. If Metropolis cannot load, the page falls back to the system
sans-serif font. Full rules in [`docs/DESIGN.md`](docs/DESIGN.md).
