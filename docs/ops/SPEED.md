# Page speed

How the site avoids waiting, and how to measure it. The rule: code and data
arrive side by side, nothing is done twice, and nothing a visitor is waiting
for is worked out on the spot when it could have been ready.

## What happens when a page opens

1. **`index.html` knows the page.** `client/route-preload.ts` (a build plugin)
   writes `dist/route-preload.json`: for each address, every script and
   stylesheet its first view needs. `src/route-preload.js` puts that list into
   `index.html`, so the browser downloads the files together instead of finding
   them one round trip at a time (app, frame, page, page's own part).
2. **The first API calls start at once.** The same file starts the calls in its
   `DATA` table from a script at the very top of `<head>`. The client takes the
   answer that is already on its way (`client/src/lib/boot.ts`, used by
   `lib/api.ts`). An answer is used once and only within 20 seconds.
3. **Files are already compressed.** `scripts/site/precompress.mjs` runs in the
   deploy and writes a Brotli copy of each file. `src/static-assets.js` sends
   it, before the session and access control.
4. **The page draws once.** `pageLazy()` (`client/src/lib/pageLazy.ts`) draws a
   page whose code is here directly. `React.lazy` always shows its fallback
   first and React keeps each one up for about 0.3 s; four nested ones cost
   more than half a second.
5. **The next pages are fetched quietly.** `routes.ts` downloads the common pages once
   the open one has settled. It never runs them: running a page takes up to
   70 ms on a phone and would land on a key press. Pointing at a link runs it.

## When you add or change a page

- Load it with `pageLazy(() => import(…))`, not `lazy`. A part the page always
  draws gets `{ withParent: true }`. Things opened later stay `lazy`.
- Add its address to `PAGE_MODULES` in `client/route-preload.ts`. If you move or
  delete a page listed there, the build stops and names it; for a part listed
  after its page it only warns.
- If its first view makes a call that depends only on the address, add the exact
  URL to `DATA` in `src/route-preload.js`. The text must equal what the page
  asks for, or the call is made twice. GET only.
- One salary used to download 130 kB of font for its ₹. That sign now has its
  own file (`styles/ink-rupee.css`), which must be imported after Inter.

## The Jobs list

`src/jobs/feed.js` keeps every open job in memory. Per index (rebuilt in slices,
at most every 90 seconds) it sorts each order once and works out early career
and last dates once. A search is then one pass with only the chosen filters.
Whole answers are kept for a minute, keyed by filters **and** order: a new
query option that changes the answer must be part of that key. Counts that do
not depend on the visitor go through `feed.once(name, make)`.

A company logo is never waited for: an old one is sent and refreshed behind it.

## Measuring

Use a production build over HTTP/2 with a slowed connection. Over plain
HTTP/1.1 on localhost the numbers say nothing about the live site.

- `npm run ink:budget` checks the size of the first load (also in CI).
- `npm run ink:vitals` measures LCP, CLS and INP on the phone profile.
- For a page, compare the same address on `main` and on your branch, same
  throttling, at least three runs, and use the median.
