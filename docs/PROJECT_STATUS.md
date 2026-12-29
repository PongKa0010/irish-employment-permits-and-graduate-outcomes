# Project status

Updated 25 November 2026. Deadline: 27 November 2026, 23:59 on Loop.

## Where we are

- **Question and chart agreed.** Irish Job Market Prospects, New Graduates vs Overseas Hiring: one
  butterfly chart of new graduates against employment permits by sector, 2020 to 2026, in
  `viz/index.html`. The page reads as a one-page brief with four story steps, a folded plain data table and
  method notes. It has one graph only: no key-number cards and no heatmap, so it cannot be read as a dashboard.
- **Data pipeline done.** Raw files → silver tables (notebook 01) → gold tables (notebooks 02 and 03).
  62 `assert` checks re-add every published total.
- **Exploration done.** Draft charts for Q1 to Q7 in `figures/drafts/` (notebook 04). They may appear in
  the report only as labelled exploratory figures. They keep their original colours (blue and plum), which
  predate the EITI style; that is part of the design story.
- **Screencast built.** 4:47, silent, rebuilt from the real page (`video/`). The voice-over script is
  `video/VOICEOVER.md`.
- **Style fixed.** EITI data visualisation style guide; the rules are in `docs/DESIGN.md`.
- Pull requests #1 to #8 are merged. #8 added HEA graduate counts for 2024 and 2025.

## What we submit

| Item | Details |
|---|---|
| Report | PDF or Word, 6 to 8 pages, lecturer's template headings (abstract, dataset, data processing, visualisation, conclusion, references, AI declaration). Must include a photo of our hand sketch. |
| Video link | A `.txt` file with a link to the screencast (unlisted YouTube or shared Drive). Under 5:00. |
| Code | A zip of the notebooks, `viz/` and `video/`. |

Only one graph may be presented as the explanatory submission; more than one cuts the visualisation
mark by 50%. Marking: dataset 30%, visualisation 50% (graph choice 12, difficulty and interactivity 8,
design and style 30), report and video 20%.

## Numbers checked against the brief

All figures in the project brief reproduce from our data, except two that must be corrected in the report:

- Q3 "Health stays the biggest": not in 2022, when ICT had more permits (10,832 against 9,791).
- "Eurostat marks Ireland's data as low reliability for 2016 to 2025": the flag only appears from 2021.

Q4 permits issued (16,383 in 2019) include renewals (2,220); new permits alone were 14,163.

## Main findings

- Sectors where permits outnumber new graduates: 4 in 2020, 4 in 2021, 8 in 2022, 9 in 2023.
  Measured against 2023 graduates, 9 in 2024 and 8 in 2025.
- Health and social care, 2023: 10,037 permits against 4,210 new graduates (2.4 per graduate).
- ICT, 2022: 10,832 permits, 4.6 per new graduate.
- Education, retail and public administration stay under 0.1 permits per graduate from 2020 to 2023.
- 81% of 2019 graduates domiciled in Ireland were working one year after graduating, 83% after two (HEO18).

## Graduate data after 2023

We searched for graduates working in each sector after 2023 and found none:

- CSO HEO08 (checked through the PxStat API, last updated February 2026) stops at the 2022 graduates.
- HEA graduate data (`data/raw/Graduates_for_2024.csv`, `Graduates_for_2025.csv`) counts everyone who
  graduated, by field of study: 76,400 in 2024 and 79,695 in 2025. HEO08 counted 32,380 graduates in work
  in 2023, so swapping sources would cut every ratio by more than half. We use these files only as context
  (graduate numbers rose 4.3% from 2024 to 2025).
- The HEA Graduate Outcomes Survey dashboard gives sector shares for the classes of 2023 and 2024, but as
  survey percentages (about 50% response), not counts.

So 2024 to 2026 stay estimates against 2023 graduates, and the report says so.

## Caveats to state in the report

- CSO graduate outcomes stop at 2023 (the 2022 graduates, one year on). 2024 to 2026 compare permits with
  2023 graduates and are marked as estimates.
- Permits include renewals, not only new hires.
- The two counts can overlap: an international graduate can hold a permit.
- Neither source records work experience, and HEO18 counts any job, not only one that suits the degree.
- 2026 is partial: permits run to September, visas to 31 August.
- 186 permits in 2025 and 6 in 2026 have no sector.
- DETE changed its sector groups in 2020, so sector trends start in 2020.
- CSO tables use nationality (HEO01) or domicile (HEO17, HEO18), which are not the same.
- HEO18 traces only 12% to 27% of non-Irish graduates, so their rates rest on small numbers.
- Eurostat flags Ireland's 2021 to 2025 change-of-status data as low reliability.
- Some visa cells are hidden in the source (`*`), and visa-exempt nationalities are missing.

## Still to do

| Task | Owner |
|---|---|
| Record the voice-over, add it to the video, upload unlisted, write the `.txt` link file. | Sami |
| Report, 6 to 8 pages, in our own words, with the design reasons from `docs/DESIGN.md` and the AI declaration. | Both, split by section |
| Confirm the source link for the Department of Justice visa data. | Zhou Hao |
| Decide: new or all permits in Q4; whether to opt in to the CSO event (January 2027). | Both |
| Zip the code, check every file opens, submit on Loop. | One of us |
