# 06 — Brand, landing, sign-in, settings, admin and system pages

The build plan for every page a visitor sees before they sign in, every page about their own account,
the whole admin console, and every brand touchpoint outside the app (icons, emails, push, the desktop
window, error pages, print).

Phases in `07-build-order.md` that use this file: **4** (brand and sign-in), **5** (landing),
**12d** (settings and Appearance), **12e** (admin console), **12f** (system pages, emails, OG images,
favicons, manifest, desktop window, print).

Binding: `00-decisions.md` (D1–D45 and the tokens). Where a research file says something else, the
decisions file wins. The most common corrections you must apply while reading the research:

| Research said | Use instead | Rule |
|---|---|---|
| "sindoor" `#EF6145` / `#B83A1E`, clay `#D97757` | vermilion stop `--stop`: `#F75F4C` dark, `#CE2C1D` light, **dot only** | D4 |
| warm paper `#FAF9F6`, warm black `#0B0B0A` | `--bg` `#F9FAFB` light, `#0D0E12` dark | D1, D2 |
| Commit Mono for numbers, countdowns, captions | Inter with `font-variant-numeric: tabular-nums`; JetBrains Mono **only** for code | D8 |
| focus ring in the accent/sindoor | 2px `--link` ring, 2px offset | D16 |
| Instrument Serif or Fraunces display | Newsreader 500, upright, ≤ 64px, landing / sign-in / 404 only | D10, D11 |
| frosted sidebar, glass cards, box materials | flat surfaces; light = white + `--shadow-1`; dark = next surface step | D12–D14 |
| Settings → Dock page | the Dock is deleted; there is no Dock page | D24 |
| Concept "proof page" for sign-in (research 17 §4.1) | Concept A "The signature" (research 09) | D37 |

---

## 0. How to use this file

1. Read `AGENTS.md`, `00-decisions.md`, then `07-build-order.md` (the `useInk()` switch: every new
   page is written beside the old one, `const Page = useInk() ? AuthInk : AuthOld`, and every new style
   sits under `[data-ui="ink"]`).
2. Each part below has the same headings: Job · Today · Target layout · Parts · Features · States ·
   Motion · Accessibility · Data and API · Build steps · Done when.
3. Build Part A (brand) first: sign-in, emails, icons and loaders all use the redrawn mark.
4. Server work is listed inside each part and summed up in Part H with its tests.
5. Anything marked **Owner** needs the owner's yes before it ships. Record each ask in
   `docs/redesign/OWNER-REVIEW.md` (created in phase 0) and wait for the answer. Build the rest meanwhile.
6. Never invent a number. The true numbers today (AGENTS.md): **3,987 GATE questions from 54 papers,
   1991–2026**; **69 subject maps**; **30+ judge languages**; **5 solution languages**; **11 Rift tiers**.
   The live landing and sign-in still say "1,394 lessons across 65 subjects", which does not match
   69 subject maps: **check `content/courses/_tree.json` before writing any lesson or subject count,
   or leave that number out.**

### 0.1 Owner approvals this file needs (ask once, in one message, at the start of phase 4)

| # | Ask | Default if no answer |
|---|---|---|
| O1 | The mark's full stop changes from clay `#D97757` to vermilion (`#CE2C1D` on light grounds, `#F75F4C` on dark). All brand files are regenerated. | Wait; this blocks phase 4. |
| O2 | The sign-in page draws the mark once per browser session (1.1s), then everything is still. This replaces the AGENTS.md line "nothing moves on sign-in" (D20 already allows it). | Ship the still version (fully drawn at first paint). |
| O3 | The landing draws one stroke once (the hero rule), then is still (D38). | Ship it still. |
| O4 | Password minimum goes from 6 to 8, and new passwords are checked against the free Pwned Passwords range API (only the first 5 characters of a SHA-1 hash leave the server). Existing passwords keep working. | 8 characters only, no leak check. |
| O5 | Passkeys are added (sign in, create, list, remove). | Ship without passkeys; keep the slot. |
| O6 | Google's button uses Inter instead of Google Sans (Google Sans is not free to embed). The full-colour G stays. | Inter (most premium sites do this). |
| O7 | The FIDO passkey icon: the owner requests it at fidoalliance.org/get-the-passkey-icon. | Use Lucide `key-round`. |
| O8 | Appearance shrinks to D39 (tones, accents, inks, materials, corners, faces, Dock styling removed); saved looks migrate. Admin → Appearance Control shrinks to match. | Wait; this blocks phase 12d. |
| O9 | Maintenance mode can serve a real 503 page to everyone except staff. | Keep today's banner only. |
| O10 | A "Stay signed in on this computer" checkbox on sign-in (off = the session ends when the browser closes). | Ship it, ticked by default. |
| O11 | The admin console gets addresses per section (`/admin/users`), with the old `?section=` links redirected. | Ship it (no visible loss). |

---

## 1. Shared rules for every page in this file

### 1.1 Tokens used here (from `00-decisions.md` §3 and `research/08` §4)

- **Colour:** `--bg`, `--surface-1/2/3`, `--hair`, `--edge`, `--text`, `--text-2`, `--text-3`, `--link`,
  `--stop`, `--ok`, `--warn`, `--err`, `--primary`, `--on-primary`, `--selection`.
- **Type:** `--t-cap` 12/16, `--t-sm` 13→14/20, `--t-ui` 16/24, `--t-read` 17→18/28→30, `--t-h4`
  18→21/28, `--t-h3` 20→24/32, `--t-h2` 23→28/36, `--t-h1` 28→38/44, `--t-display` 34→64.
  Faces: `--font-ui` (Inter, `cv05 cv11 ss03`), `--font-read` (Newsreader), `--font-code`
  (JetBrains Mono).
- **Space:** `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 ·
  `--s8` 64 · `--s9` 96 · `--s10` 128.
- **Radii:** `--r-xs` 4 (chips, inline code), `--r-sm` 8 (buttons, fields, cards), `--r-md` 12
  (sheets, dialogs, popovers), `--r-full` (avatars, the stop only).
- **Lines:** hairline 1px `--hair` (between rows only), ink line 1.5px `--text`, stop 6px (8px at
  display size), focus 2px `--link` + 2px offset.
- **Motion:** `--d-press` 110ms, `--d-hover` 150ms, `--d-page` 160ms, `--d-menu` 220ms,
  `--d-dialog` 280ms, `--d-max`/`--d-sheet` 400ms; `--ease-enter`, `--ease-move`, `--ease-sheet`,
  `--ease-out`, `--ease-in`. Exits 20–30% shorter. Reduced motion: no movement, fades ≤ 120ms.
- **Grid:** phone 4 columns, 16px margin and gutter; tablet 8 columns, 32px margin, 20px gutter;
  laptop 12 columns, 48px margin, 24px gutter; wide ≥ 1440 64px margin, content max 1280px.

### 1.2 The three frames

| Area | Frame | Hidden |
|---|---|---|
| Landing `/`, sign-in `/auth`, `/reset/*`, private mode, 404, 500, 503, desktop hand-off | **Bare page**: the mark (or wordmark) top-left, the `Light · Dark` text switch top-right, nothing else | sidebar, top bar, tab bar, ⌘K, Ask, mic |
| Settings `/settings/*` (and `/theme`) | **Member shell** (phase 3: sidebar, top bar, phone tab bar) with the settings layout inside | nothing extra |
| Admin `/admin/*` | **Console frame**: its own sidebar and 48px top row; no member sidebar, top bar, tab bar, Ask, mic, call pill (D40) | everything from the member shell |

Why: Clerk, Vercel and Supabase give their consoles their own frame
([Clerk sidebar](https://clerk.com/changelog/2026-11-23-dashboard-sidebar.md),
[Vercel navigation](https://vercel.com/changelog/new-dashboard-navigation-available),
[Supabase layout](https://supabase.com/design-system/docs/ui-patterns/layout)). Premium sign-in pages
show nothing but the form (Vercel, Linear, Ramp; research 09 §1).

### 1.3 Copy rules

- Sentence case. Plain words. Full stops on sentences, none on button labels.
- Buttons are Verb + Noun ("Save profile", "Send reset link", "Sign everyone out").
- Errors say what happened and what to do, in one sentence, under the field. No toasts for errors (D36).
- Never reveal whether an account exists (AGENTS.md, OWASP).
- No "arena", "players", "climb", "permanent-ish", "First Blood". No exclamation marks.
- Curly quotes and the real `…` character (`research/10` §8.8).

### 1.4 Shared kit pieces this file adds to `client/src/components/sc` (phase 2 builds the base)

Build these once in phase 4 or 12d, then reuse:

| Piece | File | Source |
|---|---|---|
| `LedgerField` — a label above, a field drawn as one underline (`--edge` 1px, `--text` 1.5px on focus) | `components/sc/ledger-field.tsx` | shadcn `Field` + `Input` on Base UI (MIT); the "ledger line" idea already in `styles/search.css` |
| `InkButton` — the one primary button (`--primary` fill, `--on-primary` text, 44px, radius 8) | variant `primary` of `components/sc/button.tsx` | shadcn Button (MIT) |
| `ProviderButton` — Google/GitHub, equal size | `components/auth/ProviderButton.tsx` | Google branding guidelines ([link](https://developers.google.com/identity/branding-guidelines)), GitHub logo rules ([link](https://brand.github.com/foundations/logo)) |
| `OtpField` — six cells over one real input | `components/sc/input-otp.tsx` | shadcn Input OTP (Base UI build) over `input-otp` 1.5.0 (MIT) |
| `Section`, `Row`, `EntityRow`, `StatStrip`, `Note`, `Empty`, `DangerZone`, `StatusDot` | `components/sc/settings/*.tsx` | Supabase `PageSection`, shadcn `Field`/`Item`/`Empty`, Geist Note/Entity (research 17 §1.3) |
| `SealedKeyField` — shows `•••• a1b2 · Replace key… · Remove`, never the value | `components/sc/sealed-key-field.tsx` | Stripe keys rule ([link](https://docs.stripe.com/keys)) |
| `TypedConfirmDialog` | `components/sc/typed-confirm-dialog.tsx` | Primer delete pattern ([link](https://primer.style/product/scenario-patterns/delete)) |
| `CopyButton` (icon → check for 1.5s, "Copied" in a polite live region) | `components/sc/copy-button.tsx` | research 10 §4.8 |
| `Countdown` (Inter `tnum`, announces every 15s) | `components/sc/countdown.tsx` | own |

### 1.5 Every page has every state

From research 17 §1.6 and Vercel's guidelines ([link](https://vercel.com/design/guidelines)):

| State | Rule |
|---|---|
| Loading | Nothing for 150ms; then a skeleton that is the exact final layout; keep it ≥ 400ms. One `<Delayed ms={150} min={400}>` wrapper (`components/sc/delayed.tsx`). Warm cache: no skeleton. |
| Empty | One quiet Lucide glyph (20px, `--text-3`), a title, one sentence, one action. No art (D23). |
| No results | Quote the query in curly quotes, "Clear filters". `aria-live="polite"`. |
| Error | One sentence, a copyable request id, "Try again". A failed section never blanks the page. |
| Offline | A quiet "Offline · changes will sync" line in the top row; forms that need the server say "You're offline. This saves when you're back." and keep the input. |
| Permission | A full-page empty state for a route ("You don't have access to this section" + "Back to Dashboard"); a Note for one block. |
| Stale | "Updated 3 min ago · Refresh" at the section's top right. |

### 1.6 Saving (one rule for Settings and Admin; Primer [saving](https://primer.style/ui-patterns/saving))

- **Saves at once:** switches, segmented controls, custom selects. A muted "Saved" appears beside the
  control for 1.5s. Failure: the control springs back and "Couldn't save · Try again" shows in `--err`
  text beside it. Use `lib/mutate.ts` (research 10 §2.1, built in phase 1 or 3).
- **Explicit save:** text fields, groups of checkboxes or radios. One Save per Section, at its foot,
  Verb + Noun. Cancel shows only while dirty. `beforeunload` warns while dirty. While saving the button
  keeps its label and shows a 16px spinner.
- Never mix the two kinds in one Section.

---

# Part A — Brand touchpoints

## A1. The mark with the vermilion stop (`components/brand/traversal.ts`, `scripts/brand/*`)

- **Job**: one line of ink that writes "NG" and ends in a vermilion full stop; the source of every
  icon, loader, favicon, email header and app icon.
- **Today**:
  - `MARK_CLAY = '#D97757'` (`traversal.ts` line ~177) colours the stop clay, which D4 retires.
  - `RAMP` and `traversalSvg()` still hold the old blue/violet/teal "graph" mark with gradients
    (`#171b36`, radial gradient `#5b8cff`), banned by §4 of the decisions.
  - `desktop/src-tauri/src/handoff.html` and `client/index.html` (boot screen) inline the mark with
    the clay dot and a `#16171a` tile.
  - `client/index.html` line ~24 `og:image:alt` still describes "the NG mark, drawn as a graph".
- **Target**:
  - Paths unchanged: `MARK_N`, `MARK_G`, `MARK_DOT` stay exactly as they are (the shape is right).
  - Rename `MARK_CLAY` → `MARK_STOP` and split it by ground:

    ```ts
    /** The full stop: vermilion, dot only (00-decisions D3, D4). */
    export const MARK_STOP = { onLight: '#CE2C1D', onDark: '#F75F4C' } as const
    ```
  - `markSvg()` option `clay?: string` becomes `stop?: string`; default `MARK_STOP.onLight` when the
    ink is dark, `MARK_STOP.onDark` when the glyph is light (pass it explicitly from every caller).
  - In the DOM (`LogoMark`), the dot is `fill="var(--stop)"`, so it follows the mode with no code.
  - Stop radius = `stroke × 0.66` (as now). At display sizes (≥ 48px) this renders ≥ 8px (D16).
  - Delete `RAMP`, `traversalSvg()`, `NODES`, `EDGES`, `ROUTES`, `BEADS`, `GLYPH_D`, `DIST`,
    `weights` **after** `grep -rn` proves nothing imports them (the flip PR, phase 13, if something
    still does).
  - Tile colours for app icons: dark tile `#0D0E12` with ink `#E8E9EC`; light tile `#F9FAFB` with ink
    `#151922`. No gradient, glow or text (Apple HIG [App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)).
- **Accessibility**: decorative uses keep `aria-hidden="true"`; the home link carries
  `aria-label="NexoraGuru home"`; exported SVGs carry `<title>NexoraGuru</title>`.
- **Build steps**:
  1. Owner approval O1.
  2. Edit `client/src/components/brand/traversal.ts` as above. Update the comment block ("clay" →
     "vermilion stop").
  3. Edit `client/src/components/brand/Logo.tsx`: every `clay`/`MARK_CLAY` reference becomes
     `var(--stop)`; the pen-nib colour in the write animation becomes `var(--stop)` too.
  4. Edit `scripts/brand/build-brand.mjs`: tiles and grounds as above; dot colour by ground.
  5. Run `node scripts/brand/build-brand.mjs && node scripts/brand/render-brand.mjs`. Check every file
     in `client/public/brand/` by eye in light and dark.
  6. Replace the inline mark in `client/index.html` (boot screen) and `desktop/src-tauri/src/handoff.html`
     with the regenerated SVG (dot `#F75F4C` on the dark tile).
  7. Fix `client/index.html`: `og:image:alt` = "NexoraGuru: the N and G written in one line of ink,
     ending in a red full stop."
  8. Add `tests/brand-mark.test.js`: imports `traversal.ts` through the same loader the motion tests
     use, asserts `MARK_STOP` values, asserts `markSvg()` output contains no `Gradient`, no `#D97757`,
     and exactly one `<circle>`.
- **Done when**: [ ] no `#D97757` or `clay` left in `client/src/components/brand`, `scripts/brand`,
  `client/index.html`, `desktop/src-tauri/src` (`grep -rni "d97757\|clay"`); [ ] brand files
  regenerated and committed; [ ] `tests/brand-mark.test.js` passes; [ ] banned-list check passes.

## A2. The loader (`MarkLoader` in `Logo.tsx`, the boot screen in `client/index.html`)

- **Job**: the one moment the pen writes on every load (D20: boot loader).
- **Today**: `MarkLoader` loops the write; the boot screen writes N then G then fades and loops; the
  stop is clay; `ComingSoon` also loops the mark (wrong: that page must be still).
- **Target**:
  - Boot screen (`client/index.html`, plain CSS): the mark at 48px centred on `--bg` (inline the two
    hex values with `@media (prefers-color-scheme)`, then the theme class overrides). N draws 0–380ms,
    G 380–820ms, the stop scales 0.6→1 with opacity 0→1 at 820–980ms, all `cubic-bezier(.65,0,.35,1)`.
    Then it holds still. It loops **only** if the app has not mounted after 2.4s, with a 600ms rest
    between writes, and adds the text "Loading…" (`--t-sm`, `--text-3`) under it after 2.4s.
  - `MarkLoader` (in-app, route-level only, never per card): the same timing; same loop rule.
  - Reduced motion: the finished mark plus "Loading…", no movement.
  - Skeletons, not the mark, for in-page loading (§1.5).
- **Accessibility**: `role="status"`, `aria-live="polite"`, `aria-label` = the label prop
  ("Opening the admin console"). The visual "Loading…" text is `aria-hidden` (the label already says it).
- **Build steps**: edit `client/index.html` boot `<style>` keyframes to the timings above; edit
  `MarkLoader` (`Logo.tsx`) to take `delayLoopMs = 2400`; replace `<LogoMark size={128} loop />` in
  `components/site/ComingSoon.tsx` with `<LogoMark size={64} write />` (writes once).
- **Done when**: [ ] a cold load on the phone profile shows one write, no flash of an unstyled mark;
  [ ] reduced motion shows the still mark; [ ] no `loop` prop left outside `MarkLoader`.

## A3. Favicons, PWA manifest, theme colour (`client/public/*`, `client/public/manifest.webmanifest`)

- **Job**: the tab, home-screen and install icons, in both modes, with no white flash.
- **Today**:
  - `client/public/brand/` has 16/32/48 PNG favicons, two `.ico` files (`favicon.ico` in both
    `public/` and `public/brand/`), several SVG variants and `apple-touch-icon.png` twice.
  - `manifest.webmanifest`: `background_color` `#08090f`, `theme_color` `#0d0f1f` (old bluish), the
    name "NexoraGuru — Learn computer science, step by step", an SVG icon listed as `any`.
- **Target** (Evil Martians' set, [link](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs)):

  | File | Spec |
  |---|---|
  | `client/public/favicon.ico` | 32×32 only; linked with `sizes="32x32"` |
  | `client/public/icon.svg` | the mark with no tile; ink `#151922`, stop `#CE2C1D`; inside the SVG a `<style>@media (prefers-color-scheme: dark){ .ink{stroke:#E8E9EC} .stop{fill:#F75F4C} }</style>` |
  | `client/public/apple-touch-icon.png` | 180×180, dark tile `#0D0E12` full bleed, mark at 70% |
  | `client/public/brand/icon-192.png`, `icon-512.png` | dark tile, purpose `any` |
  | `client/public/brand/icon-mask-512.png` | dark full bleed, the mark inside the central circle of radius 40% (≈ 409px diameter); purpose `maskable` only; check at maskable.app |
  | `client/public/brand/og-image.png` | regenerated by A5 |

  Delete `favicon-16.png`, `favicon-48.png`, the duplicate `brand/favicon.ico`,
  `brand/apple-touch-icon.png`, `icon-maskable-192.png`, `ngmark-tile.svg` (from the manifest), after
  a grep shows no reference.
- `index.html` head:

  ```html
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <meta name="theme-color" content="#F9FAFB" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0D0E12" media="(prefers-color-scheme: dark)">
  ```
  The theme context also rewrites one `meta[name=theme-color]` to the chosen mode's `--bg` whenever the
  person switches (research 10 §8.8).
- Manifest:

  ```json
  {
    "name": "NexoraGuru",
    "short_name": "NexoraGuru",
    "description": "Computer science, drawn one line at a time: animated lessons, GATE past papers and a code judge.",
    "id": "/", "start_url": "/", "scope": "/", "display": "standalone",
    "background_color": "#0D0E12",
    "theme_color": "#0D0E12",
    "icons": [
      { "src": "/brand/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
      { "src": "/brand/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
      { "src": "/brand/icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
    ]
  }
  ```
  Dark is the default mode (AGENTS.md), so the splash uses the dark page. No iOS startup images
  (unreliable since iOS 16.4, research 07 §4); the boot screen is the real first paint.
- **Build steps**: extend `scripts/brand/render-brand.mjs` to write exactly the files above; edit
  `client/index.html` and `manifest.webmanifest`; add to `tests/brand-mark.test.js` a check that the
  manifest colours equal `#0D0E12` and every listed icon file exists.
- **Done when**: [ ] Chrome DevTools → Application → Manifest shows no warnings; [ ] maskable.app shows
  the mark inside the safe circle; [ ] the tab icon is ink on a light tab strip and white on a dark one;
  [ ] install on Android shows a dark splash, no white flash.

## A4. The desktop app window (`desktop/`)

- **Job**: the Mac and Windows app should feel like the site, with no white flash and a calm title bar.
- **Today**: `desktop/src-tauri/src/lib.rs` builds the main window with `.title("NexoraGuru")`,
  `inner_size(1280, 840)`, `min_inner_size(900, 600)`, `background_color(17,17,19)` (`#111113`); the
  system title bar is used on both platforms; app icons are the old tile.
- **Target**:
  - **Background colour** = `--bg` of the person's mode. Start with dark `#0D0E12`
    (`Color(13, 14, 18, 255)`); the bridge already knows the saved look, so when it is light set
    `#F9FAFB` (`Color(249, 250, 251, 255)`) before the first paint.
  - **macOS**: `.title_bar_style(TitleBarStyle::Overlay)` + `.hidden_title(true)`; the traffic lights
    sit over the page. The member shell then needs a 78px left inset in its top row and sidebar header
    when `inDesktopApp() && platform === 'mac'` (`lib/desktopApp.ts`; add `appPlatform()`), and a
    `data-tauri-drag-region` on the empty part of the top row. Source:
    [Tauri window customization](https://v2.tauri.app/learn/window-customization/).
  - **Windows**: keep the native title bar (it already gives snap layouts, the system menu and
    accessible caption buttons). Set its colour to match with the `window-vibrancy`-free route: none.
    Reason: a custom HTML title bar on Windows loses Snap Layouts on hover of maximise unless more
    native work is done; the native bar is calmer and safer. (`research/07` suggested a custom bar;
    this plan chooses the native one and says why.)
  - **No vibrancy, Mica or Acrylic** (D13: no glass).
  - App icons from A3's dark tile via `npx tauri icon client/public/brand/icon-1024.png` (add a 1024
    PNG output to `render-brand.mjs`; the ICO needs 16, 24, 32, 48, 64, 256 with 32 first —
    [Tauri icons](https://v2.tauri.app/develop/icons/)).
  - The hand-off pages (`handoff.html`, `offline.html`) restyled: see B11.
- **Build steps**:
  1. `desktop/src-tauri/src/lib.rs` main window builder: background colour by saved mode; on macOS
     `TitleBarStyle::Overlay` and `hidden_title(true)` (behind `#[cfg(target_os = "macos")]`).
  2. Add `appPlatform()` to `client/src/lib/desktopApp.ts`; add the inset class `is-mac-app` on
     `<html>`; the shell (phase 3) reserves `padding-left: 78px` in the top row when present.
  3. Regenerate `desktop/src-tauri/icons/*` with `tauri icon`.
  4. Run the desktop workflow (`.github/workflows/desktop-apps.yml`) and attach its screenshots.
- **Done when**: [ ] launching shows the page colour from frame one, both modes; [ ] the Mac traffic
  lights do not cover any control; [ ] drag works from the empty top row; [ ] the workflow passes.

## A5. Open Graph images (one template)

- **Job**: a calm, true card when any page is shared on WhatsApp, Telegram, X or LinkedIn.
- **Today**: one static `client/public/brand/og-image.png` (old mark) for every page.
- **Target layout** (1200×630, dark `#0D0E12` by default; research 06 §1.4, 07 §4):

  ```
  ┌──────────────────────────────────────────────────────────────┐ 64px margin
  │ [mark 48px]  NexoraGuru                                      │
  │                                                              │
  │  Courses / DSA / Binary search          (Inter 28, --text-3) │
  │                                                              │
  │  Binary search: halve the range          (Newsreader 500 64, │
  │  until one element is left                --text, ≤ 3 lines) │
  │ ──────────────────────────────────────────── 1.5px ink ────● │  ← the line ends in the stop
  │  nexoraguru.in                                (Inter 24)     │
  └──────────────────────────────────────────────────────────────┘
  ```
  - Kinds: lesson, subject, GATE question ("GATE CSE 2019 · Q14 · 2 marks", never the answer), GATE
    paper, problem (title, judge, difficulty number), profile (display name, @username, rating if not
    hidden), Live room invite ("Join a live room on NexoraGuru", no names of others), default (the
    landing line).
  - Text only, no screenshots (they are unreadable at preview size).
- **Build**:
  - `satori` (MPL-2.0; file-level copyleft only if we modify its files — we don't) and
    `@resvg/resvg-js` (MPL-2.0) on the Express server, no Vercel dependency
    ([Satori](https://github.com/vercel/satori/)). Fonts as TTF/OTF/WOFF (Satori does not read WOFF2):
    Inter 400/500 and Newsreader 500 from `@fontsource` packages' `.woff` files.
  - New route file `src/routes/og.js`: `GET /api/og/:kind/:id.png`. Looks up the real title from the
    database/content (never from the query string, so nobody can make the site render arbitrary text);
    renders; caches the PNG on disk in `data/og/` keyed by kind, id and a content hash; serves with
    `Cache-Control: public, max-age=86400`. Pages that are private (sitemap visibility not Everyone,
    private mode) get the default card.
  - `index.html` keeps the default; the server's HTML handler injects per-page `og:image`,
    `og:title`, `og:description` for the kinds above (find where the server serves `index.html` for
    SPA routes in `src/server.js` and add a small `ogFor(path)` step).
  - `robots.txt`: add `Allow: /api/og/`.
- **Done when**: [ ] `tests/og.test.js` renders each kind from fixtures, checks 1200×630, checks that
  an unknown id gives the default, that a private page gives the default, and that a GATE question card
  never contains the answer key; [ ] the WhatsApp and LinkedIn preview debuggers show the card.

## A6. Emails (React Email, replacing the inline HTML in `src/email.js`)

- **Job**: every email the site sends looks like NexoraGuru, reads well in every client, and carries a
  plain-text twin.
- **Today**: `resetEmail()` in `src/email.js` returns inline HTML: a 480px white card, a 16px radius
  (too round), `#1c2024` button with 10px radius, no mark, sans headline.
- **Target** (research 07 §4; base on the open "Linear / Login Code" and "Notion / Magic Link" examples
  at [react.email/examples](https://react.email/examples)):

  ```
  page #F9FAFB, 32px top
  ┌ 480px, #FFFFFF, radius 8, padding 40 ┐
  │ [mark PNG 32px, ink + vermilion]       │
  │                                        │
  │ Reset your password      Newsreader 500 26/32 (fallback Georgia)
  │ Hi asha, someone asked …  Inter 15/24 #494D56
  │                                        │
  │ [ Choose a new password ]  #151922 fill, #F9FAFB text, radius 8, 44px
  │                                        │
  │ Or paste this link:                    │
  │ https://nexoraguru.in/reset/…  JetBrains Mono 13 (it is a code-like string; D8 allows code)
  │ ────────────────────────────── hair    │
  │ You got this because a reset was asked for @asha. If it wasn't you, ignore it.
  │ NexoraGuru · Made in India             │
  └────────────────────────────────────────┘
  ```
  - White card in both modes (email dark mode is unreliable). Add `<meta name="color-scheme"
    content="light only">`.
  - Templates: `ResetPassword` (30 min self / 24 h staff), `TestEmail` (Admin → Site → Email → Send a
    test), and, when built, `NewDeviceSignIn` (B1, optional), `EmailCode` (B8, future), `Digest`
    (E5, opt-in). Never include code or answers (push rule applied to email).
- **Build steps**:
  1. `npm install @react-email/components@<pin> @react-email/render@<pin>` at the repo root (MIT;
     check the LICENSE on github.com/resend/react-email at install and record versions in the PR).
     React is already a client dependency; add `react` and `react-dom` at the root only if the
     server cannot resolve them.
  2. Create `src/emails/` with `ResetPassword.jsx`, `TestEmail.jsx`, `Layout.jsx` (mark, card, footer).
     Compile at build time to keep JSX out of the server: add `scripts/emails/build.mjs` that renders
     each template with placeholder tokens (`{{username}}`, `{{link}}`, `{{minutes}}`) to
     `src/emails/dist/*.html` and `*.txt`, committed. `src/email.js` fills the tokens with
     `escapeHtml` (keep the existing helper). This keeps runtime dependency-free.
  3. The mark PNG: `client/public/brand/email-mark.png` (64×64 for 32px @2x) from `render-brand.mjs`,
     linked by absolute URL from `PUBLIC_URL`.
  4. `resetEmail()` keeps its signature and return shape `{ subject, text, html }`.
  5. Extend `tests/password-reset.test.js`: the email html contains the link twice (button and text),
     escapes a username with `<`, and the text version contains the link.
- **Done when**: [ ] renders in Gmail web, Gmail Android, Apple Mail, Outlook web (send test emails
  through Admin → Site → Email → Send a test email to me); [ ] tests pass; [ ] no remote fonts block
  rendering (Georgia fallback seen in Outlook).

## A7. Push notifications: icon, badge, wording (`client/public/sw.js`, `src/push.js`)

- **Job**: a quiet, recognisable alert on a locked phone.
- **Today**: `icon: '/apple-touch-icon.png'`, `badge: '/favicon.svg'` (an SVG badge does not render on
  Android; it needs a monochrome PNG), one action "Open" or "Answer".
- **Target** (MDN [showNotification](https://developer.mozilla.org/docs/Web/API/ServiceWorkerRegistration/showNotification),
  web.dev [display a notification](https://web.dev/articles/push-notifications-display-a-notification)):
  - `icon`: `/brand/icon-192.png` (dark tile, the mark).
  - `badge`: `/brand/badge-96.png`, white strokes on transparent, no dot (Android masks it to a
    silhouette; the stop would vanish anyway).
  - `image`: only a shared question figure, never code.
  - Actions: messages → `Reply`, `Open`; calls → `Join`, `Decline`; others → `Open`.
  - Titles sentence case, no emoji. Keep `renotify` only with a non-empty `tag` (as now). Never combine
    `silent` and `vibrate`.
  - Quiet hours (E5) are applied on the server before sending.
- **Build steps**: add `badge-96.png` to `render-brand.mjs`; edit `client/public/sw.js` options and
  `notificationclick` (handle `reply` by opening `/social?tab=messages&chat=<id>`; inline reply text is
  not supported on all platforms, so `Reply` opens the chat with the composer focused); extend
  `tests/push.test.js` for the payload shape (actions per kind).
- **Done when**: [ ] an Android phone shows the white silhouette badge and the dark icon; [ ] a call
  shows Join and Decline; [ ] tests pass.

## A8. Avatars: the monogram (D22)

- **Job**: a calm default face for anyone without a photo.
- **Today**: 32 cartoon avatars in `client/public/avatars/`, chosen in `AvatarChooser.tsx` /
  `AvatarPicker.tsx`; the crown emoji next to the owner.
- **Target** (research 06 §1.6):
  - `components/sc/avatar.tsx` fallback: one or two initials (first letters of the display name's
    first two words, else the username's first two characters), Inter 500 at 40% of the size,
    `tnum`, colour `--text`; a circle filled with one of three neutral steps (`--surface-2`,
    `--surface-3`, `--hair`) chosen by a hash of the username. Never a hue.
  - Sizes: 24 (tables), 32 (lists, chat), 48 (sheets), 96 (profile, settings).
  - A photo, when uploaded (`POST /api/user/avatar` exists), fills the circle; `alt=""` when the name
    is next to it, else `alt="<name>"`.
  - Settings → Profile offers: Upload photo · Remove photo. The cartoon set is no longer offered; users
    who picked one see the monogram (D22). The server keeps the old value; the client ignores
    `avatar` ids that are not photo URLs.
- **Done when**: [ ] no `/avatars/` image is rendered anywhere with the switch on; [ ] the owner row
  in Admin → Users shows "Owner" as plain text, no crown.

---

# Part B — Sign-in, sign-up, reset and the hand-off (concept A "The signature", D37)

Files: `client/src/pages/AuthPage.tsx` (625 lines today), `client/src/components/auth/AuthShell.tsx`,
`auth.css`, `welcome.css`, `client/src/pages/ResetPasswordPage.tsx`, `client/src/context/AuthContext.tsx`,
`src/routes/auth.js`, `src/password-reset.js`, `src/server.js` (`/auth/google`, `/auth/github`,
`/auth/app-pass`), `src/app-handoff.js`, `desktop/src-tauri/src/bridge.rs` + `handoff.html`.

New files (with the switch, beside the old ones until phase 13):
`client/src/pages/auth/AuthInk.tsx` (the page and its state machine),
`client/src/pages/auth/ResetInk.tsx`, `client/src/components/auth/ink/Signature.tsx` (the drawn mark
and its connector), `components/auth/ink/AuthFrame.tsx` (the bare page), `components/auth/ink/auth-ink.css`,
`components/auth/ProviderButton.tsx`, `client/src/lib/passkeys.ts`.

## B0. The frame (`AuthFrame`) shared by every auth page

- **Job**: one quiet page that every auth screen and hand-off screen sits on (WorkOS: one look across
  every auth page — [AuthKit branding](https://workos.com/docs/authkit/branding)).
- **Today** (`out_d_auth.png`): a frosted grey card on a faint grid; a tile behind the mark; a right
  column with green ticks, "1,394 lessons across 65 subjects" (unverified), a "Get the app" capsule and
  an unreadable screenshot; footer "Passwords are hashed; links work once".
- **Target layout, desktop ≥ 1024** (12 columns, max 1200, 64px outer margin):

  ```
  NexoraGuru (Inter 600 15)                                        Light · Dark
  ─ 18vh ─
  cols 2–6 (400px)                          cols 8–12: empty paper
  [mark 48, drawn]
       ╲___________ the connector runs right, then down ________
  Welcome back●            (Newsreader 500, 40/48, −0.015em; the ● is the stop, 8px)
  Sign in to pick up where you stopped.   (--t-ui, --text-2)
  ─ 32 ─
  [ G  Continue with Google        Last used ]  44px
  [ ⌥  Continue with GitHub                  ]  44px   (8px gap)
  ──────────── or ────────────
  Username or email                (--t-sm 500, --text-2)
  ______________________________   ← the ledger line; the connector ends here
  [            Continue             ]  InkButton 48px
  Forgot password? · Sign in with a passkey · Create an account   (--t-sm, links)

                                             NexoraGuru — computer science, drawn one line at a time.
                                             3,987 GATE questions · 54 papers · 1991–2026
                                             Get the app for Mac · Windows
  Passwords are stored hashed. Reset links work once and expire in 30 minutes. · Terms · Privacy
  ```
  - The right column is empty paper except the colophon pinned to the bottom right in `--t-cap`,
    `--text-3`, Inter (not mono, D8). "Get the app" text links come from `DESKTOP_DOWNLOADS` in
    `lib/desktopApp.ts`, the visitor's OS first; hidden on phones and inside the app (as today).
  - **Tablet 640–1023**: one centred column of 400px; the colophon moves under the footer line.
  - **Phone 360–430**: 16px gutters (24px from 390px); mark 40px, 32px from the top; title
    `--t-display` at its phone size 34/40; providers stacked, 48px each; fields 52px tall with 17px
    text; InkButton 52px; colophon and app links hidden; footer wraps to two lines. Layout uses
    `min-height: 100dvh` and `scroll-padding-bottom: 96px` so the button stays above the keyboard.
    The account field autofocuses only when `matchMedia('(pointer: fine)')` (so the phone keyboard does
    not cover the providers).

  ```
  phone 360
  ┌────────────────────────────┐
  │ NexoraGuru      Light·Dark │
  │                            │
  │ [mark 40]                  │
  │ Welcome back●              │
  │ Sign in to pick up where…  │
  │ [G Continue with Google ]  │
  │ [⌥ Continue with GitHub ]  │
  │ ──────── or ────────       │
  │ Username or email          │
  │ __________________________ │
  │ [       Continue        ]  │
  │ Forgot password?           │
  │ Sign in with a passkey     │
  │ Create an account          │
  │                            │
  │ Passwords are stored       │
  │ hashed. Reset links …      │
  └────────────────────────────┘
  ```
- **Parts**:
  - Wordmark: `<Link to="/" aria-label="NexoraGuru home">` with `Wordmark` from `Logo.tsx`.
  - Mode switch: two text buttons "Light" and "Dark" in a `role="radiogroup"` labelled "Appearance";
    the current one has a 1.5px ink underline ending in the 6px stop (the nav motif). Uses
    `setAppearance` from `ThemeContext`.
  - Footer: one `--t-cap` line, `--text-3`; Terms and Privacy as links (create `/terms` and `/privacy`
    pages only if they exist; check routes first — if they don't, leave the links out and list it in
    OWNER-REVIEW).
  - Remove from the old shell: `.au-show` side panel, grid background, tile behind the mark, box
    material, spring segmented control.
- **Accessibility**: one `<main>`; the form is the first landmark after a "Skip to sign-in" link that
  is visible on focus; `<h1>` is the title; the colophon is a `<p>` inside `<aside aria-label="About">`.
- **Done when**: [ ] axe 0 on every state; [ ] 360px no sideways scroll; [ ] dark and light shots.

## B1. Sign-in (`/auth`)

- **Job**: get a returning member in with the least thought, in any way they like.
- **Today**: tabs *and* a link for the same switch; "@" and key adornments; one two-field form;
  password minimum 6; no passkeys; generic error "Incorrect username or password"; a rate-limit message
  with an em dash and no time; a remembered-account row exists (keep it).
- **Order and rules** (research 09 §2.2; Linear, Resend, Railway put providers first —
  [Linear login](https://linear.app/login), [Resend login](https://resend.com/login)):
  1. Remembered account (when present) **or** the two provider buttons.
  2. "or" hairline row.
  3. The account field (username or email).
  4. Continue (the one InkButton).
  5. Quiet links.
- **Two steps in one form** (web.dev [sign-in form best practices](https://web.dev/articles/sign-in-form-best-practices)):
  step 1 asks the account, step 2 the password. Step 2 **always** follows step 1, with no server
  lookup in between, so nothing reveals whether the account exists.

### B1.1 Every state, with exact copy

| State | Title | What shows | Button |
|---|---|---|---|
| **Empty** | `Welcome back` + stop | Lead "Sign in to pick up where you stopped." Providers, "or", account field. Links: "Forgot password? · Sign in with a passkey · Create an account". | `Continue` |
| **Remembered account** (localStorage `nexora:account`, set after a sign-in on this device) | `Welcome back, Asha` + stop | Replaces the providers block with one row: avatar 32 (monogram or photo), "Continue as Asha", second line "@asha · used on this device", and a text button "Not you?" (forgets it). Below: "Use another account" (shows the providers and an empty field). | Row is the button; the InkButton reads `Continue as Asha` |
| **Typing** | — | The underline is `--text` 1.5px. Paste always works. No validation while typing. | `Continue` |
| **Password step** | `Welcome back` + stop (never the fetched name; only the remembered one if it matches) | The account becomes a read-only line "asha · Change" (Change returns to step 1 and focuses the field). A hidden `<input name="username" autocomplete="username" value=…>` stays in the form for password managers. The password field appears under it with its label row "Password ……… Forgot password?" and the eye button. Caps-lock hint "Caps Lock is on" (`--t-sm`, `--text-2`) under the field, shown after the first key event (MDN [getModifierState](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState); keep today's logic). Checkbox "Stay signed in on this computer", ticked, helper "Untick on a shared or lab computer." (O10). | `Sign in` |
| **Passkey autofill** | — | On load, if `PublicKeyCredential.getClientCapabilities?.()` reports `conditionalGet`, the account field offers saved passkeys in the browser's own autofill list. Choosing one signs in directly (skips step 2). | — |
| **Loading** | — | The button keeps its width; label "Signing in" followed by a 16px spinner (`currentColor`, 700ms linear). Fields become `readOnly`, not disabled (keeps focus and contrast). | `Signing in` |
| **Error** | — | Under the password: "That username or password didn't match. Try again, or reset your password." in `--err`, Inter `--t-sm`, preceded by the Lucide `circle-alert` 16px. The underline turns `--err`. Focus returns to the password and selects it. `aria-invalid="true"` + `aria-describedby`. | `Sign in` |
| **Rate-limited** (HTTP 429) | — | "Too many tries from here. Try again in 1:42, or reset your password." The time is a live `Countdown` (Inter `tnum`); a polite announcement every 15s. "Forgot password?" becomes a visible text button under the message. | disabled, label `Wait 1:42` |
| **Suspended or banned** | `This account is paused` | The reason the staff wrote (if any) and "If you think this is a mistake, write to <support email from Admin → Site>." | `Back` |
| **Provider error** (returning from Google/GitHub with `?error=`) | — | A Note above the providers: "Google sign-in didn't finish. Try again, or use your username." (provider named). | — |
| **Email not verified / 2FA** | see B8 | — | — |
| **Offline** | — | Under the button: "You're offline. Connect to sign in." The button is disabled. | `Continue` |
| **Success** | — | The stop is **placed** at the end of the ledger line (scale 0.6→1, opacity 0→1, 160ms `--ease-enter`), the button reads "Signed in", then `history.replaceState` and navigation to `from` after 250ms (0ms under reduced motion). Remember the account. No toast (D36 — today's success toasts are removed). | — |
| **After a password sign-in** (once) | — | If passkeys are on (O5) and the browser supports conditional create, call `navigator.credentials.create({ publicKey, mediation: 'conditional' })` silently. If that is not supported, show once on the next page a Note "Sign in faster next time with a passkey · Create a passkey · Not now". "Not now" stores a per-account flag and never asks again ([Chrome conditional create](https://developer.chrome.com/docs/identity/webauthn-conditional-create)). | — |

### B1.2 Fields (exact markup)

```html
<form method="post" action="/api/user/login" novalidate>   <!-- JS handles it; action is a no-JS fallback only if the server accepts form posts; otherwise omit action -->
  <label for="username">Username or email</label>
  <input id="username" name="username" type="text"
         autocomplete="username webauthn" autocapitalize="none" autocorrect="off"
         spellcheck="false" inputmode="email" maxlength="254" required>
  <!-- step 2 -->
  <label for="current-password">Password</label>
  <input id="current-password" name="password" type="password"
         autocomplete="current-password" maxlength="200" required>
  <button type="button" aria-pressed="false" aria-label="Show password">…</button>
</form>
```
- Sign-up uses different ids (`new-username`, `new-email`, `new-password`), per web.dev.
- `inputmode="email"` gives phones the @ key while still accepting a handle.
- Paste is never blocked (WCAG 2.2 SC 3.3.8, [link](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)).

### B1.3 Provider buttons (`ProviderButton.tsx`)

- Labels exactly "Continue with Google" and "Continue with GitHub" (Google allows only "Sign in with",
  "Sign up with" or "Continue with Google"; Hindi "Google से जारी रखें" is allowed when the page is in Hindi).
- Google uses its full-colour G at 18px (monochrome G is not allowed). GitHub's Invertocat is
  monochrome in `--text` at 18px.
- Fills follow Google's own themes, and GitHub copies them so both have equal size and weight
  (Google parity rule):
  - light: Google "Neutral" — fill `#F2F2F2`, no stroke, text `#1F1F1F`;
  - dark: Google "Dark" — fill `#131314`, 1px inside stroke `#8E918F` (as `box-shadow: inset 0 0 0 1px`),
    text `#E3E3E3`.
- 44px tall (48px on phones), radius 8, padding 12px left of the logo, 10px between logo and text,
  12px right; Inter 500 14/20 (O6).
- **"Last used"** tag (Clerk's pattern, [changelog](https://clerk.com/changelog/2025-09-12-last-used-sign-in)):
  `--t-cap`, `--text-3`, right-aligned inside the button, shown on sign-in only, from
  localStorage `nexora:lastProvider` (already written by `writeLast`).
- Hidden when `/api/auth/providers` says a provider is off. When both are off, the "or" row goes too.
- Inside the desktop app both still show; clicking opens the system browser (existing bridge, B11).

### B1.4 Features

- **Keyboard**: Enter submits each step; Esc on step 2 returns to step 1; `Alt+P` "Sign in with a
  passkey". No ⌘K on this page (bare frame).
- **Deep links**: `/auth` (sign in), `/auth?mode=signup`, `/auth?mode=forgot`, `/auth?next=/gate`
  (keep `from` from `location.state` and add `next` for links from emails and the landing; only
  same-site paths starting with `/` and not `//` are honoured).
- **Remembered preferences**: last provider, remembered account (with Forget), the mode.
- **Speculation**: the landing prefetches `/auth` (B is the target; research 10 §2.3).
- **New-device notice** (Should): after a sign-in from a browser this account has not used (a new
  `device_id` cookie), the app shows a quiet line in the Inbox "New sign-in on Chrome, Windows · 14:20 ·
  Not you? Review devices". Email for it is optional and off by default.

### B1.5 Motion (O2)

1. **The signature** — once per browser session (`sessionStorage['nexora:signed']`):
   `MARK_N` then `MARK_G` drawn with `pathLength="1"` and `stroke-dashoffset` 1→0, then a connector
   path from the G's bar end to the start of the ledger line. N 0–380ms, G 380–820ms, connector
   820–1100ms, `cubic-bezier(.65,0,.35,1)`, 1.5px `--text`. The form is usable from 0ms (the drawing is
   behind it, `pointer-events: none`). Then nothing moves.
   - The connector is an SVG absolutely positioned in the form column, its path computed once from
     the mark's and the field's bounding boxes on mount and on resize (ResizeObserver), never animated
     on resize.
   - On phones the connector is a straight vertical line from the mark down to the field start.
2. **Focus line**: `transform: scaleX(0→1)` from the left, 180ms `--ease-enter`, on a pseudo-element.
3. **Step change** (account → password, sign-in → sign-up): opacity cross-fade 160ms; height change
   `--d-dialog` with `interpolate-size: allow-keywords` where supported, else instant. No sliding.
4. **Success stop**: 160ms as in the table.
5. **Reduced motion**: the mark and connector drawn at first paint; focus line instant; steps swap with
   a 100ms fade; the stop appears.
6. Never: springs, shake (remove today's `shake` state), parallax, shimmer, loops.

### B1.6 Accessibility

- Focus order: wordmark → Light/Dark → providers (or remembered row) → account → Continue → links →
  footer links.
- After step 1 → step 2, focus moves to the password field and a polite live region says "Enter your
  password for asha".
- Errors: `role="alert"` only for the submit error; field hints are `aria-describedby`.
- The eye button: `aria-pressed`, label flips "Show password"/"Hide password", tooltip with the same text.
- Targets: links 24px tall minimum (padding 4px 0), buttons 44px (48 on touch).
- The stop and the error colour are close in hue; errors are always words plus an icon, never the dot.
- Contrast: all text tokens pass 4.5:1; the ledger line uses `--edge` (≥ 3:1).
- Forced colours: the ledger line is a real `border-bottom`, so it stays visible.

### B1.7 Data and API

| Endpoint | Change |
|---|---|
| `GET /api/auth/providers` | unchanged |
| `POST /api/user/login` | body gains `remember: boolean` (O10). When false, the session cookie has no `maxAge` (ends with the browser). New generic message `That username or password didn't match.` (constant `LOGIN_FAILED`). On 429, return `{ ok:false, error, retryAfter: <seconds> }` via a custom `handler` in `loginLimiter`. |
| per-account throttle (new) | Count failed logins per lower-cased username in the `cache` store (`login_fail(username, count, until)`): after 5 failures in 15 minutes, wait 30s, doubling to at most 15 minutes. The answer is the same 429 shape whether or not the user exists, so it can't be used to probe accounts, and it never blocks a passkey or reset-link sign-in (no lock-out DoS; OWASP [authentication cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)). |
| `POST /api/auth/logout` | unchanged |
| Passkeys | see B6 |

Tests (extend `tests/auth-security.test.js`):
- the generic message is identical for an unknown user and a wrong password;
- 429 carries `retryAfter` and a `RateLimit` header;
- the per-account throttle triggers after 5 failures for a made-up username too;
- `remember:false` gives a cookie with no `Expires`/`Max-Age`.

### B1.8 Build steps

1. Create `components/auth/ink/AuthFrame.tsx`, `Signature.tsx`, `auth-ink.css` (all rules under
   `[data-ui="ink"]`).
2. Generate the kit pieces: `npx shadcn@latest add field input button` (Base UI style already set up
   by phase 2 in `components.json`); build `LedgerField` and `ProviderButton` on them.
3. Create `pages/auth/AuthInk.tsx` with a reducer state machine:
   `type Step = 'account' | 'password' | 'code' | 'signup' | 'oauthUsername' | 'forgot' | 'forgotSent' | 'paused'`.
   Move the reusable logic out of `AuthPage.tsx` into `pages/auth/useAuthForm.ts` (availability check,
   remembered account, last provider, caps lock) so both old and new pages share it (07-build-order
   §1.3: never duplicate data logic).
4. In `App.tsx`, route `/auth` to `useInk() ? <AuthInk/> : <AuthPage/>`.
5. Server changes in `src/routes/auth.js` (B1.7), then tests.
6. Remove the success toasts from the ink path.
7. Password managers: test 1Password, iCloud Keychain (Safari), Chrome on both steps.

### B1.9 Done when

- [ ] axe 0 in every state (use `?state=` dev flags: `empty`, `remembered`, `password`, `error`,
  `ratelimited`, `paused`, `success`, only when `import.meta.env.DEV`);
- [ ] dark, light and 360px screenshots of every state;
- [ ] no sideways scroll; the button stays above the keyboard on an Android phone;
- [ ] password managers save and fill on both steps; passkey autofill appears in Chrome and Safari;
- [ ] `tests/auth-security.test.js` passes with the new cases;
- [ ] nothing from the banned list (no glass, grid, tile, ticks, spring, shake, toasts).

## B2. Sign-up (`/auth?mode=signup`)

- **Job**: make an account in under a minute, with a username that is free and a password that is safe.
- **Today**: a tab; fields Username, Email, Password (≥ 6); live availability exists; a weak-password
  `Strength` bar (coloured).
- **Target**: same column, title `Make an account` + stop; lead "Free, no card. One account for every
  lesson, problem and paper." (true, existing copy). Providers first (labels "Continue with Google"
  and "Continue with GitHub"; no "Last used" on sign-up, Clerk PR #7100), then "or", then:
  1. **Username** (`id="new-username"`, `autocomplete="username"`): helper under it, live, 400ms after
     typing stops: "asha is free" (`--ok` text + Lucide `check` 16px), "asha is taken. Try asha_cs."
     (`--err` + icon; the suggestion is a button that fills it; suggestions come from the server, B2 API),
     "2–20 letters, numbers or underscores." (`--text-2`) while invalid. `aria-live="polite"`.
  2. **Email** (`type="email" autocomplete="email" id="new-email"`), helper "For password resets.
     Never shown to anyone."
  3. **Password** (`type="password" autocomplete="new-password" id="new-password"`,
     `passwordrules="minlength: 8; maxlength: 200;"`), helper "8 or more characters. A short sentence
     works well." No strength bar (delete `Strength` from the ink path). No "confirm password".
  4. Button `Create account`.
  5. Line "Already have an account? Sign in".
  6. `--t-cap` legal line only if Terms/Privacy pages exist.
- **States**:
  - Username taken / invalid: as above; submit blocked with the reason under the field.
  - Leaked password (O4): under the password, "This password has appeared in a data leak. Choose a
    different one." (`--err` + icon). Shown on submit, from the server, never while typing.
  - Too short: "Use 8 or more characters." on submit.
  - Sign-ups closed (`site.status.registrationsOpen === false`): see B10.
  - Rate-limited: as B1 with "Too many sign-ups from here. Try again in 12:00."
  - Success: the stop is placed; navigate to `/welcome` (existing onboarding, planned in file 03).
- **Data and API**:
  - `GET /api/user/check-username?username=` returns `{ available, suggestions?: string[] }` (new
    field: up to 2 free variants, e.g. `asha_cs`, `asha7`; tested).
  - `POST /api/user/register`: minimum 8 (`MIN_PASSWORD` in `src/password-reset.js` becomes 8 and
    `auth.js` line ~222 uses it instead of the literal 6); leaked check (B7).
  - The `PUT` profile route that changes passwords (line ~433, literal 6) also uses `MIN_PASSWORD`.
- **Done when**: [ ] tests in `tests/auth-security.test.js` for 7-char rejection, 8-char acceptance,
  suggestions; [ ] axe 0; [ ] shots.

## B3. Google/GitHub username step ("OAuth pending")

- **Job**: a person who came from Google or GitHub picks a username, nothing else.
- **Today**: `oauthPending` in `AuthContext` switches the register form, with the email prefilled.
- **Target**: title `Almost there` + stop; lead "Connected with Google. Choose your username." (provider
  named); one Username field prefilled with `oauthPending.suggestedUsername`, live availability as B2;
  button `Finish`; link "Use a different account" (calls `/api/auth/logout`, reloads). No password, no
  email field (the provider gave it).
- **States**: taken / invalid as B2; the provider's email already belongs to an account — server
  answer "That email is already on an account. Sign in to it, then link Google in Settings → Sign-in
  and security." (only shown to the person who proved the email via Google, so it reveals nothing new).
- **Done when**: [ ] the flow works for Google and GitHub on the web and through the desktop hand-off.

## B4. Forgot password (`/auth?mode=forgot`)

- **Job**: ask for a reset link without learning whether an account exists.
- **Today**: `ForgotPanel` in `AuthPage.tsx`, placeholder "your_handle or you@example.com".
- **Target**:
  - Title `Reset your password` + stop. Lead "Enter your username or email. If it matches an account,
    we'll email a link." One field `Username or email` (`autocomplete="username"`), prefilled from step 1
    if typed. Button `Send reset link`. Link "Back to sign in".
  - **Email off on the site** (`/api/user/forgot` returns `{ email:false }` today; also expose it in
    `/api/site/status` so the page knows before submit): a Note above the field, "Email isn't set up on
    this site yet. Ask a NexoraGuru staff member for a reset link." The field and button stay (the
    request still logs for staff).
- **Sent state**: title `Check your email` + stop; "If an account matches, we've sent a link to its
  email. It works once, for 30 minutes." Then "Didn't get it? Send again" as a text button disabled with
  a 60s `Countdown` ("Send again in 0:45"). Then "Back to sign in".
- **Rate-limited**: "Too many requests from here. Try again in 9:12."
- **Data and API**: `POST /api/user/forgot` unchanged (it already answers the same way either way).
  Return `retryAfter` on 429 (same custom handler).
- **Done when**: [ ] the response body and timing are the same for a known and an unknown account
  (existing test in `tests/password-reset.test.js`; add the timing tolerance check if absent).

## B5. Reset (`/reset/:token`) and the expired link

- **Job**: choose a new password from a one-time link, safely.
- **Today**: `ResetPasswordPage.tsx` (valid, expired, success) on the glass card with a boxed info note.
  The GET `/api/user/reset/:token` does **not** spend the token (checked: it only reads), so email link
  scanners can't burn it. Keep that.
- **States**:

  | State | Title | Body | Action |
  |---|---|---|---|
  | Checking | — | skeleton of the field (after 150ms) | — |
  | Valid | `Choose a new password` + stop | "For @asha. Your other devices will be signed out." New password (`autocomplete="new-password"`, `passwordrules`), helper "8 or more characters. A short sentence works well." Show/hide. A hidden `username` input with `@asha` for password managers. | `Save password` |
  | Saving | — | button "Saving" + spinner | — |
  | Leaked / too short | — | as B2 | — |
  | Success | `Password changed` + stop placed | "You're signed in on this device. Your other devices were signed out." | `Continue` (to `/` or `next`) — see server change below |
  | Expired or used | `This link has expired` | "Reset links work once, for 30 minutes (24 hours when staff make one)." Muted line: "Got it from NexoraGuru staff? Ask them for a new one." | `Send a new link` → `/auth?mode=forgot` prefilled with the username when the server knows it |
  | Invalid (malformed token) | same as expired, no username | | |
- **Server change**: today success returns `{ ok, username }` and the person must sign in again. New:
  after a successful reset, start a session for that member on this device (the link proved access),
  with `regenerateSession`. Test: the response sets a session cookie, other sessions are deleted, and
  the token cannot be used twice.
- **Done when**: [ ] `tests/password-reset.test.js` covers the new session; [ ] the page passes axe in
  all states; [ ] dark/light/360 shots.

## B6. Passkeys (O5)

- **Job**: sign in with a fingerprint, face or device PIN; no password to type or leak.
- **Today**: none.
- **Library**: SimpleWebAuthn — `@simplewebauthn/server` and `@simplewebauthn/browser`, MIT. Pin the
  current major at install (the API changed between v5 and v11+; record the exact versions in the PR).
  Docs: [browser](https://simplewebauthn.dev/docs/packages/browser),
  [server](https://npmjs.com/package/@simplewebauthn/server).
- **Server** (new file `src/routes/passkeys.js`, mounted in `src/server.js` next to auth):
  - Table in the **core** store (`src/db-stores.js`):

    ```sql
    CREATE TABLE IF NOT EXISTS passkeys (
      id TEXT PRIMARY KEY,            -- credential id, base64url
      username TEXT NOT NULL,
      public_key BLOB NOT NULL,
      counter INTEGER NOT NULL DEFAULT 0,
      transports TEXT,                -- JSON array
      aaguid TEXT,
      device_type TEXT,               -- singleDevice | multiDevice
      backed_up INTEGER NOT NULL DEFAULT 0,
      name TEXT,                      -- "MacBook · Chrome", editable
      created_at INTEGER NOT NULL,
      last_used_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS passkeys_user ON passkeys(username);
    ```
  - `rpID` = host of `PUBLIC_URL`/`APP_URL` (never the Host header, as reset links already do);
    `rpName` = "NexoraGuru"; expected origin = `PUBLIC_URL`'s origin.
  - Routes (all under the auth rate limiter; the two `login` ones pass private mode like
    `/api/user/login` — add them to the allow list in `src/authz/`):
    - `POST /api/passkeys/login/options` → `generateAuthenticationOptions({ rpID, userVerification:'preferred', allowCredentials: [] })`; challenge kept in the session (5 minutes).
    - `POST /api/passkeys/login/verify` → finds the credential by id, `verifyAuthenticationResponse`,
      updates counter and `last_used_at`, signs in (same session code path as password login, including
      the suspended/banned check). Unknown credential → 404 `{ unknownCredential: true }`, and the
      client calls `PublicKeyCredential.signalUnknownCredential` where supported.
    - `POST /api/passkeys/register/options` (signed in) → `excludeCredentials` = the member's
      existing ones; `residentKey:'required'`; `userVerification:'preferred'`.
    - `POST /api/passkeys/register/verify` (signed in) → stores; default name from the user agent.
    - `GET /api/me/passkeys`, `PATCH /api/me/passkeys/:id` (rename), `DELETE /api/me/passkeys/:id`
      (requires a fresh sign-in within 10 minutes, or the password, to remove the last way in).
  - Never ask for a second factor after a passkey sign-in (web.dev).
  - Audit-log passkey add and remove for the member (shown in Settings → Sign-in and security).
- **Client** (`client/src/lib/passkeys.ts`):
  - `startConditional(signal)` on the sign-in page mount: `startAuthentication({ optionsJSON, useBrowserAutofill: true })`;
    swallow `NotAllowedError` and `AbortError`.
  - `signInWithPasskey()` for the explicit link: abort the conditional call first, then call
    `startAuthentication({ optionsJSON })`.
  - `createPasskey()` for Settings and the post-sign-in offer.
  - Hidden inside the desktop app (`inDesktopApp()`): the app's pages are served from `127.0.0.1`,
    so the relying party id cannot match. Show instead: "Passkeys work in your browser. The app signs
    in through it." in Settings.
- **Icon**: the FIDO passkey icon if the owner obtains it (O7); otherwise Lucide `key-round`.
- **Tests** (`tests/passkeys.test.js`): options carry the challenge; verify rejects a wrong origin,
  a replayed challenge and a counter that goes backwards (where the authenticator reports counters);
  a suspended member cannot sign in by passkey; removing the last sign-in method is refused without a
  password. Use SimpleWebAuthn's own test vectors or a software authenticator in the test.
- **Done when**: [ ] sign in with a passkey in Chrome (Windows Hello / Android) and Safari (iCloud
  Keychain); [ ] autofill offers the passkey; [ ] Settings lists, renames and removes it; [ ] tests pass.

## B7. Password rule: 8 characters and a leaked-password check (O4)

- **Rule** (NIST SP 800-63B-4 [passwords](https://pages.nist.gov/800-63-4/sp800-63b/passwords);
  OWASP): at least **8** characters, at most 200; spaces allowed; no composition rules; check against
  breached passwords; throttling is the main defence (B1.7).
- **Where**: `src/password-reset.js` `MIN_PASSWORD = 8`; `src/routes/auth.js` register (line ~222),
  reset (~389), and the profile password change (~433) all use it. Existing shorter passwords keep
  working at sign-in; the next change must meet the rule.
- **Leaked check** (new `src/pwned.js`):
  - SHA-1 the password, send only the first 5 hex characters to
    `https://api.pwnedpasswords.com/range/<prefix>` with the header `Add-Padding: true`; compare the
    returned suffixes locally (k-anonymity: the password and its full hash never leave the server).
  - Timeout 1500ms; on timeout or error, **allow** the password (fail open) and log one line.
  - Also reject the 10,000 most common passwords offline from a bundled list
    (`src/data/common-passwords.txt`, from SecLists `10k-most-common.txt`, MIT — check the LICENSE at
    github.com/danielmiessler/SecLists when copying and cite it).
  - The Pwned Passwords range API is free and needs no key; **check its current terms at
    haveibeenpwned.com/API/v3 before shipping** and note them in the PR. No personal data is sent.
  - Used on register, reset and password change; never on sign-in.
- **Tests** (`tests/pwned.test.js`): a stubbed fetch returning a matching suffix rejects; a timeout
  allows; a common password is rejected offline; only 5 characters of the hash are sent.

## B8. Email code and two-step verification (future; design the slot now)

- **Now**: not built. The state machine has a `code` step and `OtpField` exists in the kit, so adding
  it later changes no layout.
- **Design**:
  - After the password is accepted and the server answers `{ needs: 'totp' }`: the password row
    collapses to "Password ✓" (Lucide `check`, `--text-2`); title `One more step`; "Enter the 6-digit
    code from your authenticator app." `OtpField`: six 44×52 cells on `--surface-2`, radius 8, Inter
    22 `tnum` (D8: not mono), a 3 + 3 group with a thin en dash; active cell has a 1.5px `--text`
    underline. One real input underneath (`inputmode="numeric" autocomplete="one-time-code"
    pattern="\d{6}" maxlength="6"`), paste works, submits on the sixth digit. Links "Use a recovery
    code" and "Use a passkey instead". Lichess shows the same in-place pattern (reference only, AGPL).
  - Email code (magic link) variant: title `Check your email`; "We sent a link and a 6-digit code to
    a•••@example.com." `Resend in 0:45`. The link's GET page is inert ("Continue as @asha" + one
    InkButton); only the POST spends it (email scanners eat GET links — Supabase/Auth0 reports in
    research 09 §2.5).
- **Library**: `input-otp` 1.5.0 (MIT, "Copyright (c) 2024 Guilherme Rodz") through shadcn's Input OTP.

## B9. Private mode page ("Coming soon", `components/site/ComingSoon.tsx`, `src/authz/coming-soon.js`)

- **Job**: tell a visitor, calmly, that the site is open to invited members right now, and let staff
  and invited members sign in.
- **Today**: a pointer-following light (`.nx-pointer`) and a dots layer (`.nx-dots`) behind a looping
  128px mark — both break the stillness rule; the server draws a twin page for non-JS requests.
- **Target** (bare frame B0):

  ```
  NexoraGuru                                  Light · Dark

        [mark 64, writes once]
        Coming soon●                (Newsreader 500, --t-display)
        <the admin's line, ≤ 280 characters, --t-read, --text-2>

        Have an invite? Sign in      (links, --t-sm)
  ```
  - Signed-in people without access: "Signed in as @x · Sign out" instead of the sign-in link.
  - Delete `.nx-pointer`, `.nx-dots` and their CSS; the mark writes once (A2).
  - The server twin (`src/authz/coming-soon.js`) renders the same HTML and CSS (inline, both modes via
    `prefers-color-scheme`), no script needed.
- **Done when**: [ ] the client and server pages match in a side-by-side screenshot at 1440 and 360,
  both modes; [ ] nothing moves after 1.1s; [ ] `tests/authz.test.js` still passes.

## B10. Invite-only sign-ups

- **Job**: when sign-ups are "Invite only", explain it on the sign-up step and still let invited people in.
- **Target**: on `Make an account`, the lead becomes "Sign-ups are by invitation. Use the name or email
  you were invited with." (existing true copy). The form stays. The server already checks the early
  access allow list; its refusal message becomes "That name or email isn't on the invite list. Ask the
  person who invited you to check it." When sign-ups are **Closed** (Admin → Site → Access), the
  sign-up link on sign-in disappears and `/auth?mode=signup` shows "New accounts are paused right now."
  with "Sign in" as the only action.

## B11. Desktop app hand-off screens (`desktop/src-tauri/src/bridge.rs`, `handoff.html`, `src/app-handoff.js`)

- **Job**: make signing in through the browser feel like one product, with honest next steps.
- **Today**: `handoff.html` (38 lines) with a tile mark (clay dot) and `{{TITLE}}`, `{{TEXT}}`,
  `{{ACTIONS}}`; three texts in `bridge.rs`: "Continue in your browser", "You're signed in to the app",
  "Sign-in didn't finish".
- **Target**: `handoff.html` restyled as B0 (wordmark, centred 400px column, Newsreader title + stop,
  Inter lead, one InkButton, text links), both modes by `prefers-color-scheme`, all CSS inline (no
  network), the new mark SVG inline.
  - **In the app, waiting** (`begin_browser_signin`): title `Continue in your browser`; lead
    "Google sign-in opened in your browser. Finish there and this window signs you in by itself."
    (GitHub variant); a line "This link works for 2:00" with a countdown in Inter `tnum` (a small
    inline script; the pass lives 2 minutes, `src/app-handoff.js`); actions "Open the browser again"
    (InkButton) and "Back to sign-in" (link). When the countdown ends: "The link timed out. Open the
    browser again to start over."
  - **Browser tab after success** (`signin_from_browser`): title `You're signed in to the app` + the
    stop placed (static); lead "You can close this tab and go back to NexoraGuru. This browser isn't
    signed in." Try `window.close()` after 3s; keep the text if refused. No button that opens a web
    session.
  - **Failure or expired**: title `This sign-in link has expired`; lead "Links to the app work once,
    for two minutes. Start again from the app." No button (the app is where to act).
  - Strings stay fixed in Rust (no user data in the page). Keep the existing Rust tests in
    `bridge.rs`; add one that the page contains no `#D97757`.
- **Done when**: [ ] the desktop workflow screenshots show the three screens in both modes; [ ]
  `tests/app-handoff.test.js` passes.

---

# Part C — Landing (`/`, concept A "One line", D38)

Files: `client/src/pages/LandingPage.tsx` (496 lines), `client/src/components/landing/home.css`,
`landing.css`, `motifs.tsx`, `client/public/landing/*.webp`, `scripts/landing/capture.cjs`.
New: `client/src/pages/landing/LandingInk.tsx`, `components/landing/ink/*.tsx`,
`components/landing/ink/landing-ink.css`.

## C0. Whole page

- **Job**: in ten seconds, tell an Indian CS student what NexoraGuru is, prove it with the real
  product, and get them to "Start free".
- **Today** (`out_d_.png`): Tailark "Dusk" layout; a pill badge "Free · Made in India…"; a 72px bold
  sans headline; two buttons; a framed product shot; a judge logo strip; two tour rows whose GATE and
  Courses pictures render **black** (the `gate-*.webp` / `map-*.webp` stills are empty or failed in the
  capture — retake them); four icon features; a stat row "3,987 / 1,394 lessons across 65 subjects /
  30+" (the middle number contradicts 69 subject maps); a FAQ; a big CTA; a footer.
- **Rules**: everything still except one stroke drawn once (O3); neutral paper; Newsreader 500 upright
  ≤ 64px for display only; Inter for everything else; one ink button per screen ("Start free");
  numbered sequence instead of cards; "Fig." captions on real stills; the vermilion stop once per view.
  Reference: Harvey (ink and ivory, serif 400), Linear (numbered flow, "short phrase. longer
  explanation."), Teenage Engineering (numbered catalogue) — research 07 §1
  ([linear.app](https://linear.app), [teenage.engineering](https://teenage.engineering)).
- **Grid**: 12 columns, max 1280, margins 48/64; sections separated by `--s9` 96px (desktop) /
  `--s7` 48px (phone); hairlines between numbered rows only.

```
desktop 1440
┌ NexoraGuru   Courses  GATE  Practice  Live                Sign in  [Start free]  Light·Dark ┐
│                                                                                           │
│  Computer science,                                    ┌ Fig. 1 ─────────────────────────┐ │
│  drawn one line at a time.       (display 64/68)      │  still of a lesson animation    │ │
│  Animated lessons, GATE past papers with checked     │  frame (3:2), light/dark        │ │
│  solutions, and a judge for your code. (--t-read)     └─────────────────────────────────┘ │
│  [Start free]   See a lesson →                         Fig. 1 — Binary search, step 4 of 9.│
│  ───────────────────────────── the stroke, drawn once ──────────────────────────────────── │
│                                                                                           │
│  01  Courses        Every subject as chapters and lessons, animated.        69 subject maps│
│  ───────────────────────────────────────────────────────────────────────────────────────── │
│  02  GATE CSE       Past papers with checked solutions, timed tests, review. 3,987 questions│
│  ───────────────────────────────────────────────────────────────────────────────────────── │
│  03  Practice       Problems from six judges, run in your language.          30+ languages │
│  ───────────────────────────────────────────────────────────────────────────────────────── │
│  04  Live           Study rooms, lectures and a tablet board.                               │
│                                                                                           │
│  Watch it run.                          ┌ Fig. 2 — still, 4:3 ─────────────────────────┐ │
│  …                                       └──────────────────────────────────────────────┘ │
│  GATE, paper by paper.  (tone band: --surface-1 full-bleed)                                │
│  Questions (FAQ, 2 columns)                                                                │
│  The first idea takes ten minutes.  [Start free] ●                                         │
│  footer                                                                                   │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

## C1. Nav

- **Parts**: wordmark (link home) · 4 text links (Courses → `#courses`, GATE → `#gate`, Practice →
  `#practice`, Live → `#live`; in-page anchors) · "Sign in" (text link) · `Start free` (InkButton 36px
  in the nav — the one primary in this view) · `Light · Dark` text switch.
- 56px tall; `--bg`; a hairline appears under it only after 8px of scroll (an `IntersectionObserver`
  on a sentinel — no scroll listener). No blur.
- Phone: wordmark, `Start free`, and a menu button (Lucide `menu`, 44px) opening a Base UI Drawer from
  the top with the links, Sign in, and the mode switch.
- `<script type="speculationrules">` prefetches `/auth` with `"eagerness": "moderate"` (Chrome/Edge).
- **A11y**: `<nav aria-label="Main">`; the drawer traps focus and returns it.

## C2. Hero

- Headline (display, Newsreader 500, `--t-display`, max 64/68, `text-wrap: balance`, upright, no
  italic word): **"Computer science, drawn one line at a time."** (the full stop rendered as the 8px
  vermilion stop).
- Deck (`--t-read`, `--text-2`, max 52ch): "Animated lessons that explain every step, GATE past papers
  with checked solutions, and a judge for your code. Free, made in India."
- Actions: `Start free` (InkButton 48px) → `/auth?mode=signup`; "See a lesson →" (link) → a public
  lesson (choose one whose sitemap visibility is Everyone; check before linking).
- Note under: "No card. Works on a phone." (`--t-sm`, `--text-3`; true today).
- Picture: `Fig. 1` — a still of a real lesson animation frame (`client/public/landing/reader-<mode>.webp`
  retaken in the new look), 3:2, radius 8, `--shadow-1` in light / `--surface-1` ground in dark, no
  browser chrome mock-up. Caption under it: "Fig. 1 — Binary search, step 4 of 9." (Inter `--t-sm`,
  `--text-2`; the "Fig. 1" in Inter 500). The caption must match the frame captured — write it from the
  capture script's output.
- **The stroke (O3)**: one 1.5px `--text` line starts under the deck, runs across to the figure's left
  edge; drawn once (`stroke-dashoffset`, 900ms `--ease-move`) when first in view; reduced motion: drawn
  at first paint. That's the only motion on the page.
- Phone: headline 34/40; the figure goes under the actions at full width; the stroke is a short 64px
  rule under the deck.
- `<picture>` with `media="(prefers-color-scheme: dark)"` sources is wrong here (the site mode can
  differ from the OS): swap `src` by the `data-theme` attribute in React; `width`/`height` set; the
  hero image `fetchpriority="high"`, AVIF + WebP ≤ 120KB each.

## C3. "What's inside" — the numbered sequence

- Four rows (01–04), each: number in Inter 500 `tnum` `--text-3`; title in `--t-h3` Inter 600; one line
  `--t-ui` `--text-2`; a true fact right-aligned in `--t-sm` `--text-2`. Hairline between rows.
  - 01 Courses — "Every subject as chapters and lessons, each idea animated step by step." — "69
    subject maps".
  - 02 GATE CSE — "Past papers with checked solutions and figures, timed tests in an exam console, and
    review that brings back what you missed." — "3,987 questions · 54 papers · 1991–2026".
  - 03 Practice — "Problems from Codeforces, CodeChef, AtCoder, LeetCode, SPOJ and Project Euler,
    judged here." — "30+ languages".
  - 04 Live — "Study rooms and lectures, with a tablet board and a shared code pad." — no number.
- Each row links to its section below (the whole row is the link; hover: `--surface-2` fill, 150ms).
- No cards, no icons on tiles (banned).
- Phone: the fact goes under the line.

## C4. "Watch it run."

- Title `--t-h2`: "Watch it run." Body: "Every algorithm is drawn by our own animation engine: you step
  through it, and every step says what changed." (true: Nexora Motion).
- `Fig. 2`: a still (4:3) of a step from a different structure (a graph BFS frame) with its step sentence
  visible, captioned "Fig. 2 — Breadth-first search, step 6 of 12." (match the capture).
- No autoplay video, no live embed (stillness rule).

## C5. GATE spread

- A full-bleed tone band (`--surface-1`; in light `#FFFFFF` on `#F9FAFB`, which reads as a page turn).
- Left: title "GATE, paper by paper." Three short lines (no ticks): "3,987 questions from 54 papers,
  1991 to 2026, each with a checked solution." / "Timed tests in a console that behaves like exam day."
  / "Missed questions come back for review." Link "Open GATE →" (`/gate/pyqs`).
- Right: `Fig. 3` — a still of the GATE practice screen in the new look (`gate-<mode>.webp`), caption
  "Fig. 3 — A 2019 question with its solution."

## C6. Practice and Live rows

- Two short sections in the same pattern as C5 without the band: "Practice" with `Fig. 4` (Solve page
  still) and "Live" with `Fig. 5` (a live room still with **no real people**: capture from the staff
  test room with the screen showing the board only).
- If a capture cannot be made true (for example Live without people), leave the figure out rather than
  mock one.

## C7. FAQ ("Questions")

- Title "Questions". Two columns on desktop (question list in a Base UI Accordion, full width at
  640px+ in one column of 720px; the title sits left at ≥ 1024). Each question Inter 500 `--t-ui`; the
  answer `--t-ui` `--text-2`. Keep today's five true Q&As (`LandingPage.tsx` line ~60) and re-check each
  number. Chevron Lucide `chevron-down` 16px rotates 180° in 150ms (none under reduced motion).
- Emit `FAQPage` JSON-LD from the same array.

## C8. Closing call

- Centered: title `--t-h1` Newsreader 500 "The first idea takes ten minutes" followed by the stop
  (existing true copy). Line "Pick any subject. Read one lesson. Solve one problem." `Start free`
  (InkButton) and "I have an account" (link).

## C9. Footer

- Four columns: Learn (Courses, Practice, Explore), GATE CSE (Past papers, Notes, Tests), Account (Sign
  in, Create an account), App (Mac, Windows — from `DESKTOP_DOWNLOADS`, hidden on phones).
- Bottom row: the mark (24px, still) · "Made in India" (city only if the owner gives one; ask in
  OWNER-REVIEW) · `© 2026 NexoraGuru` · Light · Dark.
- No "Est." flourish, no mono (research 08 §3).

## C10. States, features, accessibility, build

- **States**: signed in → `/` keeps showing the landing only if the person chooses "Home page" from
  the footer; otherwise `RequireAuth`'s existing redirect to the app home stays as it is today (check
  `App.tsx`). Images failed → the figure frame shows the caption only (no broken icon). Slow network →
  text renders first (fonts with `font-display: swap` + `fontaine` fallback metrics, research 10 §8.7).
- **Performance**: LCP is the headline text (not the image); LCP ≤ 2.0s on the phone profile; CLS ≤
  0.05; JS for `/` ≤ 70KB brotli (the landing is a separate lazy chunk with no app shell).
- **SEO**: title "NexoraGuru — computer science, drawn one line at a time"; description = the deck;
  canonical `https://nexoraguru.in/`; OG from A5 (default card).
- **A11y**: one `<h1>`; sections are `<section aria-labelledby>`; figures are `<figure>` +
  `<figcaption>`; image `alt` describes the frame ("A binary search on a sorted array; low is 4, mid
  is 6, high is 8"); skip link; all links ≥ 24px tall.
- **Build steps**:
  1. Retake stills in the new look with the switch on: extend `scripts/landing/capture.cjs` to log in
     as the scratch owner, set `?ink=1`, set the mode, open each target page, wait for fonts and the
     animation frame (pass `?step=N` to pin the frame), crop to 3:2 or 4:3, write AVIF + WebP for
     dark and light, and print the step caption it captured. Fix the empty GATE/map captures.
  2. Build `pages/landing/LandingInk.tsx` from parts C1–C9; route `/` by `useInk()`.
  3. Delete Tailark-derived `home.css` rules only in the flip (phase 13).
- **Done when**: [ ] every number checked against AGENTS.md and the content (write the check in the PR);
  [ ] stills retaken in both modes and none is black; [ ] axe 0; [ ] dark, light, 360px shots;
  [ ] Lighthouse mobile: LCP ≤ 2.0s, CLS ≤ 0.05; [ ] only one moving thing (the stroke), once.

---

# Part D — System pages, print, certificate

## D1. 404 (`client/src/pages/NotFoundPage.tsx`)

- **Job**: admit the address is wrong and offer the nearest real page in one step.
- **Today** (`d_notfound-xyz.png`): the full member frame and Dock; a 76px bold headline "This page
  wandered off the map."; a binary-search puzzle of route chips with a lavender chip; links to pages that
  no longer exist ("Back to Today", "Browse the Library").
- **Target** (bare frame; when signed in, the slim top row shows only the wordmark and the avatar):

  ```
  NexoraGuru                                           [avatar]
  ─ 18vh ─  560px column
  [mark 48 — drawn still with the line stopping short; the stop where it broke]
  404                                  (--t-sm, --text-3, tnum)
  This page isn't here.                (Newsreader 500 --t-display, ≤ 48 on this page)
  Nothing at /notfound-xyz. It may have moved.   (path in <code>, JetBrains Mono)
  Did you mean
    Binary search · Courses / DSA                → 
    GATE past questions · GATE                   →
  [ Search lessons, problems, GATE…        ]   (ledger SearchInput)
  [Go home]   Report a broken link
  ```
  - "Did you mean": up to 3 entries by edit distance between the path and every route in
    `client/src/routes.ts` plus `lib/lessonSearch.ts` results for the last path segment; each an
    `EntityRow` link. None found → the block is hidden.
  - `Go home` (InkButton) → `/home` when signed in, `/` when not. "Report a broken link" opens the
    existing report flow prefilled with the path and the referrer (signed in) or a `mailto:` to the
    support address from Admin → Site (signed out).
  - The still mark: a new export `markBrokenSvg()` in `traversal.ts` that draws `MARK_N` fully and
    `MARK_G` to 70% of its length (`pathLength=1`, `stroke-dasharray: .7 1`), with the stop at that
    point. Static.
  - Delete the puzzle (owner's "not childish" brief).
- **States**: signed out / signed in; a staff member sees an extra muted line "Staff: this address is
  not in the router and not in `Moved`." Search with no results: "No pages match “xyz”."
- **Server**: unknown non-API paths already return the SPA; make them return **HTTP 404** status with
  the same HTML for crawlers (`res.status(404)` when the path matches no known route prefix list
  exported from `routes.ts` at build time — or keep 200 and add `<meta name="robots" content="noindex">`
  from the client; choose the status route only if a route manifest exists; note it in the PR).
- **Done when**: [ ] axe 0; [ ] shots; [ ] suggestions appear for `/courses/dsa/binary-serch`.

## D2. 500 and unexpected errors

- **Job**: say plainly that the fault is ours, and give a way back.
- **Two layers**:
  1. **In the app** (React error boundary at the route level, `components/sc/route-error.tsx`):
     inside the shell, the main column shows Lucide `triangle-alert` 20px `--text-3`, title
     `Something broke on our side.` (`--t-h2`), line "We've been told. Try again in a moment.",
     `Try again` (InkButton: resets the boundary and refetches), "Go home" link, and "Request id
     7f3a…" with a `CopyButton`. The id is a client-generated UUID sent with the error report
     (existing error logging; check `lib/` for the reporter and add the id to it).
  2. **Static** `client/public/500.html` served by Express when the app bundle fails or a server
     route crashes rendering HTML: same copy, inline CSS for both modes, the mark inline, no script
     needed; `Try again` is `<a href="">`.
- **API errors** never use this page: forms show inline errors (§1.5).

## D3. 503 maintenance (O9)

- **Job**: close the site for a short update without hurting search ranking.
- **Today**: `/api/admin/site/maintenance` stores `{ enabled, message }`; members see a banner; the site
  stays open.
- **Target** (Google [pause a website](https://developers.google.com/search/docs/crawling-indexing/pause-online-business),
  MDN [503](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503)):
  - Maintenance gets a second switch, **Full maintenance**, with a "Back by" time (IST).
  - When on, Express answers every non-staff, non-API, non-`robots.txt` request with **503**,
    `Retry-After: <seconds until back-by, min 120>`, `Cache-Control: no-store`, and
    `client/public/maintenance.html` (static: mark, `NexoraGuru is being updated.`, "Back by 21:30 IST."
    from the setting, "Staff sign in" link to `/auth`). API calls from non-staff get 503 JSON
    `{ ok:false, maintenance:true, backBy }`; the app shows the same page.
  - `/auth`, `/api/user/login`, `/api/passkeys/login/*` stay open so staff can sign in; staff see the
    site with a top banner "Full maintenance is on · Turn off".
- **Tests** (`tests/maintenance.test.js`): 503 + Retry-After for a guest; robots.txt 200; staff 200;
  login still works; turning off restores 200.

## D4. Print styles

- **Job**: a lesson, a note, a GATE solution, a mock result or the shortcut sheet prints like a page
  from a book.
- **Target** (`client/src/styles/print.css`, imported once in `main.tsx`; research 07 §4, 10 §4.11):

  ```css
  @media print {
    @page { margin: 18mm 16mm; }
    @page { @bottom-right { content: counter(page) " / " counter(pages); font: 9pt Inter; } }
    @page { @bottom-left { content: "nexoraguru.in"; font: 9pt Inter; } }
    :root { color-scheme: light; }
    html, body { background: #fff !important; color: #151922 !important; }
    nav, header[data-shell], aside, [data-sidebar], [data-tabbar], button, .no-print { display: none !important; }
    article, .nr-body { font: 11pt/1.55 Newsreader, Georgia, serif; max-width: none; }
    h1, h2, h3 { break-after: avoid; page-break-after: avoid; }
    figure, table, pre, .callout { break-inside: avoid; page-break-inside: avoid; }
    pre, figure { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    a[href^="http"]:not([href*="nexoraguru.in"])::after { content: " (" attr(href) ")"; font-size: 9pt; }
  }
  ```
  - Animations print their current frame plus their caption and a small QR to the live step
    (`?step=N`), generated with the existing QR helper used by `ShareSheet`.
  - A "Print" item in each reader page's ⋯ menu and in ⌘K ("Print this lesson", `⌘P` left to the browser).
  - The printed footer line: "nexoraguru.in/courses/… · printed 16 Dec 2026" via a hidden
    `.print-only` element filled on `beforeprint`.
- **Done when**: [ ] Chrome print preview of a DSA lesson, a GATE note and a mock result: no chrome,
  page numbers, figures not split.

## D5. Certificate

- No earned course or mock completion record exists today (research 07: no certificate code found).
  **Do not build a certificate in this redesign.** If the owner later asks for one, it must be issued
  only for earned completion (the lesson rule: done only when earned), A4 landscape (1:√2), the
  member's name in Newsreader, the mark with the stop as the seal, and a verify URL `/verify/<id>`
  with a QR. Record this in OWNER-REVIEW as "not built; ask if wanted".

---

# Part E — Settings (`/settings/*`) and Appearance

Files today: `client/src/pages/SettingsPage.tsx` (210 lines, one long "book": Part I–IV, Roman numerals,
`settings-book.css`), `components/account/*` (`ProfileForm`, `PictureCard`, `PasswordForm`,
`HandlesForm`, `LinkedAccounts`, `PreferencesForm`, `DangerZone`, `SettingsPrimitives`,
`AvatarChooser`, `AvatarPicker`), `voice/VoiceSettings.tsx`, `voice/teacher/TeacherSettings.tsx`,
`components/layout/DockEditor.tsx`, `pages/ThemeCentrePage.tsx` (138 lines), `components/look/*`,
`theme/look.ts` (Look v6, `LOOK_KEY = 'nexora:look'`), `components/look/LookSync.tsx` (account copy in
`/api/settings` key `ui_look`).

New: `client/src/pages/settings/SettingsLayout.tsx`, one file per page in `pages/settings/`,
`pages/settings/registry.ts` (the search index), `pages/settings/settings.css`.

## E0. The settings frame

- **Job**: every personal setting at its own address, findable by search in one keystroke.
- **Today**: one long scroll with a "Contents" rail; gamer copy ("arena", "players"); mixed save kinds;
  missing pages (notifications, devices, sign-in methods, privacy); harmless Sync/Export inside "Danger
  zone"; the AI button covering Save on phones.
- **Pages and addresses** (structure from Linear's account area,
  [link](https://linear.app/changelog/2024-12-18-personalized-sidebar), and shadcn-admin's settings
  feature, [link](https://github.com/satnaing/shadcn-admin/tree/main/src/features/settings), MIT):

  | Group | Page | Address |
  |---|---|---|
  | Account | Profile | `/settings/profile` |
  | | Account (email, username) | `/settings/account` |
  | | Sign-in and security | `/settings/security` |
  | | Notifications | `/settings/notifications` |
  | | Privacy | `/settings/privacy` |
  | App | Appearance | `/settings/appearance` (also `/theme`, see E7) |
  | | Learning | `/settings/learning` |
  | | Editor | `/settings/editor` |
  | | Voice and Guru | `/settings/voice` |
  | | Judge accounts | `/settings/judges` |
  | | Desktop app | `/settings/desktop` |
  | Data | Your data | `/settings/data` |
  | | Danger zone | `/settings/danger` |

  `/settings` alone opens Profile on desktop and the list on phones. Old `/settings?tab=platform`
  → `/settings/judges`, `tab=prefs` → `/settings/learning`, `tab=danger` → `/settings/danger`,
  `tab=account` → `/settings/profile` (add to `Moved` in `App.tsx`, keeping `#hash`).
- **Layout, desktop ≥ 1024** (inside the member shell):

  ```
  ┌ sidebar ┬─────────────────────────────────────────────────────────────────────┐
  │         │ Settings / Notifications                                (breadcrumb) │
  │         │ ┌ 200px ──────────┐  ┌ 720px ─────────────────────────────────────┐ │
  │         │ │ [Search settings]│  │ Notifications           (--t-h1 Inter 600) │ │
  │         │ │ Account          │  │ Choose what reaches you, and where.        │ │
  │         │ │  Profile         │  │ ─────────────────────────────────────────  │ │
  │         │ │  Account         │  │ Where          │ ┌ solid box ───────────┐  │ │
  │         │ │  Sign-in and sec │  │ summary 240px  │ │ row ··········· [on] │  │ │
  │         │ │ ▸Notifications   │  │                │ │ row ··········· [on] │  │ │
  │         │ │  Privacy         │  │                │ └──────────────────────┘  │ │
  │         │ │ App …            │  │ What           │ ┌──────────────────────┐  │ │
  │         │ │ Data …           │  │                │ │ table of types       │  │ │
  │         │ └──────────────────┘  │                │ └──────────────────────┘  │ │
  └─────────┴───────────────────────┴─────────────────────────────────────────────┘
  ```
  - Settings nav: 200px, sticky at `top: calc(var(--topbar) + 24px)`; group labels `--t-cap` Inter 500
    `--text-3` sentence case; items `--t-sm` 32px tall, radius 8, current = `--surface-2` fill + `--text`
    + the 1.5px ink line on the left ending in the 6px stop (the nav motif). No icons (D21).
  - Content 720px (`small` width class, Supabase); Sections horizontal: 240px summary (title `--t-h4`,
    one line `--t-sm` `--text-2`) + a solid box (`--surface-1`, `--shadow-1` in light, radius 8); rows
    inside separated by hairlines; row = title + description left, control right
    (shadcn `Field orientation="responsive"`).
- **Tablet**: nav becomes a 200px column still; content fluid.
- **Phone 360–430**: the first screen is the list (grouped, each row 48px with a chevron), like iOS
  Settings; tapping opens the page with a back link "‹ Settings"; Sections stack (summary above the box);
  controls go full width under their label when wider than 50% of the row.

  ```
  phone
  ┌ ‹ Settings ─────────────── ┐
  │ Notifications              │
  │ Choose what reaches you…   │
  │ Where                      │
  │ ┌────────────────────────┐ │
  │ │ On this site      [on] │ │
  │ │ Push to this device [ ]│ │
  │ │ Email digest  Off ▾    │ │
  │ └────────────────────────┘ │
  └────────────────────────────┘
  ```
- **Settings search** (Raycast's "search across … settings",
  [0.59](https://www.raycast.com/changelog/macos/0-59.md)):
  - `pages/settings/registry.ts` lists every row once: `{ id, page, title, keywords: string[], hi?: string[] }`.
    Each row's DOM element has `id={row.id}`.
  - The search field at the top of the nav (`/` focuses it while on a settings page; ⌘F is left to the
    browser) filters a result list in place of the nav; Enter opens the page and scrolls to the row
    (`scroll-margin-top`), outlining it with a 2px `--link` ring for 1.5s.
  - The same entries register in ⌘K through `useVoiceAction` as "Settings: <title>" (voice: "settings
    kholo notifications").
- **Features (whole area)**: deep link to any row (`/settings/notifications#push`); optimistic
  switches with "Saved"; Undo for the two reversible destructive actions (sign out a device, unlink a
  judge) via a 6s toast; `g s` opens Settings; `Esc` in the search clears it; remembered last page on
  this device (localStorage) for `/settings` on desktop.
- **States**: each Section loads alone with a skeleton of its rows; an error shows inside that box
  ("Couldn't load your notifications · Try again"); signed out → `/auth?next=/settings/...`.
- **Motion**: page change uses the shell's 160ms fade of the main column (D19); "Saved" fades in 150ms,
  out 110ms; nothing else.
- **A11y**: nav is `<nav aria-label="Settings">` with `aria-current="page"`; each Section is a
  `<section aria-labelledby>`; the search announces "5 settings found"; every switch has a visible
  label tied by `htmlFor`.
- **Build steps**:
  1. `npx shadcn@latest add field item switch select radio-group separator skeleton` (Base UI style);
     build `components/sc/settings/{Section,Row,EntityRow,Note,DangerZone,StatusDot}.tsx`.
  2. `SettingsLayout.tsx` with `<Outlet/>`; routes `/settings/:page` in `App.tsx` behind `useInk()`.
  3. Move each old form into its page (keep their API calls), restyle with the kit, fix copy.
  4. Delete `settings-book.css` and the Roman numerals in the flip.
- **Done when**: [ ] every page passes axe; [ ] dark, light, 360px shots of each page; [ ] every old
  `?tab=` link lands on the right page; [ ] search finds "push", "passkey", "font size", "daily goal",
  "delete account"; [ ] no floating button covers a Save.

## E1. Profile (`/settings/profile`)

- **Sections**:
  - **Picture**: avatar 96 (A8) · `Upload photo` (secondary button; accepts JPEG/PNG/WebP ≤ 2MB; crop to
    square in a dialog with `react-easy-crop` — MIT, check at install — or a plain centre crop if the
    owner prefers no new dependency) · `Remove photo` (text button, Undo toast). Saves at once.
  - **About you** (explicit save, "Save profile"): Display name (≤ 50), Bio (≤ 280 with a muted
    "67 of 280" counter, Inter `tnum`), Links (up to 3 URLs, each validated). Username is on the Account
    page.
  - Preview link: "See your public profile ↗" (`/u/<username>` or the real profile route — check `App.tsx`).
- **API**: `PUT /api/profiles/me` (used by `WelcomePage.tsx`), `POST /api/user/avatar`, plus the
  existing profile routes used by `ProfileForm` — reuse them; no server change.
- **Copy**: no "Tell the arena who you are".

## E2. Account (`/settings/account`)

- **Sections**:
  - **Email**: the address, a status ("● Verified" / "● Not verified" — only if verification exists;
    otherwise no status), `Change email…` opening a sheet that asks for the new address and the current
    password (explicit save).
  - **Username**: field with live availability (B2), helper "Changing it breaks old links to your
    profile." Explicit save "Change username" with a confirm dialog listing what changes. Uses the
    existing `PUT` in `auth.js` (line ~405) that already handles renames.
- **States**: username taken → under the field; rename success → "Saved. Your profile is now at
  /u/asha_cs."

## E3. Sign-in and security (`/settings/security`)

- **Job**: see and control every way into the account.
- **Sections**:
  1. **Password**: row "Password · Last changed 3 months ago" (only if the date is stored; else no date)
     · `Change password…` → sheet with Current password (`current-password`), New password
     (`new-password`, rule text), `Save password`. Accounts created through Google/GitHub with no
     password show `Set a password…` instead (no current-password field).
  2. **Passkeys** (B6): list of `EntityRow`s — key icon, name (inline rename on click/Enter, Esc
     cancels), "Created 12 Dec 2026 · Last used 2 h ago", ⋯ (Rename, Remove…). Section action
     `Add a passkey`. Empty: "No passkeys yet. Sign in with your fingerprint, face or screen lock
     instead of a password." Inside the desktop app: the Note from B6.
  3. **Connected sign-in**: Google and GitHub rows: "Connected as asha@example.com · Disconnect…" or
     `Connect`. GitHub `Connect` uses the existing `/auth/github/link` flow; a Google link flow is new
     (`/auth/google/link`, mirror the GitHub one in `src/server.js`; tested). Disconnect is refused if it
     would leave no way in ("Add a password or passkey first.").
     **Server built** (`src/identities.js`, `src/routes/identities.js`): `GET /api/account/identities`
     (`identities`, `ways`, `available`), `DELETE /api/account/identities/:provider`, and
     `/auth/google/link`, which returns through the already registered `/auth/google/callback` with
     its own state (no change in Google's console). Connecting GitHub in Platforms also lets it sign in.
     Tests: `tests/identities.test.js`.
  4. **Devices** (sessions; GitHub [sessions](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/viewing-and-managing-your-sessions)):
     a list: device and browser ("Chrome on Windows"), place (country from the IP at sign-in, if the
     server has a free lookup — else none), "Active now" / "Last active 2 days ago", "This device" tag
     in text. Each other row: `Sign out` (Undo is not possible here: confirm in a small dialog "Sign out
     Chrome on Windows?"). Section action `Sign out of other devices…`.
  5. **Recent security activity**: the last 10 events for this member (sign-ins, password changes,
     passkeys added/removed, devices signed out) from the audit log, read-only.
- **Data and API (new)**:
  - On every sign-in (password, passkey, OAuth, app pass), store in the session: `ua` (parsed to
    browser/OS with a tiny in-house parser — no new dependency), `created`, `lastSeen` (touched at most
    once a minute by middleware), `sid_hash` (SHA-256 of the session id, never the id itself).
  - `GET /api/me/sessions` → `[{ id: sid_hash, browser, os, created, lastSeen, current }]` (reads the
    `sessions` table with `json_extract(sess,'$.user.username') = ?`, the same pattern the reset route
    uses).
  - `DELETE /api/me/sessions/:id` and `POST /api/me/sessions/signout-others`.
  - `GET /api/me/security-events` (filters the audit log by `target = username`; add member-visible
    events for the actions above).
  - Tests `tests/sessions.test.js`: a member sees only their sessions; cannot delete another member's;
    signout-others keeps the current one; ids are hashes.

## E4. Notifications (`/settings/notifications`)

- **Job**: choose what reaches you and where (Linear's model,
  [link](https://linear.app/docs/notifications)).
- **Sections**:
  1. **Where**: rows "On this site" (always on; muted text "Always on"), "Push to this device"
     (switch), "Email summary" (select Off / Daily — Off by default; Daily needs email set up on the
     site, else the row is disabled with "Email isn't set up on this site yet.").
     - Push switch asks the browser **only when switched on** (web.dev "double permission",
       [link](https://web.dev/articles/push-notifications-permissions-ux)); uses `lib/push.ts` and
       `/api/push/subscribe` / `unsubscribe`.
     - Blocked in the browser → Note "Your browser blocks notifications from NexoraGuru. Allow them in
       the site settings (the icon left of the address), then turn this on."
     - iPhone/iPad not installed → Note "On iPhone and iPad, add NexoraGuru to your Home Screen to get
       alerts." (Share → Add to Home Screen).
  2. **What**: a table, rows = types, columns = Site / Push / Email (checkboxes, explicit save "Save
     notification choices"):
     Messages · Mentions and replies · Calls · Live lectures you follow · GATE daily question · Review
     due · Announcements · Friend requests. Calls and messages default on for push; all email off.
  3. **Quiet hours**: switch + from/to time selects (default 22:00–07:00, the device's time zone saved
     with it); helper "Calls from friends still ring." (research 10 §7).
  4. **Sounds**: "Message chime" (on), "Ringtone" (on) — existing sounds; "Interface sounds" lives on
     Learning (E8).
- **Data and API**: stored as `/api/settings` keys (`notify_<type>_<channel>`, `quiet_from`,
  `quiet_to`, `quiet_tz`, `digest`); `src/push.js` checks them before sending (new; tested in
  `tests/push.test.js`: a muted type is not pushed; quiet hours suppress except friend calls).
  The daily summary email is **Should**: a server job in `src/` that runs hourly, sends to members whose
  local hour matches, through `sendEmail`; template `Digest` (A6); never code or answers; tested with a
  fake clock.

## E5. Privacy (`/settings/privacy`)

- Rows (save at once): Profile visible to — Everyone / Signed-in members / Friends (segmented);
  Who can message you — Everyone / Friends; Show when I'm online (switch); Show me on leaderboards
  (switch); Show XP and level on my profile (switch; D26); New handwritten solutions are — Private /
  Shared (segmented; AGENTS.md: private until shared).
- **Server**: some of these exist as settings (check `src/routes/social.js` and `gate-me.js` for
  presence and leaderboard flags); new ones are `/api/settings` keys enforced where the data is served
  (profile route, messages send, presence, leaderboard queries). Each enforcement gets a test.
- Only build the rows the server can honour; a row that is stored but not enforced is not allowed.
- **Built on the server (S6f, `src/member-privacy.js`)**: `show_online` (search, friends, chats,
  profile cards and the live "online" signal read as offline), `show_on_boards` (site boards; the GATE
  boards are C3's ask in `LANES.md` §4) and `hand_default` (`private`/`public` for new handwritten
  solutions), each `"1"`/`"0"` or as named, defaults in `PRIVACY_DEFAULTS`. Already enforced elsewhere:
  who can message you (`GET/PUT /api/chat/settings`, `who`), Private profile (`PUT /api/profile/privacy`)
  and the points line (`showPoints`). Tests: `tests/member-privacy.test.js`, `tests/leaderboard-metrics.test.js`.

## E6. Appearance (`/settings/appearance`, also `/theme`) — D39

- **Job**: Light or Dark, and the few comfort settings people need. The whole page fits one screen.
- **Today** (`d_theme.png`): about 25 controls — mode, two tones per mode, eight materials per mode
  with strength, accent, ink, three fonts, corners, drawings, seven Dock options, Reset, a preview card.
- **Target** (Linear: theme, font size, underlined links, [link](https://linear.app/docs/account-preferences);
  Raycast: interface size, [link](https://manual.raycast.com/settings.md)):

  ```
  Appearance
  How NexoraGuru looks on this account.
  ┌──────────────────────────┐ ┌──────────────────────────┐
  │  live 0.25-scale preview │ │  live 0.25-scale preview │
  │  of the home page, dark  │ │  of the home page, light │
  └──────────────────────────┘ └──────────────────────────┘
   ◉ Dark                        ○ Light
  ─────────────────────────────────────────────
  Text size            [ Small | Default | Large ]
  Reading font         [ Book | Plain ]   Book: Newsreader · Plain: Inter
  Reduce motion        [ System | On ]
  Underline links      [switch]
  ```
  - Mode cards: a `role="radiogroup"`; each card is a real miniature rendered from a static snapshot
    component (`components/look/MiniHome.tsx`, which renders the home page's header and two rows with the
    real tokens under a forced `data-theme`, scaled with `transform: scale(.25)` inside a fixed box;
    `inert` and `aria-hidden`). Selected card: 2px `--link` ring + "Dark" label with the stop after it.
  - Text size: Small 15 / Default 16 / Large 18 px root UI size (`--t-ui`); the reading size follows
    by the same ratio.
  - Reading font: Book (Newsreader, default) / Plain (Inter) — D7.
  - Reduce motion: System (follows `prefers-reduced-motion`) / On (forces it; sets
    `data-motion="reduce"` that every motion rule also honours).
  - Underline links: adds `text-decoration: underline` to `--link` text everywhere.
  - Everything saves at once (no Save, no Reset). Code font and size live in Editor (E9).
- **Migration (Look v6 → v7)** in `theme/look.ts` (O8):
  - New shape: `{ v: 7, mode: 'dark'|'light', textSize: 'sm'|'md'|'lg', readFont: 'book'|'plain', motion: 'system'|'reduce', underline: boolean }`.
  - `sanitizeLook()` accepts v6 (and older, through its current paths) and maps: mode from the current
    appearance; `textSize` from v6 `textSize` (map its ids to sm/md/lg; unknown → md); `readFont` =
    `plain` when v6 `readFont` is a sans id from `READ_FACES`, else `book`; everything else dropped.
  - `LookSync` keeps the same `ui_look` key; it writes v7 after the first load.
  - Delete in the flip: `components/look/{MaterialChoice,MaterialPicker,ToneChoice,FineTuneSection,MakeItYours,LookPopover,sceneArt,themeLook}.tsx` and CSS, `theme/material.ts`, `materialLayers.ts`, `tone.ts`, `client/scripts/ui/box-textures.mjs` (D14).
  - Tests: extend `tests/theme-contrast.test.js` (rewritten in phase 1) and add `tests/look-migration.test.js`
    with real v5 and v6 saved looks (one per old option) → the expected v7.
- **States**: saving fails → the control reverts with "Couldn't save · Try again"; signed out (the
  page is reachable from the landing's mode switch only as Light/Dark) → saved in localStorage only.
- **A11y**: preview cards have visible labels; segmented controls are `role="radiogroup"` with arrow
  keys; the switch has its label.
- **Done when**: [ ] the page fits 1440×900 without scrolling; [ ] old looks migrate (tests); [ ]
  `/theme` opens it; [ ] dark/light/360 shots.

## E7. `/theme` address

- Keep `/theme` working (AGENTS.md names it): it renders `SettingsLayout` with Appearance selected.
  Canonical link tag points to `/settings/appearance`.

## E8. Learning (`/settings/learning`)

- **Sections** (save at once unless noted):
  - **Goals**: Daily goal — segmented 1 · 2 · 3 · 5 · 8 · 10 (lessons or problems, as today's
    `PreferencesForm` defines it; no "Steady climb." label); GATE paper — CSE / DA; First day of the week
    — Monday / Sunday.
  - **Keyboard**: "Single-key shortcuts" switch (on; GitHub's pattern,
    [link](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)); "See all shortcuts"
    opens the `?` sheet.
  - **Sound and touch**: "Interface sounds" (off; the five-sound set from research 10 §9.1),
    "Vibration on Android" (off; shown only where `navigator.vibrate` exists).
- **Data**: `/api/settings` keys; the shortcut handler reads `single_keys`.

## E9. Editor (`/settings/editor`)

- Rows (save at once; all are custom selects or switches): Default language (the judge's list) · Font
  size (12–20) · Tab size (2/4/8) · Word wrap · Minimap · Bracket colours (D30 keeps code colours to at
  most 4; "Bracket colours" stays as a choice but uses greys when on — check with the code theme owner
  of file 04) · Code font size in solutions.
- A live 6-line preview of code in the Nexora Ink code theme under the Section (Monaco on desktop,
  CodeMirror on phones, D31; lazy-loaded only on this page).

## E10. Voice and Guru (`/settings/voice`)

- Moves `voice/VoiceSettings.tsx` and `voice/teacher/TeacherSettings.tsx` into Sections:
  - **Voice** (radio cards): Best available · Natural Indian voice · Kokoro on this device (with
    "Download 90–330 MB…", a progress line while downloading, Cancel) · This device's voice. `Try the
    voice` button plays a fixed sentence.
  - **Guru on this device** (Settings → Voice per AGENTS.md): S/M/L by GPU (`voice/brain/tiers.ts`);
    a Note when WebGPU is missing: "This browser can't use the graphics chip, so Guru runs on our server."
  - **Bharat Code Speech**: its consent, as its own Section, with the 18+/guardian checkbox and the exact
    terms text (keep the existing words).
  - **Teacher** only when `TEACHER_LIVE` (D44 keeps it off until lip-sync is exact).

## E11. Judge accounts (`/settings/judges`, was "Platforms")

- **Job**: link Codeforces, CodeChef, AtCoder, LeetCode and SPOJ handles so solves sync.
- **Target**: one `EntityRow` per judge: monochrome logo (Simple Icons, CC0) 20px, name, state —
  "Not linked" / "@tourist · 1,240 solved · synced 2 h ago" / "Verifying: submit the code to …";
  action `Link…` opens a sheet with the verify steps (the existing `/api/accounts/:platform/start` and
  `/check` flow) and a `CopyButton` for the code; ⋯ Sync now (`/import`), Unlink… (`DELETE
  /api/accounts/:platform`, Undo toast 6s then the call).
- The GitHub row is hidden until the owner sets the OAuth app (no admin text shown to members).
- Solver handles and languages (`HandlesForm`) become a Section "Handles the solver uses" below.

## E12. Desktop app (`/settings/desktop`) and the `/download` page

- **In the app** (`inDesktopApp()`): rows — Version "1.0.0" + `Check for updates` (uses the bridge's
  `/__nexora-app/version`), "Open NexoraGuru links in the app" (switch, if the bridge supports it; else
  omit), "Start when I sign in to my computer" (switch, only if Tauri's autostart plugin is added —
  `tauri-plugin-autostart`, MIT/Apache-2.0; else omit), "Show unread count on the app icon" (switch).
- **In a browser**: the page shows the `/download` content.
- **`/download`** (members and visitors; Linear's download page, [link](https://linear.app/download)):
  title "Get the app", one line "NexoraGuru for Mac and Windows. It updates itself.", two cards (the
  visitor's OS first and marked with the primary button; the other with a secondary button): version,
  size, minimum OS ("macOS 11 or later" — from `tauri.conf.json` `minimumSystemVersion`; Windows 10 or
  later — check), "Updates itself". A third line: "Or keep using the site in your browser." Data from
  `lib/desktopApp.ts` and the `desktop` GitHub release (read the latest release's asset sizes at build
  time or show no size).

## E13. Your data (`/settings/data`)

- Rows: `Download my data` — a JSON file with profile, settings, progress, bookmarks, submissions
  (today `DangerZone` builds an export client-side from `/api/stats` and `/api/bookmarks`; keep that
  path, add submissions and settings, name the file `nexoraguru-<username>-<yyyy-mm-dd>.json`);
  `Sync solved problems from judges` (`POST /api/sync-solved`, result line "Synced 12 of 340.").

## E14. Danger zone (`/settings/danger`)

- Last page, its own address; not a red box (space separates it; Primer).
- Rows:
  - `Reset all progress…` — neutral button with `--err` text. Dialog: what is erased (lessons, solves,
    review queue, GATE answers), "Download your data first" link, then a typed confirmation `reset my
    progress`; confirm button "Reset all progress" in the danger style. Uses `POST /api/reset-progress`.
  - `Delete account…` — **new server work** (no endpoint today): two steps like GitHub's repo delete
    ([link](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)):
    consequences list → type your username → `Delete account`. Server: `DELETE /api/me` (password or a
    sign-in within 10 minutes required), removes personal data across stores without a statement
    touching two stores (`docs/ops/DATA_SPLIT.md`), keeps anonymised content where others depend on it
    (posts become "deleted member"), signs out everywhere, audit-logs. **Owner** decides retention; ask
    before building (record in OWNER-REVIEW). Tests: data gone, sessions gone, other members' threads intact.

---

# Part F — The admin console (`/admin/*`), its own frame (D40)

Files today: `client/src/pages/AdminPage.tsx` (179 lines; `SECTIONS` list; `?section=` and `?user=`
in the URL), `components/admin/console/AdminShell.tsx` + `console.css` (grouped sidebar after Shadcn
Admin, ⌘K jump, `[` fold, phone sheet), `components/admin/*Section.tsx`, `UserDrawer.tsx`, `kit.tsx`
(`Panel`, mono `Chip`, `Failed`), `desk.css`, `ai.css`, `staff.css`, `sitemap.css`, `author.css`,
`AdminRoute.tsx`; `pages/AuthorProblemPage.tsx` (`/admin/problems/:id`). Server: `src/routes/admin.js`,
`src/routes/sources.js`, `src/live/config.js`, `src/voice/stt.js`, `src/ai/settings.js`.

Starter references (all MIT, licences checked in research 17 §5): satnaing/shadcn-admin (shell,
users, settings, errors), shadcn `sidebar-07` (collapse to icons), openstatus data-table-filters
(filterable tables with URL state and a row sheet), Dice UI Action Bar (bulk bar, Base UI), Tremor
Tracker (tremor-blocks, MIT; health strips), `@number-flow/react` 0.6.2 (MIT; changing numbers),
Recharts (installed, MIT; D42 greys).

## F0. The console frame

- **Job**: a calm place for staff to run the site, with nothing from the member app in the way.
- **Today** (`d_admin_section_users.png`): the console sits **inside** the member frame — the member top
  bar (8 icons and the problem search), the member breadcrumb "Account › Admin", the Dock and the floating
  AI button all show; the Dock covers content on most sections. The sidebar is a frosted slab with its
  own shadow; at 900px tall the "System" group is cut to a dot (Server health and Audit log can't be
  seen). "Public" pill repeated on every page. "View as member" is a slab button.
- **Target layout, desktop ≥ 1024**:

  ```
  ┌ 240px sidebar (--surface-1 dark / --bg light) ┬ 48px top row ───────────────────────────────┐
  │ [mark] Admin            ● Public              │ Admin / People / Users     Find ⌘K [bell]3 (A) │
  │ [Find…                  ⌘K]                   ├────────────────────────────────────────────┤
  │ Overview                                      │ Users                       [Invite member] │
  │   Dashboard                                   │ 1 sentence, --text-2, ≤ 90 characters        │
  │ People                                        │ tabs (optional)                              │
  │ ▸ Users                                       │ ──────────────────────────────────────────── │
  │   Staff access                                │ content in its width class:                  │
  │   Moderation                3                 │   small 720 · default 1080 · full            │
  │ Content                                       │                                              │
  │   Problem sources                             │                                              │
  │   Authored problems                           │                                              │
  │   Announcements                               │                                              │
  │ Site                                          │                                              │
  │   Settings · Site map · Live · Code runners   │                                              │
  │ AI                                            │                                              │
  │   AI models · Voice recognition               │                                              │
  │ System                                        │                                              │
  │   Server health · Audit log                   │                                              │
  │ ───────────────                               │                                              │
  │ (A) @owner · Owner                            │                                              │
  │ ← Back to NexoraGuru                          │                                              │
  └───────────────────────────────────────────────┴──────────────────────────────────────────────┘
  ```
  - **Sidebar**: flat, no shadow, no blur; in dark `--surface-1` against the `--bg` content (a notch
    dimmer is Linear's rule; here the content is darker, so the sidebar sits one step lighter — keep
    the step, not a line); in light `--bg` with a 1px `--hair` right edge (a separator line between
    areas is allowed). 240px wide; header 48px; items 32px tall (`--t-sm` Inter 500), group labels
    `--t-cap` `--text-3`, 16px above each group. Current item: `--surface-2` fill, `--text`, the 1.5px
    ink line on the left ending in the stop. Counts (Moderation open reports) right-aligned, `tnum`,
    `--text-2`, no pill.
  - **Never cut off**: header, Find row and footer are fixed; the groups area is the only scroller
    (`overflow-y: auto; overscroll-behavior: contain`). At 900px tall every item fits (15 items × 32 +
    6 labels × 32 = 672px + 48 + 44 + 96 = 860px); below that it scrolls, and the current item is
    scrolled into view inside the list on load (`scrollIntoView({ block: 'nearest' })` on the list
    element only).
  - **Site status** in the sidebar header: `StatusDot` + "Public" / "Private" / "Maintenance" →
    links to Admin → Settings → General. Removed from every page header.
  - **Fold**: `[` or the fold button folds to a 56px icon rail (shadcn `sidebar-07`); hovering the rail
    for 300ms peeks the full sidebar over the content (Clerk); remembered per device
    (localStorage `nexora:admin:sidebar`). Icons: Lucide through `<Icon>` at 20px, `--text-2`; only in
    the rail and beside items when expanded (admin is a tool; icons help scanning — the one place they
    stay beside labels).
  - **Top row** 48px: breadcrumb (Admin / Group / Section / record), spacer, `Find ⌘K` (a button that
    opens the admin palette), a bell with the open-report count (to Moderation), the avatar menu
    (Profile, Back to NexoraGuru, Sign out). No member icons, no Ask, no mic.
  - **Back to NexoraGuru**: a plain link in the sidebar footer (replaces "View as member").
- **Tablet 640–1023**: sidebar folded to the rail by default.
- **Phone**: the sidebar is a Base UI Drawer from ☰ in the top row; a bottom bar (56px) with four items:
  Dashboard, Users, Moderation, More (opens the drawer). Tables become entity lists (F2).

  ```
  phone
  ┌ ☰  Users                   (A) ┐
  │ [Search members…]   [Filter]   │
  │ (A) Asha Rao        ● Active ⋯ │
  │     @asha · joined 2 Dec       │
  │ ...                            │
  ├────────────────────────────────┤
  │ Dashboard  Users  Moderation  More │
  └────────────────────────────────┘
  ```
- **Addresses** (O11): `/admin` → Dashboard; `/admin/<section>` for each; records as
  `/admin/users/<username>` (the sheet), `/admin/moderation/<reportId>`, `/admin/audit/<eventId>`,
  `/admin/problems/<id>` (exists). Filters and sort are query parameters. Old `/admin?section=x&user=y`
  redirects to `/admin/x/y` (a small effect in `AdminPage.tsx`, keeping other params).
- **Admin ⌘K** (`Find`): sections, then records (users by name/@username via `/api/admin/users?q=`,
  rooms by code), then actions ("Turn on maintenance", "Send reset link to…", "Export users CSV") with
  their shortcuts; `g d` Dashboard, `g u` Users, `g m` Moderation, `g a` Audit.
- **Permission**: a section the staff member can't see is not listed; opening its address gives a
  full-page Empty: "You don't have access to this section." + "Back to Dashboard". Read-only access
  (`view` level) shows every control disabled with a top Note "You can view this section. Ask the owner
  to change it." (levels come from `me.sections`, as today).
- **Routing**: move `/admin/*` out of the member layout route in `App.tsx` so the member shell does not
  render (today line ~288 sits inside it); `AdminRoute` keeps its guard.
- **Motion**: fold 220ms `--ease-move` (width of the sidebar; content reflows once — use a CSS grid
  column transition); peek 150ms; reduced motion: instant.
- **A11y**: `<nav aria-label="Admin">`; `aria-current="page"`; the rail items have tooltips and
  `aria-label`s; the fold button `aria-expanded`; skip link to `<main>`.
- **Build steps**:
  1. Start from shadcn-admin's layout (`src/components/layout` in satnaing/shadcn-admin, MIT): copy the
     sidebar and header structure into `components/admin/console/ink/` and adapt to tokens; or
     `npx shadcn@latest add sidebar` (Base UI build) and compose `sidebar-07`.
  2. Replace `AdminShell` behind `useInk()`; one `SECTIONS` list stays the single source (add `group`
     ids: overview, people, content, site, ai, system; rename "Add a problem" → "Authored problems",
     "Site" → "Settings", "Platform" group → "Site", "AI & voice" → "AI", "General" → "Overview").
  3. Add `components/admin/console/AdminTabBar.tsx` (phone).
  4. Replace `kit.tsx` `Panel` and the mono `Chip` with the §1.4 kit; delete `Chip` in the flip.
- **Done when**: [ ] no member chrome on any `/admin` page; [ ] every sidebar item visible at 1440×900
  and reachable by scroll at 1440×700; [ ] old `?section=` links redirect; [ ] axe 0; [ ] shots of every
  section dark, light, 360px.

## F1. Page template inside the console (applies to F2–F16)

```
Title (--t-h1 Inter 600)                                  [Primary action] (max one)
One sentence, --text-2, ≤ 90 characters
Tabs (underline, optional; in the URL as ?tab=)
──────────────────────────────────────────────
Content (width class)
```
- Width classes: `small` 720 (Settings, AI, Voice, Staff, System), `default` 1080 (Dashboard, Sources,
  Live, Runners, Authored, Moderation, Announcements), `full` (Users, Audit, Site map) — Supabase
  ([layout](https://supabase.com/design-system/docs/ui-patterns/layout)).
- The long "blurb" texts in `SECTIONS` are cut to one sentence each (exact sentences below).
- Status language: `StatusDot` (6px dot) + sentence-case text `--t-sm` `--text-2`: `● Working`,
  `● Not set up`, `● Off`, `● Never synced`, `● Error: key refused`. Dot colours: `--text-3` neutral/off,
  `--ok` working, `--warn` needs attention, `--err` failing. No outlines, no mono, no fills; roles are
  plain text.
- One primary button per page, in the header. Section actions are secondary buttons.

## F2. Dashboard (`/admin`, OverviewSection)

- **Job**: answer "Is NexoraGuru healthy and growing, and does anything need me?" (Grafana
  [best practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/)).
- **Today**: four separate stat cards with meaningless "– new"/"– 0%" chips on day one; two thin charts
  with mono axes; "Site health" as boxes in a box; the database budget hidden at the bottom.
- **Target**:
  1. **Needs you** line (only when non-zero): "3 reports waiting · 1 runner failing · Email key refused"
     — each a link. Otherwise one muted line "Nothing needs you."
  2. **Stat strip** (one solid strip, hairline dividers): Members · Active today · Code judged (30 d) ·
     GATE answers (30 d). Value in `--t-h2` `tnum` via NumberFlow; delta in text "+12 vs previous 30
     days", hidden when there is no previous period.
  3. **One chart**: sign-ups and active members (area, Recharts), both in ink at 100% and 40% opacity,
     the "now" point marked with `--link`; segmented 30 d · 90 d · 12 m (in the URL `?range=`). A table
     view toggle for screen readers ("Show as table").
  4. **Two columns**: Recent sign-ups (5 `EntityRow`s, "All users →") · Budgets (database rows read and
     written, Live GB, AI tokens today, voice minutes: each a row with a 4px meter in `--text-2` on
     `--surface-2` and "2.8 M of 500 M · 1%", turning `--warn` at 80% with the word "High").
  5. **Speed** (from F15): the p75 INP/LCP/CLS of real users this week, three numbers, link to System.
- **States**: day one → flat baseline and Note "Charts fill in after a few days of activity."; a failed
  tile → "Couldn't load · Try again" in that tile only; loading → skeleton of strip and chart.
- **API**: `GET /api/admin/overview`, `GET /api/admin/db-stats?top=6`; Speed from the new vitals
  endpoint (F15). No other server change.
- **Phone**: strip 2×2; chart full width; lists stacked.

## F3. Users (`/admin/users`, UsersSection + UserDrawer)

- **Job**: find any member fast, act on one or many, and see their history.
- **Today**: five selects in a bordered toolbar (one truncated, "Joined any t…"); "1 user" loose;
  "Export CSV" as a quiet link; a crown emoji, a cartoon avatar, mono outlined "Owner"/"Online" chips and
  a presence dot that repeats "Online"; on phones the table is cut at Role. The drawer stacks 13 sections.
- **Toolbar** (one line): search "Search name, username or email…" (`/` focuses) · `+ Filter` (press `f`):
  Linear-style filter chips ("Role is Admin", "Status is either of Suspended, Banned", "Joined before
  1 Dec", "Last seen in the last 7 days"; operator and value each clickable —
  [Linear filters](https://linear.app/docs/filters)) · right: `View` (column visibility; density 36/44px)
  · ⋯ (Export CSV…). Everything in the URL (`?q=&role=&status=&joined=&seen=&sort=`).
  Source: openstatus data-table-filters (MIT) on TanStack Table (installed, MIT).
- **Columns**: checkbox · Member (avatar 24, name, @username; email `--text-3` below) · Role (text) ·
  Status (`StatusDot` + Active / Online now / Suspended / Banned) · Joined · Last seen (relative under 7
  days, "14 Mar 2026" after — [Geist table](https://vercel.com/geist/table)) · ⋯. Unknown values blank
  with an `sr-only` "none". Sort by any column header (`aria-sort`).
- **Selection** (Linear: `x`, shift-click range): "3 of 120 selected" and a floating action bar at the
  bottom (Dice UI Action Bar, MIT, `role="toolbar"`): Verify · Suspend… · Send reset link · Export · ✕.
  Each action calls the same per-user endpoint per row (guards and audit still apply, as today),
  optimistic per row with rollback per row; a summary line after "Suspended 3. 1 failed: @x (owner)."
- **Row click / Enter**: opens the **user sheet** at `/admin/users/<username>` (right, 560px; full
  screen on phones; Base UI Drawer).
  - Header: avatar 48, name, @username, email + `CopyButton`, role text, status. Actions: `Send reset
    link` (secondary) and ⋯ (Verify, Early access, Reset picture, Sign out of all devices).
  - Tabs: **Overview** (stat strip: solved, GATE answered, active days, last seen; a 12-week activity
    row in ink; bio; joined) · **Permissions** (role select; permission table with three states per
    permission — Role default / Granted / Revoked — as segmented controls) · **Activity** (recent
    submissions as EntityRows) · **Sessions** (device, browser, last active, Sign out; uses E3's data) ·
    **History** (admin actions on this member, warn/ban timeline, staff notes with an "Add note" field).
  - Danger zone at the end of Overview: Warn… (reason), Suspend… (reason, until date; offered first as
    the reversible choice), Ban… (reason), Delete… (typed username; only when E14's delete exists).
- **Reset link dialog**: if email is set up, "Email it to @asha" (primary) and "Copy a link instead";
  otherwise "Copy link (works 24 hours)" with a read-only JetBrains Mono field + `CopyButton` and the
  line "Their other devices are signed out when they use it." (`POST /api/admin/users/:username/reset-link`).
- **CSV export dialog**: "Export 120 members as CSV. Includes username, name, email, role, verified,
  joined, last seen. This export is recorded in the audit log." With a filter on: radio "Only the 12
  filtered" / "All 120". `GET /api/admin/export/users` gains the same filter query params (tested:
  filtered export returns only matching rows; formulas still defused).
- **Keyboard**: `j/k` move, `x` select, `Shift+x` range, `Enter` open, `Esc` close sheet / clear
  selection, `f` filter, `/` search, `e` export.
- **States**: loading 10 skeleton rows; no results "No members match “ravi”" + Clear filters; > 200 rows
  virtualised (`@tanstack/react-virtual`, installed); a bulk action partly failing (per-row rollback).
- **Phone**: an entity list (avatar, name, one meta line, status dot, ⋯); filters in a bottom sheet.

## F4. Staff access (`/admin/staff`)

- **Today**: an explainer box, a "Give someone access" box with a full-width field and outlined button,
  an "Owner 1" group with a mono badge and a lone "+".
- **Target**: sentence "The server checks every request; a hidden section stays shut even by address."
  Header action `Add staff member` → dialog: member combobox (search), role, sections. Table: member ·
  role · access ("All sections" / "6 of 15 sections") · last admin action · ⋯ (Edit access, Remove from
  staff…). Edit access → sheet with the matrix: rows = sections grouped like the sidebar; columns None /
  View / Change (segmented); "Use role default" link per row. Your own row is read-only with "You".
  Empty: "Only you have staff access." + `Add staff member`.
- **API**: `/api/admin/staff-access`, `/:username`, `/:username/title`, `/:username/top` (existing).

## F5. Moderation (`/admin/moderation`)

- **Today**: tabs over a big boxed empty state with an icon tile.
- **Target** (Discourse's review queue, [link](https://meta.discourse.org/t/a-new-review-queue-layout-with-all-new-features/388194/?tl=en)):
  list (420px) + detail; filters Status (Open default) · Kind (Post, Comment, Message, Profile) · Reason,
  as chips in the URL. List row: kind · two-line excerpt · "Reported by 3" · reason · age. Detail: the
  content quoted in a reader block with the message before it for context; Insights (times reported,
  author joined, prior reports, prior actions); staff Notes; actions with explicit labels:
  **Remove content**, **Keep content (dismiss report)**, **Warn author…**, **Suspend author…**.
- **Keyboard**: `j/k`, `r` remove, `d` dismiss; each has a 6s Undo toast (the call is sent when the
  toast ends; `POST /api/admin/reports/:id/resolve`, `/api/admin/content/remove|restore`).
- **States**: cleared → "Nothing to review." + "Last report resolved 2 h ago"; error with request id.

## F6. Problem sources (`/admin/sources`)

- **Today**: a good stat strip, then a repeated header box; tall rows with a chevron, mono "Never
  synced" chip, two outlined buttons and a lavender toggle; the Dock covers rows.
- **Target**: stat strip "6 of 11 on · 0 problems shown · 0 statements saved"; header action `Sync all`;
  table: Judge (monochrome logo, Simple Icons CC0, + name) · Status ("● Synced 2 h ago", "● Never
  synced", "● Failing") · Problems · Statements · Last sync · On (switch, saves at once) · ⋯ (Sync now,
  Test connection, Backfill…, Topics…). Row click → sheet with description, sync log, Gaps, Topics,
  Backfill (today's `SourceGaps`, `SourceTopics`, `SourceBackfill`). Syncing shows inline in the row
  "Syncing · 1,240 of 9,800" (never a modal). Test failed: "● Couldn't reach Codeforces (timeout) · View log".
- **API**: `/api/problem-sources*` (existing).

## F7. Authored problems (`/admin/authored`, editor at `/admin/problems/:id`)

- Rename from "Add a problem". Header action `New problem`. Table: title · status (Draft / Checking /
  Live, with dot) · tests · "5 of 5 languages pass" · last edit · author. Empty: "No authored problems
  yet. Write a statement, tests and solutions in five languages; it goes live only when every solution
  passes every test." + `New problem`.
- Editor (`AuthorProblemPage.tsx`): left outline (Statement, Tests, Checker, Editorial, Solutions),
  right "Readiness" list of check rows ("C++ passes 24 of 24 tests"); `Publish` (the page's primary) is
  enabled only when all pass; when not, the reason shows under it in text (a real server rule).

## F8. Announcements (`/admin/announcements`)

- **Today**: a form card with Banner/Broadcast tabs, **five colour dots** (rainbow per item, banned), a
  crown Pin icon, a lavender full-width button, a half-empty "Posted" box.
- **Target**: header action `New announcement` → sheet: Kind (choice cards: Banner — the bar above every
  page; Notification — to everyone) · Message (required, ≤ 200) · Title (optional) · Link · Tone (Info /
  Success / Warning — state meanings only) · Ends (Never / 1 day / 1 week / custom) · Pin (switch) ·
  a live preview of the real banner bar in both modes. Button `Post banner` or `Send notification`;
  sending to everyone asks "Send to 4,210 members? This can't be unsent." (the real count from the server).
  Body: entity list (kind, message, tone dot, "Live · ends in 3 d" / "Ended", author, ⋯ Edit, End now,
  Delete…). Empty "Nothing posted yet."
- **API**: `/api/admin/announcements` (existing). The tone values map the old colour ids: lavender/blue →
  info, green → success, amber/pink → warning (migration in the route, tested).

## F9. Site settings (`/admin/settings`, was "Site"; SiteSection, EmailPanel, DefaultStylePanel)

- **Today**: a hero-sized Private mode box with an icon tile and three icon bullets; mismatched Early
  access and Sections boxes; Email, Appearance Control and iPad Notes below the fold; Appearance Control
  copy about "tabs and corners".
- **Target**: `small` width, tabs **General · Access · Email · Appearance · Integrations** (`?tab=`).
  - **General**: Site status Public / Private / Maintenance (segmented, saves at once, with a confirm for
    Private: "Members not on the invite list will see the Coming soon page."). Private → the coming-soon
    line (textarea, ≤ 280, "67 of 280", explicit save "Save message", `Preview the page ↗`). Maintenance →
    banner text (explicit save) and the **Full maintenance** switch with "Back by" (D3; O9) and the row
    text "Serves a 503 page with a 'back at' time; search engines keep your pages." Nexora Ink switch
    (07-build-order §1: Off / Staff / On) lives here too.
  - **Access**: Sign-ups Open / Invite only / Closed; Early access: entity list of invites (username or
    email, note, invited by, ⋯ Revoke) with section action `Invite…`; a row "Who sees each part of the
    site → Site map".
  - **Email**: provider choice cards (Brevo — 300 emails a day free; Resend — 100 a day, 3,000 a month
    free; Off) using `PROVIDERS` in `src/email.js`; `SealedKeyField` ("•••• a1b2 · Replace key… · Remove";
    the API already returns only the last four); sender name and address; `Send a test email to me`.
    Status: ● Working (last sent 3 h ago) · ● Key refused · ● Off ("Members see: email isn't set up; ask
    staff for a link").
  - **Appearance** (O8): only "Default mode for new visitors: Dark / Light". Materials, strength,
    corners, fonts, tones and accents are removed; `/api/admin/site/default-style` and `/theme-config`
    keep accepting old payloads but only `mode` is stored and served (tested).
  - **Integrations**: iPad Notes Shortcut link (field + "How to make it" → `docs/hand/NOTES_SHORTCUT.md`
    on GitHub); GitHub OAuth app status (the "Not set up on this site yet" case members used to see);
    Web Push keys "● Ready" (read-only); Support email (new key, used by B1 paused state and D1).
- **API**: `/api/admin/site`, `/site/private-mode`, `/site/registrations`, `/site/allowlist`,
  `/site/maintenance` (gains `full`, `backBy`), `/site/email`, `/site/email/test`, `/site/notes-shortcut`,
  `/site/default-style`, `/site/theme-config`, `/site/flags`.

## F10. Site map (`/admin/sitemap`)

- **Target**: one-sentence header; a "What these mean" disclosure; toolbar: search ("Digital Logic,
  Messages, Moderation…"), filter "Show: All / Changed from Everyone", Expand all, Collapse all. Tree
  table: name + path (path in JetBrains Mono — it is code) · visibility · ⋯ (Open code ↗, Copy path).
  A row that is "Everyone" shows muted text; the segmented control (Everyone / Members / Staff / Hidden,
  as today) appears on hover, focus, or when not Everyone. Disabled options carry the reason as a tooltip
  and in text on focus: "Courses is Staff only, so this can't be Everyone." Saves at once with "Saved";
  on error the row reverts with "Couldn't save · Try again". Keyboard: arrow keys move in the tree
  (`role="treegrid"`), `→`/`←` expand/collapse.
- **API**: `/api/admin/sitemap`, `/:id` (existing).

## F11. Live (`/admin/live`, LiveSection)

- Tabs Overview · Connections · Rules · Rooms · Test (exist).
- **Overview**: Note "New rooms use Direct (Cloudflare and LiveKit aren't set up). Direct holds 5
  devices a room." + `Set up Cloudflare`; stat strip Rooms open · Devices in them · Room size limit;
  provider comparison as one 3-column table (rows Status, Free amount, Your limit, Used this month with a
  meter, Beyond free, People at once; columns Cloudflare, LiveKit, Direct; header shows the order "1st,
  2nd, 3rd"); muted footnote "Estimates from what devices report…" with links to the pricing pages;
  a month-by-month bar chart in ink with the free line as a solid `--warn` rule (dashed lines are banned).
- **Connections**: one Section per provider with `SealedKeyField`s, `Test connection`, status.
- **Rules**: order (drag handles + keyboard ↑/↓, or "Move up/down" in ⋯), monthly limits, parts of Live
  as switches.
- **Rooms**: table code · kind · host · devices · mode · started · ⋯ End room… (confirm).
- **Test**: "Runs in this browser" with a check list (camera → server → back, audio), each with a dot.
- **API**: `/api/admin/live*` (existing).

## F12. Code runners (`/admin/runners`)

- Note: "Code runs on free public runners only. Add your own (Piston or Judge0) for speed and for
  Clojure, PowerShell, Groovy and Nim." + `Add runner` (the page's primary).
- **Our runners**: a priority list (drag + keyboard), EntityRows: URL, "● 120 ms", languages count,
  sealed password, ⋯ (Test, Edit, Move up/down, Remove…).
- **Public runners**: table name · status · compilers · list read · On (switch); section action
  `Check for new versions`; helper "A newer version is used only after it passes a test program."
- **Health**: a 24 h Tracker per runner (Tremor Tracker, MIT copy-paste) — bars `--ok`, `--warn`, `--err`
  with words in the tooltip and a text summary "23 of 24 hours working".
- **API**: `/api/admin/runners*`, `/api/admin/compilers*`, `/api/admin/judge-selftest` (existing).
  The Tracker needs hourly runner checks stored — new small table `runner_checks(runner_id, hour, ok,
  ms)` in the `logs` store, written by the existing runner test job; tested.

## F13. AI models (`/admin/ai`)

- Top Note when off: "AI is off: no provider is set. Groq, Gemini, OpenRouter, Cerebras and Mistral have
  free tiers." + `Add provider`.
- **Providers**: EntityRows name · base URL (muted) · "•••• a1b2" · status ("● Answering · 340 ms",
  "● Key refused", "● Rate-limited until 14:20") · ⋯ (Test, Replace key…, Remove…). `Add provider` sheet:
  preset choice cards (Groq, Gemini, OpenRouter, Cerebras, Mistral, Custom OpenAI-compatible), base URL
  prefilled, key field, `Test and save`. Keys are sealed (`src/vault.js`); shown once, never revealed
  (Stripe's rule).
- **Models**: table Slot (Main, Fast, Fallback) · Model (combobox grouped by provider) · Last test · Test.
- **Per feature**: table feature (tutor, Guru, explain-back, second-solve, …) · uses (Main or an
  override) · model; "Main" muted so overrides stand out.
- **Budget**: "Tokens per person per day" number + `Save budget`; muted "Empty = server default (200,000)"
  (check the real default in `src/ai/settings.js` before writing it).
- **Today strip**: tokens used, people, failovers → Dashboard Budgets.
- **API**: `/api/admin/ai`, `/ai/providers*`, `/ai/assignments` (existing).

## F14. Voice recognition (`/admin/voice`)

- **Order**: switch "Arrange the order automatically" (saves at once; one line of description); a
  numbered chain list: service · status dot · this month's use as a meter of its free limit · accuracy
  (answers/failures, confidence) · median latency · ⋯ (Keys…, Move up/down, Turn off, Remove…). With
  automatic on, drag handles hide and a Note "Order set by results" shows. The last row is fixed: "This
  device's own recognition (always free)".
- `Add service` → combobox → sheet with the key, the owner's name (required, unique per service), and
  the consent checkbox with the exact terms sentence; the one Note about several accounts breaking
  providers' terms appears here, where the decision is made. "Add another person's key" stays inside a
  service's sheet (`extraKeys`).
- **Fair share**: "Minutes per student per day" + `Save fair share`.
- **Natural voice** (TTS): same row pattern (`/api/admin/voice-tts`, `/test`).
- **Test**: record clips (existing `/api/admin/voice-stt/clips`, `/test`).
- No native `<select>`; no stray "+".

## F15. Server health (`/admin/system`)

- Stat strip: Up for (8 min, since 21:16) · Memory (312 MB, machine 13%) · Load 1 min (1.23 on 4 CPUs) ·
  Sessions (6, 1 online).
- **Server**: a description list (version, mode, Node.js, machine, heap, load 1/5/15).
- **Services**: status list with a 24 h Tracker each — API, database (Turso, Mumbai), push, email, judge,
  Live: service · state text · latency · last check.
- **Database budget**: one meter per row, the "Projected from 9 min…" caveat, "Top queries by rows read"
  as a disclosure table. (Removed from the Dashboard body; the Dashboard links here.)
- **Speed of real users** (new; research 10 §8.6): p75 INP, LCP, CLS per route for 7 days, and the 10
  slowest interactions by target selector. Client: `web-vitals` (Apache-2.0) attribution build, sent with
  `navigator.sendBeacon` to `POST /api/vitals` (new, unauthenticated, rate-limited, sampled 25%, no user
  id stored); server stores rows in the `logs` store; `GET /api/admin/vitals?days=7` returns p75s.
  Tests: payload validation, sampling cap, p75 maths.
- **Remove** "Data / Export users" (export lives in Users only).
- **Danger zone** (owner only, last): "Sign everyone out" — "Ends every session on every device, except
  this one." Button `Sign everyone out…` → `TypedConfirmDialog` asking to type `sign out everyone`;
  confirm button `Sign everyone out` (`POST /api/admin/system/signout-all`, existing).

## F16. Audit log (`/admin/audit`)

- **Toolbar**: `+ Filter` chips for Actor, Action, Target and Date range; search by target; ⋯ Export CSV…
  (the export is itself audited, as Vercel logs it — [Vercel audit](https://vercel.com/docs/audit-log)).
- **Table** (full width): time (relative, exact on hover/focus) · actor (avatar + @name) · action as a
  sentence from `auditLabels.ts` ("Changed role of @ravi to Admin") · target · from (country if known,
  muted). Row → sheet at `/admin/audit/<id>`: every field (`timestamp`, `action` code in JetBrains Mono,
  actor, location, user agent, request id) and the **before → after diff**: a two-column key/value
  table, changed keys highlighted with `--selection` background and a "changed" word; long JSON
  values collapsed with "Show all"; secrets never shown (sealed values print as "sealed").
- **States**: no events "Admin actions will appear here."; no results "No actions match your filters" +
  Clear filters; a retention line "Kept for N days." (read N from the server; if no retention exists,
  leave the line out).
- **API**: `GET /api/admin/audit` gains `actor`, `action`, `target`, `from`, `to` query params (check what
  exists; add what is missing; tested). Make sure the existing `audit()` calls store `before` and `after`
  (they do for maintenance — `src/routes/admin.js` line ~1216; check every call and add where missing).

## F17. "Done when" for every admin section

- [ ] Uses only the F1 template and the §1.4 kit; no `Panel`, no mono `Chip`;
- [ ] one primary button at most;
- [ ] every state in §1.5 reachable with `?state=` in dev;
- [ ] axe 0; dark, light and 360px screenshots;
- [ ] keyboard pass (tables, sheets, menus, drag alternatives);
- [ ] nothing from the banned list (no rainbow tones, no dashed lines, no crown, no coloured icon tiles);
- [ ] `tests/admin.test.js`, `tests/admin-system.test.js`, `tests/sitemap.test.js`, `tests/authz.test.js`
  pass with the new cases named in each section.

---

# Part G — Order of work inside the phases

| Phase (07) | Do, in this order |
|---|---|
| 4 | A1 mark → A2 loader → §1.4 auth kit (LedgerField, ProviderButton, Countdown, OtpField) → B0 frame → B1 sign-in (+ server B1.7) → B2 sign-up + B7 password rule → B3 → B4 → B5 (+ server session) → B9 private mode → B10 → B11 hand-off → B6 passkeys (if O5) |
| 5 | C (retake stills first) |
| 12d | E0 frame + search → E1 → E2 → E3 (+ sessions server) → E4 (+ push prefs server) → E5 → E6/E7 Appearance + migration → E8 → E9 → E10 → E11 → E12 + `/download` → E13 → E14 (delete account only after the owner's answer) |
| 12e | F0 frame → F1 kit → F3 Users → F5 Moderation → F2 Dashboard → F13 AI → F14 Voice → F9 Settings → F11 Live → F12 Runners → F6 Sources → F15 System (+ vitals) → F16 Audit → F4 Staff → F10 Site map → F8 Announcements → F7 Authored |
| 12f | D1 404 → D2 500 → D3 503 → A3 favicons/manifest → A4 desktop window → A5 OG → A6 emails → A7 push → D4 print |

---

# Part H — Server work and tests (all in one list)

| Change | Files | Test file |
|---|---|---|
| Generic login message; 429 with `retryAfter`; per-account throttle; `remember` flag | `src/routes/auth.js` | `tests/auth-security.test.js` (extend) |
| `MIN_PASSWORD = 8` everywhere (register, reset, password change) | `src/password-reset.js`, `src/routes/auth.js` | `tests/password-reset.test.js`, `tests/auth-security.test.js` |
| Leaked-password check + offline common list | `src/pwned.js`, `src/data/common-passwords.txt` | `tests/pwned.test.js` (new) |
| Username suggestions | `src/routes/auth.js` `/api/user/check-username` | `tests/auth-security.test.js` |
| Reset signs in this device | `src/routes/auth.js` `/api/user/reset` | `tests/password-reset.test.js` |
| Passkeys (table + 7 routes + private-mode pass) | `src/routes/passkeys.js`, `src/db-stores.js`, `src/authz/*` | `tests/passkeys.test.js` (new) |
| Sessions list, sign out one/others, security events | `src/routes/auth.js` or new `src/routes/me.js` | `tests/sessions.test.js` (new) |
| Google account linking | `src/server.js` `/auth/google/link` | `tests/auth-security.test.js` |
| Notification preferences and quiet hours in push | `src/push.js` | `tests/push.test.js` (extend) |
| Daily summary email (Should) | new job in `src/`, `src/emails/Digest` | `tests/digest.test.js` (new) |
| Privacy settings enforced | `src/routes/social.js`, profile and leaderboard routes | one test per rule |
| Delete account (after owner's answer) | `src/routes/me.js` | `tests/account-delete.test.js` (new) |
| React Email templates compiled to HTML+text | `src/emails/*`, `scripts/emails/build.mjs`, `src/email.js` | `tests/password-reset.test.js` (email body) |
| OG images | `src/routes/og.js` | `tests/og.test.js` (new) |
| Full maintenance 503 | `src/server.js`, `src/routes/admin.js` | `tests/maintenance.test.js` (new) |
| 404 status for unknown pages (if a route manifest exists) | `src/server.js` | `tests/not-found.test.js` (new) |
| Admin: filtered CSV export, audit filters, announcement tone migration, default-style accepts only mode, runner hourly checks | `src/routes/admin.js` | `tests/admin.test.js` (extend) |
| Real-user vitals | `POST /api/vitals`, `GET /api/admin/vitals` | `tests/vitals.test.js` (new) |
| Brand assets and manifest | `client/src/components/brand/traversal.ts`, `scripts/brand/*`, `client/public/*` | `tests/brand-mark.test.js` (new) |
| Look v7 migration | `client/src/theme/look.ts` | `tests/look-migration.test.js` (new) |

Every new server test that starts a server takes its port from `tests/helpers/free-port.js`
(`await freePort()`). Never skip or weaken a test to get green.

## Libraries in this file

| Library | Version | Licence | Use |
|---|---|---|---|
| `@simplewebauthn/server`, `@simplewebauthn/browser` | pin current major at install | MIT | passkeys (B6) |
| `input-otp` (via shadcn Input OTP) | 1.5.0 | MIT | code field (B8) |
| `@react-email/components`, `@react-email/render` | pin at install | MIT | emails (A6) |
| `satori`, `@resvg/resvg-js` | pin at install | MPL-2.0 (unmodified use) | OG images (A5) |
| `web-vitals` | pin at install | Apache-2.0 | real-user speed (F15) |
| `@number-flow/react` | 0.6.2 | MIT | stat strips (F2, F15) |
| openstatus data-table-filters | copy via shadcn registry | MIT | Users, Audit (F3, F16) |
| Dice UI Action Bar | copy via registry | MIT | bulk bar (F3) |
| Tremor Tracker (tremor-blocks) | copy-paste | MIT | health strips (F12, F15) |
| shadcn/ui on Base UI | regenerated in phase 2 | MIT | every control |
| Recharts, TanStack Table, `@tanstack/react-virtual`, cmdk, Sonner | installed | MIT | charts, tables, palette, undo toasts |
| SecLists common-passwords list | file copy | MIT (check) | offline password list (B7) |
| Simple Icons | npm `simple-icons` | CC0 | judge logos (E11, F6) |
| Pwned Passwords range API | web API | free; check terms | leak check (B7) |
| `react-easy-crop` (optional) | pin at install | MIT (check) | photo crop (E1) |

Nothing here is paid. Google Sans is not used (O6).

## Open questions for the owner (copy into OWNER-REVIEW.md)

O1–O11 in §0.1, plus:
- Q1. Which lesson and subject counts are true today (the landing and sign-in say "1,394 lessons across
  65 subjects"; AGENTS.md says 69 subject maps)?
- Q2. Do Terms and Privacy pages exist or should they be written (sign-in footer, landing footer)?
- Q3. The city for "Made in India" in the footer, and a support email address.
- Q4. Account deletion: what to keep (posts, solutions, video explanations) and for how long.
- Q5. Should a certificate ever exist (D5)? Default: no.
