# 06 — Icons, brand assets, motion, surfaces, detail, data viz

Research for the NexoraGuru final redesign (two modes, black and white, premium,
not cartoonish). Researched 2026-12-16. Every claim cites its URL. Licences were
checked on the official repo or licence page, and versions and licence fields on
the npm registry. Icon counts were taken by unpacking the npm tarballs:
`npm pack` followed by counting the SVG or icon files.

What the repo has today, checked in `client/`: React 19.3.1, `lucide-react`
^1.81 imported in 257 places (243 distinct icons), `motion` ^13.5,
`@number-flow/react` 0.6.2 and `recharts` ^3.11. The PWA manifest uses
`#08090f` and `#0d0f1f`, which are bluish.

---

## 0. Summary for the build agent

1. **Icons.** Keep **Lucide** (ISC) as the base, but change how it is drawn
   everywhere. Use a **1.5 px stroke at every size**, round caps and joins, and
   the current text colour. No tiles behind icons, no colours, no fills except
   the "selected" state. Fill gaps from **Tabler**, which uses the same 24 grid,
   round joins and an adjustable stroke (MIT). Redraw about 24 **signature
   glyphs** (Dock, top bar, the main sections) as a small owned set, "Nexora
   Line", drawn with the same single-stroke pen as the logo. Cut icon usage
   roughly in half, as Linear did in its 2026 refresh.
2. **Motion.** Use one token set: Emil Kowalski's ease-out
   `cubic-bezier(0.23, 1, 0.32, 1)`, 100–300 ms, press scale 0.97, never from
   `scale(0)`, nothing on keyboard or high-frequency actions, and no bounce.
   Animate page changes with React 19.3 `<ViewTransition>` as a 160 ms
   cross-fade, plus a short rise for the main column. Numbers use NumberFlow
   (already installed).
3. **Surfaces.** Remove all eight box materials (frost, glass, sand, marble,
   brushed metal, linen, blueprint dots, ceramic), the drifting specks, the
   meteors and the border trail. Use **flat tonal steps** from Radix `gray` (a
   pure neutral) and **Radix Themes' published shadow stacks**, which give a
   hairline ring plus soft drop. Dark mode adds a 1 px inner top highlight.
   Glass (blur) is only for floating chrome: the top bar after scroll, the Dock,
   and the ⌘K palette backdrop. There is no grain inside the app.
4. **Detail.** Adopt the Vercel Web Interface Guidelines (MIT, published as
   `AGENTS.md`) and Rauno's interface list as the review checklist (§4).
5. **Data viz.** Greys for everything, the accent for "you, now", one hue for
   ramps, tabular numbers, thin strokes, no gradients (§5).

---

## 1. Icons

### 1.1 Comparison of icon sets (verified)

| Set | Licence (where verified) | Count (verified) | Styles | Grid / stroke | Verdict for NexoraGuru |
|---|---|---|---|---|---|
| **Lucide** | ISC; npm `lucide-static` 1.93.0 says ISC ([repo](https://github.com/lucide-icons/lucide)) | **2,523** SVGs in `lucide-static@1.93.0` (tarball count; the README says "1600+", the description "2000+") | Outline only | 24×24, 2 px stroke, round caps and joins, 1 px padding, 2 px radius on shapes ≥ 8 px, ≥ 2 px gap between elements ([design guide](https://lucide.dev/guide/design/icon-design-guide)). Stroke is a prop; the docs show `nonScalingStroke` to keep strokes a fixed width at any size ([stroke width](https://lucide.dev/guide/basics/stroke-width)) | **Keep as base.** Already used, the best-documented grid rules, adjustable stroke, permissive licence. It is a fork of Feather. |
| **Tabler** | MIT ([repo](https://github.com/tabler/tabler-icons)); npm `@tabler/icons` 3.59.0 MIT | **5,683 outline + 1,376 filled** (tarball) | Outline, filled | 24×24, 2 px stroke; the webfont ships 2, 1.5 and 1, and the paths "render well at other stroke widths" | **Gap-filler.** Same grid family as Lucide; at 1.5 stroke the two sit together well. |
| **Phosphor** | MIT ([homepage repo](https://github.com/phosphor-icons/homepage)); npm `@phosphor-icons/core` 2.1.1 MIT | **1,512** per weight (tarball) × 6 weights | Thin, Light, Regular, Bold, Fill, Duotone | Designed at 16×16 to read small; the shipped SVGs are **filled outlines on a 256 viewBox**, so the stroke cannot be changed (checked in `house.svg`: `fill="currentColor"`) | Very good quality, but it cannot share one pen weight with the logo, and Duotone reads as playful. Not chosen. |
| **Hugeicons (free)** | **MIT** for the free Stroke Rounded set; "where this Agreement and the MIT License differ for the free icons, the MIT License applies" ([licence](https://hugeicons.com/license-agreement)); npm `@hugeicons/core-free-icons` 4.5.0 MIT | **6,114** icon modules (tarball) | Free: Stroke Rounded only. Pro (paid) adds the other styles ([FAQ](https://hugeicons.com/faq)) | 24, 1.5 px stroke | The largest free set, but its very rounded, soft corners (for example a squircle house) read friendly and consumer rather than calm. Use only if Lucide plus Tabler lack something. |
| **Heroicons** | MIT ([repo](https://github.com/tailwindlabs/heroicons)); npm 2.2.0 | **324** (24 outline), 324 (20 solid), 316 (16 solid) (tarball) | Outline 24, Solid 24, Mini 20, Micro 16 | Outline stroke 1.5 (checked in `home.svg`) | Polished, but too small a set for 60+ subjects and the GATE tools. Its 20/16 solid "mini" sizes are a good model for selected states. |
| **Radix Icons** | MIT, © WorkOS ([repo](https://github.com/radix-ui/icons)); npm 1.3.2 | **318** (tarball) | One style | **15×15**, 1 px | Crisp at 15 px but tiny and stale (1.3.2). Not enough coverage. |
| **Iconoir** | MIT ([repo](https://github.com/iconoir-icons/iconoir)); npm 7.12.2 | **1,383** regular (tarball), 288 also solid | Regular, Solid | 24×24, **1.5 stroke** (checked in `home.svg`) | Elegant and thin; a credible base alternative. The coverage is smaller than Lucide plus Tabler. |
| **Remix Icon** | **Changed.** The repo is now under the "Remix Icon License v1.0" (effective January 2026), although npm `remixicon` 4.9.1 still says Apache-2.0. The new licence **forbids use as a logo, brand mark or app icon** and forbids building a competing icon set, "even if the changes are minor… stroke width" ([License](https://raw.githubusercontent.com/Remix-Design/RemixIcon/master/License), [repo](https://github.com/Remix-Design/RemixIcon)) | 3,200+ | Line, Fill | 24 | **Avoid.** The licence is unclear and it would block deriving our own set. |
| **Material Symbols** | Apache 2.0 ([guide](https://developers.google.com/fonts/docs/material_symbols)) | 3,000+ | Outlined, Rounded, Sharp; a variable font with FILL, wght, GRAD and opsz (20–48) axes | 24 | Technically excellent (the weight axis can be animated), but it looks unmistakably Google/Android. Not ownable. |
| **IBM Carbon** | Apache 2.0 for the packages; Iconify lists it Apache 2.0 with no attribution; one wrapper notes the artwork copyright is IBM's ([npm](https://www.npmjs.com/package/%40carbon%2Ficons-react), [Iconify](https://icon-sets.iconify.design/carbon)); npm `@carbon/icons` 11.94.0 Apache-2.0 | ~2,000+ | One style | Drawn at **32×32**, used at 16/20/24/32 ([usage](https://carbondesignsystem.com/elements/icons/usage/)) | Engineered and serious, but the IBM look is strong. A reference only. |
| **Pictogrammers MDI** | Apache 2.0 (brand icons excluded) ([licence](https://pictogrammers.com/docs/general/license/)); npm `@mdi/svg` 7.4.47 | ~7,000 (unverified) | Mostly filled | 24 | A dated, Android-2015 feel. Avoid. |
| **Streamline Core Line Free** | **CC BY 4.0: needs a visible credit link** ([free licence](https://help.streamlinehq.com/en/articles/5354376-streamline-free-license), [attribution](https://intercom.help/streamlinehq/en/articles/5354403-creating-an-attribution-link)); premium removes the credit | ~1,000 free line | Many (paid) | 14 / 24 | Avoid on the free tier because of the attribution rule. |
| **Untitled UI Icons (free)** | Royalty-free and commercial, no attribution, **but "licensed for one user"**, no redistribution or repackaging ([free icons](https://www.untitledui.com/free-icons)) | 1,100+ free line (PRO 4,600+) | Free: line only | 24, 2 px | Beautiful, but the one-user and no-redistribution terms clash with committing SVGs to a repo several agents and staff use. Avoid. |
| **Central Icon System** | **Paid** (Iconists licence tiers: single, team, enterprise); the React packages need `CENTRAL_LICENSE_KEY` from a private registry ([README](https://unpkg.com/@central-icons-react/all@1.2.54/README.md), [licence](https://unpkg.com/@central-icons-react/round-outlined-radius-3-stroke-2@1.1.293/LICENSE.md)) | 2,194 icons × 30 variants (README) | Round or square, outlined or filled, radius 0–3, stroke 1, 1.5 or 2 | 24 | Arguably the most "premium product" set, but paid. The owner prefers free; say so if suggesting it. |
| **Geist icons (Vercel)** | **No open licence.** Vercel staff: "not published under an open source license"; 2026: "not open sourced packages, just publicly visible" ([community](https://community.vercel.com/t/will-you-be-making-the-geist-icons-public/10782), [2026 thread](https://community.vercel.com/t/geist-icons-lack-clear-installation-import-and-usage-documentation/34481)). The Geist *font* is OFL 1.1 ([geist-font](https://github.com/vercel/geist-font)) | — | — | 16 | **Do not use.** A reference for style only. |
| **SF Symbols** | Covered by the Xcode/Apple SDK licence; Apple-side answers say a general website is not authorised; no logos or trademark use ([forum 650900](https://developer.apple.com/forums/thread/650900), [forum 757407](https://developer.apple.com/forums/thread/757407), [SF Symbols page](https://developer.apple.com/sf-symbols/)) | — | — | — | **Forbidden on the web.** |

**Why Lucide plus Tabler at 1.5, and not a switch.** The look comes from *how*
icons are drawn (weight, size, colour, how many), not from which library. The
difference between Lucide at 1.5 and Iconoir at 1.5 is small; the difference
between 243 icons in coloured tiles and about 120 bare grey glyphs is large.
Switching libraries would touch 257 imports for little gain. Every premium
reference (Linear, Vercel) owns or derives its set, so the ownable part should
be the signature glyphs (§1.3).

### 1.2 Icon rules (the "Nexora Line" spec)

- **Stroke:** 1.5 px on screen at every size, so it never gets heavier when an
  icon is bigger. In `lucide-react`, set `strokeWidth={1.5}` together with
  `nonScalingStroke`, or the older `absoluteStrokeWidth` in the installed
  version ([Lucide stroke width](https://lucide.dev/guide/basics/stroke-width)).
  Put it in a single `<Icon>` wrapper. No page imports `lucide-react` directly
  (enforce this with an oxlint `no-restricted-imports` rule).
- **Sizes:** use 16 (inline in text, table rows and dense menus), 20 (the
  default in buttons, list rows, the top bar and the Dock) and 24 (empty states
  and section headers only). The grid stays 24 in source, scaled down.
- **Colour:** `text-muted` at rest, `text-secondary` on hover, `text-primary`
  for the current item. Use the accent only for the one current Dock or nav
  item, if at all. State colours (success, warning, error) only on status
  glyphs. This follows Linear's refresh: "neutral icons are darker in light
  mode and lighter in dark mode to improve contrast"
  ([how we redesigned](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- **No containers.** Remove the "quiet tile" behind icons and Linear's
  "unnecessary visual treatments like colored team icon backgrounds"
  ([refresh](https://linear.app/now/behind-the-latest-design-refresh)). A tile
  is allowed only for a subject or app avatar (§1.6).
- **Selected state:** swap to a filled variant (Tabler filled or a Nexora Line
  filled master) instead of colouring, which is the Heroicons solid pattern.
- **Optical alignment:** nudge ±1 px when perception beats geometry
  ([Vercel guidelines](https://vercel.com/design/guidelines)). The icon box
  equals the line-height of its label; give the label `gap: 6px` (16 px icons)
  or `8px` (20 px icons).
- **Accessibility:** decorative icons get `aria-hidden`, and icon-only buttons
  get `aria-label` ([Vercel](https://vercel.com/design/guidelines),
  [Rauno](https://interfaces.rauno.me/)). The hit target is at least 24×24
  ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)),
  and 44 on touch (Vercel).
- **Motion:** icons never bounce, spin or wiggle. The only icon motion is a
  ≤150 ms cross-fade on swaps (copy → check, play → pause), with a 2 px blur
  on the swap to hide the seam
  ([Emil, 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips)).

**When to use no icon at all** (Linear 2026: "reduces icon usage, scales their
sizes down"; [refresh](https://linear.app/now/behind-the-latest-design-refresh)):

- Buttons with a clear label (Save, Submit, Start test): text only. Exceptions
  are directional or affordance icons (→ external, ↓ download, ⌘K hint).
- Menu items: text only, unless the menu mixes types (for example a "New"
  menu).
- Settings rows, table headers, tabs, breadcrumbs and form labels: no icons.
- Headings and cards: no decorative leading icon. The title carries it.
- Keep icons for: the Dock and nav (recognition at speed), icon-only toolbar
  controls (editor, player, whiteboard), status (verified, error, locked-out
  state), file types and **one** glyph in an empty state.
- Target: **at least 40% fewer rendered icons per page.** Audit with
  `grep -c` per page before and after.

### 1.3 An owned set: "Nexora Line" signature glyphs

The goal is to get the ownable feel cheaply and legally. Licences allow it:
Lucide is ISC and Tabler is MIT. Both allow modification; keep their licence
notices in `client/src/icons/LICENSES.md`. Do **not** derive from Remix (its
new licence forbids it) or from Geist or SF Symbols.

Steps:

1. **Choose about 24 glyphs** that define the product: Home, Courses, GATE,
   Practice/Judge, Live, Community, Messages, Explore, Search, Voice/mic,
   Guru, Dry run, Notebook, Review queue, Tests/exam, Leaderboard, Streak,
   XP/levels, Settings, Theme, Profile, Notifications, Download app, the
   NexoraGuru mark.
2. **Borrow the pen from the logo.** `MARK_N`/`MARK_G` in
   `components/brand/traversal.ts` are one continuous ink line. Signature
   glyphs follow three rules: (a) **one continuous path where possible** (an
   open path with round caps), (b) a single **terminal dot** (the "clay full
   stop") on 3–4 glyphs only (Guru, Voice, Live), in ink rather than clay
   inside the app, (c) the same 1.5 stroke and 24 grid as the Lucide base.
   This is the ownable trait no other site has.
3. **Draw in Figma or Inkscape on Lucide's grid rules** (24×24, 1 px padding,
   radius 2 on shapes ≥ 8 px, ≥ 2 px gaps;
   [Lucide guide](https://lucide.dev/guide/design/icon-design-guide)). Start
   each glyph from the closest Lucide or Tabler path, then simplify.
4. **Test sheet:** a page `/dev/icons` (dev only) that renders every icon at
   16/20/24, both modes, beside Lucide's `circle` and `square` (the reference
   weights from Lucide's guide), with a 1 px grid overlay. Add one Node test
   that parses every SVG and fails if it finds `fill` other than
   `none`/`currentColor`, a stroke width other than 1.5, a viewBox that is not
   `0 0 24 24`, or coordinates outside 1–23.
5. **Ship** as React components through the same `<Icon>` wrapper, optimised
   with SVGO. Only for an icon font (not needed) would strokes need outlining
   with `oslllo-svg-fixer` or Outliner
   ([svg-fixer](https://github.com/emako/svg-fixer),
   [outliner](https://github.com/davestewart/outliner)).
6. **Animate the mark only.** `LogoMark write` stays. Signature glyphs can
   draw once (`stroke-dashoffset`, 400 ms ease-out) **only** on first paint of
   the Dock after sign-in, and never on repeat (frequency rule, §2).

There is no need to commission a full set: about 24 owned glyphs plus a
restyled base gives a unified look, at no cost.

### 1.4 Favicon, app icon, PWA, desktop

- **Favicon set** (Evil Martians' minimal set:
  [How to favicon](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs)):
  - Files: `favicon.ico` (32×32, `sizes="32x32"` to stop Chrome choosing it
    over the SVG), `icon.svg`, `apple-touch-icon.png` (180), `icon-192.png`,
    `icon-512.png`, `icon-mask.png` (512, maskable) and
    `manifest.webmanifest`.
  - The SVG favicon switches ink with `@media (prefers-color-scheme: dark)`
    inside the SVG (also in [Rauno](https://interfaces.rauno.me/)): black ink
    on light tabs, white ink on dark tabs, with the clay dot kept.
- **Maskable icon:** keep the mark inside the central circle of radius 40% of
  the width ([web.dev](https://web.dev/articles/maskable-icon)), about 409 px
  of a 512 canvas (Evil Martians). Don't mark one file `"any maskable"`
  (web.dev).
- **Manifest colours:** replace the bluish `#08090f`/`#0d0f1f` with the new
  page colour (dark `#111111`, or `#0a0a0a` if the ink variant is chosen). Set
  `<meta name="theme-color">` per mode, as Vercel advises
  ([guidelines](https://vercel.com/design/guidelines)).
- **App icon** (desktop Tauri, PWA):
  - The one-line mark in white ink on a flat `#0a0a0a` squircle, with the clay
    dot. No gradient, no glow, no text. Apple: one focal point, simple shapes,
    avoid text, and provide dark and tinted variants
    ([HIG App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)).
  - Source: a **1024×1024 PNG or SVG with transparency**. `tauri icon` makes
    `.icns` and `.ico`; the ICO needs 16, 24, 32, 48, 64 and 256 layers with 32
    first ([Tauri v2 icons](https://v2.tauri.app/develop/icons/)).
  - Make a light variant (black ink on `#fafafa`) for macOS tinted or light
    contexts.
- **Open Graph images** (1200×630):
  - Layout: one template, a flat page colour with the mark top-left at 48 px,
    the title in the display face at 64–72 px with balanced wrap, one grey
    meta line (for example "GATE CSE · 2019 · Q14"), and a hairline rule. Dark
    by default.
  - Build: generate at build time with the existing Playwright capture
    (`scripts/landing/capture.cjs` pattern), or with Satori. Satori and
    `@vercel/og` are **MPL-2.0** (file-level copyleft only if you modify their
    files; [Satori repo](https://github.com/vercel/satori/),
    [Snyk @vercel/og](https://security.snyk.io/package/npm/%40vercel%2Fog)).
  - Content: no stock art and no invented numbers.

### 1.5 Illustrations, empty states, loaders

- **Illustration policy:** no spot illustrations, mascots, 3D blobs, isometric
  scenes or emoji. Pictures are either **real product screenshots** (as the
  landing already does) or **Nexora Motion teaching figures** where they
  explain an idea (AGENTS.md rule: animations explain, never decorate). This
  removes the "diagram on every page" feel the owner dislikes.
- **Empty states:** one 24 px Nexora Line glyph in `text-muted` (optional), a
  one-line title, one sentence, one action button. Add templates or examples
  where useful ([Rauno](https://interfaces.rauno.me/): "Empty states should
  prompt users to create an item"; [Vercel](https://vercel.com/design/guidelines):
  "every screen offers a next step"). No art.
- **Loaders:**
  - Page boot: keep `MarkLoader` (the mark writing itself). It is the brand's
    one moment.
  - In app: skeletons that **mirror the final layout exactly**, a flat `gray-3`
    block with a 1.2 s opacity pulse (0.6 ↔ 1). No shimmer gradient
    (gradients band in dark mode; [Vercel](https://vercel.com/design/guidelines)).
  - Timing: show after **150–300 ms**, keep for at least **300–500 ms**
    (Vercel). Under 1 s, show nothing
    ([NN/g](https://nngroup.com/articles/skeleton-screens/)). Over 10 s, show a
    progress bar with a stage text (NN/g).
  - Inline spinner: a 16 px, 1.5 px stroke, 270° arc in `currentColor`,
    rotating at 700 ms `linear`. A loading button keeps its label and adds the
    spinner (Vercel).

### 1.6 Avatars

- **Default avatar: a monogram.** One or two initials in the interface face
  (500 weight, 40% of the size, tabular), `gray-12` on a `gray-3` circle with
  the hairline ring of `--shadow-2`. This is the Linear/Vercel-calm pattern and
  works at 16–96 px. Use it everywhere a user has no photo.
- To set people apart without colour, vary the **tone step** (gray-3/4/5) by a
  hash of the user id, never the hue.
- Libraries:
  - DiceBear **Initials, Shapes, Glass, Rings and Identicon are CC0**
    ([DiceBear licences](https://www.dicebear.com/licenses/)). "Initials" or
    "Glass" in greys are acceptable generated options; Glass with a grey
    palette gives a quiet abstract alternative.
  - Avoid the character styles (Adventurer, Avataaars and so on): some are CC
    BY and all are cartoonish.
  - Boring Avatars (MIT; variants marble, beam, pixel, sunset, ring, bauhaus;
    [repo](https://github.com/boringdesigners/boring-avatars)) is only
    acceptable as `marble` with a **grey-only palette**. Its default palette is
    colourful, so do not use the defaults.
- Teacher/AI personas (Guru): the one-line mark in a `gray-3` circle, not a
  face.

---

## 2. Motion

### 2.1 Principles (sources)

- **Frequency decides.** Actions done 100+ times a day get no animation; tens
  a day get reduced animation; occasional ones (modal, drawer, toast) get the
  standard animation; rare ones can delight
  ([Emil, standards](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md)).
  Never animate keyboard-initiated actions
  ([Emil, great animations](https://emilkowal.ski/ui/great-animations)). The
  same appears in Rauno's "Frequency and novelty"
  ([Invisible details](https://rauno.me/craft/interaction-design)).
- **Fast:** UI motion stays under 300 ms
  ([Emil](https://emilkowal.ski/ui/great-animations)). Rauno: interaction
  animations under 200 ms ([interfaces](https://interfaces.rauno.me/)).
- **Easing:** ease-out for enter and exit, ease-in-out for things moving on
  screen, `ease` for hover and colour, linear for constant motion, never
  ease-in in UI (Emil standards).
- **Only `transform` and `opacity`**, never `transition: all`; animations are
  interruptible; the transform origin is anchored to where the motion starts
  ([Vercel](https://vercel.com/design/guidelines),
  [Emil](https://emilkowal.ski/ui/great-animations)).
- **Purpose:** motion clarifies cause and effect or preserves context (Vercel;
  [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).
- **No theme-switch animation** ([Rauno](https://interfaces.rauno.me/)). While
  switching, add a `data-theme-switching` class that sets
  `transition: none !important` for one frame.
- **Pause loops off screen** ([Rauno](https://interfaces.rauno.me/)). With the
  specks and meteors removed, almost nothing loops.

### 2.2 Exact tokens (put in `styles/motion.css`, mirrored in `lib/motion.ts`)

```css
:root {
  /* easing */
  --ease-out:     cubic-bezier(0.23, 1, 0.32, 1);    /* Emil: enter/exit, default */
  --ease-in-out:  cubic-bezier(0.77, 0, 0.175, 1);   /* Emil: moving on screen */
  --ease-drawer:  cubic-bezier(0.32, 0.72, 0, 1);    /* Vaul/iOS sheet */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);       /* M3 standard (layout shifts) */
  --ease-emph-out: cubic-bezier(0.05, 0.7, 0.1, 1);  /* M3 emphasized decelerate (page enter) */
  --ease-hover:   ease;

  /* durations */
  --dur-instant: 0ms;     /* keyboard, ⌘K results, list add/remove, tab switch */
  --dur-press:   120ms;   /* :active scale */
  --dur-hover:   150ms;   /* colour/background on hover */
  --dur-tooltip: 150ms;   /* tooltips, small popovers (125–200) */
  --dur-menu:    200ms;   /* dropdowns, selects, popovers (150–250) */
  --dur-page:    220ms;   /* route content fade+rise */
  --dur-dialog:  260ms;   /* modal (200–300) */
  --dur-sheet:   400ms;   /* drawer/sheet, with --ease-drawer (≤500) */
  --dur-toast:   400ms;   /* Sonner uses 400ms ease */

  /* distances & scales */
  --press-scale: 0.97;      /* Emil; usable 0.95–0.98 */
  --enter-scale: 0.97;      /* popovers/dialogs; never from 0 */
  --enter-rise:  6px;       /* translateY for page/list entrance (Emil example 8px) */
  --stagger:     30ms;      /* 30–80ms; cap at 6 items */
}
```

Sources for the token values:

- The Emil curves and ranges come from the
  [STANDARDS.md](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md):
  press 100–160 ms, tooltip 125–200, dropdown 150–250, modal or drawer
  200–500, stagger 30–80, enter scale 0.9–0.97.
- The drawer curve is the Vaul one at 500 ms
  ([easing blueprint](https://animations.dev/learn/animation-theory/the-easing-blueprint)).
- M3 curves and the 50–1000 ms duration ladder come from
  [Material Components motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md).
- The toast timing is from Emil's
  [toast write-up](https://emilkowal.ski/ui/building-a-toast-component)
  (400 ms `ease`, CSS transitions for interruptibility).

**Springs** (Motion, for layout and drag only):

- Motion's spring defaults to `bounce: 0.25`; `visualDuration` sets when it
  *looks* done; a negative bounce is overdamped
  ([Motion transitions](https://motion.dev/docs/react-transitions)).
- Nexora (no bouncy motion, AGENTS.md): use
  `{ type: "spring", visualDuration: 0.3, bounce: 0 }` for layout and shared
  moves, and `{ type: "spring", visualDuration: 0.45, bounce: 0 }` for a drag
  release or sheet.
- Emil's "Apple-style" `{ duration: 0.5, bounce: 0.2 }` is the upper limit and
  should not be the default here.
- Use `mass: "auto"` for layout animations so big boxes feel heavier (Motion
  docs).

### 2.3 Patterns

| Interaction | Spec |
|---|---|
| Button press | `transform: scale(var(--press-scale))` on `:active`, `transition: transform var(--dur-press) var(--ease-out)` ([Emil 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips)). No hover lift, no hover scale. |
| Hover (rows, cards, nav) | Background or shadow change only, `var(--dur-hover) var(--ease-hover)`, gated by `@media (hover: hover) and (pointer: fine)` ([Rauno](https://interfaces.rauno.me/)). Nothing moves. |
| Tooltip | First one after a 400 ms delay, then **no delay** for neighbours (`data-instant` → 0 ms) ([Emil](https://emilkowal.ski/ui/7-practical-animation-tips), [Vercel](https://vercel.com/design/guidelines)). Fade plus scale from 0.97, 150 ms. |
| Popover/menu | `opacity 0 → 1`, `scale 0.97 → 1`, `transform-origin: var(--transform-origin)` (Base UI exposes it) ([Emil](https://emilkowal.ski/ui/7-practical-animation-tips)); 200 ms `--ease-out`. Exit 150 ms. Open on `mousedown` ([Rauno](https://interfaces.rauno.me/)). |
| Dialog | Backdrop fade 200 ms; panel fade plus scale 0.97 → 1 from center, 260 ms `--ease-out`. |
| Sheet/drawer | Translate from the edge, 400 ms `--ease-drawer`; momentum dismiss above about 0.11 px/ms (Emil standards). |
| Page change | React **19.3** `<ViewTransition>` is now stable and the repo runs 19.3.1 ([React 19.3](https://react.dev/blog/2026/09/09/react-19-3)). Wrap the routed outlet; navigate inside `startTransition`; default cross-fade shortened to 160 ms, with the main column rising 6 px at 220 ms `--ease-emph-out`. Top bar, Dock and side panels have **no** transition (give each a `view-transition-name` so they stay still). Use `addTransitionType('forward' \| 'back')` only to pick direction, at the same 6 px. Same-document view transitions work in Chrome 111+, and types in Chrome/Edge 125, Firefox 144 and Safari 18 ([Chrome docs](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)); fall back to instant. |
| Shared element | Only where the object really continues: a course card → the subject hero title, or a question row → the question page header. One element per navigation. |
| Lists | No `whileInView` per card (already a repo rule). New items appear without animation, or with one `nx-rise` (opacity plus 6 px, 220 ms) capped at 6 staggered rows. Delete is instant, with Undo in a toast (Vercel). |
| Number changes | `<NumberFlow>` (MIT, [repo](https://github.com/barvian/number-flow)), already installed, with `font-variant-numeric: tabular-nums`. `respectMotionPreference` defaults to true ([docs](https://number-flow.barvian.me/)). Use it for XP, streak, score, timer and leaderboard ranks, not for static figures. |
| Toasts | Sonner pattern: stacked, 400 ms `ease`, interruptible CSS transitions ([Emil](https://emilkowal.ski/ui/building-a-toast-component)). |
| Icon swap | Cross-fade plus `filter: blur(2px)` at 150 ms ([Emil](https://emilkowal.ski/ui/7-practical-animation-tips)). |
| Theme switch | No animation ([Rauno](https://interfaces.rauno.me/)). |
| Lesson animations (Nexora Motion) | Exempt. They teach and keep their own clock, with their own reduced-motion step mode. |

### 2.4 Reduced motion

- Under `prefers-reduced-motion: reduce`, keep the opacity and colour
  transitions and remove every transform: scale, rise and slide
  ([Emil standards](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md)).
  "Reduced motion doesn't mean no motion"
  ([Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)).
- View transitions become a 120 ms cross-fade.
- NumberFlow snaps.
- `MarkLoader` shows the finished mark.
- In Motion, use `useReducedMotion()` to zero the transforms
  ([Emil](https://emilkowal.ski/ui/great-animations)).

---

## 3. Surfaces and materials

### 3.1 What replaces textures and frosted slabs

Remove all of these:

- the eight SVG-turbulence materials (`--ui-grain`, `materialLayers.ts`,
  `box-textures.mjs` and the Appearance → Box material UI, including the
  admin's material controls)
- `FeatureFx` (sprinkles, meteors, border trail, tilt)
- `Specks`
- shine borders
- `ui-neon`

The owner's existing "solid, not outlined" rule stays and in fact gets
cleaner: a box is a **flat fill one tonal step from its parent plus a hairline
ring drawn as box-shadow** (not `border`). Radix Themes does exactly this
(`0 0 0 1px` ring inside `--shadow-2`).

Premium references for why:

- Linear 2026: "Fewer separators… border edges rounded and contrast softened,
  so structure is implied rather than drawn"; a warmer, less saturated grey;
  the sidebar dimmed so content leads
  ([Linear refresh](https://linear.app/now/behind-the-latest-design-refresh)).
- Vercel Geist: grey for everything, borders on steps 400/500/600, "draw each
  border once", and "keep material shadows translucent… opaque shadows leave a
  grey halo" ([Geist colours](https://vercel.com/geist/colors)). Radii: 6 px
  base/small, 12 px medium/large/menu/modal, 16 px fullscreen
  ([Geist materials](https://vercel.com/geist/materials)).
- Vercel guidelines: two-layer shadows (ambient plus direct), semi-transparent
  borders, concentric radii (child ≤ parent), and in dark `color-scheme: dark`
  on `<html>` ([guidelines](https://vercel.com/design/guidelines)).
- Shadows share one light source and scale offset and blur with elevation
  while opacity drops ([Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows/)).

### 3.2 Exact values: pure neutral greys (Radix `gray`, MIT, `@radix-ui/colors` 3.0.0)

Swap the indigo-blended slate for **Radix `gray`**, a true neutral, for the
black and white brief. The step roles are Radix's own
([understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)):
1–2 backgrounds, 3–5 component fills (normal, hover, pressed), 6–8 borders and
focus, 11–12 text.

| Role | Light | Dark |
|---|---|---|
| Page | `gray-1` `#fcfcfc` (or `#ffffff`) | `gray-1` `#111111` |
| Sidebar / chrome / sunken well | `gray-2` `#f9f9f9` | `#0d0d0d` (one step below the page; an ink variant) |
| Card / box (the `ui-solid` fill) | `#ffffff` | `gray-2` `#191919` |
| Raised (popover, menu, dialog) | `#ffffff` + elevation | `gray-3` `#222222` |
| Control fill (input, chip, secondary button) | `gray-3` `#f0f0f0` | `gray-3` `#222222` |
| Hover fill | `gray-4` `#e8e8e8` | `gray-4` `#2a2a2a` |
| Pressed / selected fill | `gray-5` `#e0e0e0` | `gray-5` `#313131` |
| Row separator line | `gray-a4` `#00000017` | `gray-a4` `#ffffff1b` |
| Box ring (non-interactive) | `gray-a3` `#0000000f` | `gray-a6` `#ffffff2c` |
| Interactive ring (inputs) | `gray-a7` `#00000031` | `gray-a7` `#ffffff3b` |
| Text muted / secondary / primary | `gray-9` `#8d8d8d` (icons only) / `gray-11` `#646464` / `gray-12` `#202020` | `gray-9` `#6e6e6e` (icons only) / `gray-11` `#b4b4b4` / `gray-12` `#eeeeee` |

Values come from the `@radix-ui/colors` 3.0.0 package (MIT): `gray.css`,
`gray-dark.css`, `gray-alpha.css` and `gray-dark-alpha.css`. If the owner
wants "blacker", the page can be `#0a0a0a`, with cards `#141414` and raised
`#1c1c1c`; keep the same alpha rings. Run `tests/theme-contrast.test.js`
against whichever is chosen. Primary text must stay ≥ 7:1 and muted ≥ 4.5:1
when it is text.

### 3.3 Exact shadow stacks (Radix Themes `shadow.css`, MIT)

Fetched from
[radix-ui/themes shadow.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/styles/tokens/shadow.css):

```css
/* LIGHT */
--box:      0 0 0 1px var(--gray-a3), 0 0 0 0.5px var(--black-a1),
            0 1px 1px 0 var(--gray-a2), 0 2px 1px -1px var(--black-a1), 0 1px 3px 0 var(--black-a1);   /* Radix shadow-2: cards */
--box-hover:0 0 0 1px var(--gray-a3), 0 2px 3px -2px var(--gray-a3),
            0 3px 12px -4px var(--black-a2), 0 4px 16px -8px var(--black-a2);                          /* shadow-3 */
--float:    0 0 0 1px var(--gray-a3), 0 12px 60px var(--black-a3), 0 12px 32px -16px var(--gray-a5);   /* shadow-5: popover/menu */
--modal:    0 0 0 1px var(--gray-a3), 0 12px 60px var(--black-a3), 0 16px 64px var(--gray-a2),
            0 16px 36px -20px var(--gray-a7);                                                          /* shadow-6: dialog */
--inset:    inset 0 0 0 1px var(--gray-a5), inset 0 1.5px 2px 0 var(--gray-a2), inset 0 1.5px 2px 0 var(--black-a2); /* shadow-1: inputs, wells */

/* DARK (Radix dark overrides + 1px top highlight) */
--box:      inset 0 1px 0 rgb(255 255 255 / 0.04),
            0 0 0 1px var(--gray-a6), 0 0 0 0.5px var(--black-a3),
            0 1px 1px 0 var(--black-a6), 0 2px 1px -1px var(--black-a6), 0 1px 3px 0 var(--black-a5);
--box-hover:inset 0 1px 0 rgb(255 255 255 / 0.06),
            0 0 0 1px var(--gray-a6), 0 2px 3px -2px var(--black-a3),
            0 3px 8px -2px var(--black-a6), 0 4px 12px -4px var(--black-a7);
--float:    inset 0 1px 0 rgb(255 255 255 / 0.06),
            0 0 0 1px var(--gray-a6), 0 12px 60px var(--black-a5), 0 12px 32px -16px var(--black-a7);
--modal:    inset 0 1px 0 rgb(255 255 255 / 0.06),
            0 0 0 1px var(--gray-a6), 0 12px 60px var(--black-a4), 0 16px 64px var(--black-a6),
            0 16px 36px -20px var(--black-a11);
--inset:    inset 0 -1px 1px 0 var(--gray-a3), inset 0 0 0 1px var(--gray-a3),
            inset 0 3px 4px 0 var(--black-a5), inset 0 0 0 1px var(--gray-a4);
```

- The `black-aN` values are rgba black at
  .05/.1/.15/.2/.3/.4/.5/.6/.7/.8/.9/.95 (`black-alpha.css`).
- The dark inner top highlight (`inset 0 1px 0` white at 4–6%) is the "1 px
  light top edge" the repo already credits to coss ui. Keep it at ≤ 6%; above
  that it reads as a bevel.
- Radii: 6 (controls, chips, tooltips), 10 (cards), 12 (menus, popovers,
  dialogs), 16 (sheets, fullscreen) (from Geist materials). Child radius =
  parent radius − padding (concentric; Vercel).
- Never `background:` shorthand over shadows; use `background-color`.
- Shadows stay translucent (Geist).

### 3.4 Glass: only floating chrome

Use glass for the top bar (only once content scrolls under it), the Dock, the
⌘K palette, the quick-chat panel on wide screens, and the reader's folded
strips. Never use it on cards, panels or anything in the content layer. This
matches Apple, which positions Liquid Glass as the functional layer above
content ([Apple Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/liquid-glass)),
and Linear's own rebuild, which applied it to its tab bar and scroll edges,
**dropped refraction** because it "can reduce readability in dense
interfaces", and draws **solid outlines when Increase Contrast is on**
([Linear liquid glass](https://linear.app/now/linear-liquid-glass)).

```css
.chrome-glass {
  background-color: color-mix(in oklab, var(--page) 78%, transparent);
  backdrop-filter: blur(16px) saturate(140%);   /* ≤20px: large blur is slow (Rauno) */
  box-shadow: var(--float);                     /* ring + soft drop + top highlight */
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .chrome-glass { background-color: var(--page); backdrop-filter: none; }
}
@media (forced-colors: active) { .chrome-glass { border: 1px solid CanvasText; } }
```

Rauno warns that large `blur()` values in `backdrop-filter` are slow, and that
blurring filled rectangles causes banding
([interfaces](https://interfaces.rauno.me/)). Add a scroll-edge fade under the
top bar (a 24 px mask gradient), which is Linear's soft scroll edge.

### 3.5 Noise

- **Inside the app: none.** Flat tonal steps are the premium signal.
- **Marketing hero only, optional:** a static bitmap grain at **2–3% opacity**
  with `mix-blend-mode: soft-light`, lower in dark, painted once (not an SVG
  filter per tile; the repo already measured that as slow). Guides put a
  barely visible UI texture at 0.03–0.12 and say above 0.15 it "reads as dirt"
  ([skill-wiki noise](https://skill-wiki.github.io/atom/frontend-design/pattern-svg-noise-grain-texture));
  CSS-Tricks and Frontend Masters cover the technique
  ([CSS-Tricks](https://css-tricks.com/?p=351302),
  [FM grainy gradients](https://frontendmasters.com/blog/grainy-gradients/)).
  There are no gradients to de-band, so the low end is enough.

---

## 4. Detail checklist (the review gate for every page)

Sources: [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines)
(MIT, also an `AGENTS.md` at
[vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines);
add it to the repo's agent docs) and
[Rauno, Interfaces](https://interfaces.rauno.me/).

**Focus**

- Every focusable element has a visible ring via `:focus-visible`
  (`:focus-within` for groups).
- Draw it with box-shadow, not outline ([Rauno](https://interfaces.rauno.me/)),
  with a forced-colors fallback.
- Spec: `box-shadow: 0 0 0 2px var(--page), 0 0 0 4px var(--focus)`, where
  `--focus` is `gray-12` in both modes, or the accent step 8. This meets WCAG
  2.4.13 (an area at least a 2 px perimeter, with ≥ 3:1 change;
  [WCAG](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)).
- Sticky bars never cover the focused element: `scroll-margin-top` equals the
  top bar height.

**Hit targets**

- At least 24×24 ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)),
  and 44 on touch. Expand small visuals with a pseudo-element (Vercel).
- Checkbox and label share one target. No dead zones between list items: use
  padding, not margins (Rauno).

**Numbers**

- `font-variant-numeric: tabular-nums` on every table, timer, score, XP,
  rank, percentage and chart axis (Vercel, Rauno).
- Use the ellipsis character `…`, curly quotes, and `&nbsp;` in "10&nbsp;MB"
  and "⌘&nbsp;K" (Vercel).

**Typography**

- `text-wrap: balance` on h1–h3, captions and card titles (Chromium ≤ 6
  lines). `text-wrap: pretty` on paragraphs
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap), Baseline
  since March 2024).
- No weights below 400; 500–600 for headings; never change weight on hover or
  selected (it causes layout shift); `-webkit-font-smoothing: antialiased`;
  `-webkit-text-size-adjust: 100%` (Rauno).
- Inputs are at least 16 px on mobile (Vercel, Rauno).

**Selection**

- `::selection { background: color-mix(in oklab, var(--gray-12) 18%, transparent); color: inherit; }`,
  a neutral selection rather than the browser blue. Unset any gradient text
  on selection (Rauno; [web.dev accent-color](https://web.dev/articles/accent-color)
  shows the brand `::selection` pattern).
- `accent-color: var(--gray-12)` tints the native checkbox, radio, range and
  progress (web.dev).

**Scrollbars**

- `color-scheme: light` / `dark` on `<html>` per mode, so native scrollbars
  and controls follow the theme
  ([Chrome dark-mode guide](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode)).
- Show only useful scrollbars, and test with macOS "Show scroll bars: Always"
  (Vercel).
- `scrollbar-gutter: stable` on the app scroller stops layout jump
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-gutter),
  Baseline 2024).
- Inner panels: `scrollbar-width: thin; scrollbar-color: var(--gray-a7) transparent;`
  ([MDN scrollbar-color](https://developer.mozilla.org/en/Web/CSS/scrollbar-color);
  ignored on macOS overlay scrollbars).
- `overscroll-behavior: contain` in modals and drawers (Vercel).

**Cursor and OS-native feel**

- Native links (`<a>`) for all navigation, so ⌘-click and middle-click work
  (Vercel).
- Hover only on `(hover: hover)`. Remove the iOS tap highlight and give a
  pressed state instead. `touch-action: manipulation` (Rauno, Vercel).
- Menus open on `mousedown`; use a prediction cone for submenus (Rauno).
- No `user-select` inside buttons (Rauno).
- `<meta name="theme-color">` per mode (Vercel).
- Platform shortcut glyphs (⌘ on Mac, Ctrl elsewhere) (Vercel).

**States**

- Hover, active and focus each have more contrast than rest (Vercel).
- Every screen has empty, sparse, dense and error states, and a next step
  (Vercel).
- Loading buttons keep their label. Optimistic updates roll back (Vercel,
  Rauno).

**Layout**

- Optical ±1 px adjustments are allowed (Vercel).
- `minmax(0, 1fr)` columns (repo rule).
- Account for the notch with `env(safe-area-inset-*)` (Vercel).

**Decor**

- Decorative layers get `pointer-events: none` (Rauno). There should be
  almost none left.

---

## 5. Data viz in a monochrome system

**Colour rules**

- **Greys carry the data; the accent means "you" or "now".** Datawrapper's
  survey of style guides: grey for context and less important data, lighter
  greys for gridlines, darker for titles; finn.no keeps the brand colour for
  single-series charts and Mailchimp's accent is used "only as the sole
  colour"; Pew uses "shades of a single hue in most charts"
  ([Datawrapper](https://www.datawrapper.de/blog/colors-for-data-vis-style-guides)).
- **Sequential ramps** need a wide lightness range (Datawrapper defaults
  average 69 points).
- **Never colour alone:** add labels or patterns
  ([Vercel](https://vercel.com/design/guidelines)).
- **Colour-blind-safe** state colours (Vercel); use APCA for contrast checks
  (Vercel).

**Chart specs**

| Chart | Spec |
|---|---|
| **Line / area** | Main series: `gray-12`, 1.5 px, no fill or a 6% `gray-a3` fill. Comparison (cohort, average): `gray-8`, 1 px dashed 3/3. "You": the accent, 2 px, with a 3 px end dot. Gridlines horizontal only, `gray-a3`, 1 px, 3–5 lines. Axis text `gray-11` 11–12 px, tabular. No legend boxes: label line ends directly. |
| **Bars** | `gray-a8` bars; the current or selected bar is `gray-12` (or the accent); 2 px top radius; gap = 30% of bar width. Value labels inside the axis, tabular. |
| **Sparklines** | 64–96 × 20 px, 1.25 px `gray-11` stroke, no axes, the last point a 2.5 px dot in `gray-12`; the delta as text beside it ("+12"), coloured only if it is a state. |
| **Heatmap** (streak, activity, topic mastery) | Five levels in **one hue**. Empty: `gray-3` (light) / `gray-3` dark. Then the accent at alpha steps a4, a6, a8 and solid step 9, or a pure grey ramp `gray-a4 → gray-a7 → gray-a10 → gray-12` for full monochrome. 10–12 px square cells, radius 2, 2 px gaps; tooltip with an exact count and date; legend "Less ▢▢▢▢▢ More". Fixed thresholds per the product (GitHub scales to the visible range, which confuses users: [GitHub discussion](https://www.Github.com/orgs/community/discussions/23261)). |
| **Progress ring** (lesson done, mastery, gauge) | Track `gray-a3`, arc `gray-12` (accent only for the one "current" ring), stroke 3 px at 32 px, 4 px at 48–64 px, round caps, start at 12 o'clock, clockwise. The value centred, tabular, unit in the label beside it, not in the ring. Threshold colours only at real product breakpoints (warning or error), never decorative. `role="progressbar"` plus `aria-value*`, paired with a visible label (pattern from [Geist Gauge](https://vercel.com/geist/gauge)). |
| **Progress bar** | 4 px (6 on touch) `gray-a3` track, `gray-12` fill, radius full, width animated via `transform: scaleX` 300 ms `--ease-out`. No gradients or stripes. |
| **Stat tile** | A label (sentence case, `gray-11`, 13 px), the value (NumberFlow, 28–32 px, 500 weight, tabular), the delta (12 px, state colour only if it means something), an optional sparkline. Flat box (`--box`). |

**Libraries (licences checked)**

- **Recharts**: already installed; enough for most charts. Restyle through one
  theme object.
- **uPlot**: MIT, about 50 KB, 166k points in about 25 ms
  ([repo](https://github.com/leeoniya/uPlot)). Use it for long time series
  (judge timings, live stats).
- **Tremor**: Apache-2.0 ([repo](https://github.com/tremorlabs/tremor)). A
  source of pattern code (spark charts, tracker, category bar, progress
  circle) to copy and restyle, as AGENTS.md asks.
- The session's **dataviz skill** gives a colour validator. Run it on the
  final ramps.

**Motion in charts:** none on load. On data change, transition 300 ms
`--ease-out`. Tooltips follow the pointer with no easing lag.

---

## 6. Concrete work list for the build agent (icons, motion, surface)

1. Add `client/src/icons/Icon.tsx` (wrapper: 1.5 stroke, `nonScalingStroke`,
   sizes 16/20/24, `aria-hidden` by default) and a lint rule banning direct
   `lucide-react` imports. Migrate all 257 imports, deleting icons per §1.2 as
   you go.
2. Draw the about 24 Nexora Line glyphs (§1.3) and add `/dev/icons` and the
   SVG lint test.
3. Regenerate the favicons, manifest icons and Tauri icon from the mark
   (§1.4). Change the manifest and `theme-color` to the neutral page colour.
   Build the OG template.
4. Replace the avatar fallback with monograms (§1.6).
5. Add `styles/motion.css` tokens (§2.2) and a `<RouteTransition>` using
   `<ViewTransition>`. Remove `FeatureFx`, `Specks`, meteors, shine borders
   and `ui-neon`.
6. Replace the materials with the §3.2 and §3.3 tokens. Delete
   `materialLayers.ts`, `box-textures.mjs` and the Box material settings,
   including the admin controls, with a migration that ignores saved values.
   Add `.chrome-glass` (§3.4).
7. Apply the §4 checklist globally (focus ring, selection, scrollbars,
   `color-scheme`, `text-wrap`, tabular numbers) in base CSS.
8. Restyle charts per §5, with one chart theme module.
9. Update AGENTS.md "Design and UI conventions" to match. Several current
   rules (materials, FeatureFx, specks) would be retired by this redesign, so
   the owner must approve that change explicitly.
