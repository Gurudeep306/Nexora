# 07 — Landing, sign-in, onboarding and brand touchpoints

Research for the final NexoraGuru redesign. Two themes only, black and white. Research date: 2026-12-16.

**How this was researched.** About 45 searches and page reads. Primary sources are the live sites themselves (linear.app, vercel.com, raycast.com, brilliant.org, anthropic.com, mercury.com, cursor.com, zed.dev, planetscale.com, daylightcomputer.com, teenage.engineering, boot.dev, joshwcomeau.com), plus official docs (Vercel, React Email, Tauri, web.dev, MDN, Evil Martians) and the galleries.

**Limits.** WebFetch returns only the text of a page, not its look. For colour, type and layout this report relies on the webdesignhot DESIGN.md extractions and the foundries' own pages. Those extractions are third-party and say they are approximate, so treat every hex value as a starting reference, not a spec. land-book.com refused the request (403), and Godly's gallery did not come up in search.

**Current state checked in the repo.**
- The hero and sections are in `client/src/pages/LandingPage.tsx`.
- The still pictures are in `client/public/landing/*.webp`.
- The brand files are in `client/public/brand/*`.
- The reset email is plain inline HTML in `src/email.js` (around line 106).
- There is a `client/src/pages/NotFoundPage.tsx`.
- **Stale alt text found:** `client/index.html` line 24 has `og:image:alt` = "The NexoraGuru NG mark, drawn as a graph…". The mark is now the "One line" ink mark, so the alt text, and likely `og-image.png`, are out of date.

---

## 1. The most premium landing pages of 2025–2026: what makes each one unique

| Site | Hero composition | Type | Product imagery | Signature motif | Mono? |
|---|---|---|---|---|---|
| **Linear** (linear.app) | Headline "Where your teams plan, build, and review software", then "Get started" and "Request a demo". A numbered 4-step flow (Intake, Plan, Build, Review) follows. Headlines use the pattern "Short phrase. Longer explanation." | Inter Variable at weight 510 (an odd, signature weight), with OpenType `cv11` and `ss03`. Hero is 80px, line-height 1.0, tracking -0.025em. Berkeley Mono for shortcut chips. | The product screenshot sits in its own card, not full-bleed. No illustrations or orbs. | One near-white pill CTA on near-black (#08090a / #010102). Depth from tonal layering, not shadows. Indigo for accents only. Linear's 2025 refresh moved to *warmer, less saturated grays* and "structure should be felt, not seen". | Near-monochrome dark |
| **Vercel** (vercel.com) | Left-aligned 72px Geist headline, a black pill plus a white outlined button. A conic-gradient corner accent rotates slowly (frozen under reduced motion). | Geist Sans and Geist Mono (OFL). Mono uppercase eyebrows and tabular numerals. | Dashboard screenshots in fixed-ratio cards. Customer logos tinted monochrome. | Black and white brand (#000/#fff). Blue only for links and focus. Dense changelog rows with mono dates. | **Yes, black/white** |
| **Stripe** | Light Söhne headlines at weight 300 (56px, tracking -1.4px). The famous gradient appears only in the hero. | Söhne with `ss01`; Source Code Pro. | Live animated product demos. | Thin-weight display type, blue-tinted layered shadows. Stripe Press uses Ivar serif and solid colour blocks. | No |
| **Raycast** | Headline "Your shortcut to everything." Near-black #07080a, 64px Inter 600, a near-white pill CTA, and a live-HTML command-palette mockup as the visual. | Inter `ss03`, JetBrains Mono keycaps. | The real launcher UI rebuilt in HTML. | **Keycaps.** Every shortcut is a real `<kbd>` with an inset gradient, and a keyboard graphic carries the four values. Short headlines that end in a period ("Take the short way."). Dark only. | Near-mono dark plus one red stripe |
| **Cursor** | 72px headline at weight **400** (no bold anywhere) on cream #f7f7f4, ink button plus ghost link, then a centred live IDE mockup card. | Custom CursorGothic, JetBrains Mono labels. | A multi-pane HTML IDE, diff tints. | ↗ and → glyphs on every link. Orange only as selection colour. No gradients in chrome. | Warm near-mono |
| **Anthropic** | Large left-weighted headline on cream #faf9f5. Body in a narrow column. One dark button. No gradients or animation. | Custom Anthropic Sans, Serif and Mono (BSPK, 2025). Earlier: Styrene plus Tiempos (studio Geist). | Earth-tone editorial spot illustrations. | One clay moment per view. Hairline rules. Serif italics for emphasis. ANTHROP\C wordmark. | Warm near-mono |
| **Harvey** | Warm near-black #0f0e0d (never #000). Serif headline 72–96px at **weight 400**. One ivory CTA. | Serif display plus sans UI. | Media prepared for the dark ground. | *Ivory is the only accent.* No gradients, glow, parallax or "AI sparkle". 4px corners. | **Yes, ink and ivory** (closest to "black and white premium") |
| **Granola** | 68px book serif (Quadrant) at line-height 1.0, a light 24px sans deck, round olive pill, then a notebook mockup of raw notes beside enhanced notes. | Serif display plus humanist sans. Old-style numerals. | Two-up before/after product view. | Paper-grain overlay at about 6% on one section. Oversized quote mark. Emphasis by colour, not weight. | Near-mono cream |
| **Mercury** | Headline "Radically different banking" with an email field above "Open account". | — | Minimal abstract line art, a card-corner close-up. | Swirl emblem. Two-line punchy headlines. | Dark, near-mono |
| **Apple** | 96px semibold, centred. Edge-to-edge panels that alternate light/dark/light with no dividers. | SF Pro Display/Text. | Scroll-pinned product reveals. | 980px pills, one action blue, 18/28px tile corners, 12px gutters. | Alternating B/W |
| **Daylight** | Headline "The computer, de-invented." Calm manifesto tone, lowercase line breaks. | — | Outdoor sun photography. | The sun as an idea: "goodbye, blue light". Founder's PBC note near the end. | Warm |
| **Teenage Engineering** | Lowercase nav, ALL-CAPS short copy, hard line breaks, numbered image grid (advent doors). | Utilitarian. | Product as object. | Numbered things, catalogue feel. Footer with a Stockholm address. | Mostly mono |
| **Zed** | "The world's fastest IDE. Open source." | — | Real code panes. | "Est. 2021" tag. | Mono-ish |
| **PlanetScale** | Text-heavy, single column. Headline "The world's fastest and most scalable cloud databases". | — | **ASCII box-and-arrow diagrams.** | Text-first, engineering honesty. | Mono |
| **Fly.io** | Mackinac serif on deep violet, cream "reading panels". | Serif + grotesque + Fragment Mono. | — | "A PaaS that dresses like a small-press magazine": magazine spread rhythm. | No |
| **Clerk** | Dark #131316, Geist 64/700, mono pill eyebrow. **The live `<SignIn/>` component is the hero visual.** | Geist. | Live components instead of screenshots. | Hairlines, glassy nav. | Dark + violet |

**Education sites**

- **Brilliant** (brilliant.org).
  - Hero: "Your personal tutor for math and coding", with an audience split ("I'm a learner" / "I'm a parent or teacher").
  - Dark #0c0e16, one coral CTA colour, and a custom rounded sans at 88px bold.
  - The hero device is *animated geometry*, which turns static on phones.
  - Shows learning through real interactive problems and a Python editor with Run. The tagline "a tutor, not a cheating machine" matches Guru's Leak Guard exactly.
- **Boot.dev**: "Learn to code. Then go 10x with AI." The CTA "Write some code (2 min)" puts the learner in the product at once. It is heavily gamified (XP, a wizard, guilds). *That is the opposite of what the owner wants.* Borrow only the "try it now in 2 minutes" CTA.
- **Josh Comeau**: warm, casual, with emoji and sound toggles. Its strength is interactive in-article demos. The tone is too playful for Nexora, but "a demo is the illustration" carries over.
- **Frontend Masters** now redirects to master.dev (301). Note only.

**Galleries checked**

| Gallery | What it showed |
|---|---|
| saaslandingpage.com | A "Dark" tag. December 2026 features include Corridor, Baseten, AnimeJS Editor. |
| siteinspire.com | Categories "Typographic" (2,114 sites) and "Minimal" (867). |
| Lapa Ninja | Black, white and gray colour collections. |
| Awwwards | No education Site of the Day for 2025 found. Mathical (SOTD 23 Nov 2025) is the nearest. |
| Godly | Says it has featured over 1,000 sites and is selective. Its gallery did not load. |

**What the top tier shares (this is the bar):**

1. **One display face with character, set big and *light*.** Linear 510, Cursor 400, Harvey and Granola serif at 400, Stripe 300. Heavy bold type reads as "template".
2. **Real product, not illustration.** Live HTML mockups (Raycast, Cursor, Clerk) beat screenshots, and screenshots beat illustrations.
3. **One signature motif repeated everywhere:**
   - Raycast: keycaps
   - Linear: numbered flow
   - Harvey: ivory
   - Teenage Engineering: numbered catalogue
   - PlanetScale: ASCII diagrams
   - Granola: paper grain
4. **One accent at most.** The most premium are effectively monochrome (Vercel, Harvey, Linear, Teenage Engineering).
5. **Section rhythm** of 96–160px, alternating tone bands (Apple, Fly.io, Granola). The page ends on a big CTA plus a calm multi-column footer, often with a place name (Teenage Engineering: Stockholm; PlanetScale: San Francisco).
6. **Copy:** short declaratives ending in a period. "Short phrase. Longer explanation."

---

## 2. Three landing concepts for NexoraGuru

All three:
- are black and white only;
- keep the clay full stop of the One-line mark as the *only* non-neutral moment on the page (Anthropic's "one clay moment per view" rule);
- keep the owner's rule that **nothing moves on the landing**. The "drawing" ideas below are still images, or one stroke drawn once on load that is skipped under reduced motion. That one stroke needs the owner's explicit OK, because it breaks "nothing moves".

Every number used is from AGENTS.md:
- 3,987 GATE questions
- 54 papers, 1991–2026
- 69 subject maps
- 30+ judge languages
- 5 solution languages
- 11 Rift tiers

### Concept A — "One line" (the ink concept, recommended)

The identity *is* the pen. The logo is one unbroken stroke, so the whole site is drawn with one hairline that never breaks: it runs down the page, turns into section dividers, underlines the current nav item, and ends in the clay full stop at the final CTA.

The references are Harvey (ink and ivory, serif at weight 400) and Anthropic (one clay moment).

- **Type**:
  - Display serif at weight 400, very large (88–112px desktop): Instrument Serif (OFL, display-only, has an italic). Or Newsreader or Fraunces (OFL) for a text serif.
  - UI in Geist Sans (OFL) or Inter.
  - Code in Geist Mono or JetBrains Mono.
  - For Hindi lines, Tiro Devanagari Hindi (OFL, has a Latin companion).
- **Colours**:
  - Dark: warm ink #0f0e0d-like page, ivory text, never pure #000.
  - Light: paper-white page, ink text.
- **Sections:**
  1. **Nav**: mark at the left, 4 links, "Sign in" as text, one ink pill "Start free".
  2. **Hero**:
     - Left-aligned serif headline in two lines, e.g. "Computer science, / drawn one line at a time."
     - A one-line sans deck that says what it is: animated lessons, GATE past papers, a judge.
     - One ink button and one text link "See a lesson →".
     - To the right, or below on phones, a still of a lesson animation frame (`reader-dark/light.webp`), with the hairline coming out of the mark and running into the picture's frame.
  3. **"What's inside" as a ledger, not cards.** Four rows separated by hairlines (lines between rows are allowed by the repo rule), Teenage Engineering-style numbering 01–04:
     - 01 Courses — 69 subject maps
     - 02 GATE — 3,987 questions from 54 papers, 1991–2026
     - 03 Judge — 30+ languages
     - 04 Live and Community

     Each row has a serif title, one plain line, and a small still on hover-free display.
  4. **"Watch it run."** One large frame of a real binary-search animation, captioned as a figure ("Fig. 1 — binary search, step 4 of 9"). Captions are in the mono face, like a textbook figure.
  5. **GATE spread.** A Fly.io-style tone flip (an ivory panel inside the dark page, or the reverse). A still of the GATE practice screen and the true number line.
  6. **Questions** (FAQ) in two columns: a serif question, a sans answer.
  7. **Closing CTA**: "The first idea takes ten minutes" (existing true copy), with the hairline ending in the **clay full stop** beside the button.
  8. **Footer**:
     - Columns: Learn, GATE, Practice, Community, Company.
     - "Made in India" with the city.
     - The desktop-app links.
     - "Est." year, the Zed motif.
     - The full-size One-line mark as a quiet watermark-free sign-off.

Why it is unique: no other education site is built on a single drawn line, and it comes straight from the logo.

### Concept B — "The textbook" (editorial or academic press)

NexoraGuru as a beautifully set CS book, in the tradition of Stripe Press and Fly.io's "small-press magazine".

- **Type**: serif text and display (Newsreader or Source Serif 4, OFL) with old-style numerals, small caps for labels (not tracked capitals in the app), mono for figures.
- **Grid**: a book grid with a wide margin column holding marginalia: definitions, "see also", and figure numbers.
- **Sections:**
  1. **Title page**: "NexoraGuru", subtitle, an "Est." line, and a contents list that *is* the navigation (Chapter 1 Courses … Chapter 5 Live).
  2. **Preface**: three sentences from the founder, signed. This is honest and personal; Daylight does the same with its PBC note.
  3. **Each "chapter"** is one product area with a figure plate (a still of the real screen) and a margin note with the true number.
  4. **Index-style FAQ.**
  5. **Colophon footer**: the typefaces used, made in India, the open-source credits (Tailark, Radix and so on). Colophons signal craft.
- **Visual device**: figure plates with mono captions ("Plate 3 — the GATE exam console, dark").
- **Light mode** is the natural home: paper white with ink. Dark mode is "night reading", ivory on warm black.

### Concept C — "The console" (developer-native, keyboard first)

The references are Raycast (keycaps), Linear (numbered flow), PlanetScale (ASCII diagrams) and Vercel (black and white Geist).

- **Type**: Geist Sans and Geist Mono only. A large light headline (weight 400–500).
- **Visual device**: real `<kbd>` keycaps and a live ⌘K command-palette mock as the hero visual. A still of the real palette, or a static HTML rendering of it with real entries: "Open GATE 2024 Set 1", "Binary search lesson", "Run in C++".
- **Sections:**
  1. **Hero**: "Press ⌘K. Learn anything in CS." (adjust to what is true), with keycaps.
  2. **A numbered flow**: Learn → Practise → Test → Review (Linear's Intake/Plan/Build/Review device), each with a still.
  3. **"30+ languages"** as a monospaced grid of the real language names (text, not logos).
  4. **ASCII-style diagram** of how a submission is judged. It must be true to the real judge pipeline.
  5. **CTA**: "Start free" plus the desktop download as a second action.
  6. **Footer** with a mono status line (for example "Made in India · Mac & Windows app").
- Risk: it may look like "another dev tool". It needs the One-line mark and the clay full stop to stay Nexora.

**Recommendation.**
- Concept A for the landing and identity.
- Borrow B's figure captions and colophon for the notes, lessons and print styles.
- Borrow C's keycaps for the shortcut sheet and ⌘K palette inside the app.

**Rules the third agent must keep.**
- One ink button per screen.
- No gradient text, glows or orbs.
- Stills of the real product in both modes (`scripts/landing/capture.cjs`).
- Every number checked before shipping.
- Light/Dark switch only.

---

## 3. Sign-in, sign-up, onboarding and reset

**What the best do**
- **Linear**: a minimal, email-first sign-up with **magic link by default** (logrocket, authgear).
  - Its onboarding asks light or dark right after the welcome screen.
  - It then teaches **⌘K** with a big on-screen keyboard before you do anything.
  - Then: join a team, invite, email preferences.
  - You can replay the tour from ⌘K ("welcome tutorial"). "?" opens a searchable shortcuts sheet (Linear changelogs 2019 and 2021; uxdesign.cc and Candu teardowns).
- **Clerk**: the card stack is logo → "Sign in to X" → social buttons (stacked under about 360px) → "or" divider → email → one Continue button → a "Don't have an account?" link. The live component is its own hero.
- **Notion**: Google, Apple and email.
- **Vercel**: streamlined developer sign-up (Git providers first).
- **GitHub**: "Sign in with a passkey" as a plain link at the bottom.

**Recommendations for NexoraGuru (keep the existing Google/GitHub browser hand-off for the desktop app)**

1. **Layout.** A single centred column (about 380px) on the solid page, mark on top, with a serif title "Welcome back" or "Create your account".
   - Drop the side marketing panel, or reduce it to one still image plus the "Get the app" capsule.
   - Premium sign-in pages are quiet.
2. **Order.**
   - Continue with Google, then Continue with GitHub, as full-width neutral buttons with monochrome glyphs.
   - Then a hairline "or".
   - Then the email field and Continue (the one ink button).
   - Then "Forgot password?" as quiet text.
3. **Passkeys.**
   - Add `autocomplete="username webauthn"` on the email field.
   - Make a conditional `navigator.credentials.get({mediation:'conditional'})` call on page load (web.dev).
   - Offer "Create a passkey" after a password sign-in.
   - Abort the conditional call before showing an explicit passkey button.
   - This is free and makes the page feel current.
4. **Two-step email.** Show the email field first and the password on the next step. This matches the passkey/autofill flow and Linear's calm.
5. **Errors** sit inline under the field in plain words, never as toasts. Keep "never reveal whether an account exists".
6. **Reset page** (`/reset/<token>`):
   - Same shell.
   - Title "Choose a new password".
   - A strength hint as text, not a coloured bar.
   - Success screen: "Password changed. Other devices were signed out." with one button "Sign in".
   - An expired link says so plainly and offers "Send a new link".
7. **First-run onboarding, without gamification.** Linear's pattern adapted, 4 screens at most, each skippable, each with a single choice:
   1. Light or Dark, with a live preview of the two tones.
   2. What brings you here: GATE CSE, GATE DA, DSA / placements, or university courses. This sets the home page and the GATE paper.
   3. **Learn the one key**: ⌘K / Ctrl K shown as real keycaps (the Raycast motif). "Press it now" is the only interactive step.
   4. "Your first lesson": one recommended lesson, and the Start button.

   - No XP burst, badges, confetti or mascot on this flow. Rift tiers and streaks stay inside the app, quiet.
   - Make it replayable from ⌘K ("Welcome tour"), like Linear.
   - Offer the desktop app on the last screen only on desktop.

---

## 4. Brand touchpoints

**404 / 500** (`client/src/pages/NotFoundPage.tsx` plus a server 500 page)
- Good 404s admit the mistake fast, sound like the brand and give one way forward (uxpin, digitalsilk roundups). Developer sites often use a terminal joke (Colorlib's curl-style template). GitHub's parallax is too playful for Nexora.
- **Proposal**:
  - A large serif "404" at weight 400.
  - The line "This page isn't on the map."
  - The One-line mark drawn with its stroke stopping short: the clay dot sits where the line broke off. A still SVG.
  - The search field (the ledger line) with "Closest pages" from `lessonSearch`.
  - BackButton.
- **500**: "Something broke on our side." Show a request id in mono, a "Try again" button, and a status note. No illustration. Same shell.

**Loaders.** Keep `MarkLoader` (writing the One-line mark). It is already the right idea.
- One stroke speed everywhere.
- Ink only. The clay dot appears last.
- Under reduced motion, show the finished mark with a quiet "Loading…" text.
- Skeletons are solid neutral blocks with no shimmer gradient, or a very low-contrast pulse.

**Emails.** React Email (MIT, `github.com/resend/react-email`).
- Components include Html, Head, Container, Heading, Button, CodeBlock, Font and Tailwind.
- It renders to HTML plus plain text for any provider, including Brevo and Resend, which the site already uses.
- The gallery react.email/examples has open recreations: "Linear / Login Code", "Notion / Magic Link", "Vercel / Invite User", "Stripe / Welcome". Use the Linear login-code and Notion magic-link ones as the base for reset and verify emails.
- **Spec**:
  - A 480px white card in both themes (email dark mode is unreliable). The mark is a PNG with the clay dot.
  - A serif headline via the Font component, falling back to Georgia.
  - One ink button. The link is also written out in mono.
  - A footer with "Made in India", the reason you got the email, and the address.
- Replaces the inline HTML in `src/email.js`.

**Push notifications** (`public/sw.js`)
- Use `showNotification` with `icon` (the NG mark on an ink tile, 192px) and `badge` (a monochrome silhouette, about 96px; Android masks it to a silhouette).
- `image` only for a shared question figure, never for code (rule kept).
- Actions: Reply / Open for messages, Join for calls.
- Don't combine `silent` and `vibrate` (it throws a TypeError).
- `renotify` needs a non-empty `tag`.
- Titles in sentence case, no emoji.

**Open Graph images**
- `@vercel/og` is built on **Satori (MPL-2.0)** plus Resvg and runs on plain Node. The size is 1200×630.
- Only ttf, otf and woff fonts. Flexbox and a CSS subset. A 500KB bundle limit for @vercel/og.
- `satori` plus `@resvg/resvg-js` work directly in the Express server with no Vercel dependency.
- **Per-page cards**:
  - Ink or paper background.
  - The serif title of the lesson or GATE question (the subject and year, never the answer).
  - A mono breadcrumb (`Courses / DSA / Binary search`).
  - The One-line mark bottom-left and the clay dot.
  - Cache on disk.
- Add `Allow: /api/og/*` to robots.txt.
- Fix the stale `og:image:alt` in `client/index.html`.

**Favicon set** (Evil Martians)
- `favicon.ico` 32×32 with `sizes="32x32"`.
- `icon.svg` with `@media (prefers-color-scheme: dark)` recolouring the ink and keeping the clay dot.
- `apple-touch-icon.png` 180 with padding and a background.
- `icon-192` and `icon-512`.
- A 512 maskable icon with the mark inside the central 409px circle (check at maskable.app).
- `public/brand/` already has most of these. Make sure `favicon.svg` is the One-line mark with a dark-mode media query, and drop extra sizes (16/48) unless they are needed.

**Desktop app window** (Tauri 2, `desktop/`)
- **macOS**: `TitleBarStyle::Transparent` or `Overlay` with a hidden title. The page background runs under the traffic lights, and the top bar leaves a 78px left inset.
- **Windows**: `decorations: false` with a custom HTML title bar using `data-tauri-drag-region`.
  - Grant the window permissions in a capability file (`core:window:allow-close`, `allow-minimize`, `allow-toggle-maximize`, `allow-start-dragging`).
  - Add CSS `app-region: drag` for touch and pen.
  - Double-click toggles maximise.
  - Minimise, maximise and close as quiet glyph buttons; close turns red only on hover (Windows convention).
- **Effects**: the `window-vibrancy` crate (Mica/Acrylic on Windows, vibrancy on macOS) needs `transparent: true` and, on macOS, `macOSPrivateApi`. Use it only for the sidebar, if at all, and keep solid boxes. Note: this conflicts with "solid, not glass"; recommend not using it.
- Set the window `backgroundColor` to the theme page colour so there is no white flash on launch.

**PWA splash**
- Android builds the splash from the manifest: `name`, `background_color` (use the dark page colour, since dark is the default) and the 512 icon.
- iOS ignores the manifest for splash. It needs per-device `apple-touch-startup-image` links with `media` queries, and reports say it is unreliable since iOS 16.4.
- Recommendation: set `background_color` and `theme_color` to the dark ink, and keep `client/index.html`'s boot screen (the CSS-written mark) as the real first paint. Don't invest in iOS startup images.

**Certificates**
- None exist today (no certificate code found). If ever added (course or GATE mock completion):
  - A4 landscape page.
  - Serif name, the One-line mark, the clay dot as the seal.
  - A verification URL and QR (`/verify/<id>`).
  - Print CSS plus a server-rendered PDF.
  - Only for earned completion, matching the "done only when earned" rule.

**Print styles** (notes, lessons, GATE solutions; reader.css)
- `@page { margin: 18mm 16mm; }` with page numbers via margin boxes where supported.
- Hide the nav, Dock, panels and buttons.
- Body in the serif at 11pt, ink on white, in both themes.
- Use `break-inside: avoid` on figures, tables, code and callouts (not whole articles).
- Use `break-after: avoid` on h1–h3, with legacy `page-break-*` as well.
- Use `print-color-adjust: exact` only on figures and code.
- Print link URLs after external links.
- A footer line: "nexoraguru.in/courses/… · printed <date>".
- Animations print their current frame, with the figure caption.

---

## Sources

**Sites (primary)**
- https://linear.app
- https://vercel.com
- https://www.raycast.com
- https://brilliant.org
- https://www.anthropic.com
- https://mercury.com
- https://cursor.com
- https://zed.dev
- https://planetscale.com
- https://daylightcomputer.com
- https://teenage.engineering
- https://www.boot.dev
- https://www.joshwcomeau.com
- https://frontendmasters.com (redirects to https://master.dev/)
- https://resend.com

**Official design, docs and history**
- https://linear.app/now/behind-the-latest-design-refresh
- https://vercel.com/geist/font
- https://vercel.com/design/brand
- https://github.com/vercel/geist-font
- https://type.today/en/journal/anthropic
- https://fontalternatives.com/inspiration/anthropic-styrene/
- https://rauno.me/craft/interaction-design
- https://vercel.com/design/guidelines

**Third-party extractions (approximate)**
- https://www.webdesignhot.com/design.md/linear/
- https://www.webdesignhot.com/design.md/vercel/
- https://www.webdesignhot.com/design.md/anthropic/
- https://www.webdesignhot.com/design.md/cursor/
- https://www.webdesignhot.com/design.md/granola/
- https://www.webdesignhot.com/design.md/harvey/
- https://www.webdesignhot.com/design.md/brilliant-org/
- https://www.webdesignhot.com/design.md/stripe/
- https://www.webdesignhot.com/design.md/apple/
- https://www.webdesignhot.com/design.md/clerk-com/
- https://www.webdesignhot.com/design.md/arc/
- https://www.webdesignhot.com/design.md/raycast/
- https://www.webdesignhot.com/design.md/fly-io/
- https://styles.refero.design/style/54f257e9-1d6b-4410-b94a-1dfe648ecc87 (Stripe Press)
- https://blog.logrocket.com/?p=186781

**Galleries**
- https://saaslandingpage.com
- https://www.siteinspire.com
- https://www.lapa.ninja/color/black/page/2
- https://www.lapa.ninja/color/white
- https://godly.website/info
- https://www.awwwards.com/websites/%23F6F8FA/?page=5
- https://land-book.com (403, not read)

**Fonts**
- https://fontsource.org/fonts/instrument-serif/about
- https://fontsource.org/fonts/tiro-devanagari-hindi/about
- https://www.tiro.com/fonts/tiro-devanagari-hindi
- https://github.com/tirotypeworks/indigo

**Auth and onboarding**
- https://uxdesign.cc/the-onboarding-linear-built-without-any-ab-testing-b035572ced72
- https://www.candu.ai/blog/linear-onboarding-teardown
- https://linear.app/changelog/2019-05-09-first-time-user-experience
- https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help
- https://www.saasframe.io/flows/linear-sign-up-flow
- https://www.authgear.com/post/login-signup-ux-guide/
- https://blog.logrocket.com/ux-design/authentication-ui-ux
- https://uxcam.com/blog/login-screen-examples.md
- https://web.dev/articles/passkey-form-autofill
- https://developer.chrome.com/docs/identity/webauthn-conditional-ui.md.txt

**Touchpoints**
- https://github.com/resend/react-email
- https://react.email/examples
- https://resend.com/blog/how-vercel-uses-react-email-for-next-js-conf
- https://vercel.com/docs/og-image-generation
- https://github.com/vercel/satori/
- https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs
- https://v2.tauri.app/learn/window-customization/
- https://github.com/tauri-apps/window-vibrancy
- https://docs.rs/tauri-utils/2.8.2/src/tauri_utils/config.rs.html
- https://developer.mozilla.org/docs/Web/API/ServiceWorkerRegistration/showNotification
- https://web.dev/articles/push-notifications-display-a-notification
- https://web.dev/learn/pwa/enhancements
- https://developer.apple.com/forums/thread/733490
- https://flaviocopes.com/css-printing/
- https://mgifford.github.io/ACCESSIBILITY.md/examples/PRINT_ACCESSIBILITY_BEST_PRACTICES.html
- https://www.smashingmagazine.com/2013/03/tips-and-tricks-for-print-style-sheets/
- https://uxpin.com/studio/blog/404-page-best-practices
- https://www.digitalsilk.com/web-design/web-trends/best-404-pages/
- https://colorlib.com/wp/404-error-pages/
