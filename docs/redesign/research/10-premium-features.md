# 10 — Premium interaction features (round 2, deep)

Researched 2026-12-16. Builds on round 1 (`01-identity-theme.md`, `02-shell-home.md`, `03-learning.md`, `04-practice-exam.md`, `06-icons-motion-detail.md`, `07-landing-auth-touchpoints.md`). Those files cover how things **look**. This file covers how things **behave**: the features that make Linear, Superhuman, Raycast, Readwise, Meet and GitHub feel premium. About 55 searches and page reads; primary sources first (product docs, changelogs, specs, Chrome/WebKit/W3C, licence files). Every claim carries its URL. Where a source could not confirm something, this file says so.

**How to read it.** Each feature has: what it is · best example (URL) · how to build it in this stack (React 19.3, Vite 8, TS, Tailwind 4, React Router 7, Base UI 1.9, socket.io) · where it goes in NexoraGuru · priority (**Must** = part of the redesign; **Should** = same release if time allows; **Could** = later). "Already in repo" marks what exists today, so the build agent extends it rather than starting again.

---

## 0. The verdict in one paragraph

Premium products feel premium because **nothing waits, nothing surprises, and nothing is lost**. Three findings drive everything below:

1. **Speed is perceived, not measured.** Linear feels instant because the UI reads a local copy and writes optimistically; the network catches up later ([reverse-engineered study](https://github.com/wzhudev/reverse-linear-sync-engine)). Vercel's own rules: optimistic update, then reconcile, with roll back or Undo on failure; a spinner or skeleton waits 150–300 ms before it shows and then stays at least 300–500 ms ([Vercel Web Interface Guidelines](https://vercel.com/design/guidelines)).
2. **The keyboard is a whole second interface, and it teaches itself.** Superhuman's ⌘K shows each command's shortcut "so users learn shortcuts as they go" ([Superhuman blog](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)). Linear can undo "almost every operation" with ⌘Z and takes you back to where it happened ([Linear changelog](https://linear.app/changelog/undo-actions)).
3. **Restraint is the polish.** Emil Kowalski: actions started from the keyboard "should never be animated", and UI animation stays under 300 ms ([You don't need animations](https://emilkowal.ski/ui/you-dont-need-animations)). Rauno Freiberg removed motion from a tool he used often and "suddenly felt like I was moving much faster" ([Invisible details of interaction design](https://rauno.me/craft/interaction-design)).

NexoraGuru already has more of this than it shows. The repo already has:

- a stale-while-revalidate cache (`hooks/useApi.ts`);
- route prefetch (`routes.ts` `prefetchRoute`);
- a ⌘K palette (`CommandPalette.tsx`, cmdk 1.1.1) fed by the voice action registry;
- `g`-sequences and a `?` sheet (`ShortcutsDialog.tsx`);
- Web Push (`public/sw.js`);
- in live rooms: speaker view, pin, local recording, hands and "Lower all hands" (`live/ui/Room.tsx`, `Stage.tsx`).

The redesign should **unify and finish** these into one system, not add new kinds of chrome.

---

## 1. Master map: which feature goes where

Legend: ● Must · ◐ Should · ○ Could · — not relevant.

| Feature (§) | Home | Courses | Reader | Anim. | Problems | Solve | GATE practice | Exam console | Review | Community | Messages | Live | Board | Video expl. | Guru / voice | Profile | Settings | Admin | Sign-in | Landing |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Optimistic writes + rollback (2.1) | ● | ● | ● | — | ● | ● | ● | ●¹ | ● | ● | ● | ● | ◐ | ● | — | ● | ● | ● | — | — |
| Instant nav, SWR, prefetch on intent (2.2–2.4) | ● | ● | ● | — | ● | ● | ● | — | ● | ● | ● | ◐ | — | ● | — | ● | ● | ● | ◐ | ◐ |
| Skeleton rules (2.5) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | — | ● | ● | ● | ● | ● | — | — |
| View transitions (2.6) | ● | ● | ● | ◐ | ● | ◐ | ● | —² | ● | ● | ● | ◐ | — | ◐ | — | ● | ● | ● | —³ | —³ |
| Offline / PWA shell (2.7) | ● | ◐ | ● | ● | ◐ | ◐ | ● | ● | ● | — | ◐ | — | ◐ | — | — | — | — | — | — | — |
| ⌘K with actions (3.1) | ● | ● | ● | ● | ● | ● | ● | ◐⁴ | ● | ● | ● | ● | ◐ | ● | ● | ● | ● | ● | — | — |
| Single keys + `g` sequences + `?` (3.2) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | — | — |
| Undo everywhere (3.4) | ● | ● | ● | — | ● | ● | ● | ●¹ | ● | ● | ● | ◐ | ● | ● | — | ● | ● | ● | — | — |
| Multi-select (3.5) | — | — | ◐ | — | ● | — | ● | — | ● | ◐ | ● | ◐ | ◐ | ◐ | — | — | — | ● | — | — |
| Hover cards (4.1) | ◐ | ● | ● | — | ● | ◐ | ● | — | ● | ● | ● | ◐ | — | ◐ | — | ◐ | — | ● | — | — |
| Context menus (4.2) | ◐ | ● | ● | ◐ | ● | ● | ● | — | ● | ● | ● | ● | ● | ● | — | — | — | ● | — | — |
| Drag and drop (4.3) | ◐ | ◐ | — | ● | ◐ | ◐ | — | — | — | — | ● | ◐ | ● | ● | — | — | ◐ | ● | — | — |
| Resizable panes that remember (4.4) | — | — | ● | ◐ | — | ● | ● | ◐ | — | ◐ | ● | ● | — | ◐ | ◐ | — | — | ● | — | — |
| Compressing sticky header (4.5) | ◐ | ● | ● | — | ● | — | ● | — | — | ◐ | — | — | — | — | — | ● | — | ◐ | — | ◐ |
| Smart empty states (4.6) | ● | ● | ● | — | ● | ● | ● | — | ● | ● | ● | ● | ◐ | ● | ● | ● | ◐ | ● | — | — |
| Copy, share, deep links (4.8–4.10) | ◐ | ● | ● | ● | ● | ● | ● | — | ● | ● | ● | ● | ◐ | ● | ◐ | ● | — | ● | — | ◐ |
| Print / export (4.11) | — | ◐ | ● | ◐ | ◐ | ◐ | ● | ●⁵ | ◐ | — | ○ | ○ | ● | — | — | ◐ | ● | ● | — | — |
| Highlights, notes, read aloud, focus (5) | — | — | ● | ◐ | ◐ | ◐ | ● | — | ● | — | — | — | — | ◐ | ● | — | ◐ | — | — | — |
| PiP for video and animations (5.6) | — | — | ● | ● | — | ◐ | ◐ | — | — | — | — | ● | — | ● | ◐ | — | — | — | — | — |
| Live/call features (6) | — | — | — | — | — | — | — | — | — | — | ● | ● | ● | ◐ | ◐ | — | ◐ | ◐ | — | — |
| Inbox triage, snooze, digest (7) | ◐ | — | — | — | — | — | — | — | ● | ● | ● | ● | — | ◐ | — | — | ● | ● | — | — |
| Accessibility + CWV as premium (8) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| Sound, haptics, cursor, scroll (9) | — | — | ○ | ◐ | — | ● | ● | ● | ● | — | ● | ● | ◐ | — | ● | — | ● | — | — | — |

Notes:

1. In the exam console, saving an answer is optimistic and queued offline. Undo there means only the real CBT's "Clear response", never a hidden history.
2. The exam console never animates between questions (the real CBT doesn't). Switching must be instant.
3. Nothing moves on the landing or sign-in pages (owner's rule). Use a plain swap, not a view transition.
4. During a timed test, ⌘K shows only exam-safe actions: go to question N, mark, clear, calculator, the palette. No search and no Guru.
5. The mock result is exported, never the live paper.

---

## 2. Speed perception

### 2.1 Optimistic UI with rollback · **Must**

- **What.** The UI applies a change at once, sends it, and rolls back (with a plain message and Undo) only if the server refuses.
- **Best examples.**
  - **Linear.** The client keeps an in-memory object graph (MobX) persisted in IndexedDB. Queued transactions sit in an IndexedDB `__transactions` table and are resent after a reconnect. The server sets the order with increasing sync IDs ([wzhudev study](https://github.com/wzhudev/reverse-linear-sync-engine), [author's write-up](https://dev.to/wzhudev/i-reversed-linears-sync-engine-to-see-how-it-works-3cj)). Linear's own talk: [Scaling the Linear sync engine](https://linear.app/blog/scaling-the-linear-sync-engine).
  - **Zero (Rocicorp).** Reached 1.0 in 2026. Queries run against the local cache first and "return matching results in the next frame" while authoritative results sync in the background ([InfoQ](https://infoq.com/news/2026/06/zero-version-1), [release notes](https://zero.rocicorp.dev/docs/release-notes)). It needs Postgres, which NexoraGuru doesn't use: **not a fit**.
  - **Replicache.** Now open source, free and in maintenance mode ([replicache.dev](https://replicache.dev/)). Not worth adopting new.
  - **TanStack DB.** Optimistic mutations with automatic rollback, and live queries by differential dataflow. Its docs still say beta, with a 1.0.0-rc seen on npm ([docs](https://tanstack.com/db/latest/docs/overview), [rc skill file](https://unpkg.com/@tanstack/db@1.0.0-rc.1/skills/db-core/mutations-optimistic/SKILL.md)). **Could**, later.
- **How in this stack (recommended).** Do **not** adopt a sync engine (SQLite/Turso on the server, Express routes, no Postgres). Use React 19's built-in `useOptimistic` inside `startTransition` or form Actions. The optimistic value shows at once. When the Action finishes, React renders the real value again, so a failure reverts by itself, and a `try/catch` shows the error ([react.dev useOptimistic](https://react.dev/reference/react/useOptimistic)). Use the reducer form where the base list can change while pending, for example chat messages.
- **Build one helper**, `lib/mutate.ts`, with this signature:

  ```ts
  mutate({ key, optimistic, request, undo?, label })
  ```

  - It updates the `useApi` cache entry (the cache already exists: `hooks/useApi.ts`), then calls the API.
  - On failure it restores the snapshot and shows a toast: "Couldn't save · Retry".
  - On success it offers Undo when `undo` is given (§3.4).
  - It adds an `Idempotency-Key` header, which Vercel's list recommends for submits ([guidelines](https://vercel.com/design/guidelines)).
  - The server dedupes by key for 24 h (a small table in the `cache` store).
- **Where.**
  - Bookmarks and saves.
  - Marking a lesson step.
  - Answering a review card.
  - Rating a video explanation "helpful".
  - Likes, posts and comments in Community.
  - Sending a message: show it at once with a "sending" tick and retry on reconnect.
  - Friend requests.
  - Settings toggles.
  - Admin bulk actions: optimistic per row, rolled back per row.
  - Problem list status.
  - GATE "mark for review" and saved questions.
- **Never optimistic.**
  - Judge verdicts.
  - Exam submission.
  - Payments (none exist).
  - Anything the server must decide: a lesson marked done (the server enforces `CHECKS_TO_FINISH`), Explain-back scores, verdicts. Show a pending state for these instead.
- **Budget.** Keep POST, PATCH and DELETE under 500 ms ([Vercel](https://vercel.com/design/guidelines)). Log the slow ones (§8.6).

### 2.2 Instant navigation from a warm cache · **Must**

- **What.** Going back to a page shows the last data at once (no skeleton), then refreshes quietly.
- **Already in repo:** `useApi` with `cacheKey`, a 10-minute cache per signed-in user.
- **Extend it.**
  1. Make `cacheKey` the default for every GET on list and detail pages.
  2. Revalidate on window focus and on socket "changed" events.
  3. Persist a small subset (home, last lesson, review queue counts, last 50 conversations) to IndexedDB, so a cold start renders from disk. This is TanStack Query's pattern: restore before fetching, `maxAge` 24 h, and a `buster` string to drop old caches ([persistQueryClient](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient)). Use `idb-keyval` (Apache-2.0) as the store. Switching to TanStack Query itself is a **Could**: it is MIT and well tested, but the in-house hook already covers this site.
  4. Clear the persisted cache on sign-out (privacy). `setApiCacheScope()` already exists.
- **Rule.** Keep the previous screen visible while the next one loads (React Transitions do this). Show the route progress bar (`RouteProgress.tsx`) only after 150 ms.

### 2.3 Prefetch on hover and intent · **Must**

- **What.** Start loading a page's code and data when the pointer rests on its link, or when it becomes likely (focus, touch start).
- **Best example: Chrome Speculation Rules "moderate"** speculates after a 200 ms hover, or on pointerdown ([Chrome docs](https://developer.chrome.com/docs/web-platform/prerender-pages)). That is the right threshold to copy.
  - Speculation rules apply to full-page (cross-document) navigations. This site is a single-page app, so use them only for its few real document loads: landing → sign-in → app.
  - Chrome's limits: 2 FIFO speculations for moderate on desktop.
- **How.** `prefetchRoute` already exists. Add:
  - `onPointerEnter`, then a 200 ms timer, then prefetch the chunk **and** the page's first API call into the `useApi` cache;
  - `onFocus` for keyboard users;
  - `onTouchStart` on phones;
  - a cancel when the pointer leaves.
- **Where.** Sidebar items, ⌘K results (prefetch the highlighted item), problem rows, lesson lists, "Continue" on home, GATE paper tiles, the next and previous lesson in the reader (prefetch at once on open), and the next review card.
- **Landing.** `<script type="speculationrules">` prefetches `/login` with `"eagerness": "moderate"` (Chrome and Edge 121+).

### 2.4 Stale-while-revalidate everywhere · **Must**

As §2.2. Show a hairline "Updated" note only when fresh data **changes** what is on screen in a list the person is reading, for example "3 new messages". Never move content under the reader; insert above the scroll position and keep the scroll anchored (`overflow-anchor` is on by default in Chromium and Firefox).

### 2.5 Skeletons: when, and when not · **Must**

Vercel's numbers are the rule ([guidelines](https://vercel.com/design/guidelines)):

- show a skeleton or spinner only after **150–300 ms**;
- once shown, keep it at least **300–500 ms** so it doesn't flash;
- skeletons "should mirror final content exactly";
- loading buttons keep their label and add an indicator.

Practice:

- Under 150 ms: show nothing.
- Data that is warm in the cache: no skeleton at all.
- Skeletons only on first visits and for heavy panes: the analytics charts and the GATE report.
- The Solve editor and the animation stage reserve their exact size (zero CLS).
- Use one `<Delayed ms={200} min={400}>` wrapper so every page follows the same rule.

### 2.6 View transitions between pages · **Must**

- **What.** The browser cross-fades between two DOM states; named elements move from their old place to the new one.
- **Facts.**
  - Same-document view transitions arrived in Chrome 111. Types (`:active-view-transition-type()`) work in Chrome/Edge 125, Firefox 144 and Safari 18 ([Chrome docs](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)).
  - React's `<ViewTransition>` animates updates made in `startTransition`, `useDeferredValue` or a Suspense reveal. It has `enter`, `exit`, `update` and `share` classes and `addTransitionType`. React "does not disable animations automatically" for reduced motion ([react.dev](https://react.dev/reference/react/ViewTransition)).
  - React Router 7 now calls its own `viewTransition` prop **legacy**. It recommends wrapping `<Outlet/>` in React's `<ViewTransition>` and not mixing the two ([React Router](https://reactrouter.com/how-to/view-transitions)).
  - Round 1 (`06-icons-motion-detail.md`) gives the timing: 160 ms cross-fade, 6 px rise.
- **Shared-element moments that earn it.** Animations should explain, never decorate:
  - a problem row's title → the Solve page title;
  - a lesson card → the reader heading;
  - a GATE paper tile → the paper header;
  - an avatar → the profile header.

  Name them per item (`problem-${id}`); a name must be unique while mounted ([react.dev](https://react.dev/reference/react/ViewTransition)).
- **No transition** on: the top bar, sidebar, Dock or side panels (give them a fixed `view-transition-name` so they stay still); the exam console; landing and sign-in; and actions started from the keyboard (Kowalski, above). Use `addTransitionType('kbd')` and map it to `none`.

### 2.7 Offline and the PWA shell · **Should**

- **Today.** `public/sw.js` handles push only, and `manifest.webmanifest` exists.
- **Add.** Precache the app shell and the last-read lessons, so the reader, review queue and a started practice set work offline.
  - **Library:** `vite-plugin-pwa` (MIT) in `injectManifest` mode, so the existing push handlers stay in the custom worker. Precache globs go under the `injectManifest` key ([vite-pwa docs](https://vite-pwa-org.netlify.app/workbox/inject-manifest)).
  - Add a navigation fallback to `index.html` that **excludes** `/api/*`, `/pad/*`, `/snap/*` and `/live/d/*`.
  - One open issue reports query-string URLs hitting the fallback wrongly; test it ([issue list](https://issues.ecosyste.ms/hosts/GitHub/repositories/vite-pwa%2Fvite-plugin-pwa/issues?page=2)).
- **Write queue.** Writes made offline are queued in IndexedDB and resent on reconnect, the way Linear handles transactions ([study](https://github.com/wzhudev/reverse-linear-sync-engine)).
  - Review answers, highlights, notes and exam answers save to the local queue first.
  - The exam console must never lose an answer if the Wi-Fi drops mid-test.
  - Show a quiet "Offline · changes will sync" chip in the top bar, never a modal.
- **Readwise Reader shows the bar:** on web, if the tab was open before going offline, it "keeps working and changes sync once you're back online" ([Readwise FAQ](https://docs.readwise.io/reader/docs/faqs)).

### 2.8 Local-first: the honest scope · **Could**

A full local-first rewrite (CRDT and sync engine) is not worth it for this site. The only shared, live-edited state is already on Yjs: the code pad and the board. Keep Yjs (MIT) there. Everything else uses §2.1 to §2.7.

---

## 3. Keyboard and command

### 3.1 ⌘K palette with actions · **Must**

- **What.** One palette, the same key everywhere, every action in it, each row showing its shortcut.
- **Best examples.**
  - **Superhuman's principles** ([blog](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)):
    - available everywhere; the same key closes it and returns focus to where you were;
    - central: "the one place where users can find every command";
    - commands registered from any part of the code, decoupled from the UI;
    - fuzzy search that ignores case and has synonyms ("your user may not know the specific terms you use");
    - ranking boosted by context;
    - shortcuts shown on every row.
  - **Raycast's Action Panel:** contextual actions with the shortcut on the right ([manual](https://manual.raycast.com/action-panel)).
- **Already in repo.** cmdk 1.1.1 palette (MIT, [github](https://github.com/pacocoursey/cmdk)). The voice Action Graph (`useVoiceAction`) already feeds the palette, the shortcut sheet and voice. This is exactly Superhuman's "decoupled command registry". Keep it the single source.
- **Finish it.**
  - **Context ranking.** Actions of the current page first, then navigation, then search results. On Solve: Run, Submit, Dry run, Format, Language…, Reset code, Open editorial.
  - **Synonyms.** Each action gets `keywords: []` in English and Hinglish ("chalao" = run). The voice matcher already has words that can be reused.
  - **Nested pages** (cmdk page stack; Backspace goes back): "Go to GATE ›", "Change theme ›", "Language ›".
  - **Recents and frecency.** Last 5 actions at the top when the query is empty.
  - **Keycaps on every row**, with platform glyphs (⌘ on Mac, Ctrl elsewhere) ([Vercel](https://vercel.com/design/guidelines)).
  - **No open or close animation** (Raycast and Kowalski: opened hundreds of times a day).
  - **Exam mode** shows only safe actions (see §1, note 4).

### 3.2 Single-key shortcuts, `g` sequences and a `?` sheet · **Must**

- **Best examples.**
  - **GitHub:** `?` opens a dialog listing the shortcuts for the current page; `s` or `/` focuses search; `g n` opens notifications. Users can **turn off character-key shortcuts** in accessibility settings and keep the modifier ones ([GitHub docs](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)).
  - **Linear's inbox:** `J`/`K` move through the list, `U` marks read or unread, `H` snoozes, `Backspace` deletes, `G` then `I` opens the inbox ([Linear docs](https://linear.app/docs/inbox)). `?` opens searchable help ([changelog](https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help)).
  - **Readwise Reader:** arrow keys move a focus marker paragraph by paragraph, `H` highlights, `T` tags, `N` adds a note, and shortcuts can be remapped ([Readwise](https://blog.readwise.io/p/bf87944f-b0fe-4f08-a461-f75ab8aded6a/), [update](https://readwise.io/reader/update-feb2023)).
- **Already in repo.** `ShortcutsDialog.tsx` has `?` and `g + key` with a 900 ms window, and a typing guard (inputs, contenteditable, Monaco).
- **Finish it.**
  - **Library.** `tinykeys` (MIT, about 1 KB). It does sequences ("g i") with a 1000 ms timeout and `$mod` for ⌘ or Ctrl ([README](https://cdn.jsdelivr.net/gh/jamiebuilds/tinykeys@main/README.md)). Or keep the in-house handler but move the bindings into the action registry, so the sheet, the palette and the keys can never disagree.
  - **Scopes.** Global (`g h` home, `g c` courses, `g g` GATE, `g p` problems, `g r` review, `g m` messages, `g l` live, `g s` settings, `/` search, `?` sheet) plus one page scope.

| Page | Page-scope keys |
|---|---|
| Lists | `j` / `k` move, `Enter` opens, `x` selects, `Shift+x` selects a range, `e` done, `s` save |
| Reader | `j` / `k` next or previous section, `[` and `]` panels (already there), `h` highlight, `n` note, `r` read aloud, `f` focus mode |
| Solve | ⌘↵ run, ⌘⇧↵ submit (with confirm), `Alt+D` dry run |
| Review | `Space` reveal, `1`–`4` grade, `z` undo the last grade |
| GATE practice | `a`–`d` choose, `m` mark, `n` / `p` next or previous |
| Exam console | the real CBT has no shortcuts; offer only optional ones, listed in the instructions screen: `n` save and next, `m` mark and next |

  - **Respect people's settings.**
    - Settings → Keyboard gets "Use single-key shortcuts" (on by default, the GitHub pattern).
    - Shortcuts are localised for non-QWERTY layouts: match `e.key`, not `e.code` ([Vercel](https://vercel.com/design/guidelines)).
    - Never take over browser keys (⌘L, ⌘T, ⌘W).
  - **The `?` sheet** is searchable and grouped by scope. It opens on the current page's group and uses real `<kbd>` keycaps (round 1, file 07).

### 3.3 Focus management · **Must**

Rules from Vercel and WAI-ARIA ([guidelines](https://vercel.com/design/guidelines)):

- Every flow can be done with the keyboard.
- A visible `:focus-visible` ring.
- Focus moves into a dialog and comes back to its trigger on close.
- Sticky UI never covers the focused item: use `scroll-margin-top` and `scroll-padding-top`.
- Autofocus the single primary input on desktop, rarely on mobile.

Specific to NexoraGuru:

- After a route change, move focus to the page `<h1>` (`tabIndex=-1`) and announce the title.
- After closing ⌘K, focus returns to where it was (Superhuman).
- In lists, the keyboard cursor (`j` / `k`) and the mouse hover are **one** highlighted row, not two.
- Use the `inert` attribute while a drawer or dialog is open.

### 3.4 Undo everywhere · **Must**

- **Best examples.**
  - **Linear** can undo "almost every operation that changes issues, notifications, cycles or projects" with ⌘Z (redo ⇧⌘Z). Undo "take[s] you back to the page where you created the operation and, in list views, select[s] all of the associated issues" ([changelog](https://linear.app/changelog/undo-actions)). `Z` undoes a snooze in the inbox ([changelog](https://linear.app/changelog/2025-04-03-collapsed-issue-history)).
  - **Gmail Undo Send:** a delay of 5, 10, 20 or 30 s, 5 s by default ([Google blog](https://blog.google/products/gmail/how-to-unsend-email-gmail/), [help](https://support.google.com/mail/answer/2645922?hl=en)).
- **How.**
  - A client undo stack, `lib/undo.ts`: `{ label, undo(): Promise, route }` with 20 entries. ⌘Z works anywhere outside a text field (inside one, the field's own undo wins; Monaco and the board keep theirs). Undo navigates back to `route` if the person has moved, then reverses.
  - **Destructive actions are deferred, not confirmed.** Delete a message, post, note, highlight, bookmark or board page and it disappears at once with a toast "Deleted · Undo" for 6 s. The server call is sent when the toast ends, or it is sent at once as a soft delete with `undo` restoring it. Vercel: "Confirm destructive actions or provide Undo within a safe window" ([guidelines](https://vercel.com/design/guidelines)).
  - Keep typed confirmation only for the irreversible cases already there: admin "sign everyone out", account deletion, ending a lecture for everyone.
  - **Messages.** "Unsend" within 10 s, with the Gmail-style option in Settings → Messages: 5, 10, 20 or 30 s.
  - **Sonner** (already present, MIT) shows the toast with a `role=status` live region. Round 1 already limited toasts to undo and errors.

### 3.5 Multi-select · **Should**

- **Best example. Linear:** `X` selects, Shift-click selects a range, Shift+arrows extend the selection, and Shift⌘-click adds an item ([issue selection](https://linear.app/changelog/issue-selection), [2019 search changelog](https://linear.app/changelog/2019-08-18-new-search)).
- **Where.**
  - Admin Users table (already has row selection: TanStack Table 9.3.1, MIT).
  - Messages: select several and mark read, mute or delete.
  - Notebook highlights: export or delete.
  - Problem lists: add to a set.
  - Review queue: suspend or reset.
  - Board pages: reorder or delete.
- A floating bulk bar appears at the bottom with the count and actions, and Esc clears the selection.

---

## 4. Polish

### 4.1 Hover cards (preview on rest) · **Should**

- **What.** Resting on a link shows a small preview card; moving away closes it. Never on touch.
- **Best example. Wikipedia Page Previews** added an artificial delay of about **650 ms** to cut unwanted previews ([Wikimedia design blog](https://medium.com/freely-sharing-the-sum-of-all-knowledge/how-we-designed-page-previews-for-wikipedia-and-what-could-be-done-with-them-in-the-future-7a5fa6b07b96)). Reference previews were cut from 350 ms to 150 ms ([Phabricator T215420](https://phabricator.wikimedia.org/T215420)). Vercel: delay the first tooltip in a group; peers then show without delay ([guidelines](https://vercel.com/design/guidelines)).
- **How.** Base UI **Preview Card** (MIT; inline positioning added in 1.5.0) ([Base UI releases](https://base-ui.com/react/overview/releases)). Already on 1.9.0. CSS anchor positioning is now Baseline (Firefox 147 in Jan 2026, Safari 26) ([web.dev Jan 2026](https://web.dev/blog/web-platform-01-2026)), but Base UI handles positioning anyway.
- **Timing.** 500 ms open (between Wikipedia's 650 and tooltip speed), 150 ms close grace, and instant swap between neighbours.
- **Where.**
  - Problem links: difficulty, tags, your status, solve rate.
  - Glossary and concept links in the reader: a one-line definition and "Open lesson".
  - GATE question IDs: stem preview.
  - Usernames and avatars: rank, streak, Add friend.
  - Prerequisite links on the courses map.
  - Admin user cells.
  - Preview Card content loads through `prefetch` (§2.3), so it is warm when the click comes.

### 4.2 Context menus (right-click and long-press) · **Should**

- **Best example. Linear's inbox** puts snooze and property changes on right-click ([docs](https://linear.app/docs/inbox)). The rule from macOS (Rauno): context menus don't animate ([essay](https://rauno.me/craft/interaction-design)).
- **How.** Base UI **Context Menu** (MIT) ([releases](https://base-ui.com/react/overview/releases)). Every item must also be reachable in a visible "⋯" menu and in ⌘K. A context menu is a shortcut, never the only path (Vercel: an alternative for every gesture).
- **Where.**
  - Lesson and problem rows: open in a new tab, copy link, bookmark, mark done.
  - Messages: reply, copy, forward, pin, delete (undo).
  - Board pages: duplicate, delete, move.
  - Live tiles: pin, spotlight, mute (host), remove (host).
  - Code in the reader: copy, open in Solve.
  - Highlights: change colour, add note, delete.
  - Admin rows.

### 4.3 Drag and drop · **Should**

- **Options.**
  - **Pragmatic drag and drop** (Atlassian): a ~4.7 kB core, works with any framework, used in Trello, Jira and Confluence ([GitHub](https://github.com/atlassian/pragmatic-drag-and-drop)). The licence file is linked but wasn't readable through the fetcher; check it in the repo (it is published as Apache-2.0 on npm, so confirm before installing).
  - **dnd-kit** (`@dnd-kit/react`): the keyboard sensor uses Space or Enter to pick up, arrows to move, Esc to cancel, plus screen-reader announcements ([dnd-kit accessibility](https://docs.dndkit.com/guides/accessibility)). Confirm its licence (MIT historically).
- **Rule.** A tap, click or keyboard alternative for every drag ([Vercel](https://vercel.com/design/guidelines)). Disable text selection and use `inert` during drags.
- **Where.** Reorder sidebar Shortcuts (replacing `DockEditor`), board pages, study-plan items in the GATE planner, problem-set order, and chapters in a video explanation. Drop files into Messages, Board (PDFs and photos; `boardFiles.ts` exists) and video upload. Admin: reorder nav and site sections.

### 4.4 Resizable panes that remember · **Must** (Solve, reader, messages)

- **Already in repo.** `react-resizable-panels` 4.24 (MIT). v4 uses `defaultLayout` plus `onLayoutChanged` (persist the `requestedLayout`), `collapsible` panels with `collapse()` and `expand()`, and keyboard-resizable separators ([GitHub](https://github.com/bvaughn/react-resizable-panels)).
- **Spec.**
  - Persist per surface and per person to `localStorage`, and sync to the server profile (§5.5) so a laptop and a desktop each keep theirs. Key the layout by breakpoint.
  - Double-click a separator to reset it.
  - Each separator has an accessible name ("Resize statement and editor").
- **Where.**
  - Solve: statement | editor | console.
  - GATE practice: question | solution or notes.
  - Reader: side panels (the fold already exists).
  - Messages: list | chat | info.
  - Live: stage | side panel (chat, people, poll).
  - Admin: list | detail.

### 4.5 Sticky headers that compress · **Should**

- **What.** A page header shrinks to a slim bar (title plus primary action) once you scroll.
- **How.** CSS scroll-driven animations (`animation-timeline: scroll()`), with no JavaScript and smooth on the compositor.
  - Baseline after Firefox 159; Safari 26; Chrome 115 ([InfoQ, Firefox 159](https://infoq.com/news/2026/12/firefox-159-scroll-animations), [web.dev Oct 2026](https://web.dev/blog/web-platform-10-2026), [WebKit guide](https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/)).
  - WebKit's gotcha: `animation-timeline` must come **after** the `animation` shorthand.
  - Animate only `transform` and `opacity` (scale the title, fade the subtitle). Never `height`; keep a fixed-height spacer.
  - Under reduced motion, show the compact bar at a threshold with no tween.
- **Where.** Subject pages (`/courses/<id>`), the reader (lesson title collapses into the top strip), problem list and filters, GATE PYQs, profile.

### 4.6 Smart empty states · **Must**

- **Rule.** "Every screen needs a next step or recovery path"; design the empty, sparse, dense and error states ([Vercel](https://vercel.com/design/guidelines)).
- **Spec.** One line that says what this place is, one action, and no illustration (round 1, file 06).
  - **Review queue empty:** "Nothing due. Next card tomorrow at 9:10." plus "Practise weak topics".
  - **No messages:** "Start a chat" plus Search people.
  - **No highlights:** "Select text in any lesson and press H."
  - **Search with no results:** show the query, offer to search GATE or problems instead, and list close matches.
  - **Admin tables with no data:** state the filter and offer "Clear filters".

### 4.7 Inline editing · **Should**

Click or press Enter to edit in place: profile name and bio, a note, a board page title, a study-plan item, a video's chapter labels, admin fields.

- Esc cancels and Enter or blur saves (optimistic, §2.1).
- ⌘↵ submits in textareas, and Enter adds a line ([Vercel](https://vercel.com/design/guidelines)).
- Warn before leaving with unsaved changes.

### 4.8 Copy to clipboard with feedback · **Must**

- `navigator.clipboard.writeText` (17 call sites exist; unify them in one `CopyButton`).
- The icon morphs to a check for 1.5 s and the label reads "Copied" in a polite `aria-live`. No toast.
- Where: code blocks, solution code, share links, the room code, the tablet join link, API keys in Admin (last four only).

### 4.9 Share sheets · **Must**

- **Already in repo.** `ShareSheet` (WhatsApp, Telegram, email, QR, and the phone's share sheet).
- **Web Share API:** `navigator.share()` needs a user gesture, HTTPS and the Permissions Policy. Feature-detect, because browsers without support shouldn't expose it ([MDN](https://developer.mozilla.org/docs/Web/API/Web_Share_API), [W3C](https://www.w3.org/TR/web-share/)). Use `canShare({ files })` before sharing an exported image or PDF.
- **Spec.** On phones, open the native sheet first. On desktop, the in-house sheet. Every share link carries the exact state (§4.10).

### 4.10 Deep links to any state · **Must**

- **Rule.** "Persist state in the URL (filters, tabs, pagination, panels) so share, refresh, and Back/Forward work"; restore scroll position on Back and Forward ([Vercel](https://vercel.com/design/guidelines)).
- **NexoraGuru specifics.**

| Surface | What the URL must carry |
|---|---|
| Lessons | `#heading` (exists) and `?t=` for an animation step (`?step=14`), so a shared link opens the animation paused at that frame |
| GATE question | `?q=` plus `&view=solution` |
| Problems list | every filter |
| Solve | `?lang=cpp` (never the code itself) |
| Live | `?panel=chat` |
| Explain videos | `?t=95` |
| Admin | section, filters, selected row |

  - Scroll is restored per history entry (React Router's `<ScrollRestoration>`).
  - Right-clicking the logo could offer "Copy SVG / Brand assets" (Vercel lists this) **Could**.

### 4.11 Print and export · **Should**

- **Print.** Chrome 131+ supports `@page` margin boxes, so a printed lesson or note gets running headers ("NexoraGuru · Lesson title") and page numbers via `counter(page)` / `counter(pages)` ([Chrome blog](https://developer.chrome.com/blog/print-margins), [Chrome 131](https://developer.chrome.com/blog/new-in-chrome-131)).
  - Print stylesheets for the reader, GATE notes, a solution, the mock result, the board pages and the cheat sheet.
  - Hide chrome; show animations as their final frame plus a QR to the live version.
  - The KaTeX output prints as is.
- **Export.**
  - Notebook highlights and notes → Markdown.
  - Mock result → PDF (print to PDF).
  - Board → PDF (pdf.js is loaded only there; use a canvas-to-PDF path).
  - Submissions → CSV.
  - Admin → CSV (exists, formulas defused).
  - Study plan → `.ics` calendar.
  - The whole account (privacy) → JSON in Settings → Data.

---

## 5. Reading and learning

### 5.1 Highlights and notes · **Must** (exists; extend)

- **Already in repo.** CSS Custom Highlight API highlights, found again by quote plus context; Notebook → Highlights.
- **Add**, from Readwise:
  - keyboard highlighting by paragraph (arrows plus `H`);
  - `N` adds a note to a highlight and `T` tags it ([Readwise](https://blog.readwise.io/p/bf87944f-b0fe-4f08-a461-f75ab8aded6a/));
  - highlights in DSA lessons and GATE solutions, not just notes;
  - a margin marker with the note count;
  - export (§4.11);
  - "Review my highlights" feeding the spaced-repetition queue as cloze cards **Could**.

### 5.2 Spaced repetition polish · **Must**

Round 1 (file 04) covers the review screen. The behaviour to add:

- grading keys `1`–`4` and `Space`;
- undo the last grade (`z`, Linear-style, §3.4);
- answers work offline (§2.7);
- the next card is prefetched;
- the "due" count updates optimistically;
- a daily digest line on home: "12 due · about 6 min".

### 5.3 Focus mode · **Should**

- `f` in the reader hides both panels and the top bar and centres the column. Esc exits.
- On Solve, "Zen": statement plus editor only.
- The state is stored per person.
- `@media (display-mode: fullscreen)` can tighten further; the Fullscreen API is optional (button with a user gesture).

### 5.4 Read aloud · **Must** (exists; extend)

- **Already in repo.** `ReadAloud.tsx` follows word by word (`nr-word` highlight).
- **Add**, from Readwise:
  - speed from 0.5× to 3×;
  - a sleep timer;
  - start from any paragraph;
  - the position saved in the background ([Readwise TTS update](https://readwise.io/reader/update-march2023)).
- Keep the free voices (`deploy/voice-server`) plus the browser fallback.

### 5.5 Progress sync across devices · **Must**

Reading position, which is the last heading plus a scroll fraction:

- is saved to the server every 10 s and on `visibilitychange`;
- comes back as "Continue where you left off · on your phone, 2 h ago".

The same applies to:

- the video position in explanations;
- the animation step;
- panel layouts (§4.4);
- reader settings (font size, panels).

Use `navigator.sendBeacon` on page hide for the last write (the pattern web-vitals uses, §8.6).

### 5.6 Picture-in-picture for videos and animations · **Should**

- **Video.** The standard `<video>` PiP already exists (`explain/Player.tsx`).
- **Document PiP.** `documentPictureInPicture.requestWindow({ width, height })` opens an always-on-top window with **any HTML**. It needs a user gesture, and styles are copied by iterating `document.styleSheets`.
  - Support: Chrome and Edge 116, Firefox 151; Safari not supported ([Chrome docs](https://developer.chrome.com/docs/web-platform/document-picture-in-picture)).
  - Feature-detect `'documentPictureInPicture' in window` and hide the button elsewhere.
- **Where.**
  - "Pop out" an animation stage while you code on Solve (the canonical NexoraGuru use).
  - The live call (mini tile plus mute, hand and leave), so a student can open notes in another tab. Chrome's docs list video conferencing with "mute participants or raise a hand" as a target use.
  - The exam timer: **No**, the exam stays in one window.
  - The Guru voice panel while reading.

### 5.7 Animation player as a premium media player · **Should**

The keys and controls people know from video players, on every Nexora Motion stage:

- `Space` play or pause; `←` `→` step; `,` `.` frame by frame; `0`–`9` jump to tenths;
- speed 0.5× to 2×;
- the step is in the URL (§4.10);
- "Pop out" (§5.6);
- fullscreen `F` (with a gesture);
- captions of the step note (they already exist as notes; render them as a caption line for screen readers with `aria-live="polite"`).

---

## 6. Live rooms, lectures and the board

**Already in repo:** pre-join with device choice and the browser `noiseSuppression` toggle (`devices.ts`), Auto, Gallery and Speaker layouts, pin, active speaker that sticks, local recording with MediaRecorder, raised hands and "Lower all hands", reactions, chat, polls, timer, code pad, waiting room, lecture viewers, the tablet board with a laser. Finish to Meet and FaceTime level:

| Feature | Best example (URL) | How in this stack | Priority |
|---|---|---|---|
| **Background blur** | Meet: a MobileNetV3 segmenter of about 400 KB in WebAssembly with XNNPACK, then a WebGL2 bokeh blur, 70 fps at 720p on a 2018 MacBook Pro ([Google Research](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/)) | LiveKit mode: `@livekit/track-processors` `BackgroundProcessor` `background-blur` (Apache-2.0) ([GitHub](https://github.com/livekit/track-processors-js)). Direct and Cloudflare modes: MediaPipe Tasks Vision Image Segmenter (Apache-2.0) ([docs](https://developers.google.com/edge/mediapipe/solutions/vision/image_segmenter/web_js)) in a worker → canvas → `captureStream()`. `MediaStreamTrackProcessor` is in Safari 18+ and partly in Chromium, but not in Firefox ([caniuse](https://caniuse.com/mdn-api_mediastreamtrackprocessor)), so use the canvas path. Blur only, plus one neutral "studio grey" background; no fun backgrounds. | Should |
| **Noise suppression** | Jitsi's RNNoise worklet ([Jitsi](https://jitsi.org/?p=2335)) | The browser `noiseSuppression` exists already. Add "Enhanced" with `@sapphi-red/web-noise-suppressor` (MIT, RNNoise in an AudioWorklet) ([npm](https://www.npmjs.com/package/@sapphi-red/web-noise-suppressor)). `voiceIsolation` reached only some ChromeOS devices ([intent](https://groups.google.com/a/chromium.org/g/blink-dev/c/hPMvCu-3iPA)), so don't count on it. Krisp needs LiveKit Cloud (paid): don't. | Should |
| **Speaker view and pinned screen share** | Meet presenter layouts; FaceTime Presenter Overlay (face bubble over the shared screen) ([Apple](https://support.apple.com/guide/facetime/fctm6333f4bd/mac)) | Exists. Add: when someone shares, the share is auto-pinned big with people in a strip (Room.tsx `present` mode). Add "Presenter overlay" for the teacher (face bubble composited on the board share; the explain studio already has a face bubble to reuse). | Must (auto-pin), Could (overlay) |
| **Live captions** | Meet captions are per device: each person turns on their own ([Meet help](https://support.google.com/a/users/answer/9948896)) | Free: the Web Speech API in Chrome with `processLocally: true` (on-device SODA packs of about 60 MB per language; ChromeOS disabled in 2025; Edge experimental) ([MDN](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally), [blink-dev](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM)). The speaker captions their own mic and sends text over the data channel or socket, so viewers on any browser see them. Fallback: Whisper tiny or base through transformers.js on WebGPU ([HF docs](https://huggingface.co/docs/transformers.js/en/guides/webgpu)). The Admin → Voice recognition chain (§AGENTS) could also serve, within free caps. | Should (lectures: Must) |
| **Reactions** | FaceTime gesture reactions ([Apple](https://support.apple.com/105117)) | Exist. Make them calm: a small monochrome glyph rising 24 px and fading over 1.2 s near the sender's tile, at most 3 on screen, no emoji confetti; reduced motion means a static badge for 2 s. | Must (restyle) |
| **Hand-raise queue** | Zoom lists raised hands "in order of first raised to last raised" ([Zoom community quoting docs](https://community.zoom.com/t5/Meetings/Zoom-5-10-4-How-to-number-the-participants-according-to-the-time/m-p/59425)); Meet shows moderators the order and count ([Meet help](https://support.google.com/a/users/answer/11305028)) | Server stamps `raisedAt`; the host panel shows a numbered queue (1, 2, 3) with "Let speak" (lecture) and "Lower". Re-raising goes to the end. The tile shows its position number. | Must |
| **Recording** | Meet recording to Drive | Local MediaRecorder exists (host). Add: a recording indicator for everyone (consent), a pause, and an upload to the video-explanation store (resumable, already built) with chapters taken from the board pages. Server-side LiveKit Egress is self-hostable (Apache-2.0) but heavy: **Could**. | Should |
| **Low-bandwidth mode** | Meet's "Limit data usage" caps at 1 Mbps on mobile data ([Meet help](https://support.google.com/meet/answer/12929159)) | LiveKit: simulcast is on by default; dynacast pauses unused layers ([LiveKit docs](https://docs.livekit.io/home/client/tracks/advanced/)). Add a "Data saver" toggle: receive only the speaker and the screen share at low layers, own camera at 360p 15 fps; "Audio only" turns off all incoming video. Detect `navigator.connection.saveData` and suggest it on poor `getStats()` (packet loss over 5% for 10 s). | Must |
| **PiP of the call** | Chrome Document PiP lists conferencing with mute and raise hand as a use ([Chrome](https://developer.chrome.com/docs/web-platform/document-picture-in-picture)) | §5.6 | Should |
| **Connection quality** | — | A three-bar signal per tile from `getStats()` (RTT, loss), with "Your connection is weak · Switch to audio only" offered once. | Should |
| **Keyboard** | Meet: ⌘D mic, ⌘E camera | `⌘D` / `Ctrl+D` mic, `⌘E` camera, `⌘⇧H` hand, `⌘⇧C` chat; hold `Space` to talk while muted. Listed in the `?` sheet. | Must |
| **Pre-join check** | Meet green room | Exists. Add a mic level meter (`levels.ts` exists), a "Test speaker" chime, the camera preview mirrored, and a blur toggle. | Must |
| **Board (tablet)** | — | Undo and redo (two-finger tap where supported, plus buttons), page thumbnails you can drag (§4.3), palm rejection (`pointerType === 'pen'` only while a pen is active), pressure through perfect-freehand (MIT, installed), export to PDF (§4.11), a laser that fades (exists). | Must |

---

## 7. Notifications: inbox, triage, snooze, digest · **Must**

- **Best examples.**
  - **Linear Inbox** ([docs](https://linear.app/docs/inbox), [snooze](https://linear.app/docs/snooze), [Priority inbox 2026](https://linear.app/changelog/2026-09-03-priority-inbox)):
    - Priority and Other tabs;
    - mark read or unread `U`; delete `Backspace`; snooze `H` (or `H` plus a typed date);
    - new activity cancels a snooze;
    - right-click actions;
    - quick search with ⌘F;
    - group by type;
    - at most 2,000 open items.
  - **GitHub:** "Done" removes from the inbox (kept 5 months); "Saved" is kept indefinitely; up to 15 custom filters; bulk triage of selected items ([GitHub docs](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox)).
- **Today.** The bell popover (`Notifications.tsx`) shows friend requests and unread DMs; message pop-ups; Web Push.
- **Spec.**
  - **One inbox page**, `/inbox` (`g i`), plus the bell as its preview.
  - **Priority tab:**
    - mentions;
    - replies to your posts;
    - a teacher's "Let speak";
    - calls you missed;
    - a friend's invite to a live room;
    - review due;
    - a test reminder;
    - staff-reviewed content (admins).
  - **Other tab:** likes, follows and system updates.
  - **Actions:** Done (`e`), Snooze (`h`: in 1 hour, tonight 8 pm, tomorrow 9 am, next week, or pick a time), Save (`s`), mark unread (`u`), mute the thread (`⇧m`), and multi-select (§3.5).
  - **Snoozed items** return at the time chosen, or earlier on new activity (Linear's rule).
- **Digest.**
  - Settings → Notifications → "Daily summary by email" at a chosen hour, sent through the existing free email path (Brevo or Resend).
  - Opt-in and off by default.
  - It lists only Priority items not yet seen, and never includes code (same rule as push).
  - Push stays limited to people with no tab open (exists).
- **Quiet hours.** No push from 22:00 to 07:00 local time by default (editable); calls from friends can override.

---

## 8. Accessibility and quality as premium

### 8.1 Perfect keyboard · **Must**

§3.2 and §3.3, plus:

- a "Skip to content" link;
- hierarchical headings;
- native elements before ARIA;
- an accessible name on every icon-only button ([Vercel](https://vercel.com/design/guidelines)).

The site crawl (`scripts/site/crawl.cjs`) already runs axe. Add a keyboard-only Playwright pass per page kind: Tab through, open ⌘K, `?`, and act on one list item.

### 8.2 Screen reader · **Must**

- Polite live regions for toasts, inline validation, "Copied", the exam timer at 30, 10 and 5 minutes (not every second), judge verdicts and chat arrivals in the open chat.
- Each animation step note announces when stepping by keyboard (§5.7).
- Charts have a table equivalent.

### 8.3 Reduced motion · **Must**

- React doesn't disable view transitions automatically ([react.dev](https://react.dev/reference/react/ViewTransition)): add `@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 1ms } }`. Chrome notes "reduced motion doesn't mean no motion": a short cross-fade is fine ([Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)).
- Let user input cancel animations ([Vercel](https://vercel.com/design/guidelines)).

### 8.4 High contrast and forced colours · **Should** (one part is a **Must**)

- **Two separate queries.**
  - `forced-colors: active` (Windows High Contrast) takes values active and none.
  - `prefers-contrast` takes more, less, custom and no-preference ([Firefox HCM docs](https://firefox-source-docs.mozilla.org/accessible/HCMMediaQueries.html)).
  - Chrome advises `@media (prefers-contrast: more)` where a design uses subtle borders or muted text ([Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/color)).
- **Critical for this site.** Boxes are drawn with `box-shadow` (`--ui-solid`), and **forced-colors mode removes box-shadows**, so every card would vanish.
  - Fix: give boxes `border: 1px solid transparent`. Transparent borders become visible in forced-colours mode, as PatternFly notes ([PatternFly handbook](https://www.patternfly.org/design-foundations/theming/high-contrast-handbook/)).
  - This keeps the "no drawn lines" look normally (a transparent border shows nothing).
  - **Must**, since it is one rule in `nexora-ui.css`.
- **High-contrast option.** Appearance → "Increase contrast" (also auto on `prefers-contrast: more`):
  - text steps go to Radix step 12 everywhere;
  - muted text goes from step 11 to step 12;
  - box material strength goes to 0;
  - the focus ring doubles;
  - check it with `tests/theme-contrast.test.js`.
- **Focus ring.** Meet WCAG 2.4.13 (AAA) to be premium: an indicator at least as large as a **2 CSS px perimeter** with **3:1** contrast between the focused and unfocused states ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance)).
- **Targets.** At least 24×24 CSS px (2.5.8 AA), and 44 px on touch ([WebAIM](https://webaim.org/standards/wcag/wcag22), [Vercel](https://vercel.com/design/guidelines)).

### 8.5 60 fps · **Must**

Already a house rule. Additions:

- animate only `transform` and `opacity`;
- never `transition: all`;
- virtualise long lists (`@tanstack/react-virtual`, installed) or use `content-visibility: auto`;
- move long work to workers ([Vercel](https://vercel.com/design/guidelines)).

### 8.6 Core Web Vitals budgets · **Must**

- **The bars.** INP ≤ 200 ms (poor > 500), LCP ≤ 2.5 s (poor > 4 s), CLS ≤ 0.1 (poor > 0.25), judged at the **75th percentile** of page views, on mobile and desktop alike ([web.dev thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds), [web.dev vitals](https://web.dev/vitals/)).
- **NexoraGuru's own, stricter budgets:**

| Measure | Budget |
|---|---|
| INP | ≤ 100 ms at p75 on desktop and ≤ 200 ms on a mid Android |
| LCP | ≤ 1.8 s on a warm cache |
| CLS | ≤ 0.02 |
| Main JS for the first route | ≤ 170 KB brotli |
| Per-route chunks | ≤ 100 KB |

- **Measure real users.** `web-vitals` (Apache-2.0, about 3 KB, plus about 1.5 KB for attribution). The attribution build gives `interactionTarget`, `inputDelay`, `processingDuration`, `presentationDelay` and Long Animation Frame entries. Send with `navigator.sendBeacon` ([GitHub](https://github.com/GoogleChrome/web-vitals)).
  - Store p75 per route in the `logs` store.
  - Show it in Admin → Server health as a "Speed" card listing the slowest interactions by target selector.
  - This turns "premium" into a number the owner can see.

### 8.7 Fonts without layout shift · **Must**

- `fontaine` (MIT) writes fallback `@font-face` rules with `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override`, and appends them to `font-family` ([GitHub](https://github.com/unjs/fontaine), [Chrome: improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks)). Add `FontaineTransform.vite()` to `vite.config`.
- **Also:**
  - preload only the 2 faces used above the fold;
  - subset with `unicode-range` (Latin plus Devanagari only where Hindi shows);
  - use few variable axes ([Vercel](https://vercel.com/design/guidelines)).
- **Cut the font list.** `package.json` ships about 45 font families for the old theme picker. The redesign's single type system (round 1, file 01) should remove the rest. Every unused `@fontsource` import is CSS weight and a reason for a visible swap.

### 8.8 Small quality rules that read as premium · **Must**

- `<meta name="theme-color">` follows the page background in both modes.
- `color-scheme: dark` in dark mode, so native scrollbars and form controls match.
- `touch-action: manipulation` on controls (no 300 ms delay).
- `overscroll-behavior: contain` in modals, drawers and the chat list.
- Inputs at 16 px or more on mobile (no iOS zoom).
- `translate="no"` on code and brand names.
- Tabular numbers in tables and timers.
- `scroll-margin-top` on headings.
- Curly quotes and the `…` character.

All from [Vercel's guidelines](https://vercel.com/design/guidelines).

---

## 9. Delight without childishness

### 9.1 Sound design · **Should** (opt-in; off by default except a few)

- **Principles.**
  - Leaving sound out matters as much as adding it ([Material: applying sound](https://m2.material.io/design/sound/applying-sound-to-ui.html); the page body didn't load through the fetcher, but the guidance is widely quoted).
  - The more often a sound plays, the quieter, shorter and warmer it must be ([Toptal UX sounds](https://www.toptal.com/designers/ux/ux-sounds-guide)).
  - Websites may be best with UI sounds **off by default**, with an easy switch ([Awwwards](https://www.awwwards.com/being-smart-with-sound.html)).
  - Apple: use the system's sound services for short sounds; don't stop other apps' audio when a control is used ([HIG: Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio)); save audio and haptics for significant moments ([WWDC21 session 10278](https://developer.apple.com/videos/play/wwdc2021/10278)).
- **NexoraGuru sound set: five sounds, no more.** Each is synthesised with the Web Audio API (no files, about 0 KB) using exponential gain ramps, 40–180 ms, at −24 dBFS or quieter:
  1. **Accepted** (Solve and judge): a soft two-note rise.
  2. **Wrong answer** (practice, never in the exam): one low muted tick.
  3. **Message received**: the chime that already exists in `MessageAlerts.tsx`; keep it.
  4. **Call ringing**: exists.
  5. **Exam: 5 minutes left**: one gentle tone, once.
- **When they play.** 3 and 4 are on by default (they replace alerts). 1, 2 and 5 sit behind Settings → Sound → "Interface sounds" (off). Nothing plays on hover, click or navigation.
- **Licensed files if wanted:** UI SFX is CC0 ([uisfx](https://github.com/romainsimon/uisfx/wiki)).

### 9.2 Haptics on phones · **Could**

- **The honest limits.**
  - `navigator.vibrate` works in Chrome and Firefox on Android.
  - Safari and every iOS browser **do not implement it**, and WebKit formally opposes it ([W3C implementation report](https://w3c.github.io/vibration/reports/implementation.html), [caniuse](https://caniuse.com/vibration)).
  - Workarounds on iOS are unofficial and fragile ([MDN BCD issue](https://github.com/mdn/browser-compat-data/issues/29166)): **don't build on them**.
  - Inside the Tauri desktop app there are no haptics.
- **Spec (Android only, feature-detected, honouring a "Haptics" setting).**
  - One 10 ms tick on: a long-press opening a context menu, a review grade, the exam "Save & next", a drag pick-up.
  - A `[300,200,300]` pattern for an incoming call (already in `sw.js`).
  - Apple's rule: short haptics paired with discrete events ([HIG: Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)).

### 9.3 Cursor states · **Must**

- Tailwind 4 removed `cursor: pointer` from buttons (`cursor: default`), following the platform convention that a pointer means navigation ([shadcn/ui note](https://ui.shadcn.com/docs/components/base/button), [Tailwind PR](https://github-redirect.dependabot.com/tailwindlabs/tailwindcss/pull/8962)).
- **Decide once for the whole site.** Recommendation: `pointer` on links and on cards that navigate; `default` on buttons inside the app (as in desktop apps).
- Other cursors:
  - `grab` and `grabbing` on draggable handles and the courses map;
  - `col-resize` and `row-resize` on separators;
  - `text` in the editor;
  - `crosshair` on the board with the laser;
  - a custom pen dot on the board only;
  - `not-allowed` only with a tooltip saying why;
  - `progress` on the body during a submit, not `wait`.

### 9.4 Scroll physics · **Must** (mostly "don't")

- **Use native scrolling everywhere.** `lenis` (a smooth-scroll hijacker) is in `package.json` but not imported in `client/src`: **remove it**. Hijacked scroll fights trackpad momentum and Rauno's point about "unintended scroll capture" ([essay](https://rauno.me/craft/interaction-design)).
- **Allowed:**
  - `scroll-behavior: smooth` only for in-page anchor jumps, `auto` under reduced motion;
  - `scroll-snap` for the phone section chips and the mock-result question strip;
  - `overscroll-behavior: contain` in nested scrollers (§8.8);
  - on desktop with a fine pointer, `none` on `<html>` stops rubber-banding, but keep the default on touch ([Vercel](https://vercel.com/design/guidelines)).
- **Interruptible motion.** Drawers (Vaul, installed, and Base UI Drawer 1.9 with better swipes, [releases](https://base-ui.com/react/overview/releases)) follow the finger 1:1 and can be stopped mid-motion. A swipe commits on release for destructive actions, and mid-swipe for light ones (Rauno's rule on trigger timing).

### 9.5 What delight means here (and what it doesn't)

| Yes | No |
|---|---|
| The animation stage stepping on `→` with no lag | Confetti, mascots, bouncing badges |
| The ⌘K row showing the shortcut you just learnt | Sound on hover or click |
| A lesson remembering where you stopped on another device | Easing with overshoot on frequent actions |
| Undo that takes you back to where it happened | Animated open of menus and palettes |
| One soft tone on Accepted, if you turned sounds on | Streak-loss guilt messages |

---

## 10. Build order for the implementing agent

1. **Foundations** (one PR each, in this order):
   1. `lib/mutate.ts` plus `lib/undo.ts` plus `Delayed` (§2.1, 3.4, 2.5);
   2. the forced-colours transparent border plus the focus ring (§8.4);
   3. `fontaine` plus the font cut (§8.7);
   4. `web-vitals` to the Admin speed card (§8.6);
   5. the `<ViewTransition>` outlet with reduced motion (§2.6).
2. **Command layer.** The registry drives ⌘K, the `?` sheet and the keys; context ranking; synonyms; scopes; a setting to turn off single keys (§3.1, 3.2).
3. **Prefetch on intent plus the persisted SWR cache** (§2.2, 2.3).
4. **Inbox page** with triage and snooze (§7).
5. **Panes that remember, hover cards, context menus, copy, deep links** (§4).
6. **Reader:** keyboard highlights, focus mode, sync, read-aloud controls, animation player keys, Document PiP (§5).
7. **Live:** hand queue, auto-pin share, data saver, keyboard, captions, blur, enhanced noise (§6).
8. **Offline shell and write queue**, exam console first (§2.7).
9. **Sound and haptics settings** (§9).

Every item: light and dark, 360 px, keyboard-only and reduced motion checked, plus the site crawl (`node scripts/site/crawl.cjs`).

---

## 11. Libraries summary (licence · status)

| Need | Pick | Licence | In repo? |
|---|---|---|---|
| Optimistic | React 19.3 `useOptimistic` | MIT | yes |
| Data cache | in-house `useApi` (+ `idb-keyval` to persist) | — / Apache-2.0 | partly |
| Palette | cmdk 1.1.1 | MIT | yes |
| Hotkeys | tinykeys (or in-house) | MIT | no |
| Menus, preview card, context menu, toast, drawer | Base UI 1.9.0 | MIT | yes |
| Toasts with undo | Sonner | MIT | yes |
| Panels | react-resizable-panels 4.x | MIT | yes |
| Drag and drop | Pragmatic DnD or dnd-kit | check LICENSE (Apache-2.0 / MIT) | no |
| Virtual lists | @tanstack/react-virtual | MIT | yes |
| PWA | vite-plugin-pwa (injectManifest) | MIT | no |
| CRDT (board, code pad) | Yjs | MIT | yes |
| Font metrics | fontaine | MIT | no |
| Field metrics | web-vitals | Apache-2.0 | no |
| Blur | @livekit/track-processors · MediaPipe Tasks Vision | Apache-2.0 | no |
| Noise | @sapphi-red/web-noise-suppressor (RNNoise) | MIT (RNNoise BSD) | no |
| Captions | Web Speech `processLocally`; transformers.js Whisper fallback | web API / Apache-2.0 (confirm) | no |
| Ink | perfect-freehand | MIT | yes |
| Remove | lenis (unused), unused @fontsource families | — | yes → remove |

---

## Sources (all cited above)

**Speed**
- https://github.com/wzhudev/reverse-linear-sync-engine
- https://dev.to/wzhudev/i-reversed-linears-sync-engine-to-see-how-it-works-3cj
- https://linear.app/blog/scaling-the-linear-sync-engine
- https://infoq.com/news/2026/06/zero-version-1
- https://zero.rocicorp.dev/docs/release-notes
- https://replicache.dev/
- https://tanstack.com/db/latest/docs/overview
- https://unpkg.com/@tanstack/db@1.0.0-rc.1/skills/db-core/mutations-optimistic/SKILL.md
- https://react.dev/reference/react/useOptimistic
- https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient
- https://developer.chrome.com/docs/web-platform/prerender-pages
- https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- https://react.dev/reference/react/ViewTransition
- https://reactrouter.com/how-to/view-transitions
- https://vite-pwa-org.netlify.app/workbox/inject-manifest
- https://issues.ecosyste.ms/hosts/GitHub/repositories/vite-pwa%2Fvite-plugin-pwa/issues?page=2
- https://docs.readwise.io/reader/docs/faqs

**Rules**
- https://vercel.com/design/guidelines

**Keyboard**
- https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/
- https://help.superhuman.com/article/478-superhuman-command
- https://manual.raycast.com/action-panel
- https://github.com/pacocoursey/cmdk
- https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts
- https://linear.app/docs/inbox
- https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help
- https://linear.app/changelog/undo-actions
- https://linear.app/changelog/issue-selection
- https://linear.app/changelog/2019-08-18-new-search
- https://linear.app/changelog/2025-04-03-collapsed-issue-history
- https://cdn.jsdelivr.net/gh/jamiebuilds/tinykeys@main/README.md
- https://blog.google/products/gmail/how-to-unsend-email-gmail/
- https://support.google.com/mail/answer/2645922?hl=en

**Polish**
- https://rauno.me/craft/interaction-design
- https://emilkowal.ski/ui/you-dont-need-animations
- https://base-ui.com/react/overview/releases
- https://medium.com/freely-sharing-the-sum-of-all-knowledge/how-we-designed-page-previews-for-wikipedia-and-what-could-be-done-with-them-in-the-future-7a5fa6b07b96
- https://phabricator.wikimedia.org/T215420
- https://web.dev/blog/web-platform-01-2026
- https://github.com/atlassian/pragmatic-drag-and-drop
- https://docs.dndkit.com/guides/accessibility
- https://github.com/bvaughn/react-resizable-panels
- https://infoq.com/news/2026/12/firefox-159-scroll-animations
- https://web.dev/blog/web-platform-10-2026
- https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- https://developer.mozilla.org/docs/Web/API/Web_Share_API
- https://www.w3.org/TR/web-share/
- https://developer.chrome.com/blog/print-margins
- https://developer.chrome.com/blog/new-in-chrome-131

**Reading**
- https://blog.readwise.io/p/bf87944f-b0fe-4f08-a461-f75ab8aded6a/
- https://readwise.io/reader/update-feb2023
- https://readwise.io/reader/update-march2023
- https://developer.chrome.com/docs/web-platform/document-picture-in-picture

**Live**
- https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/
- https://github.com/livekit/track-processors-js
- https://developers.google.com/edge/mediapipe/solutions/vision/image_segmenter/web_js
- https://caniuse.com/mdn-api_mediastreamtrackprocessor
- https://jitsi.org/?p=2335
- https://www.npmjs.com/package/@sapphi-red/web-noise-suppressor
- https://groups.google.com/a/chromium.org/g/blink-dev/c/hPMvCu-3iPA
- https://support.apple.com/guide/facetime/fctm6333f4bd/mac
- https://support.apple.com/105117
- https://support.google.com/a/users/answer/9948896
- https://support.google.com/a/users/answer/11305028
- https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally
- https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM
- https://huggingface.co/docs/transformers.js/en/guides/webgpu
- https://community.zoom.com/t5/Meetings/Zoom-5-10-4-How-to-number-the-participants-according-to-the-time/m-p/59425
- https://support.google.com/meet/answer/12929159
- https://docs.livekit.io/home/client/tracks/advanced/

**Notifications**
- https://linear.app/docs/snooze
- https://linear.app/changelog/2026-09-03-priority-inbox
- https://linear.app/changelog/2021-06-17-inbox-snooze-and-easier-issue-merge
- https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox

**Accessibility and quality**
- https://web.dev/articles/defining-core-web-vitals-thresholds
- https://web.dev/vitals/
- https://github.com/GoogleChrome/web-vitals
- https://github.com/unjs/fontaine
- https://developer.chrome.com/blog/font-fallbacks
- https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance
- https://webaim.org/standards/wcag/wcag22
- https://firefox-source-docs.mozilla.org/accessible/HCMMediaQueries.html
- https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/color
- https://www.patternfly.org/design-foundations/theming/high-contrast-handbook/

**Delight**
- https://m2.material.io/design/sound/applying-sound-to-ui.html
- https://www.toptal.com/designers/ux/ux-sounds-guide
- https://www.awwwards.com/being-smart-with-sound.html
- https://github.com/romainsimon/uisfx/wiki
- https://developer.apple.com/design/human-interface-guidelines/playing-audio
- https://developer.apple.com/design/human-interface-guidelines/playing-haptics
- https://developer.apple.com/videos/play/wwdc2021/10278
- https://w3c.github.io/vibration/reports/implementation.html
- https://caniuse.com/vibration
- https://github.com/mdn/browser-compat-data/issues/29166
- https://ui.shadcn.com/docs/components/base/button
- https://github-redirect.dependabot.com/tailwindlabs/tailwindcss/pull/8962

**Source caveats**
- linear.app/docs/keyboard-shortcuts and a performance.dev article returned 404.
- Material's sound page body didn't load.
- The Pragmatic DnD licence wasn't visible through the fetcher.
- Zoom's hand-order rule is quoted from its community forum, which cites Zoom's docs.
- The Linear sync-engine internals come from a reverse-engineering study, not from Linear.

Confirm these before quoting them as fact.
