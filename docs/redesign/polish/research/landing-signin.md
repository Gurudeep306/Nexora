# Landing and sign-in: premium rework (owner's ask, 2026-12-18)

The owner: "it doesn't look premium at all … go through the internet, find which
premium style suits my website and go on it." This note is the research and the
choice. It replaces the "Field Journal / textbook figures" landing of 06 Part C.

## What was wrong (live, 2026-12-18)

- The hero still was ~560 px wide: a whole lesson page shrunk until no word could
  be read. Premium pages show the product large (≥ 1100 px) or crop it.
- "What's inside" was a numbered table of text; "Every subject, mapped" and
  "GATE, paper by paper" were text beside lazy pictures that showed as empty
  grey boxes until scrolled to; Practice and Live had no picture at all.
- Nothing showed the site's main promise, *every idea animated step by step*.
- Sign-in: fields drawn as a single underline, a hairline "connector" that ran
  round the column and read as a broken box, and provider buttons in Google's
  raw greys. It looked unfinished, not calm.

## Products studied (10+)

| Product | What it does well that we take |
|---|---|
| Linear (linear.app) | Dark-first near-black canvas; a two-line promise; the real product in a large framed window right under it; restraint ("its strength is what it leaves out") |
| Vercel (vercel.com, Geist) | A visible hairline grid frame as the page's structure; numbers in a row of cells; crisp sans at tight tracking |
| Raycast | Bento grid of features, each cell with its own small real visual, not an icon |
| Stripe | Proof by numbers next to the claim; one primary action per view |
| Resend / Mintlify | Product window with a soft fade at the bottom; mono only for code |
| Supabase | Feature cells that each link straight into the product |
| Brilliant | Lets the visitor *try* a problem in the hero ("everything is interactive, no videos"); tutor-style captions |
| Khan Academy | A plain "free, for everyone" promise near the top |
| Frontend Masters / Boot.dev | Course numbers as proof; a strong closing call to action band |
| Testbook / Unacademy | Exam-specific proof for Indian students (papers, years, questions) |
| Clerk / Supabase / Vercel sign-in | Split screen: a compact form on one side, the product or a statement panel on the other; filled fields with a label above; social buttons of equal weight |

## Looked at live (screenshots taken 2026-12-18, 1440 px, dark)

Landing: Linear, Vercel, Raycast, Stripe, Brilliant, Resend, Supabase, Boot.dev,
Cursor, Clerk, Coursera, Notion, Duolingo, Khan Academy. Sign-in: Vercel,
Resend, Supabase, Brilliant, LeetCode, Linear, Raycast, Coursera.

- **Resend** and **Brilliant** both open on a large *serif* headline, centred,
  with a lot of empty space and one or two buttons. This backs keeping
  Newsreader for the display face: the fault was the size and the clutter, not
  the face.
- **Brilliant** shows real exercises as a fan of cards right under the
  headline; **Notion** puts the product in a window over a picture. Both show
  the product *working* before any text section.
- **Clerk** and **Supabase** lay features out as a bento of dark cells, each
  with a small real drawing of the product (a palette, a code line, a list).
- **Raycast**, **Vercel**, **Notion**: centred, short promise, pill buttons,
  a quiet nav that floats.
- **Sign-in** (Vercel, Resend, Brilliant, LeetCode, Linear): one centred column
  of about 360 px; the mark above a short title; providers first (Resend puts
  Google and GitHub side by side); one filled email field; one primary button;
  quiet links; the terms in small print. Supabase alone keeps a split page.
  Resend adds one quiet picture behind the form; Vercel nothing at all.

So the sign-in becomes a centred column on a quiet grid backdrop (Vercel's
frame motif, no picture to load), with the providers side by side.

## Landing-page galleries (2026-12-18)

Opened: SaaSFrame (296 SaaS landing pages and its 8-minute design guide, its
"trends for 2027"), One Page Love (section index: counts of each section type),
Refero (page types and flows), SaaS Landing Page (slp, 860 pages), Httpster,
Minimal Gallery, Landingfolio, Supahero (hero library), Dark Mode Design,
Siteinspire, Awwwards (education), Land-book and Lapa Ninja (both blocked
automated browsers; read through search results instead).

What they agree on:

- **The hero says what the product does and shows it.** SaaSFrame: "show the
  product at a useful level of detail … on smaller screens, avoid shrinking the
  entire product into unreadable text. A focused crop or simplified
  demonstration may communicate the concept more clearly." Our old hero did
  exactly the thing it warns against. Hence the live lesson plus crops.
- **Motion demonstrates, never decorates** (SaaSFrame trend 3; One Page Love
  lists 41 "looping product demo" sections). One demo, one subtle reveal.
- **Real interface visuals over abstract illustrations** (trend 7), and "keep
  sample data honest": drawings in the bento are plainly drawings of real
  screens (palette, review queue), with no invented numbers.
- **Fewer nav links, one persistent call to action** (trend 8): four links,
  Sign in, and "Start free" always in the bar.
- **Modular bento grids** (trend 9; One Page Love: 98 bento grids, 73 for
  features) for scanning.
- **Most-used sections** (One Page Love counts): social proof 755, lead capture
  533, testimonials 505, FAQ 380, screenshots 311, device mockup 290, call to
  action 287, how it works 204, metrics 150, bento 98. We use metrics,
  screenshots in a device frame, how it works, bento, FAQ and a closing call to
  action. We have no testimonials and will not invent any; the honest proof is
  the numbers from `siteCounts`.

## Open-source code used (5+)

- **Tailark blocks** (github.com/tailark/blocks, MIT): hero, "logo/stat strip",
  features bento, call to action and footer block structure.
- **Magic UI** (magicui.design, MIT): the "Safari/browser window" frame idea for
  showing a screenshot in a window (rebuilt in CSS, no package).
- **shadcn/ui blocks** (ui.shadcn.com/blocks, MIT): `login-03`/`login-04` split
  layout (form beside a panel), field and button sizing.
- **Vercel Geist Grid** (vercel.com/geist/grid): the frame of hairline cells and
  cross marks, rebuilt with CSS borders on our `--hair` token.
- **Base UI Accordion** (MIT, already in the site) for the questions.
- The hero lesson is drawn in plain SVG and CSS (no Motion import on the
  landing chunk, to keep `ink:budget` green).

## The choice: Brilliant's style, with rich motion (owner's pick, 2026-12-18)

A first build in the "calm precision" direction (Linear, Vercel) was rejected by
the owner as plain. Shown six real premium directions, the owner chose
**D · Brilliant** (light, friendly, real colourful lesson cards) and **rich
motion** (an animated background, things sliding in on scroll, a moving lesson in
the hero). That lifts, for the landing and sign-in only, the earlier rules of
one accent colour and "nothing moves on the landing". Reduced motion still
stops everything.

What was taken from Brilliant (brilliant.org, studied live): warm off-white
paper; a floating pill nav; a large serif headline; a chunky green pill button
with a darker lip that presses down, beside a white one; proof chips under the
buttons; a row of white exercise cards (first a fan tilted in 3D; on
2026-12-18 the owner asked for them straight and moving, so they now stand level
and glide in an endless row, each playing its lesson); a black segmented tab control; alternating feature rows on soft tinted
panels; topic tabs; a dark closing band; a dark footer; and a sign-in that is
one centred white card with pill fields and buttons.

What is ours:

1. **Hero**: "Computer science, drawn one line at a time" with the vermilion
   stop, Start learning free + Try a lesson first (the published Engineering
   pilot, open without an account), three true counts, and **seven live lesson
   cards** (`pages/landing/cards.tsx`): round robin, a stack, an AND gate,
   binary search, BFS, bubble sort and a GATE-style question, each one real idea
   moving in CSS. On phones they become a row you swipe.
2. **The living background** (`pages/landing/Backdrop.tsx`, also on sign-in):
   soft light in four card tones drifting on slow loops, a dot field sliding
   one tile at a time, and CS symbols (λ, O(log n), { }, ∑ …) rising at the sides,
   away from the text. Transforms and opacity only; paused off screen.
3. **See it work**: tabs for a lesson (the binary-search player), a hint (Guru's
   real ladder: Nudge … Verified solution) and a test (the exam palette).
4. **Feature rows**: GATE (3,987 questions, 54 papers, 1991–2026), the report,
   and the judge (30+ languages), each on a tinted panel with a moving mock.
5. **Topics** by stream with real subject pages, **Made for students in India**,
   the questions, a dark closing band with two live cards, a dark footer.
6. **Sign-in**: the same paper and background, one white card, pill provider
   buttons (Google keeps its own colours), filled fields, the green button, and
   two lesson cards resting either side on wide screens only. Nothing else.

Rules kept: no invented numbers or testimonials, light and dark, 360 px with no
sideways scroll, axe 0, keyboard tabs with arrow keys, lag rule (CSS only, off
screen paused), Google's brand colours on its button.

## Sources

- https://adminlte.io/blog/saas-landing-page-design-examples/ (Linear hero)
- https://blog.logrocket.com/ux-design/linear-design
- https://anthonyhobday.com/blog/20230119.html (critique of Linear)
- https://vercel.com/geist/grid and https://rauno.me/craft/vercel
- https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples
- https://www.vezadigital.com/post/best-saas-homepage-design-examples
- https://landingdoctors.com/teardowns/brilliant-org
- https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations
- https://eleken.co/blog-posts/login-page-examples
- https://github.com/tailark/blocks
- https://ui.shadcn.com/blocks
- https://magicui.design
