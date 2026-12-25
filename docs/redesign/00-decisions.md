# 00 — The final decisions: "Nexora Ink"

This is the ruling document for the redesign. It settles every disagreement between the
research files in `research/`. When a research file says something different, **this file wins**.
Every page plan (`01`–`07`) builds on it. Nothing here may be changed without the owner's yes.

Status: decided 2026-12-16 from four rounds of research (18 files, about 1,000 sources), subject to the
owner approvals listed in `README.md` §4.

---

## 1. The idea in one paragraph

NexoraGuru is written in **blue-black ink on white paper**, the pairing every Indian student knows
from the exam hall. The brand mark is one line of ink that ends in a **vermilion full stop**. That line
and that stop become the structure of the whole interface:

- the line marks where you are: the current page, your progress in a lesson, and the step trace in an
  animation;
- the stop marks the exact point: "you are here", "this step", "done".

Everything else is calm, still and well set: a plain grotesk for the tool, a book face for reading,
figures captioned like a textbook, generous white space, and no decoration. Every element has a job.
None of it is a trend, so it will still look right in 30 years.

Name of the system: **Nexora Ink**. Dark mode: **Ink night**. Light mode: **Paper**.

---

## 2. Rulings on every disagreement

| # | Question | Ruling | Why (research file) |
|---|---|---|---|
| D1 | Warm/cream paper (round 1) or neutral? | **Neutral.** Light bg `#F9FAFB`, cards `#FFFFFF`. Never cream or beige. | 08 §3: cream is the 2026 "AI tool" look and would date fast. |
| D2 | Warm black or blue-black? | **Blue-black.** Dark bg `#0D0E12`, text `#E8E9EC`. Light text is blue-black ink `#151922`. | 08 §2.6: Indian school ink and the owner's "dark, a little bluish". |
| D3 | One accent or several? | **Three roles, each with one job.** (1) *Ink* for text and the primary button, (2) *Link* for interactive text, focus ring, the current item and selection, (3) *Stop*, vermilion and **only ever a dot**. Success, warning and error are separate and always shown with words and an icon. | 08 §2.6, Braun's rule. |
| D4 | Rust "sindoor" or clay accent? | **Neither.** True vermilion: `#F75F4C` dark, `#CE2C1D` light, dot only. The old clay `#D97757` is retired from the mark (it is the colour other sites list for Claude, so it isn't ownable). | 01, 08 §3. |
| D5 | Primary button colour | **Ink**: light fill `#151922` with text `#F9FAFB`; dark fill `#E8E9EC` with text `#0D0E12`. One primary per screen. Never lavender, never gradient. | 07, 08, 09. |
| D6 | Interface font | **Inter 4** (text and display optical sizes, `cv05 cv11 ss03`, `tnum` on figures). Replaces Geist in the interface. | 01, 08 §2.4. |
| D7 | Reading font | **Newsreader** (opsz axis) for lesson, notes and editorial body text, plus lesson titles at 500. Readers can switch to Inter in Appearance ("Reading font: Book / Plain"). The serif is **never** used for big hero headlines in the app. | 08 §2.4, §3. |
| D8 | Code and number font | **JetBrains Mono**, for code, the editor, terminal output and inline code only. Numbers in the interface use Inter `tnum`, not mono. Never mono for labels, eyebrows, buttons, room codes or timers. | 08, 11, 14. |
| D9 | Hindi and Devanagari | **Tiro Devanagari Hindi** for reading, **IBM Plex Sans Devanagari** in the interface. | 01, 08. |
| D10 | Fonts to delete | Every other `@fontsource` package (about 45), including the handwriting and pixel faces. Also delete Instrument Serif and Fraunces if present. | 03, 05, 10. |
| D11 | Display headlines | Only on the landing, sign-in and the 404 page: Newsreader, upright, weight 500, at most 64px. No italic emphasis words. | 08 §2.3. |
| D12 | Surfaces | **Flat.** In dark, elevation is a step lighter. In light, white plus one soft shadow `0 1px 2px rgb(21 25 34/.06), 0 4px 16px rgb(21 25 34/.06)`. Every box also gets `border:1px solid transparent` so Windows High Contrast still draws it. | 08 §2.7, 10. |
| D13 | Glass and blur | **None** in the product. Floating parts (menus, ⌘K, sheets, the call bar) are solid surface-3 with the floating shadow. | 08 overrides 06. |
| D14 | Textures, materials, effects | **All retired**: the 8 box materials, grain, Specks, meteors, sprinkles, border trails, shine borders, `ui-neon`, FeatureFx, tilt, pointer-following light, glow, gradients. | 02, 05, 06, 08, 12. |
| D15 | Radii | `4` for chips, tags and inline code; `8` for buttons, fields, cards and tiles; `12` for sheets, dialogs and popovers; full only for avatars and the stop. No pill buttons. | 08 §2.5. |
| D16 | Lines | Hairline 1px, between rows only. The ink line is 1.5px, in text colour. The stop is 6px (8px at display size). Focus ring is 2px link colour with a 2px offset. Never dashed outlines. | 08 §2.11. |
| D17 | Grid and spacing | 4px baseline. Space scale 4·8·12·16·24·32·48·64·96·128. Columns 4/8/12. Margins 16/32/48/64. Reading column 680px (about 68ch); lessons fill the room up to `--lesson-max` since 2026-12-25 (owner). | 08 §2.1–2.2. |
| D18 | Type scale | 08 §4 tokens exactly (UI 16/24, reading 18/30, H1 28→38, display 34→64). At most three sizes visible per screen, plus captions. Sentence case everywhere, no tracked capitals. | 08 §2.3. |
| D19 | Motion | Purpose only. 110ms press, 150 hover and tooltip, 220 menus, 280 dialogs, 400 maximum. Ease-out to enter, ease-in to leave, critically damped springs with no bounce, exits 20–30% shorter. Page change: React 19 `<ViewTransition>`, a 160ms fade with a 6px rise of the main column only. Reduced motion: no movement, fades of 120ms or less. | 06, 08, 10. |
| D20 | Where the pen animates | Only in **three** moments: the boot loader, the first sign-in of a session (the mark writes itself, 1.1s, once), and the moment a lesson is earned. Everywhere else the line and the stop are still. | 08 §2.8, 09. |
| D21 | Icons | **Lucide only** (ISC), through one `<Icon>` wrapper. 1.5px stroke at 16 and 20px; colour text-2, current text. Never on coloured tiles. A filled glyph only for the current item. About 40% fewer icons: none on labelled buttons, menu rows, tabs, settings rows or headings. Plus about 24 of our own **Nexora Line** icons for the main sections, each drawn as one continuous line like the mark. Remove the tabler, heroicons, remix, iconoir and phosphor packs, and lint-ban direct `lucide-react` imports outside the wrapper. | 05, 06. |
| D22 | Avatars | Real photos or a **monogram** (initials on a neutral tile). The 32 cartoon avatars are retired; existing users fall back to the monogram. | 06, 15. |
| D23 | Illustrations | None. Real product stills, Nexora Motion figures with captions, and people's own photos only. Empty states: one quiet glyph, one sentence, one action. | 06, 08 §2.9. |
| D24 | Navigation | A **left sidebar** with 3 widths, expanded 248px, rail 56px and hidden, toggled with `⌘\` or `[`. It remembers its width per device, and when hidden it peeks out on hover at the left edge. The **phone** gets a fixed bottom tab bar with 5 labelled tabs. The Dock and the floating AI button are deleted. | 02. |
| D25 | Top bar | Slim (48px). Left: breadcrumb. Centre: the call pill, only during a call. Right: **Ask** (opens the AI panel), mic, Inbox bell, and the timer only while it runs. No XP chip, no theme toggle and no chat icon in it; search lives in the sidebar as "Search… ⌘K". | 02, 16. |
| D26 | Gamification | Facts, not rewards. Rating (Lichess/Codeforces style, "?" while provisional), an activity calendar with "active 5 of the last 7 days", "This week" goals, and Milestones as a typeset list with "% of members". XP and level appear as one quiet text line on the Profile only, and a setting can hide them. No quests, flames, confetti, "+XP" pop-ups, podiums, crowns or "First Blood" names. | 02, 04, 14. |
| D27 | Difficulty display | One number on one scale plus a 3-bar meter in ink. Never green, yellow or red. | 04, 14. |
| D28 | Course catalogue | Courses opens on a **contents index** (number, title, one line, progress). The map is a second tab: it opens on a one-hop local view with "Show all subjects", drawn quietly (dots and thin lines, laid out at build time). | 03, 15. |
| D29 | Animation figures | The figure grammar in `research/12` is binding: no frame, one ink at five strengths, one accent per frame, 1.25px strokes, radius 2–4, no shadows or glows, a "Fig. n.m" caption, a tick scrubber, and the step sentence underneath. | 12. |
| D30 | Code colours | Our own **Nexora Ink** code theme for Shiki, Monaco and CodeMirror, in dark and light: at most 4 token colours, plain keywords, punctuation greyed, italic and weight instead of hue. Based on the Alabaster and Vesper rules (MIT). | 03, 14. |
| D31 | Editor on phones | CodeMirror 6 on phones, Monaco on desktop. | 14. |
| D32 | Live stage | Near-black stage `#0B0C0F` in **both** themes. A 56px icon control bar; Leave is the only red, set apart. One right-hand panel holds chat, people, tools and host controls. The LiveKit grid table governs tile layout. | 11. |
| D33 | Whiteboard | Keep our own board on perfect-freehand (MIT); Excalidraw (MIT) only if a full infinite board is ever wanted. **No tldraw** (it needs a paid licence). | 05, 11. |
| D34 | Video player | **Video.js 10** (Apache-2.0) with its editable shadcn skin; media-chrome (MIT) as the fallback. Vidstack and Mux Player are dropped (both in maintenance). | 11. |
| D35 | Drawers | Base UI Drawer. vaul is retired (unmaintained). | 05. |
| D36 | Toasts | Only for undo and the background events that need them (message alerts, upload done). Errors show inline. | 02. |
| D37 | Sign-in | Concept **A, "The signature"** (`research/09`): one centred column on empty paper. The mark writes itself once and its line becomes the field underline; the stop is placed on success. Google keeps its full-colour "G" (Google's rules); GitHub's mark is monochrome. Passkey autofill. Password minimum 8 plus a leaked-password check. All states as in 09. | 09, 17. |
| D38 | Landing | Concept **A, "One line"** (`research/07`), corrected by 08: neutral paper, sans headings, display serif at most 64px and upright, a numbered sequence instead of cards, "Fig."-captioned stills of the real product, and the clay replaced by the vermilion stop. Still, except one stroke drawn once. | 07, 08. |
| D39 | Appearance page | **Light / Dark**, text size, reading font (Book / Plain), reduce motion, underline links. Tones, accents, inks, materials, corners, faces and Dock styling are all removed. | 17. |
| D40 | Admin | Its own frame: its own sidebar, no member top bar, no tab bar, no AI button. Templates as in `research/17`. | 17. |
| D41 | Component source | shadcn/ui on **Base UI** (MIT), regenerated in one style for every part in `components/sc`. coss ui only from `github.com/cosscom/ui` (MIT); never the AGPL monorepo. Tailark only for marketing blocks, after checking its licence file. Animate UI and React Bits are Commons-Clause: do not use. | 02, 05, 17. |
| D42 | Charts | Recharts (installed) in greys, with the link colour meaning "you" or "now". uPlot (MIT) for long series. NumberFlow for changing numbers. | 06, 04. |
| D43 | Exam console | Mirrors the real GATE CBT exactly (`research/13`). Two looks: **Calm** (status by shape, default) and **Classic** (the exam's real colours). No page transitions, no undo, and only exam-safe ⌘K actions inside. | 04, 13. |
| D44 | Teacher avatar | Stays off until lip-sync is exact. When it returns it is a call tile, with voice, captions and a small grey level indicator by default. | 05, 16. |
| D45 | Unused packages | Remove `lenis` and the unused fonts and icon packs. | 10. |

---

## 3. The tokens (copy exactly)

The CSS custom properties below replace the colour, type, radius and motion tokens in
`client/src/styles/nexora-ui.css`, `client/src/theme/styles.css` and `client/src/theme/palettes.ts`.
Write colours in OKLCH, with the hex values as comments.

### 3.1 Colour — Ink night (dark, default)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0D0E12` | page |
| `--surface-1` | `#14161A` | cards, panels, the sidebar |
| `--surface-2` | `#1B1D22` | wells, hover, inputs |
| `--surface-3` | `#23262B` | menus, dialogs, ⌘K, sheets |
| `--hair` | `#2B2E34` | rules between rows only |
| `--edge` | `#6B6F76` | field and control outline (≥3:1) |
| `--text` | `#E8E9EC` | body and headings |
| `--text-2` | `#B3B6BB` | secondary text, icons |
| `--text-3` | `#95989F` | meta, captions |
| `--link` | `#87B3F4` | links, focus ring, current item, selected tab underline |
| `--stop` | `#F75F4C` | the full stop: dot only |
| `--ok` | `#5ECA91` | success, with words and an icon |
| `--warn` | `#EBB75B` | warning, with words and an icon |
| `--err` | `#F16F7E` | error, with words and an icon |
| `--primary` / `--on-primary` | `#E8E9EC` / `#0D0E12` | the one primary button |
| `--selection` | `#152235` | text selection, selected rows |
| `--stage` | `#0B0C0F` | the live stage and the video player, in both modes |

### 3.2 Colour — Paper (light)

| Token | Hex |
|---|---|
| `--bg` | `#F9FAFB` |
| `--surface-1` | `#FFFFFF` + soft shadow |
| `--surface-2` | `#F0F1F3` |
| `--surface-3` | `#FFFFFF` + floating shadow |
| `--hair` | `#E0E1E4` |
| `--edge` | `#82858A` |
| `--text` | `#151922` |
| `--text-2` | `#494D56` |
| `--text-3` | `#636870` |
| `--link` | `#2855AD` |
| `--stop` | `#CE2C1D` |
| `--ok` | `#14764A` |
| `--warn` | `#976213` |
| `--err` | `#BA2840` |
| `--primary` / `--on-primary` | `#151922` / `#F9FAFB` |
| `--selection` | `#DDE8FD` |
| `--stage` | `#0B0C0F` |

Every text colour passes 4.5:1 on every surface, and control edges pass 3:1 (checked in
`research/08`). `tests/theme-contrast.test.js` must be rewritten to check exactly these pairs.

### 3.3 Grid, space, type, radii, lines, motion

Use `research/08` §4 (the `:root` block) exactly. In addition:

```css
:root {
  --font-ui: "Inter", "IBM Plex Sans Devanagari", system-ui, sans-serif;
  --font-read: "Newsreader", "Tiro Devanagari Hindi", Georgia, serif;
  --font-code: "JetBrains Mono", ui-monospace, monospace;
  --shadow-1: 0 1px 2px rgb(21 25 34 / .06), 0 4px 16px rgb(21 25 34 / .06);   /* light cards */
  --shadow-float: 0 8px 24px rgb(21 25 34 / .10), 0 2px 6px rgb(21 25 34 / .06); /* light floating */
  --ease-enter: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-move: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  --d-hover: 150ms; --d-page: 160ms; --d-sheet: 400ms;
  --sidebar: 248px; --rail: 56px; --topbar: 48px; --tabbar: 56px;
}
```

In dark mode the shadows become `none`, and elevation is the next surface step plus a 1px top
highlight `inset 0 1px 0 rgb(255 255 255 / .04)` on surface-3 only.

---

## 4. The banned list

The build checks every pull request against this list (`research/08` §2.12, plus):

- gradients of any kind;
- glass, blur, grain or textures;
- glows or coloured shadows;
- neumorphism;
- illustrations of people, 3D blobs, AI art, mascots;
- emoji as icons, or coloured icon tiles;
- a rainbow colour per item;
- decorative bento grids;
- cards inside cards;
- pill buttons and blobby radii;
- bounce or overshoot;
- cursor-following effects, tilt, magnetic buttons;
- parallax or scroll-jacking;
- marquee strips;
- tracked capitals and mono eyebrows;
- italic serif emphasis inside headlines;
- cream or beige backgrounds;
- rust, clay or terracotta accents;
- Instrument Serif;
- streak flames, XP bars, confetti, badges, podiums, crowns;
- fake urgency;
- dashed outlines;
- more than one primary button per screen;
- a floating button that covers content.

---

## 5. What makes it unique, in one list

1. The pen line from the mark is the structure of navigation, progress and animation.
2. The vermilion full stop marks "you are here", "this step" and "done", and nothing else.
3. Blue-black ink on white paper, the exam-hall pairing.
4. A book face for reading and a plain grotesk for the tool, the way great newspapers divide them.
5. Every figure captioned like a textbook ("Fig. 3.2 — binary search, step 4 of 9").
6. Our own one-line icons for the main sections.
7. Our own code theme in ink.
8. Calm motion that only explains, with the pen writing in three moments only.
