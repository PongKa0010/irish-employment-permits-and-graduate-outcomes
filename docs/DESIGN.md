# Design system: Irish Job Market Prospects

The rules behind `viz/index.html` and the screencast. They follow the
[EITI data visualisation style guide](https://eiti.org/sites/default/files/EITI%20data%20visualisation%20style%20guide.pdf)
(September 2024) and read like a one-page policy brief.

## 1. Atmosphere

A restrained policy brief: a white page, navy type, thin rules instead of cards, and one strong figure.
Density is balanced, so there is room to read but no empty decoration. The layout is left aligned and
reads top to bottom: masthead, finding, figure, the numbers behind it (folded), method. Motion only carries meaning
(rows re-sorting, numbers counting, the break-even line moving).

## 2. Colour and roles

- **EITI navy** (#132856): all text, rules, the play button, focus rings. 14.3:1 on white.
- **Slate text** (#5A6782): secondary text, captions, metadata. 5.7:1.
- **Faint text** (#6B7690): the quietest labels. 4.6:1.
- **Paper** (#FFFFFF): page and panels.
- **Hairline** (#E5E5E5): 1px dividers and grid lines.
- **Receding band** (#F0F1F4): background for estimated years (2024 to 2026).
- **Graduates cyan** (#1BC2EE): graduate bars and legend dots only, never text.
- **Permits orange** (#F29F05): permit bars, legend dots and section markers only, never text.
- **Hover-card zones, 9 steps, each doubles:** #132856, #165B89, #4FB3DD, #87E3FA, #E5E5E5, #FBD27A, #EE8A12,
  #D24228, #8A2318. White text on the two darkest steps of each side, navy text on the rest.

The cyan and orange pair passes the colour-blindness check (ΔE 23.9). Every text colour passes 4.5:1.

## 3. Typography

- **Family:** Metropolis (public domain), local files in `viz/fonts/`, then the system sans-serif as a fallback.
- **Hierarchy by weight:** Bold for titles and the year, Medium for labels and data values,
  Regular for body text, Light for source lines.
- **Scale:** headline 30 to 44px (clamp), section title 26px, standfirst 20px, body 15 to 16px,
  labels 13px, figure labels 12px upper case with 0.08em tracking.
- **Line length:** standfirst up to 62 characters, body up to 80.
- **Not used:** serif or monospace fonts on the page, coloured text, italics for emphasis.

## 4. Components

- **Masthead and footer:** upper-case meta line above a 3px navy rule; footer below one.
- **Section head:** a number with a short orange rule, a figure label, a title and one or two lines of context.
- **Story steps:** flat buttons, at least 44px tall, with an orange left rule when selected. Each sets the year,
  picks out the sectors that matter and writes a one-line caption.
- **Controls:** a navy round play button, the year in Bold, a slider whose estimated years sit on the grey band.
- **Hover card:** flat white panel, 1px border, light shadow, plain-language reading, two bars, a sparkline and cues.
- **Data table:** plain numbers in a native `<details>` block, folded by default, a grey header band over the
  estimated years and a segmented control in navy. No colour scale, so the page holds one graph only.

## 5. Layout

- Max width 1160px, 32px side padding (16px on phones).
- Order follows the EITI chart elements: figure label, title, subtitle, figure, legend, source.
- Sections are separated by hairlines and 40 to 48px of space.
- Below 860px the guiding questions and method and limits become one column;
  below 520px everything is one column. The chart keeps its width and scrolls sideways inside its box.

## 6. Motion

- One easing curve, `cubic-bezier(0.32, 0.72, 0, 1)`, 750ms for re-sorting rows and bars.
- Only `transform` and `opacity` animate.
- All motion stops under `prefers-reduced-motion`.

## 7. Not used

- Cream paper, pill labels, nested card frames, soft glows, grain, gradients.
- More than two series colours in the figure.
- Colour as the only cue: the zones have labels, estimates have "≈" and the grey band.
- Emoji, decorative icons, filler copy.
