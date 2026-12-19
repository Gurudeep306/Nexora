# Sign-in: always moving, minimal, one screen

Owner's ask (2026-12-19): the sign-in page should not be "static, just two
boxes"; it should change continuously, look very minimal and premium, with the
equations under the lessons dynamic; it must not scroll ("one complete page");
keep the look it had (one centred card, cards either side), made richer; keep
Google and GitHub as they were.

## What the research said

- Minimal sign-in pages keep one focused form and put any motion beside it, never
  behind the fields (shadcn/ui login blocks, https://ui.shadcn.com/blocks/login;
  Aceternity "Premium Auth Split",
  https://ui.aceternity.com/blocks/login-and-signup-sections/premium-auth-split;
  21st.dev auth blocks, https://21st.dev/@shadcn/components/auth-1.md;
  examples in https://eleken.co/blog-posts/login-page-examples).
- An animated side should teach or show the product, not decorate
  (https://superdesign.dev/library/playful-split-layout-login,
  https://www.mockplus.com/blog/post/split-screen-web-design). Ours plays real
  lessons with true numbers.
- One screen on phones: size the page with `svh` (the height with the browser's
  bars showing), with a `vh` fallback; `dvh` changes as the bars move and ignores
  the keyboard
  (https://medium.com/@tharunbalaji110/understanding-mobile-viewport-units-a-complete-guide-to-svh-lvh-and-dvh-0c905d96e21a,
  https://dev.to/rl0425/why-css-dvh-ignores-the-mobile-keyboard-and-how-to-fix-it-31ao,
  https://ishadeed.com/article/virtual-keyboard-api/).
- Anything that moves for more than five seconds needs a way to pause it
  (WCAG 2.2.2).

## What was built

- `components/auth/ink/LiveLesson.tsx` and `live-lesson.css`: a white card with a
  tinted stage. Five lessons in turn (binary search, BFS, merge sort, DP
  Fibonacci, Boolean algebra); each step moves the picture, says what happened,
  and writes the next line of the derivation (T(n) = T(n/2) + 1 … O(log n)).
  The left card starts at binary search, the right at merge sort. One Pause
  stops both. They stop while the tab is hidden or the card is off screen. Under
  reduced motion nothing slides or floats, but the steps still change (the
  owner wants it alive).
- Narrow screens (under 1120 px, at least 820 px tall): one slim strip under the
  card with the lesson's name and its newest line.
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
