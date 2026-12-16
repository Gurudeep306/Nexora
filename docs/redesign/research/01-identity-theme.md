# 01 — Identity and theme research for the NexoraGuru redesign

Date: 2026-12-16. Scope: an exclusive black (dark) and white (light) theme for nexoraguru.in, end to end.
Method: 50+ web searches and page reads; official/primary sources are marked **[primary]**, reverse‑engineered
third‑party descriptions are marked **[3rd‑party]** and must not be treated as the brand's own numbers.
All contrast ratios below were computed with the WCAG 2.x relative‑luminance formula (script in
`<scratch>/contrast.py`).

---

## 0. The diagnosis in one paragraph

Every premium near‑monochrome brand studied below does the same four things, and the current site does
the opposite of each:

1. **One neutral family, tuned once, used everywhere** (Vercel's 10‑step gray with fixed roles; Linear's
   three‑variable LCH theme). Nexora today: grey‑blue frosted slabs + textures + specks.
2. **One signature motif that carries the brand, used with restraint** (Leica's red dot, Nothing's dot
   matrix, Raycast's red "punctuation", Are.na's Arial). Nexora today: many motifs at once (materials,
   meteors, sprinkles, border trails, dock edges, neon).
3. **Hierarchy by type and space, not by boxes and icons.** Linear's 2026 refresh explicitly *reduced
   icons, shrank them, removed coloured icon backgrounds, dimmed the sidebar and softened dividers*.
   Nexora today: boxes inside boxes, an icon per item, game chips.
4. **Colour is punctuation.** Raycast red is "hero stripes, not pervasive"; Leica uses one red circle on
   black and silver; Braun used "a total white and grey palette: other colors… for specific buttons and
   functions only". Nexora today: per‑item colours, materials, glows.

NexoraGuru already owns the right raw material — **a mark written in one line of ink that ends in a full
stop** — but it is not used as a system. Also note: the mark's clay `#D97757`
(`client/src/components/brand/traversal.ts` `MARK_CLAY`) is the same hex several third‑party sites list
as Claude/Anthropic's accent ([kombai][claude-kombai], [webdesignhot][claude-wdh]). If the site wants a
colour nobody else owns, the full stop should move to its own value (proposed below: *sindoor*).

---

## 1. How premium near‑monochrome brands build an ownable identity

| Brand | Palette (published numbers where they exist) | Type | Signature motif / lesson for Nexora |
|---|---|---|---|
| **Vercel / Geist** | **[primary]** Light: bg `#FFFFFF`, secondary bg `#FAFAFA`, text `#171717`, secondary text `#4D4D4D`, hairline `#EAEAEA`. Dark: bg `#000000`, text `#EDEDED`, secondary `#A1A1A1`, hairline `#2E2E2E` ([vercel.com/design.md][vercel-md]). Scales are 10 steps with fixed jobs: 100 bg, 200 hover bg, 300 active bg, 400–600 borders, 700–800 solid, 900 secondary text, 1000 primary text ([Geist colors][geist-colors]). | Geist Sans + Geist Mono; weights 400 body / 450 headings / 500 labels / 600 sparingly; tracking −0.06em at 40–96px, −0.04em at 24–32, −0.02em below 24; radius 6 controls / 8 surfaces; **no ornamental shadows or "fake depth"** ([vercel.com/design.md][vercel-md]). Geist now has Sans, Mono, Pixel and Serif, all OFL ([geist-font repo][geist-repo]). | Black/white + one triangle. Lesson: *roles per step*, not ad‑hoc colours; letter‑spacing as a signature. |
| **Linear (2024)** | Theme reduced from **98 variables per theme to 3: base, accent, contrast**, generated in **LCH** for perceptual uniformity; elevation (bg, panels, dialogs, modals) is derived ([Linear blog][linear-2024]). Third‑party: default dark base ≈ LCH 12/2/270 ([analysis][linear-3var]) [3rd‑party]. | **Inter Display for headings, Inter for the rest** ([Linear blog][linear-2024]). | Three numbers make the whole theme. Lesson: generate surfaces mathematically (OKLCH), don't hand‑pick 40 greys. |
| **Linear (2026‑03 refresh)** | Moved from "a cool, blue‑ish hue" to a **warmer, less saturated gray that still feels crisp** — warned that too warm looks "muddy"; hue/chroma/lightness tuned per token ([Linear blog][linear-2026], [changelog][linear-cl]). | Smaller tab text; compact tabs. | **Fewer icons, smaller icons, no coloured icon backgrounds, dimmed sidebar, softer dividers, rounded separator ends.** This is the exact cure for Nexora's "childish". |
| **Stripe** | Brand blurple `#635BFF` and a gradient‑mesh hero ([3rd‑party][stripe-mgd]). | Söhne (Klim, paid) at light weights for display ([fontalternatives][stripe-sohne]) [3rd‑party]. | Craft signals: Stripe Press books, typeset letters. Lesson: editorial craft = premium. Söhne is paid → not usable. |
| **Apple** | Dark Mode uses two background sets, **base (dimmer, recedes) and elevated (brighter, advances)**; system background is pure white / pure black ([HIG Dark Mode][hig-dark], [HIG Color][hig-color], [WWDC19][wwdc19]). | SF Pro (not licensed for the web). | Elevation in dark = lighter surface, not shadow. |
| **Material (reference)** | Dark surface `#121212`; dark grey not black "increases visibility for shadows… reduces eye strain"; higher elevation = lighter; desaturate accents in dark ([M2 dark theme][m2-dark], [Android docs][android-dark]). | — | Use near‑black, not `#000`, for long reading pages. |
| **Nothing** | Black, white, red; one guide lists deep red `#B01319` [3rd‑party] ([madegood][nothing-mgd]). | **NDot** custom dot‑matrix, proprietary ([fontsinuse][ndot]). | A single *typographic texture* (dots) is the whole brand. Lesson: one motif, applied rigidly. |
| **Teenage Engineering** | Site chrome described as pure monochrome; orange/cobalt only on products [3rd‑party] ([shadcn TE][te-shadcn]). | Monospaced, lab‑instrument lettering; custom wordmark ([madegood][te-mgd]). | Instrument panels: numbers, labels, grids. Lesson: numerals as ornament. |
| **Leica** | **[primary]** Logo red HKS 13 / Pantone 185 / RGB 226‑0‑26, never outlined or recoloured ([Leica brand guide][leica]). | — | **One red dot on black and silver.** Closest analogue to Nexora's clay full stop. |
| **Braun / Rams** | "A total white and grey palette: other colors… for specific buttons and functions only" ([Wikipedia][rams]); ET66 black body with coloured function keys ([V&A][et66]). | — | Colour = function. Lesson for state colours. |
| **Aesop** | Amber bottles, cream labels, black type [3rd‑party] ([madegood][aesop-mgd]). | Site: Suisse Int'l + humanist serif ([fontsinuse][aesop-fiu]). | Restraint and material honesty; serif for the voice, grotesk for information. |
| **Raycast** | Near‑black slightly blue `#07080a`; red `#FF6363` used as "punctuation… not pervasive" [3rd‑party] ([shadcn Raycast][raycast]). | Inter with `ss03` etc. site‑wide [3rd‑party]. | OpenType features (alternates) make a free face look owned. |
| **Arc** | Cream `#fffcec`, electric blue `#3139fb` [3rd‑party] ([webdesignhot][arc]). | Marlin Soft SQ (custom). | Warm paper instead of white. |
| **Perplexity** | Teal/"hyperlink blue evolved", off‑white `#FBFAF4` [3rd‑party] ([mobbin][pplx-mobbin]). | **FK Grotesk / FK Grotesk Neue** chosen for a "Scandinavian subway" feel and multilingual reach ([Smith & Diction][pplx-sd]) **[primary: the agency]**. | Lowercase wordmark like a typed query. |
| **claude.ai / Anthropic** | Clay/terracotta on cream; reported `#D97757`, `#C96442`, `#F0EEE6` [3rd‑party] ([kombai][claude-kombai], [webdesignhot][claude-wdh]). | **Styrene (headlines) + Tiempos (body)**, identity by studio Geist ([type.today][styrene]). | Warm paper + serif = "literary, human". **Nexora's clay is this colour — not ownable.** |
| **MasterClass** | Pure‑black cinema; gold accent `#d4af72` [3rd‑party] ([webdesignhot][mc]); Gretel's overhaul kept black, added serif variety ([Creative Boom][mc-cb]). | Display serif. | Big serif names on black = "premium education". Closest *category* peer. |
| **Are.na** | Near‑white, black text, grey hairlines, no shadows [3rd‑party]. | Arial → **Areal**, a custom Arial revival by Dinamo, so the site "fades into the background" ([Are.na][arena]). | Ownability via a *redrawn ordinary face*. |
| **iA Writer** | Paper white, ink, one blue cursor. | iA Writer Mono/Duo/Quattro, **OFL, derived from IBM Plex** ([iA][ia], [iA‑Fonts repo][ia-repo]). | Proof that Plex can become a signature. |
| **Things 3** | White, quiet, Apple Design Awards 2009 and 2017 ([App Store story][things]). | System. | Calm list design; generous row height; one blue. |

**Common recipe:** near‑neutral ramp generated in a perceptual space → one accent used as punctuation →
a grotesk for information + (often) a serif or mono for voice → hairlines/spacing instead of boxes →
one motif applied with discipline.

---

## 2. Three directions built from NexoraGuru's own story

Story assets: **one line of ink** (the mark), **the clay full stop where the pen stops**, **"every idea
animated step by step"**, **execution traces** (the dry run, step ids, frames), **India** (the Devanagari
full stop is the *purna viram* `।` U+0964, a vertical stroke that ends a sentence ([Unicode chart][u0900],
[W3C ilreq][w3c-deva]); Pāṇini's rule grammar was proposed in CACM 1967 as a namesake of BNF — a contested
but real CS footnote ([MacTutor][panini], [Indology list][ingerman])).

Shared rules for all three (owner's existing rules kept): exactly two modes; filled surfaces, no outlined
boxes; one primary action per screen; sentence case; no gradients/glows/emoji/gradient text; nothing follows
the pointer; reduced motion stills everything.

### Direction A — "Ink" (editorial, the pen and the full stop)

- **Mood:** a beautifully printed CS textbook / Stripe Press / MasterClass reverence, but bright and calm.
  Warm paper and warm ink. Serif voice for headlines and lesson titles, grotesk for UI.
- **Signature motif (used everywhere): "the line and the stop".** A single 1.5px ink line that *writes
  itself* (stroke‑dashoffset) and ends in a sindoor dot. Uses: the current nav item (a short line under
  the label ending in the dot), the progress of a lesson (a line along the reading column that ends in a
  dot at your position), the step marker in every animation (the active step is the dot), the end of a
  section (a centred dot instead of a divider), the loading state (the mark writing), completion ("done"
  = the line closes with the dot). The dot is the **only** chromatic thing on most screens.
- **Accent rename:** "clay" → **sindoor** (vermilion), redder than Claude's coral so it is ownable:
  dark `#EF6145`, light `#B83A1E`.

| Token | Dark | Light |
|---|---|---|
| bg (page) | `#0B0B0A` | `#FAF9F6` |
| surface‑1 (cards) | `#141413` | `#FFFFFF` |
| surface‑2 (wells, inputs, hover) | `#1C1C1A` | `#F2F0EB` |
| surface‑3 (floating: menus, dialogs) | `#252522` | `#FFFFFF` + shadow |
| hairline (row separators only) | `#2B2B28` | `#E5E2DA` |
| control edge (field underline, ≥3:1) | `#6B6963` | `#8F8C84` |
| text | `#EEEDE9` | `#141412` |
| text‑2 | `#A9A79F` | `#57554F` |
| text‑3 (meta) | `#8F8D86` | `#6E6B64` |
| accent / sindoor (the stop, focus, current) | `#EF6145` | `#B83A1E` |
| primary button | ink: `#EEEDE9` fill, `#0B0B0A` text | ink: `#141412` fill, `#FAF9F6` text |
| success / warning / error / info | `#5DBB8A` / `#E0A93B` / `#F07A6A` / `#7FA8F0` | `#1E7A4C` / `#8A5A00` / `#B42318` / `#2456C2` |

Contrast (WCAG 2): dark text on bg 16.8, on surface‑3 13.1; text‑2 8.2 / 6.4; text‑3 5.9 on bg, 4.63 on
surface‑3; sindoor 6.06 on bg, 4.73 on surface‑3; state colours ≥ 5.6 on every surface; black text on
sindoor fill 6.47. Light: text 17.5 on bg; text‑2 7.1; text‑3 5.05 (4.67 on surface‑2); sindoor 5.45 on bg,
5.04 on surface‑2; white on sindoor fill 5.73; state colours ≥ 4.68 everywhere; control edge 3.19–3.59.

- **Surfaces/elevation:** Apple/Material logic — dark elevation by lightness steps (+~0.04 L each), light
  elevation by white + soft shadow. Shadows light: `0 1px 2px rgb(20 20 18 / .06), 0 4px 16px rgb(20 20 18 / .06)`;
  dark: no visible shadow, only the lighter step + a 1px inner top highlight `rgb(255 255 255 / .04)`.
  **Delete box materials, specks, meteors, trails, neon, tilt.**
- **Hairlines:** 1px, only between rows and under the top bar. Never around a box.
- **Radius:** 10 cards, 8 controls, 6 chips, full only for avatars. One family of radii.
- **Density:** reading pages airy (68ch column, 1.65 line height); app lists compact (40px rows).
- **Icons:** Lucide at 1.5px stroke, 16/18px, text‑2 colour, **no tiles behind icons**, icons only where a
  word alone is ambiguous (Linear 2026). Nav is words first.
- **Illustration policy:** none decorative. Only real product pictures and real animations drawn by
  Nexora Motion in ink + one sindoor highlight. Empty states = one serif sentence + one action.
- **Game layer:** XP/level/streak become quiet ink numerals in a single "ledger" line (e.g. `412 XP · 9‑day
  streak · Byte`), no chips, no colours; the Rift level gets the dot.

### Direction B — "Trace" (instrument, the execution trace)

- **Mood:** a precision instrument (Teenage Engineering, Vercel, Nothing): pure black / pure white,
  mono numerals, grids, step counters. Coolest and most "engineer".
- **Signature motif: the step gutter.** Every sequence on the site — lesson steps, solution steps, test
  questions, the course map path, onboarding — is shown as a numbered trace `01 02 03 …` in mono in a
  left gutter, with the current step marked by a filled square "playhead" in signal colour. Section
  headers carry a mono index (`§ 2.3`). Timestamps, counts and IDs are always mono and tabular.

| Token | Dark | Light |
|---|---|---|
| bg | `#000000` | `#FFFFFF` |
| surface‑1 | `#0C0C0D` | `#FAFAFA` |
| surface‑2 | `#151517` | `#F2F2F3` |
| surface‑3 | `#1E1E21` | `#FFFFFF` + shadow |
| hairline | `#27272B` | `#E4E4E7` |
| control edge | `#6A6A72` | `#8C8C95` |
| text / text‑2 / text‑3 | `#F4F4F5` / `#A1A1AA` / `#86868F` | `#09090B` / `#52525B` / `#6B6B74` |
| signal (playhead, focus) | `#FF6A3D` | `#C93A12` |
| states ok/warn/err/info | `#3FCF8E` / `#F5B544` / `#FF6B6B` / `#6EA8FE` | `#137A48` / `#8F5B00` / `#C0262D` / `#1F5FD1` |

Contrast: dark text 19.1 on bg; text‑3 5.82 on bg, 4.61 on surface‑3; signal 7.38 on bg; states ≥ 5.99.
Light: text 19.9; text‑2 7.7; text‑3 5.28 (4.72 on surface‑2); signal 5.13 (4.58 on surface‑2); white on
signal 5.13; states ≥ 4.81.

- Surfaces: flat; hairlines do more work here (still not around boxes — use tonal fills).
- Radius: 6/4 (sharp, instrument). Density: high, Linear‑like. Icons: Lucide 1.5px or Geist icons, 16px.
- Illustration: grids and real traces only. Risk: on pure `#000` long reading tires eyes (Material's
  warning), and the look is close to Vercel/Nothing — less ownable, colder for students.

### Direction C — "Sutra" (the thread)

- **Mood:** warm graphite with a hint of *neel* (Indian indigo, keeping the owner's "dark, a little
  bluish"); the Sanskrit sense of sūtra = thread and = a compact rule (Pāṇini). Humanist sans that
  carries Devanagari natively.
- **Signature motif: one continuous thread.** A single vertical hairline runs down the left of each page
  and through the course map, lesson outline, test timeline and settings sections; nodes on it are
  small circles (done = filled ink, current = neel ring, the end of a chapter = the sindoor full stop).
  On Hindi/Hinglish pages the purna viram `।` replaces the dot.

| Token | Dark | Light |
|---|---|---|
| bg | `#0E0F11` | `#F6F6F3` |
| surface‑1 | `#16171A` | `#FFFFFF` |
| surface‑2 | `#1D1F23` | `#EEEEEA` |
| surface‑3 | `#26282D` | `#FFFFFF` + shadow |
| hairline | `#2E3036` | `#E0E0DB` |
| control edge | `#6C707A` | `#878A93` |
| text / text‑2 / text‑3 | `#ECEDEF` / `#A4A8B1` / `#8E929B` | `#15161A` / `#51545C` / `#676A72` |
| neel (current, links, primary in app) | `#9AA8FF` | `#3346C8` |
| sindoor full stop | `#EF6145` | `#B83A1E` |
| states ok/warn/err | `#5CC497` / `#E6B04A` / `#F27D6F` | `#18774A` / `#8A5A00` / `#B3261E` |

Contrast: dark text 16.4; text‑3 6.15 on bg, 4.73 on surface‑3; neel 8.6 on bg (black text on neel fill
9.4); states ≥ 5.58. Light: text 16.7; text‑2 7.0; text‑3 5.0 (4.65 on surface‑2); neel 6.8 (white on
neel 7.37); states ≥ 4.78; control edge 3.19.

- Radius 12/8; medium density; icons Lucide 1.5px; illustrations: only the thread and real animations.
- Risk: two accents (neel + sindoor) need discipline; the indigo cast is close to today's look, so it
  may not feel like a "complete change".

---

## 3. Typography (licences checked on official repos)

| Face | Licence (source) | Notes for Nexora |
|---|---|---|
| Geist Sans / Mono / Serif / Pixel | OFL‑1.1 ([vercel/geist-font][geist-repo]) | Excellent, but reads as "Vercel". Serif has thick‑thin contrast and shape variants. |
| Inter (+ Display via `opsz`) | OFL‑1.1; optical size "text" to "display", `tnum`, `ss01–ss08`, `cv01–cv13` ([rsms.me/inter][inter-site], [repo][inter-repo]) | Ubiquitous; becomes ownable only with a fixed set of alternates (`cv11` single‑storey a, `ss03` round quotes, `cv05` l with tail). |
| Instrument Sans | OFL‑1.1; `wdth` 75–100, `wght` 400–700 ([repo][instr-sans]) | Crisp, slightly condensed; good UI face. |
| Instrument Serif | OFL‑1.1 ([repo][instr-serif]) | Condensed display serif, regular + italic only. Display only. |
| Fraunces | OFL‑1.1; `opsz` 9–144, `wght` 100–900, `SOFT`, `WONK` ([repo][fraunces]) | Too quirky ("wonky") for this brief unless `WONK 0`, `SOFT 0`. |
| Newsreader | OFL‑1.1, variable, Production Type ([repo][newsreader]) | Calm text‑and‑display serif with optical sizes; ideal for lesson titles and the serif voice. |
| Source Serif 4 | OFL‑1.1, optical sizes since 2021 ([repo][sourceserif]) | Best long‑form reading serif; more neutral than Newsreader. |
| IBM Plex Sans / Mono / Serif / **Sans Devanagari** | OFL‑1.1 ([IBM/plex][plex]) | The only family here with a matched Devanagari. iA proved Plex can become a signature. |
| Mona Sans / Hubot Sans | OFL‑1.1; `wght` 200–900, `wdth` 75–125, `opsz` ([repo][mona]) | Strong but associated with GitHub. |
| Schibsted Grotesk | OFL‑1.1 ([repo][schibsted]) | Newsy grotesk; fine alternative UI face. |
| Hanken Grotesk | OFL‑1.1; variable `wght` 300–900 ([repo][hanken]) | Neutral, slightly warm. |
| JetBrains Mono | OFL‑1.1, 8 weights + italics, ligatures optional ([repo][jbmono]) | Safe code face (NL build without ligatures). |
| Commit Mono | OFL‑1.1 fonts / MIT site ([repo][commit]) | Neutral, "anonymous" — very calm code face. |
| Martian Mono | OFL‑1.1; `wdth` 75–112.5, `wght` 100–800 ([repo][martian]) | Wide, technical; great for numerals/step indices in Direction B. |
| General Sans / Satoshi (Fontshare) | **ITF Free Font License, not OFL.** Official text could not be fetched (JS site). Secondary sources say commercial and web use allowed, **no redistribution/resale, no modified redistribution** ([ITF launch note][itf], [Made Good][fontshare-mgd]). | Usable, but cannot be committed to an open repo as freely as OFL, and Satoshi is very common on templates → generic. **Avoid.** |
| Tiro Devanagari Hindi | OFL‑1.1, Indigo project, John Hudson & Fiona Ross ([Tiro][tiro], [Fontsource][tiro-fs], [Indigo repo][indigo]) | Beautiful Devanagari serif for Hindi lines/quotes. |
| Mukta | OFL‑1.1; Devanagari, Gujarati, Tamil, Gurmukhi + Latin; 7 weights ([EkType/Mukta][mukta]) | Good Devanagari UI sans if Plex Devanagari is not chosen. |

### Pairing and scale per direction

Scale is a 1.2 ratio on a 16px base for app pages, with a larger display step for marketing.
Line heights and tracking follow Vercel's published rules ([vercel.com/design.md][vercel-md]).

**A — Ink:** display/titles **Newsreader** (opsz auto, wght 400–500, italic for emphasis), UI and body
**Inter** with `cv05 cv11 ss03` and `tnum` in tables, code **Commit Mono**, Hindi **Tiro Devanagari Hindi**
for display and **IBM Plex Sans Devanagari** for UI.

| Role | Size / line | Face, weight, tracking |
|---|---|---|
| Display (landing hero) | 56 / 60 (mobile 38/42) | Newsreader 400, −0.02em |
| H1 page title | 40 / 46 | Newsreader 400, −0.015em |
| H2 | 28 / 34 | Newsreader 450, −0.01em |
| H3 | 20 / 28 | Inter 600, −0.01em |
| Body large (lessons) | 18 / 30 | Inter 400 (or Source Serif 4 for long reading toggle) |
| Body | 15 / 24 | Inter 400 |
| UI / labels | 14 / 20 | Inter 500 |
| Meta | 13 / 18 | Inter 400, text‑3 |
| Micro (badges, counts) | 12 / 16 | Inter 500, `tnum` |
| Code | 14 / 22 | Commit Mono 400 |

**B — Trace:** **Geist Sans** for everything (headings 500, −0.04em), **Martian Mono** (wdth 87.5) for
indices, numerals, timers and code. Scale: 48/48, 32/40, 24/32, 18/26, 15/22, 14/20, 13/18, 12/16;
mono indices at 12/16 uppercase‑free.

**C — Sutra:** **IBM Plex Sans** (UI, headings 500, −0.01em) + **IBM Plex Sans Devanagari** (identical
metrics for Hindi), **Source Serif 4** for lesson body option, **IBM Plex Mono** for code. Scale:
44/50, 32/40, 24/32, 19/28, 16/26, 14/20, 13/18, 12/16.

---

## 4. Recommendation: Direction A, "Ink", with two borrowings

**Pick "Ink"**, and borrow (1) Trace's *mono tabular numerals for counts, timers and step indices* (Commit
Mono, used only for numbers and code) and (2) Sutra's *purna viram* as the full stop on Hindi pages.

Why:

1. **It is the only direction that is literally the brand.** The mark is a line of ink ending in a full
   stop; "Ink" makes that line and that stop the navigation marker, the progress indicator, the step
   playhead, the loader and the completion signal. Leica owns a red dot; NexoraGuru can own *the line
   that ends in a dot* — and it doubles as "every idea animated step by step" (the line is the animation,
   the dot is the current step).
2. **It answers "childish" directly** with the moves premium brands publish: one tuned neutral ramp
   (Vercel/Linear), fewer and smaller icons with no coloured tiles (Linear 2026), colour as punctuation
   (Raycast, Leica, Braun), serif voice + grotesk information (Aesop, Anthropic, MasterClass).
3. **It is a real change** from today's grey‑blue slabs (warm near‑black and paper instead of indigo
   night), yet keeps both modes pleasant for long study (near‑black `#0B0B0A`, not `#000`, per Material).
4. **It fixes an ownership problem:** the current clay `#D97757` is the colour third parties attribute to
   Claude; sindoor `#EF6145`/`#B83A1E` is redder, Indian by name, and passes contrast in both modes.
5. **All faces are OFL** (Newsreader, Inter, Commit Mono, Tiro Devanagari Hindi, IBM Plex Sans
   Devanagari), self‑hostable, free.

What the implementing agent must remove for this to work: box materials (`--ui-grain`), `FeatureFx`
(sprinkles, meteors, trails, tilt), `ui-neon`, specks, the floating Mac dock's layered edges, game chips,
icon tiles, nested cards. Keep: solid filled boxes (no outlines), one primary action, reduced motion,
Radix‑style step roles (generate the ramp in OKLCH from three inputs like Linear: base hue ≈ 80–90° warm
neutral, chroma ≈ 0.004, contrast).

Note for the coordinator: the owner's current written rules (AGENTS.md "Effects by role", box materials,
FeatureFx, Radix indigo‑blended slate) conflict with this recommendation; those rules and
`docs/ui/premium.md`/`benchmark.md` would need updating in the same redesign.

---

## Sources

[vercel-md]: https://vercel.com/design.md
[geist-colors]: https://vercel.com/geist/colors.md
[geist-repo]: https://github.com/vercel/geist-font
[linear-2024]: https://linear.app/blog/how-we-redesigned-the-linear-ui
[linear-2026]: https://linear.app/blog/behind-the-latest-design-refresh
[linear-cl]: https://linear.app/changelog/2026-03-12-ui-refresh
[linear-3var]: https://astro-thedjpetersen-com.pages.dev/thoughts/linear-theme
[stripe-mgd]: https://madegooddesigns.com/stripe-brand-guidelines/
[stripe-sohne]: https://fontalternatives.com/inspiration/stripe-sohne/
[hig-dark]: https://developer.apple.com/design/human-interface-guidelines/dark-mode.md
[hig-color]: https://developer.apple.com/design/human-interface-guidelines/color.md
[wwdc19]: https://developer.apple.com/videos/play/wwdc2019/214/
[m2-dark]: https://m2.material.io/design/color/dark-theme
[android-dark]: https://developer.android.com/develop/ui/compose/designsystems/material
[nothing-mgd]: https://madegooddesigns.com/nothing-brand-guidelines/
[ndot]: https://www.fontsinuse.com/typefaces/233367/ndot
[te-shadcn]: https://www.shadcn.io/design/teenage-engineering
[te-mgd]: https://madegooddesigns.com/teenage-engineering-brand-guidelines/
[leica]: https://brandguide.leica-camera.com/design-principles/sub-logo
[rams]: https://en.wikipedia.org/wiki/Dieter_Rams
[et66]: https://collections.vam.ac.uk/item/O1360553
[aesop-mgd]: https://madegooddesigns.com/aesop-brand-guidelines/
[aesop-fiu]: https://fontsinuse.com/tags/11303/aesop
[raycast]: https://www.shadcn.io/design/raycast
[arc]: https://www.webdesignhot.com/design.md/arc/
[pplx-sd]: https://medium.com/smith-diction/branding-perplexity-ai-70eb2cb2ef48
[pplx-mobbin]: https://mobbin.com/colors/brand/perplexity-ai-inc.md
[claude-kombai]: https://kombai.com/examples/design-systems/claude-kombai
[claude-wdh]: https://www.webdesignhot.com/design.md/claude-ai/
[styrene]: https://type.today/en/journal/anthropic
[mc]: https://www.webdesignhot.com/design.md/masterclass/
[mc-cb]: https://www.creativeboom.com/news/masterclass-gretel/
[arena]: https://www.are.na/editorial/introducing-areal-are-nas-new-typeface
[ia]: https://ia.net/topics/in-search-of-the-perfect-writing-font
[ia-repo]: https://github.com/iaolo/iA-Fonts
[things]: https://apps.apple.com/us/story/id1462498106
[u0900]: https://www.unicode.org/charts/PDF/U0900.pdf
[w3c-deva]: https://www.w3.org/International/ilreq/devanagari/
[panini]: https://mathshistory.st-andrews.ac.uk/Biographies/Panini.html
[ingerman]: https://list.indology.info/pipermail/indology/1993-October/000712.html
[inter-site]: https://rsms.me/inter/
[inter-repo]: https://github.com/rsms/inter
[instr-sans]: https://github.com/Instrument/instrument-sans
[instr-serif]: https://github.com/Instrument/instrument-serif
[fraunces]: https://github.com/undercasetype/Fraunces
[newsreader]: https://github.com/productiontype/Newsreader
[sourceserif]: https://github.com/adobe-fonts/source-serif
[plex]: https://github.com/IBM/plex
[mona]: https://github.com/github/mona-sans
[schibsted]: https://github.com/schibsted/schibsted-grotesk
[hanken]: https://github.com/marcologous/hanken-grotesk
[jbmono]: https://github.com/JetBrains/JetBrainsMono
[commit]: https://github.com/eigilnikolajsen/commit-mono
[martian]: https://github.com/evilmartians/mono
[itf]: https://www.indiantypefoundry.com/news/introducing-fontshare
[fontshare-mgd]: https://madegooddesigns.com/fontshare/
[tiro]: https://www.tiro.com/fonts/tiro-devanagari-hindi
[tiro-fs]: https://fontsource.org/fonts/tiro-devanagari-hindi/about
[indigo]: https://github.com/tirotypeworks/indigo
[mukta]: https://github.com/EkType/Mukta
[radix-scale]: https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
[nid]: https://nid.edu/about/history-of-nid

Plain list (same URLs): https://vercel.com/design.md · https://vercel.com/geist/colors.md ·
https://github.com/vercel/geist-font · https://linear.app/blog/how-we-redesigned-the-linear-ui ·
https://linear.app/blog/behind-the-latest-design-refresh · https://linear.app/changelog/2026-03-12-ui-refresh ·
https://astro-thedjpetersen-com.pages.dev/thoughts/linear-theme · https://madegooddesigns.com/stripe-brand-guidelines/ ·
https://fontalternatives.com/inspiration/stripe-sohne/ · https://developer.apple.com/design/human-interface-guidelines/dark-mode.md ·
https://developer.apple.com/design/human-interface-guidelines/color.md · https://developer.apple.com/videos/play/wwdc2019/214/ ·
https://m2.material.io/design/color/dark-theme · https://developer.android.com/develop/ui/compose/designsystems/material ·
https://madegooddesigns.com/nothing-brand-guidelines/ · https://www.fontsinuse.com/typefaces/233367/ndot ·
https://www.shadcn.io/design/teenage-engineering · https://madegooddesigns.com/teenage-engineering-brand-guidelines/ ·
https://brandguide.leica-camera.com/design-principles/sub-logo · https://en.wikipedia.org/wiki/Dieter_Rams ·
https://collections.vam.ac.uk/item/O1360553 · https://madegooddesigns.com/aesop-brand-guidelines/ ·
https://fontsinuse.com/tags/11303/aesop · https://www.shadcn.io/design/raycast · https://www.webdesignhot.com/design.md/arc/ ·
https://medium.com/smith-diction/branding-perplexity-ai-70eb2cb2ef48 · https://mobbin.com/colors/brand/perplexity-ai-inc.md ·
https://kombai.com/examples/design-systems/claude-kombai · https://www.webdesignhot.com/design.md/claude-ai/ ·
https://type.today/en/journal/anthropic · https://www.webdesignhot.com/design.md/masterclass/ ·
https://www.creativeboom.com/news/masterclass-gretel/ · https://www.are.na/editorial/introducing-areal-are-nas-new-typeface ·
https://ia.net/topics/in-search-of-the-perfect-writing-font · https://github.com/iaolo/iA-Fonts ·
https://apps.apple.com/us/story/id1462498106 · https://www.unicode.org/charts/PDF/U0900.pdf ·
https://www.w3.org/International/ilreq/devanagari/ · https://mathshistory.st-andrews.ac.uk/Biographies/Panini.html ·
https://list.indology.info/pipermail/indology/1993-October/000712.html · https://rsms.me/inter/ · https://github.com/rsms/inter ·
https://github.com/Instrument/instrument-sans · https://github.com/Instrument/instrument-serif ·
https://github.com/undercasetype/Fraunces · https://github.com/productiontype/Newsreader ·
https://github.com/adobe-fonts/source-serif · https://github.com/IBM/plex · https://github.com/github/mona-sans ·
https://github.com/schibsted/schibsted-grotesk · https://github.com/marcologous/hanken-grotesk ·
https://github.com/JetBrains/JetBrainsMono · https://github.com/eigilnikolajsen/commit-mono ·
https://github.com/evilmartians/mono · https://www.indiantypefoundry.com/news/introducing-fontshare ·
https://madegooddesigns.com/fontshare/ · https://www.tiro.com/fonts/tiro-devanagari-hindi ·
https://fontsource.org/fonts/tiro-devanagari-hindi/about · https://github.com/tirotypeworks/indigo ·
https://github.com/EkType/Mukta · https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale ·
https://nid.edu/about/history-of-nid
