# Sign-in: always moving, minimal, one screen

Owner's ask (2026-12-19): the sign-in page should not be "static, just two
boxes"; it should change continuously, look very minimal and premium, with the
equations under the lessons dynamic; it must not scroll ("one complete page");
keep the look it had (one centred card), made richer; keep Google and GitHub as
they were. Then: "remove these boxes and keep more equations in the background
itself, very dim and very premium; more variety, very dynamic".

## What the research said

- Minimal sign-in pages keep one focused form and put any motion beside it, never
  behind the fields (shadcn/ui login blocks, https://ui.shadcn.com/blocks/login;
  Aceternity "Premium Auth Split",
  https://ui.aceternity.com/blocks/login-and-signup-sections/premium-auth-split;
  21st.dev auth blocks, https://21st.dev/@shadcn/components/auth-1.md;
  examples in https://eleken.co/blog-posts/login-page-examples).
- Motion beside a form should show the product, not decorate
  (https://superdesign.dev/library/playful-split-layout-login,
  https://www.mockplus.com/blog/post/split-screen-web-design). Ours writes real
  computer-science results, every line true.
- Many small moving pieces are cheapest on one canvas, not as page elements
  (the site's own measurement of its old speck canvas).
- One screen on phones: size the page with `svh` (the height with the browser's
  bars showing), with a `vh` fallback; `dvh` changes as the bars move and ignores
  the keyboard
  (https://medium.com/@tharunbalaji110/understanding-mobile-viewport-units-a-complete-guide-to-svh-lvh-and-dvh-0c905d96e21a,
  https://dev.to/rl0425/why-css-dvh-ignores-the-mobile-keyboard-and-how-to-fix-it-31ao,
  https://ishadeed.com/article/virtual-keyboard-api/).
- Anything that moves for more than five seconds needs a way to pause it
  (WCAG 2.2.2).

## What was built

- `components/auth/ink/EquationField.tsx`: one canvas behind the page. About
  one piece per 52,000 px² (5 to 22) appears around the form, never over it or
  the top row: equations in the reading serif (recurrences, graph identities,
  Boolean algebra, probability, Amdahl and Little's laws, automata), lines of
  code in the code face, and small sketches that draw themselves (a sorted array
  with a pointer, a tree, a graph, n / n log n / n² growing, a matrix). Each
  writes in from the left with a thin pen line, rests, drifts up 14 px and
  fades; another appears elsewhere, never a copy of one on screen. Ink at 12%
  (14% in dark), about one in five in a lesson tone. 30 frames a second, stops
  while the tab is hidden or the Pause in the corner is pressed. Under reduced
  motion nothing slides or wipes; pieces only fade, slowly. The landing's rising
  symbols are hidden on this page; the drifting light and dots stay.
- One screen: `.ai-page` is `100svh` and hides overflow; spacing uses
  `clamp(…vh…)`; on short screens the mark steps aside (the wordmark is at the
  top already) and controls are 44 px. Sign-up, the tallest step, also moves
  the email and password notes beside their labels and, on short screens, drops
  the lead and footer line. Only if a screen is truly too short (keyboard open,
  200% zoom) does the form area scroll inside, never the page.

## Checked

Every step (account, password, sign-up with both providers, forgot) at
1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 390×844, 375×667 and
360×640: no page scroll and the form fits; axe 0 in light and dark.
