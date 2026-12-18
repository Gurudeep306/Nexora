# 08 — Timeless: what lasts, the 30‑year rule set, and a challenge to "Ink"

Date: 2026-12-16. Round 2 (deeper). Read with 01, 02, 03 and 07.
Method: about 50 searches and page reads. Primary sources were read where they could be reached: the
Vignelli Canon (full PDF text extracted with `pdftotext`), Linear's own design posts (2024, 2025, 2026),
NN/g, Practical Typography, A List Apart, W3C, MDN, the Rams Foundation and Mozilla. Where only secondary
coverage exists (for example, the New Yorker piece on the "Claude aesthetic"), this says so.
Contrast ratios are WCAG 2.x, computed with the script
`<scratch>/r8tools/pal.py` (OKLCH → sRGB → relative luminance).
Numbered sources are at the end ([S1] …).

---

## 0. The verdict in one paragraph

Looks that last are built from **structure** (grid, proportion, a small set of type sizes, white space)
and **one meaningful signal** (Leica's red dot, The Economist's red box since 1959, Braun's coloured
function buttons, hyperlink blue since 1993). Looks that date are built from **effects** (gloss,
leather, glass, soft shadows, gradients, flat cartoon people, morphing shapes). Every effect era in UI
lasted 4–8 years and then was called "cheesy", "lazy" or "zombie" by the same industry that adopted it.
Round 1's "Ink" is mostly on the right side of that line, but **three of its surface choices — cream
paper, a rust‑orange accent and big italic serif display type — are exactly the 2026 "Claude aesthetic"
the New Yorker called out in June 2026** [S30][S31]. Keep the idea (the one line and the full stop);
change the skin: neutral paper, **blue‑black ink** (the ink Indian students actually wrote with), a true
**vermilion** full stop that appears only as a dot, a serif used as a *book text face* not a hero
gimmick, and no animated flourishes outside three moments.

---

## 1. What aged well and what aged badly (dated evidence)

### 1.1 Aged well — and why

| Work (date) | What it is | Why it lasts | Source |
|---|---|---|---|
| **International Typographic Style** (Switzerland, 1950s–60s) | Asymmetric layouts on a grid, sans serif, flush‑left ragged‑right, objective black‑and‑white photography instead of illustration | Structure carries the page, not ornament; the grid is "the most legible and harmonious means for structuring information" | [S7][S8] |
| **Müller‑Brockmann, *Grid Systems*** (1981) | The handbook of the modular grid | Still the reference 45 years on; taught now as a tool, not a dogma | [S9] |
| **Vignelli Canon** (2010, practice from 1960s) | Grids, four to twelve typefaces, two type sizes per page, white space | Written explicitly *against* fashion: "We are definitively against any fashion of design and any design fashion … We like a typography … that doesn't follow trends" | [S1] |
| **Penguin / Tschichold** (1947–49) | Four‑page *Penguin Composition Rules* + a grid for every series | Standardised spacing, capitals, figures and margins; covers in Gill Sans; the system survived 75+ years of Penguin | [S10][S11] |
| **Braun / Rams** (1955–1995) | Grey, white, black; colour only on switches with "a clearly recognisable indicating function" (FM blood orange, phono honey yellow, power leaf green) | Colour has a job, so it never goes out of fashion; "the more complex the product, the less bright colour" | [S4][S5] |
| **Rams' ten principles** (1970s; *Less but Better* 1995) | Good design is unobtrusive, honest, long‑lasting, "as little design as possible" | Principle 7: good design avoids fashion and therefore lasts | [S3] |
| **Otl Aicher, Munich 1972** | Pictograms drawn on one square grid at 45°/90° | A strict construction grid made ~180 symbols one family; copied by the US DoT in 1974 | [S12] |
| **Susan Kare, Macintosh** (1984) | Icons on a 32×32, black‑and‑white grid, no antialiasing | Trash, folder, ⌘ cloverleaf still read 40 years later; the constraint "was actually an asset" | [S13] |
| **Patek Philippe Calatrava** (1932) and **Rolex Explorer 3‑6‑9** (1952–53) | Sparse dials, few numerals, legibility first | The Calatrava layout "has since been replicated thousands of times"; the Explorer dial is among the most recognisable layouts | [S14][S15] |
| **Leica M** (M3 1954 → today) | "Das Wesentliche" (the essential): reduction, clear lines; "evolution, not revolution" | The M body has "remained virtually unchanged for decades"; one red dot | [S16][S17] |
| **The Economist** | Red box since 1959; 2018 redesign changed type (Milo Serif + Econ Sans) but kept box, grid and voice | Identity lives in one shape and one colour, so type can be refreshed without losing it | [S18][S19] |
| **New York Times** | Cheltenham (1896–98) headlines, Imperial text, Franklin for navigation and meta | A serif for reading, a grotesk for furniture: a 100‑year division of labour | [S20][S21] |
| **Monocle** (2007) | Plantin, three‑column grid, chosen to signal "old journalistic values" | Refreshed after ten years only at the level of point size and grid | [S22] |
| **Hermès orange** (1942) | Wartime supply accident, then kept deliberately | One colour owned for 80 years; used on the box, not on everything | [S23] |
| **Hyperlink blue** (Mosaic 0.13, April 1993) | Blue = clickable, purple = visited | The longest‑lived colour *convention* in software; Berners‑Lee: "it is just a default" — and that is why it lasted | [S24] |
| **MUJI / Kenya Hara** | Emptiness (*ku*), white as "a colour from which colour has escaped" | Not minimalism as a style: emptiness as room for the user | [S25] |
| **Linear 2024 → 2026** | 98 theme variables → 3 (LCH); 2026: warmer, less saturated grey, fewer and smaller icons, no coloured icon tiles, dimmer sidebar, softer dividers | "Don't compete for attention you haven't earned"; "Structure should be felt not seen" | [S26][S27][S28] |

### 1.2 Aged badly — and when the turn came

| Style (peak) | What it was | How it dated (dated evidence) | Source |
|---|---|---|---|
| **Skeuomorphism** (iOS 1–6, 2007–2012) | Stitched leather, felt, wood, paper tear | Forstall left Oct 2012; iOS 7 (2013) removed "all signs of gloss, shine, and skeuomorphism"; Ive: "bringing order to complexity" | [S32][S33] |
| **Aero glass** (Vista, 2007) | Translucent, GPU‑heavy chrome | Microsoft dropped it in Windows 8 and called it "cheesy" and "dated" | [S34] |
| **Metro** (2010–2015) | Swiss‑inspired flat tiles, huge type | Principle survived (Fluent, 2017); the tile look did not | [S35] |
| **iOS 7 extreme flat** (2013) | Hairline Helvetica Neue Ultralight, no button shapes | Even its own HIG themes — Deference, Clarity, Depth — were criticised as in conflict; Apple thickened type and added depth within two years | [S36] |
| **Material 1 "paper"** (2014) → **Material You** (2021) → **M3 Expressive** (2025) | Paper‑and‑ink metaphor with shadows → wallpaper‑generated colour → morphing shapes, "more colorful and fun", rated "playful", "friendly", preferred by 18–24s | Google itself has reset the look roughly every 3–4 years; Expressive is explicitly aimed at youth and play — the opposite of the owner's brief | [S37][S38] |
| **Gradients** (Instagram icon, May 2016; the 2017 trend) | Sunset gradient mark | Criticised for low contrast and for "barely working on white or grey"; Instagram had to revise it in 2022 | [S39] |
| **Brutalism** (2014–2017) | Raw HTML, default fonts | Its founder: "I don't think that the visual appearance will last, but the thinking behind it will" | [S40] |
| **Corporate Memphis / Alegria** (Buck for Facebook, 2017) | Flat purple people with long limbs | 2021 *Wired*: "lazy"; 2022 companies moved back to 3D; 2023 "used as a form of parody" | [S41] |
| **Neumorphism** (2020) | Soft extruded shadows | Its own popularizer said ~80% of Dribbble shots failed WCAG; called a "zombie trend" | [S42] |
| **Liquid Glass** (iOS 26, 2025) | Refractive glass everywhere | Readability complaints from the first beta; Apple changed it during beta; Linear adopted the depth but **rejected refraction** because it "can make dense professional interfaces harder to read" | [S43][S44][S28] |
| **Stripe gradient wave** (2020–2025) | Iconic animated mesh | Stripe's head of design: it "didn't really scale well"; replaced January 2026 after five years of iteration | [S45] |
| **The "Claude aesthetic" / "tasteslop"** (2025–2026) | Beige and cream backgrounds, rusty orange accents, large italicised serif headlines, tracked‑out subheads, tickers | New Yorker (Kyle Chayka) June 2026; WIRED June 2026 ("tasteslop"); Creative Bloq May 2026 on Instrument Serif "starting to look lazy" | [S30][S31][S46][S47] |

### 1.3 The rules that fall out

1. **Structure lasts, effects expire.** Every effect in 1.2 lasted 4–8 years. Nothing in 1.1 depends on
   an effect. *Grid, proportion, type and white space are the only materials that have never dated.*
2. **Colour must have a job.** Braun's colours are functions, The Economist's red is a name, hyperlink
   blue is "you can click this", Leica's red is a signature. Decorative colour (gradients, per‑item
   rainbow, wallpaper colour) dates.
3. **One owned sign, used rarely.** Leica's dot, The Economist's box, Hermès' orange box: one shape or
   colour, applied with discipline, makes everything else free to be plain.
4. **Few type sizes, few faces, chosen for function.** Vignelli: "stick to one or two type sizes at the
   most"; making messages louder with size and weight is "intellectual vulgarity" [S1]. Serif for long
   reading, grotesk for furniture (NYT, Economist) is a century old; serif as a *mood signal* is a
   2025–26 trend.
5. **Honesty of material.** Rams: a product must not seem more than it is [S3]. On screen the honest
   material is light and type; fake glass, fake paper, fake clay and fake grain are costumes.
6. **Legibility wins every fight.** Neumorphism, Liquid Glass and Vignelli's own 1972 subway diagram
   (pulled in 1979 because riders could not relate it to the streets [S48]) all lost to legibility.
7. **Evolve, don't reinvent.** Leica's "evolution, not revolution"; Linear's 2026 refresh tuned greys and
   removed decoration rather than changing identity. A timeless system is one that can be *tuned*.
8. **Trends are the defaults of their tools.** Corporate Memphis spread through stock libraries; 2026's
   beige‑serif look spreads through AI design tools [S30]. Anything an AI design tool produces by
   default in 2026 will read as "2026" by 2030.

---

## 2. The 30‑year rule set for NexoraGuru

### 2.1 Grid

- **One modular grid, written as tokens.** 12 columns on desktop (divides by 2, 3, 4, 6), 8 on tablet,
  4 on phone. Vignelli's refinement: the gutter equals one line of type so text and pictures fall on the
  same grid [S1]. Our UI line is 24px, so the desktop gutter is **24px**.
- **Baseline unit 4px.** Every line height and vertical space is a multiple of 4. Trim text boxes with
  `text-box: trim-both cap alphabetic` as progressive enhancement (Chrome/Edge 133, Safari 18.2; not
  Firefox, not Baseline yet) [S49] — keep padding fallbacks.
- **Columns hold `minmax(0, 1fr)`** (existing repo rule) so nothing scrolls sideways.
- **Horizontal modules.** Pages also divide top‑to‑bottom (Vignelli's "modules"): page header band,
  content band, footer band — the same heights on every page of a kind, so pages feel uniform.

| | Phone (<640) | Tablet (640–1023) | Laptop (1024–1439) | Wide (≥1440) |
|---|---|---|---|---|
| Columns | 4 | 8 | 12 | 12 |
| Outer margin | **16** | 32 | 48 | 64 (content max 1280) |
| Gutter | 16 | 20 | 24 | 24 |
| Reading column | 100% − 32 | 640 | 680 (≈68ch at 18px) | 680, centred on columns 4–9 |
| Side rails (lesson list, TOC) | folded | one rail, 240 | 240 + 200 | 264 + 220 |

### 2.2 Spacing scale

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128` (px). Within a component use 4–16; between
components 24–32; between sections 48–96. Never invent a value outside the scale. White space carries
hierarchy before lines or boxes do ("White space provides the silence. That is the essence of our
typography" [S1]).

### 2.3 Type scale (classical ratio, double‑stranded)

Ratios from music, as Bringhurst describes the modular scale — "a prearranged set of harmonious
proportions" [S50]. Use the **perfect fourth (4:3 = 1.333)** on large screens and the **minor third
(6:5 = 1.2)** on phones, interpolated with `clamp()` between 360px and 1280px viewports (Utopia's method
[S51]). Two strands: UI base 16, reading base 18 (Tim Brown's double‑stranded scale [S50]).
*Not* the golden ratio: its aesthetic claims trace to 19th‑century myth (Devlin) and it is too steep
for interface type [S52].

| Role | Phone (1.2) | Tablet | Desktop (1.333) | Weight | Face |
|---|---|---|---|---|---|
| Caption / meta | 12/16 | 12/16 | 12/16 | 450 | Sans; mono only for numbers in code/data |
| Small UI | 13/20 | 14/20 | 14/20 | 450–500 | Sans |
| UI body | 16/24 | 16/24 | 16/24 | 400 | Sans |
| Reading body | 17/28 | 18/28 | 18/30 | 400 | Text serif (see 2.4) |
| H4 / card title | 18/24 | 19/28 | 21/28 | 550 | Sans |
| H3 | 20/28 | 22/28 | 24/32 | 550 | Sans |
| H2 | 23/32 | 26/32 | 28/36 (≈ 21.3×1.333) | 600 | Sans |
| H1 (page title) | 28/36 | 32/40 | 38/44 (≈ 28.4×1.333) | 600 | Sans, or text serif at 500 for lesson titles |
| Display (landing and sign‑in only, once) | 34/40 | 44/48 | 50/56, max 64/68 | 500 | Text serif, **upright**, never italic for emphasis |

Rules: at most **three sizes visible in one viewport** besides captions (Vignelli's two, plus the
caption). Tracking: −0.02em at ≥28px, −0.01em at 21–24px, 0 at body; caps never tracked out (existing
repo rule; also a 2026 "tasteslop" marker [S30]). Figures: tabular (`tnum`) in tables, timers, scores
and ranks; old‑style figures never in UI. Line length 45–90 characters, size 15–25px, leading 120–145%
for body (Butterick [S53]); the reading column above lands at ~68ch and 1.6–1.67.

### 2.4 Faces (free, open, chosen for long life)

| Job | Pick | Why it should still be right in 2056 | Licence |
|---|---|---|---|
| Interface | **Inter 4** (text + display optical sizes) | Neo‑grotesk in the Helvetica/Univers lineage that Vignelli endorsed; optical size axis fixes large sizes; Linear's choice [S26][S54] | OFL |
| Reading text (lessons, notes, editorials) | **Newsreader** (Production Type, commissioned by Google, "for continuous on‑screen reading", opsz axis Caption/Text/Display) — alternative **Source Serif 4** (Fournier‑based, five optical sizes, Adobe) [S55][S56] | Transitional/Fournier serifs are 250 years old; using a serif *for reading* is the NYT/Economist/Monocle division of labour, not a mood | OFL |
| Code | **JetBrains Mono** or **Geist Mono** (round 1) | Mono is functional, not stylistic | OFL |
| Devanagari | **Tiro Devanagari Hindi** (Hudson & Ross; Murty Classical Library origin; Latin companion) [S57] | Made for a scholarly book series; outlives any trend | OFL |

**Drop Instrument Serif.** It is the single most cited "tasteslop" face of 2025–26 [S46][S47].
Avoid Fraunces' soft "wonky" axes for the same reason. Keep display weights 500, not 300 (iOS 7's
Ultralight is the cautionary tale [S36]).

### 2.5 Proportion

- Page and frame shapes: **4:3** (perfect fourth) for figures and product stills, **3:2** (perfect fifth)
  for landing pictures, **1:√2** (A‑series, Vignelli's favoured paper [S1]) for printable sheets and
  certificates. No 16:9 for anything but video.
- Reading column : rail ≈ 3:1 on laptops (680 : 240 ≈ 2.8).
- Radii follow one family and are concentric (inner radius = outer − padding): **4** (chips, tags,
  inline code), **8** (buttons, fields, cards, tiles), **12** (sheets, dialogs, popovers), **full** only
  for avatars and the dot. No pills for buttons; very large radii are the 2025 M3 Expressive / Liquid
  Glass signature [S38][S43].

### 2.6 Colour

Why near‑black and near‑white, not `#000`/`#FFF`: pure white text on pure black causes halation and
Material and Apple both lift dark surfaces with lighter steps rather than shadows (round 1 §1). Why
**neutral** (chroma ≤ 0.004 in light): warm cream is the 2026 AI default [S30]; neutral white has been
the paper of every system in §1.1. Why **one signal colour** with a job: Braun, Leica, The Economist.

Three colour roles, each with one job (Braun's rule [S5]):

1. **Ink** (text and the primary button) — blue‑black. Indian students wrote in royal and blue‑black
   ink (Chelpark, Camlin [S58]); blue‑black iron‑gall ink was the ink of registers and records because
   it was permanent [S59]. It is also the owner's stated taste ("dark, a little bluish").
2. **Link** (interactive text, focus ring, current item, selection) — a brighter version of the same
   ink. Blue = clickable is the longest‑lived convention on the web (1993) [S24].
3. **Stop** (the brand full stop) — **vermilion / sindoor**, shown **only as a dot**: the logo's full
   stop, "you are here" on a progress line, the current step in an animation, "done". Never text, never
   a fill, never a border, never a state.

States (success, warning, error) are separate and always paired with words and an icon.

#### Dark — "Ink night" (default)

| Token | Hex | OKLCH | Contrast notes (WCAG 2) |
|---|---|---|---|
| bg | `#0D0E12` | 0.165 0.008 265 | — |
| surface‑1 (cards) | `#14161A` | 0.198 0.009 265 | 1.06 vs bg (elevation by lightness) |
| surface‑2 (wells, hover) | `#1B1D22` | 0.232 0.010 265 | |
| surface‑3 (menus, dialogs) | `#23262B` | 0.268 0.011 265 | |
| hairline (rows only) | `#2B2E34` | 0.300 0.011 265 | 1.42 vs bg |
| control edge (field line) | `#6B6F76` | 0.540 0.012 265 | 3.82 bg / 3.01 s3 (≥3:1, SC 1.4.11) |
| text | `#E8E9EC` | 0.935 0.004 265 | 15.9 bg / 12.5 s3 |
| text‑2 | `#B3B6BB` | 0.775 0.008 265 | 9.5 / 7.5 |
| text‑3 (meta) | `#95989F` | 0.680 0.010 265 | 6.7 / 5.3 |
| link / focus / current | `#87B3F4` | 0.760 0.105 258 | 9.0 / 7.1; on its fill use bg text (9.0) |
| stop (dot only) | `#F75F4C` | 0.680 0.190 30 | 6.2 bg / 4.8 s3 |
| success | `#5ECA91` | 0.760 0.130 158 | 9.5 / 7.5 |
| warning | `#EBB75B` | 0.810 0.125 80 | 10.5 / 8.3 |
| error | `#F16F7E` | 0.700 0.160 15 | 6.7 / 5.3 |
| primary button | fill `#E8E9EC`, text `#0D0E12` | | 15.9 |
| selection | `#152235` | 0.25 0.04 258 | text on it 13.2 |

#### Light — "Paper"

| Token | Hex | OKLCH | Contrast notes |
|---|---|---|---|
| bg | `#F9FAFB` | 0.984 0.0015 265 | neutral, not cream |
| surface‑1 | `#FFFFFF` | 1 0 0 | + soft shadow |
| surface‑2 | `#F0F1F3` | 0.958 0.003 265 | |
| surface‑3 | `#FFFFFF` + floating shadow | | |
| hairline | `#E0E1E4` | 0.910 0.004 265 | 1.25 vs bg |
| control edge | `#82858A` | 0.615 0.008 265 | 3.54 bg / 3.28 s2 |
| text (blue‑black ink) | `#151922` | 0.215 0.018 265 | 16.8 bg / 15.6 s2 |
| text‑2 | `#494D56` | 0.420 0.016 265 | 8.1 / 7.5 |
| text‑3 | `#636870` | 0.515 0.014 265 | 5.4 / 5.0 |
| link / focus / current | `#2855AD` | 0.470 0.150 262 | 6.7 / 6.2; white on fill 7.0 |
| stop (dot only) | `#CE2C1D` | 0.555 0.200 30 | 5.0 bg / 4.6 s2 |
| success | `#14764A` | 0.500 0.110 158 | 5.4 / 5.0 |
| warning | `#976213` | 0.540 0.110 70 | 4.9 / 4.6 |
| error | `#BA2840` | 0.520 0.180 18 | 5.8 / 5.4 |
| primary button | fill `#151922`, text `#F9FAFB` | | 16.8 |
| selection | `#DDE8FD` | 0.93 0.03 262 | text on it 14.3 |

Every text colour passes 4.5:1 on every surface; control edges pass 3:1. The stop and error are close
in hue (contrast 1.1 between them), which is why the stop is **only ever a dot** and an error is
**always** words + icon — they never share a shape. Write the palette in OKLCH (Baseline widely
available since May 2023 [S60]) so tones can be re‑tuned later, as Linear did twice, without
re‑picking 40 greys. Keep WCAG 2.x ratios as the gate: WCAG 3's contrast method is still undecided in
2026 and APCA was pulled from the draft in 2023 [S61].

Tones (the existing "two tones per mode" setting) can survive as *tunings* of the same hue: Graphite =
hue 265 chroma 0; Paper‑warm = hue 80 chroma 0.004 at most — never cream.

### 2.7 Materials

Light, type and two depths. In dark, elevation is lightness; in light, it is white plus one soft shadow
(`0 1px 2px rgb(21 25 34 / .06), 0 4px 16px rgb(21 25 34 / .06)`). **No textures, grain, glass, blur,
noise, glow, gradient, sheen, tilt or pointer‑following light.** This retires the eight "box
materials", specks, meteors, border trails and neon in today's kit (§1.2: every one of those families
has dated). The one exception that is honest: real photographs and real screenshots.

### 2.8 Motion

- **Purpose only**: show where something came from, what changed, or the next step of an algorithm.
- **Durations** (NN/g [S62]): 100–120ms feedback (toggle, press), 200–250ms menus and popovers,
  250–300ms dialogs and page sections, ≤400ms the largest move; exits 20–30% shorter than entrances.
  Ease‑out to enter, ease‑in to leave, never linear for UI.
- **Springs** for anything dragged or interrupted: damping ratio 1 (critically damped, no bounce),
  response 0.25–0.35s, always interruptible (Apple WWDC18 "Designing Fluid Interfaces" [S63]).
- **Never** bounce, overshoot, wobble, parallax, scroll‑jacking, typewriter tickers or looping
  decoration. Reduced motion: no movement at all, cross‑fades ≤120ms at most.
- **The pen writes in only three places**: the page loader, the first visit to sign‑in, and the moment
  a lesson is earned. Everywhere else the line and the dot are *still*. (Stripe's wave is the warning:
  a signature that moves everywhere stops scaling [S45].)

### 2.9 Imagery

Only three kinds, all true: (1) real product stills in both modes (already `client/public/landing/*.webp`),
(2) Nexora Motion figures captioned like a textbook ("Fig. 3 — binary search, step 4 of 9"),
(3) real people's own photos (avatars). No stock, no illustration people, no 3D blobs, no AI art, no
mascots, no emoji. Empty states are one sentence and one action.

### 2.10 Iconography

- Labels first. NN/g: icons need visible text labels; only home, print and search are near‑universal
  [S64]. Linear 2026 cut icon count, shrank icons and removed coloured icon tiles [S27].
- One set (Lucide, ISC), **1.5px stroke at 16/20px**, drawn on its 24 grid (Aicher's lesson: one
  construction grid makes one family [S12]). Colour = text‑2; current = text; never coloured, never on
  a tile, never filled except to show "on".
- Icon‑only buttons only for the universal few, the toolbar of the board/editor, and media controls —
  each with a tooltip *and* an accessible name.
- Targets ≥24×24 CSS px everywhere (WCAG 2.2 SC 2.5.8, AA), 44×44 on touch for primary actions (SC 2.5.5)
  [S65].

### 2.11 Lines and the signature

- Hairlines are **1px**, only between rows, under the top bar and as the reading‑progress rule.
- The **ink line** (the signature) is **1.5px** in text colour: the current‑nav underline, the lesson
  progress rule, the step trace in animations, the sign‑in frame. It ends in the **stop**, a **6px**
  dot (8px on display sizes), always at the end of a line, never alone and never decorative.
- Focus ring: 2px link colour with 2px offset; never removed.

### 2.12 Banned trends (the list the build agent checks against)

Gradients of any kind (text, buttons, bars, backgrounds, mesh) · glassmorphism / backdrop blur on
content · Liquid‑Glass refraction · neumorphic soft shadows · glows and coloured shadows · noise/grain/
paper/marble/linen textures · Corporate‑Memphis or any flat‑people illustration · 3D blobs and clay
renders · AI‑generated imagery · emoji as icons · coloured icon tiles · rainbow per‑item colour ·
bento grids as decoration · cards inside cards · oversized pill buttons and blobby radii · bouncy or
springy overshoot · cursor‑following effects, tilt, magnetic buttons · scroll‑jacking and parallax ·
marquee/ticker strips · tracked‑out caps eyebrows · italic serif emphasis words inside headlines ·
cream/beige backgrounds · rust/terracotta/clay accents · Instrument Serif · gamified chrome (badges,
confetti, streak flames, XP bars) · dark patterns (fake urgency, countdowns that are not real).

---

## 3. Challenge to round 1's "Ink"

| Round‑1 choice | Risk | Evidence | Fix |
|---|---|---|---|
| Warm paper `#FAF9F6` (OKLCH hue 91, chroma 0.004) and cream surfaces | **High.** Same hue as claude.ai's `#FAF9F5` (hue 95). Cream is the first marker of the 2026 AI‑tool aesthetic | [S30][S31] | Neutral paper `#F9FAFB` (hue 265, chroma 0.0015). Reads "white" in 2056, not "2026" |
| Sindoor `#B83A1E` / `#EF6145` (hue ~33–34) | **High.** A dark rust‑orange; "rusty orange‑hued accents" is the second marker. Clay `#D97757` (hue 39) is Claude's | [S30] | True vermilion: OKLCH hue 30 at chroma 0.19–0.20 (`#CE2C1D` light, `#F75F4C` dark) — closer to Leica's red (hue 27) and the pigment vermilion (hue 29) than to clay; and **dot only** |
| Accent as the single interactive colour | Medium. Red on links and focus reads as error; one accent doing four jobs breaks Braun's "one function, one colour" | [S5] | Split: blue‑black **link** colour for interaction; **stop** only for the brand dot |
| Serif display headlines (Instrument Serif / Newsreader at 88–112px, landing) | **High** for Instrument Serif; medium for big serif heroes in general. "Large serif typefaces, italicized" is the third marker; Instrument Serif "starting to look lazy" | [S30][S46][S47] | Serif becomes the **reading** face (lessons, notes, editorials) — its 100‑year job. Display max 64px, upright, weight 500, once per page; UI headings in Inter |
| Hairline that "writes itself" everywhere | Medium. A signature that moves everywhere becomes a gimmick (Stripe's wave) | [S45] | Static everywhere; animated only in three moments (2.8) |
| "Est." year, numbered ledger 01–04, mono captions | Low–medium. Mono numbering and ledgers are a 2023–26 "studio site" trope | — (observation) | Keep figure captions (textbook practice), drop mono eyebrows and "Est." flourishes |
| Warm near‑black `#0B0B0A` | Low. Near‑black is timeless; but warm black next to cream reads as the same AI palette, and it ignores the owner's "a little bluish" | [S30], AGENTS.md | Blue‑black `#0D0E12` (hue 265, chroma 0.008): ink, not soot |
| Fewer icons, no gamification chrome, one primary action, sidenotes, 68ch column | Keep — these are the timeless parts | [S27][S53][S64] | — |

**What makes it unique after the fixes** (not one trend in it): the pen line from the logo used as the
structure of navigation, progress and animation; the vermilion full stop where the pen stops; blue‑black
ink on white paper — the exam‑hall pairing every Indian student knows; a book face for reading and a
plain grotesk for the tool; every figure captioned like a textbook. Each element has a job and a
story; none is a filter.

---

## 4. Concrete numbers at a glance (hand to the build agent)

```css
:root {
  /* grid */
  --grid-cols: 4; --grid-gutter: 16px; --page-margin: 16px; --content-max: 1280px; --read-max: 680px;
  /* baseline + space */
  --u: 4px; --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px; --s8:64px; --s9:96px; --s10:128px;
  /* radii (concentric) */
  --r-xs:4px; --r-sm:8px; --r-md:12px; --r-full:9999px;
  /* lines */
  --hair:1px; --ink-line:1.5px; --stop:6px; --focus:2px; --focus-offset:2px;
  /* type (fluid, 360→1280; minor third → perfect fourth) */
  --t-cap: 0.75rem;                                  /* 12/16 */
  --t-sm: clamp(0.8125rem, 0.78rem + 0.11vw, 0.875rem); /* 13→14 / 20 */
  --t-ui: 1rem;                                      /* 16/24 */
  --t-read: clamp(1.0625rem, 1.04rem + 0.11vw, 1.125rem); /* 17→18 / 28→30 */
  --t-h4: clamp(1.125rem, 1.05rem + 0.33vw, 1.3125rem);   /* 18→21 */
  --t-h3: clamp(1.25rem, 1.15rem + 0.43vw, 1.5rem);       /* 20→24 */
  --t-h2: clamp(1.4375rem, 1.3rem + 0.54vw, 1.75rem);     /* 23→28 */
  --t-h1: clamp(1.75rem, 1.5rem + 1.09vw, 2.375rem);      /* 28→38 */
  --t-display: clamp(2.125rem, 1.4rem + 3.26vw, 4rem);    /* 34→64, landing and sign-in only */
  /* motion */
  --d-press:110ms; --d-menu:220ms; --d-dialog:280ms; --d-max:400ms;
  --ease-out: cubic-bezier(.2,.8,.2,1); --ease-in: cubic-bezier(.4,0,1,1);
}
@media (min-width:640px)  { :root { --grid-cols:8;  --grid-gutter:20px; --page-margin:32px; } }
@media (min-width:1024px) { :root { --grid-cols:12; --grid-gutter:24px; --page-margin:48px; } }
@media (min-width:1440px) { :root { --page-margin:64px; } }
```

Line heights snap to 4: 16, 20, 24, 28, 30*, 32, 36, 40, 44, 56, 68 (*reading body on desktop is the one
exception, 30, so the 18px serif breathes at 1.67).

Contrast gate: text ≥4.5:1 on every surface (all tokens above pass), large text ≥3:1, control edges ≥3:1,
focus ring ≥3:1 against both adjacent colours (link colour on bg: 9.0 dark, 6.7 light).

---

## 5. Open decisions for the owner

1. **Blue‑black ink (recommended) or warm black?** Blue‑black matches the owner's "a little bluish"
   and moves away from the 2026 AI palette; warm black is round 1's choice.
2. **Serif for reading (recommended: Newsreader) or one sans everywhere?** A serif reading face makes
   lessons feel like a book; one sans is simpler and even more neutral.
3. **Link colour separate from the stop (recommended) or one accent only?**

---

## Sources

- [S1] Massimo Vignelli, *The Vignelli Canon* (RIT Vignelli Center PDF): https://www.rit.edu/vignellicenter/sites/rit.edu.vignellicenter/files/documents/The%20Vignelli%20Canon.pdf — quotes on timelessness, grids, typefaces, type sizes, white space and colour read from the PDF text.
- [S2] Lars Müller Publishers, *The Vignelli Canon*: https://www.lars-mueller-publishers.com/vignelli-canon
- [S3] Dieter Rams, ten principles (Wikipedia; Vitsœ's page was offline when checked): https://en.wikipedia.org/wiki/Dieter_Rams · https://www.vitsoe.com/gb/about/good-design
- [S4] Design Museum, Dieter Rams (SK 4 colours): https://designmuseum.org/designers/dieter-rams
- [S5] Gerrit Terstiege, "FM Radio: Red‑Orange: Dieter Rams and Colours", Rams Foundation: https://rams-foundation.org/?p=7213
- [S6] MoMA, Braun SK 4: https://www.moma.org/collection/works/2649
- [S7] International Typographic Style: https://en.wikipedia.org/wiki/Swiss_Style_(design) · https://opentextbc.ca/graphicdesign/chapter/1-6-its/
- [S8] Swiss National Library, "The International style 1950‑1970": https://www.nb.admin.ch/snl/en/home/publications-research/dossiers/swiss-poster/international-style.html
- [S9] Müller‑Brockmann, *Grid Systems* (excerpt): https://openlab.citytech.cuny.edu/langecomd3504fa2019/files/2018/10/MullerBrockmann_Grid_Des-Phil.pdf
- [S10] Penguin Composition Rules: https://en.wikipedia.org/wiki/Penguin_Composition_Rules
- [S11] Design Museum, Penguin Books: https://designmuseum.org/penguin-books
- [S12] Otl Aicher: https://en.wikipedia.org/wiki/Otl_Aicher · https://www.smithsonianmag.com/innovation/this-graphic-artists-olympic-pictograms-changed-urban-design-forever-180978256/
- [S13] Susan Kare: https://www.smithsonianmag.com/innovation/how-susan-kare-designed-user-friendly-icons-for-first-macintosh-180973286/ · https://www.moma.org/collection/works/188382
- [S14] Monochrome Watches, Calatrava ref. 96: https://monochrome-watches.com/history-of-the-patek-philippe-calatrava-part-1-reference-96/ · Patek dials: https://patek.com/en/company/savoir-faire/attention-to-details/dials
- [S15] Rolex Explorer 3‑6‑9: https://watchcrunch.com/firebolt/posts/design-deepdive-explorer-geophysic-ref-6610-and-explorer-39-ref-214270-463182
- [S16] German Design Council, Leica M: https://www.german-design-council.de/en/design-perspectives/article-detail/design-icons-the-leica-m-series
- [S17] Leica M10 design: https://leica-camera.com/en-GB/node/371 · LFI interview with Mark Shipard: https://lfi-online.de/en/stories/the-essential-an-interview-with-mark-shipard-20737.html
- [S18] The Economist 2018 redesign: https://talkingbiznews.com/1/economist-rolls-out-first-redesign-since-2001/ · https://www.itsnicethat.com/news/the-economist-rebrand-phil-kenny-graphic-design-221018
- [S19] The Economist brand design (red box since 1959): https://designcompass.org/en/2025/07/02/the-economist/
- [S20] Cheltenham: https://en.wikipedia.org/wiki/Cheltenham_(typeface) · Slate on the 2003 NYT redesign: https://www.slate.com/id/2090801/
- [S21] NYT 2013 article redesign (Cheltenham, Franklin, Georgia): https://fontsinuse.com/uses/3907/the-new-york-times-article-redesign-may-2013
- [S22] Monocle and Plantin: https://designobserver.com/monocle-magazine-a-singular-view-of-the-city/ · https://magculture.com/blogs/journal/monocle-redesigned
- [S23] Hermès orange (1942): https://www.thefashionlaw.com/a-shortage-of-product-packaging-during-wwii-led-hermes-to-adopt-a-new-hue-the-result-was-the-birth-of-a-color-mark/
- [S24] Mozilla, "Why are hyperlinks blue?": https://blog.mozilla.org/en/internet-culture/deep-dives/why-are-hyperlinks-blue/ · https://hackaday.com/2021/09/16/so-why-are-hyperlinks-blue-anyway
- [S25] Kenya Hara: https://qz.com/quartzy/1140182/mujis-design-philosophy-is-emptiness-not-minimalism-says-kenya-hara · https://www.dezeen.com/2017/12/13/kenya-hara-exclusive-interview-muji-us-expansion-brand-aesthetic/
- [S26] Linear, "How we redesigned the Linear UI" (2024): https://linear.app/now/how-we-redesigned-the-linear-ui · "A design reset" (27 Mar 2024): https://linear.app/now/a-design-reset
- [S27] Linear, "Behind the latest design refresh" (12 Mar 2026): https://linear.app/now/behind-the-latest-design-refresh
- [S28] Linear, "Linear Liquid Glass" (21 Oct 2025): https://linear.app/now/linear-liquid-glass
- [S29] Linear changelog 2026‑03‑12: https://linear.app/changelog/2026-03-12-ui-refresh
- [S30] Kyle Chayka, *The New Yorker*, on the "Claude aesthetic" (June 2026; read via) Pixel Envy: https://pxlnv.com/linklog/claude-aesthetic/ · Northeast Times: https://northeasttimes.com/2026/07/31/ai-design-tools-are-making-every-website-look-the-same/
- [S31] DesignRush, "Why every billion‑dollar AI startup has the same homepage": https://www.designrush.com/agency/website-design-development/trends/ai-startup-homepage-design
- [S32] Core77 on iOS 7: https://www.core77.com/posts/25031/iOS-7-Preview-Leaves-No-Doubt-Whether-Hardware-or-Software-Ives-Got-the-Juice
- [S33] iMore, "Jony Ive killed skeuomorphic design with iOS 7": https://www.imore.com/ios/ios-7/jony-ive-killed-skeuomorphic-design-with-ios-7-ten-years-ago-and-he-was-right-to · Daring Fireball: https://daringfireball.net/2013/06/ios_7_signature
- [S34] Computerworld, Microsoft dumps Aero: https://www.computerworld.com/article/2726912/microsoft-dumps--aero--ui-in-windows-8---metro-izes--desktop.html
- [S35] Metro: https://en.wikipedia.org/wiki/Metro_(design_language) · https://blogs.windows.com/windowsdeveloper/2011/02/17/from-transportation-to-pixels/
- [S36] iOS 7 HIG themes and critique: https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/TransitionGuide/ · https://www.fierce-network.com/developer/3-ios-7-themes-could-help-developers-impress-apple
- [S37] Material Design history: https://en.wikipedia.org/wiki/Material_Design
- [S38] Material 3 Expressive (Google): https://developer.android.com/design/ui/wear/guides/get-started/benefits · https://android-developers.googleblog.com/2025/08/introducing-material-3-expressive-for-wear-os.html
- [S39] Instagram 2016 gradient: https://daringfireball.net/2016/05/instagram_new_look · https://www.creativebloq.com/design/branding/rebrand-revisited-instagrams-controversial-2016-redesign · https://medium.com/look-and-logo/rethinking-instagrams-redesign-beyond-the-glyph-and-gradient-619090c7128c
- [S40] Brutalist websites: https://www.creativebloq.com/features/are-brutalist-sites-the-webs-punk-rock-moment · https://www.fastcompany.com/3060196/the-internets-10-ugliest-websites
- [S41] Corporate Memphis: https://en.wikipedia.org/wiki/Corporate_Memphis · https://eyeondesign.aiga.org/the-internet-is-turning-on-big-techs-colorful-corporate-mascots/
- [S42] Neumorphism: https://builtin.com/design-ux/neumorphism-accessibility · https://www.creativebloq.com/news/neumorphism
- [S43] Liquid Glass criticism: https://www.macrumors.com/2025/09/17/ios-26-liquid-glass-critiques/ · https://www.osnews.com/story/143522/liquid-glass-is-cracked-and-usability-suffers-in-ios-26/
- [S44] 9to5Mac on iOS 26 launch: https://9to5mac.com/2025/09/15/ios-26-officially-launches-today-but-some-developers-arent-sure-it-should/
- [S45] Stripe 2026 homepage, Katie Dill (YC podcast summaries): https://podscripts.co/podcasts/y-combinator-startup-podcast/stripe-head-of-design-katie-dill-breaks-down-their-new-website · https://summify.io/discover/how-stripe-built-their-new-website-ypzNhw/
- [S46] Creative Bloq, "Why AI brands are obsessed with serif fonts" (6 May 2026): https://www.creativebloq.com/design/fonts-typography/why-ai-brands-are-obsessed-with-serif-fonts · "Why is this font suddenly everywhere?" (Instrument Serif): https://www.creativebloq.com/design/fonts-typography/serif-fonts-are-back-in-fashion-and-i-couldnt-be-happier
- [S47] WIRED, "AI Has Come for Serif Fonts" (5 June 2026; mirror): https://wirednews.pages.dev/story/ai-has-come-for-serif-fonts/
- [S48] Vignelli's 1972 subway map: https://designobserver.com/mr-vignellis-map/ · https://www.moma.org/collection/works/89300
- [S49] `text-box-trim`: https://developer.chrome.com/blog/css-text-box-trim · https://developer.mozilla.org/en-US/docs/Web/CSS/text-box-trim
- [S50] Tim Brown, "More Meaningful Typography", A List Apart (2011; quotes Bringhurst): https://alistapart.com/article/more-meaningful-typography/
- [S51] Utopia fluid type: https://utopia.fyi/type/ · https://utopia.fyi/blog/clamp/ · https://smashingmagazine.com/2021/04/designing-developing-fluid-type-space-scales/
- [S52] Fast Company, "The golden ratio: design's biggest myth": https://www.fastcompany.com/3044877/the-golden-ratio-designs-biggest-myth
- [S53] Butterick, *Practical Typography*, key rules and line length: https://practicaltypography.com/summary-of-key-rules.html · https://practicaltypography.com/line-length.html
- [S54] Inter: https://rsms.me/inter/ · https://github.com/rsms/inter
- [S55] Newsreader: https://productiontype.com/family/newsreader · https://www.github.com/productiontype/Newsreader
- [S56] Source Serif 4 optical sizes: https://blog.adobe.com/en/publish/2021/03/04/source-serif-gets-optical-sizes · https://github.com/adobe-fonts/source-serif
- [S57] Tiro Devanagari Hindi: https://www.tiro.com/fonts/tiro-devanagari-hindi · https://design.google/library/the-modern-tiro-indic-collection-font
- [S58] Chelpark and Camlin inks: https://theprint.in/feature/brandma/so-long-chellaram-parker-and-thanks-for-the-stained-pockets/160812 · https://yourstory.com/2016/09/of-stationary-and-memories-the-camlin-story
- [S59] Iron gall / blue‑black ink: https://en.wikipedia.org/wiki/Iron_gall_ink · https://www.amphilsoc.org/blog/ins-outs-iron-gall-ink
- [S60] MDN `oklch()`: https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch
- [S61] WCAG 3 contrast status: https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html · https://www.w3.org/WAI/WCAG3
- [S62] NN/g, "Executing UX Animations: Duration and Motion Characteristics" (2020): https://www.nngroup.com/articles/animation-duration/
- [S63] Apple WWDC18 "Designing Fluid Interfaces": https://developer.apple.com/videos/play/wwdc2018/803/ · Gitter's write‑up: https://medium.com/@nathangitter/building-fluid-interfaces-ios-swift-9732bb934bf5
- [S64] NN/g icon usability: https://www.nngroup.com/articles/icon-usability/ · https://www.nngroup.com/videos/icon-text-labels/
- [S65] WCAG 2.2 target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [S66] NN/g dark mode: https://www.nngroup.com/articles/dark-mode/
- [S67] Tufte, chartjunk and data‑ink: https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins
