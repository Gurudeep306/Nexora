# 01 — Foundations: the Nexora Ink design system and component kit

This file is the build plan for everything that every page shares: the tokens, the fonts, the icons,
the base CSS, motion, the signature (the ink line and the stop), and every part of the component kit.
Pages (`02`–`06`) only use what this file builds. If a page needs a part that is not here, add it here
first, in the kit, and then use it on the page.

- **Binding:** `docs/redesign/00-decisions.md`. Nothing here contradicts it. Where a research file
  says something else, 00 wins, and this file says which ruling it follows (for example "D15").
- **Order of work:** `docs/redesign/07-build-order.md`. This file is **phase 1** (tokens, fonts,
  icons, the switch, lint, tests, screenshot rig) and **phase 2** (the kit and the `/kit` gallery).
- **Research used:** `research/01` (identity), `06` (icons, motion, surfaces, detail), `08`
  (timeless rules, the final palette), `10` (premium behaviour), `12` (figure grammar, the motion
  parts), `05 §9` (controls), `02 §3` (page anatomy), `03 §4` and `14` (code theme values).
  `research/18-critic-gaps.md` did not exist when this was written; if it appears later, read it
  and fix this file in the same pull request.

Contents

1. How this file is used, and the sub-pull-requests
2. The switch and the bridge (how the new look reaches old pages)
3. Tokens (colour, type, grid, space, radii, lines, shadows, layers, motion) in CSS and TypeScript
4. Retiring the old theme system: every file, delete or map
5. Fonts
6. Icons: the `<Icon>` wrapper, Lucide rules, Nexora Line
7. Base CSS: focus, selection, scrollbars, `color-scheme`, text-wrap, numbers, High Contrast, print
8. Motion: tokens, `lib/motion.ts`, the view transition
9. The signature: ink line, stop, and the three moments the pen writes
10. The kit: how every part is regenerated
11. Every kit component (one section each)
12. The code theme "Nexora Ink" (Shiki, Monaco, CodeMirror)
13. Charts
14. The checks: contrast test, banned-list check, SVG lint, visual regression, the `/kit` gallery
15. Done when (phases 1 and 2), and open questions for the owner

---

## 1. How this file is used, and the sub-pull-requests

Phase 1 and 2 are too big for one pull request. Ship them as these pull requests, in this order.
Each one has the title `Nexora Ink 1a: …` and the checklist in `07 §3`.

| PR | What | Sections here |
|---|---|---|
| 1a | The switch (`data-ui="ink"`), `theme/ink.ts`, `styles/ink.css`, the bridge to old tokens | 2, 3 |
| 1b | Base CSS (focus, selection, scrollbars, High Contrast, text-wrap, numbers), motion tokens, `lib/motion.ts`, the `<ViewTransition>` outlet | 7, 8 |
| 1c | Fonts: install the five, fontaine, preload, delete the other font packages and the font pickers' data | 5 |
| 1d | `<Icon>` wrapper, oxlint ban, codemod of all direct `lucide-react` imports, delete the four other packs | 6.1–6.4 |
| 1e | Nexora Line: 24 SVG masters, `NexoraLine` component, SVG lint test | 6.5–6.8 |
| 1f | Checks: contrast test rewrite, `scripts/redesign/banned.mjs` with its baseline, screenshot rig for the kit | 14 |
| 1g | Saved-look migration (`look.ts` v7), first-paint script, ThemeContext, Admin theme-config trimmed (behind the switch) | 4 |
| 2a | Kit regeneration script and the base parts: button, field, textarea, select, combobox, checkbox, radio, switch, slider, segmented control, tabs, kbd, badge, avatar, separator, label | 10, 11.1–11.16 |
| 2b | Overlays: menu, context menu, popover, hover card, tooltip, dialog, alert dialog, sheet, drawer, toast | 11.17–11.26 |
| 2c | Data and content: table, pagination, breadcrumb, progress rule, meter, skeleton, empty state, code block, callout, sidenote, figure, chart wrapper, stat line | 11.27–11.40 |
| 2d | The signature components and the three pen moments | 9 |
| 2e | The code theme for Shiki, Monaco and CodeMirror | 12, 13 |
| 2f | The `/kit` staff gallery (every component, every state, both modes, 360px) and its approved pictures | 14.5 |

Rules for every one of these:

- Work on a branch, never on `main` (AGENTS.md). Squash-merge after green CI.
- Write the new look **only** under `:root[data-ui='ink']` until the flip (07 §1). Today's look must not change
  for members while the switch is `off`.
- Before writing any part, open the published source this file names (shadcn/ui, Base UI, Sonner,
  TanStack, Shiki, Lucide) and copy its real code. Say in the pull request which file came from
  where and its licence (AGENTS.md "Research first").
- Run before pushing: `npm test`, `cd client && npx tsc -b && npx oxlint src && npx vite build`,
  `node scripts/redesign/banned.mjs`, and the kit screenshots (14.4).

---

## 2. The switch and the bridge

### 2.1 The switch

07 §1 defines the switch. The foundations side of it:

1. `client/src/lib/ink.ts` (new):
   ```ts
   export type InkMode = 'off' | 'staff' | 'on'
   /** True when this tab shows Nexora Ink. Reads <html data-ui>, set before first paint. */
   export function inkOn(): boolean { return document.documentElement.dataset.ui === 'ink' }
   export function useInk(): boolean // subscribes to a MutationObserver on <html data-ui>
   ```
2. The first-paint script in `client/index.html` sets `data-ui="ink"` before React runs, from:
   - `sessionStorage['nexora:ink']` (`'1'` or `'0'`, written when a staff member opens any page with `?ink=1` / `?ink=0`);
   - else `localStorage['nexora:ink-site']` (the cached site value `on` / `staff` / `off`), plus
     `localStorage['nexora:ink-staff']` (`'1'` when the signed-in person is staff; written by `AuthContext` after sign-in).
3. `SiteContext` writes `nexora:ink-site` whenever `/api/site` answers, and flips the attribute live if it changed.
4. **Never** read the switch anywhere else. Components call `useInk()`.
5. The existing `data-ui="card"` style hooks on elements do not clash: every new rule is written as
   `:root[data-ui='ink'] …`, never as a bare `[data-ui]` selector (checked: no rule in `client/src`
   uses bare `[data-ui]` today; the banned check in 14.2 fails if one is added).

### 2.2 The bridge (why old pages change colour on day one)

Old pages read old variables: `--oklch-bg-0…4`, `--oklch-fg-0…2`, `--oklch-border`,
`--oklch-accent-0/1`, `--on-accent`, `--oklch-success/warning/danger/info`, `--syn-*`
(`client/src/theme/themeCss.ts` `modeVars()`), the Tailwind names in `client/src/index.css`
(`bg-bg-app`, `text-text-primary`, `accent-brand`, `state-*` …) and the kit names in
`client/src/styles/nexora-ui.css` (`--ui-*`, `--ui-solid`, `--ui-elev-2`, `--ui-grain`).

Under the switch, `styles/ink-bridge.css` (new, imported last in `main.tsx`) re-points every old
variable to a new token. So the colours, surfaces and shadows of every old page become Nexora Ink at
once, before that page is rebuilt. The page plans then rebuild layouts.

```css
/* styles/ink-bridge.css — old names → Nexora Ink tokens. Deleted at the flip (phase 13). */
:root[data-ui='ink'] {
  --oklch-bg-0: var(--bg);        --oklch-bg-1: var(--surface-1);
  --oklch-bg-2: var(--surface-2); --oklch-bg-3: var(--surface-3);
  --oklch-bg-4: var(--surface-3);
  --oklch-fg-0: var(--text); --oklch-fg-1: var(--text-2); --oklch-fg-2: var(--text-3);
  --oklch-border: var(--hair);
  --oklch-accent-0: var(--link); --oklch-accent-1: var(--link); --on-accent: var(--on-link);
  --oklch-success: var(--ok); --oklch-warning: var(--warn); --oklch-danger: var(--err); --oklch-info: var(--link);
  --syn-keyword: var(--code-keyword); --syn-string: var(--code-constant); --syn-number: var(--code-constant);
  --syn-function: var(--code-text); --syn-type: var(--code-text); --syn-comment: var(--code-comment);
  /* kit names */
  --ui-primary: var(--primary); --ui-primary-foreground: var(--on-primary);
  --ui-ring: var(--link); --ui-field: var(--surface-2); --ui-border: var(--hair); --ui-input: var(--edge);
  --ui-popover: var(--surface-3); --ui-card: var(--surface-1); --ui-muted: var(--surface-2);
  --ui-destructive: var(--err);
  /* surfaces: flat (D12, D14) */
  --ui-solid: var(--shadow-1); --ui-solid-hover: var(--shadow-1);
  --ui-elev-1: var(--shadow-1); --ui-elev-2: var(--shadow-float); --ui-elev-btn: none;
  --ui-grain: none; --ui-edge: transparent;
  --hairline: var(--hair); --overlay-ink: var(--hair); --field: var(--surface-2);
}
/* Effects switched off on old pages under ink (they are deleted at the flip). */
:root[data-ui='ink'] :is([data-sprinkles], .fx-trail-wrap, .animate-meteor, [data-shine], [data-specks]) { display: none !important; }
:root[data-ui='ink'] .ui-neon::before, :root[data-ui='ink'] .ui-neon::after { content: none; }
:root[data-ui='ink'] :is(.ui-solid, .ui-grain) { background-image: none; }
```

Note: `--oklch-*` values today are full `oklch(...)` colours (`themeCss.ts` `ok()`), so assigning a
`var(--bg)` hex/oklch colour to them is valid. Check one old page per kind in the crawl after 1a.

---

## 3. Tokens

### 3.1 One source: `client/src/theme/ink.ts`

All colour values live in one TypeScript file, so the CSS, the first-paint `theme-color`, the
contrast test, Monaco, CodeMirror, Shiki and Recharts all read the same numbers (Linear's lesson:
few inputs, derived everywhere — https://linear.app/now/how-we-redesigned-the-linear-ui).

```ts
// client/src/theme/ink.ts — Nexora Ink colour tokens (00-decisions §3). OKLCH is the source,
// hex is the checked equivalent (research/08 §2.6). Do not add a colour without the owner's yes.
export type InkMode = 'dark' | 'light'
export interface InkColours {
  bg: string; surface1: string; surface2: string; surface3: string
  hair: string; edge: string
  text: string; text2: string; text3: string
  link: string; onLink: string; stop: string
  ok: string; warn: string; err: string; onErr: string
  primary: string; onPrimary: string
  selection: string; stage: string
}
export const INK: Record<InkMode, InkColours> = {
  dark: {
    bg: '#0D0E12', surface1: '#14161A', surface2: '#1B1D22', surface3: '#23262B',
    hair: '#2B2E34', edge: '#6B6F76',
    text: '#E8E9EC', text2: '#B3B6BB', text3: '#95989F',
    link: '#87B3F4', onLink: '#0D0E12', stop: '#F75F4C',
    ok: '#5ECA91', warn: '#EBB75B', err: '#F16F7E', onErr: '#0D0E12',
    primary: '#E8E9EC', onPrimary: '#0D0E12',
    selection: '#152235', stage: '#0B0C0F',
  },
  light: {
    bg: '#F9FAFB', surface1: '#FFFFFF', surface2: '#F0F1F3', surface3: '#FFFFFF',
    hair: '#E0E1E4', edge: '#82858A',
    text: '#151922', text2: '#494D56', text3: '#636870',
    link: '#2855AD', onLink: '#FFFFFF', stop: '#CE2C1D',
    ok: '#14764A', warn: '#976213', err: '#BA2840', onErr: '#FFFFFF',
    primary: '#151922', onPrimary: '#F9FAFB',
    selection: '#DDE8FD', stage: '#0B0C0F',
  },
}
/** OKLCH of each token, from research/08 §2.6, written into the CSS (hex in a comment). */
export const INK_OKLCH: Record<InkMode, Partial<Record<keyof InkColours, string>>> = { /* fill from 08 §2.6 */ }
export const INK_CODE = { /* §12 */ }
```

- Fill `INK_OKLCH` from the OKLCH column of `research/08 §2.6` exactly (for example dark `bg`
  `0.165 0.008 265`, light `link` `0.470 0.150 262`). For `onLink`, `onErr`, `stage`, convert the hex
  with `client/src/theme/color.ts` `hexToOklch()` (it exists).
- `onLink` and `onErr` are not in 00 §3; they are text on a link-coloured or error-coloured fill
  (the selected segmented item is never filled, so they are used only for the danger button in a
  confirm dialog and a count badge on link). Checked: `#0D0E12` on `#87B3F4` 9.0:1, white on
  `#2855AD` 7.0:1, `#0D0E12` on `#F16F7E` 6.7:1, white on `#BA2840` 6.1:1.

### 3.2 Colour CSS (generated)

Extend `client/src/theme/themeCss.ts` `buildThemeCss()` to also write, from `INK` and `INK_OKLCH`:

```css
:root[data-ui='ink'][data-mode='dark'] {
  color-scheme: dark;
  --bg: oklch(0.165 0.008 265); /* #0D0E12 */
  --surface-1: …; --surface-2: …; --surface-3: …; --hair: …; --edge: …;
  --text: …; --text-2: …; --text-3: …; --link: …; --on-link: …; --stop: …;
  --ok: …; --warn: …; --err: …; --on-err: …; --primary: …; --on-primary: …;
  --selection: …; --stage: oklch(…); /* #0B0C0F, both modes */
  /* derived interaction fills: one formula for every surface */
  --hover: color-mix(in oklab, var(--text) 6%, transparent);
  --press: color-mix(in oklab, var(--text) 10%, transparent);
  --scrim: rgb(5 6 8 / 0.6);
  --shadow-1: none;
  --shadow-float: inset 0 1px 0 rgb(255 255 255 / 0.04);
  --shadow-modal: inset 0 1px 0 rgb(255 255 255 / 0.04);
}
:root[data-ui='ink'][data-mode='light'] {
  color-scheme: light;
  --bg: …; /* #F9FAFB */ … --stage: …;
  --hover: color-mix(in oklab, var(--text) 5%, transparent);
  --press: color-mix(in oklab, var(--text) 9%, transparent);
  --scrim: rgb(21 25 34 / 0.32);
  --shadow-1: 0 1px 2px rgb(21 25 34 / .06), 0 4px 16px rgb(21 25 34 / .06);
  --shadow-float: 0 8px 24px rgb(21 25 34 / .10), 0 2px 6px rgb(21 25 34 / .06);
  --shadow-modal: 0 16px 48px rgb(21 25 34 / .14), 0 2px 6px rgb(21 25 34 / .06);
}
```

- `--shadow-1` and `--shadow-float` are 00 §3.3 exactly. `--shadow-modal` is the one extra step
  (dialogs over a scrim need more separation; Radix Themes uses a deeper stack for modals —
  https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/shadow.css).
- Dark: elevation is the next surface step, and **only surface-3** gets the 1px top highlight (00 §3.3).
- `--hover`/`--press` are translucent so they work on any surface, and stay neutral (no hue).
- The Tailwind names: add to the `@theme inline` block of a new `styles/ink.css`:
  `--color-bg: var(--bg); --color-surface-1 … --color-link: var(--link); --color-stop: var(--stop);
  --color-ok …` so classes read `bg-surface-1`, `text-text-2`, `text-link`, `bg-stop`. These names are
  new and do not clash with the old ones (`bg-bg-app`, `text-text-primary`), which the bridge still serves.

### 3.3 `styles/ink.css` (new): everything that is not a colour

Import it in `client/src/main.tsx` after `./index.css`. Every value comes from 00 §3.3 and
`research/08 §4`. Scope it to `:root[data-ui='ink']` (the type and space tokens are also harmless
globally, but scoping keeps today's look identical).

```css
:root[data-ui='ink'] {
  /* faces (D6–D9) */
  --font-ui: "Inter Variable", "Inter", "IBM Plex Sans Devanagari", "Inter Fallback", system-ui, sans-serif;
  --font-read: "Newsreader Variable", "Newsreader", "Tiro Devanagari Hindi", "Newsreader Fallback", Georgia, serif;
  --font-code: "JetBrains Mono Variable", "JetBrains Mono", "JetBrains Mono Fallback", ui-monospace, monospace;
  --ui-features: "cv05" 1, "cv11" 1, "ss03" 1;          /* Inter alternates (D6) */

  /* grid (08 §2.1) */
  --grid-cols: 4; --grid-gutter: 16px; --page-margin: 16px; --content-max: 1280px; --read-max: 680px;
  --form-max: 640px; --list-max: 1120px; --table-max: 1440px;   /* 02 §3 max widths */

  /* space (D17) */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px; --s8: 64px; --s9: 96px; --s10: 128px;

  /* radii (D15) */
  --r-xs: 4px; --r-sm: 8px; --r-md: 12px; --r-full: 9999px;

  /* lines (D16) */
  --hair-w: 1px; --ink-line: 1.5px; --stop-size: 6px; --stop-size-display: 8px; --focus-w: 2px; --focus-offset: 2px;

  /* type (D18; fluid 360→1280, minor third → perfect fourth) */
  --t-cap: 0.75rem;                                         /* 12/16 */
  --t-sm: clamp(0.8125rem, 0.78rem + 0.11vw, 0.875rem);     /* 13→14 / 20 */
  --t-ui: 1rem;                                             /* 16/24 */
  --t-read: clamp(1.0625rem, 1.04rem + 0.11vw, 1.125rem);   /* 17→18 / 28→30 */
  --t-h4: clamp(1.125rem, 1.05rem + 0.33vw, 1.3125rem);     /* 18→21 / 24→28 */
  --t-h3: clamp(1.25rem, 1.15rem + 0.43vw, 1.5rem);         /* 20→24 / 28→32 */
  --t-h2: clamp(1.4375rem, 1.3rem + 0.54vw, 1.75rem);       /* 23→28 / 32→36 */
  --t-h1: clamp(1.75rem, 1.5rem + 1.09vw, 2.375rem);        /* 28→38 / 36→44 */
  --t-display: clamp(2.125rem, 1.4rem + 3.26vw, 4rem);      /* 34→64, landing, sign-in, 404 only (D11) */
  --t-code: 0.875rem;                                       /* 14/22 */
  --lh-cap: 16px; --lh-sm: 20px; --lh-ui: 24px; --lh-read: 1.667; --lh-h4: 28px; --lh-h3: 32px;
  --lh-h2: 36px; --lh-h1: 44px; --lh-code: 22px;
  --w-regular: 400; --w-ui: 450; --w-label: 500; --w-h: 550; --w-title: 600;
  --track-h1: -0.02em; --track-h3: -0.01em;

  /* controls (05 §9.2, snapped to the 4px grid) */
  --ctl-sm: 28px; --ctl-md: 36px; --ctl-lg: 44px; --touch: 44px; --min-target: 24px;

  /* shell (00 §3.3) */
  --sidebar: 248px; --rail: 56px; --topbar: 48px; --tabbar: 56px;

  /* layers */
  --z-base: 0; --z-sticky: 10; --z-shell: 20; --z-dropdown: 40; --z-sheet: 50; --z-dialog: 60;
  --z-toast: 70; --z-tooltip: 80; --z-palette: 90;

  /* motion (D19, 00 §3.3, research/06 §2.2) */
  --ease-enter: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-leave: cubic-bezier(0.4, 0, 1, 1);
  --ease-move: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-hover: ease;
  --d-press: 110ms; --d-hover: 150ms; --d-tooltip: 150ms; --d-page: 160ms; --d-menu: 220ms;
  --d-menu-out: 160ms; --d-dialog: 280ms; --d-dialog-out: 200ms; --d-sheet: 400ms; --d-sheet-out: 300ms;
  --d-max: 400ms; --d-reduced: 120ms;
  --press-scale: 0.97; --enter-scale: 0.97; --enter-rise: 6px;
}
@media (min-width: 640px)  { :root[data-ui='ink'] { --grid-cols: 8;  --grid-gutter: 20px; --page-margin: 32px; } }
@media (min-width: 1024px) { :root[data-ui='ink'] { --grid-cols: 12; --grid-gutter: 24px; --page-margin: 48px; } }
@media (min-width: 1440px) { :root[data-ui='ink'] { --page-margin: 64px; } }
@media (pointer: coarse)   { :root[data-ui='ink'] { --ctl-md: 44px; } }
```

Type roles as utility classes (same file, `@layer components`), so no page writes sizes by hand:

| Class | Size / line | Face, weight, tracking | Use |
|---|---|---|---|
| `.t-display` | `--t-display` / 1.08 | read, 500, -0.02em, upright | landing, sign-in, 404 only (D11) |
| `.t-h1` | `--t-h1` / `--lh-h1` | ui, 600, -0.02em | page title |
| `.t-h1-read` | `--t-h1` / `--lh-h1` | read, 500, -0.01em | lesson title only (D7) |
| `.t-h2` | `--t-h2` / `--lh-h2` | ui, 600, -0.02em | section |
| `.t-h3` | `--t-h3` / `--lh-h3` | ui, 550, -0.01em | sub-section |
| `.t-h4` | `--t-h4` / `--lh-h4` | ui, 550 | card and dialog titles |
| `.t-ui` | 16 / 24 | ui, 400 | body of the tool |
| `.t-read` | `--t-read` / 1.667 | read, 400 | lesson and notes body |
| `.t-sm` | `--t-sm` / 20 | ui, 450 (labels 500) | controls, meta rows |
| `.t-cap` | 12 / 16 | ui, 450, `text-3` | captions, help text |
| `.t-code` | 14 / 22 | code, 400 | code |
| `.t-num` | inherits | `font-variant-numeric: tabular-nums` | every number in tables, timers, scores |

Rules: at most three sizes visible per screen plus captions (D18). Sentence case. `text-transform:
uppercase` and letter-spacing above 0 are banned (14.2). Never change weight on hover or selection
(layout shift; https://interfaces.rauno.me/).

---

## 4. Retiring the old theme system: every file, delete or map

The old system had many looks, tones, accents, inks, materials, faces and icon sets. D39 leaves
Appearance with: **Light / Dark, text size, reading font (Book / Plain), reduce motion, underline
links.** Everything else is removed. During phases 1–12 the old code stays (the switch is off for
members); **deletion happens at the flip (phase 13)**. What phase 1 does is: stop the new look from
reading any of it, and write the migration so saved looks survive.

### 4.1 File-by-file table (`client/src` unless a path says otherwise)

| File | What it does today | Phase 1 (under ink) | At the flip (phase 13) |
|---|---|---|---|
| `theme/palettes.ts` (396 lines) | `PALETTES`, `TONES`, `ACCENTS`, `INKS`, `ModeTokens`, syntax tokens | Not read under ink. `ink.ts` replaces it | **Delete.** Keep only `ThemeMode` (move to `ink.ts`) |
| `theme/tone.ts` | `data-tone-dark/light` | `applyTone()` returns early when `inkOn()` | **Delete**; remove `applyTone()` from `main.tsx` |
| `theme/material.ts`, `theme/materialLayers.ts` | 8 box materials, bitmaps, strength | `applyMaterial()` returns early when `inkOn()` | **Delete both** |
| `styles/box-textures.css`, `scripts/ui/box-textures.mjs` | first-paint SVG textures | bridge sets `--ui-grain: none` | **Delete both**; drop the `@import` in `index.css` |
| `scripts/ui/solid-boxes.mjs` | rewrites outlined boxes to `ui-solid` | not run | **Delete** |
| `theme/styles.ts` | `STYLES`, `PATTERNS`, `DISPLAY_FACES`, `isJournalKit()` | — | **Delete**; replace `isJournalKit()` call sites (6 files) with nothing (the kit is always on) |
| `theme/styles.css` (1,687 lines, 336 `[data-kit='journal']` rules) | kit and shell rules | not matched for new components; old pages keep it until rebuilt | **Delete** after every page is rebuilt; anything still needed moves into `styles/ink.css` |
| `styles/journal.css` (`ed-*` classes) | the Field Journal kit | see 4.3 | **Delete** after the `ed-*` codemod |
| `theme/legacy.css`, `theme/themes.css`, `theme/personal.css` | old vocabulary, theme scenes, personal overrides | — | **Delete** (check `grep` for each class first) |
| `theme/themeCss.ts` | generates palettes × modes, accents, inks, tones, font stacks | also generates the ink colour blocks (3.2) | **Rewrite** to generate only the ink blocks and the fontaine fallbacks |
| `theme/fonts.ts`, `theme/fontLoaders.ts` | ~40 UI fonts, code fonts, solution fonts, faces | not read under ink | **Rewrite** as `theme/fonts.ts` with the five faces only (section 5) |
| `theme/iconCatalog.ts`, `components/icon/iconStore.ts`, `components/icon/packs/*` | six icon sets, containers, shapes | `<Icon>` ignores set/style under ink | **Delete** (section 6) |
| `theme/audit.ts` | contrast audit of `ModeTokens` | replaced by `theme/inkAudit.ts` | **Delete** |
| `theme/look.ts` | `Look` v6 and `sanitizeLook()` | **v7** (4.2) | stays as v7 |
| `theme/color.ts` | OKLCH maths | keep | keep |
| `theme/useMonacoAppTheme.ts` | Monaco theme from palette | reads `INK_CODE` under ink (section 12) | rewrite to ink only |
| `context/ThemeContext.tsx` | appearance, look, palette, recents | under ink: `palette` unused, `recentThemes` empty | remove `palette`, `recentThemes`, `modeLocked`, `'system'` |
| `components/look/*` (MakeItYours, ToneChoice, MaterialPicker, MaterialChoice, LookPopover, FineTuneSection, DefaultStyleSync, LookSync, sceneArt, `*.css`) | Appearance UI | hidden under ink; Appearance page is rebuilt by `06` | **Delete** except `LookSync` (keeps account sync, see 4.2) |
| `pages/ThemeCentrePage.tsx` (`/theme`) | Appearance | rebuilt by `06` with D39's five settings | old file deleted |
| `components/effects/FeatureFx.tsx`, `Specks.tsx`, `Sprinkles.tsx` | sprinkles, meteors, border trail, specks | hidden by the bridge | **Delete**; remove from `pages/gate/GateHomePage.tsx`, `pages/ProfilePage.tsx`, `pages/HubPage.tsx`, `components/profile/RankCard.tsx` |
| `components/sc/meteors.tsx`, `particles.tsx`, `border-beam.tsx`, `border-trail.tsx`, `shine-border.tsx`, `blur-fade.tsx` | Magic UI effects | — | **Delete** |
| `.ui-neon` (in `styles/nexora-ui.css`; used in `RankCard.tsx`) | moving neon edge | bridge removes it | **Delete** the CSS block and the class use |
| `.ui-solid`, `.ui-grain`, `--ui-solid*`, `--ui-elev-*` (180 files use `ui-solid`) | the solid material | bridge maps them to `--shadow-1`/`--shadow-float` | codemod `ui-solid` → `surface` class (11.40), then delete the old CSS |
| `components/ui/Confetti.tsx`, `RotatingText.tsx` | confetti, rotating words | not rendered under ink (return `null` when `inkOn()`) | **Delete** (banned list) |
| `components/ui/*` (old kit: Button, Card, Modal, Menu, Tabs, Tooltip, Select, Input, Badge, Kbd, Progress, EmptyState, Table, Avatar, StatCard, Sparkline, Toast, AnimatedNumber, RankGlyph, SearchCombobox, PageHeader, BackButton, Highlight) | old kit | each re-exports the new `components/sc` part when `useInk()` (11.41 table) | **Delete** after the codemod; keep `BackButton`, `Highlight` restyled |
| `vaul` (`components/sc/drawer.tsx`) | drawers | new drawer on Base UI Drawer (D35) | remove the package |
| `lenis`, `@heroicons/react`, `@remixicon/react`, `@tabler/icons-react`, `iconoir-react`, `@phosphor-icons/core`, `scripts/gen-phosphor-icons.mjs` | unused or retired | the banned check stops new imports | `npm uninstall` (D21, D45) |
| `client/public/manifest.webmanifest`, `index.html` `theme-color` | `#08090f`, `#0d0f1f`, `#0f1013` | `theme-color` follows `INK[mode].bg` | manifest `background_color`/`theme_color` = `#0D0E12` (owned by 06) |
| Server `src/routes/admin.js` `PUT /api/admin/site/theme-config` (materials `MATS`, accent, ink, faces, corners, tabStyle) | admin site defaults | accepts and ignores the retired keys under ink; adds nothing | trim to `{ mode, readFont, textSize, enforceForAll }`; test in `tests/admin-theme-config.test.js` (new) |

### 4.2 Saved looks: `look.ts` v7 migration

People have saved looks in `localStorage['nexora:look']` and in their account (`LookSync`). None may
break, and the five settings that survive must carry over.

1. Add `Look` v7 to `theme/look.ts`:
   ```ts
   export interface LookV7 {
     v: 7
     mode: 'dark' | 'light'          // from nexora:appearance; 'system' → 'dark' (owner's default)
     textSize: 'default' | 'large' | 'xl'   // keep TEXT_SIZES ids: small text sizes map to 'default'
     readFont: 'book' | 'plain'      // 'book' = Newsreader (default), 'plain' = Inter (D7)
     reduceMotion: 'system' | 'on'
     underlineLinks: boolean
   }
   ```
2. `sanitizeLookV7(raw)` accepts v1–v6 and v7:
   - `readFont`: v6 `readFont` in a sans face (`geist`, `inter-tight`, any `UI_FONTS` id) → `plain`;
     serif faces or `theme` → `book`.
   - `textSize`: keep `default`, `large`, `xl`; anything else → `default`.
   - `reduceMotion`, `underlineLinks`: new, default `system` / `false`.
   - Every other v6 key (style, pattern, theme, accent, ink, font, codeFont, solutionFont, cardStyle,
     radius, icon*, uiFont, headingFont, corners, drawings, tabStyle) is **dropped**, never an error.
3. Keep `sanitizeLook()` (v6) for the old look until the flip; the first-paint script picks v7 when
   `data-ui="ink"` and v6 otherwise.
4. `lookAttributes()` v7 returns only: `data-mode`, `data-text-size`, `data-read-font`
   (`book`/`plain`), `data-reduce-motion` (`on` or none), `data-underline-links` (`on` or none).
5. CSS for them in `styles/ink.css`:
   ```css
   :root[data-ui='ink'][data-read-font='plain'] { --font-read: var(--font-ui); }
   :root[data-ui='ink'][data-text-size='large'] { font-size: 112.5%; }   /* 18px root */
   :root[data-ui='ink'][data-text-size='xl']    { font-size: 125%; }     /* 20px root */
   :root[data-ui='ink'][data-underline-links='on'] a:not([data-nav]) { text-decoration: underline; text-underline-offset: 3px; }
   ```
   `data-reduce-motion='on'` applies the same rules as the reduced-motion media query (section 8.4).
6. The solution font setting (`SOLUTION_FONTS`, handwriting faces for GATE solutions) is removed
   (D10 deletes handwriting faces). Solutions use `--font-read`.
7. Test: extend `tests/theme-contrast.test.js` (14.1) with `sanitizeLookV7` cases: every v6 default,
   a v6 look with every retired key, a v3 look, garbage (`null`, `[]`, `"x"`), and a v7 look.

### 4.3 The `ed-*` journal kit classes

`styles/journal.css` defines: `ed-body ed-body-sm ed-btn ed-btn-clay ed-btn-ivory ed-btn-outline
ed-caption ed-card ed-card-sm ed-display-sans ed-display-serif ed-feature ed-figure ed-h2 ed-hairline
ed-heading ed-icon-btn ed-ink ed-ink-2 ed-label ed-lead ed-link ed-mono ed-muted ed-oat ed-rows ed-rule
ed-sans ed-serif ed-serif-numeral ed-spark ed-specimen ed-subheading ed-tab ed-tabs ed-tabular
ed-title ed-ui ed-ui-sm ed-wordmark`. Map each to the new system with a codemod
(`client/scripts/ui/ed-to-ink.mjs`, new) run page by page as each page plan is built:

| Old | New |
|---|---|
| `ed-body`, `ed-lead` | `t-ui` (lead: `t-ui text-text-2`) |
| `ed-body-sm`, `ed-ui-sm` | `t-sm` |
| `ed-ui` | `t-ui` |
| `ed-caption`, `ed-label` | `t-cap` (labels: `t-sm font-[500]`) |
| `ed-muted` | `text-text-3` |
| `ed-ink`, `ed-ink-2` | `text-text`, `text-text-2` |
| `ed-title`, `ed-heading` | `t-h1` |
| `ed-h2`, `ed-subheading` | `t-h2`, `t-h3` |
| `ed-display-serif`, `ed-display-sans` | `t-display` on landing/sign-in/404 only; elsewhere `t-h1` |
| `ed-serif` | `font-read` (only on reading text; never on headings in the app, D7) |
| `ed-sans` | `font-ui` |
| `ed-mono` | `font-code` **only** if the content is code; otherwise remove (D8) |
| `ed-tabular`, `ed-serif-numeral` | `t-num` |
| `ed-btn` | `<Button variant="secondary">` |
| `ed-btn-clay`, `ed-btn-ivory` | `<Button variant="primary">` (clay is retired, D4) |
| `ed-btn-outline` | `<Button variant="secondary">` (no outlined boxes) |
| `ed-icon-btn` | `<Button variant="ghost" size="icon">` |
| `ed-card`, `ed-card-sm`, `ed-feature`, `ed-specimen` | `surface` (one level only; 02 §3) |
| `ed-rows` | `<RowList>` (11.40) |
| `ed-hairline`, `ed-rule` | `<Separator>` |
| `ed-figure` | `<Figure>` (11.37) |
| `ed-tab`, `ed-tabs` | `<Tabs>` (11.16) |
| `ed-link` | `<a>` with the base link style |
| `ed-spark` | `<Sparkline>` (13) |
| `ed-oat`, `ed-wordmark` | delete (`oat` is a cream colour, banned); wordmark → `<Wordmark>` from `components/brand/Logo.tsx` |

`data-kit="journal"` stops being set under ink (`lookAttributes()` v7 does not return it). Old
`[data-kit='journal']` rules then stop matching on ink pages, which is wanted: rebuilt pages use the
kit only. On old pages not yet rebuilt, the bridge colours still apply, and the plan for that page
fixes the layout. `isJournalKit()` returns `false` under ink.

### 4.4 First-paint script (`client/index.html`) changes

1. Add the switch logic (2.1) at the top.
2. When ink is on: run `sanitizeLookV7`, set only the v7 attributes, set `theme-color` from
   `INK[mode].bg` (injected by `vite.config.ts` like `__PALETTE_MODES__`, as `__INK_BG__`), and do
   **not** set `data-kit`, `data-palette`, `data-font`, `data-icon-*`, `data-card-style`, `data-radius`.
3. Boot loader under ink: background `#0D0E12` dark / `#F9FAFB` light, ink `#E8E9EC` / `#151922`, the
   dot `#F75F4C` / `#CE2C1D` (replacing `#d97757`), and the animation runs **once** (no `infinite`;
   see 9.4), keeping the same N-then-G order.
4. ~~Add `<link rel="preload">` for the two above-the-fold font files (5.4).~~ Measured and dropped in 1h (5.4).

---

## 5. Fonts

### 5.1 The five faces (D6–D9)

| Face | Package (exact version, licence) | Import | Use |
|---|---|---|---|
| Inter 4 | `@fontsource-variable/inter@5.3.2` (OFL-1.1) | `@fontsource-variable/inter/opsz.css` (weight + optical size axes; if that file is missing in the installed version, import `index.css` and set `font-optical-sizing: auto`) | interface, headings, numbers |
| Newsreader | `@fontsource-variable/newsreader@5.3.1` (OFL-1.1) — already installed at 5.3.0; bump | `@fontsource-variable/newsreader/opsz.css` (already imported in `main.tsx`) + `opsz-italic.css` | lesson, notes and editorial body; lesson titles at 500; display on landing/sign-in/404 |
| JetBrains Mono | `@fontsource-variable/jetbrains-mono@5.3.1` (OFL-1.1) — installed at 5.3.0; bump | `@fontsource-variable/jetbrains-mono/wght.css` | code, editor, terminal, inline code only (D8) |
| Tiro Devanagari Hindi | `@fontsource/tiro-devanagari-hindi@5.3.1` (OFL-1.1) | `@fontsource/tiro-devanagari-hindi/devanagari-400.css` and `-400-italic` | Hindi reading text |
| IBM Plex Sans Devanagari | `@fontsource/ibm-plex-sans-devanagari@5.3.1` (OFL-1.1) | `devanagari-400.css`, `devanagari-500.css`, `devanagari-600.css` | Hindi in the interface |

Install (from `client/`):

```bash
npm install --save-exact @fontsource-variable/inter@5.3.2 @fontsource-variable/newsreader@5.3.1 \
  @fontsource-variable/jetbrains-mono@5.3.1 @fontsource/tiro-devanagari-hindi@5.3.1 \
  @fontsource/ibm-plex-sans-devanagari@5.3.1
npm install --save-dev --save-exact fontaine@1.1.1
```

Licences: check each package's `LICENSE` in `node_modules` says OFL-1.1 and copy the five notices into
`client/public/fonts/LICENSES.md` (new).

### 5.2 Delete every other font package (D10)

At the flip, `npm uninstall` all of these (listed from `client/package.json` today):
`@fontsource-variable/atkinson-hyperlegible-next bricolage-grotesque cormorant-garamond figtree
fira-code fraunces geist geist-mono hanken-grotesk ibm-plex-sans instrument-sans inter-tight lexend
literata manrope martian-mono nunito onest outfit pixelify-sans plus-jakarta-sans red-hat-display
red-hat-text schibsted-grotesk shantell-sans sora source-code-pro space-grotesk unbounded victor-mono`
and `@fontsource/architects-daughter commit-mono ibm-plex-mono kalam mali patrick-hand rozha-one
young-serif`. Also remove their imports in `theme/fontLoaders.ts`, `theme/fonts.ts`,
`gate/notes/prefs.ts`, `components/site/ComingSoon.tsx`, `pages/LandingPage.tsx` and the
`@fontsource-variable/geist` import in `main.tsx`. Under ink in phase 1, `loadUiFont()` and
`loadCodeFont()` return early so none of them is fetched.

### 5.3 No layout shift: fontaine

`fontaine` (MIT, https://github.com/unjs/fontaine) writes metric-matched fallback `@font-face` rules
(`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) and adds them to the stacks
(Chrome's guide: https://developer.chrome.com/blog/font-fallbacks).

```ts
// client/vite.config.ts
import { FontaineTransform } from 'fontaine'
plugins: [ …, FontaineTransform.vite({
  fallbacks: { 'Inter Variable': ['Arial'], 'Newsreader Variable': ['Georgia', 'Times New Roman'],
               'JetBrains Mono Variable': ['Courier New'] },
  resolvePath: (id) => new URL(`./node_modules${id}`, import.meta.url),
}) ]
```

The existing hand-written fallback metrics in `theme/fonts.ts` (`FallbackMetrics`) are then not needed
for ink faces. Check in the 1c pull request: Lighthouse CLS on `/` and `/courses/dsa/…` lesson ≤ 0.02.

### 5.4 Preload and subsets

- **No font preload** (changed in 1h, measured in `perf-budget.md`). 1c preloaded Inter's Latin file;
  on the phone profile it took bandwidth from the app's first script and made LCP about 400 ms later
  on `/`, `/auth` and `/hub`, because every page's largest paint waits for that script. The
  metric-matched fallbacks (5.3) already keep the swap from moving text, once they name fonts that
  phones and Linux have (Roboto, Liberation, Noto Serif; `client/scripts/theme/ink-fallbacks.mjs`).
- The Devanagari files load only when Devanagari text is on the page. fontsource's single-subset
  files (`devanagari-400.css`) carry **no** `unicode-range`, so the browser took them as a fallback
  for any character the faces before them lack and downloaded them on most pages; the faces are
  declared in `client/src/styles/ink-devanagari.css` with the Devanagari range instead
  (`tests/ink-fonts.test.js`). `node scripts/redesign/budget.mjs vitals --serve --detail` lists the
  fonts each page downloads.
- `font-display: swap` (fontsource default). Never `block`.

### 5.5 Base text settings (in `styles/ink.css`)

```css
:root[data-ui='ink'] body {
  font: var(--w-regular) var(--t-ui)/var(--lh-ui) var(--font-ui);
  font-feature-settings: var(--ui-features);
  font-optical-sizing: auto;
  -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
  -webkit-text-size-adjust: 100%; text-size-adjust: 100%;
  color: var(--text); background-color: var(--bg);
}
:root[data-ui='ink'] :is(code, kbd, samp, pre) { font-family: var(--font-code); font-variant-ligatures: none; }
:root[data-ui='ink'] :lang(hi) { font-family: "IBM Plex Sans Devanagari", var(--font-ui); line-height: 1.6; }
:root[data-ui='ink'] .t-read:lang(hi), :root[data-ui='ink'] .reader :lang(hi) { font-family: "Tiro Devanagari Hindi", var(--font-read); }
```

Hindi needs taller lines (Devanagari's headline and matras); 1.6 for UI, 1.8 for reading. JetBrains
Mono ligatures are off (D8 "code"; ligatures confuse beginners: `!=` must read as two characters).

---

## 6. Icons

### 6.1 Rules (D21; research/06 §1.2; Linear 2026 refresh https://linear.app/now/behind-the-latest-design-refresh)

- **Lucide only** (ISC, `lucide-react@1.93.0`), always through `<Icon>`.
- Stroke **1.5px on screen at every size** (`absoluteStrokeWidth`, https://lucide.dev/guide/basics/stroke-width).
- Sizes: **16** (inline, rows, menus, dense toolbars), **20** (default: buttons, sidebar, top bar,
  editor toolbars), **24** (empty states and the board/live toolbars only).
- Colour: `--text-2` at rest, `--text` on hover and for the current item. Never coloured, never on a
  tile, never in a circle. State glyphs (success, warning, error) take the state colour and always
  sit next to a word.
- **Filled glyph only for the current item** (sidebar and tab bar): Nexora Line ships a filled master
  for each section icon (6.6). Lucide icons are never filled.
- About **40% fewer icons**: none on labelled buttons (except direction or affordance: external ↗,
  download ↓, the ⌘K hint), none in menu rows (unless the menu mixes kinds, like "New …"), none on
  tabs, settings rows, table headers, breadcrumbs, form labels, headings or cards. Each page plan
  counts icons before and after (`grep -c "<Icon" <page files>`).
- Icon-only buttons only for the universal few (search, close, more ⋯, back), editor/board/player
  toolbars and media controls; each has a tooltip **and** an `aria-label`.
- Gap to a label: 6px for 16px icons, 8px for 20px icons. The icon box equals the label's line height.
- No icon motion except a ≤150ms cross-fade on a swap (copy → check, play → pause).

### 6.2 The wrapper: rewrite `components/icon/Icon.tsx`

```tsx
// client/src/components/icon/Icon.tsx
import type { LucideIcon, LucideProps } from 'lucide-react'
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type IconSize = 16 | 20 | 24
export interface IconProps extends Omit<LucideProps, 'size' | 'strokeWidth' | 'absoluteStrokeWidth'> {
  /** A Lucide icon component, imported from '@/components/icon/lucide' (the only re-export point). */
  icon: LucideIcon
  size?: IconSize
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string
}
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ icon: Glyph, size = 20, label, className, ...rest }, ref) {
  return (
    <Glyph ref={ref} size={size} strokeWidth={1.5} absoluteStrokeWidth
      aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined}
      focusable="false" className={cn('nx-icon shrink-0', className)} {...rest} />
  )
})
```

- `client/src/components/icon/lucide.ts` (new) is the **only** file that imports `lucide-react`. It
  re-exports the icons the site uses by name (`export { House, Search, … } from 'lucide-react'`),
  so tree-shaking still works and the list of used glyphs is visible in one place.
- `nx-icon` CSS: `color: inherit` by default; the parent sets `text-text-2`. No `vertical-align` hacks:
  parents use `inline-flex items-center`.
- **Semantic names stay possible** for places that store an icon by name (Explore, voice actions,
  `names.ts`): keep `IconName` and add `iconFor(name: IconName): LucideIcon` in `lucide.ts` mapping
  each of today's ~150 semantic names (`components/icon/names.ts` `ICON_GROUPS`) to one Lucide
  glyph. Names that only served gamification (`flame`, `trophy`, `medal`, `crown`, `gem`, `coins`,
  `gamepad`, `rocket`, `sparkles`, `wand`) map to neutral glyphs and are flagged in the PR for the
  page plans to remove (D26).
- Keep the old `<Icon name="…">` signature working during phases 1–12: `<Icon name="home" />` calls
  `iconFor('home')`. `IconBadge` (the coloured tile; 11 files) renders a plain `<Icon>` under ink.

### 6.3 Codemod and the lint ban

1. `client/scripts/ui/icons-codemod.mjs` (new): for each of the 251 files that `import { X } from
   'lucide-react'`, rewrite to `import { X } from '@/components/icon/lucide'` and wrap uses
   `<X className=… />` → `<Icon icon={X} className=… />`, mapping `size={14|15|16}` → 16,
   `17–21` → 20, `≥22` → 24 and dropping any `strokeWidth`. Run it, review the diff, run `tsc`.
2. oxlint rule in `client/.oxlintrc.json`:
   ```json
   "rules": {
     "eslint/no-restricted-imports": ["error", {
       "paths": [
         { "name": "lucide-react", "message": "Import icons from '@/components/icon/lucide' and draw them with <Icon> (docs/redesign/01 §6)." },
         { "name": "vaul", "message": "Use the Base UI Drawer in components/sc/drawer (D35)." },
         { "name": "lenis", "message": "Native scrolling only (D45)." }
       ],
       "patterns": ["@tabler/*", "@heroicons/*", "@remixicon/*", "iconoir-react", "@phosphor-icons/*", "@fontsource*/!(inter|newsreader|jetbrains-mono|tiro-devanagari-hindi|ibm-plex-sans-devanagari)*"]
     }]
   },
   "overrides": [{ "files": ["src/components/icon/lucide.ts"], "rules": { "eslint/no-restricted-imports": "off" } }]
   ```
   Check the oxlint version (`^1.95`) supports `overrides` and glob `patterns`; if a pattern form is
   not supported, the banned script (14.2) checks the same names.

### 6.4 Delete the other packs

At 1d: delete `components/icon/packs/{heroicons,iconoir,remix,tabler}.tsx`, `packs/phosphor/*`,
`iconStore.ts`, `iconComponent.tsx`, `theme/iconCatalog.ts`, `scripts/gen-phosphor-icons.mjs`, and
the icon-set and icon-container settings UI (`components/look/*`). They are imported only through
`<Icon>`, so once `<Icon>` is Lucide-only nothing else imports them (check with `grep -rn "packs/"`).
Uninstall `@heroicons/react @remixicon/react @tabler/icons-react iconoir-react @phosphor-icons/core`.
These deletions can happen in phase 1 (not only at the flip), because `<Icon>` keeps rendering Lucide
for the old look too — confirm with the owner in the PR (it changes icons for members slightly:
those who picked another set see Lucide).

### 6.5 Nexora Line: the 24 owned icons, by section

Drawn like the mark: one line of ink (`MARK_N`, `MARK_G` in `components/brand/traversal.ts`).
They replace Lucide only where listed. Each has a **line** master and a **current** master.

| # | Section | Name (file) | What it draws (one stroke) | Replaces today |
|---|---|---|---|---|
| 1 | Sidebar | `home` | a roof line that runs down into the door, one path | Lucide `house` |
| 2 | Sidebar | `courses` | an open book: the spine drawn as one line that turns into both pages | `graduation-cap` |
| 3 | Sidebar | `gate` | an answer sheet: a page outline whose last line becomes a tick | `file-check` |
| 4 | Sidebar | `practice` | a code bracket `<` that turns into a cursor bar `>_` | `swords` / `code` |
| 5 | Sidebar | `live` | a camera body whose lens line ends in the terminal dot | `video` |
| 6 | Sidebar | `community` | two heads and shoulders drawn as one continuous line | `users` |
| 7 | Sidebar | `explore` | a compass needle inside a circle, one line, ending at the needle tip | `compass` |
| 8 | Sidebar | `admin` | a key-ring: a ring whose tail becomes a key's teeth | `shield` |
| 9 | Top bar | `search` | a lens whose rim continues into the handle | `search` |
| 10 | Top bar | `ask` | a speech outline whose tail ends in the terminal dot (Guru) | `sparkles` (banned look) |
| 11 | Top bar | `mic` | a capsule whose stand line ends in the terminal dot | `mic` |
| 12 | Top bar | `inbox` | a tray: the line dips for the slot and rises again | `bell` |
| 13 | Learning tools | `review` | a circular arrow that ends on a card edge (spaced repetition) | `rotate-ccw` |
| 14 | Learning tools | `tests` | a stopwatch whose crown and face are one line | `timer` |
| 15 | Learning tools | `notebook` | a notebook with the binding as the start of the stroke | `notebook` |
| 16 | Learning tools | `planner` | a calendar whose top line folds into a check | `calendar` |
| 17 | Learning tools | `dry-run` | a footprint path: a polyline of three steps ending on a step bar | `footprints` |
| 18 | Learning tools | `board` | a slate whose frame line continues into a pen stroke | `presentation` |
| 19 | Learning tools | `report` | an axis whose line rises in three steps | `chart-line` |
| 20 | Account | `profile` | a head and shoulders, one line | `user` |
| 21 | Account | `settings` | a slider: one line with two stops drawn as small open loops | `settings` |
| 22 | Account | `saved` | a bookmark ribbon, one line | `bookmark` |
| 23 | Account | `messages` | two overlapping speech lines drawn without lifting the pen | `message-circle` |
| 24 | Account | `get-app` | a screen outline whose base line drops into a down arrow | `download` |

Not included on purpose: streak, XP, levels, trophies (D26 turns them into facts, not icons).

### 6.6 How to draw them (the construction sheet)

Draw in Figma or Inkscape on a 24×24 artboard, starting from the nearest Lucide path (ISC permits
derivation; keep Lucide's notice in `client/src/icons/LICENSES.md`).

1. **Grid**: 24×24, live area **2–22** (1px padding plus the half stroke), keylines from Lucide's
   guide: circle 20, square 18, portrait 16×20, landscape 20×16
   (https://lucide.dev/guide/design/icon-design-guide).
2. **Stroke**: 1.5, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`, `stroke="currentColor"`.
3. **One line**: each glyph is **one open `<path>`** where possible, at most **two** paths. The pen
   never lifts in the middle of a shape. Corners on shapes ≥8px use radius 2 (a quarter arc).
4. **Gaps**: ≥2px between separate parts (Lucide rule).
5. **Terminal dot**: only on `live`, `ask`, `mic` (the three that "speak"): a `<circle r="1.25"
   fill="currentColor" stroke="none">` exactly at the end of the path, never alone. It is ink, not
   vermilion: the vermilion stop belongs to the mark and the progress line only (D3).
6. **Current master** (`<name>-current.svg`): the same path, plus the glyph's one closed counter
   filled with `currentColor` (for example the book's left page, the camera body, the tray). Every
   glyph must be designed with one closed counter so this is possible. Stroke width never changes.
7. **Optical check** at 16, 20 and 24 beside Lucide's `circle` and `square` (the reference weights);
   nudge ±0.5px on the 0.5 grid only.
8. Export plain SVG, then `npx svgo@4.1.0 --multipass` with `removeViewBox: false`,
   `convertPathData: { floatPrecision: 2 }`, and no `removeUnknownsAndDefaults` on `stroke-*`.
9. Save as `client/src/icons/line/<name>.svg` and `<name>-current.svg`.

### 6.7 Shipping them

- `client/scripts/icons/build-line.mjs` (new) reads `src/icons/line/*.svg` and writes
  `src/icons/line/index.tsx`: one React component per glyph, same props as `<Icon>` (`size`,
  `label`, `current?: boolean`), `vector-effect="non-scaling-stroke"` on the path so 1.5 stays 1.5 at
  16/20/24 (same as Lucide's `absoluteStrokeWidth`).
- `<Icon>` accepts `line="home"` as well as `icon={…}`: `<Icon line="home" current={isActive} />`.
- The sidebar, tab bar and top bar (plan 02) use only these.
- Draw-once: on the first render of the sidebar after the first sign-in of a session, the glyphs do
  **not** animate (D20 allows the pen only in three moments; research/06's "draw once in the Dock" is
  overruled).

### 6.8 The SVG lint test

`tests/nexora-line-icons.test.js` (new, `node --test`):

```js
// For every client/src/icons/line/*.svg:
// - root <svg> has viewBox="0 0 24 24", width/height 24, fill="none", stroke="currentColor",
//   stroke-width="1.5", stroke-linecap="round", stroke-linejoin="round";
// - children are only <path> (≤2) and, for live/ask/mic only, one <circle r="1.25" fill="currentColor">;
// - no transform, style, class, id, <g>, <defs>, <use>, <mask>, <filter>, <linearGradient>, <text>;
// - every coordinate in every path (parse the d string, absolute and relative) lies in [1, 23];
// - a -current.svg exists for every line glyph, with the same first path d;
// - the 24 names in §6.5 all exist, and no other files.
```

Use a small path parser (`svg-path-parser`, MIT) or write the 40-line tokenizer by hand in the test
(preferred: no new dependency).

### 6.9 The icon page

Under `/kit#icons` (the staff gallery, 14.5; there is no separate `/dev/icons` route, to keep one
gallery): every Nexora Line glyph and every Lucide glyph exported from `lucide.ts`, at 16/20/24, in
both modes side by side, with a 1px grid overlay toggle, the line and current masters next to each
other, and Lucide `circle`/`square` as reference weights. A count at the top: "Lucide glyphs used: N".

---

## 7. Base CSS (in `styles/ink.css`, all under `:root[data-ui='ink']`)

```css
/* Focus (D16): 2px link colour, 2px offset; outline so Windows High Contrast keeps it */
:root[data-ui='ink'] :focus { outline: none; }
:root[data-ui='ink'] :focus-visible { outline: var(--focus-w) solid var(--link); outline-offset: var(--focus-offset); border-radius: inherit; }
:root[data-ui='ink'] :is(input, textarea, select, [role='combobox']):focus-visible { outline-offset: 1px; }
/* inside a list or a menu, the row shows focus with a fill, not a ring */
:root[data-ui='ink'] [data-highlighted] { background-color: var(--hover); outline: none; }

/* Selection (00 §3) */
:root[data-ui='ink'] ::selection { background-color: var(--selection); color: var(--text); }

/* Native controls follow the ink */
:root[data-ui='ink'] { accent-color: var(--text); caret-color: var(--text); }

/* Scrollbars */
:root[data-ui='ink'] html { scrollbar-gutter: stable; }
:root[data-ui='ink'] .scroll-panel, :root[data-ui='ink'] [data-scroll='panel'] {
  scrollbar-width: thin; scrollbar-color: color-mix(in oklab, var(--text) 24%, transparent) transparent;
  overscroll-behavior: contain;
}

/* Text */
:root[data-ui='ink'] :is(h1, h2, h3, h4, figcaption, .t-h1, .t-h2, .t-h3, .t-h4) { text-wrap: balance; }
:root[data-ui='ink'] :is(p, li, dd, blockquote) { text-wrap: pretty; }
:root[data-ui='ink'] :is(table, time, .t-num, [data-num]) { font-variant-numeric: tabular-nums; }
:root[data-ui='ink'] :is(h1, h2, h3, [id]) { scroll-margin-top: calc(var(--topbar) + 16px); }
:root[data-ui='ink'] :is(code, pre, .brand) { translate: none; }   /* plus translate="no" in markup */

/* Links */
:root[data-ui='ink'] a { color: var(--link); text-decoration: none; text-underline-offset: 3px; text-decoration-thickness: 1px; }
:root[data-ui='ink'] a:hover { text-decoration-line: underline; }
:root[data-ui='ink'] .t-read a, :root[data-ui='ink'] .prose a { text-decoration-line: underline; text-decoration-color: color-mix(in oklab, var(--link) 45%, transparent); }
:root[data-ui='ink'] a[data-nav] { color: inherit; }   /* sidebar, tabs, rows: not link-blue */

/* Touch */
:root[data-ui='ink'] :is(button, a, [role='button'], input, label) { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
:root[data-ui='ink'] button { user-select: none; cursor: default; }
:root[data-ui='ink'] a, :root[data-ui='ink'] [data-href] { cursor: pointer; }

/* Every box keeps a transparent border so Windows High Contrast draws it (D12) */
:root[data-ui='ink'] :is(.surface, .surface-2, .surface-3, [data-slot='card'], [data-slot='popover'],
  [data-slot='dialog-popup'], [data-slot='sheet-popup'], [data-slot='menu-popup'], [data-slot='tooltip-popup']) {
  border: 1px solid transparent;
}

/* Windows High Contrast */
@media (forced-colors: active) {
  :root[data-ui='ink'] :focus-visible { outline-color: Highlight; }
  :root[data-ui='ink'] .ink-stop { forced-color-adjust: none; background-color: CanvasText; }
  :root[data-ui='ink'] .ink-line { forced-color-adjust: none; background-color: CanvasText; }
  :root[data-ui='ink'] [aria-current='page'] { outline: 1px solid Highlight; }
}

/* Increase contrast (prefers-contrast: more), research/10 §8.4 */
@media (prefers-contrast: more) {
  :root[data-ui='ink'] { --text-2: var(--text); --text-3: var(--text-2); --hair: var(--edge); --focus-w: 3px; }
}

/* Theme switch never animates (Rauno) */
:root[data-ui='ink'][data-theme-switching] *, :root[data-ui='ink'][data-theme-switching] *::before,
:root[data-ui='ink'][data-theme-switching] *::after { transition: none !important; }

/* Print basics (page plans add their own) */
@media print {
  :root[data-ui='ink'] { --bg: #fff; --surface-1: #fff; --surface-2: #fff; --text: #000; --text-2: #222; --text-3: #444; --shadow-1: none; }
  :root[data-ui='ink'] [data-print='hide'] { display: none !important; }
  @page { margin: 18mm 16mm; }
}
```

Also:

- `<meta name="theme-color">` is updated by `ThemeContext` from `INK[mode].bg` on every mode change
  (and set first by the first-paint script).
- On mode change `ThemeContext` sets `data-theme-switching` on `<html>` for one frame
  (`requestAnimationFrame` twice, then remove).
- `overscroll-behavior: none` on `<html>` for `(hover: hover) and (pointer: fine)` only (Vercel
  guidelines, https://vercel.com/design/guidelines); default on touch.
- Safe areas: the shell uses `env(safe-area-inset-*)` (plan 02); the kit's bottom sheets add
  `padding-bottom: max(16px, env(safe-area-inset-bottom))`.

---

## 8. Motion

### 8.1 Rules (D19; research/06 §2; Emil Kowalski https://emilkowal.ski/ui/great-animations)

- Purpose only: show where something came from, what changed, or the next step of an algorithm.
- Durations: 110 press, 150 hover and tooltip, 220 menus, 280 dialogs, 400 sheets (the maximum).
  Exits 20–30% shorter (menus 160, dialogs 200, sheets 300).
- Ease-out (`--ease-enter`) to enter, ease-in (`--ease-leave`) to leave, `--ease-move` for things that
  move on screen, `--ease-sheet` for sheets. Never `linear` except the spinner and traffic dots.
- Only `transform` and `opacity`. Never `transition: all` (banned check).
- Nothing animates when started from the keyboard (⌘K opens instantly), and nothing used hundreds of
  times a day animates (⌘K, context menus, tab switches, list add/remove).
- No bounce, overshoot, wobble, parallax, pulse, glow, shake. Never scale from 0; enter from 0.97.
- Springs (Motion, for drag and layout only): `{ type: 'spring', visualDuration: 0.3, bounce: 0 }`;
  drag release and sheets `{ type: 'spring', visualDuration: 0.4, bounce: 0 }`.
- Nexora Motion teaching figures keep their own clock and rules (research/12 §2.8) and are exempt.

### 8.2 `client/src/lib/motion.ts` (new; mirrors the CSS tokens)

```ts
export const ease = { enter: [0.23, 1, 0.32, 1], leave: [0.4, 0, 1, 1], move: [0.77, 0, 0.175, 1], sheet: [0.32, 0.72, 0, 1] } as const
export const dur = { press: 0.11, hover: 0.15, tooltip: 0.15, page: 0.16, menu: 0.22, menuOut: 0.16, dialog: 0.28, dialogOut: 0.2, sheet: 0.4, sheetOut: 0.3, reduced: 0.12 } as const
export const spring = { layout: { type: 'spring', visualDuration: 0.3, bounce: 0 }, release: { type: 'spring', visualDuration: 0.4, bounce: 0 } } as const
export const enterFrom = { opacity: 0, scale: 0.97 } as const
export const riseFrom = { opacity: 0, y: 6 } as const
/** True when the OS asks for less motion or Appearance → Reduce motion is on. */
export function prefersReducedMotion(): boolean
export function useReducedMotionInk(): boolean  // OS query OR <html data-reduce-motion="on">
```

`main.tsx` keeps `<MotionConfig reducedMotion="user">` and, under ink, passes
`reducedMotion={useReducedMotionInk() ? 'always' : 'never'}` via a small `InkMotionConfig` wrapper.

### 8.3 Page change: React 19.3 `<ViewTransition>`

- React 19.3 ships `<ViewTransition>` (https://react.dev/reference/react/ViewTransition); the repo runs
  `react@^19.3.1`. React Router 7 calls its own `viewTransition` prop legacy and recommends wrapping
  the outlet in React's component (https://reactrouter.com/how-to/view-transitions). Do not mix them.
- In `components/layout/AppLayout.tsx`, under ink only:
  ```tsx
  import { ViewTransition } from 'react'
  <main id="main" style={{ viewTransitionName: 'main' }}>
    <ViewTransition default="none" update="ink-page" enter="ink-page" exit="ink-page">
      <Outlet />
    </ViewTransition>
  </main>
  ```
- Navigations already run in transitions through React Router's data router; links that navigate
  with `navigate()` inside handlers wrap it in `startTransition`.
- Keyboard-started navigations (`g` sequences, ⌘K, `[`/`]`) call `addTransitionType('kbd')`; the CSS
  maps that type to no animation.
- The sidebar, top bar, tab bar, call pill and any side panel get their own `view-transition-name`
  (`sidebar`, `topbar`, `tabbar`, `callpill`, `aside`) with `animation: none`, so they never move.
- Exam console (`/gate/cbt/*`), landing, sign-in and private-mode pages: no transition (D43, 07).
  `AppLayout` checks the route and renders the outlet without `<ViewTransition>` there.

```css
/* styles/ink.css */
::view-transition-group(*) { animation-duration: var(--d-page); animation-timing-function: var(--ease-enter); }
::view-transition-old(.ink-page) { animation: ink-fade-out 120ms var(--ease-leave) both; }
::view-transition-new(.ink-page) { animation: ink-rise-in var(--d-page) var(--ease-enter) both; }
::view-transition-group(sidebar), ::view-transition-group(topbar), ::view-transition-group(tabbar),
::view-transition-group(callpill), ::view-transition-group(aside) { animation: none; }
:root:active-view-transition-type(kbd) ::view-transition-group(*),
:root:active-view-transition-type(kbd) ::view-transition-old(*),
:root:active-view-transition-type(kbd) ::view-transition-new(*) { animation: none; }
@keyframes ink-fade-out { to { opacity: 0; } }
@keyframes ink-rise-in { from { opacity: 0; transform: translateY(var(--enter-rise)); } }
```

Browsers without view transitions swap instantly (feature-detected by React). Shared-element moves
(a problem row title → the Solve title) are named per item by the page plans; this file only gives
the class `vt-shared` with the default 220ms `--ease-move`.

### 8.4 Reduced motion

```css
@media (prefers-reduced-motion: reduce) { :root[data-ui='ink'] { --enter-rise: 0px; --press-scale: 1; --enter-scale: 1; } }
:root[data-ui='ink'][data-reduce-motion='on'] { --enter-rise: 0px; --press-scale: 1; --enter-scale: 1; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: var(--d-reduced) !important; }
  ::view-transition-new(.ink-page) { animation-name: ink-fade-in; }
}
@keyframes ink-fade-in { from { opacity: 0; } }
```

React does not turn view transitions off for reduced motion by itself
(https://react.dev/reference/react/ViewTransition), so this CSS is required. Under reduced motion:
no transforms anywhere, fades of 120ms or less, `NumberFlow` snaps (`respectMotionPreference`, its
default), the spinner becomes a static "Working…" label after 1s, the pen moments show the finished
mark.

### 8.5 Numbers that change

`@number-flow/react@0.6.2` (MIT, installed) through one wrapper `components/sc/num.tsx`:
`<Num value={…} format={…} />` with `font-variant-numeric: tabular-nums`, 300ms `--ease-enter`. Only for
numbers that change while you look (timer, a count after an action, a score). Static figures render
plain. Replaces `components/ui/AnimatedNumber.tsx`.

---

## 9. The signature: the ink line, the stop, and the three pen moments

00 §1: the mark is one line of ink that ends in a vermilion full stop. The line marks **where you
are**; the stop marks **the exact point**. They are components, so every page draws them the same way.
Folder: `client/src/components/ink/` (new).

### 9.1 `Stop` (`components/ink/Stop.tsx`)

- **Job**: the vermilion full stop. "You are here", "this step", "done". Nothing else (D3).
- **Spec**: a circle, 6px (8px at display sizes: `size="display"`), `background-color: var(--stop)`,
  `border-radius: var(--r-full)`. Class `ink-stop`. Never text, never a border, never a fill of
  anything else, never a state, never alone without a line or a mark beside it.
- **Props**: `size?: 'ui' | 'display'`, `label?: string` (when it carries meaning, e.g. "Done", it gets
  `role="img"` and the label; otherwise `aria-hidden`).
- **Forced colours**: `CanvasText` (section 7).
- **Where it may appear** (the full list; the banned check counts `<Stop` uses and fails on files not
  in this list without a comment `// ink-stop: <reason>`): the mark (`components/brand/Logo.tsx`),
  `InkLine` ends, `ProgressRule`, `StepTrace`, the sidebar current item, the lesson "done" moment,
  the sign-in success, the 404 page, the figure scrubber's current tick (only if plan 03 keeps it).

### 9.2 `InkLine` (`components/ink/InkLine.tsx`)

- **Job**: the 1.5px line in text colour that can end in the stop.
- **Spec**: `height: var(--ink-line)` (horizontal) or `width` (vertical); `background-color: var(--text)`;
  ends square (it meets the stop); when `stop` is set, a `Stop` sits centred on the end, overlapping
  the line by 0px (the line ends at the stop's centre). Class `ink-line`.
- **Props**: `orientation?: 'h' | 'v'`, `length?: string` (CSS length, default `100%`),
  `stop?: 'end' | 'none'`, `tone?: 'ink' | 'quiet'` (`quiet` = `--text-3`, for done steps), `write?: boolean`
  (only used by the three moments; see 9.6).
- Drawn as a `<span>` (not an SVG) so it is crisp at 1.5px on every DPR: at DPR 1 the browser rounds to
  1 or 2 device pixels; accept that (test at DPR 1 in the screenshot rig).

### 9.3 `NavUnderline` (current item in the sidebar and phone tab bar)

- **Job**: mark the current page in navigation.
- **Spec (sidebar, expanded 248px)**: the current row has text `--text`, weight unchanged (500 for all
  rows), the Nexora Line icon in its `current` master, and an `InkLine` 1.5px **under the label**,
  from the label's start to its end + 8px, ending in the 6px `Stop`, 2px below the text's baseline.
  No fill on the row (hover rows get `--hover`).
- **Rail (56px)**: the current icon uses its `current` master; a 6px `Stop` sits 4px under the icon,
  centred. No line (no room).
- **Phone tab bar**: the current tab's icon uses its `current` master and its label is `--text`;
  under the label a 1.5px `InkLine` 16px long, centred, ends in the 6px `Stop` on its right. Other
  tabs: icon line master, label `--text-2`. (Plan 02 owns where the tab bar sits.)
- **API**: `<NavUnderline active>{children}</NavUnderline>` wraps the label; uses a CSS `anchor()`-free
  layout: `display: inline-grid; grid-template-areas: "label" "line"`.
- **A11y**: the link has `aria-current="page"`; the line and stop are `aria-hidden`.
- **Motion**: none when moving between pages (D20: still everywhere outside the three moments). The
  line does not slide from item to item.

### 9.4 `ProgressRule` (lesson progress, course progress, uploads, any "x of y")

- **Job**: show how far along you are, as a line that ends where you are.
- **Anatomy**:
  ```
  ─────────────────────────●┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄   12 of 40
  ink line (1.5px, --text)  stop   track (1px, --hair)   label (t-cap, t-num, --text-3)
  ```
  (The track is a solid 1px `--hair` line; the `┄` above is only to show it is quieter.)
- **Spec**: track `height: 1px; background: var(--hair)`; fill `height: 1.5px; background: var(--text)`,
  width = value %; `Stop` (6px) centred on the fill's end; label right-aligned 12/16 tabular, 12px gap.
  At 0% there is no fill and no stop (nothing written yet). At 100% the stop sits at the end and the
  label says "Done" (plain text, `--text-2`).
- **Indeterminate**: no stop; a 24% wide 1.5px segment slides along the track, 1.2s `linear` infinite;
  under reduced motion it is replaced by the text "Working…".
- **Sizes**: `size="ui"` (above) and `size="read"` (the reading progress rule in the reader: track 1px,
  fill 1.5px, no label, full width of the reading column, sticky under the top bar; plan 03).
- **A11y**: `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax`, `aria-valuenow`,
  `aria-valuetext="12 of 40 lessons"`; indeterminate omits `aria-valuenow`. Announce changes only at
  completion (`aria-live="polite"` on the label when it becomes "Done").
- **Motion**: the fill width changes with `transform: scaleX()` (origin left) over 300ms `--ease-enter`;
  the stop moves with it (`translateX`). No motion under reduced motion.
- Replaces `components/ui/Progress.tsx` and `components/sc/progress.tsx` visuals (keep Base UI
  `Progress` primitives for semantics).

### 9.5 `StepTrace` (steps of a process: onboarding, a test's sections, a figure's steps, a wizard)

- **Job**: a numbered sequence where done steps are quiet, the current step carries the stop, and
  future steps are faint.
- **Anatomy (horizontal, ≥640px)**:
  ```
  1 Choose paper ───── 2 Instructions ───── 3 Answer ●───── 4 Review ───── 5 Submit
  (done: --text-3)                          (current: --text, stop after the label)   (future: --text-3)
  ```
  Vertical (phone and sidebars): a 1.5px `InkLine` down the left at x=8px; each step is a row
  (min-height 44); the current row has the `Stop` on the line, centred at the row's first line; done
  rows show a 16px Lucide `check` in `--text-3`; future rows nothing.
- **Spec**: labels `t-sm`, numbers tabular; the connector between steps is a 1px `--hair` line, and
  the part already walked is the 1.5px ink line.
- **A11y**: an `<ol>`; the current item has `aria-current="step"`; done items carry visually hidden
  text ", done".
- This is the same grammar as the figure step marker (research/12 §3.2): plan 03 uses `StepTrace`
  tokens for the scrubber ticks.

### 9.6 The three moments the pen writes (D20)

Everywhere else the line and the stop are still. These three use `components/ink/PenWrite.tsx`
(new), which animates an SVG path with `stroke-dasharray`/`stroke-dashoffset` and places the stop at
the end.

| Moment | Where | What moves | Timing | Reduced motion |
|---|---|---|---|---|
| 1. Boot loader | `client/index.html` `.boot` and `MarkLoader` in `components/brand/Logo.tsx` | the mark writes N then G, the stop appears at the end | N 0–380ms, G 380–900ms, stop 900–1000ms (opacity 0→1, **no scale**), then holds; no loop. If the app is still loading after 2.5s, show "Loading NexoraGuru…" (`t-sm`, `--text-3`) under the mark, still, no second loop | finished mark, no animation |
| 2. First sign-in of a session | the sign-in page (plan 06): the mark at the top writes itself once, its line continues into the field underline; on success the stop is placed | path draw 1.1s total (`--ease-move`), stop 120ms fade | runs once per browser session (`sessionStorage['nexora:pen-signin']`) | finished mark, stop shown on success without motion |
| 3. A lesson is earned | the reader's finish moment (plan 03), when the server answers that the lesson is done | the `ProgressRule` (`size="read"`) line writes the last segment to the end, then the stop lands; the button text changes to "Done" | 600ms line (`--ease-enter`), stop 120ms fade | line and stop appear at once |

`PenWrite` props: `path: string` (default the mark: `MARK_N` + `MARK_G`), `dot: [x, y]`
(`MARK_DOT`), `durationMs`, `onDone`. It uses `pathLength="1"` (as the boot loader already does).
Never used anywhere else (banned check: `PenWrite` may only be imported by `Logo.tsx`, the sign-in
page and the reader finish component).

**Brand colour change**: `components/brand/traversal.ts` `MARK_CLAY = '#D97757'` is retired (D4).
Add `MARK_STOP = { dark: '#F75F4C', light: '#CE2C1D' }` and make `LogoMark` and `markSvg()` use
`var(--stop)` in the app and the light/dark hex in exported files; then rerun
`node scripts/brand/build-brand.mjs && node scripts/brand/render-brand.mjs` (AGENTS.md) at the flip
(the exported favicon and app icon change for everyone, so that part waits for phase 12f/13).

---

## 10. The kit: how every part is regenerated

### 10.1 Source and style (D41)

- **shadcn/ui on Base UI** (MIT; `shadcn@4.24.1` CLI, `@base-ui/react@1.9.0` installed). Base UI is
  shadcn's default base since July 2026 (https://ui.shadcn.com/docs/changelog). All parts in
  `client/src/components/sc` are regenerated **in one style** so their geometry matches.
- **Style: `nova`** (the compact style the repo already uses: `scripts/ui/import-shadcn.mjs` header
  says `-b base -p nova`). Reason: it is neutral and compact, and Nexora Ink overrides its radii,
  heights and colours in the import step anyway; switching to Rhea/Luma (research/05 §9.1) would add
  soft elevation that D12/D13 forbid. Record this choice in the PR.
- **coss ui** only from `github.com/cosscom/ui` files under MIT, after reading that repo's `LICENSE`
  (D41). Parts that may come from it: Segmented Control, Number Field, Meter. Never from the AGPL
  monorepo. If the licence cannot be confirmed for a file, build the part on Base UI directly.
- **Not allowed**: Animate UI and React Bits (Commons Clause), Aceternity (own licence), Magic UI
  effects (banned look), Tailwind Plus/Catalyst (PAID), vaul (unmaintained).

### 10.2 Steps

1. In a scratch folder outside the repo:
   ```bash
   npx shadcn@4.24.1 init -t vite -b base -p nova
   npx shadcn@4.24.1 add button input textarea field label select combobox checkbox radio-group switch \
     slider toggle toggle-group tabs dropdown-menu context-menu popover hover-card tooltip dialog \
     alert-dialog sheet drawer sonner table pagination breadcrumb avatar badge progress skeleton empty \
     kbd separator scroll-area resizable command collapsible accordion card item spinner input-group \
     button-group native-select navigation-menu sidebar chart -y -o
   ```
2. Update `client/scripts/ui/import-shadcn.mjs` (keep its `ui-` prefixing) to also apply the **Ink
   rewrite table** below, then run `node scripts/ui/import-shadcn.mjs <scratch>/src/components/ui`.
3. Change `client/components.json` `"style": "new-york"` → `"base-nova"` (or whatever the CLI writes for
   the chosen style) and `"baseColor": "neutral"`, so later `add` calls match.
4. Delete `components/sc/{meteors,particles,border-beam,border-trail,shine-border,blur-fade}.tsx`.
5. Every regenerated file keeps its first-line credit:
   `// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs; Nexora Ink geometry.`
6. The kit components are used by new pages directly. Old pages keep `components/ui/*` until the
   codemod (11.41).

### 10.3 The Ink rewrite table (applied by the import script)

| shadcn class | Becomes | Why |
|---|---|---|
| `rounded-md`, `rounded-lg` on controls | `rounded-[var(--r-sm)]` (8) | D15 |
| `rounded-xl`, `rounded-2xl` on popups, dialogs, sheets | `rounded-[var(--r-md)]` (12) | D15 |
| `rounded-sm` on chips, kbd, badges, inline code | `rounded-[var(--r-xs)]` (4) | D15 |
| `rounded-full` (not avatar) | `rounded-[var(--r-sm)]` | D15 no pills |
| `h-9` / `h-8` / `h-7` / `h-10` on controls | `h-(--ctl-md)` / `h-(--ctl-md)` / `h-(--ctl-sm)` / `h-(--ctl-lg)` | 4px grid; 44 on touch |
| `border` / `border-input` / `ring-1 ring-foreground/10` around surfaces | removed; surfaces get `bg-surface-*` + `shadow-(--shadow-1)` or `shadow-(--shadow-float)` | D12 |
| `border-input` on fields | `shadow-[inset_0_0_0_1px_var(--edge)]` | `--edge` is the field outline (00 §3.1) |
| `focus-visible:ring-3 focus-visible:ring-ring/50` | removed (base CSS draws the outline) | D16 |
| `active:translate-y-px` | `active:scale-(--press-scale)` with `transition-transform duration-(--d-press)` | D19 |
| `transition-all` | `transition-[background-color,color,box-shadow,opacity,transform]` | banned check |
| `bg-primary` | `bg-(--primary) text-(--on-primary)` | D5 |
| `bg-accent`, `hover:bg-accent`, `hover:bg-muted` | `hover:bg-(--hover)`, `data-highlighted:bg-(--hover)` | one hover formula |
| `text-muted-foreground` | `text-(--text-3)` for meta, `text-(--text-2)` for secondary text (decide per part, see 11) | 00 §3 |
| `backdrop-blur*`, `supports-backdrop-filter:*` | removed | D13 |
| `bg-black/50` on overlays | `bg-(--scrim)` | 7 |
| `data-open:animate-in … zoom-in-95` (tw-animate-css) | the Ink motion classes `ink-pop-in` / `ink-pop-out` / `ink-sheet-*` (11.0) | D19 |
| `font-mono` on labels | removed | D8 |
| `uppercase`, `tracking-*` | removed | banned |

### 10.4 Shared motion classes for overlays (`styles/ink.css`)

```css
/* Base UI sets data-starting-style / data-ending-style and --transform-origin on popups */
:root[data-ui='ink'] .ink-pop { transform-origin: var(--transform-origin); transition: opacity var(--d-menu) var(--ease-enter), transform var(--d-menu) var(--ease-enter); }
:root[data-ui='ink'] .ink-pop[data-starting-style] { opacity: 0; transform: scale(var(--enter-scale)); }
:root[data-ui='ink'] .ink-pop[data-ending-style] { opacity: 0; transform: scale(var(--enter-scale)); transition-duration: var(--d-menu-out); transition-timing-function: var(--ease-leave); }
:root[data-ui='ink'] .ink-dialog { transition: opacity var(--d-dialog) var(--ease-enter), transform var(--d-dialog) var(--ease-enter); }
:root[data-ui='ink'] .ink-dialog[data-starting-style], :root[data-ui='ink'] .ink-dialog[data-ending-style] { opacity: 0; transform: scale(var(--enter-scale)); }
:root[data-ui='ink'] .ink-dialog[data-ending-style] { transition-duration: var(--d-dialog-out); transition-timing-function: var(--ease-leave); }
:root[data-ui='ink'] .ink-scrim { transition: opacity 200ms var(--ease-enter); }
:root[data-ui='ink'] .ink-scrim:is([data-starting-style], [data-ending-style]) { opacity: 0; }
:root[data-ui='ink'] .ink-sheet-right { transition: transform var(--d-sheet) var(--ease-sheet); }
:root[data-ui='ink'] .ink-sheet-right:is([data-starting-style], [data-ending-style]) { transform: translateX(100%); }
:root[data-ui='ink'] .ink-sheet-right[data-ending-style] { transition-duration: var(--d-sheet-out); }
:root[data-ui='ink'] .ink-instant { transition: none !important; }     /* ⌘K, context menus */
@media (prefers-reduced-motion: reduce) {
  :root[data-ui='ink'] :is(.ink-pop, .ink-dialog, .ink-sheet-right, .ink-sheet-bottom) { transition: opacity var(--d-reduced) linear !important; transform: none !important; }
}
```

---

## 11. Every kit component

### 11.0 What every component shares (read once; each section below adds only its own)

- **File**: `client/src/components/sc/<name>.tsx`, generated (10.2) then adjusted. Exports keep the
  shadcn names (`Button`, `buttonVariants`, …) so the shadcn docs stay valid.
- **Tokens only**: no raw colours, no px outside the scale. Colours from 3.2, sizes from 3.3.
- **States every interactive part has**, with these exact treatments unless a section says otherwise:

  | State | Treatment |
  |---|---|
  | rest | as specified |
  | hover (`@media (hover:hover) and (pointer:fine)` only) | background `--hover`, or text `--text-2 → --text`; 150ms `--ease-hover`; nothing moves |
  | press (`:active`, `data-pressed`) | background `--press`; buttons also `scale(var(--press-scale))` 110ms |
  | focus (keyboard) | the base outline: 2px `--link`, 2px offset (section 7) |
  | disabled | `opacity: .45`; `cursor: not-allowed`; never removed from the layout; prefer `aria-disabled` + `focusableWhenDisabled` (Base UI) so a tooltip can say **why** |
  | invalid | `aria-invalid="true"`; the edge becomes `--err`; a message below with a 16px `circle-alert` icon in `--err` and the words; never colour alone |
  | loading | `aria-busy="true"`; the label stays; a 16px spinner appears after 150ms and stays at least 400ms |
  | read-only | text `--text`, no edge, no hover |
- **Targets**: every control ≥24×24 CSS px; on `(pointer: coarse)` ≥44×44 (expand with a `::before`
  inset `-10px` when the visible part is smaller). WCAG 2.5.8 (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- **Motion**: overlays use the classes in 10.4; everything else only changes colour.
- **Done when (every component)**:
  - [ ] it appears in `/kit` (14.5) in every state, in dark and light, at 360px and 1280px;
  - [ ] its approved pictures are committed in `tests/ink-shots/kit/` (14.4);
  - [ ] axe has 0 violations on its `/kit` section;
  - [ ] keyboard: every action works with Tab, Shift+Tab, Enter, Space, Esc and the arrows it lists;
  - [ ] nothing from the banned list (`node scripts/redesign/banned.mjs` passes);
  - [ ] no sideways scroll at 360px;
  - [ ] `tsc`, `oxlint` and `vite build` pass.

Data and API: kit parts call no API. Where a section names an endpoint, it is the page that calls it.

---

### 11.1 Button (`sc/button.tsx`)

- **Job**: start one action.
- **Today**: lavender primary buttons with an inner highlight (`--ui-elev-btn`), `translate-y-px` press,
  `transition-all`, several "primary" buttons per screen (seen in `l_settings.png`: blue "Save profile",
  and the floating AI button), pill and tile variants in `ed-btn-*`.
- **Target**:
  ```
  [ Save changes ]   [ Cancel ]   [ ⋯ ]   Learn more →
   primary (ink)     secondary   icon    link
  ```

  | Size | Height | Padding x | Text | Icon | Gap | Radius |
  |---|---|---|---|---|---|---|
  | `sm` | 28 | 10 | 13/20, 500 | 16 | 6 | 8 |
  | `md` (default) | 36 (44 on coarse) | 14 | 14/20, 500 | 16 | 6 | 8 |
  | `lg` | 44 | 18 | 16/24, 500 | 20 | 8 | 8 |
  | `icon-sm` / `icon` / `icon-lg` | 28 / 36 / 44 square | — | — | 16 / 20 / 20 | — | 8 |

  | Variant | Rest | Hover | Press |
  |---|---|---|---|
  | `primary` | fill `--primary`, text `--on-primary` | fill `color-mix(in oklab, var(--primary) 88%, var(--bg))` | scale .97 |
  | `secondary` | fill `--surface-2`, text `--text` | fill `--surface-2` + `--hover` overlay (`background-image: linear-gradient(var(--hover),var(--hover))` is a gradient: **don't**; use `box-shadow: inset 0 0 0 100vmax var(--hover)`) | `--press` inset |
  | `ghost` | transparent, text `--text-2` | `--hover`, text `--text` | `--press` |
  | `danger` | transparent, text `--err` | `--hover` | `--press` |
  | `danger-solid` (only inside an alert dialog) | fill `--err`, text `--on-err` | 88% mix | scale .97 |
  | `link` | text `--link`, no padding, height auto | underline 1px, offset 3px | — |
- **Parts**: Base UI `Button`; `<Icon>` for leading/trailing icon (`data-icon="inline-start|inline-end"`);
  `Spinner` (11.13) for loading; `Kbd` for an optional shortcut hint on the right (`sm`, `--text-3`).
- **Features**: `loading` prop (keeps label, adds spinner, `aria-busy`, stays focusable); `shortcut`
  prop shows a `Kbd` and registers nothing (the action registry owns keys); `asChild`-style `render`
  prop to render as a link (`<a>` for navigation so ⌘-click works, research/06 §4); `ButtonGroup`
  joins buttons with 1px `--bg` gaps, outer radius 8, inner 0.
- **States**: per 11.0. Rule enforced in the crawl: at most **one visible `primary` per screen** (D5).
- **Motion**: press scale 110ms `--ease-enter`; colours 150ms; spinner fade 120ms.
- **Accessibility**: native `<button type="button">` by default; icon-only needs `aria-label` (TS
  type makes `aria-label` required when `size` starts with `icon`); tooltip with the same text; `Enter`
  and `Space` activate.
- **Build steps**: 1) regenerate; 2) replace `buttonVariants` with the tables above; 3) add `loading`,
  `shortcut` props and the `icon*` required-label type; 4) add `danger-solid`; 5) map old
  `components/ui/Button.tsx` variants (`primary`→`primary`, `secondary`/`outline`→`secondary`,
  `ghost`→`ghost`, `danger`→`danger`) for the codemod.
- **Done when**: 11.0 list; plus `tests/ink-kit.test.js` (new, node) asserts `buttonVariants` has
  exactly the six variants and four sizes, and no class contains `rounded-full`, `gradient`, `shadow-[`.

### 11.2 Field (`sc/field.tsx`) and Input (`sc/input.tsx`)

- **Job**: one labelled value to type.
- **Today**: 48px tall filled fields with a soft white edge and big 24px radius look (`l_settings.png`),
  help text in grey of uncertain contrast, invalid shown by colour.
- **Target**:
  ```
  Display name                          ← label t-sm 500, --text, 8px gap
  ┌──────────────────────────────────┐
  │ vowner                            │  ← 36 tall (44 coarse), 12 px padding, r 8, --surface-2, 1px inset --edge
  └──────────────────────────────────┘
  Shown on your profile.                ← help t-cap, --text-3, 4px gap
  ```
  Phone: full width, height 44, text 16px (no iOS zoom).
- **Parts**: Base UI `Field.Root/Label/Control/Description/Error`; `Input` is `Field.Control`.
  Leading/trailing adornments through `InputGroup` (icon 16 `--text-3`, a unit like "MB", or a ghost
  icon button such as show-password).
- **Spec**: text 14/20 (16/24 on coarse), `--text`; placeholder `--text-3`; edge `inset 0 0 0 1px
  var(--edge)`; hover edge `--text-3`; focus: the base outline with `outline-offset: 1px`, edge
  unchanged; invalid edge `--err` + error row; disabled per 11.0; read-only: no edge, `--surface-1`.
- **Features**: `required` shows "(required)" after the label in `--text-3` (never a red star);
  `maxLength` shows a counter `0/280` in `t-cap t-num` right-aligned on the help row, turning `--warn`
  with a word ("12 left") at 90%; clear button on search-like fields; paste-safe trimming for usernames;
  `autoComplete` set correctly on every field (sign-in plan 06 relies on it); validation on blur and on
  submit, never while typing the first time (Vercel guidelines); Submit is never disabled before the
  first try; on submit failure focus moves to the first invalid field.
- **States**: empty, filled, focus, invalid (with message), disabled (with reason tooltip), read-only,
  loading (async check like "username taken": 16px spinner in the trailing slot after 150ms).
- **Accessibility**: label is a real `<label for>`; help and error linked with `aria-describedby`;
  error announced with `aria-live="polite"` once; never placeholder-as-label.
- **Build steps**: regenerate `field`, `input`, `input-group`, `label`; apply the rewrite table; add
  the counter and `(required)`; codemod `components/ui/Input.tsx` uses to `Field` + `Input`.
- **Done when**: 11.0, plus a `/kit` demo form (name, email, password, bio) with every state.

### 11.3 Textarea (`sc/textarea.tsx`)

- **Job**: longer text.
- **Spec**: like Field; min-height 88 (3 lines + 16 padding), padding 8×12, autosize up to 240 then
  scrolls (`field-sizing: content` where supported, a resize observer otherwise), `resize: vertical`.
- **Features**: ⌘↵ / Ctrl+↵ submits the form, Enter adds a line (Vercel); the counter (11.2); paste of
  an image is the page's job (messages plan 05).
- **States/A11y/Done**: as 11.2.

### 11.4 Select (`sc/select.tsx`)

- **Job**: choose one of a short, fixed list (≤ 15 items; longer lists use Combobox).
- **Target**: trigger like a field with the value and a 16px `chevrons-up-down` in `--text-3` on the
  right. Popup: `--surface-3`, `--shadow-float`, radius 12, padding 4, min-width = trigger, max-height
  320 then scroll; items 32 tall (44 coarse), padding 0 8, radius 8, text 14/20; the selected item has a
  16px `check` on the right in `--text`; highlighted item `--hover`.
  Phone: the popup opens as a bottom `Drawer` (11.24) with 44px rows.
- **Parts**: Base UI `Select`. Group labels `t-cap --text-3` padding 8; separators 1px `--hair` with 4px margins.
- **Features**: type-ahead; `Esc` closes; aligns the selected item over the trigger on desktop
  (Base UI `alignItemWithTrigger`); `native-select.tsx` stays for forms inside the exam console where
  a native control is safest.
- **Motion**: `ink-pop` 220ms in, 160ms out. **A11y**: Base UI roles (`combobox`/`listbox`); label linked.
- **Build**: regenerate; rewrite; codemod `components/ui/Select.tsx` (+ `select.css`, delete).
- **Done when**: 11.0.

### 11.5 Combobox (`sc/combobox.tsx`)

- **Job**: choose from a long or searchable list (languages, subjects, users, tags).
- **Target**: a field with a leading 16px `search` icon; list popup as Select; matched text in the
  item `font-weight: 600` (no colour); multi-select shows chosen items as 24px `Badge` chips inside the
  field with a 16px remove button each; "No match for “xyz”" empty row in `--text-3` with an optional
  "Create “xyz”" item.
- **Parts**: Base UI `Combobox` (1.9.0). Replaces `components/ui/SearchCombobox.tsx` and the italic serif
  "ledger line" search (`styles/search.css`): the serif hint is retired (D7: serif is for reading only).
- **Features**: async loading row (spinner after 150ms); recent picks first when the query is empty;
  `Backspace` on an empty field removes the last chip; virtualised above 100 items
  (`@tanstack/react-virtual`, installed).
- **States**: empty query, typing, loading, no results, error ("Couldn't load · Retry" row), many items.
- **A11y**: `role="combobox"`, `aria-expanded`, `aria-activedescendant`; announcements of result count
  ("12 results") via a polite live region, debounced 500ms.
- **Done when**: 11.0.

### 11.6 Checkbox (`sc/checkbox.tsx`)

- **Spec**: box 16×16, radius 4, unchecked: `--surface-1` with `inset 0 0 0 1px var(--edge)`; checked:
  fill `--primary`, a 12px `check` (stroke 2 at that size, the one exception for legibility) in
  `--on-primary`; indeterminate: 8×1.5 bar in `--on-primary`. Label `t-sm` 8px to the right; the label
  and box share one target (min 24 tall; 44 on coarse).
- **Features**: shift-click range selection is provided by tables (11.27), not here.
- **A11y**: Base UI `Checkbox` (`role="checkbox"`, `aria-checked="mixed"`); Space toggles.
- **Done when**: 11.0.

### 11.7 Radio group (`sc/radio-group.tsx`)

- **Spec**: 16px circle (a control, not decoration; radius full is the native shape of a radio),
  unchecked edge `--edge`; checked: edge `--text` 1.5px and a 6px inner dot in `--text` (ink, never
  vermilion). Rows 32 tall (44 coarse), 8px gap to label. For choices with descriptions use **choice
  rows**: label `t-sm 500` + description `t-cap --text-3`, the whole row is the target, selected row
  `--selection` fill.
- **A11y**: arrows move and select; one tab stop for the group; `role="radiogroup"` with a label.
- **Done when**: 11.0. (Note for the owner: radio dots are circles by convention; D15 "full only for
  avatars and the stop" is read as covering decoration, not native control shapes. See 15.3.)

### 11.8 Switch (`sc/switch.tsx`)

- **Job**: an on/off setting that applies at once (no Save button).
- **Spec (D15: no pills)**: track 36×20, radius 4; off: `--surface-2` + `inset 0 0 0 1px var(--edge)`;
  on: fill `--primary`. Thumb 14×14, radius 2, off `--text-2`, on `--on-primary`, 3px inset; moves 16px.
  Label to the **left** in settings rows (`t-ui`), with the description under it (`t-cap --text-3`);
  the switch right-aligned.
- **Features**: optimistic save with rollback (the page uses `lib/mutate.ts`, research/10 §2.1); a
  failed save flips back and shows the inline error under the row.
- **Motion**: thumb `transform` 150ms `--ease-enter`; none under reduced motion.
- **A11y**: Base UI `Switch` (`role="switch"`, `aria-checked`); Space toggles; the visible label is
  the accessible name.
- **Done when**: 11.0.

### 11.9 Slider (`sc/slider.tsx`)

- **Spec**: track 2px, `color-mix(in oklab, var(--text) 18%, transparent)`; filled part 2px `--text`;
  thumb a **4×16 bar, radius 2**, `--text` (a fader, not a ball: D15), hit area 24×24 (44 coarse);
  ticks for stepped sliders: 1×6px `--text-3`. Value shown beside it in `t-sm t-num`.
- **A11y**: Base UI `Slider`: arrows ±step, PageUp/Down ±10%, Home/End; `aria-valuetext` with units
  ("1.25×", "60 %"). The figure scrubber (plan 03) uses the same thumb.
- **Done when**: 11.0.

### 11.10 Segmented control (`sc/segmented.tsx`, new; from coss ui if MIT-confirmed, else Base UI `ToggleGroup`)

- **Job**: switch a mode or filter **in place** (List / Map, Light / Dark, 0.5× 1× 2×). Not for views
  that change the URL (those are Tabs) (research/02 §3; Primer https://primer.style/product/components/segmented-control/guidelines/).
- **Spec**: container height 36 (44 coarse), `--surface-2`, radius 8, padding 4; items height 28,
  padding 0 12, radius 4, text 14/20 500; unselected text `--text-2`, hover `--text`; selected item
  `--surface-1` + `--shadow-1` (light) or `--surface-3` (dark), text `--text`. 2–5 text segments, or up
  to 6 icon segments with tooltips. Phone: if it would overflow, it becomes a Select.
- **A11y**: `role="radiogroup"` semantics via ToggleGroup single mode; arrows move; selected
  `aria-checked`.
- **Motion**: none (selection changes colour only; no sliding pill).
- **Done when**: 11.0.

### 11.11 Toggle and toggle group (`sc/toggle.tsx`, `sc/toggle-group.tsx`)

- Toolbar on/off buttons (bold, pen, laser). Like `ghost` icon buttons; pressed state
  `aria-pressed="true"`: background `--press`, icon `--text`, and for Nexora Line icons the `current`
  master. Toolbar container: Base UI `Toolbar`, gap 4, groups separated by a 1×20 `--hair` rule.

### 11.12 Label and Separator (`sc/label.tsx`, `sc/separator.tsx`)

- Label: `t-sm` 500 `--text`. Separator: 1px `--hair`, horizontal or vertical; only between rows or
  toolbar groups (D16). `role="separator"` only when it separates focusable groups; otherwise decorative.

### 11.13 Spinner (`sc/spinner.tsx`)

- 16px (or 20) SVG, 1.5px stroke, a 270° arc in `currentColor`, rotating 700ms `linear` infinite
  (research/06 §1.5). Under reduced motion: a still arc plus the visible text "Working…" after 1s.
  `role="status"` with `aria-label` "Loading" only when it is the only indicator.

### 11.14 Kbd (`sc/kbd.tsx`)

- **Spec**: height 20, min-width 20, padding 0 4, radius 4, `--surface-2`, text 12/16 Inter 500 `--text-2`,
  `t-num`. Flat (no bottom edge). Combos: one `Kbd` per key with 2px gap (`⌘` `K`).
- **Platform glyphs**: `lib/keys.ts` (new) `formatKey('$mod+k')` → `⌘K` on Mac, `Ctrl K` elsewhere;
  glyphs ⌘ ⇧ ⌥ ⌃ ↵ ⌫ ⎋ on Mac; words elsewhere. Uses `e.key` matching (research/10 §3.2).
- **A11y**: `<kbd>`; screen readers get the words ("Command K") via `aria-label`.

### 11.15 Badge and status (`sc/badge.tsx`, `sc/status.tsx` new)

- **Badge**: height 20, padding 0 6, radius 4, text 12/16 500, `--surface-2`, text `--text-2`. Variants:
  `neutral` (default); `count` (min-width 18, height 18, `--text` fill, `--bg` text, `t-num`; used for
  unread counts: "3"); `link` (text `--link` on `--surface-2`, for "New"). No coloured fills, no outlines,
  no pill shape. The "Owner" crown badge and gamified badges are gone (plans 04/05).
- **Status** (`<Status tone="ok|warn|err|info|pending">Accepted</Status>`): a 16px Lucide icon in the
  state colour (`circle-check`, `triangle-alert`, `circle-x`, `info`, `circle-dashed`) + the word in
  `--text` (or the state colour if it is the only thing in a cell). Always icon **and** word (D3).
- **Difficulty meter** (D27): `<Meter3 level={1|2|3} label="Medium · 1450">`: three bars 3×10, gap 2,
  radius 1, filled `--text`, empty `--hair`, then the number in `t-sm t-num`. Never green/amber/red.

### 11.16 Tabs (`sc/tabs.tsx`)

- **Job**: switch views of a page that **change the URL** (Lessons / Questions / Skills).
- **Today**: pill and segmented tab styles (`tabStyle` setting), coloured current tab.
- **Target**:
  ```
  Lessons   Questions   Skills   Plan
  ‾‾‾‾‾‾‾                                  ← 2px --link underline under the current tab
  ─────────────────────────────────────    ← 1px --hair under the whole row
  ```
  Tab height 40, padding 0 4, gap 24 between tabs, text 14/20 500, rest `--text-2`, hover `--text`,
  current `--text`; underline 2px `--link`, full tab width, at the row's bottom (D3: link colour marks
  the selected tab). Left-aligned, never full width. Phone: the row scrolls sideways inside itself with
  `scroll-snap-type: x proximity` and no fade (gradients banned); the current tab scrolls into view.
- **Parts**: Base UI `Tabs` with `render={<Link …/>}` so each tab is a real link (⌘-click works) and
  the URL holds the state (research/10 §4.10).
- **Features**: counts after labels (`Questions 128` in `--text-3 t-num`); overflow → a "More" menu at
  ≥ 8 tabs (the GATE bar is exempt: it scrolls, AGENTS.md); keyboard `←/→` move, `Home/End`.
- **Motion**: underline does **not** slide (frequent action); it appears on the new tab at once.
- **A11y**: `role="tablist"`/`tab`/`tabpanel` when panels are in-page; when tabs are links between
  routes, use `<nav aria-label>` with `aria-current="page"` instead (Base UI supports both; choose by use).
- **Done when**: 11.0.

### 11.17 Menu (`sc/dropdown-menu.tsx`)

- **Job**: a list of actions from a trigger (the "⋯" menu, the user menu).
- **Target**:
  ```
  ┌───────────────────────────┐   surface-3, r 12, padding 4, shadow-float, min 180, max 320
  │ Open in new tab      ⌘↵   │   item 32 (44 coarse), padding 0 8, r 8, t-sm; shortcut t-cap --text-3
  │ Copy link            ⌘C   │
  │ ───────────────────────── │   1px --hair, margin 4 0
  │ Sort by            ›      │   submenu (safe triangle, Base UI)
  │ Delete                    │   --err text, no icon needed
  └───────────────────────────┘
  ```
- **Parts**: Base UI `Menu` (`Trigger`, `Positioner` side offset 4, `Popup.ink-pop`, `Item`, `Group`,
  `GroupLabel` `t-cap --text-3` padding 8, `Separator`, `SubmenuRoot`, `CheckboxItem`, `RadioItem`
  with a 16px `check` on the right).
- **Features**: opens on `mousedown` (Rauno); type-ahead; checkable items; disabled items with a reason
  in a tooltip; every item mirrors an action in the registry so ⌘K and the `?` sheet list it
  (`useVoiceAction` ids); phone: opens as a bottom Drawer with 44px rows.
- **Motion**: `ink-pop` 220/160ms from `--transform-origin`.
- **A11y**: `role="menu"`; arrows, Home/End, type-ahead, `Esc` returns focus to the trigger; trigger
  `aria-haspopup="menu"`.
- **Done when**: 11.0.

### 11.18 Context menu (`sc/context-menu.tsx`)

- Same look as Menu. Opens on right-click and on a 500ms long-press on touch (Base UI `ContextMenu`).
  **No open/close animation** (`ink-instant`; macOS rule via Rauno https://rauno.me/craft/interaction-design).
  Every item must also exist in a visible "⋯" menu and in ⌘K (research/10 §4.2). Android haptic tick
  10ms on long-press open if Settings → Haptics is on (research/10 §9.2).

### 11.19 Popover (`sc/popover.tsx`)

- `--surface-3`, `--shadow-float`, radius 12, padding 16, width 320 (max `min(360px, 100vw - 32px)`),
  no arrow. Title `t-sm 600`, body `t-sm --text-2`. Focus moves into it if it has controls; `Esc`
  closes and returns focus. Phone: becomes a bottom Drawer when it holds a form.

### 11.20 Hover card (`sc/hover-card.tsx`)

- **Job**: preview on rest (a problem link, a user, a glossary term) (research/10 §4.1; Wikipedia page
  previews https://medium.com/freely-sharing-the-sum-of-all-knowledge/how-we-designed-page-previews-for-wikipedia-and-what-could-be-done-with-them-in-the-future-7a5fa6b07b96).
- **Spec**: Base UI `PreviewCard`; width 320; padding 16; `--surface-3`; open delay **500ms**, close
  delay 150ms, instant swap between neighbours; never on touch (`(hover: hover)` only); content loads
  through the page's prefetch (warm cache).
- **A11y**: supplementary only: the link works without it; the card is not focusable unless it has
  actions, then it opens on focus too (Base UI).

### 11.21 Tooltip (`sc/tooltip.tsx`)

- **Spec**: inverted: fill `--text`, text `--bg`, 13/20 (`t-sm`), padding 4×8, radius 4, max-width 240,
  side offset 6, no arrow. Optional `Kbd` inside (inverted: `--bg` at 15% on `--text`).
- **Timing**: first tooltip 400ms delay, then 0ms for neighbours within 300ms (`Tooltip.Provider`
  `delay` / `closeDelay`; Vercel rule). Fade + scale from .97, 150ms.
- **A11y**: names come from `aria-label` on the trigger; the tooltip repeats it and adds the shortcut.
  Never the only place information lives. Not shown on touch (long-press shows it for icon-only buttons).

### 11.22 Dialog (`sc/dialog.tsx`)

- **Job**: interrupt for a short task (≤ 5 fields) or a confirmation (02 §3).
- **Target (desktop)**:
  ```
  ░░░░░░░░░░░░░░░░ scrim (--scrim, no blur) ░░░░░░░░░░░░░░░░
       ┌─────────────────────────────────────────┐  width 440 / 560 / 720, r 12, --surface-3, --shadow-modal
       │ Rename board page                    ✕  │  title t-h4 600; close icon-sm ghost
       │                                         │  24 padding
       │ Name                                    │
       │ [ Page 3                             ]  │
       │                                         │
       │                     [ Cancel ] [ Save ] │  footer: right-aligned, gap 8, secondary then primary
       └─────────────────────────────────────────┘
  ```
  **Phone**: a bottom sheet (Base UI Drawer, 11.24), full width, top radius 12, max-height 92dvh,
  footer buttons full width stacked (primary first on top? No: primary **last**, at the bottom, nearest
  the thumb), safe-area padding.
- **Parts**: Base UI `Dialog` (`Backdrop.ink-scrim`, `Popup.ink-dialog`, `Title`, `Description`, `Close`).
  Body max-height `min(70dvh, 640px)` with its own scroll (`data-scroll="panel"`).
- **Features**: `Esc` and the close button close; clicking the scrim closes **only** if nothing was
  typed (otherwise ask "Discard changes?"); ⌘↵ submits; unsaved-change guard; `initialFocus` on the
  first field on desktop, on the dialog title on phones (no keyboard popping up); `inert` on the page.
- **Motion**: scrim fade 200ms; panel fade + scale .97→1 280ms in, 200ms out; phone sheet slides
  400ms `--ease-sheet`.
- **A11y**: `role="dialog"`, `aria-modal`, labelled by the title, described by the description; focus
  trapped; returns to the trigger.
- **Done when**: 11.0, plus a test in `/kit` that Tab cycles inside and focus returns.

### 11.23 Alert dialog (`sc/alert-dialog.tsx`)

- Width 440. Title states the outcome ("Delete this note?"), body one sentence of consequence, footer
  `[Cancel]` (secondary, **focused first**) and the action as `danger-solid` with a verb ("Delete").
  **Typed confirmation** variant for the irreversible few (admin "sign everyone out", account deletion,
  ending a lecture for everyone; research/10 §3.4): a Field asking to type the exact word; the action
  stays `aria-disabled` with the reason until it matches. Prefer Undo (toast) over confirmation for
  everything reversible (D36; Vercel "confirm destructive actions or provide Undo").
- `role="alertdialog"`; scrim click does not close it.

### 11.24 Sheet and drawer (`sc/sheet.tsx`, `sc/drawer.tsx`)

- **Job**: inspect or edit beside the page (Ask panel, filters, quick chat) on wide screens; menus,
  pickers and dialogs on phones.
- **Target (desktop right sheet)**: width 400 (`sm`) / 480 (`md`) / 640 (`lg`), full height, `--surface-3`,
  `--shadow-modal`, radius 12 on the left corners only, header 56 tall (title `t-h4`, close ghost icon),
  body padding 24, footer 64 sticky with right-aligned buttons. Optional **non-modal** mode (no scrim,
  the page stays usable; used by quick chat and Ask, plan 02/05), resizable from its left edge
  (320–720px, remembered per device in `localStorage['nexora:sheet-w:<id>']`), with a "minimise" button
  that folds it to a 40px strip on the right edge holding its icon and title vertically.
- **Phone (bottom drawer)**: Base UI `Drawer` (D35; replaces vaul): full width, top radius 12, a
  handle 32×4 radius 2 `--text-3` at 40% centred 8px from the top, snap points `[0.5, 0.92]` of the
  viewport, swipe down to close (momentum over ~0.11px/ms; research/06 §2.3), `overscroll-behavior: contain`,
  safe-area padding.
- **Motion**: right sheet `ink-sheet-right` 400/300ms `--ease-sheet`; drawer follows the finger 1:1
  and settles with the same curve; reduced motion: 120ms fade.
- **A11y**: modal sheets as Dialog; non-modal sheets are `role="complementary"` landmarks with a label,
  `F6` cycles focus between page and sheet; the minimised strip is a button "Open Ask".
- **Build**: regenerate `sheet`, `drawer` on Base UI; delete the vaul import; add resize/minimise as
  `SheetResizable` (pointer + keyboard: focus the edge and use ←/→ 16px steps).
- **Done when**: 11.0, plus a swipe test on the phone profile in the screenshot rig (Playwright touch).

### 11.25 Toast (`sc/sonner.tsx`)

- **Job** (D36): only **Undo** after a reversible action, and background events that need a note
  (message alert, upload finished, connection back). Errors show **inline**, not as toasts
  (Primer's accessibility guidance https://primer.style/accessibility/toasts/).
- **Spec**: Sonner 2.0.8 (MIT, installed, https://sonner.emilkowal.ski/) in `unstyled` mode with our
  classes: width 360 (phone: 100vw − 32), `--surface-3`, `--shadow-float`, radius 12, padding 12×16,
  text `t-sm`; an action button `ghost` in `--link` ("Undo"); a close button on hover/focus; optional
  16px state icon only for success/error. Position: bottom-right desktop (offset 24, above the tab bar
  on tablets), **top-centre on phones** (the bottom is the tab bar). Max 3 visible, stacked, expand on
  hover. Durations: undo 6000ms (research/10 §3.4), info 4000ms, errors (rare) persistent.
- **Features**: `toastUndo(label, undo)` helper in `lib/undo.ts` (research/10 §3.4); `⌘Z` triggers the
  newest undo while its toast shows; pause on hover and on window blur.
- **Motion**: Sonner's 400ms `ease`, CSS transitions (interruptible). Reduced motion: fade only.
- **A11y**: `role="status"`, `aria-live="polite"`; the action is reachable with `F8` (Sonner hotkey
  `alt+T` default → set to `F8`), and is also in ⌘K as "Undo …" while visible.
- **Build**: regenerate; replace `components/ui/Toast.tsx`'s provider under ink.

### 11.26 Command list styling (`sc/command.tsx`)

The ⌘K palette's behaviour is plan 02; the kit gives the look: a dialog 640 wide, top 20vh,
`--surface-3`, radius 12, **no open animation** (`ink-instant`), input row 52 tall (text 16/24, no
edge, a 1px `--hair` under it), groups with `t-cap --text-3` headings, items 40 tall radius 8, the
highlighted item `--hover`, shortcut `Kbd`s on the right of every item, footer row 36 with hints
(`↵ open · ⌘↵ new tab · esc close`) in `t-cap --text-3`. cmdk 1.1.1 (MIT) stays.

### 11.27 Table (`sc/table.tsx` + `sc/data-table.tsx` on TanStack Table 9.3.1, MIT)

- **Job**: many records with columns (Admin users, submissions, leaderboards, papers).
- **Target (desktop)**:
  ```
  ☐  Name ↓            Rating   Solved   Last seen       ⋯       ← header 36, t-sm 500 --text-2, 1px --hair below
  ─────────────────────────────────────────────────────────
  ☐  Asha Rao           1,482      214   2 h ago         ⋯       ← rows 44 (comfortable) / 36 (compact), 1px --hair between
  ☑  Vikram S.          1,390      188   yesterday       ⋯       ← selected row --selection
  ─────────────────────────────────────────────────────────
  2 selected · Export · Suspend · Clear               1–50 of 1,204  ‹ ›
  ```
  **Phone (<640)**: the table becomes a list of rows: the first column as the title (`t-ui 500`), two
  chosen columns as a meta line (`t-cap --text-3`, separated by " · "), the row's "⋯" on the right.
  No horizontal scroll unless the page opts in (`scrollX`), then the first column sticks.
- **Parts**: `Table` primitives (semantic `<table>`), `DataTable` with TanStack column defs, `Checkbox`,
  `DropdownMenu` for row actions and column visibility, `Pagination` (11.28), `Skeleton` rows,
  `Empty` (11.33).
- **Spec**: no outer box (the table sits on the page or inside one `surface`); numbers right-aligned
  `t-num`; text left; header sticky (`top: var(--topbar)`); sort indicator 16px `arrow-up`/`arrow-down`
  in `--text-2` after the label, `aria-sort`; column resize handle 4px wide on hover, `col-resize`;
  row hover `--hover`; keyboard row cursor = hover highlight (one highlight, research/10 §3.3).
- **Features**: sort, filter (with the filter state in the URL), column visibility (remembered per
  table in `localStorage['nexora:table:<id>']`), resize, density toggle (comfortable/compact), row
  selection with `x`, Shift-click ranges, select-all-on-page then "Select all 1,204"; a **bulk bar**
  (bottom, sticky, `--surface-3`, appears when ≥1 row is selected; `Esc` clears); row context menu
  (11.18); virtualisation above 100 rows; CSV export hook (`onExport`); copy cell on ⌘C; `j/k` move,
  `Enter` opens, `x` selects (page scope keys registered by the page).
- **States**: loading (8 skeleton rows after 200ms), empty first use, no results ("No users match
  ‘asha’ · Clear filters"), error (inline row "Couldn't load · Retry"), slow (keep old rows with 50%
  opacity and a `ProgressRule` indeterminate under the header), many items (virtualised), long text
  (truncate cells with `…` plus a tooltip with the full value; never in headers).
- **A11y**: real `<table>`, `<th scope>`; sortable headers are buttons inside `<th>`; selection
  checkboxes labelled "Select Asha Rao"; the bulk bar is a `role="toolbar"` labelled "Bulk actions";
  selection count announced politely.
- **Data**: Admin users uses `GET /api/admin/export/users` for CSV (exists); everything else is the page's.
- **Build**: regenerate `table`; write `data-table.tsx` from the shadcn "Data Table" guide
  (https://ui.shadcn.com/docs/components/data-table) adapted to TanStack v9 APIs; replace
  `components/ui/Table.tsx`.
- **Done when**: 11.0, plus `/kit` demo with 2,000 fake rows scrolling at 60fps (Performance panel,
  no long tasks over 50ms while scrolling).

### 11.28 Pagination (`sc/pagination.tsx`)

- Prefer "Load more" (a secondary button, full width on phones) or cursor pages for feeds. For tables:
  `‹` `›` icon buttons (ghost `icon-sm`) and the text "1–50 of 1,204" (`t-sm t-num --text-2`); a page
  size Select (25/50/100). Numbered pages only where people jump (GATE papers): items 28×28, current
  `--surface-2` + `--text`, others `--text-2`, ellipsis as text. The page lives in the URL (`?page=3`).
- A11y: `<nav aria-label="Pagination">`, current `aria-current="page"`.

### 11.29 Breadcrumb (`sc/breadcrumb.tsx`)

- `t-sm`; links `--text-3` (hover `--text`), separator `/` in `--text-3` with 8px each side (a glyph,
  not an icon; fewer icons, D21); the last crumb `--text-2`, not a link, `aria-current="page"`. More than
  4 levels: the middle collapses into "…" (a Menu). Phone: replaced by `BackButton` ("‹ Courses").
  Shown only 2+ levels deep (02 §3).

### 11.30 Avatar (`sc/avatar.tsx`)

- **Job**: a person. Real photo or a **monogram** (D22). The 32 cartoon avatars retire; people who
  chose one fall back to the monogram (the profile plan removes the picker).
- **Sizes**: 20, 24, 32 (default), 40, 64, 96. Radius full (allowed by D15).
- **Monogram**: 1–2 initials (first letters of the first and last word of the display name; a single
  word gives one letter; non-Latin names take the first grapheme), Inter 500, font-size 40% of the size,
  `t-num`, colour `--text-2`; background one of three neutral steps chosen by a hash of the user id
  (never the hue): dark `#1B1D22`, `#23262B`, `#2B2E34`; light `#F0F1F3`, `#E6E7EA`, `#DCDEE2`.
  (`#E6E7EA` and `#DCDEE2` are new neutral steps between existing tokens; add them as
  `--avatar-2`/`--avatar-3` in `ink.ts` and to the contrast test against `--text-2`.)
- **Photo**: `object-fit: cover`, an inner 1px ring `inset 0 0 0 1px color-mix(in oklab, var(--text) 8%, transparent)`
  so white photos keep an edge on paper; `loading="lazy"`, `decoding="async"`; on error → monogram.
- **Presence**: not a coloured dot on the avatar (a dot would compete with the stop). Presence is
  text in rows ("online", `--ok` with a 16px `circle` icon filled? No: the word "Online" in `--text-3`)
  and in the hover card. See 15.3 if the owner wants a dot.
- **Group**: overlap −6px, each with a 2px ring in the parent background, max 4 then "+12" monogram.
- **A11y**: `alt` = the person's name for photos; monograms `role="img"` with `aria-label`; decorative
  next to a visible name → `aria-hidden`.
- **Done when**: 11.0; `tests/ink-kit.test.js` checks `initials()` on 12 names (Hindi, single word, emoji
  in name stripped, empty → "?").

### 11.31 Progress rule (`sc/progress.tsx` → `components/ink/ProgressRule.tsx`)

See 9.4. `sc/progress.tsx` re-exports it so shadcn-shaped imports keep working.

### 11.32 Skeleton (`sc/skeleton.tsx`) and `Delayed`

- Blocks `--surface-2`; text lines 12px tall with 12px gaps (line boxes of 24), radius 4; images and
  cards radius 8. They **mirror the final layout exactly** (Vercel). Pulse: opacity 1 ↔ .6, 1.2s
  `ease-in-out`, infinite; no shimmer gradient (banned); still under reduced motion.
- `components/sc/delayed.tsx` (new): `<Delayed ms={200} min={400} fallback={<Skeleton…/>}>` shows the
  fallback only after 200ms and keeps it at least 400ms (research/10 §2.5). Warm-cache data shows no
  skeleton at all.

### 11.33 Empty state (`sc/empty.tsx`)

- **Job**: say what lives here and give one next step (Primer Blankslate
  https://primer.style/product/ui-patterns/empty-states/; D23).
- **Target**:
  ```
                 ⟨24px glyph, --text-3⟩
           No highlights yet               ← t-ui 600 --text
   Select text in any lesson and press H.  ← t-sm --text-2, max 400 wide, centred
              [ Open a lesson ]            ← one button (secondary, or primary if it is the page's only action)
               Learn about notes →          ← optional link
  ```
  Padding 48 top and bottom (32 on phones); no box, no illustration.
- **Variants** (prop `kind`): `first-use`; `no-results` (shows the query in quotes and "Clear filters");
  `error` (glyph `triangle-alert` in `--err`, a specific sentence, "Retry", and a small `t-cap`
  "Error 502 · copy details" link that copies a support string); `offline` (`wifi-off`, "You're
  offline. Saved pages still open."); `denied` (`lock`, "This needs staff access.", "Go home");
  `signed-out` ("Sign in to keep your progress.", primary "Sign in").
- **A11y**: the heading level is passed by the page (`as="h2"`); the error variant is `role="alert"`
  only when it replaces content after an action.

### 11.34 Code block (`sc/code-block.tsx`, new) and inline code

- **Job**: show code to read and copy.
- **Target**:
  ```
  binary_search.cpp                                   C++   ⧉     ← header 32: file t-cap --text-2; lang t-cap --text-3; copy ghost icon-sm
  ────────────────────────────────────────────────────────────    1px --hair
   1  int lo = 0, hi = n - 1;                                       14/22 JetBrains Mono; padding 16
   2  while (lo <= hi) {                                            line numbers --text-3, optional
   3      int mid = lo + (hi - lo) / 2;      ← highlighted line: 6% --text band; focus mode dims others to 55%
  ```
  Surface: dark `--surface-1` on `--bg` (`--surface-2` when it sits inside a surface-1 box); light
  `--surface-2`. Radius 8. Horizontal scroll inside (`data-scroll="panel"`), never the page. Phone:
  full-bleed to the 16px gutter, font 13/20.
- **Parts**: Shiki 4.6.1 (MIT) with the Nexora Ink themes (section 12) and `@shikijs/transformers`
  4.6.1 (MIT) for line highlight, focus, diff and word highlight; highlighting runs in a Web Worker
  (`lib/shiki.worker.ts`) and the server-rendered HTML is cached per snippet hash.
- **Features**: Copy (icon swaps to `check` for 1.5s, "Copied" in a polite live region, no toast;
  research/10 §4.8); wrap toggle (remembered); line numbers toggle; "Open in Solve" action when the
  snippet is a full program (page decides); diff view (`+`/`−` gutter in `--ok`/`--err` plus 8% bands
  and the words "added"/"removed" for screen readers); `translate="no"`; print shows all lines wrapped.
- **States**: loading (plain monochrome text first, then colours swap in without layout shift; same
  font and line height), very long (collapsed to 24 lines with "Show all 180 lines"), error (plain text).
- **Inline code**: `--surface-2`, radius 4, padding 1px 4px, 0.9em mono, no colour.
- **A11y**: `<pre><code>` with `tabindex="0"` when it scrolls; `aria-label="Code, C++"`.
- **Build**: `npm install --save-exact shiki@4.6.1 @shikijs/transformers@4.6.1`; replace the
  in-house tokenizer `client/src/learn/engine/code.ts` on reading surfaces (research/03 §4.2), keep it
  for the editor until plan 04 moves the editor theme.

### 11.35 Callout (`sc/callout.tsx`, new)

- **Job**: a note, a warning or a pitfall inside reading text.
- **Spec**: `--surface-2` fill, radius 8, padding 12×16, no border line, no coloured fill. First line:
  a 16px Lucide icon (`info` `--text-2`, `triangle-alert` `--warn`, `circle-x` `--err`, `lightbulb`
  `--text-2`, `circle-check` `--ok`) and a bold word ("Note", "Warning", "Pitfall", "Tip", "Why it
  works") in `--text`, then the text `t-read` or `t-sm` by context. Never nested inside another surface
  (if the parent is a surface, use the **sidenote** form instead).
- `role="note"`; warnings use `role="note"` too (they are not live).

### 11.36 Sidenote (`sc/sidenote.tsx`, new)

- Tufte-style margin notes (https://edwardtufte.github.io/tufte-css/). ≥1280px: in the right margin
  of the reading column (width 200–220, `t-sm --text-2`), aligned to the reference line, numbered with
  a superscript in `--text-3` (`t-num`). Narrower: the number is a button that unfolds the note
  inline below the paragraph (`t-sm`, 8px top margin, `--surface-2`, radius 4, padding 8×12).
- A11y: the number is a link/button with `aria-describedby` to the note; the note has `role="note"`.

### 11.37 Figure with caption (`sc/figure.tsx`, new)

- **Job**: a picture, a screenshot or a Nexora Motion figure, captioned like a textbook (D29; research/12 §3.1).
- **Spec**: no frame; the content on page paper; then a 1px `--hair` rule; then the caption: "Fig. 3.2"
  in `t-sm 600 --text`, a space, the caption text `t-sm --text-2` (first sentence acts as the title).
  Margins: 36px above, 32px below. Widths: `small` 400, `medium` 600, `column` (680), `wide`
  (`--nr-wide`). Fixed aspect ratio per figure so steps never change height. Images: radius 0 for
  product stills in reading, 8 elsewhere; `loading="lazy"`, `width`/`height` set.
- **Numbering**: `FigureCounter` context per lesson/chapter produces `n.m`; landing stills use "Fig. n".
- **A11y**: `<figure>` + `<figcaption>`; images need `alt` that says what the picture shows (not "image").

### 11.38 Chart wrapper (`sc/chart.tsx`)

See section 13. The kit part: a `<ChartFrame title value delta table>` with title `t-sm 500`, the
value (`Num`, `t-h3 t-num`), the delta (`t-cap`, state colour only if it means good/bad, with a word),
the chart, and a "Show as table" toggle that renders the same data as a `Table` (accessible
alternative, research/10 §8.2).

### 11.39 Stat line (`sc/stat.tsx`, new)

- Replaces `components/ui/StatCard.tsx` (tiles inside cards): one row of plain stats.
  ```
  Solved 214    Rating 1,482 ?    Active 5 of the last 7 days
  ```
  label `t-sm --text-3`, value `t-ui 600 --text t-num`, gap 32; wraps on phones to two per row.
  No boxes, no icons, no colours (D26).

### 11.40 Surface, rows and the layout primitives (`sc/card.tsx`, `sc/item.tsx`, `sc/surface.tsx` new)

- `.surface` (class) = `--surface-1`, `--shadow-1` (light) / none (dark), radius 8, padding 24 (16 on
  phones), the transparent border. `.surface-2` for wells (inputs groups, code). **At most one level**:
  a surface never contains another surface (banned "cards inside cards"; the banned check flags
  `.surface .surface` and `Card` inside `Card` in JSX).
- `<RowList>` / `Item` (shadcn `item`): rows 48 (comfortable) / 40 (compact), padding 0 12, 1px `--hair`
  between rows only (not above the first or below the last), hover `--hover`, a trailing meta in
  `t-sm --text-3 t-num`, optional leading 20px icon or 32px avatar. Lists are rows, not card grids (02 §3).
- `ScrollArea` (`sc/scroll-area.tsx`): native scrolling with the thin scrollbar style (section 7);
  never a custom JS scroller.
- `Resizable` (`sc/resizable.tsx`, `react-resizable-panels` 4.24, MIT): the handle is a 1px `--hair`
  line with a 9px invisible hit area (`col-resize`), 2px `--link` on hover/drag/focus, double-click
  resets, `aria-label` names both sides, layouts saved per surface (research/10 §4.4).
- `Collapsible` / `Accordion`: the trigger row 44 tall, a 16px `chevron-down` rotating 180° in 150ms
  (`transform` only), content height animates with Base UI's `--collapsible-panel-height` 220ms
  `--ease-enter`; reduced motion: no height animation.

### 11.41 The old kit → new kit codemod (`client/scripts/ui/ui-to-sc.mjs`, new)

| Old (`components/ui`) | New | Notes |
|---|---|---|
| `Button` | `sc/button` | variant map in 11.1 |
| `Card` | `.surface` / `sc/card` | flatten nesting |
| `Modal` | `sc/dialog` | |
| `Menu` | `sc/dropdown-menu` | |
| `Tabs` | `sc/tabs` | URL tabs |
| `Tooltip` | `sc/tooltip` | |
| `Select` (+`select.css`) | `sc/select` | delete CSS |
| `Input` | `sc/field` + `sc/input` | |
| `Badge` | `sc/badge` / `sc/status` | no coloured fills |
| `Kbd` | `sc/kbd` | |
| `Progress` | `components/ink/ProgressRule` | |
| `EmptyState` | `sc/empty` | |
| `Table` | `sc/table` / `sc/data-table` | |
| `Avatar` | `sc/avatar` | monogram |
| `StatCard` | `sc/stat` | |
| `Sparkline` | chart `Sparkline` (13) | |
| `Toast` | `sc/sonner` | undo only |
| `AnimatedNumber` | `sc/num` | |
| `RankGlyph` | removed (D26; plan 04 shows rating as a number) | |
| `Confetti`, `RotatingText` | removed | banned |
| `SearchCombobox` | `sc/combobox` | |
| `PageHeader` | plan 02's `PageHeader` | |
| `BackButton`, `Highlight` | kept, restyled with tokens | |
| `loading.css` | `sc/skeleton` + `sc/spinner` | |

Under ink, each old component file re-exports its new twin (`export { Button } from '@/components/sc/button'`
behind `useInk()` where props differ, with a small adapter). The codemod then rewrites imports page by
page as each page plan is built. At the flip, `components/ui/` is deleted except `BackButton` and
`Highlight` (moved to `components/sc/`).

---

## 12. The code theme "Nexora Ink" (Shiki, Monaco, CodeMirror, terminal)

D30: our own theme, dark and light, **at most four token colours**, plain keywords, punctuation greyed,
italic and weight instead of hue. Based on the rules of Alabaster (MIT, © 2018 Nikita Prokopov,
https://github.com/tonsky/vscode-theme-alabaster) and Vesper (MIT, © 2023 Rauno Freiberg,
https://github.com/raunofreiberg/vesper): highlight few things; keywords are *dimmer* than names
(tonsky); constants get the one hue. Values only are borrowed; credit both in `client/src/theme/LICENSES.md`.

### 12.1 The four colours and two styles

| Role (TextMate scopes) | Dark | Light | Style |
|---|---|---|---|
| **Text**: identifiers, variables, types, properties, default | `#E8E9EC` (`--text`) | `#151922` | normal |
| **Definitions**: `entity.name.function`, `entity.name.type`, `entity.name.class`, `meta.definition.*` at the point they are declared | `#E8E9EC` | `#151922` | **bold** (600) |
| **Keywords**: `keyword`, `storage`, `storage.type`, `storage.modifier`, `keyword.control`, `keyword.operator.new`, `variable.language` (`this`, `self`) | `#B3B6BB` (`--text-2`) | `#494D56` | normal |
| **Quiet**: `punctuation`, `meta.brace`, `keyword.operator` (symbols), `delimiter` | `#95989F` (`--text-3`) | `#636870` | normal |
| **Comments**: `comment`, `punctuation.definition.comment` | `#95989F` | `#636870` | *italic* |
| **Constants**: `string`, `constant.numeric`, `constant.language` (`true`, `null`), `constant.character`, `string.regexp` | `#A9CC9B` | `#2E6B33` | normal |
| **Invalid**: `invalid`, `invalid.illegal` | `#F16F7E` (`--err`) | `#BA2840` | wavy underline |

Four colours per mode: text, keyword grey, quiet grey, constant. (`--err` appears only for invalid
code, which is a state.) Contrast, checked: dark on `#14161A` — text 14.9, keyword 8.9, quiet 6.3,
constant 10.2; light on `#F0F1F3` — text 15.6, keyword 7.5, quiet 5.0, constant 5.7. All ≥ 4.5:1 on
`--bg`, `--surface-1` and `--surface-2` (the test in 14.1 checks this).

Editor chrome (Monaco and CodeMirror):

| Element | Dark | Light |
|---|---|---|
| background | the surface it sits on (`--surface-1` in Solve) | `--surface-1` (`#FFFFFF`) |
| current line | `color-mix(--text 5%)` → `#1E2024` on surface-1 | `#F4F5F6` |
| selection | `--selection` `#152235` | `#DDE8FD` |
| cursor | `--text` 1.5px | `--text` |
| line numbers / active | `--text-3` / `--text` | `#636870` / `#151922` |
| indent guides / active | `--hair` / `--edge` | `#E0E1E4` / `#82858A` |
| bracket match | 1px `--edge` box | same |
| search match / current | `#87B3F4` at 22% / at 40% | `#2855AD` at 14% / at 28% |
| error / warning / info squiggles | `--err` / `--warn` / `--link` | same tokens |
| gutter "current step" bar (dry run, figure code panel) | 2px `--link` (D3: current item; research/12's "accent bar" maps to link, never the stop) | same |
| just-ran line | `color-mix(--text 3%)` | same |

### 12.2 Files

1. `client/src/theme/code/nexora-ink-dark.json` and `nexora-ink-light.json`: TextMate/VS Code theme
   JSON (`type`, `colors`, `tokenColors`) generated from `INK_CODE` in `theme/ink.ts` by
   `client/scripts/theme/build-code-themes.mjs` (new). One source; never hand-edit the JSON.
2. **Shiki**: `createHighlighter({ themes: [inkDark, inkLight], langs: [...] })` and
   `codeToHtml(code, { themes: { light: 'nexora-ink-light', dark: 'nexora-ink-dark' }, defaultColor: false })`;
   the CSS switches with `[data-mode]`: `:root[data-mode='dark'] .shiki span { color: var(--shiki-dark); font-style: var(--shiki-dark-font-style); font-weight: var(--shiki-dark-font-weight) }`
   (Shiki dual themes, https://shiki.style/guide/dual-themes).
3. **Monaco** (desktop editor, D31): rewrite `theme/useMonacoAppTheme.ts` `buildMonacoTheme()` to read
   `INK_CODE`; themes `nexora-ink-dark` / `nexora-ink-light`; `rules` map Monaco token names
   (`keyword`, `comment`, `string`, `number`, `delimiter`, `type`, `identifier`, `function`) to the
   table; `colors` map the chrome table (`editor.background`, `editor.lineHighlightBackground`,
   `editor.selectionBackground`, `editorCursor.foreground`, `editorLineNumber.foreground`,
   `editorLineNumber.activeForeground`, `editorIndentGuide.background1`,
   `editorIndentGuide.activeBackground1`, `editorBracketMatch.border`, `editor.findMatchBackground`,
   `editor.findMatchHighlightBackground`, `editorError.foreground`, `editorWarning.foreground`,
   `editorInfo.foreground`, `scrollbarSlider.*` greys at 24/32/40%).
   Font: `JetBrains Mono Variable` 14px, line height 22, `fontLigatures: false`.
4. **CodeMirror 6** (phones, D31): `client/src/theme/codemirrorInk.ts` (new) with `EditorView.theme(…, { dark })`
   and `HighlightStyle.define([...])` from `@codemirror/language` (installed) using `@lezer/highlight`
   tags (`tags.keyword`, `tags.comment`, `tags.string`, `tags.number`, `tags.bool`, `tags.null`,
   `tags.punctuation`, `tags.operator`, `tags.definition(tags.function(tags.variableName))`,
   `tags.typeName`, `tags.invalid`). No new package needed (`@uiw/codemirror-themes` is not required).
5. **xterm** (judge terminal output, `@xterm/xterm` 6): `theme/xtermInk.ts`: background = surface,
   foreground `--text`, cursor `--text`, selection `--selection`; ANSI black/brightBlack `--surface-3`/
   `--text-3`, white/brightWhite `--text-2`/`--text`, red `--err`, green `--ok`, yellow `--warn`,
   blue `--link`, magenta and cyan → `--text-2` (no extra hues).
6. Replace `client/src/learn/engine/code.ts` colouring on reading pages with Shiki (11.34). The
   `--syn-*` variables are bridged (2.2) for old pages until then.

### 12.3 Done when

- [ ] the same 40-line sample in C++, Java, Python, JavaScript, C, Go and Rust renders in Shiki,
  Monaco and CodeMirror with matching colours (a `/kit#code` section shows the three side by side, both modes);
- [ ] `tests/theme-contrast.test.js` checks every token colour on `--bg`, `--surface-1`, `--surface-2`;
- [ ] no other hue appears in the JSON (the test counts distinct colours: ≤ 4 + error).

---

## 13. Charts (D42; research/06 §5)

`client/src/lib/chartTheme.ts` (new): one object every Recharts chart spreads in. Greys carry data;
`--link` means "you" or "now" (Datawrapper's survey of style guides,
https://www.datawrapper.de/blog/colors-for-data-vis-style-guides).

| Mark | Spec |
|---|---|
| Line | main series `--text` 1.5px; comparison (average, cohort) `--text-3` 1px; "you/now" `--link` 2px with a 3px end dot; no area fill |
| Bars | `color-mix(in oklab, var(--text) 30%, transparent)`; the current or selected bar `--text` (or `--link` when it is "you"); top radius 2; gap 30% of the bar width |
| Grid | horizontal only, `--hair` 1px, 3–5 lines |
| Axes | ticks `t-cap --text-3 t-num`, no axis line on y, `--hair` on x |
| Labels | direct labels at line ends instead of a legend box |
| Tooltip | the Popover look (11.19) at 12px padding, values `t-num` |
| Heatmap / activity calendar | five steps of one grey ramp: `--surface-2`, then `--text` at 22%, 42%, 66%, 100% mixed into the surface; 10px cells, radius 2, gap 2; "Less ▢▢▢▢▢ More" legend; fixed thresholds (not scaled to the visible range) |
| Sparkline | 80×20, 1.25px `--text-2`, last point a 2.5px `--text` dot, the delta as text beside it |
| Meter / gauge | not rings: use `ProgressRule` (9.4) or `Meter3` (11.15) |

- Motion: none on load; on data change 300ms `--ease-enter`; none under reduced motion.
- Long series (judge timings, live stats): `uplot@1.6` (MIT, https://github.com/leeoniya/uPlot) with
  the same colours. Changing numbers: `Num` (8.5).
- Every chart has the "Show as table" alternative (11.38) and a one-line text summary for screen readers.
- Run the colour validator from the session's dataviz skill on the ramp when building it (both modes).

---

## 14. The checks

### 14.1 Contrast test rewrite (`tests/theme-contrast.test.js`)

Keep the existing tests until the flip (they guard today's look). Add a new block that imports
`client/src/theme/ink.ts` and a new `client/src/theme/inkAudit.ts` (`contrast()` from `color.ts`):

```js
test('Nexora Ink: every text token passes 4.5:1 on every surface, both modes', …)
//   texts    = text, text2, text3, link, ok, warn, err
//   surfaces = bg, surface1, surface2, surface3
//   + text, text2, text3, link on `selection` (≥4.5)                    // state colours never sit on selection
test('Nexora Ink: control edges and focus pass 3:1', …)
//   edge on bg, surface1, surface2 ≥ 3 (SC 1.4.11); link (focus ring) on bg, surface1, surface3 ≥ 3
test('Nexora Ink: the stop is visible', …)
//   stop on bg, surface1, surface2, surface3 ≥ 3 (non-text); stop vs err documented, not asserted (they share a hue; shape differs, D3)
test('Nexora Ink: filled buttons', …)
//   onPrimary on primary ≥ 7; onLink on link ≥ 4.5; onErr on err ≥ 4.5
test('Nexora Ink: live stage text', …)
//   text (dark values) on stage ≥ 7; text2 on stage ≥ 4.5 (both modes use the dark stage, D32)
test('Nexora Ink: avatar monogram steps', …)
//   text2 on each avatar step ≥ 4.5
test('Nexora Ink: code theme tokens', …)
//   each INK_CODE colour on bg, surface1, surface2 ≥ 4.5; distinct hues ≤ 4 + err
test('Nexora Ink: tokens match 00-decisions §3', …)
//   parse the two tables in docs/redesign/00-decisions.md and assert every hex equals INK
test('Nexora Ink: sanitizeLookV7 migrates every saved look', …)   // 4.2 cases
test('Nexora Ink: generated CSS defines every token in both modes', …)
//   buildThemeCss() output contains each --token for [data-mode='dark'] and ['light']
```

The "tokens match 00" test makes the decision file the single checked source: nobody can tune a colour
without the owner changing 00.

### 14.2 The banned-list check (`scripts/redesign/banned.mjs`, new; named in 07 §3)

A Node script, no new dependencies, run in CI (`npm run ink:banned`) and before every push. It scans
`client/src/**/*.{ts,tsx,css}`, `client/index.html` and `client/package.json`.

**Ratchet**: `scripts/redesign/banned-baseline.json` records today's count per rule per file (generated
once with `--write-baseline` in PR 1f). The check fails when a count rises, when a new file has a
violation, or when any file under `components/sc/`, `components/ink/`, `styles/ink*.css`, `theme/ink.ts`
or a file that calls `useInk()` has one at all. At the flip the baseline must be empty. A line can opt
out only with `/* ink-allow <rule>: <reason> */` on the same line, and the script prints every opt-out
so the reviewer sees them.

| Rule id | Pattern (regex, case-insensitive) | Scope / exceptions |
|---|---|---|
| `gradient` | `\b(repeating-)?(linear|radial|conic)-gradient\(` · `\bbg-(gradient|linear|radial|conic)-` · `\b(from|via|to)-(\[|[a-z]+-\d{2,3}\b)` | none (D: gradients of any kind) |
| `blur` | `backdrop-filter` · `\bbackdrop-blur` · `filter:\s*[^;]*blur\(` · `\bblur-(sm|md|lg|xl|\d|\[)` | the icon-swap 2px blur is not used (fade only) |
| `glow` | `shadow-\[0_0_` · `text-shadow` · `drop-shadow\(` · `shadow-(red|blue|indigo|violet|purple|green|emerald|amber|yellow|cyan|sky|pink|rose|orange)-` | — |
| `texture` | `--ui-grain` · `materialLayers` · `box-textures` · `feTurbulence` · `noise` in CSS urls | — |
| `effects` | imports of `FeatureFx|Specks|Sprinkles|Meteors|Particles|BorderBeam|BorderTrail|ShineBorder|BlurFade|Confetti|RotatingText` · class `ui-neon` | — |
| `dashed` | `\bborder-dashed\b` · `\boutline-dashed\b` · `(border|outline)(-style)?:\s*[^;]*\b(dashed|dotted)\b` · `\bborder-dotted\b` | `client/src/motion/**` (UML replies and ghost states, research/12 §2.3) |
| `radius` | `\brounded-(2xl|3xl|4xl)\b` · `rounded-\[(1[3-9]|[2-9]\d)px\]` · `border-radius:\s*(1[3-9]|[2-9]\d)px` · `\brounded-full\b` · `border-radius:\s*(50%|9999px|999px)` | `rounded-full` allowed in `sc/avatar.tsx`, `ink/Stop.tsx`, `sc/radio-group.tsx`, `sc/spinner.tsx`, chart dots, `motion/**`, live video tiles' avatar (plan 05) |
| `caps` | `\buppercase\b` · `text-transform:\s*uppercase` · `\btracking-(wide|wider|widest)\b` · `letter-spacing:\s*0?\.(0[4-9]|[1-9])` | — |
| `mono-label` | `\bfont-mono\b` outside files under `solve/`, `learn/engine/`, `dryrun/`, `components/sc/code-block.tsx`, `kbd` | **warn** only (human review) |
| `motion` | `transition-all` · `transition:\s*all` · `\banimate-(bounce|ping)\b` · `bounce:\s*0?\.[1-9]` · `type:\s*['"]spring['"]` without `bounce: 0` in the same object (warn) · `whileInView` (warn) | — |
| `fonts` | `Instrument Serif` · `Fraunces` · `@fontsource[^'"]*` not in the five allowed packages | — |
| `colours` | `#D97757` · `#C96442` · `#F0EEE6` · `#FAF9F5` · `#FAF9F6` · `#f0eee6` · `#1a1917` (old boot colours) and any raw hex/rgb/oklch in `.tsx` `className`/`style` | raw colours allowed only in `theme/ink.ts`, `theme/code/*`, `motion/**` token files |
| `icons` | imports from `lucide-react` outside `components/icon/lucide.ts`; `@tabler|@heroicons|@remixicon|iconoir-react|@phosphor-icons` | — |
| `emoji` | `\p{Extended_Pictographic}` in JSX text and string literals shown in UI | `content/**`, user data, `voice/` test corpora excluded |
| `packages` | `lenis`, `vaul`, `@tabler/icons-react`, `@heroicons/react`, `@remixicon/react`, `iconoir-react`, `@phosphor-icons/core`, unapproved `@fontsource*` in `client/package.json` dependencies | — (fails only at the flip PR and after) |
| `nesting` | `\.surface\s+\.surface` in CSS · a JSX `<Card` opened inside another `<Card` (simple stack parser) | — |
| `ink-scope` | a bare `[data-ui]` selector (2.1) | — |
| `stop` | `<Stop` or `PenWrite` imported outside the allowed files (9.1, 9.6) | — |
| `game` | `\b(xp|XP)\b` in JSX text outside `pages/ProfilePage.tsx`; `First Blood`; `streak` flame icons (`flame`) | warn until plan 04 lands, then fail |

Runtime checks the script cannot do go into the site crawl (`scripts/site/crawl.cjs`, extend in 1f):

- more than one visible element with `[data-slot='button'][data-variant='primary']` in the viewport → report;
- any `position: fixed` element other than the shell, toasts, dialogs and sheets that overlaps
  `main` content → report ("a floating button that covers content");
- font files downloaded that are not the five families → report;
- `<svg class="lucide">` count per page (the icon budget) → listed in the report;
- computed `font-family` of any `button`, `label`, `[role=tab]` containing "Mono" → report (D8).

### 14.3 SVG lint

`tests/nexora-line-icons.test.js` (6.8).

### 14.4 Visual regression (approved pictures)

Same method as the engineering lessons (`tests/engineering-shots/`, AGENTS.md): approved pictures are
committed; CI compares; a changed picture is approved by committing it from the run's artifact.

1. `scripts/redesign/kit-shots.cjs` (new; Playwright from `client/`, like `scripts/site/crawl.cjs`):
   - Starts against a local server (`--base`, default `http://localhost:3100`), signed in as the owner
     (`CRAWL_USER`/`CRAWL_PASS`), with `?ink=1`.
   - Visits `/kit?section=<id>` for every section (14.5) and screenshots the section element.
   - Matrix: `{dark, light}` × `{1280×800, 360×780}` at DPR 2, plus `{dark}` × `{1280}` at DPR 1 (hairline
     crispness), plus `forced-colors: active` and `prefers-contrast: more` for: button, field, tabs,
     menu, dialog, table, progress rule.
   - Emulates `prefers-reduced-motion: reduce` and waits for `document.fonts.ready` so pictures are stable.
   - Writes to `out/ink-shots/kit/<section>-<mode>-<width>[-dpr1|-hc|-more].png`.
2. Pages: `scripts/redesign/page-shots.cjs` takes one page of each kind (the list in 07 §2 phases
   3–12; reuse the route list of `scripts/redesign/all.cjs`) in the same matrix, for page plans to use.
3. Compare: `pixelmatch@7` + `pngjs@7` (both MIT; add as devDependencies of the root) with threshold
   0.1 and a fail when more than 0.2% of pixels differ.
4. Approved set: `tests/ink-shots/kit/` and `tests/ink-shots/pages/`. CI job **"Ink pictures"** in a
   new workflow `.github/workflows/ink-pictures.yml` (copy the structure of the engineering lessons job):
   build, start the server on a seeded scratch database, run both scripts, compare, upload the diffs
   and the new pictures as the artifact `ink-pictures`.
5. Light-mode screenshots were broken in the research captures (research/12 §0: every `l_*.png` was
   really dark). The rig must assert, before each light shot, that `document.documentElement.dataset.mode === 'light'`
   and that `getComputedStyle(body).backgroundColor` equals `rgb(249, 250, 251)`; otherwise it fails.

### 14.5 The `/kit` staff gallery (07 phase 2)

- **Job**: one page where the owner, staff and agents see every token and every component in every
  state, in both modes, at phone width. It is the visual contract, like IBM's diagram starter kit.
- **Route**: `/kit`, staff only (same guard as `/engineering-studio`), lazy-loaded chunk
  `pages/kit/KitPage.tsx`, sections in `pages/kit/sections/*.tsx`. It always renders with ink on
  (sets `data-ui="ink"` on its own root even when the switch is off, so staff can review before phase 3).
- **Layout**: a left list of sections (240px; on phones a Select at the top), the section on the right.
  Top controls (a Toolbar): Mode (Light/Dark segmented), Width (Full / 768 / 360: renders the section
  inside an `<iframe srcdoc>`-free container with a fixed width), Reduced motion toggle, Grid overlay
  toggle (4px baseline and columns), "Copy link" (state in the URL: `?section=button&mode=light&w=360`).
- **Sections**: `tokens` (colour swatches with their hex, OKLCH and live contrast numbers on each
  surface, computed from `ink.ts`), `type` (every role with its numbers), `space` (ruler), `radii`,
  `lines` (hair, ink line, stop, focus), `shadows`, `motion` (buttons that play each duration/easing on
  a square; a note that pages never animate like this), `icons` (6.9), `signature` (Stop, InkLine,
  NavUnderline, ProgressRule at 0/37/100% and indeterminate, StepTrace, PenWrite replay button),
  then one section per component in 11 (each shows: every variant × size, then every state from 11.0
  in a grid, then a realistic example), `code` (12.3), `charts` (13), `empty` (every kind), `forms`
  (a full demo form with validation).
- **States**: loading (a skeleton of the section list), signed out or not staff → the standard
  "This needs staff access." empty state with "Go home".
- **A11y**: the gallery itself passes axe; each demo has a heading; the controls are a labelled toolbar.
- **Data and API**: none (static demos; fake rows generated in the client).
- **Build steps**: 1) add the route in `client/src/App.tsx` next to the other staff routes;
  2) `routes.ts` prefetch entry; 3) write sections as each kit PR lands (each kit PR adds its section);
  4) add `/kit` to the crawl's staff route list.
- **Done when**: every component in section 11 has a section; `kit-shots.cjs` covers them; axe 0.

---

## 15. Done when, and open questions

### 15.1 Phase 1 is done when

- [ ] With the switch `off`, the site looks exactly as before (`page-shots.cjs` against the old
  approved set: no difference beyond fonts if the font cut shipped).
- [ ] With `?ink=1`, every page shows Ink colours, Inter/Newsreader/JetBrains Mono, flat surfaces, no
  effects, Lucide-only icons, the new focus ring and selection, in both modes, with no layout breakage
  that did not exist before (crawl: 0 new page errors, 0 new axe violations, no sideways scroll at 360px).
- [ ] `tests/theme-contrast.test.js` new block passes; `tests/nexora-line-icons.test.js` passes;
  `node scripts/redesign/banned.mjs` passes against its baseline.
- [ ] Only the five font families download (crawl report); CLS ≤ 0.02 on `/` and one lesson.
- [ ] `lucide-react` is imported only in `components/icon/lucide.ts`; the four other icon packs and
  `lenis` are uninstalled (if the owner agreed, 6.4); oxlint enforces it.
- [ ] Saved looks from v1–v6 load under ink without errors and keep mode, text size and reading font.
- [ ] Page changes fade and rise 6px in 160ms; no transition on the exam console, landing and sign-in;
  keyboard navigations do not animate; reduced motion gives fades ≤ 120ms.
- [ ] Windows High Contrast (Chrome `forced-colors` emulation): every box, focus ring, ink line and
  stop is still visible.

### 15.2 Phase 2 is done when

- [ ] Every part in section 11 exists in `components/sc` (or `components/ink`), regenerated in one
  style, with its `/kit` section and approved pictures in `tests/ink-shots/kit/` (dark, light, 360px,
  DPR 1, forced colours, more contrast).
- [ ] `tests/ink-kit.test.js` passes (button variants, initials, no banned classes in `components/sc`).
- [ ] The three pen moments work and nothing else animates the line or the stop.
- [ ] Shiki, Monaco, CodeMirror and xterm use Nexora Ink in both modes.
- [ ] axe 0 on `/kit` in both modes; keyboard pass on every component; no sideways scroll at 360px.
- [ ] The PR descriptions name the source and licence of every part (shadcn/ui MIT, Base UI MIT,
  Sonner MIT, TanStack MIT, Shiki MIT, Lucide ISC, coss ui MIT if used, Alabaster/Vesper MIT values).

### 15.3 Open questions for the owner (ask before the PR that needs each)

1. **Switch shape**: D15 allows full radius only for avatars and the stop, so the switch is a square
   36×20 track (radius 4) with a square thumb, and the slider thumb is a small bar. Is that the look
   you want, or may switches and slider thumbs be round as an exception?
2. **Radio buttons** stay circles (the native shape). Agree?
3. **Presence on avatars**: this plan shows "Online" as a word, not a green dot. Keep it, or allow a
   small green dot (it would be the only coloured dot besides the vermilion stop)?
4. **Code constant colour**: strings and numbers use a quiet sage (`#A9CC9B` dark, `#2E6B33` light) as
   the one hue in code. Keep, or make code fully grey (strings in italic instead)?
5. **Small additions to 00 §3**: `--on-link`, `--on-err`, `--shadow-modal`, two avatar greys
   (`#E6E7EA`, `#DCDEE2` light; dark reuses `#2B2E34`), the interaction fills `--hover`/`--press`.
   They follow 00's rules but are not in its tables. Approve adding them to 00?
6. **Deleting the old icon packs in phase 1** (before the flip) changes icons for members who chose
   another set to Lucide. Allowed early, or wait for the flip?
7. **shadcn style "nova"** as the generation base (compact, flat) instead of Rhea/Luma from research/05.
   Fine?
8. **Fonts for members before the flip**: deleting the ~40 unused font packages (and the font pickers)
   in phase 1 changes the look for members who picked a font. Early, or at the flip?
