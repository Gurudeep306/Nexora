# 05 — Community, Messages, Inbox, Saved, Live, the tablet board, handwriting, video explanations, Guru and voice

The build plan for every social, live and AI surface of NexoraGuru in the **Nexora Ink** look.
A new agent follows it with no other context. It covers phases **11, 12a, 12b and 12c** of
`07-build-order.md`.

Read first, in this order:

1. `AGENTS.md` (project rules; its UI rules are replaced where `00-decisions.md` says so).
2. `docs/redesign/00-decisions.md` (binding; this file never contradicts it).
3. `docs/redesign/07-build-order.md` (the `ui_ink` switch, the per-PR checklist).
4. The research this file is built on: `research/05-social-live-admin.md`, `research/11-video-whiteboard.md`,
   `research/16-social-ai-pages.md`, `research/10-premium-features.md` (and `research/08-timeless.md` §4
   for the exact type and space tokens). `research/18-critic-gaps.md` does not exist yet; if it
   appears before you start, read it and apply anything it says about these pages.

Where research disagrees with `00-decisions.md`, this file has already applied the decision. The
most important overrides, so you never copy the wrong number from research:

| Research said | Ruling used here | Decision |
|---|---|---|
| Glass control bar, glass pad toolbar | Solid `--surface-3` / stage surfaces, no blur | D13 |
| Tiles 12–14 px, bar 20 px, bubbles 18 px, round 44 px buttons, mic "pill" | Tiles and buttons **8**, bars, sheets, bubbles **12**, full radius only for avatars and the stop | D15 |
| Warm black stage `#0b0b0a` | Stage `--stage` `#0B0C0F` in both modes | D32 |
| Serif display room titles, serif countdown numerals | Inter; Newsreader never in the tool; countdown numerals Inter `tnum` | D7, D11 |
| Clay full stop on the lobby headline | No display headline in the app; the vermilion stop only marks "you are here / this step / done" | D3, D11 |
| Vidstack or media-chrome | **Video.js 10** with its editable skin; media-chrome only as the fallback | D34 |
| vaul drawers | Base UI Drawer | D35 |
| Cartoon avatars, avatar picker | Photo or monogram | D22 |
| XP / streak tabs on the leaderboard | Facts only; no flames, crowns, podiums | D26 |
| Box materials, FeatureFx, shine border while typing | All retired | D14 |

---

## 0. How to use this file

- Every part below has the same blocks: **Job · Today · Target layout · Parts · Features · States ·
  Motion · Accessibility · Data and API · Build steps · Done when.**
- Build everything behind the switch (`07-build-order.md` §1): new components are named `…Ink` and
  chosen with `useInk()`; data hooks are shared, never copied.
- Shared pieces are specified once in §1 and referenced by name (for example "Row R1", "Empty E1").
- File paths are relative to `client/src/` unless they start with `src/` (server) or `tests/`.
- "Kit" means `components/sc` regenerated in phase 2 on Base UI. When a part says
  `sc/<name>`, it must exist in the kit before you use it; if it does not, add it in that PR with
  `node client/scripts/ui/import-shadcn.mjs <name>` (the repo's importer) and restyle with the tokens.
- References are given with URLs next to each decision. They are inspiration and patterns; code
  comes only from the published, licensed sources named in §1.9.

### 0.1 Order of pull requests

| PR | Phase | Parts (sections) |
|---|---|---|
| 11-1 | 11 | Shared social kit (§1), Community frame (§2) |
| 11-2 | 11 | Feed, composer, post detail, tag page, topics (§3) |
| 11-3 | 11 | Friends, Solve rooms, Community leaderboard (§4–§6) |
| 11-4 | 11 | Inbox page + server triage (§7) |
| 11-5 | 11 | Messages full window (§8) |
| 11-6 | 11 | Quick chat, message alerts, share sheet (§9–§11) |
| 11-7 | 11 | Saved page + server aggregate (§12) |
| 12a-1 | 12a | Live tokens, lobby, pre-join, waiting room (§13–§15) |
| 12a-2 | 12a | Stage layout engine, tiles, self view (§16) |
| 12a-3 | 12a | Control bar, room top bar, right panel (§17–§19) |
| 12a-4 | 12a | Reactions, hand queue, captions, recording, data saver, blur, noise (§20) |
| 12a-5 | 12a | Invite sheet, lecture flow (§21–§22) |
| 12a-6 | 12a | Incoming call, ongoing call pill, Document PiP (§23–§24) |
| 12b-1 | 12b | Tablet teaching board + room whiteboard (§25) |
| 12b-2 | 12b | Handwriting pad, snap, iPad Notes setup, QR hand-off (§26–§28) |
| 12b-3 | 12b | Video explanation recorder, iPad explain pad (§29) |
| 12b-4 | 12b | Video explanation player on Video.js 10 (§30) |
| 12c-1 | 12c | Guru in-page "Stuck?" strip + server citations (§31) |
| 12c-2 | 12c | Guru panel (§32) |
| 12c-3 | 12c | Voice mic pill and in-panel listening (§33) |
| 12c-4 | 12c | Teacher avatar rules and Teacher studio (§34), AI lab (§35) |

Each PR runs the checklist in `07-build-order.md` §3 and ticks its own "Done when".

---

## 1. Shared rules for every surface in this file

### 1.1 Tokens used here (from `00-decisions.md` §3 and `research/08` §4)

| Use | Token |
|---|---|
| Page | `--bg` |
| Rows area, panels, sidebar | `--surface-1` |
| Fields, hover, wells, "their" bubble | `--surface-2` |
| Menus, popovers, sheets, alerts, ⌘K | `--surface-3` + `--shadow-float` (light) / top highlight (dark) |
| Row separators only | `1px solid var(--hair)` |
| Field and control outline | `--edge` |
| Text | `--text`, `--text-2` (secondary, icons), `--text-3` (meta) |
| Link, focus ring, current item, selection underline | `--link` |
| "You are here / this step / done" | the stop, `--stop`, a 6 px dot, nothing else |
| State | `--ok`, `--warn`, `--err`, always with a word and an icon |
| Primary button | `--primary` on `--on-primary`, one per screen |
| Live stage, video player, camera preview | `--stage` `#0B0C0F` in **both** modes |
| Radii | `--r-xs` 4 (chips, tags, inline code), `--r-sm` 8 (buttons, fields, cards, tiles, stage buttons), `--r-md` 12 (sheets, dialogs, popovers, bubbles, the control bar), `--r-full` (avatars, the stop, presence dot) |
| Space | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 |
| Type | `--t-cap` 12/16, `--t-sm` 13→14/20, `--t-ui` 16/24, `--t-h4` 18→21, `--t-h3` 20→24, `--t-h1` 28→38 (page titles). At most three sizes per screen plus captions. Sentence case. Inter with `tnum` on every number (times, counts, timers, room codes). Mono only for code. |
| Motion | `--d-press` 110 ms, `--d-hover` 150 ms, `--d-menu` 220 ms, `--d-dialog` 280 ms, `--d-sheet` 400 ms (max); `--ease-enter`, `--ease-in` for exits (exits 20–30% shorter); `--ease-sheet` for drawers |

Live adds four tokens (put them in `live/live.css` under `[data-ui="ink"]`, values fixed in both
modes because the stage is always dark):

```css
[data-ui="ink"] {
  --lv-tile: #17191E;            /* camera-off tile on the stage (a step above --stage) */
  --lv-scrim: rgb(0 0 0 / .55);  /* name label and caption backing on video */
  --lv-ink: #E8E9EC;             /* every glyph and label on the stage (= dark --text) */
  --lv-ink-2: #B3B6BB;           /* secondary text on the stage (= dark --text-2) */
}
```

The stage control buttons use the dark-mode surfaces (`#1B1D22` rest, `#23262B` hover) whatever
the page mode is, because they sit on `--stage`. Check: `--lv-ink` on `--lv-tile` is 14:1;
`--lv-ink-2` on `--stage` is 9:1.

### 1.2 The four shells (research 16 §1)

Every page here is one of four shells. Using only these four makes the area feel like one product.

| Shell | Used by | Desktop ≥1024 | Tablet 640–1023 | Phone 360–430 |
|---|---|---|---|---|
| **A. Column** | Feed, post, tag, friends, rooms, leaderboard, Saved (narrow), AI lab, Teacher studio | App sidebar (248/56/hidden, from phase 3) · content column: 640 (feed), 880 (tables) · optional right rail 300 on Feed only | Column fills with 32 margins; rail folds into the column | 16 margins; one sticky segmented row for sections |
| **B. Split** | Messages, Inbox (≥1280), Saved (≥1280) | List 340 · detail fills · optional details 320 | List 300 · detail | List full screen → detail full screen (a history step) |
| **C. Side panel** | Quick chat, Guru panel, Live right panel | 400 docked (page reflows) on ≥1280; floating 400×min(640, 100vh−96) card on 1024–1279 | Floating card | Base UI Drawer, snap points 50% and 92% |
| **D. Floating chrome** | Message alerts, incoming call, call pill, mic pill, share popover | Top-right stack (alerts, ringer), top-bar slots (call pill centre, mic right) | Same | Top-centre stack |

### 1.3 Page header H1 (shell A/B, identical everywhere)

One line, 56 px tall band, then content. It replaces today's mono "Community" eyebrow + title +
subtitle sentence + hairline stack (about 110 px; `pages/SocialPage.tsx`, `social-page.css`).

```
Feed                                3 new · 12 following         [ New post ]  [⋯]
```

- Title: `--t-h1` at weight 600 on desktop; on phone `--t-h3`.
- Fact: `--t-sm`, `--text-3`, `tnum` ("3 unread", "12 friends · 4 online"). Optional.
- Right: at most one primary (ink) + one `⋯` menu (`sc/dropdown-menu`). No eyebrow, no subtitle,
  no rule under it.
- Compresses on scroll (research 10 §4.5): CSS `animation-timeline: scroll()`, title scales to
  0.8 and the fact fades; spacer keeps the height; reduced motion swaps at 48 px scroll with no tween.

### 1.4 Row R1 (one row for every list here)

```
[avatar 40 | quiet icon 20]  Title (--t-sm, 600 when unread)              12:04  •
                             One line of secondary text (--t-sm, --text-2, 1 line, ellipsis)
```

- Height 56 (Detailed) or 40 (Dense, one line, avatar 24). Detailed/Dense is a per-person
  preference stored in `localStorage` key `ink.density.<list>` (Slack's switch,
  https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack).
- Padding 8 × 16; separator `1px var(--hair)` inset to the text start (not under the avatar).
- Right: time (`--t-cap`, `tnum`, `--text-3`; relative "3 h", absolute in a tooltip) + **one**
  state mark: unread dot (6 px `--text`, full radius), mute glyph, or pin glyph.
- Hover / keyboard focus: the time is replaced by 2–3 icon buttons (24×24 targets, 16 px glyphs).
- Right-click / long-press: `sc/context-menu` with the same actions and their shortcuts shown
  (Linear teaches shortcuts in menus, https://linear.app/now/invisible-details). Every context
  action is also in the row's `⋯` and in ⌘K (a context menu is never the only path).
- The keyboard cursor (`j`/`k`) and the mouse hover are the **same** highlighted row
  (`--surface-2`), never two.
- Selected row (detail open in shell B): `--selection` fill + a 1.5 px ink line at the left edge
  in `--link` (the "current item" rule).
- Component: `components/ink/Row.tsx` (new), built on a `<li>` with `role="option"` inside a
  `role="listbox"` when the list is navigable, else plain `<ul>`.

### 1.5 Empty E1, loading L1, error X1, offline O1

- **E1 empty**: no box, left-aligned in the column, 24 px from the header: one 16 px Lucide glyph
  in `--text-3`, one sentence (`--t-ui`), one secondary action. No NG mark, no illustration
  (D23). Copy per part is given in its States block.
- **L1 loading**: skeleton rows of the exact row height. Show only after 200 ms, keep at least
  400 ms once shown (`<Delayed ms={200} min={400}>` from research 10 §2.5; create it in
  `components/ink/Delayed.tsx` if phase 3 did not). Warm cache: no skeleton at all.
  Skeleton fill `--surface-2`, no shimmer sweep (still, D19); under reduced motion identical.
- **X1 error**: inline row in the list, `--err` icon + "Couldn't load. " + `Try again` (ghost
  button). Never a toast for a load error (D36).
- **O1 offline**: one muted line under the header "Offline · changes will send when you're back"
  (`navigator.onLine` + socket state). Today's always-on "Connected — updates arrive live" box in
  the Community rail is deleted: a status that is always fine is noise (research 16 §1).

### 1.6 Avatars, presence and counts

- Avatar: photo or monogram (initials, `--surface-2` tile, `--text-2`, full radius) — D22. Sizes
  20 (stacks), 24 (dense), 32, 40 (rows), 48 (call card), 72 (camera-off tile), 120 (incoming call).
- Presence: 8 px dot at bottom-right with a 2 px ring in the surface colour; only "online" is shown,
  in `--ok`, and the accessible name says "online".
- Counts: `tnum`, `--text-3`, never in coloured pills. Nav badges: a 6 px ink dot, or a number only
  for direct things (DMs, mentions) — Slack never badges reactions
  (https://slack.com/intl/en-ie/help/articles/45573197224467).

### 1.7 Writes: optimistic, undo, deep links

- Every write here goes through `lib/mutate.ts` (`mutate({ key, optimistic, request, undo?, label })`,
  research 10 §2.1; build it in phase 3 if it is not there). Failure restores the snapshot and
  shows inline "Not saved · Retry" where the change was made.
- Destructive actions are deferred, not confirmed: delete message, delete post, remove saved item,
  clear notification, delete board page → disappears at once, toast "Deleted · Undo" for 6 s
  (`lib/undo.ts`, Sonner with `role="status"`). ⌘Z also undoes outside text fields.
- Typed confirmation only for: ending a lecture for everyone, deleting a group you own.
- State lives in the URL: tabs (`?tab=`), filters (`?f=`), the open chat (`?c=<id>`), the open
  message (`&m=<id>`), the Live panel (`?panel=chat`), the video time (`?t=95`).
- Never `scrollIntoView` inside chat or lists (it moves the page — AGENTS.md); scroll the list
  element itself.

### 1.8 Keyboard (global keys these pages add to the registry)

All keys are registered through the voice Action Graph (`useVoiceAction`), so ⌘K, the `?` sheet and
voice can never disagree (research 10 §3.1–3.2). Single-letter keys respect Settings → Keyboard
"Use single-key shortcuts" (GitHub pattern).

| Key | Action |
|---|---|
| `g f` / `g i` / `g m` / `g l` / `g v` | Feed / Inbox / Messages / Live / Saved |
| `⌘J` | Guru panel open/close |
| `Alt+M` | Top mic (already exists) |
| `⌘⇧M` | Quick chat open/close |
| `j` `k` `Enter` `Esc` | Move / open / back in every list |

Page keys are listed in each part.

### 1.9 Libraries for this file (pinned, licences checked in research)

| Need | Package (version) | Licence | Status |
|---|---|---|---|
| Primitives (dialog, drawer, menu, context menu, preview card, popover, tabs, toggle group, slider, toast) | `@base-ui/react` 1.9.0 | MIT | installed |
| Styled parts | shadcn/ui registry on Base UI (`npx shadcn@latest add <name>` via the repo importer) | MIT | phase 2 |
| Extra parts (segmented control, meter, composer) | coss ui from `github.com/cosscom/ui` only | MIT | copy-in |
| Toasts | `sonner` 2.0.8 | MIT | installed |
| Palette | `cmdk` 1.1.1 | MIT | installed |
| Stick-to-bottom chat | `use-stick-to-bottom` | MIT | installed |
| AI chat parts | prompt-kit (`npx shadcn@latest add "https://prompt-kit.com/c/<name>.json"`) | MIT | partly in `components/sc` |
| Streaming markdown | `streamdown` 2.8.3 | Apache-2.0 | add |
| Code highlight | Shiki with the Nexora Ink theme (D30) | MIT | from phase 2 |
| Virtual lists | `@tanstack/react-virtual` | MIT | installed |
| Resizable panes | `react-resizable-panels` 4.24 | MIT | installed |
| Numbers that change | `@number-flow/react` | MIT | installed |
| Video calls | `livekit-client` 2.25 (installed); `@livekit/components-core` 2.x as blueprint for grid maths, device menus, connection quality | Apache-2.0 | add `-core` only if used directly; otherwise port the 40-line grid table with attribution |
| Background blur | `@livekit/track-processors` (LiveKit mode); `@mediapipe/tasks-vision` (direct and Cloudflare modes) | Apache-2.0 | add |
| Enhanced noise removal | `@sapphi-red/web-noise-suppressor` (RNNoise in an AudioWorklet) | MIT (RNNoise BSD) | add |
| Ink | `perfect-freehand` 1.2.x | MIT | installed |
| PDF pages | `pdfjs-dist` 4.10 | Apache-2.0 | installed, loaded only on the board |
| Code pad sync | Yjs | MIT | installed |
| Video player | `@videojs/react` 10.x (skin files added as editable source) | Apache-2.0 | add; fallback `media-chrome` 4.x (MIT) |
| QR | the repo's existing QR maker (`components/hand/qrCard.ts`) | in repo | keep |
| **Never** | tldraw (licence needs a paid key + watermark), vidstack (security-only maintenance), Cap app code (AGPLv3), Animate UI / React Bits (Commons Clause), HeyGen/Synthesia avatars (PAID), Krisp (needs paid LiveKit Cloud) | — | — |

### 1.10 Banned here in particular

From `00-decisions.md` §4, the ones these pages used to break: glass control bars; lavender/pastel
primary buttons; pink pastel Leave; dashed invite box; mono room codes and timers; crown, podium,
yellow borders, flame icons; the floating sparkle AI button; sparkle tiles; boxed suggestion rows;
NG mark as an empty-state picture; six saturated board colours; native `<select>` on the board;
"(in-memory)" and "5 devices" plumbing copy shown to students.

---

## 2. Community frame (`/social`)

- **Job**: the one place for people: what others are learning, your inbox, your chats, your friends,
  rooms and the weekly table.
- **Today** (`pages/SocialPage.tsx`, `pages/social-page.css`, screenshots `d_social.png`,
  `p_social_tab_*.png`):
  - A profile **card** with a cartoon avatar above the side menu; mono "Community" eyebrow.
  - Seven menu items including "Live rooms" (which is Live's own page).
  - Lavender "New post" button; a "Connected — updates arrive live" box that is always shown.
  - Phone: boxed chips that scroll and are cut off ("Frien…"), plus the bottom tab bar and the
    floating AI button covering content.
  - Active item is a bordered blue box (an outlined box — banned).
- **Target layout**:
  - The app sidebar (phase 3) already gives Community one entry. Inside Community there is **no
    second side menu on desktop**: sections become a **section bar** under the header, a row of
    text tabs (`sc/tabs`, underline variant: 1.5 px `--link` line under the current tab).
    Reason: two stacked side menus is the "hunting" the owner dislikes; Threads web 2026 moved to
    one navigation sidebar + a single feed (https://thenextweb.com/news/threads-website-redesign-direct-messages-desktop).
  - Sections: **Feed · Inbox · Messages · Friends · Rooms · Leaderboard**. "Live rooms" leaves
    (a line in Rooms links to Live). Inbox is `/inbox` (§7) but shows here as a tab that links there.
  - Desktop ≥1024:

    ```
    ┌ sidebar 248 ┐┌──────────────────────── main ───────────────────────────────┐
    │ …           ││ Community                                    [ New post ] ⋯  │ 56
    │ Community ● ││ Feed  Inbox 3  Messages 2  Friends  Rooms  Leaderboard        │ 40
    │ …           ││──────────────────────────────────────────────────────────────│
    │             ││            (section content, shell A or B)                    │
    └─────────────┘└──────────────────────────────────────────────────────────────┘
    ```
  - Phone 360–430: header 48 (title `--t-h3` + compose icon), then a **segmented control of four**
    that fits 360 px without scrolling: `Feed · Inbox · Chats · People` (`sc/toggle-group`,
    radius 8, 36 px tall). People holds Friends, Rooms and Leaderboard as a second row of text tabs.

    ```
    ┌──────────── 360 ─────────────┐
    │ Community                  ✎ │ 48
    │ [Feed][Inbox•][Chats 2][People]│ 36
    │──────────────────────────────│
    │ content                      │
    │                              │
    │ ⌂  Courses  Problems  GATE ● │ 56 tab bar (phase 3)
    └──────────────────────────────┘
    ```
- **Parts**: header H1 (§1.3); section bar `sc/tabs`; segmented `sc/toggle-group`; counts per §1.6.
  "New post" is the page's one primary, shown only on the Feed section; on other sections the
  header's primary is that section's action (Messages: none — its list has its own compose icon;
  Friends: "Find people"; Rooms: "New room").
- **Features**:
  - The section is in the URL: `/social?tab=feed|friends|rooms|leaderboard`; `?tab=messages`
    renders §8; `?tab=notifications` **redirects** to `/inbox` (keep `Moved` style, keep query and hash).
  - Each section and each open chat is a history step (existing rule; keep).
  - Prefetch on intent: hovering a section tab for 200 ms loads its data into the `useApi` cache.
  - `⌘K` actions: "New post", "Find people", "New room", "Open leaderboard", "Go to Inbox".
  - Remembered last section per device (`ink.social.tab`), used when `/social` has no `?tab`.
- **States**: signed out → the app frame already requires sign-in (`RequireAuth`). Offline → O1.
  Badges hidden at 0. Long names in tabs never truncate: on 640–1023 the bar scrolls with
  `scroll-snap-type: x mandatory` and fades nothing (no gradient masks — D14 bans gradients; use a
  hard edge and a `⋯ More` tab that appears when tabs overflow, measured with `ResizeObserver`).
- **Motion**: tab underline slides 150 ms `--ease-enter` between tabs (transform only); section
  content swaps with the page `<ViewTransition>` 160 ms fade + 6 px rise of the main column only.
  Reduced motion: underline jumps, content fades ≤120 ms.
- **Accessibility**: section bar is `role="tablist"` only if panels are in-page; because each is a
  URL, use a `<nav aria-label="Community sections">` with links and `aria-current="page"`.
  Segmented control on phone: same links, 44 px tall touch targets (pad the 36 px visual with
  4 px hit-area pseudo-elements). Badge text in the accessible name ("Inbox, 3 unread").
- **Data and API**: unread counts from `GET /api/social/notifications/unread` and
  `GET /api/chat/unread` (existing). Nothing new.
- **Build steps**:
  1. Create `components/ink/PageHeader.tsx` (H1) and `components/ink/Row.tsx`, `Empty.tsx`,
     `Delayed.tsx`, `ErrorRow.tsx`, `OfflineLine.tsx` if phase 3 did not.
  2. Create `pages/social/SocialPageInk.tsx`: header + section bar + section outlet; reuse
     `TAB_IDS` and the history-step logic from `SocialPage.tsx` (move shared logic into
     `pages/social/useSocialTab.ts`, imported by both).
  3. In `SocialPage.tsx`: `return useInk() ? <SocialPageInk/> : <old/>`.
  4. Add the `notifications` → `/inbox` redirect in `SocialPageInk` only (old look unchanged).
  5. Add `social-ink.css` under `pages/social/` with every rule scoped to `[data-ui="ink"]`.
  6. Delete from the ink path: profile card, "Connected" box, "Live rooms" item (old files stay
     until phase 13).
- **Done when**:
  - [ ] axe 0 violations on `/social` (each tab) in light and dark.
  - [ ] Screenshots: `d_`, `l_`, `p_` (360) of every tab.
  - [ ] No sideways scroll at 360; four segments fit without scrolling at 360.
  - [ ] Back walks through sections (existing behaviour kept).
  - [ ] `tests/redesign-social-frame.test.js` (new, node test with a jsdom render or the crawl
        assertion file) checks `?tab=notifications` redirects to `/inbox`.
  - [ ] Banned-list check passes (no mono eyebrow, no outlined active item, no lavender button).

---

## 3. Feed, composer, post, tag page, topics

### 3.1 Feed (`/social?tab=feed`)

- **Job**: read what people you follow are learning, and find good posts on Explore.
- **Today** (`components/social/FeedTab.tsx`, `feed/PostList.tsx`, `feed/PostCard.tsx`,
  `feed/social.css`): a three-way tab in a frosted box (Following / Explore / Saved); a boxed
  "Share what you learned today…"; an empty "Your feed is waiting" box with the NG mark; a right
  rail with a pill search and a "Trending" box that says "No tags yet". Boxes in boxes, three radii.
- **Target layout**:
  - Desktop: column 640 + right rail 300, gap 48, centred in the main area (max 988).

    ```
    Feed                         Following | Explore             [ New post ] ⋯
    ──────────────────────────────────────────────────────────  ┌ rail 300 ─────────┐
    (A)  Share what you learned…                                  │ ⌕ Search posts    │
    ──────────────────────────────────────────────────────────  │ Topics this week  │
    (A) Asha Rao · @asha · 3 h                                    │ Graphs        24  │
        Finally got why Dijkstra fails with negative edges…       │ OS paging     17  │
        ┌ GATE 2024 · Q12 · Operating systems ──────────────┐    │ …                 │
        └────────────────────────────────────────────────────┘    │ People to follow  │
        ↩ 4    ♡ 12    ⟲    ⌑    ↗                                │ (Explore only)    │
    ──────────────────────────────────────────────────────────  └───────────────────┘
    ```
  - Tablet: no rail; Topics become a row of text chips above Explore.
  - Phone: column full width (16 margins); search behind a header icon; compose in the header.
- **Parts**:
  - Segmented `Following | Explore` (`sc/toggle-group`, 32 tall, radius 8). **Saved moves to the
    Saved page** (§12); the old `Saved` value redirects to `/saved?tab=posts`.
  - Collapsed composer row (§3.2): avatar 32 + muted text "Share what you learned…", no box, a
    hairline below.
  - Post row P1 (flat, not a card), hairline-separated, inset to the text column:
    - avatar 40; name (`--t-sm` 600) · handle · time (`--text-3`); body `--t-ui`, max 640;
    - **linked object tile** (the only box in a post): `--surface-2`, radius 8, padding 12, title +
      one fact ("Codeforces 1520 · 1400" / "GATE 2024 · Q12"). A GATE answer is **never shown**
      before the viewer has tried it (mirror `MessageItem.tsx`'s hidden-code rule; the server
      already has `POST /api/social/posts/:id/reveal`);
    - code block: Shiki Nexora Ink theme, language label top-left, copy top-right, 12 lines then
      "Show all" (Telegram added language header + copy-all, https://t.me/s/betainfoen/1477);
    - images edge-to-edge in the column, radius 8, no frame (WhatsApp 2026 drop of media borders,
      https://www.macrumors.com/2026/07/28/whatsapp-redesigned-message-bubbles-ios/);
    - action row: Reply, Like, Repost, Save, Share — 16 px glyphs `--text-2`, 32 px hit areas,
      counts only for replies and likes (plain `--text-3` `tnum`), no repost count. Liked state:
      filled heart in `--text` (not red, not accent — colour is for state; "liked" is a personal
      mark). Saved state: filled bookmark.
    - `⋯`: Copy link, Mute author, Report (`feed/ReportDialog.tsx`), "Show fewer like this"
      (Explore only; Bluesky's control, https://www.gigazine.net/gsc_news/en/20250904-bluesky-posting-simpler).
  - Right rail: search field (the site's ledger-line `SearchInput`), **Topics this week** (subjects
    and tags with counts, a plain list), **People to follow** (3 rows, Explore only). A rail block
    with no content is not rendered (never "No tags yet").
- **Features**:
  - Optimistic like, save, repost, follow (§1.7); unlike within 6 s is just a toggle.
  - "3 new posts ↑" pill top-centre of the column when new posts arrive while scrolled (the only
    floating thing; ink fill; click scrolls the list to top and inserts); new posts never push
    content under the reader (insert above, keep scroll anchored).
  - Hover cards on names and avatars (500 ms open, 150 ms close grace; Base UI Preview Card):
    monogram/photo, name, one line ("Solving: Two pointers"), Follow, Message. Never on touch.
  - Hover card on a linked problem / GATE question (difficulty number + 3-bar meter in ink, D27;
    your status).
  - Keys: `j`/`k` move between posts, `l` like, `r` reply (opens post detail with the composer
    focused), `s` save, `o`/`Enter` open, `n` new post.
  - Deep link: `?tab=feed&view=explore`; each post `/social/post/:id`.
  - Virtualised list beyond 50 posts (`@tanstack/react-virtual`), `content-visibility: auto` on rows.
  - Images lazy (`loading="lazy"`, width/height set → zero CLS).
  - Share via §11.
- **States**:
  - Loading: 3 skeleton posts (L1).
  - Empty Following (first use): E1 "Follow people or topics to fill this." + secondary "See Explore".
  - Empty Explore: E1 "Nothing new this week. Be the first to share what you learned." + "New post".
  - Error: X1. Offline: O1; like/save queue and show a small clock glyph on the action until sent.
  - Deleted post in a list: removed with Undo for the author only.
  - Hidden/reported: one muted line "Hidden after reports" with "Show anyway" for staff.
  - Long post: clamp to 12 lines with "Show more" (expands in place).
  - Many items: virtualised; "You're up to date" muted line at the end of new items.
  - Slow network: previous list stays visible (stale-while-revalidate); no spinner.
- **Motion**: like toggles with a 110 ms opacity/scale(0.92→1) press on the glyph (no bounce, no
  burst). New-posts pill: 150 ms fade + 4 px drop. Reduced: fades only.
- **Accessibility**: feed is `role="feed"` with each post an `<article aria-labelledby>`
  (author + time) and `aria-posinset`/`aria-setsize`; action buttons have names with counts
  ("Like, 12"); pressed state `aria-pressed`. New-posts pill announces politely "3 new posts".
  Targets 32×32 desktop, 44×44 phone. Contrast: `--text-3` meets 4.5:1 on `--bg` and `--surface-1`.
- **Data and API** (existing, `src/routes/social.js`): `GET /api/social/feed`,
  `POST /api/social/posts/:id/like`, `/repost`, `/bookmark`, `/reveal`, `GET /api/social/trending`,
  `GET /api/social/suggestions`, `GET /api/social/search`. **New**: `POST /api/social/posts/:id/less`
  ("show fewer like this", stores `(user, author, tag)` signals in the core store; Explore ranking
  lowers them for 30 days). Test: `tests/social-less.test.js` (writes the signal, Explore order changes,
  only for the user who asked).
- **Build steps**:
  1. `components/social/feed/PostRowInk.tsx` (P1) beside `PostCard.tsx`; share the data hooks.
  2. `components/social/FeedTabInk.tsx`: header, segmented control, composer row, list, rail.
  3. `components/social/feed/TopicsRail.tsx` and `PeopleToFollow.tsx` (from `People.tsx` data).
  4. `components/social/feed/NewPostsPill.tsx` (socket event already drives new posts; reuse).
  5. Server: add `/less` route + ranking hook in `src/routes/social.js`; test file above.
  6. Redirect `?view=saved` → `/saved?tab=posts`.
- **Done when**: [ ] axe 0 · [ ] d/l/p screenshots of Following, Explore, empty, one post with code,
  one with a GATE tile · [ ] no sideways scroll at 360 with a 120-char URL and a 200-column code
  line · [ ] `tests/social-less.test.js` passes · [ ] keyboard pass (`j k l s r`) · [ ] no rail
  block with no content · [ ] banned list passes.

### 3.2 Post composer (inline on desktop, sheet on phone)

- **Job**: write a short learning post with code, a picture or a link to a real site object.
- **Today**: `components/social/feed/Composer.tsx` (505 lines) in a box; toolbar of mixed icons.
- **Target layout**: desktop expands **in place** at the top of the feed (no modal); phone opens a
  full-height Base UI Drawer.

  ```
  (A) ┌──────────────────────────────────────────────────────────┐
      │ What did you learn?                                       │  textarea 3→12 lines
      │                                                           │
      │ [chip: GATE 2024 · Q12 ✕]  [chip: #graphs ✕]              │
      ├──────────────────────────────────────────────────────────┤
      │ ▣ Image  { } Code  ⌗ Link  # Tag          212/500  [Post] │
      └──────────────────────────────────────────────────────────┘
  ```
- **Parts**: `sc/textarea` (autosize, `--surface-1` on light with `--shadow-1`, `--surface-2` in
  dark, radius 8); toolbar of text+icon ghost buttons (labels shown ≥640, icon-only with tooltips on
  phone); object picker (`sc/command` inside a popover: search problems, lessons, GATE questions,
  solutions — the site's real objects, from `GET /api/social/shareables`); code inserter (language
  `sc/select` + a CodeMirror 6 mini editor, Nexora Ink theme); character count only past 80%
  (`--warn` with "words left" text past 95%); "Post" the one primary.
- **Features**: drafts autosave every 800 ms to `localStorage` key `ink.post.draft` and restore
  with a muted "Draft restored · Discard" line (Substack Notes drafts,
  https://on.substack.com/p/new-on-substack-draft-notes-hide); `⌘↵` posts, `Esc` collapses (keeps the
  draft); paste of an image uploads (`POST /api/social/upload`); paste of code offers "Insert as
  code"; drag-and-drop an image; `/` opens the object picker; `#` suggests tags; `@` suggests people
  (`GET /api/social/search?type=people`).
  Optimistic post: appears at the top with "Posting…" and the composer clears; on failure the text
  comes back with "Not posted · Retry" — **never lose the text**.
- **States**: empty (Post disabled-looking but focusable; pressing it says "Write something first"
  inline — Vercel: don't disable submit before first try); uploading image (progress line under
  the thumbnail); upload too large (inline "Images up to N MB" — check the server limit in
  `src/routes/social.js` before writing the number); offline (Post queues; chip "Will post when
  online"); rate limited (server 429 → inline "You're posting fast. Try again in a minute.").
- **Motion**: expand 220 ms height via `grid-template-rows: 0fr→1fr` (no JS height); reduced: instant.
- **Accessibility**: textarea labelled "Write a post"; toolbar is `role="toolbar"` with arrow-key
  roving focus; chips have "Remove <name>" buttons; count announced politely at 90% and 100%.
- **Data and API**: `POST /api/social/posts`, `POST /api/social/upload`, `GET /api/social/shareables`.
  Nothing new.
- **Build steps**: 1. `feed/ComposerInk.tsx` reusing upload and shareable logic from `Composer.tsx`
  (move helpers to `feed/composerLib.ts`). 2. Drawer variant via Base UI Drawer. 3. Draft hook
  `useDraft(key)` in `lib/useDraft.ts` (also used by Messages §8). 
- **Done when**: [ ] draft survives reload · [ ] failed post restores text · [ ] keyboard-only post
  with a linked GATE question · [ ] axe 0 · [ ] d/l/p screenshots expanded.

### 3.3 Post detail (`/social/post/:id`)

- **Job**: read one post and its discussion; reply.
- **Today**: `pages/social/PostPage.tsx` + `feed/CommentsThread.tsx`; card styling, boxed replies.
- **Target layout**: shell A, column 640. `BackButton` (no props) in the breadcrumb. The post P1
  at full width (body `--t-ui`, no clamp). Then "Replies · 14" with a `Top | Newest` segmented
  switch (Bluesky moved popular replies to the top, https://heise.de/-10184254). Replies are flat
  rows; a reply-to-reply indents 40 px with a **1 px vertical thread line** (`--hair`) from the
  parent avatar, only connecting a run. Reply composer sticky at the bottom of the column
  (`position: sticky; bottom: 0`, `--surface-1`, top hairline), one line that grows to 6.

  ```
  ← Feed
  (A) Asha Rao · 3 h
      post body…
      ↩ 14  ♡ 40  ⟲  ⌑  ↗
  ───────────────────────────────────
  Replies · 14                Top | Newest
  (B) Ravi · 2 h   Nice, but what about…
   │  (A) Asha · 1 h   Good point…
  (C) …
  ───────────────────────────────────
  [ Reply to Asha…                    ] [Reply]
  ```
- **Features**: `?reply=<id>` deep link scrolls the list to that reply and highlights it with a
  `--selection` fill fading out over 1.5 s (reduced: stays 1.5 s then removed, no fade); like a
  reply (`/api/social/comments/:id/like`); delete own reply (Undo); `r` focuses the composer;
  `Esc` returns to Feed with the scroll position restored.
- **States**: not found (E1 "This post was deleted or never existed." + "Back to Feed"); deleted
  reply in a thread ("This reply was deleted", `--text-3`, keeps the thread line); locked
  (`--text-3` "Replies are off"); loading (post skeleton + 3 reply skeletons).
- **Accessibility**: replies are a `<ul>` with nested `<ul>` for threads; each reply `<article>`.
- **Data and API**: `GET /api/social/posts/:id`, `GET/POST /api/social/posts/:id/comments`,
  `DELETE /api/social/comments/:id`. Add `?sort=top|new` to the comments GET if it does not exist
  (check `src/routes/social.js`); test in `tests/social-comments-sort.test.js`.
- **Build steps**: `pages/social/PostPageInk.tsx`, `feed/ThreadInk.tsx`; switch in `PostPage.tsx`.
- **Done when**: [ ] deep link to a reply highlights it · [ ] thread lines only connect runs ·
  [ ] axe 0 · [ ] d/l/p screenshots.

### 3.4 Tag page (`/social/tag/:tag`) and Topics

- **Job**: every post on one topic, and a way to follow it.
- **Today**: `pages/social/HashtagPage.tsx`, same card look.
- **Target**: shell A, column 640. Header: "#graphs" (`--t-h1`) + fact "128 posts · 34 people this
  week" + secondary "Follow topic". If the tag matches a subject or lesson (`lib/lessonSearch.ts`),
  one inline line under the header: "Open the lesson: Graphs → BFS" (a link built with `subjectHref`).
  Then the Feed list (P1) with `Top | Latest`.
- **States**: unknown tag → E1 "No posts with #tag yet." + "New post" (prefills the tag).
- **Data and API**: `GET /api/social/tags/:tag`. Follow topic is **new**:
  `POST/DELETE /api/social/tags/:tag/follow` (core store table `social_tag_follows(user, tag, at)`);
  Following feed includes followed tags. Test: `tests/social-tag-follow.test.js`.
- **Done when**: [ ] follow → posts appear in Following · [ ] lesson link only when a real match ·
  [ ] axe 0 · [ ] d/l/p screenshots.

---

## 4. Friends (`/social?tab=friends`)

- **Job**: see who you study with, accept requests, find people.
- **Today** (`components/social/FriendsTab.tsx`): four boxes (Friends, Incoming, Sent, Find
  people), two of them empty boxes with the NG mark; on phone "Find people" sits under a big empty box.
- **Target layout**: shell A, 880. Header "Friends" + "12 · 4 online" + primary "Find people".
  Text tabs `Friends · Requests 3 · Sent`. One list of R1 rows.

  ```
  Friends                          12 · 4 online              [ Find people ]
  Friends   Requests 3   Sent
  ────────────────────────────────────────────────────────────────────────
  (A)● Asha Rao        Solving: Two pointers                 💬  📞  ⋯
  (R)  Ravi K          Last seen 2 h ago                      💬  📞  ⋯
  ```
  (glyphs above are placeholders for Lucide `message-square`, `phone`, `ellipsis`.)
- **Parts**: R1 rows: avatar with presence, name, one fact (current subject / "Solving: <problem>" /
  last seen), right: Message (opens quick chat on desktop, Messages on phone), Call (rings — §23),
  `⋯` (Unfriend, Block). Requests rows: Accept (secondary) / Decline (ghost). "Find people" opens a
  `sc/dialog` (480): search (`GET /api/user/search`), suggestions "From your rooms" and "Same
  subjects", and **Add by code** (your QR + a field for theirs).
- **Features**: online first, then alphabetical; `/` focuses the dialog search; accept/decline
  optimistic with Undo; hover card on names; `j/k`, `m` message, `c` call.
- **States**: no friends E1 "No friends yet. Find people you study with." (the header button is the
  only action — never two); no requests E1 "No requests."; search no results "No one called
  ‘xyz’. Try their username."; blocked user hidden; offline O1.
- **Accessibility**: tabs as links with `aria-current`; call button name "Call Asha (video)".
- **Data and API**: `GET /api/friends/…`, `POST /api/friends/request` (as used by `FriendsTab.tsx`;
  check exact paths there), `GET /api/user/search`, `GET /api/social/suggestions`. Nothing new.
- **Build steps**: `components/social/FriendsTabInk.tsx`, `components/social/FindPeopleDialog.tsx`.
- **Done when**: [ ] one list, no box per group · [ ] axe 0 · [ ] d/l/p screenshots of all three tabs
  and the dialog · [ ] accept → Undo restores the request.

## 5. Solve rooms (`/social?tab=rooms`)

- **Job**: join or start a room where friends solve the same problem together.
- **Today** (`components/social/RoomsTab.tsx`): "Open solve rooms · member counts are live
  (in-memory)"; two primaries ("New Room", "Create the first room"), title case.
- **Target**: shell A, 880. Header "Rooms" + "3 open" + primary "New room". Filters text tabs
  `All · Friends' rooms · My subjects`. R1 rows: room name · linked problem (title + monochrome
  platform glyph) · members as stacked 20 px avatars + count · "Started 12 min ago" · `Join`
  (secondary). Under the list one muted line: "Study with video and voice → Live".
- **States**: E1 "No open rooms. Start one and invite friends." (no second button); room full
  (row's Join becomes "Full", disabled with tooltip "Room is full"); joined (row shows "You're in"
  + Open). Delete the "(in-memory)" text.
- **Data and API**: `GET /api/rooms`, `POST /api/rooms/…` (existing). Nothing new.
- **Build steps**: `components/social/RoomsTabInk.tsx`; the create dialog reuses
  `InviteToSolve.tsx` logic.
- **Done when**: [ ] one primary per screen · [ ] axe 0 · [ ] d/l/p screenshots.

## 6. Community leaderboard (`/social?tab=leaderboard`)

- **Job**: a calm weekly table of who studied most, among everyone or friends.
- **Today** (`components/social/LeaderboardTab.tsx`): yellow-bordered podium with a crown, yellow
  "#1" and "0 XP", crown again in the table, XP / Solved / Streak tabs with a flame icon.
- **Target**: shell A, 880. Header "Leaderboard" + period `sc/select` (This week · This month · All
  time) + scope segmented (Everyone · Friends). Metric tabs: **Solved · Lessons done · Active days**
  (D26: facts, not rewards; no XP tab, no streak flame).

  ```
  Rank  Person                         Solved   Change
     1  (A) Asha Rao  @asha               42      +2
     2  (R) Ravi K    @ravi               39      −1
  …
  ─────────────────────────────────────────────────── (sticky when you're off-screen)
    48  (Y) You                            7      +5
  ```
- **Parts**: `sc/table` (or `<table>` with kit styles): rank `tnum` `--text-3` (top 3 in `--text`,
  no medals); person (avatar 28 + name + handle); metric right-aligned `tnum`; change "+2"/"−1" in
  `--text-3` with ▲▼ glyphs in `--text-3` (never green/red — it is not a state). **Your row** has
  the stop: a 6 px vermilion dot before your rank ("you are here", D3), and is pinned to the bottom
  of the viewport (`position: sticky; bottom`) with `--selection` fill when off-screen.
- **States**: one person: "Only you so far this week."; empty friends: E1 "Add friends to compare.
  Find people."; loading: 10 skeleton rows.
- **Accessibility**: real `<table>` with `<caption class="sr-only">`, `scope="col"`, sortable
  headers are buttons with `aria-sort`; your row has `aria-current="true"`.
- **Data and API**: `GET /api/leaderboard` (existing). **New query values**: `metric=solved|lessons|days`,
  `period=week|month|all`, `scope=everyone|friends`. If the server only supports XP today, add the
  three metrics from existing tables (submissions, lesson progress, activity days) in
  `src/routes/*` where `/api/leaderboard` lives; test `tests/leaderboard-metrics.test.js`.
- **Done when**: [ ] no crown, podium, flame, yellow · [ ] your row sticky with the stop · [ ] axe 0 ·
  [ ] d/l/p screenshots.

---

## 7. Inbox — the notifications page (`/inbox`)

- **Job**: one place for everything that needs you, with triage so it can be emptied.
- **Today** (`components/social/feed/notifications.tsx` `NotificationsTab`, `feed/BellActivity.tsx`,
  screenshot `d_social_tab_notifications.png`): two tabs (All · Mentions & Replies) in a frosted box
  and a big "Nothing here yet" box. Rows have no actions. One row per like.
- **Target layout** (Linear Inbox https://linear.app/docs/inbox, Priority inbox
  https://linear.app/changelog/2026-09-03-priority-inbox; Slack Activity
  https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack;
  GitHub inbox https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox):
  - Shell B on ≥1280 (list 400 + the opened thing on the right); shell A (880 list) below 1280,
    where opening a row navigates.

    ```
    Inbox                    5 unread           [Mark all read]  ⋯
    Priority 3   All   Snoozed   Cleared
    ─────────────────────────────┬─────────────────────────────────────────
    Today                         │  (opened item: post / chat / room / question)
    • (A) Asha replied to your    │
          post "Dijkstra…"   3 m  │
          "but negative edges…"   │
      (≡) Missed video call from  │
          Ravi · Call back   1 h  │
    Yesterday                     │
      (AA+3) Asha, Rohan and 3    │
          others liked your post  │
    ─────────────────────────────┴─────────────────────────────────────────
    ```
  - Phone: list full screen; swipe left = Clear, swipe right = Mark read (Slack mobile); long-press
    = context menu with Snooze.
- **Parts**:
  - View tabs (links): **Priority** (replies, mentions, friend requests, missed calls, room invites,
    a teacher's "Let speak", review due, a test reminder, your solution marked helpful, staff review
    items for admins) · **All** · **Snoozed** · **Cleared** (kept 30 days; Slack's Cleared filter,
    GitHub's Done).
  - Day groups: Today / Yesterday / This week / Earlier (`--t-cap` `--text-3`, sticky inside the list).
  - Row R1 variant: avatar (or a quiet 20 px icon for system items) · one sentence with the **actor
    in 600** and the object title in `--text` · one-line quote in `--text-2` · time. Unread: 6 px ink
    dot at the left edge + title weight 600.
  - **Aggregation**: likes and follows on the same object within a day collapse to one row with a
    stack of up to 3 avatars of 20 px ("Asha, Rohan and 3 others liked your post").
  - Hover actions: Mark read/unread (`u`), Snooze (`h`) → popover 1 hour · Tonight 21:00 · Tomorrow
    09:00 · Next week · Pick a time (`sc/calendar` + time field), Clear (`e` or `⌫`).
  - Header: "Mark all read" ghost (`⌥U`), `⋯`: Detailed / Dense, Unread first, Notification settings.
  - Bulk: `x` selects, `⇧x` range, a bulk bar slides up from the bottom ("3 selected · Mark read ·
    Snooze · Clear · Esc"), research 10 §3.5.
- **Features**:
  - Keys: `j/k` move, `Enter`/`o` open, `u` read toggle, `h` snooze, `e` clear, `z` undo last,
    `⌥U` all read, `g i` opens the page from anywhere.
  - Snoozed items come back at their time **or earlier when new activity arrives** (Linear's rule).
  - Opening a row marks it read (optimistic).
  - The top-bar bell (phase 3, D25) opens a 400 px popover preview of **Priority** (first 8 rows +
    "Open Inbox"). This page is the full view of the same data.
  - Notification settings (link in `⋯`, page lives in Settings → Notifications, owned by plan 06):
    per type × source — Replies, Mentions, Likes, Follows, Friend requests, Messages, Calls, Rooms;
    each **Everyone / People I follow / Off** + a push toggle (Bluesky 2025 model,
    https://bsky.social/about/blog/07-02-2025-more-notification-control); quiet hours default
    22:00–07:00 (calls from friends may break through); daily email summary, off by default,
    sent through the existing free email path, never containing code (research 10 §7).
  - Deep links: `/inbox?view=priority|all|snoozed|cleared&n=<id>`.
- **States**: all caught up (Priority empty): one muted line "You're all caught up." — nothing else;
  All empty first use: E1 "Replies, mentions and invites will show here."; loading L1 (8 rows);
  error X1; offline O1 (triage actions queue); many items: virtualised, server pages of 50;
  snooze in the past → validation "Pick a time after now".
- **Motion**: cleared row collapses 150 ms (`grid-template-rows` 1fr→0fr + opacity), list closes
  the gap; reduced: removed at once. Bulk bar 220 ms rise 8 px + fade; reduced: fade.
- **Accessibility**: list `role="listbox"` `aria-multiselectable="true"`, rows `role="option"`
  with `aria-selected`; action results announced politely ("Snoozed until tomorrow 09:00",
  "Cleared · Undo available"); swipe actions also in the row menu; targets 44 px on touch.
- **Data and API**: existing `GET /api/social/notifications`, `POST /api/social/notifications/read`,
  `GET /api/social/notifications/unread`. **New** (core store, `src/routes/social.js`):
  - triage state: **built (S4a)** as columns `snoozed_until` and `cleared_at` beside the existing
    `read_at` on `social_notifications` (each row belongs to one member, so no second table); rules in
    `src/inbox.js`;
  - `PATCH /api/social/notifications/:id` body `{ read?, snoozeUntil?, cleared? }`;
  - `POST /api/social/notifications/bulk` `{ ids, action }` (same guards per id);
  - `GET /api/social/notifications?view=priority|all|snoozed|cleared&cursor=`; priority is decided
    on the server by type;
  - aggregation of likes/follows in the GET (group by object + day);
  - missed calls and room invites must already write notifications (check `src/routes/live-rooms.js`
    `/invite`, `/cancel`; if not, add a `notify()` call there);
  - a job (existing interval timer in `src/server.js` or on read) that clears `snoozed_until` when
    due or when new activity on the same object arrives;
  - cleared rows deleted after 30 days.
  - Tests: `tests/inbox-triage.test.js` (read/unread, snooze returns at time, new activity cancels
    snooze, clear + 30-day purge, bulk respects ownership, aggregation counts).
- **Build steps**:
  1. Server table, routes, tests above.
  2. `pages/inbox/InboxPage.tsx` (+ `inbox.css`), lazy route `/inbox` in `App.tsx` inside the app
     frame; add to `pageLoaders` and `routes.ts` prefetch.
  3. `components/inbox/InboxRow.tsx`, `SnoozeMenu.tsx`, `BulkBar.tsx` (bulk bar is shared — put it
     in `components/ink/BulkBar.tsx`).
  4. Redirect `/social?tab=notifications` → `/inbox` (ink only).
  5. Add "Inbox" to `pages/explore/features.ts` (AGENTS rule: new findable feature).
- **Done when**: [ ] `tests/inbox-triage.test.js` passes · [ ] keyboard-only triage of 5 items ·
  [ ] axe 0 · [ ] d/l/p screenshots of Priority, All, Snoozed, empty, bulk bar · [ ] no row per like.

---

## 8. Messages — full window (`/social?tab=messages`)

- **Job**: fast private chat, one-to-one and in groups, built for studying (code, problems, polls).
- **Today** (`components/social/MessagesTab.tsx` with `useFitHeight`, `chat/Thread.tsx`,
  `chat/MessageItem.tsx`, `chat/Composer.tsx`, `chat/MessageTools.tsx`, `chat/dialogs.tsx`,
  `chat/chat.css` 1,423 lines; screenshots `d_social_tab_messages.png`, `p_social_tab_messages.png`):
  - ~180 px of page header (title, speaker button, "Notifications blocked" pill) above a chat that
    should fill the window.
  - An outlined outer box; two lavender primaries for the same action ("New", "New message").
  - On phone the floating AI button sits over the list.
- **Target layout**: **no page header**: the chat is the app (Slack DMs, iMessage). Keep
  `useFitHeight` so only the message list scrolls.

  ```
  ┌ list 340 ──────────────┬ chat (fills) ───────────────────────────┬ details 320 ┐
  │ Messages        ✎  ⋯   │ (A) Asha Rao                 📞 🎥 ⌕ ⓘ │ Asha Rao     │ 56
  │ ⌕ Search               │     online                              │ Shared       │
  │ All Unread Groups Req.2│─────────────────────────────────────────│ Media Files  │
  │ Pinned                 │            Yesterday                    │ Links Code   │
  │ (A)● Asha   typing… 2m │  ┌───────────────┐                      │ Problems     │
  │ (G)  DSA grp  You: ok  │  │ their bubble  │                      │ ────────     │
  │ (R)  Ravi  Draft: hey  │  └───────────────┘                      │ Pinned (2)   │
  │                        │                     ┌────────────────┐  │ Mute  ▾      │
  │                        │                     │ my bubble       │  │ Block, report│
  │                        │                     └────────────────┘  │              │
  │                        │                         Seen 16:12      │              │
  │                        │ [+] Message Asha…            ☺  🎤  ➤  │              │
  └────────────────────────┴─────────────────────────────────────────┴──────────────┘
  ```
  - Panes are `react-resizable-panels` (list 280–420, details 280–400), layout remembered per
    device (`ink.msg.layout`), double-click a separator resets. Details is collapsible (`ⓘ` or `⌘I`).
  - 1024–1279: details opens as an overlay sheet over the chat (Shell C floating), not a third column.
  - Phone: list full screen → chat full screen (history step) → details as a full-height sheet.
    Composer sticky above the keyboard (`<meta name="viewport" content="…, interactive-widget=resizes-content">`).

### 8.1 Chat list

- Header row 48: "Messages" (`--t-ui` 600) · compose icon (`⌘N`, opens New chat dialog: people
  search + "New group") · `⋯` (Sound on/off, Allow notifications, Starred messages → Saved
  `?tab=messages`).
- Search field (ledger-line `SearchInput`) searching people **and** messages.
- Filter text tabs: **All · Unread · Groups · Requests** (+ **Drafts** only when a draft exists;
  WhatsApp 2026 https://9to5mac.com/2026/06/03/whatsapps-revamped-chat-lists-interface-rolling-out-on-ios/).
- Pinned chats first under a `--t-cap` "Pinned" label.
- Row R1: avatar 40 + presence; name; preview one line: "You: …" for own, "Draft: …" in `--text-3`
  italic, live "typing…" replacing the preview, "Sent code (C++, 24 lines)" for code, "Poll: …";
  time; unread **count** for DMs and mentions (plain number in `--text` 600, no pill) or the dot;
  mute glyph.
- Row menu (hover `⋯`, right-click, long-press): Pin, Mark unread, Mute (1 h / 8 h / 1 week /
  Always), Archive, Delete chat (Undo).
- Multi-select (`x`): Mark read, Mute, Archive (bulk bar §7).
- Notifications blocked: one dismissible row at the top of the list: "Alerts are off in this
  browser. Turn on" (replaces the header pill; button calls `lib/push.ts` permission flow).

### 8.2 Chat header and details panel

- Header 56: avatar 32, name (`--t-ui` 600), status line (`--t-cap` `--text-3`: "online", "last
  seen 2 h ago", group "5 members · Asha typing…"). Right: Voice call, Video call (ring via
  `POST /api/live/call`), Search in chat (`⌘F`), Details (`⌘I`).
- Details panel (Apple Messages Tahoe redesign,
  https://9to5mac.com/2025/07/13/macos-tahoe-26-all-the-new-features-in-messages/):
  - person: avatar 72, name, handle, "View profile"; group: name (inline-edit if admin), members
    list with roles, Add people, invite link (`PUT /api/chat/conversations/:id/invite`);
  - **Shared** tabs: Media · Files · Links · Code · Problems (grids of 3 for media, R1 rows for the rest);
  - Pinned messages (`GET /api/chat/conversations/:id/pins`);
  - Mute select, Block / Report (danger text buttons), Leave group.

### 8.3 Message list

- **Bubbles for DMs and groups up to 8 people; flat rows for bigger groups** (iMessage vs Slack;
  research 05 §1.2).
- Bubble: radius 12; the corner nearest the sender is 4 when the next message is from the same
  sender in the same run; padding 8 × 12; max width 560 (text), 640 (code). Mine: `--primary` fill
  with `--on-primary` text (ink bubble). Theirs: `--surface-2` with `--text`. No tail graphic.
- Grouping: consecutive messages from one sender within 5 minutes form a run (`GROUP_MS` in
  `Thread.tsx`; keep the constant); avatar and name only on the first of a run (groups only),
  time shown on hover / focus / long-press for the rest.
- Day separator: centred `--t-cap` `--text-3`, no lines. "New" divider where unread starts: one
  hairline with "New" at the right in `--link`.
- Flat rows (big groups): avatar 32 + name 600 + time on the first row of a run, text under,
  hover `--surface-2`.
- **Kinds** (all exist in `MessageItem.tsx`; restyle only):
  - Text with links (link preview card edge-to-edge in the bubble, no inner border).
  - **Code**: header row inside the bubble (language · lines · Copy · "Open in Solve"), Shiki
    Nexora Ink, 16 lines then "Show all"; hidden-code rule stays ("Hidden until you solve this
    problem" + `POST /api/chat/messages/:id/reveal`).
  - **Shared card** (problem / lesson / GATE question / page): the linked object tile from §3.1,
    edge-to-edge.
  - **Image / file**: image edge-to-edge (radius 12 matched to the bubble), file as R1 row inside
    (icon, name, size, Download).
  - **Poll** (`POST /api/chat/conversations/:id/polls`, `/messages/:id/vote`, `/close`): question,
    options as rows with a 4 px result bar in `--text` at 25% opacity behind the label, your vote =
    filled radio + the stop dot after your option ("this one"), totals `tnum`, live updates
    (Apple polls update live).
  - Reply quote (one `--t-cap` line + the quoted text in `--text-2`, click jumps to the original
    and highlights it 1.5 s), Forwarded, Edited, Pinned (pin glyph) — one muted line each.
- **Reactions**: on hover a row of 5 (heart, thumbs up, eyes, sad, laugh) + "More" (system emoji
  font — these are user content, allowed; Bluesky DM set,
  https://techcrunch.com/2025/04/10/blueskys-latest-update-adds-chat-reactions-and-an-explore-page-similar-to-x);
  under the bubble as small chips (radius 4, `--surface-2`, count `tnum`); your reaction chip in
  `--surface-3` with `--text` 600. Tap toggles (`POST /api/chat/messages/:id/react`).
- **Typing**: DMs: a ghost bubble with three 4 px dots (opacity pulse 1.2 s, staggered 200 ms, no
  movement); groups: text in the header status line ("Asha and Rohan are typing…"). Reduced
  motion: static "typing…".
- **Receipts** (text, not ticks): only under your **last** message: "Sending…" → "Sent" →
  "Delivered" → "Seen 16:12"; groups "Seen by 3" with a hover list. Failed: `--err` icon + "Not
  sent · Retry" (the only red in chat).
- **Message actions** (hover toolbar at the bubble's top corner, right-click, long-press; swipe
  right on phone = reply): Reply (`r`), React, Copy, Edit own (`↑` on empty composer edits the
  last one), Forward, Pin, Save (`POST /api/chat/messages/:id/save`), Delete own (Undo; also
  "Unsend" within 10 s — research 10 §3.4), Report.
- Scroll: `use-stick-to-bottom` (installed); "↓ 3 new" button bottom-right of the list when
  scrolled up (prompt-kit scroll-button). Older messages load at the top with skeleton bubbles and
  the scroll position anchored.

### 8.4 Composer

- One field (`sc/textarea` autosize 1→6 lines, radius 12, `--surface-2`), left `+` menu (Image,
  File, Code, Poll, Problem/lesson/question, Send this page), right Emoji, Mic, Send.
- Send button: 32×32, radius 8; filled `--primary` only when there is text; else ghost.
- Enter sends, Shift+Enter new line; Settings → Messages "Send with ⌘Enter" (Linear 2026).
- `/` opens quick objects; paste of code auto-detects ("Send as code?" chip); paste/drop of a file
  uploads (`POST /api/chat/upload`) with a progress line on the chip.
- Reply chip above the field ("Replying to Asha: …" ✕).
- Drafts per chat (`readDraft`/`writeDraft` in `chat/Composer.tsx` exist; move to `lib/useDraft.ts`);
  the list shows them.
- Requests chat: composer replaced by `Accept · Delete · Block` (Apple Unknown Senders; no read
  receipt until accepted). Blocked user: one line "You blocked Asha. Unblock".
- Mic: voice-to-text into the field (the composer becomes the listening state of §33.3), never a
  voice note by default.

### 8.5 Search

- List search returns groups "People" and "Messages" (hit highlighted with `<mark>` in
  `--selection`, chat name, date). Clicking a message opens the chat **scrolled to it** (list
  element scroll, never `scrollIntoView`) with a 1.5 s `--selection` highlight
  (Slack opens results in context). URL `?c=<id>&m=<msgId>`.
- In-chat search (`⌘F`): a field in the header, "3 of 12", ↑↓ (`Enter`/`⇧Enter`), Esc closes.

### 8.6 Messages: features, states, motion, a11y, data, steps, done

- **Features summary**: keyboard (`⌘N` new, `⌘K` "Go to chat…", `j/k` or `⌥↑/⌥↓` next/previous
  chat, `⌥⇧↓` next unread, `Esc` closes details then the chat on phone, `⌘I` details, `⌘F`
  search, `r` reply to focused message, `e` edit); optimistic send with a clock glyph until acked;
  offline queue (IndexedDB via `idb-keyval`, Apache-2.0) resent on reconnect; unsend window
  setting 5/10/20/30 s; drag a file onto the chat; context menus; deep links; remembered pane
  sizes; per-chat drafts; sound on/off.
- **States**: no chats (E1 "No chats yet. Start one." + the compose icon is the action; no second
  button); none selected (right pane only a muted line "Select a chat"); loading list (8 skeleton
  rows), loading chat (6 skeleton bubbles alternating sides); older messages loading; empty chat
  ("Say hello to Asha." muted, centred); offline (O1 in the list header; composer usable; queued
  glyph); request; blocked; left group ("You left this group." + "Delete chat"); deleted message
  ("Message deleted", `--text-3` italic); very long message (clamp 24 lines + "Show more"); 1,000+
  messages (virtualised with `@tanstack/react-virtual`, anchored); slow network (sending glyph
  stays; after 10 s "Still sending…"); permission denied (notifications row §8.1); upload too large
  ("Files up to N MB" — check `MAX_BYTES` in `Composer.tsx`).
- **Motion**: new own message appears with 150 ms fade + 4 px rise from the composer (transform
  only); incoming 150 ms fade; reaction chip 110 ms scale 0.92→1; details panel 220 ms slide 16 px +
  fade; reduced motion: fades ≤120 ms, no movement. Never animate keyboard-triggered sends' layout
  shift (stick-to-bottom jumps).
- **Accessibility**: list `role="listbox"`; chat log `role="log"` `aria-live="polite"` only for
  incoming messages in the open chat (not history loads); each message `<article>` with an
  accessible name "Asha, 16:10: …"; bubbles' hover toolbar reachable with `Tab` from the focused
  message and with `Shift+F10` (context menu); reactions buttons "React with thumbs up, 3";
  receipts text read with the last message; composer labelled "Message Asha"; targets 44 on touch.
  Contrast: `--on-primary` on `--primary` 17:1; `--text` on `--surface-2` ≥ 12:1.
- **Data and API** (all exist in `src/routes/chat.js`): conversations, messages, read, mute, pins,
  polls, react, save, forward, reveal, report, upload, search, settings, accept/decline, members,
  leave. **New**: `GET /api/chat/conversations/:id/shared?kind=media|files|links|code|problems`
  (reads the conversation's messages by kind; one store), test `tests/chat-shared.test.js`;
  `POST /api/chat/messages/:id/unsend` within the user's window (or reuse DELETE with a
  `within` check), test in the same file; `archived` flag via existing `PATCH /api/chat/conversations/:id`.
- **Build steps**:
  1. `components/social/MessagesTabInk.tsx` (layout + panes), keep `useFitHeight`.
  2. `chat/ChatListInk.tsx`, `chat/ChatHeaderInk.tsx`, `chat/DetailsPanel.tsx`,
     `chat/MessageInk.tsx` (all message kinds; reuse `RichText.tsx`), `chat/ComposerInk.tsx`,
     `chat/ChatSearch.tsx`; new `chat/chat-ink.css` scoped to `[data-ui="ink"]`.
  3. `lib/useDraft.ts`, `lib/offlineQueue.ts` (shared with Feed).
  4. Server routes + tests above.
  5. Remove from the ink path: page header, speaker button, blocked pill, outer box, second CTA.
- **Done when**: [ ] only the message list scrolls (no page scroll) at 1440×900, 1024×768 and
  360×740 · [ ] axe 0 in list, chat, details · [ ] d/l/p screenshots: empty, 1:1 with every
  message kind, group with typing, request, search result highlight · [ ] keyboard-only: new chat,
  send, reply, react, search · [ ] `tests/chat-shared.test.js` passes · [ ] no `scrollIntoView` in
  `chat/` (grep in a test: `tests/no-scrollintoview-chat.test.js`).

---

## 9. Quick chat (side panel on any page)

- **Job**: answer a friend or send the page you are on without leaving it.
- **Today**: `chat/QuickChat.tsx`, `chat/quick.css`, `chat/quick.ts`; its own look.
- **Target**: shell C. Same `ChatListInk`, `MessageInk`, `ComposerInk` (one implementation, two
  containers). Header 48: back chevron (to list) · name · "Open in Messages" icon · close.
  List mode: the 8 most recent chats + search. **"Send this page"** becomes a removable chip inside
  the composer (title + path preview card), not a header button (Raycast composer attachments,
  https://www.raycast.com/changelog/macos/0-56.md).
  - ≥1280: docked 400 px on the right; the page reflows (never covers content). 1024–1279: floating
    400×640 card, `--surface-3`, radius 12, `--shadow-float`, bottom-right 16 px from edges. Phone:
    Drawer 92%.
- **Features**: `⌘⇧M` toggles; remembers open/closed, docked/floating and last chat
  (`ink.quick.*`); message alerts' "Open" opens it here; Esc closes; Live call pill and quick chat
  can be open together (stacked: the call pill is in the top bar).
- **States**: as §8.6; "This page can't be sent" for private pages (pad, snap, device pages).
- **Motion**: 220 ms slide 16 px + fade from the right; reduced: fade.
- **Accessibility**: `role="complementary"` `aria-label="Quick chat"` when docked; `role="dialog"`
  (non-modal) when floating; focus moves to the composer on open and back to the trigger on close.
- **Build steps**: `chat/QuickChatInk.tsx`, `quick-ink.css`; switch in `AppLayout.tsx` lazy import.
- **Done when**: [ ] page reflows at 1440 · [ ] send-this-page chip removable · [ ] axe 0 · [ ] d/l/p.

## 10. Message alerts (pop-ups on any page)

- **Job**: show a new message wherever you are and let you reply in one line.
- **Today**: `components/social/MessageAlerts.tsx`, `chat/alerts.css`, chime in `chat/sound.ts`.
- **Target**: Sonner `toast.custom` (MIT), 360 px, `--surface-3`, radius 12, `--shadow-float`.
  Desktop top-right under the 48 px top bar; phone top-centre.

  ```
  ┌─────────────────────────────────────────┐
  │ (A) Asha Rao · DSA group          now  ✕│
  │     Did you see Q12? The trick is…      │
  │     [ Reply…                    ] Open  │  ← on hover / focus only
  └─────────────────────────────────────────┘
  ```
- **Rules**: max 3 visible, newer on top, older compress; **same chat collapses into one card
  with a count** ("3 new messages"); code never shown ("Sent code (C++, 24 lines)"); muted chats and
  the open chat stay silent (existing); auto-dismiss 6 s, paused on hover/focus; swipe up (phone) or
  right (desktop) dismisses; chime once per burst, off in quiet hours.
- **Accessibility**: Sonner region `aria-live="polite"`; the reply field is reachable by `F6`
  (landmark cycling) or `⌥N` ("Focus latest alert"); Esc dismisses the focused alert.
- **Motion**: 220 ms slide 8 px + fade in, 160 ms out; reduced: fade.
- **Build steps**: `components/social/MessageAlertsInk.tsx`; reuse grouping and mute logic.
- **Done when**: [ ] 3-message burst = one card with count · [ ] no code text in any alert
  (test `tests/alerts-no-code.test.js` on the formatter function) · [ ] axe 0.

## 11. Share sheet (any link)

- **Job**: send a link to a friend or another app, the way people in India share (WhatsApp first).
- **Today**: `components/share/ShareSheet.tsx`, `share.css`: WhatsApp, Telegram, email, native
  share, copy, QR.
- **Target**: on phones with `navigator.share`, the **first tap opens the OS sheet directly**
  (web.dev Web Share, https://web.dev/articles/web-apps/share); our sheet is the desktop and
  fallback: `sc/popover` 340 px.
  - Top: link preview row (40 px thumbnail of the object or a quiet icon, title, path in `--text-3`).
  - "Copy link": read-only field with the URL + Copy button → "Copied" for 1.5 s (`CopyButton`,
    polite live region, no toast).
  - A row of 4 targets 48×48 radius 8 with **monochrome** glyphs and labels under: WhatsApp,
    Telegram, Email, QR (brand glyphs in ink, never brand colours).
  - Message text field prefilled (one line), editable.
  - Rooms and calls add "Invite friends" (opens the friend picker, `live/ui/Invite.tsx`).
  - QR view: 200 px **black on white** in both modes (scanners), title under it, "Download PNG".
- **Features**: every share carries the exact state in the URL (§1.7); `canShare({ files })` for
  exported images.
- **Accessibility**: `role="dialog"` named "Share <title>"; buttons named "Share on WhatsApp".
- **Build steps**: `components/share/ShareSheetInk.tsx`; keep the same props so all callers switch.
- **Done when**: [ ] phone opens the OS sheet in one tap · [ ] QR is black on white in dark ·
  [ ] axe 0 · [ ] d/l/p.

---

## 12. Saved — one page for every saved thing (`/saved`)

- **Job**: find anything you saved — problems, GATE questions, lessons, posts, messages — in one place,
  and be reminded of it.
- **Today**: `pages/BookmarksPage.tsx` (`/bookmarks`, problems only, `GET /api/bookmarks`): frosted
  filter bar with three big dropdowns, empty box with the NG mark. Saved posts are in Feed → Saved
  (`/api/social/bookmarks`), saved GATE questions in GATE (`/api/gate/me/bookmarks`), starred
  messages in chat (`/api/chat/saved`). Four places for one idea.
- **Target layout** (Slack Later, GitHub Saved): shell A 880 (shell B ≥1280 with a preview pane for
  posts, messages and GATE questions).

  ```
  Saved                         46 items           ⌕ Search saved     Sort ▾
  All 46   Problems 20   GATE questions 12   Lessons 6   Posts 5   Messages 3
  ─────────────────────────────────────────────────────────────────────────
  (◇) Two Sum II                Codeforces · 1400 · Unsolved      ⏰  ✕
  (◇) GATE 2024 · Q12           Operating systems · Wrong last time
  (◇) Paging and TLB            Lesson · 12 min left
  ```
- **Parts**: header H1 + search + Sort (`sc/select`: Recently saved · Oldest · Not done first);
  kind tabs (links; tabs with 0 items hidden); R1 rows with a quiet kind icon, title, one fact,
  hover: **Remind me** (snooze picker from §7; returns it to Inbox Priority at that time) and
  **Remove** (Undo). Problems tab only: filter chips Platform, Status, Difficulty (radius 4 chips,
  `sc/toggle-group` multiple) — not three always-visible dropdowns.
- **Features**: keys `j/k`, `Enter`, `e` remove, `h` remind; multi-select bulk remove; deep links
  `/saved?tab=problems&status=unsolved`; export the list to CSV (`⋯` → Export); `/bookmarks`
  redirects to `/saved?tab=problems` (keep query); Feed `?view=saved` → `/saved?tab=posts`;
  GATE's own saved views stay as **filters onto the same data** (no second storage).
- **States**: per tab E1 "Nothing saved yet. Use the bookmark on any problem, question or lesson."
  (no button); search no results "Nothing saved matches ‘x’."; loading L1; error X1 per source
  (one failing source shows a row "Couldn't load posts · Try again"; the others still show);
  offline: cached list (persisted) with O1.
- **Accessibility**: tabs as links with counts in the name; rows `<a>` to the object.
- **Data and API**: **new** `GET /api/saved?kind=&q=&sort=&cursor=` in a new router
  `src/routes/saved.js` that reads each existing source **separately** (no statement touching two
  stores — `docs/ops/DATA_SPLIT.md`) and merges in JS: problems (`/api/bookmarks` table), GATE
  (`gate/me` bookmarks), lessons (if a lesson bookmark exists; else add `lesson_bookmarks(user,
  subject, lesson, at)` in core), posts (`social` bookmarks), messages (`chat` saved). **New**
  `PUT /api/saved/remind` `{ kind, id, at }` writing a notification due at `at` (reuses §7 snooze
  machinery). Tests: `tests/saved-aggregate.test.js` (all kinds merge, sort, per-source failure
  isolated, only the owner's items) and `tests/saved-remind.test.js`.
- **Build steps**: 1. server router + tests; mount in `src/server.js`. 2. `pages/SavedPage.tsx`
  (+ `saved.css`), route `/saved`, `pageLoaders`, `routes.ts`. 3. Redirects. 4. Add "Saved" to
  `pages/explore/features.ts` and the sidebar (phase 3 owner: add the entry under "You").
- **Done when**: [ ] every kind appears · [ ] old addresses redirect · [ ] tests pass · [ ] axe 0 ·
  [ ] d/l/p screenshots per tab.

---

## 13. Live — shared rules for every Live surface

- **Stage**: `--stage` `#0B0C0F` in both modes (D32; Meet, FaceTime, Zoom, Teams all keep video on
  near-black). Only the room top bar and the right panel follow the page mode.
- **Glyphs on the stage**: Lucide 20 px, 1.5 stroke, `--lv-ink`. Icons appear only on stage controls
  and board tools; everything else is words.
- **No mono**: room codes and timers in Inter `tnum`, codes with `letter-spacing: .04em`.
- **Colour on the stage**: Leave and the "Live"/"Recording" dot use `--err`; "Accept call" uses
  `--ok`; everything else is `--lv-ink` on dark surfaces. Speaking is shown by a ring, never a glow.
- **Files**: client `live/` (`session.ts`, `mesh.ts`, `cf.ts`, `sfu.ts`, `transport.ts`,
  `devices.ts`, `levels.ts`, `selftest.ts`, `blank.ts`, `activeCall.ts`, `ring.ts`, `live.css`),
  `live/ui/` (`Room.tsx`, `Stage.tsx`, `Panels.tsx`, `Tools.tsx`, `PreJoin.tsx`, `Invite.tsx`,
  `CodePad.tsx`, `QuestionInRoom.tsx`, `Board.tsx`, `boardFiles.ts`), pages `pages/live/`
  (`LiveLobbyPage.tsx`, `LiveRoomPage.tsx`, `LiveDevicePage.tsx`), app-wide `components/live/`
  (`CallRinger.tsx`, `OngoingCall.tsx`). Server `src/routes/live-rooms.js`, `src/live/*`
  (`signal.js`, `config.js`, `media.js`, `state.js`, `store.js`).
- **Never break** (AGENTS.md): in direct (mesh) mode the newcomer always starts each connection; the
  unstick/rebuild path in `mesh.ts`; viewers' media dropped in `signal.js` until "Let speak";
  `canShareScreen()` + `tabletKind()`; `blank.ts` black-share warning; leaving a room keeps the call
  (`activeCall.ts`); a poll takes its own column or row, never covering a tile.
- **Every state needs a screenshot** in light, dark and 360 (research 11 §4.15; Tuple found 25+
  states for a two-person call, https://tuple.app/blog/redesign). The list is in §24.4; extend
  `scripts/redesign/all.cjs` with fake media (`--use-fake-device-for-media-stream`) to reach them.

## 14. Live lobby (`/live`)

- **Job**: start a study room or a lecture, join by code, or rejoin a recent room.
- **Today** (`pages/live/LiveLobbyPage.tsx` with `Section`, `RoomCard`, `CreateDialog`;
  `d_live.png`, `l_live.png`, `p_live.png`):
  - generic hero with an italic "live."; a 437 px periwinkle primary; "Join" as a ghost pill;
  - four feature tiles with grey icon boxes (landing copy inside the app, every visit);
  - "Live now" empty state as a bare sentence; recent rooms as glossy cards with identical titles;
  - footnote "Rooms connect devices directly… up to 5 devices" (plumbing shown to students).
- **Target layout**: shell A, 12 columns, max 1120.

  ```
  Live                                                    (no primary in the header)
  ┌ Start (7 cols) ─────────────────────────────┐ ┌ Join (5 cols) ─────────────┐
  │ ┌ Study room ───────────┐ ┌ Live lecture ──┐ │ │ Join with a code           │
  │ │ Video or voice with   │ │ You teach,     │ │ │ [ abc-defg-hij      ][Join]│
  │ │ friends. Board, code  │ │ they watch.    │ │ │ Paste a link too.          │
  │ │ pad, timer, polls.    │ │ Opens your     │ │ │                            │
  │ │ [ Start room ]        │ │ tablet board.  │ │ │                            │
  │ └───────────────────────┘ │ [Start lecture]│ │ └────────────────────────────┘
  │                           └────────────────┘ │
  └──────────────────────────────────────────────┘
  Live now                                                           2
  (A) Asha's room · Study room · 4 people · started 12 min ago         Join
  Recent
  Graphs revision · Study room · 16 Dec · 42 min · (A)(R)(+2)          Rejoin
  ▸ How Live works
  ```
  - Tablet: start cards 2-up, join under them. Phone: stacked; join field first if `?code=` absent
    and the person has no recent rooms.
- **Parts**:
  - Two start cards (`--surface-1`, radius 8, padding 24): title `--t-h4`, two lines `--text-2`,
    a button. **Study room** carries the page's one primary (ink); **Live lecture** uses a secondary
    button (D5: one primary per screen). Each card's button opens the start dialog with the kind
    chosen (no "which kind?" step): name field (defaults to "Study room · 16 Dec"), options
    (Waiting room on/off, Video or voice), "Start".
  - Join field: `sc/input` with an inline "Join" button joined to it (one control); auto-formats
    `abc-defg-hij`, accepts a pasted full link, Enter joins; invalid code inline error.
  - Live now: R1 rows (host avatar, room name, kind, people `tnum`, started relative) + `Join` text button.
  - Recent: R1 rows (title or name+date, duration, up to 3 faces, `Rejoin` if still open), 5 rows +
    "Show all".
  - "How Live works" as a `sc/collapsible` fold at the bottom (the four facts from today's tiles as
    four lines of text). The "5 devices" capacity line moves to the host inside the room (§19
    Settings → "Capacity").
- **Features**: `g l` opens; `⌘K` "Start a study room", "Start a lecture", "Join room…"; `?code=`
  deep link prefills and focuses Join; ongoing call → the call pill in the top bar + a first row
  "You're in Graphs revision · Return"; rooms renamable inline in Recent (host only).
- **States**: loading (rows skeleton L1), Live now empty (one muted line "No rooms live right now."),
  no recent (section hidden), offline (O1; Start disabled-looking with "You're offline" on press),
  start failed ("Couldn't start the room · Try again" inline in the dialog), room full on join
  ("That room is full."), ended ("That room has ended."), invalid code ("No room with that code.").
- **Motion**: none beyond the page transition; dialog 280 ms.
- **Accessibility**: start cards are `<section aria-labelledby>`; join field labelled "Room code or
  link"; errors via `aria-describedby` + polite live region.
- **Data and API**: `GET /api/live/rooms`, `POST /api/live/rooms`, `GET /api/live/rooms/:code`,
  `GET /api/live/config`. **New**: room `name` field on create and a `PATCH /api/live/rooms/:code`
  `{ name }` (host only), test `tests/live-room-name.test.js`; recent rooms need `duration` and
  `faces` in the list response (add to `GET /api/live/rooms?mine=recent`).
- **Build steps**: `pages/live/LiveLobbyInk.tsx`, `live/ui/StartDialog.tsx`, `live/ui/JoinField.tsx`;
  switch in `LiveLobbyPage.tsx`; server change + test.
- **Done when**: [ ] one primary · [ ] no feature tiles above the fold · [ ] no "5 devices" text for
  students · [ ] axe 0 · [ ] d/l/p screenshots incl. ongoing-call row.

## 15. Pre-join device check and waiting room

- **Job**: check camera, mic and speaker, then join; or wait to be let in.
- **Today**: `live/ui/PreJoin.tsx` (device choice, browser `noiseSuppression`), `live/selftest.ts`,
  `live/levels.ts`; theme-surface background; small preview.
- **Target layout** (Meet green room https://support.google.com/meet/answer/10409699; Riverside
  lobby https://support.riverside.com/hc/en-us/articles/36653757939485; LiveKit `PreJoin` as the
  Apache-2.0 blueprint):

  ```
  ┌──────────────── stage 640×360 (--stage, radius 8) ───────────┐  Graphs revision
  │                                                              │  (A)(R) Asha and Ravi are here
  │                 (your mirrored camera)                       │
  │                                                              │  Your name
  │                  [🎤▾]  [🎥▾]  [✨ blur]                      │  [ Vowner           ]
  └──────────────────────────────────────────────────────────────┘
  ▁▂▃▅▂▁ mic level (2 px line)                                     [ Join now ]
  Check audio and video · Test speaker                             Join with voice only
  ```
  - Phone: preview full width 3:4, controls under it, "Join now" sticky at the bottom (56 px bar).
- **Parts**: preview `<video>` mirrored, `object-fit: cover`, radius 8 on `--stage`; mic level as a
  2 px `--lv-ink` line under the preview (from `levels.ts`, 30 fps); mic/camera toggles **on** the
  preview: 44×44 radius 8 stage buttons (rest `#1B1D22`; off = inverted `--lv-ink` fill with a dark
  slashed glyph); device menus as a caret button beside each (`sc/dropdown-menu` listing inputs,
  and outputs where `canPickSpeaker()`); Background blur toggle (§20.6); "Check audio and video" →
  the 10-second self-test from `selftest.ts` (speak → hear playback) in a popover with steps;
  "Test speaker" plays the existing ring chime once.
  - Right column: room name `--t-h3`, who is inside (faces + names), name field, primary "Join now",
    secondary text button "Join with voice only".
  - **Lecture viewers**: no device step at all. Right column only: "Watch the lecture" + name +
    primary "Watch" (existing rule).
- **States**: asking permission (under the preview: "Allow camera and microphone in the browser
  prompt" with a small still of where the prompt appears for this browser), denied (per-browser
  steps; "Join without camera"), no camera ("No camera found · Join with voice"), camera busy
  ("Your camera is in use by another app"), mic silent for 5 s while unmuted ("We can't hear you ·
  Choose another mic"), **waiting room** (preview stays; right column becomes "Asking to join… The
  host will let you in." + a 1.5 px indeterminate ink line (still under reduced motion: the text
  only) + Cancel), admitted (joins at once), denied ("The host didn't let you in."), room full,
  room ended, removed earlier ("You were removed from this room").
- **Host side of the waiting room**: a toast (Sonner, persistent, 360 px) "Asha wants to join · Admit
  · Deny" and a "Waiting (2)" group at the top of People with Admit all.
- **Features**: remembers devices and voice-only choice (`devices.ts` `savePrefs`); `⌘D`/`⌘E`
  toggle mic/camera here too; Enter joins when the name field is valid.
- **Accessibility**: preview `aria-label="Your camera preview"`; toggles are buttons with
  `aria-pressed` and names "Microphone on"; level meter `role="meter"` with `aria-valuenow`
  throttled (not announced); waiting state announced once.
- **Data and API**: socket events in `live/session.ts` (`join`, waiting/admit) — unchanged. Nothing new.
- **Build steps**: `live/ui/PreJoinInk.tsx`, `live/ui/StageButton.tsx` (shared with §17),
  `live/ui/DeviceMenu.tsx` (extract `DeviceMenu` from `Room.tsx`).
- **Done when**: [ ] each state screenshotted (fake devices + a denied-permission profile) ·
  [ ] viewer path has no device step · [ ] axe 0 · [ ] d/l/p.

## 16. The room stage (`/live/:code`)

- **Job**: show people and what they present, using every pixel of the stage.
- **Today** (`live/ui/Stage.tsx` `fit`, `Tile`, `Video`, `Invite`; `Room.tsx`;
  `d_live_nax-aber-fis.png`): slate stage; ~180 px empty bands above and below 16:9 tiles; a dashed
  invite box beside a 50/50 self tile; a heavy "vowner (you) Host" label with three weights;
  orphan "👤 1" and "Small room" labels in the bottom strip.
- **Target layout engine** (Whereby grid logic https://docs.whereby.com/reference/react-hooks-reference/guides-and-concepts/grid-logic
  + LiveKit's grid table https://raw.githubusercontent.com/livekit/components-js/main/packages/core/src/helper/grid-layouts.ts,
  Apache-2.0):
  1. **Presentation area** (screens, board, pinned): largest; each share fits its real aspect
     (already done in `fit`); two shares side by side when two people present.
  2. **People**: when anything is presented → a filmstrip **right** on landscape (160–220 wide,
     scrolls; Jitsi vertical filmstrip https://jitsi.org/?p=1053) and **below** on portrait.
     Otherwise the grid fills the stage using the LiveKit table: 1×1; 1×2 portrait; 2×1 landscape;
     2×2 when the stage is ≥560 wide; 3×3 ≥700; 4×4 ≥960; 5×5 ≥1100; pick the smallest layout that
     fits the count; if narrower than the layout's `minWidth`, drop a size and **paginate** (pages
     with ‹ › and dots under the grid). Tiles **grow to fill height** (no centred band).
  3. **Subgrid**: with more than 6 people, camera-off people collapse into a row of 56 px avatar
     chips with speaking rings ("Hide tiles without video", Meet
     https://workspaceupdates.googleblog.com/2024/05/hide-tiles-without-video-google-meet.html).
  - Stage padding 12 (phone 8); tile gap 8; tile radius 8.
  - **Alone**: your tile is the floating self view (240 wide) and the centre holds the invite card
    (§21) — not a 50/50 split.
  - Phone: max 4 tiles per page (2×2), swipe between pages (Daily Prebuilt mobile pattern,
    https://docs.daily.co/docs/prebuilt/customizing-daily-prebuilt); page 1 = active speaker +
    share.

  ```
  Desktop, 4 people, nothing shared          Desktop, a screen shared
  ┌──────────────┬──────────────┐            ┌──────────────────────────┬──────┐
  │   Asha       │   Ravi       │            │                          │ Asha │
  │              │              │            │   shared screen (fit)    ├──────┤
  ├──────────────┼──────────────┤            │                          │ Ravi │
  │   Meena  🎤̸  │  (M) camera  │            │                          ├──────┤
  │              │      off     │            │                          │ You  │
  └──────────────┴──────────────┘            └──────────────────────────┴──────┘
  ```
- **Tile anatomy**:
  - Video `object-fit: cover`; portrait cells crop to faces by centring on the top third; a
    per-person "Show my full video" opt-out in the self-view menu (Meet dynamic layouts,
    https://workspaceupdates.googleblog.com/2025/03/dynamic-layouts-for-google-meet.html).
  - Name label bottom-left: `--t-sm` on `--lv-scrim`, radius 4, padding 4 × 8: name · mic-off
    glyph (only when off) · hand glyph + queue number (when raised). **No "Host" chip** (role is in
    People). No "•••" meter at rest.
  - Top-right on hover/focus only: Pin, Full screen, `⋯` (Spotlight for everyone (host), Mute (host),
    Let speak (lecture host), Remove (host)). Also on right-click (context menu).
  - Speaking: 2 px inset ring in `--lv-ink` at 90%, fading in 120 ms, out 200 ms.
  - Weak connection: a 3-bar glyph in the label turning `--warn` with tooltip text ("Asha's
    connection is weak"), from `getStats()` RTT and loss (LiveKit `ConnectionQualityIndicator` model).
  - Camera off: `--lv-tile` fill, centred 72 px avatar (monogram or photo), a soft ring scaled by
    the audio level (opacity only, 0→40%).
  - Blank share: `blank.ts` warning as a label over the tile "Your share is black · Try sharing a
    window" (keep logic).
- **Self view**: floating 200 wide (phone 112), mirrored, radius 8, `--shadow-float`, draggable and
  snapping to the 4 corners (critically damped spring 300 ms, no bounce), menu: Hide self view /
  Show my full video. Others still see you. Hidden state shows a 32 px chip "You" to bring it back.
- **Features**: layouts Auto / Grid / Speaker (switch in the room top bar, §18) with pins (up to 6,
  Meet); auto-pin a new share (research 10 §6); double-click a tile = pin; keyboard `⌘⇧P` pin
  focused tile; `F` full screen of focused tile; arrow keys move focus between tiles.
- **States**: joining (stage shows "Connecting…" text + the mark loader), alone, 2, 3–6, 7–25,
  25+ paged, screen shared by you / other / two people, board on, tablet joined, someone
  reconnecting (their tile dims to 60% with "Reconnecting…"), you reconnecting (amber strip at the
  top of the stage "Reconnecting… · your mic and camera are kept"), device unplugged ("Your camera
  stopped · Choose another"), host left (host transfer toast to the new host), removed, room ended.
- **Motion**: tiles move between layout positions with FLIP transforms 220 ms `--ease-move`;
  enter/leave fade 160 ms. Reduced: no movement, instant swap with a 100 ms fade.
- **Accessibility**: stage `role="region" aria-label="Call stage"`; each tile `role="group"`
  named "Asha, speaking, microphone off"; speaking changes not announced (too chatty) except in
  People on request; tile controls are real buttons reachable by Tab inside the tile; focus ring
  visible on the stage (`--link` dark value `#87B3F4`, 2 px, offset 2).
- **Data and API**: unchanged media paths (`mesh.ts`, `cf.ts`, `sfu.ts`). The layout maths goes in
  a pure module so it is testable.
- **Build steps**:
  1. `live/layout.ts` (new, pure): `selectLayout(count, width, height, presenting)` returning
     areas, columns, rows, page size; port the LiveKit table with an attribution comment
     (Apache-2.0 notice in the file header, licence text in `client/THIRD_PARTY.md` or wherever the
     repo lists notices — check first).
  2. `tests/live-layout.test.js` (new): every count 1–49 at 360×640, 768×1024, 1440×900 and
     1920×1080: no tile outside the stage, no overlap, tiles fill ≥80% of the stage height when
     nothing is presented, filmstrip side by orientation, pages when below `minWidth`.
  3. `live/ui/StageInk.tsx`, `live/ui/TileInk.tsx`, `live/ui/SelfView.tsx`; keep `Video` and the
     `fit` logic (move `fit` into `layout.ts`).
  4. Switch in `Room.tsx`.
- **Done when**: [ ] `tests/live-layout.test.js` passes · [ ] no empty bands at 1440×900 with 1–4
  people · [ ] alone = small self view + invite · [ ] axe 0 · [ ] screenshots of every state in
  §24.4 in light page mode, dark page mode and 360.

## 17. Control bar (56 px)

- **Job**: the few controls everyone needs, out of the way.
- **Today**: 9 labelled buttons + Leave in a bordered tray, 70 px tall; tiny overlapping device
  carets; Leave a pink pastel block in dark and saturated crimson in light; "Raise" and "React" separate.
- **Target** (Teams 2026 https://mc.merill.net/message/MC1317197; Zoom 6.7
  https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/; Meet 2024 controls
  https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html):

  ```
              ┌──────────────────────────────────────────────────────────┐
              │ [🎤▾] [🎥▾] [⇪]   [☺✋] [💬] [👥] [⋯]        [ ☎ Leave ] │  56
              └──────────────────────────────────────────────────────────┘
  ```
  - Floating, centred, 16 px above the stage bottom; height 56; radius 12; solid `#14161A` with
    the dark top highlight `inset 0 1px 0 rgb(255 255 255 / .04)`; no blur, no border.
  - Buttons 44×44 radius 8 (`StageButton`): rest `#1B1D22`, hover `#23262B`, pressed scale 0.96
    110 ms. **Off state of mic/camera = inverted fill** (`--lv-ink` background, `#0B0C0F` glyph with
    a slash) so state reads by shape and fill, not colour.
  - Device caret: a separate 20×44 button joined to the right of mic and camera (split button),
    opening `DeviceMenu`.
  - Groups: `Mic · Camera · Share` | `React+Hand · Chat · People · More` | gap 16 | `Leave`.
  - **Leave**: 88×44 radius 8, `--err` fill with white glyph + the word "Leave" (the only colour);
    menu caret for hosts: "Leave" / "End for everyone" (typed confirm "end").
  - No labels under icons. Tooltip after 600 ms with name + shortcut; Appearance/room setting
    "Show button names" puts 12 px labels under each (bar grows to 72).
  - **React + hand**: one popover: 6 reactions in a row, then a full-width "Raise hand" button
    (Riverside combined panel).
  - **Share**: two-step — a sheet with "Screen, window or tab" (browser picker), "Board" (opens
    the room whiteboard), "Tablet" (opens the tablet QR panel) and a preview, then Share (Teams'
    two-step confirm). Hidden when `canShareScreen()` is false (shows Board and Tablet only).
  - **More** opens the right panel on Tools (§19), never a modal.
  - Auto-hide after 3 s idle while something is presented (FaceTime 26 recede; Riverside Focus);
    never hides on keyboard focus inside the bar, under reduced motion, or on touch until tapped.
  - Phone bar: Mic, Camera, React+Hand, More, Leave (5 × 44 + gaps fits 360); Share, Chat, People
    are in More, which is a bottom sheet with 56 px rows (Meet mobile 2025,
    https://9to5google.com/2025/02/20/google-meet-controls-redesign).
- **Keys**: `⌘D` mic, `⌘E` camera, `⌘⇧H` hand, `⌘⇧C` chat, `⌘⇧P` people, `⌘⇧S` share,
  hold `Space` to talk while muted, `⌘⇧L` leave (asks), `?` sheet. Listed in the room's `?` group.
  "You're muted" toast once when you speak while muted (level > threshold for 1 s).
- **Accessibility**: `role="toolbar" aria-label="Call controls"`, arrow-key roving focus; toggles
  `aria-pressed`; split-button caret named "Microphone options"; Leave named "Leave call".
- **Motion**: hide/show 220 ms fade + 8 px; reduced: always visible.
- **Build steps**: `live/ui/ControlBar.tsx` (from the controls in `Room.tsx`), `StageButton.tsx`,
  `ReactHandPopover.tsx`, `ShareSheetLive.tsx`, `MoreSheet.tsx` (phone).
- **Done when**: [ ] bar 56 tall, 10→8 targets · [ ] Leave the only colour · [ ] phone bar fits 360 ·
  [ ] all keys work and appear in `?` · [ ] axe 0.

## 18. Room top bar (48 px)

- **Job**: what room this is, its state, and the two room-wide actions.
- **Today**: logo tile + title + green dot + "Study room · 1 person · 0:03" (mono timer); title
  repeats the subtitle; mono "Invite"; no live/recording state.
- **Target**: page surface (`--surface-1`), 48 tall, bottom hairline.

  ```
  ← Graphs revision ✎   ● Live · 34 watching · 12:04          ▂▄▆ Auto▾  Invite  ⫶
  ```
  - `BackButton` (no props), room name `--t-ui` 600 (inline-editable by the host), then `--t-sm`
    `--text-3` meta: `● Live` (lectures only: 6 px `--err` dot + the word) · "4 people" or
    "34 watching" · elapsed `tnum` with NumberFlow · "● Recording" when recording (everyone sees it).
  - Right: connection glyph only when weak; layout switch (Auto / Grid / Speaker, `sc/select`
    compact); **Invite** (secondary, the single place for invites — §21); panel toggle (`⫶`, `⌘.`).
  - Phone: back, name (truncated), meta collapses to "34 · 12:04", Invite as an icon, panel toggle.
- **Delete**: bottom-left "👤 1", bottom-right "Small room", the logo tile.
- **Build steps**: `live/ui/RoomTopBar.tsx`; `Elapsed` from `Room.tsx` reused.
- **Done when**: [ ] no mono · [ ] recording visible to all · [ ] axe 0.

## 19. Right panel (chat, people, tools, host controls, settings)

- **Job**: everything beyond the core controls, beside the stage, never over it.
- **Today** (`live/ui/Panels.tsx` `ChatPanel`, `PeoplePanel`, `TabletPanel`, `SettingsPanel`;
  `live/ui/Tools.tsx` `PollCard`, `TimerPill`, `ToolsPanel`, `QuestionPanel`; `CodePad.tsx`):
  six text tabs that truncate ("Setti…"), a circled close competing with tabs, a 300 px tablet QR
  in a paper card with crop marks plus a 3-step list plus a mono URL.
- **Target**: shell C on the stage page: 360 wide (resizable 320–480, remembered), page surface,
  stage reflows. Header 48: **icon tabs** (`sc/toggle-group`, 32×32, tooltips + names): Chat ·
  People · Tools · Settings, and close `✕` at the far right as a plain ghost icon. Invite is not a
  tab. Phone: full-height Drawer with a drag handle; Back returns to the stage.
  - **Chat**: same `MessageInk` flat rows (rooms are groups) + `ComposerInk` (Enter sends);
    code in Shiki; links preview; "↓ new" chip; unread dot on the Chat tab while closed.
  - **People**: groups in order — **Waiting (n)** with Admit / Deny / Admit all; **Hands (n)** in
    the order raised (server `raisedAt`) with numbers 1, 2, 3 and "Let speak" (lecture) / "Lower";
    **On stage** (hosts, co-hosts, speakers) with mic state; **Watching (n)** collapsed for
    lectures; **In the room** for study rooms. Host row menu: Make co-host, Mute, Stop video, Let
    speak / Stop, Remove. "Lower all hands" (exists) at the Hands header. A hand **lowers itself**
    after the person speaks for 3 s, with a toast for them "Hand lowered · Keep it up" (Meet,
    https://support.google.com/meet/answer/10159750).
  - **Tools**: a list of tools as R1 rows (quiet icon, name, one line, toggle or Open): Whiteboard,
    Code pad, Timer, Poll, Room question (`QuestionInRoom.tsx`), Tablet, Captions, Record (host),
    Pop out (Document PiP §23.3). Opening one replaces the list with that tool and a Back row.
    - **Poll**: question + options rows with a 4 px result bar in `--text` 25% and `tnum` %; your
      vote marked by the stop dot; host: Close poll, Show results. When a poll is live it also takes
      its own column of the stage (or a row under people on narrow screens) — existing rule kept.
    - **Timer**: set with chips 5/10/25/50 min + custom; big `tnum` digits `--t-h1` in the panel;
      while running a chip in the room top bar meta ("⏱ 23:41") for everyone; a soft tone at 0
      (sound set §research 10 §9.1).
    - **Code pad**: `CodePad.tsx` (Yjs) with the Nexora Ink editor theme; opens in the
      presentation area when "Show to everyone" is on.
    - **Tablet**: one block only — QR 160 px black on white, one line "Scan with your tablet to
      teach on its board", a Copy link button, and live status ("Waiting for the tablet…" →
      "Tablet joined ✓" with `--ok` icon + word). "Other ways" fold: one-tap whole-screen share for
      laptops (`?share=screen`) and the Mac mirroring steps with the black-screen warning (keep).
  - **Settings**: Devices (mic, camera, speaker selects), Background blur, Noise removal
    (Standard / Enhanced), Data saver (Off / Data saver / Audio only), Captions (on, size S/M/L,
    background on/off), Show button names, Mirror my video, Capacity (host: mode and limit from
    `/api/live/config`, the "5 devices in direct mode" fact lives here).
- **Features**: `?panel=chat|people|tools|settings` deep link; `⌘.` toggles; panel state remembered
  per room kind; drag-and-drop a file into Chat; pop-out of chat into Document PiP is **not** offered
  (PiP is for the call).
- **States**: chat empty ("No messages yet."), people alone ("Just you. Invite someone."), no hands,
  tool permissions (non-hosts see host controls hidden, not disabled).
- **Motion**: panel open 220 ms slide 16 px + fade; stage reflows with FLIP 220 ms; reduced: instant.
- **Accessibility**: `role="complementary" aria-label="Room panel"`; tabs `role="tablist"` with
  `aria-controls`; hands list announces "Asha raised a hand, 2nd in queue" to hosts (polite).
- **Build steps**: `live/ui/RoomPanel.tsx` (tabs), `live/ui/PeopleInk.tsx`, `ChatInk` reuse,
  `live/ui/ToolsInk.tsx` (from `Tools.tsx`), `live/ui/TabletBlock.tsx` (from `TabletPanel`),
  `live/ui/RoomSettings.tsx`.
- **Done when**: [ ] no truncated tabs at 320 · [ ] hand queue order matches server stamps (test
  `tests/live-hand-queue.test.js` on `src/live/signal.js`: order, re-raise goes last, auto-lower
  event after speaking) · [ ] axe 0 · [ ] d/l/p of each tab.

## 20. Reactions, hands, captions, recording, data saver, blur, noise removal

### 20.1 Reactions
- Rise from the bottom-right of the sender's tile (or the stage corner when the tile is off-page)
  in one column: 24 px glyph, translateY 0→−40 px and opacity 1→0 over 1.6 s `--ease-enter`; at
  most 3 on screen (older ones drop). System emoji (user content). Reduced motion: a static badge on
  the tile for 2 s, then removed. A reaction is also announced in chat as a muted line only if the
  person has chat open ("Asha reacted 👏") — off by default.

### 20.2 Hands
- Hand glyph + queue number in the tile label; host toast "Riya raised a hand · Let speak" (lecture)
  or "· Lower" (room); lecture viewers' hands appear only in People + toast (they have no tile).
- **Server**: `src/live/signal.js` stamps `raisedAt` on raise; re-raise goes last; on a speaker
  having spoken 3 s after being let speak, emit `hand:auto-lower` (client sends a "spoke" ping from
  `levels.ts`; the server trusts only the hand owner's own ping). Test in `tests/live-hand-queue.test.js`.

### 20.3 Live captions (Should; Must for lectures)
- Each speaker captions **their own** mic with the Web Speech API (`processLocally: true` where
  available, Chrome; https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally)
  and sends text over the room socket (`caption` event, rate-limited in `signal.js`'s per-socket
  budget); viewers on any browser see them. Fallback for a speaker without support: none (their
  tile shows "Captions not available for Asha"). Free only; no paid STT here (the Admin voice chain
  stays for voice commands).
- Display: bottom-centre over the stage, max 2 lines, `--t-ui` 18 px option (S 16 / M 18 / L 22),
  `--lv-ink` on `--lv-scrim` radius 4, speaker name in 600 before the text; above the control bar.
  Each viewer turns captions on for themselves (Meet https://support.google.com/a/users/answer/9948896).
- Lecture: captions on by default for viewers; the teacher sees "Captions on for viewers".

### 20.4 Recording indicator
- Host local recording exists (`useRecorder` in `Room.tsx`, MediaRecorder). Add: `recording`
  state broadcast to everyone → "● Recording" in the top bar for all (consent), a toast to
  newcomers "This room is being recorded", Pause/Resume, and on stop "Save as a video explanation…"
  which uploads through the explain uploader (§29, resumable) with chapters from board pages.

### 20.5 Data saver (Must)
- Settings: **Off · Data saver · Audio only** (Meet "Limit data usage",
  https://support.google.com/meet/answer/12929159). Data saver: receive only the active speaker and
  the share at the lowest simulcast layer, send own camera at 360p 15 fps; Audio only: no incoming
  or outgoing video. Suggested once when `navigator.connection.saveData` or `getStats()` packet loss
  > 5% for 10 s: a toast "Your connection is weak · Switch to audio only" with the action.
  Mesh mode: lower own send resolution via `RTCRtpSender.setParameters` (`scaleResolutionDownBy`).

### 20.6 Background blur (Should)
- LiveKit mode: `@livekit/track-processors` `BackgroundProcessor({ mode: 'background-blur' })`.
  Direct and Cloudflare modes: MediaPipe Tasks Vision Image Segmenter in a worker → canvas →
  `captureStream(30)` track replaced with `sender.replaceTrack`. Only **Blur** and one neutral
  "Studio grey" background; no fun backgrounds. Off on devices without WebGL2 (toggle hidden with a
  line "Not available on this device"). Model files lazy-loaded only when turned on.

### 20.7 Noise removal (Should)
- Standard = the browser's `noiseSuppression` (exists in `devices.ts`). Enhanced =
  `@sapphi-red/web-noise-suppressor` RNNoise AudioWorklet between the mic and the sender, loaded
  only when chosen. Krisp is not used (needs paid LiveKit Cloud — PAID, avoid).

### 20.x Build steps and Done when (12a-4)
1. `live/ui/Reactions.tsx`, `live/captions.ts` (+ socket event and budget in `src/live/signal.js`),
   `live/processors/blur.ts`, `live/processors/noise.ts`, `live/dataSaver.ts`.
2. Tests: `tests/live-hand-queue.test.js`, `tests/live-captions-budget.test.js` (a socket cannot
   flood captions; only room members receive them; viewers can't send unless let speak).
- [ ] Reduced motion: reactions static · [ ] recording visible to all, including late joiners ·
  [ ] Data saver lowers measured received bitrate in a two-tab test (log `getStats()` in the PR) ·
  [ ] blur toggle hidden without WebGL2 · [ ] axe 0.

## 21. Invite: empty-room card and the Invite sheet

- **Job**: get people into the room in one step.
- **Today**: a dashed outline box; three invite actions (top "Invite" in mono, "Invite friends",
  "Copy the link"); QR with indigo finder eyes; `live/ui/Invite.tsx` `InvitePanel`.
- **Target**: one component, `live/ui/InviteCard.tsx`, shown (a) centred on the stage when alone and
  (b) in a `sc/popover` from the top bar's Invite.

  ```
  ┌ (--lv-tile on the stage / --surface-3 in the popover, radius 12, padding 24) ┐
  │ Invite your study group                                                    │
  │ nax-aber-fis  ⧉                                   ┌──────────┐             │
  │ [ Copy link ]  Ring friends   Share…              │  QR 160  │             │
  │                                                   └──────────┘             │
  │                                                  Scan to join from a phone │
  └────────────────────────────────────────────────────────────────────────────┘
  ```
  - Title `--t-h4`; code 24 px Inter `tnum` `.04em` with a copy icon; primary "Copy link" (ink; on
    the stage the ink button is `--lv-ink` on `#0B0C0F`); secondary "Ring friends" (friend picker
    from `Invite.tsx`: online friends ring, others get the link by message —
    `POST /api/live/rooms/:code/invite`); tertiary "Share…" (§11). QR black on white, the NG mark
    knocked out in the centre is allowed. No dashed lines.
- **Done when**: [ ] one place for invites · [ ] QR scans in both modes (manual check with a phone,
  noted in the PR) · [ ] axe 0.

## 22. Live lecture

- **Job**: a teacher teaches from a tablet board; many students watch, chat, react and ask to speak.
- **Today**: a lecture looks like a meeting ("Invite your study group" card, "0 watching"); no
  pre-live state, no Go live moment, no viewer list; lecture opens on the tablet QR (`?teach=1`).
- **Target — teacher, before going live** (`?teach=1`, state `prelive`):

  ```
  ┌ stage ───────────────────────────────────────────┬ checklist (360) ───────────┐
  │  ┌ Tablet ───────────────────┐                    │ Before you go live          │
  │  │  QR 200 (black on white)  │  Scan with your    │ ✓ Microphone working        │
  │  │                           │  tablet to open    │ ✓ Tablet joined             │
  │  └───────────────────────────┘  the board.        │ ○ Board open                │
  │  (your camera, small, 200 wide, bottom-left)      │ ○ Captions on for viewers   │
  │                                                   │ 12 waiting to watch         │
  │                                                   │ [ Go live ]                 │
  └───────────────────────────────────────────────────┴─────────────────────────────┘
  ```
  - Checklist rows use `--ok` icon + word when done, `--text-3` hollow circle when not; each row is
    a button that fixes itself (Microphone → device menu; Board → open board; Captions → toggle).
    "Go live" is the one primary; allowed with unchecked items (shows "Go live anyway?" inline once).
  - Viewers who arrive early see "The lecture starts soon" on the stage with the lecture name,
    teacher's name and the waiting count; chat is open.
- **Teacher, live**: stage = board (or screen) full size; teacher camera as a 200 px bubble
  (radius 8 — square-ish tile, not a circle, D15) bottom-left over the board, draggable to corners;
  the filmstrip is replaced by the **Hands** queue at the top of the panel's People tab; top bar
  `● Live · 34 watching · 12:04`. "Let speak" moves a viewer on stage (`speaker` event, existing);
  "Stop" returns them (existing). End: Leave caret → "End lecture for everyone" (typed confirm).
- **Viewer, live**: board full stage, teacher bubble, chat panel open by default on desktop
  (YouTube/Twitch pattern), control bar = **React+Hand (the primary, ink)**, Chat, Captions, More,
  Leave. When let speak: a sheet "The teacher invited you to speak · Turn on mic · Not now"
  (Discord Stage requests to speak, https://support.discord.com/hc/articles/1500005513722) then the
  device check inline (a compact §15 in the sheet). Phone viewer: stage 16:9 on top, chat below,
  hand button floating on the stage's bottom-right (allowed: it covers no content of the board's
  writing area because the stage letterboxes; if it would, it sits under the stage instead).
- **Ended**: everyone sees "The lecture has ended" + "Back to Live" + (if recorded) "The recording
  will appear in Explanations".
- **States**: prelive, live, paused share ("The teacher's board is paused"), teacher reconnecting
  ("The teacher is reconnecting…" over the last frame), ended, viewer let speak / stopped, viewer
  kicked, full (video server limit) → "This lecture is full on the free plan" shown to the teacher
  with a link to Admin → Live for staff.
- **Data and API**: existing rooms with `kind = 'lecture'`, roles from `signal.js`. **New**:
  `prelive`/`live` state on the room (`POST /api/live/rooms/:code/golive`, host only; viewers are
  admitted to watch in both states but the stage shows the waiting screen until live), test
  `tests/live-lecture-golive.test.js` (only host can go live; viewers still cannot send media before
  `speaker`).
- **Build steps**: `live/ui/LecturePrelive.tsx`, `live/ui/LectureViewer.tsx`,
  `live/ui/SpeakInviteSheet.tsx`; server route + test.
- **Done when**: [ ] prelive → live → ended screenshots for teacher and viewer, d/l/p · [ ] viewer
  media blocked before let speak (existing test still passes) · [ ] axe 0.

## 23. Incoming call, ongoing call pill, Document PiP

### 23.1 Incoming call (`components/live/CallRinger.tsx`, `ringer.css`)
- **Today**: a card with avatar, name, kind, Accept/Decline, ringtone, 45 s timeout.
- **Target** (shell D, top-right, 360, `--surface-3`, radius 12, `--shadow-float`;
  FaceTime banner options https://support.apple.com/en-la/guide/facetime/fctm84b4b9d0/5.0/mac/12.0):

  ```
  ┌──────────────────────────────────────────┐
  │ (A 48) Asha Rao                           │
  │        Video call                         │
  │        [✕ Decline]          [✓ Accept] ⌄ │
  │ ───────────────────────────────────────── │ ← 45 s line, ink 30%
  └──────────────────────────────────────────┘
  ```
  - Decline: 44×44 radius 8 `--err` fill + "Decline" label under (labels always shown here — rare,
    high-stakes); Accept: `--ok` fill, phone or video glyph + "Accept"; `⌄` menu: "Accept with audio
    only", "Decline with message…" (presets "Can't talk, text me", "Calling back in 10 min" → sends a
    chat message).
  - A 1.5 px countdown line along the bottom (linear, 45 s; static under reduced motion with "Ringing").
  - Room invites ("Asha invites you to Graphs revision") use the same card with Join / Not now.
  - Phone: full-width card at the top; a whole-screen ringer only inside the installed desktop app.
  - Tab hidden: Web Push with the same two actions (`public/sw.js`, exists).
  - Missed → Inbox Priority row "Missed video call from Asha · Call back" (§7).
- **Accessibility**: `role="alertdialog"` (exists), named "Incoming video call from Asha"; focus to
  Accept; Enter accepts, Esc declines; ring respects device mute and Do not disturb (account menu).

### 23.2 Ongoing call pill (`components/live/OngoingCall.tsx`, `ongoing.css`)
- **Today**: a slim full-width bar on every page with room, time, mute, "Back to call", hang up.
- **Target** (Apple Live Activities HIG https://developer.apple.com/design/human-interface-guidelines/live-activities.md;
  Slack docked huddle):
  - A **pill in the top bar's centre slot** (D25), 32 tall, radius 8 (not full), `--surface-2`:
    6 px `--ok` dot · room name (500, truncate at 20 ch) · elapsed `tnum` (NumberFlow) · mute toggle
    (the one control). Click anywhere else on it = return to the call at the exact view.
  - Hover (desktop) / tap-and-hold (phone) expands to a 320 px popover: faces ×4 with speaking rings,
    who is speaking, Mute, Camera, Return, **Leave** (`--err`). "Sharing" label when you share
    (never the shared window's title).
  - Disappears immediately when the call ends.
  - Phone: the pill sits under the top bar, full width, 36 tall; the expanded card is a bottom sheet.

### 23.3 Document Picture-in-Picture (Should)
- "Pop out" in More and Tools (Chrome/Edge 116+; hidden when `!('documentPictureInPicture' in window)`):
  a 320×240 window with the active speaker tile (or the share), and Mute, Hand, Leave buttons.
  Register `navigator.mediaSession.setActionHandler('enterpictureinpicture', …)` so Chrome 120+
  opens it automatically when the person switches tabs while in a call
  (https://developer.chrome.com/blog/automatic-picture-in-picture). Styles copied by iterating
  `document.styleSheets`. Safari/Firefox: the call pill is the fallback.
- **Build steps**: `components/live/CallRingerInk.tsx`, `components/live/CallPill.tsx` (mounted by the
  phase-3 top bar's centre slot), `live/pip.ts`.
- **Done when**: [ ] ringer keyboard: Enter/Esc · [ ] pill disappears on end · [ ] PiP opens on tab
  switch in Chrome (manual, noted) · [ ] axe 0 · [ ] d/l/p of ringer, pill, expanded pill.

## 24. Live: motion, accessibility, data summary, state list

### 24.1 Motion tokens on the stage
| What | Duration | Easing | Reduced |
|---|---|---|---|
| Tile layout change | 220 ms FLIP | `--ease-move` | instant + 100 ms fade |
| Tile enter/leave | 160 ms fade | `--ease-enter` / `--ease-in` | 100 ms fade |
| Speaking ring | 120 in / 200 out | linear opacity | same (opacity only) |
| Control bar hide/show | 220 ms | `--ease-enter` | never hides |
| Panel open | 220 ms | `--ease-sheet` | instant |
| Reaction rise | 1.6 s | `--ease-enter` | static 2 s badge |
| Self-view snap | spring 300 ms, damping 1 | — | instant |

### 24.2 Accessibility summary
- Landmarks: top bar `banner`, stage `region`, control bar `toolbar`, panel `complementary`.
- Polite announcements: join/leave ("Asha joined"), hand raised (hosts), you were muted by the host,
  recording started, captions toggled. Never announce speaking changes.
- All shortcuts in the room `?` group; none clash with browser keys.

### 24.3 Server summary for 12a
New: room `name` + `PATCH`, recent room `duration`/`faces`, lecture `golive`, `raisedAt` ordering and
auto-lower, `caption` and `recording` events. Tests: `tests/live-room-name.test.js`,
`tests/live-hand-queue.test.js`, `tests/live-captions-budget.test.js`,
`tests/live-lecture-golive.test.js`, `tests/live-layout.test.js`.

### 24.4 Every state to screenshot (light page, dark page, 360)
Joining · waiting room (both sides) · admitted · denied · alone · 2 · 3–6 · 7–25 · 25+ paged ·
screen shared by you / other / two people · board on · tablet joined · weak network self / other ·
reconnecting · mic/camera denied · device unplugged · "You're muted" · hand raised (queue n) ·
let speak · lecture prelive / live / ended (teacher and viewer) · host left (transfer) · removed ·
room full · room ended · PiP open · call pill · call pill expanded · incoming call (focused) ·
offline · captions on · recording · data saver on · audio only.

---

## 25. The tablet teaching board (`/live/d/<token>`) and the room whiteboard

- **Job**: let a teacher write on a tablet (iPad or Android) as if on paper, and show it live to the
  room — because tablet browsers cannot share their whole screen.
- **Today** (`pages/live/LiveDevicePage.tsx` `Device`, `WholeScreen`, `Msg`; `live/ui/Board.tsx`
  with `drawPaper`, `SIZES`, `ERASER`, tools `pen | marker | eraser | laser`; `live/ui/boardFiles.ts`;
  ink drawing from `pages/hand/ink.ts` `COLORS`, `drawStroke`; screenshots `d_tablet_board.png`,
  `l_tablet_board.png`, `p_tablet_board.png`):
  - two rows of chrome (~110 px): five separate bordered pills (tools, 6 saturated colours, 3 sizes,
    undo/redo/clear, two native `<select>`s for Grid and White board), then page nav, New page,
    Open PDF;
  - the canvas sits inside a rounded card with 36 px of frame each side;
  - selection shown three different ways (indigo outline, outline, colour ring);
  - header with a "Board / Camera" segmented control, a pink "Stop" pill and "Leave" — three styles;
  - laser glyph is the pointer arrow (reads as "select"); the laser is a fixed 700 ms tail
    (`Board.tsx` lines ~98–122) that erases marks while you are still pointing;
  - "Page 1 of 1" between faint chevrons, no thumbnails.
- **Principles** (Apple Pencil HIG https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble.md;
  Goodnotes 2025 floating-toolbar backlash
  https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/50550846--sep-2025-launch-new-toolbar-suggestions;
  Concepts edge-docked bar https://concepts.app/manual/yourworkspace): paper first; chrome thin and
  **docked to an edge**; everything moves away from the writing hand; the pencil marks the moment it
  touches; no mode switch before writing.
- **Target layout** (iPad landscape 1180×820 shown; right-handed default → rail on the left):

  ```
  ┌──┬──────────────────────────────────────────────────────────────────────────────┐
  │✎ │ Page 3 of 7 ▾                    ● Live · 34 watching   Board|Camera  Stop  ⌄ │ 44 (collapsible)
  │▭ ├──────────────────────────────────────────────────────────────────────────────┤
  │⌫ │                                                                              │
  │◉ │                                                                              │
  │──│                         paper, edge to edge                                  │
  │↶ │                                                                              │
  │↷ │                                                                              │
  │──│                                                                              │
  │● │                                                                              │
  └──┴──────────────────────────────────────────────────────────────────────────────┘
   56
  ```
  - **Paper**: edge to edge, no card frame, no radius. Light paper `#FFFFFF` (= `--surface-1`
    Paper); dark paper `#14161A` (`--surface-1` Ink night) with ink drawn in `#E8E9EC`. PDF and
    photo pages keep their own colours and ink is **not** adapted to dark mode on them (HIG).
    Background options: Blank · Grid (8 mm) · Lines (8 mm) · Dots (5 mm) — lines in `--hair`.
  - **Tool rail**: vertical, 56 wide, docked to the **non-writing edge** (Settings in the rail's
    `⋯`: "I write with my right / left hand"; remembered per device `ink.board.hand`), solid
    `--surface-1` + a 1 px `--hair` rule between rail and paper (a separating line, allowed), 44×44
    targets radius 8. Top to bottom: Pen, Highlighter, Eraser, Laser · rule · Undo, Redo · rule ·
    Colour well (a 20 px dot of the current colour inside a ring showing the size) · bottom: `⋯`
    (background, hand, clear page with Undo, export PDF, rail position).
    - Selected tool = inverted fill (`--primary` background, `--on-primary` glyph), the one way of
      showing selection everywhere on the board.
    - Laser glyph: our own 20 px glyph (a dot with a short tapering trail), added to the Nexora Line
      set (D21), not `MousePointer2`.
  - **Colour popover** (from the well, opens toward the paper, away from the hand): **Ink + 4 muted
    inks** only (D-rule from research 11 §4.11): Ink, Blue `#2855AD`/`#87B3F4` (the link pair),
    Red `#BA2840`/`#F16F7E` (err pair), Green `#14764A`/`#5ECA91` (ok pair), Amber `#976213`/`#EBB75B`
    (warn pair) — light/dark values from the token tables so contrast is already checked. Then 3
    sizes as dots-in-rings: 2, 4, 8 px base. Highlighter is the same 5 colours at 35% with
    `multiply` (light paper) / `screen` (dark paper). Today's purple, orange, teal and yellow are
    removed from the board picker (`ink.ts` `COLORS` stays for the handwriting pad until §26
    migrates it; then reduce it to these 5 and map old ids: orange→amber, purple→blue, teal→green,
    yellow→amber so saved strokes keep a colour).
  - **Top strip**: 44 tall, `--surface-1`, bottom hairline; collapses to 0 with the `⌄` chevron or a
    two-finger double tap; a 12 px grabber remains at the top edge to bring it back.
    Left: "Page 3 of 7 ▾" button → the **page strip**. Right: `● Live` + viewers count (when the
    room is live), `Board | Camera` segmented (`sc/toggle-group`), "Stop sharing" (`--err` **text**
    button), `⌄`. "Leave" lives in `⋯` (rare; avoids three button styles in one row).
  - **Page strip**: a bottom sheet (Base UI Drawer, 40% height) of thumbnails 120×90 with numbers,
    drag to reorder (keyboard: select + `⌥←/→`), long-press menu Duplicate / Delete (Undo) / Move,
    "+ New page", "Open PDF or photo" (`boardFiles.ts`), background choice for new pages.
  - Phone (rare): rail becomes a bottom bar of 5 tools (Pen, Highlighter, Eraser, Laser, Colour);
    Undo/Redo and pages in `⋯`.
- **Pen feel** (perfect-freehand 1.2.x, MIT, https://github.com/steveruizok/perfect-freehand):
  - options: `size = base × devicePixelScale`, `thinning 0.6`, `smoothing 0.5`, `streamline 0.45`,
    `simulatePressure: e.pointerType !== 'pen'` (real pressure for the Pencil),
    `start: { taper: 0 }`, `end: { taper: 12 }`; pressure guard: treat `pressure === 0` from a pen as
    0.5 (some browsers report 0 on the first event).
  - Live stroke drawn on a separate canvas created with `getContext('2d', { desynchronized: true })`
    (check `getContextAttributes().desynchronized`; no DOM above it), committed to the page bitmap
    on `pointerup` (https://developer.chrome.com/blog/desynchronized).
  - `getCoalescedEvents()` for every point (exists) **plus** `getPredictedEvents()` drawn on the live
    canvas only, never committed (https://wicg.github.io/ink-enhancement).
  - Canvas `touch-action: none`; handle `pointercancel` by committing the stroke so far.
- **Palm rejection**: keep `penSeen`: once a `pen` pointer is seen, `touch` never draws; while a pen
  is down ignore every touch. Two-finger pan and pinch-zoom (0.5–4×) always allowed; three-finger
  tap = undo (HIG). If pointer events stop arriving mid-stroke on iPad (Scribble swallowing them),
  show once: "Turn off Scribble in Settings › Apple Pencil for smoother writing"
  (https://developer.apple.com/forums/thread/662874).
- **Eraser**: stroke eraser by default (whole stroke, `eraseFrom` exists in `ink.ts`); press and hold
  the eraser button for the pixel eraser; double-tap on the Pencil is not exposed on the web, so the
  rail button is the only switch.
- **Laser — tldraw's published behaviour, our own code** (https://tldraw.dev/blog/redesigning-lasers;
  the idea is used, no tldraw code — its licence is not free, D33):
  1. While the laser is held or moving, its strokes **stay**; lifting the pen ends a stroke but not
     the session.
  2. After **1.2 s** with no laser input, the **whole session fades together** over 500 ms on an
     ease-in curve (removal rate set so every session takes the same time).
  3. Esc, switching tool, or a page change clears at once.
  4. Drawn as a perfect-freehand outline (`size 6`, `thinning 0.3`, `streamline 0.42`) in `--err`
     dark value `#F16F7E` at 90% with a 2 px white halo (`#FFFFFF` 80%) so it reads on any page,
     including PDFs. Option in `⋯`: "Laser tail: Trail / Dot only".
  5. Laser points are sent to viewers as ephemeral events (not stored, not in undo).
  - Replace `laser.current.filter((p) => now - p.t < 700)` with a `LaserSession { strokes, lastInputAt }`
    in a new `live/ui/laser.ts`; unit-test the fade timing (`tests/board-laser.test.js`: strokes
    persist while input continues for 5 s; all fade between 1.2 and 1.7 s after the last input; Esc
    clears at once).
- **PDF and photo pages** (memory caps; iOS Safari caps one canvas at 16,777,216 px and total canvas
  memory; https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/):
  - pdf.js loaded only when a PDF is opened (exists); render each page at `scale = min(devicePixelRatio, 2)`
    and **cap the canvas at 16,000,000 px** (reduce scale until under);
  - keep bitmaps only for the current page ±1; others stored as the PDF page index and re-rendered on
    demand; free with `canvas.width = 0` when evicted;
  - a "Rendering page…" muted line while a page renders (>150 ms);
  - photos downscaled to 2,400 px on the long edge before becoming a page;
  - files stay on the device (existing rule); only the rendered page image is sent to viewers.
- **States**: connecting ("Joining the lecture…" + the mark loader, D20 boot moment), joined (toast
  "Your board is live — students see it"), not live yet ("Students see the board when you go live"),
  reconnecting (a `--warn` strip with icon + "Reconnecting… your writing is kept" under the top
  strip), ended ("The class ended" + Close), token expired ("This link has expired. Scan the QR
  again from your computer."), not a tablet (laptop opening the link: `WholeScreen` share path kept,
  restyled), Scribble warning (once), PDF too large ("This PDF is too big for the tablet's memory ·
  Open fewer pages").
- **Features**: keyboard (with a hardware keyboard): `P` pen, `H` highlighter, `E` eraser, `L` laser,
  `⌘Z`/`⇧⌘Z`, `[`/`]` page, `N` new page; export all pages to PDF (`⋯`); undo history per page
  (limit 200 steps); remembered tool, colour, size and background per device; page title inline edit
  in the strip; drag a PDF onto the board on a laptop.
- **Motion**: rail selection 110 ms fill; strip collapse 220 ms; page strip sheet 400 ms
  `--ease-sheet`; page change instant (writing tools must never wait). Reduced: all instant; laser
  fade becomes a 120 ms fade after the 1.2 s wait.
- **Accessibility**: rail `role="toolbar" aria-orientation="vertical"` with arrow-key roving focus;
  tool buttons `aria-pressed`; colour buttons named "Blue ink"; size buttons "Medium size"; the
  canvas `role="img"` with `aria-label="Board page 3 of 7"`; page strip thumbnails are buttons
  "Page 3"; reorder announced ("Page 3 moved to position 1").
- **Room whiteboard (desktop, in a room)**: the same `BoardInk` component in the presentation area,
  rail on the left, plus Shapes (line, arrow, rectangle, ellipse) and Text later. If a full infinite
  board is ever wanted, embed Excalidraw 0.18.1 (MIT) themed with the tokens — never tldraw.
- **Data and API**: `GET /api/live/device/:token`, `POST /api/live/rooms/:code/device`, socket
  board events in `live/session.ts`. Nothing new on the server except the ephemeral laser event
  (rate-limited in `signal.js`, covered in `tests/live-captions-budget.test.js` style:
  `tests/live-board-events.test.js`).
- **Build steps**:
  1. `live/ui/laser.ts` + `tests/board-laser.test.js`.
  2. `live/ui/BoardInk.tsx` (rail, strip, page strip, colour popover) reusing `drawPaper`,
     `drawStroke`, `boardFiles.ts`; `live/ui/board-ink.css`.
  3. `live/ui/inkLive.ts`: desynchronized live canvas + predicted events.
  4. `live/ui/pdfPages.ts`: render caps and eviction.
  5. `pages/live/LiveDeviceInk.tsx` (header strip + states); switch in `LiveDevicePage.tsx`.
  6. Add the laser glyph to the Nexora Line icon set (phase 1/2 owner) or as an inline SVG in
     `components/icon/` with the same 1.5 stroke.
- **Done when**: [ ] chrome ≤ 44 px top + 56 px rail · [ ] paper edge to edge · [ ] 5 colours only ·
  [ ] no native `<select>` · [ ] `tests/board-laser.test.js` and `tests/live-board-events.test.js`
  pass · [ ] a 60-page PDF opens on an iPad without blank pages (manual, noted with a photo in the PR)
  · [ ] palm resting while writing draws nothing (manual) · [ ] axe 0 · [ ] screenshots
  d/l/p and a 1180×820 tablet profile.

---

## 26. Handwriting pad (`/pad/<token>`)

- **Job**: write a solution to a GATE question on a tablet; it lands under the question on the
  computer.
- **Today** (`pages/hand/PadPage.tsx` 1,268 lines with `TOOLS`, `ToolIcon`, `PaperIcon`,
  `MAX_PAGES = 12`, lasso/move/scale; `pages/hand/ink.ts`; `pages/hand/hand.css`): own chrome,
  saturated colours, its own top toolbar.
- **Target**: the **same chrome as the board** (§25) so a student who learned one knows the other:
  left/right rail (Pen, Highlighter, Eraser, Lasso, · Undo, Redo, · Colour well, `⋯`), the question
  drawn at the top of page 1 (`drawQuestion`, keep), top strip: "GATE 2024 · Q12" · "Page 1 of 3 ▾"
  · **"Send to computer"** (the one primary, ink) · `⌄`. Pages stack vertically and scroll (a
  notebook), max 12 (keep `MAX_PAGES`).
  - Lasso: select strokes → a small floating menu above the selection (Move, Resize handles, Delete,
    Change colour) — `--surface-3`, radius 12, 44 px items.
  - Dark paper and light paper follow the device's mode at open; the pad never forces a theme.
- **States**: device not signed in (correct, token-based), token expired (12 h) → "This link has
  expired. Make a new one from the question on your computer."; sending (progress line under the
  strip; strokes stay editable); sent ("Sent ✓ · It's under the question on your computer" + "Write
  another"); offline (draft kept per page in `localStorage`, `draftKey` exists; "Will send when
  online"); computer closed (still accepted: it appears next time).
- **Accessibility**: same as §25; "Send to computer" announces result.
- **Data and API**: `GET /api/hand/links/:token`, `GET /api/hand/device/:token`,
  `PUT /api/hand/device/:token/preview`, `POST /api/hand/device/:token`. Nothing new.
- **Build steps**: extract the rail, colour popover and page strip from §25 into
  `components/ink-board/` (`ToolRail.tsx`, `ColourPopover.tsx`, `PageStrip.tsx`) so the board and
  the pad share them; `pages/hand/PadPageInk.tsx`; migrate `ink.ts` `COLORS` to the five inks with
  the id map in §25.
- **Done when**: [ ] same rail as the board · [ ] old drafts with removed colours still render
  (test `tests/ink-colour-map.test.js` on the map function) · [ ] axe 0 · [ ] d/l/p and tablet.

## 27. Snap (`/snap/<token>`)

- **Job**: photograph a notebook page with a phone and send it as a solution.
- **Today** (`pages/hand/SnapPage.tsx`, `MAX = 8` photos): basic camera page.
- **Target**: camera full-bleed on `--stage` (it is media); one 64 px round shutter (full radius is
  allowed: it is the camera's shutter, an object, not a button style — keep it a plain white ring
  `--lv-ink` 3 px with a white disc) at the bottom centre; left: last photo thumbnail with count
  "3/8"; right: flip camera. After a shot: **crop** step with 4 corner handles (44 px targets) and
  auto-straighten (perspective from the corners), "Retake" / "Use photo". Then a review strip of
  thumbnails with reorder and delete, and the primary "Send 3 photos". Permission denied: steps to
  allow camera + "Upload from gallery" (`<input type="file" accept="image/*" capture>`).
- **Data and API**: same device endpoints as §26.
- **Build steps**: `pages/hand/SnapPageInk.tsx`, `pages/hand/crop.ts` (pure perspective maths,
  tested in `tests/snap-crop.test.js`).
- **Done when**: [ ] crop + straighten works on a test image · [ ] axe 0 · [ ] p screenshots.

## 28. iPad Notes flow (`/notes-setup`) and the QR hand-off

- **Job**: connect Apple Notes (via a Shortcut) once, and hand a question to a tablet or phone by QR.
- **Today**: `pages/hand/NotesSetupPage.tsx` (`ICLOUD_SHORTCUT`, `readKey`); the QR hand-off card in
  `components/hand/HandSolutions.tsx` + `components/hand/qrCard.ts` (`hand-panel.css` 1,229 lines).
- **Target**:
  - Notes setup: shell A 640. Header "Write in Apple Notes". A 3-step vertical stepper: numbers in 24
    px circles (`--surface-2`, `--text`), done = check glyph in `--ok` + the word "Done". Steps:
    1 "Add the NexoraGuru Shortcut" (button opens the iCloud link from Admin → Site), 2 "Copy your
    personal key" (`POST /api/hand/notes/key`; key shown once, last four after; Copy button; "Make a
    new key" danger text → `DELETE /api/hand/notes/key`), 3 "Share a Notes page to NexoraGuru"
    (one still of the share sheet — a real screenshot, captioned "Fig. 1"). No illustrations.
  - QR hand-off (under a GATE question, "Write by hand ▾": Tablet · Phone camera · Upload · iPad
    Notes): a popover 360 with the QR 200 px **black on white**, one line "Scan with your tablet",
    Copy link, and live status text ("Waiting for your tablet…" → "Connected ✓" `--ok` + word →
    "2 pages received"). The handwritten solutions list under the question uses R1-style rows with
    the page thumbnails; shared ones are shown to others only after they answer, most helpful first
    (existing rule).
- **Data and API**: `POST /api/hand/links`, `GET /api/hand/links/:token/preview`,
  `GET /api/hand/notes/shortcut`, `GET /api/hand/notes`, solutions CRUD and votes. Nothing new.
- **Build steps**: `pages/hand/NotesSetupInk.tsx`, `components/hand/HandSolutionsInk.tsx`,
  `components/hand/QrHandoff.tsx`.
- **Done when**: [ ] QR black on white in dark · [ ] stepper keyboard accessible (`<ol>`, each step a
  `<li>` with `aria-current="step"`) · [ ] axe 0 · [ ] d/l/p.

---

## 29. Video explanations — recorder (studio)

- **Job**: record a short explanation (camera, screen, screen + face, board + face, upload, or from
  an iPad), trim it, mark chapters, and upload it.
- **Today** (`explain/Studio.tsx` with `SOURCES` (`screen+camera`, `screen`, `board`, `camera`,
  `tablet`), `TrimBar`; `explain/recorder.ts` (`MAX_MS` 20 min, `drawBubble`, `mix`,
  `grabPoster`, `workerTicker`); `explain/TabletLink.tsx`; `explain/explain.css` 1,199 lines;
  `pages/explain/ExplainPadPage.tsx` for `/explain/pad/<token>`): source cards with icons and
  paragraphs; its own visual language.
- **Target** (Loom https://support.atlassian.com/loom/docs/use-looms-keyboard-shortcuts/; Tella
  layouts https://www.tella.com/help/editing/use-layouts; Descript recorder
  https://help.descript.com/record/screen-recorder; Screen Studio presentation polish
  https://screen.studio/):
  - Opens as a side sheet (shell C, 480 wide on desktop; full screen on phone) from a question,
    lesson or a heading's "Explain" mark (`SectionExplain.tsx`).

  ```
  Explain: Binary search · Invariants                                        ✕
  Camera | Screen | Screen + face | Board + face | Upload | iPad
  ┌ preview 432×243 (--stage, radius 8) ─────────────────────────┐
  │                                                     ( face ) │  ← bubble S/M/L, drag to a corner
  └──────────────────────────────────────────────────────────────┘
  Mic: MacBook mic ▾   ▁▂▃▅▂ level     Camera: FaceTime HD ▾
  Layout: Bubble | Side by side
  [ ● Record ]                                     Max 20 minutes
  ```
  - Source picker: `sc/toggle-group` of text labels (no icon cards); unavailable sources hidden with a
    one-line reason in a `⋯` note (e.g. screen on iPad).
  - Face bubble: a **circle** (it is a person's face — full radius is allowed for avatars/people,
    D15), sizes S 120 / M 160 / L 220, drag to any corner (snaps), remembered. Layout for screen +
    face: Bubble or Side by side (Tella).
  - Countdown 3-2-1: Inter `tnum` 96 px centred on the preview, one per second with a 150 ms fade;
    `Space` skips; reduced motion: the numbers change with no fade.
  - **Recording pill** (bottom centre of the preview or viewport when screen recording, 44 tall,
    radius 12, `#14161A`): `--err` 8 px dot + "Recording" + `tnum` elapsed · Pause (`⌥⇧P`) · Restart
    (`⌥⇧R`, confirm inline) · Stop (ink button) · Discard (text). Hides after 3 s idle except the
    dot and time (Riverside Focus). 1 minute before `MAX_MS`: "1 minute left" in `--warn` + word.
  - **Review and trim**: preview on top; filmstrip timeline under it (thumbnails every N s from
    `grabPoster`), two trim handles (12×44, radius 4, `--text`), cut parts at 40% opacity, playhead
    1.5 px `--link`; chapters: press `M` at the playhead or "Add chapter" → a tick on the timeline +
    a row in a list (time `tnum` + title field). Rules enforced with inline messages (YouTube
    https://support.google.com/youtube/answer/9884579): first chapter at 0:00, each ≥ 10 s, at least
    3 for chapter segments to show on the player bar.
  - Title field + "Upload" (primary). Upload in resumable pieces (exists) with a progress line and
    "You can keep browsing — we'll tell you when it's up" (toast on done, D36 allows it).
  - Presentation polish (numbers the player honours, no re-encode — AGENTS rule): for screen
    recordings, "Show with padding" on/off → the player insets the video 24 px on `--stage` with radius 8.
- **iPad explain pad** (`/explain/pad/<token>`, `pages/explain/ExplainPadPage.tsx`): same board
  chrome as §25 (shared `components/ink-board/`), plus the record pill at the top centre and a face
  bubble option; or "Pick a Screen Recording" from the iPad's files. The computer's studio shows
  "Your iPad is recording…" and picks up the upload by itself (existing).
- **States**: permission denied (camera / mic / screen, per browser steps), no mic signal ("We can't
  hear you"), screen share ended by the browser bar (recording stops → review), tab hidden while
  recording camera-only (keeps recording; warning once), upload failed (resumes; "Retry"), quota
  reached (`EXPLAIN_USER_MB` / `EXPLAIN_MAX_MB` → "Your video is over N MB. Trim it or record
  again." — read the real numbers from the API, never hard-code), offline during upload (pauses,
  resumes), browser can't record screen (`canRecordScreen()` false → those sources hidden).
- **Accessibility**: source picker `role="radiogroup"`; record button names change ("Start
  recording", "Stop recording"); countdown announced once ("Recording in 3 seconds"); timeline
  handles are sliders (`role="slider"`, arrow keys move 1 s, `⇧` 10 s, `aria-valuetext="1:24"`).
- **Data and API**: `POST /api/explain/videos`, `PUT /api/explain/videos/:id/data`,
  `POST /api/explain/videos/:id/finish`, `PATCH /api/explain/videos/:id` (trim, chapters, title),
  `POST /api/explain/links`, device endpoints. **New**: server-side chapter validation on PATCH
  (first at 0, ≥10 s apart, inside trim) with test `tests/explain-chapters.test.js`; a
  `padding` boolean on the video (presentation only).
- **Build steps**: `explain/StudioInk.tsx`, `explain/RecordPill.tsx`, `explain/Timeline.tsx`,
  `explain/FaceBubble.tsx` (shares `drawBubble`), `pages/explain/ExplainPadInk.tsx`; keep
  `recorder.ts` unchanged except the bubble size presets.
- **Done when**: [ ] each source records in Chrome; Safari limits documented in the PR ·
  [ ] `tests/explain-chapters.test.js` passes · [ ] keyboard trim with sliders · [ ] axe 0 ·
  [ ] d/l/p of picker, countdown, pill, review.

## 30. Video explanations — player and lists

- **Job**: watch an explanation with chapters, at your speed, and mark it helpful.
- **Today** (`explain/Player.tsx` with `SPEEDS` 0.75–2, chapters on the bar, PiP, keys `<`/`>`;
  `ChapterList`; `explain/ExplainVideos.tsx`, `MyVideos.tsx`).
- **Target**: rebuild the chrome on **Video.js 10** (Apache-2.0,
  https://videojs.org/blog/videojs-v10-beta-hello-world-again) using its **Minimal** skin added as
  editable files, restyled with the tokens. Before adopting, verify chapter markers and hover
  thumbnails work in v10 (research 11 marks this unverified); if not, use **media-chrome** 4.x (MIT,
  `media-chapters` via `addChapters`, storyboard VTT) with the same visual spec. Keep the trim
  honouring logic from `Player.tsx` (start/end offsets; nothing is re-encoded).

  ```
  ┌ --stage, radius 8 ───────────────────────────────────────────────┐
  │                                                                   │
  │                         video                                     │
  │ ─────── ─────────── ────────────────────── ──────  (chapters,     │
  │ ▶  ⟲10 ⟳10  1:24 / 6:10   Invariants        1×  CC  ⧉  ⛶         │  2 px gaps)
  └───────────────────────────────────────────────────────────────────┘
  Chapters                       Asha Rao · 3 days ago
  0:00  The problem               Helpful 12   Report
  1:10  Invariants  ●
  3:40  Off-by-one traps
  ```
  - Controls over a **solid** `rgb(11 12 15 / .72)` bar strip at the bottom (no gradient scrim — D14
    bans gradients; a flat 72% `--stage` strip 48 tall is the replacement), white glyphs
    (`--lv-ink`), shown on hover/focus/pause, hidden after 2 s of play with no pointer movement.
  - Progress: 2 px line growing to 4 px on hover, chapter segments with 2 px gaps; hover shows a
    tooltip with chapter title + time (+ storyboard thumbnail when generated); played part `--lv-ink`,
    buffered 40%, rest 20%.
  - Left: Play, −10 s, +10 s, time `tnum`; centre: current chapter title; right: Speed (0.75–2×,
    `sc/dropdown-menu`), Captions (when a track exists), PiP, Full screen.
  - Under the video (page surface): chapter list (current one marked by the stop dot — "this step"),
    author, date, **Helpful** (toggle, count) and **Report** as quiet text buttons (three reports hide
    it — existing rule).
- **Keys**: Space/K play, J/L ∓10 s, ←/→ ∓5 s, `,`/`.` frame when paused, `<`/`>` speed, 0–9 jump
  to tenths, M mute, C captions, F full screen, I PiP. `?t=95` deep link starts there; "Copy link at
  current time" in `⋯`.
- **Lists** (`ExplainVideos.tsx`, under questions, lessons and headings): R1-like rows with a 96×54
  poster (radius 4), title, author, duration `tnum`, helpful count; "Record yours" secondary. On a
  question, videos wait until it has been tried (existing rule) — show "Try the question to see 3
  explanations".
- **States**: loading (poster with a still frame, no spinner until 300 ms), error ("This video
  couldn't play · Try again"), processing (just uploaded: "Getting it ready…"), hidden by reports
  (author sees "Hidden after reports"), not tried yet (above), empty ("No explanations yet. Be the
  first." + "Record").
- **Accessibility**: Video.js controls have names; the progress bar is a slider with chapter
  `aria-valuetext` ("1:24, Invariants"); captions toggle `aria-pressed`; chapters list is a list of
  buttons.
- **Data and API**: `GET /api/explain/videos`, `GET /api/explain/videos/:id`,
  `GET /api/explain/media/:file`, `PUT/DELETE /api/explain/videos/:id/vote`,
  `POST /api/explain/videos/:id/view`, `/report`. Nothing new.
- **Build steps**: 1. `cd client && npm i @videojs/react@<exact 10.x>` (pin; record the version and
  licence in the PR); add the Minimal skin files with the shadcn CLI as Video.js documents into
  `explain/player-skin/`. 2. `explain/PlayerInk.tsx`. 3. `explain/ExplainVideosInk.tsx`.
- **Done when**: [ ] chapters with gaps and hover titles · [ ] trim honoured · [ ] all keys ·
  [ ] no gradient · [ ] axe 0 · [ ] d/l/p.

---

## 31. Guru in the page — the "Stuck?" strip (problems, GATE questions, lessons)

- **Job**: give a hint at the moment a student is stuck, inside the question, climbing a ladder of
  six — never the answer while it is unsolved.
- **Today**: hints live only in the floating AI panel and the voice pill; the ladder (1–6) and the
  Leak Guard exist on the server (`src/voice/guru.js`, `POST /api/voice/guru`, replies
  `{ say, step, source }` where `source` is `rule`, `guard`, a provider label, `verified` or `none`)
  but students cannot see where they are on the ladder.
- **Why** (Khanmigo was ignored when it only withheld answers; Khan Academy built it into the
  exercise and made it appear after a wrong answer —
  https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either,
  https://blog.khanacademy.org/how-we-built-ai-tutoring-tools; ChatGPT Study mode
  https://openai.com/index/chatgpt-study-mode/; Gemini Guided Learning
  https://blog.google/outreach-initiatives/education/guided-learning/).
- **Target layout**: a strip directly under the question statement (GATE practice, Solve statement
  pane, lesson check questions), full width of that column, 44 tall collapsed:

  ```
  Stuck?   ▮▮▮▯▯▯  Hint 3 of 6                         [ Next hint ]   Ask Guru
  ─────────────────────────────────────────────────────────────────────────────
  Hint 1 · Read the constraint again
    n can be 10^5, so an O(n²) scan is too slow.
  Hint 2 · Pick the structure
    What lets you answer "have I seen x before?" in O(1)?
  Hint 3 · Shape of the loop                                            ● ← the stop: this step
    Walk once; before storing a, check for target − a.
  ```
  - The meter: 6 segments 16×4, gap 2, radius 1, filled `--text`, empty `--surface-2`; the current
    rung ends with the 6 px stop dot (D3: "this step").
  - Hints appear inline as plain prose blocks (`--t-ui`, Newsreader only inside lessons, Inter
    elsewhere) with a rung label `--t-sm` 600 ("Hint 3 · Shape of the loop"). Collapsible; the strip
    remembers open/closed per question.
  - "Next hint" is a secondary button (the page's primary is Submit/Run); "Ask Guru" opens §32 with
    the question attached.
  - **After a wrong submit or wrong answer**, the strip opens itself **once** with a line "Want to find
    the mistake together?" + "Yes, give a hint" / "No thanks" (dismissal remembered for that question).
  - **Exam console and tests**: the strip is absent; nothing hints in a test.
- **Leak-guard refusal state** (`source: 'guard'`; research 16 §11, https://antipattern.vercel.app/patterns/no-refusal-state,
  https://blog.logrocket.com/ux-design/designing-ai-rejections/): a normal hint block, no red, no
  warning icon: "I won't give the option letter while it's unsolved. Here's the next step instead:" +
  the next hint + "Next hint". If the guard fired mid-stream, the partial text is **replaced**, not appended.
- **Source labels** at the end of each hint, `--t-cap` `--text-3`:
  - `verified` → "From the verified solution";
  - lesson-backed → citation chips (§32.3);
  - no source → "Not from a NexoraGuru lesson" (make missing citations explicit, Shape of AI
    https://shapeof.ai/patterns/citations);
  - `rule` → no label.
- **States**: loading next hint ("Thinking…" in `--text-3` with a 1.2 s opacity pulse 60%→100%; no
  gradient shimmer, D14; reduced motion: static text); all free providers
  down → the server already falls back to verified content or "I can't help with this one right now";
  show that sentence with "Try again in a few minutes"; daily share used ("You've used today's Guru
  time. It resets at midnight."); solved (strip collapses to "Solved · See the editorial");
  offline (strip hidden; "Hints need a connection" on press).
- **Accessibility**: strip is a `<section aria-label="Hints">`; the meter `role="meter"`
  `aria-valuemin=0 aria-valuemax=6 aria-valuenow=3` named "Hints used"; each new hint is announced
  politely; keys: `⌥H` next hint, `⌥G` Ask Guru (registered as voice actions: "hint do", "next hint").
- **Data and API**: `POST /api/voice/guru` with typed text (`mode: 'hint'`) already returns
  `{ say, step, source }`. **New**:
  - `POST /api/voice/guru` accepts `{ mode: 'hint', target: { kind, id } }` with no text, meaning
    "next rung", and returns `{ say, step, source, title, cites: [{ subject, lesson, heading, quote }] }`;
  - a rung **title** per step (short, from `docs/voice/GURU_SPEC.md` ladder names);
  - `GET /api/voice/guru/ladder?kind=&id=` returns the hints already given today (`voice_hint_log`
    exists) so the strip restores after reload;
  - `cites` come from the lesson index (`lib/lessonSearch.ts` data on the server side or the notes
    bank `src/gate/notes-bank.js` related-lesson lookup) — only NexoraGuru lessons, never the open web.
  - Tests: extend `tests/voice-guru.test.js`: hint mode without text climbs one rung; guard replaces
    leaked text and sets `source: 'guard'`; no hints during a live exam; `cites` only point to real
    lessons (each `subject/lesson#heading` exists in `content/`); ladder GET returns today's rungs only.
  - Keep `tests/voice-zero-spend.test.js` green (no paid host).
- **Build steps**: 1. server changes + tests. 2. `components/guru/HintStrip.tsx` (+ `guru.css`),
  `components/guru/HintMeter.tsx`. 3. Mount in GATE practice (`pages/gate/…` question view), Solve
  statement pane (`components/solve/`), and lesson check questions (`components/reader/`), each behind
  `useInk()`. 4. Wrong-answer hook: the existing verdict/answer events call `hintStrip.offer()`.
- **Done when**: [ ] meter shows the rung; stop on the current rung · [ ] guard state reads as help,
  not an error · [ ] absent in the exam console (test asserts the component is not mounted under
  `examActive`) · [ ] tests above pass · [ ] axe 0 · [ ] d/l/p on GATE practice and Solve.

## 32. Guru panel (`⌘J`, the top bar's "Ask")

- **Job**: ask anything about the page you're on, or anything you're learning; get a short, cited answer.
- **Today** (`components/layout/AgentPanel.tsx`, `components/agent/AgentThread.tsx`,
  `components/ai/*` (`AiMarkdown.tsx`, `TypingIndicator.tsx`, `CopyButton.tsx`, `ai.css`);
  `d/l/p_overlay_ai.png`): a floating box "NexoraGuru AI" with a sparkle tile, a mono "Viewing: Hub"
  chip, +, dock, minimise, close; a centred sparkle tile + "How can I help?"; three boxed suggestion
  rows with chat icons; a framed textarea with a blue glow ring; a separate send tile; a footer of
  keyboard hints. A second floating sparkle button on every page covers content (removed in phase 3, D24).
- **Target**: shell C (docked 400 on ≥1280, floating card on 1024–1279, Drawer on phone).

  ```
  ┌ Guru ─────────────────── On: Two Sum · Hint 2 of 6  ◉  ＋  ⋯  ✕ ┐ 48
  │                                                                │
  │                       ┌──────────────────────────────┐         │
  │                       │ why does a hash map work here│ (you)   │
  │                       └──────────────────────────────┘         │
  │ Because each lookup is O(1) on average, one pass is enough.    │
  │ [Hashing · Load factor]  ← citation chip                       │
  │ From 2 lessons · (◇)(◇)                                         │
  │ ⧉  ↻  👍  👎                                                    │
  │                                                                │
  │ ┌────────────────────────────────────────────────────────────┐ │
  │ │ Ask about this page…                          ⊕   🎤   ➤  │ │
  │ └────────────────────────────────────────────────────────────┘ │
  └────────────────────────────────────────────────────────────────┘
  ```
- **Parts**:
  - Header 48: "Guru" (`--t-ui` 600; no "NexoraGuru AI", no sparkle); context as plain text
    `--t-sm` `--text-2` "On: Two Sum · Hint 2 of 6" (Inter, not mono) with an eye toggle (share this
    page or not, `aria-pressed`); New chat (`＋`, `⌘⇧O`); `⋯` (Dock / Float, History, Settings → Voice);
    close.
  - Empty state: one line "Ask about this page, or anything you're learning." + up to 3 suggestions as
    **plain text rows** (no boxes, no icons) from `chipsFor` (`lib/pageContext`) + one muted line "Guru
    can be wrong." (only here).
  - Messages (prompt-kit `message`, `chat-container`; streamdown for streaming markdown; Shiki Nexora
    Ink; KaTeX): **user** = right-aligned `--surface-2` bubble radius 12; **Guru** = full-width prose,
    no bubble. Thinking: static "Thinking…" with the 1.2 s opacity pulse (prompt-kit `loader`
    restyled; **no** shimmer gradient — D14). Collapsible "Reasoning" only if the server sends it.
  - **Hint replies** carry the rung label at the top ("Hint 3 of 6 · Shape of the loop") and end with
    "Next hint" · "I've got it" (quiet buttons); they update the in-page strip (§31) — one ladder.
  - **Leak-guard refusal**: as §31 (designed state, no red).
  - Message actions under Guru replies (on hover / focus; always visible on touch): Copy, Retry,
    Helpful, Not helpful → chips "Wrong", "Too long", "Gave away the answer", "Didn't help"
    (Perplexity feedback, https://ai-design-patterns.pages.dev/teardowns/perplexity/citations).
  - Composer (prompt-kit `prompt-input`): one field radius 12, `--surface-2`, 16 px text (no iOS zoom),
    attach (image / code), mic (§33.3), send = 32×32 radius 8 `--primary` when there is text. No
    footer legend; shortcuts live in tooltips and ⌘K. Enter sends, Shift+Enter new line.
- **32.3 Citations to our lessons (three layers)** (Perplexity teardown above; Shape of AI):
  1. Inline chip after the sentence: lesson name ("Hashing · Load factor"), radius 4, `--surface-2`,
     `--t-cap`; "+1" when two lessons back it.
  2. Hover/tap card (Base UI Preview Card, 500 ms): lesson title, section heading, a two-line quote
     of the passage, "Open at this section" → `subjectHref(...)` + `#heading`.
  3. Footer row "From 3 lessons" with up to 3 subject glyphs → expands a list in the panel.
  - No source → muted line "Not from a NexoraGuru lesson". Verified solution → "From the verified solution".
- **States**: page not shared (header text "Page not shared"); exam lock ("Guru is off during the
  test." with a lock glyph; composer disabled with that sentence as its placeholder — existing
  `examActive`); unavailable (all free providers down: "Guru is resting. Try again in a few minutes."
  + the verified-solution fallback where it exists); rate limited (daily share used); on-device mode
  (a muted "On this device" label in the header when `voice/brain` runs locally; server decides per
  turn with `/api/voice/guru/plan`); long answer (stick-to-bottom; "↓" button); error mid-stream
  ("Stopped · Retry", keeps the partial text greyed); offline ("Guru needs a connection").
- **Features**: `⌘J` toggle; `Esc` closes (floating) or returns focus to the page (docked); history
  of conversations (`GET /api/agent/conversations`), delete (Undo); "Ask about selection" from
  `components/agent/SelectionAsk.tsx` (select text → "Ask Guru" chip); remembered dock/float and
  width (resizable 360–560); deep link `?guru=1` opens it; copy answer as Markdown.
- **Motion**: panel 220 ms slide 16 px + fade; message appear 150 ms fade; streaming text appears
  without per-word animation (streamdown renders stable chunks). Reduced: fades only.
- **Accessibility**: `role="complementary"` (docked) / non-modal `role="dialog"` (floating) named
  "Guru"; the message list `role="log"`, new Guru message announced when complete (not per token);
  citation chips are links with full names ("Lesson: Hashing, section Load factor"); feedback
  buttons `aria-pressed`.
- **Data and API**: `POST /api/agent/chat`, `GET/DELETE /api/agent/conversations(/:id)`,
  `GET /api/agent/status` (existing); hint mode through `POST /api/voice/guru` (§31). **New**:
  `cites` in agent chat replies too (same lesson lookup), test `tests/agent-cites.test.js` (cites
  point to real lessons; no external URLs).
- **Build steps**: 1. Import prompt-kit parts not yet in `components/sc`: `npx shadcn@latest add
  "https://prompt-kit.com/c/message.json" "https://prompt-kit.com/c/feedback-bar.json"
  "https://prompt-kit.com/c/scroll-button.json" "https://prompt-kit.com/c/source.json"` through the
  repo importer; restyle. 2. `npm i streamdown@2.8.3 --prefix client` (Apache-2.0). 3.
  `components/guru/GuruPanel.tsx`, `GuruMessage.tsx`, `CitationChip.tsx`, `GuruComposer.tsx`;
  replace `AgentPanel.tsx` behind `useInk()`. 4. Rename every visible "NexoraGuru AI" to "Guru".
- **Done when**: [ ] no sparkle, no glow ring, no legend footer · [ ] citations open the exact section ·
  [ ] exam lock state screenshot · [ ] `tests/agent-cites.test.js` · [ ] axe 0 · [ ] d/l/p.

## 33. Voice: the mic pill and listening states

- **Job**: talk to the site — commands, scene control, code edits, questions — with one calm control.
- **Today** (`voice/VoiceButton.tsx` with 12 phases — idle, listening, done, scene, code, thinking,
  guru, choose, confirm, check, miss, error — shown in `Pill`, `HeardCaption`, `ConsentSheet`;
  `voice/voice.css`; `voice/SpeakingChip.tsx`).
- **Target — one control, four looks, the rest is content** (Gemini Live pill
  https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/; Wispr Flow bar
  https://docs.wisprflow.ai/faqs/curious-questions; ChatGPT voice inline
  https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/):

  | Phase | Mic button in the top bar | Result card under the top bar (360, `--surface-3`, radius 12) |
  |---|---|---|
  | idle | 32×32 ghost, mic glyph | hidden |
  | listening | widens to 96×32 **radius 8** (no pill radius, D15): 5 level bars (2 px wide, 3 px gap, heights from the real input level, 30 fps, `--text`) + stop square | live transcript in `--text`, newest word at full opacity, earlier ones `--text-2`; placeholder "Listening…" |
  | thinking / guru thinking | bars hold still at mid height, opacity pulse 1.2 s | "You said: …" + "Working…" |
  | done / scene / code | back to mic | the result line ("Went to question 12", "Swapped at step 4", "Renamed i to j") + **Undo** when reversible; hides after 3 s (the result is the success state) |
  | guru | back to mic; while Guru speaks, the 5 bars show her level on the button | Guru's answer as text with the rung label ("Hint 2"); Stop speaking |
  | choose / check | back to mic | 2–3 options as rows with keys `1 2 3`; "Which one?" |
  | confirm | back to mic | "Submit your code?" + "Yes, submit" (ink) / "Cancel"; spoken "yes" works |
  | miss | back to mic | "Didn't catch a command." + "Ask Guru instead" |
  | error | mic with a small slash | plain text: "Microphone is blocked. Allow it in the address bar." / "No speech heard." + "Try again" |
- **33.3 Listening inside a composer** (Guru panel, Messages, Feed composer): the field itself becomes
  the listening state — the 5 bars sit at its left inside the field, the transcript streams into the
  field as normal text, and Stop replaces Send; tap Stop or pause 1.5 s to end. The user edits the text
  before sending (never auto-send).
- **Exam console mic** (`VoiceButton layer="top"`): same button and card; result lines in the exam's
  language ("Option B selected", "Answer set to −2.5", "Marked for review"); never Guru phases.
- **Sounds**: a soft on tick and off tick (Web Audio, 40 ms, −24 dBFS); off when the device is muted;
  setting in Settings → Voice.
- **Reduced motion**: no bars; a static dot + "Listening".
- **Accessibility**: button `aria-pressed` and name "Voice commands (Alt+M)"; the card is
  `role="status"` for results and `role="alertdialog"` for confirm; transcript `aria-live="polite"`
  only for final results; keys `1–3` in choose, `Enter`/`Esc` in confirm. Every control's accessible
  name contains its visible text (`npm run voice:names` must pass).
- **Data and API**: existing (`/api/voice/guru`, `/api/voice/guru/plan`, the STT chain). Nothing new.
- **Build steps**: `voice/VoiceButtonInk.tsx` (keeps the phase machine; only the views change),
  `voice/ResultCard.tsx`, `voice/LevelBars.tsx` (shared with Live and the composer); switch inside
  `VoiceButton.tsx`. After the change run the browser sweep (`scripts/voice/sweep/sweep.cjs`,
  `teacher-talk.cjs`) as AGENTS.md requires.
- **Done when**: [ ] each phase screenshotted d/l/p (force phases with the sweep's hooks) ·
  [ ] `npm run voice:names` · [ ] voice sweep passes · [ ] `tests/voice-commands-corpus.test.js` and
  `tests/voice-zero-spend.test.js` pass · [ ] axe 0.

## 34. The teacher avatar and the Teacher studio (`/teacher`)

- **Job**: a spoken teacher that can show a face — only when the face is truthful.
- **Today**: `TEACHER_LIVE = false` (`voice/teacher/available`); `/teacher` redirects to Settings
  (which is why `d_teacher.png` shows Settings). Code: `voice/teacher/TeacherLayer.tsx` (Caption,
  MicMeter, TypeBox, TeacherMenu), `TeacherStudio.tsx`, `TeacherSettings.tsx`, `lipsync.ts`,
  `teacher.css`, `studio.css`; seven RocketBox GLB teachers in `client/public/teachers/` (MIT,
  `LICENSE-rocketbox.md`).
- **Rule (D44)**: the avatar stays **off** until lip-sync is exact (HeadTTS visemes). When off, the
  teacher is voice + word-by-word captions (`wordTrack.ts`, `nr-word`) + the 5-bar level in the
  mic button. Do not ship any part of this section that shows a face while `TEACHER_LIVE` is false.
- **Target when it returns**:
  - **Face = a call tile**, not a mascot: 240×300 (phone 120×150), `--stage` in both modes, radius 8,
    name label "Priya · Teacher" on `--lv-scrim`, neutral studio light, waist-up framing, camera at
    eye height. Docked bottom-right **above** the composer area, draggable to the four corners
    (snaps), minimise to a 48 px circle with the level bars (a face → full radius allowed). Never
    covers lesson text: on reader pages it docks into the right panel area.
  - **Captions** under the tile (2 lines, `--t-ui`) and the word highlight in the lesson.
  - **Behaviour** (Duolingo Lily on Rive https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life):
    listening = slight lean-in; thinking = head tilt ≥400 ms (makes latency feel intentional);
    speaking = exact visemes; idle = randomised micro-motion (blinks 2–6 s, breathing, 8+ variations);
    never points at UI. Reduced motion: still portrait + captions + level bars.
  - **Paid avatar services are not used** (HeyGen LiveAvatar, Synthesia — PAID and send audio out).
- **Teacher studio** (`/teacher`, shell A 880 + a sticky preview on the right at ≥1280):
  - Sections as one settings page (rows: title + description left, control right; instant save with a
    "Saved" text that fades in 150 ms and out after 1.5 s):
    - **Teacher**: 7 portrait tiles 120×150 in a grid (radius 8; selected = 2 px `--link` ring + the
      stop dot under the name — "this one"); name; "Play voice sample".
    - **Voice**: voice `sc/select`, speed slider 0.8–1.3×, language segmented English / Hindi /
      Hinglish, "Test: say a sentence" field + Play.
    - **Behaviour**: talkativeness segmented Quiet · Normal · Chatty; "Show my face" toggle (disabled
      with the reason "Faces return when lip-sync is exact" while `TEACHER_LIVE` is false); captions toggle.
    - **Memory**: what the teacher remembers (`GET /api/voice/teacher/memory`) + "Forget everything"
      (`DELETE`, typed confirm "forget").
  - Preview tile (sticky): the chosen teacher speaks the test sentence with captions.
  - Footer line: "Characters: Microsoft RocketBox (MIT)".
- **Accessibility**: portrait tiles are a `role="radiogroup"`; preview has captions always.
- **Build steps**: `voice/teacher/TeacherStudioInk.tsx`, `voice/teacher/TeacherTileInk.tsx`; route stays
  gated by `TEACHER_LIVE`; while gated, Settings → Voice shows the Voice and Behaviour rows only.
  Run `teacher-talk.cjs` and `teacher-studio.cjs` sweeps.
- **Done when**: [ ] no face reachable while `TEACHER_LIVE` is false (test
  `tests/teacher-gate.test.js` asserts the route redirects and the toggle is disabled) · [ ] studio
  d/l/p with the flag on locally · [ ] axe 0.

## 35. AI lab (`/ai-lab`, staff engine preview)

- **Job**: a staff gallery of AI-course 3-D lessons in progress.
- **Today** (`pages/AiLabPage.tsx`, `d_ai-lab.png`): a back-button tile, eyebrow "AI courses · engine
  preview", "3D lab", a wall of 11 inline links wrapping over two lines, long sections with a 3-D stage
  whose matrix labels are boxed mono chips; Dock and floating AI cover the stage.
- **Target** (reading layout, research 16 §19): the reader shell (`styles/reader.css`), so the left
  "On this page" list is sticky (phone: a "Contents" `sc/select` at the top). Header "AI lab" +
  "Staff preview" (`--t-sm` `--text-3`, not an eyebrow); `BackButton` only in the breadcrumb. Each
  scene: `--t-h3` heading, one paragraph max 680, the stage breaking out to `--nr-wide` on `--stage`
  (3-D is media), a toolbar row under it (Play/Step/Reset, Speed, a one-time "Drag to turn" hint),
  caption "Fig. n.m — …" per the figure grammar (D29). Labels on the stage are Inter sentence case
  plain text; matrix names as text above the cells — no boxed mono chips.
  Add `/ai-lab` to `isReaderRoute` (no frame clutter).
- **Data and API**: none.
- **Build steps**: `pages/AiLabPageInk.tsx`; reuse the scene components; restyle labels in
  `components/ai/CyberMatrixPlayer.tsx` (rename the visible title only if it shows "Cyber" anywhere).
- **Done when**: [ ] sticky contents · [ ] no mono chips · [ ] staff-only (existing guard) ·
  [ ] axe 0 · [ ] d/l/p.

---

## 36. Cross-cutting checks for phases 11 and 12

### 36.1 New server work and tests (all in one table)

| Route / change | File | Test |
|---|---|---|
| `POST /api/social/posts/:id/less` | `src/routes/social.js` | `tests/social-less.test.js` |
| comments `?sort=` (if missing) | `src/routes/social.js` | `tests/social-comments-sort.test.js` |
| tag follow | `src/routes/social.js` | `tests/social-tag-follow.test.js` |
| leaderboard metrics/period/scope | where `/api/leaderboard` lives | `tests/leaderboard-metrics.test.js` |
| notification state, triage, bulk, views, aggregation | `src/routes/social.js` | `tests/inbox-triage.test.js` |
| chat shared media, unsend | `src/routes/chat.js` | `tests/chat-shared.test.js` |
| `GET /api/saved`, `PUT /api/saved/remind` | `src/routes/saved.js` (new) | `tests/saved-aggregate.test.js`, `tests/saved-remind.test.js` |
| room name, recent faces/duration | `src/routes/live-rooms.js` | `tests/live-room-name.test.js` |
| hand queue order + auto-lower | `src/live/signal.js` | `tests/live-hand-queue.test.js` |
| captions + recording events, budgets | `src/live/signal.js` | `tests/live-captions-budget.test.js` |
| lecture go-live | `src/routes/live-rooms.js`, `src/live/state.js` | `tests/live-lecture-golive.test.js` |
| board laser events | `src/live/signal.js` | `tests/live-board-events.test.js` |
| explain chapter validation, padding flag | `src/routes/explain.js` | `tests/explain-chapters.test.js` |
| Guru hint mode, ladder GET, cites | `src/voice/guru.js`, `src/routes/voice.js` | extend `tests/voice-guru.test.js` |
| agent cites | `src/routes/agent.js` | `tests/agent-cites.test.js` |

Client-only tests: `tests/live-layout.test.js`, `tests/board-laser.test.js`,
`tests/ink-colour-map.test.js`, `tests/snap-crop.test.js`, `tests/alerts-no-code.test.js`,
`tests/no-scrollintoview-chat.test.js`, `tests/teacher-gate.test.js`,
`tests/redesign-social-frame.test.js`. Server tests that start a server use
`tests/helpers/free-port.js` (`await freePort()`). Every new store table touches one store only
(`docs/ops/DATA_SPLIT.md`).

### 36.2 Explore and findability (AGENTS.md)
Add or update rows in `pages/explore/features.ts`: Inbox (`/inbox`), Saved (`/saved`), Live captions,
Data saver, Pop out a call, Hint strip ("Stuck? hints under every question"), Guru citations.

### 36.3 Packages added in these phases
`streamdown@2.8.3` (Apache-2.0), `@videojs/react@10.x` (Apache-2.0; exact version pinned at install),
`@livekit/track-processors` (Apache-2.0), `@mediapipe/tasks-vision` (Apache-2.0),
`@sapphi-red/web-noise-suppressor` (MIT), `idb-keyval` (Apache-2.0). Check each licence file at install
and list them in the PR. Nothing paid.

### 36.4 Phase Done when (on top of each part's list)
- [ ] `npm test`, `npx tsc -b`, `npx oxlint src`, `npx vite build` pass.
- [ ] `node scripts/redesign/banned.mjs` passes; contrast test passes.
- [ ] Site crawl on every changed route: 0 axe violations, no page errors, no failed API calls, no
      sideways scroll at 360.
- [ ] Screenshots d/l/p of every part and every state listed, with the switch on, in the PR.
- [ ] Keyboard pass and reduced-motion pass.
- [ ] No feature removed silently: every old feature in `MessageItem.tsx`, `Room.tsx`, `Panels.tsx`,
      `Tools.tsx`, `Board.tsx`, `PadPage.tsx`, `Studio.tsx`, `Player.tsx`, `VoiceButton.tsx`,
      `AgentPanel.tsx` has a home in the new parts (list the mapping in the PR).

---

## 37. Open questions for the owner

Record each in `docs/redesign/OWNER-REVIEW.md` before building the part it affects.

1. **Like counts in the feed**: show them to everyone (plan default) or only to the author (calmer,
   X 2024 private likes)?
2. **Community leaderboard metrics**: Solved · Lessons done · Active days — drop XP from the table
   entirely (plan default, D26)?
3. **Message bubbles**: ink bubbles for your own messages (plan default) or `--surface-2` for both
   sides with alignment only?
4. **Inbox address**: a full page at `/inbox` plus the bell preview (plan default), or the bell
   panel only?
5. **Board colours**: Ink + Blue, Red, Green, Amber (plan default) — or keep one more (purple) for
   teachers who colour-code?
6. **Live captions** on by default for lecture viewers (plan default)?
7. **Recording**: "Save recording as a video explanation" after a lecture — wanted?
8. **Teacher avatar**: keep it fully hidden until lip-sync is exact (D44), including the studio's
   face preview for staff?
