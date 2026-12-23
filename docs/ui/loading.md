# Loading

The owner's ask (2026-12-22): whenever something loads, show one loading screen, so the site never
feels stuck. And no unnecessary waiting: the screen must never make a page slower.

One picture everywhere: the NexoraGuru mark writing itself, a line that keeps moving, and what is
loading in words. After 8 seconds it says the connection may be slow; after 15 it offers a reload.

| When | What shows | Where it lives |
|---|---|---|
| The site opens | The opening screen, from the first paint until the page is ready, unbroken | `client/index.html`, then `components/page/BootScreen.tsx` (same markup, same moment of the animation) |
| A page is being opened | The top line after 120 ms; after 400 ms the loading screen over the old page ("Opening Contests…"). The sidebar and bars stay usable | `components/page/LoadingHost.tsx` |
| A page is here, all its data is not | Its skeleton, with the loading picture floating over it after 400 ms | `<PageWait label="Loading the job" />` inside the skeleton |
| A part of a page has no data and no skeleton | The loading picture where the content will be | `<PageLoading label="Loading your report" />` |
| Any other first data (`useApi`) | The top line, for as long as it really takes | `lib/useWait.ts` |

## Rules

- Never a blank area or a bare "Loading…" line where a page's content will be. A `Suspense` around a
  page's own part gets `<PageLoading />`, not `null`.
- Nothing is held on screen. Do not add a minimum time: the page wins the moment it is ready.
- Below 120 ms nothing shows. Quick pages look exactly as before.
- Only waits inside a page count (`lib/inPage.ts`); the sidebar's own requests do not.
- A page's always-drawn part uses `pageLazy(…, { withParent: true })`. The page then opens in one
  step; in two, React holds its fallback for about 0.3 s after everything has arrived.
- Reduced motion: nothing travels; the line breathes.
- The line moves by CSS transform, so it keeps going while the browser is busy drawing.

## How it knows

`lib/pageWait.ts` compares the address the router has moved to (`router.subscribe` in `App.tsx`) with
the page React has drawn. React Router changes pages in a transition: React keeps the old page up,
unchanged, until the new one's code has arrived, which is what used to look stuck.
The top line's steps are NProgress's (MIT). Tests: `tests/page-wait.test.js`.

## Where the numbers come from

- Under a second no indicator is needed, and a full-page skeleton suits a known layout:
  [Workday Canvas, Loading](https://canvas.workday.com/v9/patterns/loading).
- Wait before showing a picture (Vercel's design guidelines, already used by `Delayed`).

## Checking it

Hold back `/api/*` in the browser (Playwright `route`) and open every page: each must show the
picture, a skeleton or its own content within half a second.
