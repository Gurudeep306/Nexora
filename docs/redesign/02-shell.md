# 02 — The shell: everything around the pages

This file is the build plan for the parts of NexoraGuru that sit **around** every page: the left
sidebar, the top bar, the phone tab bar, the ⌘K palette, the shortcut sheet, the side panels (Ask,
Inbox, quick chat), the call capsule and the incoming-call card, toasts, banners, the error screens,
the voice mic, the page header and the seven page templates, the shared empty / loading / error
parts, how moving between pages feels, and the removal of the Dock and the floating AI button.

It is **phase 3** in `07-build-order.md`. It depends on phase 1 (tokens, fonts, `<Icon>`, the
`ui_ink` switch) and phase 2 (the kit in `components/sc`). Every later phase builds its pages inside
this shell, so finish it fully before starting them.

**Binding rules.** `00-decisions.md` wins over everything here. Where this file names a value, the
value comes from `00-decisions.md` §3 or `research/08` §4. Where this file disagrees with a
research file, it says so and gives the reason (always a ruling in `00-decisions.md`).

**Research used:** `research/02-shell-home.md` (shell structure), `research/10-premium-features.md`
(behaviour), `research/16-social-ai-pages.md` (inbox, alerts, calls, palette, mic),
`research/05-social-live-admin.md` (controls, Guru panel, drawers), `research/06-icons-motion-detail.md`
(motion, detail checklist), `research/08-timeless.md` (grid, type, lines). `research/18-critic-gaps.md`
does not exist yet; if it appears, re-read this file against it.

---

## 0. How to use this file

1. Read §1 (the shared facts: files, breakpoints, layers, the nav model, the switch).
2. Build the parts in the order of §26 (one pull request per row there).
3. Each part below has the same sections: Job, Today, Target layout, Parts, Features, States,
   Motion, Accessibility, Data and API, Build steps, Done when.
4. Tick every "Done when" box in the pull request description.
5. **Ask the owner before** anything marked **OWNER** (collected in §28).

Words used here:

- **Shell**: the frame around a page (sidebar, top bar, tab bar, panels, overlays).
- **Here line**: the signature 1.5px ink line under the current place, ending in the 6px vermilion
  **stop** (`00-decisions.md` §1, D16). It is still: it never slides or draws itself.
- **Rail**: the sidebar folded to icons only (56px).
- **Peek**: the hidden sidebar sliding out over the page while the pointer rests at the left edge.
- **Sheet**: a panel that slides from an edge (Base UI Drawer on phones, D35).
- **Capsule**: a small 32px-tall, 8px-radius chip in the top bar (timer, call). Not a pill: D15
  bans pill buttons, so every capsule here uses radius 8.

---

## 1. Shared facts for every part

### 1.1 The switch

Everything in this file is built **behind the `ui_ink` switch** (`07-build-order.md` §1):

- `client/src/lib/ink.ts` (from phase 1) exports `useInk()`.
- `AppLayout.tsx` renders `<InkShell/>` when `useInk()` is true and today's frame otherwise.
- New CSS lives under `[data-ui="ink"]` only.
- Nothing old is deleted until the flip (phase 13). §24 lists what the flip deletes.

### 1.2 Breakpoints of the shell

| Name | Width | Shell |
|---|---|---|
| Phone | < 768px (designed for 360–430) | Top bar 48 + bottom tab bar 56; no sidebar; panels are sheets |
| Tablet | 768–1023px | Sidebar starts as the **rail** (56); expanding it overlays the page (no reflow) |
| Desktop | 1024–1439px | Sidebar **expanded** (248) by default; right panels float (400×640) |
| Wide | ≥ 1440px | Same as desktop; right panels **dock** and the page reflows from 1280px up |

(The page grid inside the shell uses `research/08` §2.1: 4/8/12 columns, margins 16/32/48/64.)

### 1.3 Layers (z-index ladder)

Put these as tokens in `client/src/styles/ink/shell.css` and never use another number:

| Token | Value | What |
|---|---|---|
| `--z-page-sticky` | 10 | sticky page header, sticky table heads |
| `--z-topbar` | 30 | top bar |
| `--z-sidebar` | 40 | sidebar, phone tab bar |
| `--z-panel` | 45 | docked/floating right panel (Ask, Inbox, chat) |
| `--z-peek` | 50 | peeking sidebar, tablet overlay sidebar |
| `--z-popover` | 60 | menus, popovers, tooltips, hover cards |
| `--z-sheet` | 70 | phone sheets (Base UI Drawer) |
| `--z-dialog` | 80 | dialogs, the `?` sheet |
| `--z-palette` | 90 | ⌘K |
| `--z-toast` | 100 | Sonner toasts and message alerts |
| `--z-ring` | 110 | incoming-call card |
| `--z-skip` | 120 | "Skip to content" |
| `--z-progress` | 130 | route progress hairline |

### 1.4 The nav model (one file)

Create `client/src/components/shell/nav.ts`. It replaces `config/nav.ts` `NAV_SECTIONS`,
`GO_SHORTCUTS` and `navMeta`, and the Dock list `dockStore.ts` `DOCK_ITEMS`, under the switch.
Every part of the shell (sidebar, rail, tab bar, You sheet, ⌘K "Go to", `?` sheet, breadcrumbs,
voice "open X") reads it, so they can never disagree.

```ts
export type AreaId = 'home' | 'courses' | 'gate' | 'practice' | 'community' | 'live' | 'progress' | 'saved'
export interface Area {
  id: AreaId
  label: string            // sentence case, one word where possible
  to: string               // the area's own page
  icon: NexoraLineName     // from the ~24 Nexora Line icons (phase 1)
  group: 'none' | 'Learn' | 'People' | 'You'
  go: string               // the key after "g"
  owns: (path: string, search: URLSearchParams) => boolean   // which addresses light this area
  say: { en: string[]; hi?: string[] }                       // voice "open X" phrases
}
```

The eight areas (`research/02` §1.2; D24):

| Group | Area | Address | `g` key | Owns (lights this item) |
|---|---|---|---|---|
| — | Home | `/hub` | `g h` | `/hub`, `/welcome` |
| Learn | Courses | `/courses` | `g c` | `/courses*` (not `?view=ranks`), `/learn/*`, `/engineering*` |
| Learn | GATE | `/gate` | `g g` | `/gate*` |
| Learn | Practice | `/problems` | `g p` | `/problems*`, `/solve/*`, `/contests*`, `/workshop`, `/submissions` |
| People | Community | `/social` | `g m` (messages: `g m` opens `/social?tab=messages`) | `/social*`, `/messages`, `/profile/<someone else>`, `/u/*` |
| People | Live | `/live` | `g l` | `/live` (rooms open outside the shell) |
| You | Progress | `/analytics` | `g y` | `/analytics`, `/achievements`, `/courses?view=ranks`, `/profile` (own) |
| You | Saved | `/saved` (05 §12; `/bookmarks` opens its Problems tab) | `g b` | `/bookmarks`, `/saved` |

Outside the eight:

| Place | Where it lives | `g` key |
|---|---|---|
| Explore | sidebar footer row (§23) | `g e` |
| Inbox | top-bar bell + panel; full page `/inbox` (body built in phase 11) | `g i` |
| Settings | account menu | `g s` |
| Admin | Staff group (staff only) | `g a` |
| Review queue | ⌘K and GATE | `g r` → `/gate/review` |

Today's `g` keys change (`config/nav.ts` `GO_SHORTCUTS`: `g c` was Contests, `g l` was Courses,
`g s` was Social, `g n` Ranks, `g u` Submissions). The `?` sheet shows the new list; there is no
need to keep the old letters (they were not documented to members). **OWNER**: confirm.

The **Staff group** (shown only when `useSite().isStaff` and not "View as member"):
Admin `/admin`, Engineering studio `/engineering-studio`, Engineering design `/engineering-design`,
AI lab `/ai-lab`, Kit gallery `/kit` (phase 2), and in development only Motion lab `/motion-lab`
and Viz lab `/viz-lab`. Admin opens its own frame (D40), so the shell is not drawn there.

Breadcrumbs come from `crumbs(pathname, search)` in the same file: `[Area, …levels, Page]`, each
`{ label, to? }`. Pages can add their own last crumbs with `useCrumbs([...])` (e.g. the subject
title on `/courses/:subject`, the paper on `/gate/tests/:testId`). It replaces `navMeta`.

### 1.5 Shell state (one store)

`client/src/components/shell/shellStore.ts`, a `useSyncExternalStore` store like today's
`dockStore.ts`, split in two:

| Part | Kept where | Keys |
|---|---|---|
| **Per device** | `localStorage` key `nexora:shell` (every read and write in `try/catch`) | `sidebar: 'expanded' \| 'rail' \| 'hidden'`, `sidebarWidth` (200–320, default 248), `shortcutsOpen` (fold state), `staffOpen`, `rightPanel: 'ask' \| 'inbox' \| 'chat' \| null`, `rightWidth` (360–560, default 400), `askMode: 'dock' \| 'float'` |
| **Per account** | `POST /api/settings` key `ui_shell` (exists: `src/server.js` `app.get/post("/api/settings")`) | `pins: string[]` (≤ 7 addresses), `singleKeys: boolean` (default true), `showLevel: boolean` (default true), `dnd: boolean` (do not disturb) |

`ShellSync.tsx` loads and saves the account part, debounced 700 ms, exactly as `DockSync.tsx` does
today (copy its logic; it is proven). Recents stay per device: `nexora:shell-recent`, the last 10
addresses visited that are not one of the eight areas or a pin.

### 1.6 New files at a glance

All under `client/src/components/shell/` unless noted:

| File | Part |
|---|---|
| `InkShell.tsx` | the frame (§2) |
| `nav.ts`, `shellStore.ts`, `ShellSync.tsx`, `migrateDock.ts` | model and state (§1.4, §1.5, §22) |
| `Sidebar.tsx`, `SidebarNav.tsx`, `SidebarShortcuts.tsx`, `SidebarAccount.tsx`, `SidebarResize.tsx`, `SidebarPeek.tsx`, `HereLine.tsx` | sidebar (§3) |
| `TopBar.tsx`, `Crumbs.tsx`, `TimerCapsule.tsx` | top bar (§4) |
| `TabBar.tsx`, `YouSheet.tsx` | phone (§5) |
| `palette/Palette.tsx`, `palette/sources.ts`, `palette/rank.ts`, `palette/pages/*.tsx` | ⌘K (§6) |
| `keys/keymap.ts`, `keys/useKeys.ts`, `keys/ShortcutSheet.tsx` | keyboard (§7) |
| `panels/RightPanel.tsx` | the shared right-panel container (§8) |
| `panels/AskPanel.tsx` | Ask shell (§8) |
| `inbox/InboxPanel.tsx`, `inbox/InboxList.tsx`, `inbox/InboxRow.tsx`, `inbox/useInbox.ts` | Inbox (§9) |
| `panels/ChatPanel.tsx` | quick chat shell (§10) |
| `alerts/MessageToast.tsx` | message alerts (§11) |
| `call/CallCapsule.tsx`, `call/RingCard.tsx` | calls (§12, §13) |
| `feedback/toast.ts`, `feedback/Toaster.tsx` | toasts (§14) |
| `feedback/AppErrorBoundary.tsx`, `feedback/PageError.tsx` | errors (§15) |
| `feedback/ConnectionChip.tsx`, `feedback/useOnline.ts` | offline (§16) |
| `feedback/UpdateBanner.tsx`, `feedback/useUpdate.ts` | update (§17) |
| `voice/MicPill.tsx` | mic (§18) |
| `client/src/components/page/PageHeader.tsx` | page header (§19) |
| `client/src/components/page/templates/{Index,Book,Reader,Stage,Workbench,Ledger,Dashboard}.tsx` | templates (§20) |
| `client/src/components/page/{Empty,Delayed,Skeletons,ErrorRow,Spinner}.tsx` | states (§21) |
| `client/src/lib/{prefetchIntent,mutate,undo,announce}.ts` | routing and behaviour (§21, §22) |
| `client/src/styles/ink/shell.css` | all shell CSS, under `[data-ui="ink"]` |

Server, new:

| File | What |
|---|---|
| `src/routes/inbox.js`, `src/inbox.js` | the Inbox API (§9) |
| `tests/inbox.test.js` | its tests |
| `tests/shell-nav.test.js` | nav model: every route in `App.tsx` lights exactly one area or none; every `g` key unique |
| `tests/shell-migrate.test.js` | Dock → sidebar migration (§22) |
| `tests/palette-rank.test.js` | ⌘K ranking and aliases (§6) |
| `tests/keymap.test.js` | keymap: no clashes, single keys off works (§7) |

### 1.7 Libraries used in this file

| Library | Version | Licence | Status |
|---|---|---|---|
| React | 19.3.1 (installed) | MIT | `<ViewTransition>`, `useOptimistic` |
| React Router | 7.18.7 (installed) | MIT | data router for scroll restoration (§21) |
| Base UI `@base-ui/react` | 1.9.0 (installed) | MIT | Menu, Popover, Tooltip, Dialog, Drawer, Preview Card, Context Menu, Toast not used (Sonner instead) |
| shadcn/ui `sidebar`, `command`, `breadcrumb`, `kbd`, `empty`, `skeleton`, `sheet`, `drawer`, `sonner`, `hover-card`, `context-menu`, `tooltip` | regenerated in phase 2 into `components/sc` | MIT | |
| cmdk | 1.1.1 (installed) | MIT | the palette engine (today's palette does not use it) |
| Sonner | 2.0.8 (installed) | MIT | toasts and alerts |
| tinykeys | 3.0.0 (check the latest at install) | MIT | key sequences |
| @dnd-kit/react | latest at install; **check LICENSE is MIT in the repo before installing** | MIT (historically) | drag to reorder pins |
| idb-keyval | 6.x (check) | Apache-2.0 | persisted cache for warm starts (optional, §21) |
| vaul | 1.1.2 (installed) | MIT, **unmaintained** | **not used** in new shell code (D35) |
| lucide-react | via `<Icon>` only | ISC | D21 |

Nothing in this file is paid.

---

## 2. The frame (`InkShell`, wraps every signed-in page)

- **Job**: lay out the sidebar, top bar, main column, right panel and phone tab bar, and host every
  global overlay, so that each page only draws its own content.
- **Today**:
  - `components/layout/AppLayout.tsx` stacks `SiteBanners`, `Topbar`, a centred `max-w-[1320px]`
    main, `MobileTabBar` and the floating `Deck` (the Dock), plus the floating AI button from
    `AgentPanel.tsx` (`.ai-fab`).
  - Page change is a Motion `AnimatePresence` 6px rise with no fade, and the page jumps to the top
    on every change (`window.scrollTo` on `pathname`), so Back loses your place.
  - Global overlays are split between `App.tsx` (`CallRinger`, `CallGate`, `MessageAlerts`,
    `QuickChatGate`) and `AppLayout.tsx` (palette, shortcut sheet, AI panel, teacher).
  - The screenshot `d_hub.png` shows the Dock covering the "Today" list and the AI button covering
    the right column.
- **Target layout**:

  Desktop ≥1024 (sidebar expanded, no right panel):

  ```
  ┌──────────── 248 ───────────┬──────────────────────────── 1fr ───────────────────────────────┐
  │ ◆ NexoraGuru           [⇤] │ Courses › DSA › Binary search      (call)    Ask ⌘J  🎙  🔔  24:13│ 48
  │ ┌ Search…           ⌘K ┐   ├────────────────────────────────────────────────────────────────┤
  │ └──────────────────────┘   │                                                                │
  │  Home                      │   page header (§19)                                            │
  │ Learn                      │   ─────────                                                    │
  │  Courses                   │   page template (§20), centred in its max width,               │
  │  GATE ________•            │   page margin 48 (≥1440: 64)                                   │
  │  Practice                  │                                                                │
  │ People                     │                                                                │
  │  Community        3        │                                                                │
  │  Live             •        │                                                                │
  │ You                        │                                                                │
  │  Progress                  │                                                                │
  │  Saved                     │                                                                │
  │ Shortcuts            ⌄     │                                                                │
  │  Graph algorithms          │                                                                │
  │  GATE 2024 mock            │                                                                │
  │ ───────────────            │                                                                │
  │  Explore                   │                                                                │
  │ Staff                ⌄     │                                                                │
  │ (A) Aarav · Level 4 · Byte⌃│                                                                │
  └────────────────────────────┴────────────────────────────────────────────────────────────────┘
  ```

  Wide ≥1440 with the Ask panel docked:

  ```
  ┌ 248 ┬──────────────── 1fr (page reflows) ─────────────────┬──── 400 (resizable 360–560) ────┐
  │ nav │ top bar                                              │ Guru · On: Binary search   ⋯  ✕ │
  │     │ page                                                 │ panel content (05)              │
  └─────┴──────────────────────────────────────────────────────┴─────────────────────────────────┘
  ```

  Phone 360–430:

  ```
  ┌──────────────────────── 360 ───────────────────────────┐
  │ ‹ Courses        Binary search      ⌕   Ask   🔔  (A)  │ 48 (+ safe area top)
  ├────────────────────────────────────────────────────────┤
  │ [● Room "DSA doubts" · 12:40       Mute ]  (call only) │ 36
  │                                                        │
  │ page, margin 16                                        │
  │                                                        │
  ├────────────────────────────────────────────────────────┤
  │  Home   Courses   GATE   Practice   Community          │ 56 (+ safe area bottom)
  │  ─────•                                                │
  └────────────────────────────────────────────────────────┘
  ```

  CSS grid on the frame (`.ink-shell`):

  ```css
  .ink-shell {
    display: grid;
    grid-template-columns: var(--sb-w) minmax(0, 1fr) var(--rp-w, 0px);
    grid-template-rows: var(--topbar) minmax(0, 1fr);
    min-height: 100dvh;
    background: var(--bg);
  }
  /* --sb-w = 248px | 56px | 0px from the store; --rp-w = the docked panel width or 0 */
  ```

  The sidebar spans both rows (it has its own 48px header aligned with the top bar). The top bar is
  `position: sticky; top: 0` inside the content column. The main column scrolls the **window**
  (not an inner box) so browser Back, find-in-page and scroll restoration all work.
- **Parts**:
  - `<a href="#main">Skip to content</a>`: first focusable element, surface-3, radius 8, visible on
    focus only.
  - `<Sidebar/>` (§3), `<TopBar/>` (§4), `<main id="main" tabIndex={-1}>` with
    `<ViewTransition>` around `<Outlet/>` (§21), `<RightPanel/>` (§8), `<TabBar/>` (§5).
  - Global hosts, all moved into `InkShell` (and out of `App.tsx` under the switch): `Toaster` (§14),
    `RingCard` (§13), `MessageToast` host (§11), `Palette` (§6, idle-loaded as today via
    `lib/idle.ts` and `layout/palette.ts`), `ShortcutSheet` (§7), `UpdateBanner` (§17),
    `ConnectionChip` (§16), `SiteBanners` (restyled: one 40px row, `--warn`/`--err` text with icon,
    dismiss; maintenance stays), `GlobalActions`, `LookSync`, `ShellSync`.
- **Features**:
  - Focus routes (sidebar auto-hidden but peekable): readers (`isReaderRoute` in
    `components/reader/panels.ts`), `/solve/*`, Engineering lessons. The exam console
    (`/gate/cbt*`) hides **all** shell chrome and blocks peek and ⌘\ (D43): rename
    `isDockFocusRoute` to `focusMode(pathname): 'none' | 'focus' | 'exam'` in
    `components/shell/nav.ts`.
  - `data-shell-sidebar`, `data-shell-panel` and `data-shell-focus` attributes on `<html>` so page
    CSS can react without props.
  - `color-scheme` and `<meta name="theme-color">` follow the mode (`--bg`), set by `LookSync`.
  - `scrollbar-gutter: stable` on `html` so opening a dialog never shifts the page.
- **States**: signed out → this frame is never drawn (routes are inside `RequireAuth`); section
  switched off by Admin → `SectionOff`/`PartOff` render inside the main column as today, using
  `Empty` (§21); site in maintenance → `SiteGate` as today.
- **Motion**: the frame itself never animates. Never animate `grid-template-columns` (it
  re-lays out the whole page every frame). The sidebar is `position: fixed` on desktop with a
  spacer column; the spacer changes once and the sidebar's own clip animates (§3 Motion).
- **Accessibility**: landmarks `nav` (sidebar, "Main"), `header` (top bar), `main`, `aside` (right
  panel, named by its title), `nav` (tab bar, "Sections"). One `h1` per page, from the page header.
- **Data and API**: none of its own.
- **Build steps**:
  1. Create `components/shell/InkShell.tsx` with the grid above and the hosts listed.
  2. In `components/layout/AppLayout.tsx`, at the top: `if (useInk()) return <InkShell/>`. Leave the
     old body untouched.
  3. In `App.tsx`, wrap `CallRinger`, `CallGate`, `MessageAlerts`, `QuickChatGate` so they render
     only when `!useInk()`; `InkShell` renders the new versions.
  4. Remove the `window.scrollTo` effect from the ink path (scroll restoration takes over, §21).
  5. Write `styles/ink/shell.css` with the layer tokens (§1.3) and the grid.
- **Done when**:
  - [ ] Every signed-in route renders inside `InkShell` with the switch on, old frame with it off.
  - [ ] No floating element covers content at 360, 768, 1024, 1440 (checked on `/hub`, `/social`,
        `/problems`, `/courses/dsa`).
  - [ ] axe 0 violations on `/hub` in light, dark, 360px; landmarks correct.
  - [ ] No sideways scroll at 360px.
  - [ ] Nothing from the banned list (`node scripts/redesign/banned.mjs`).

---

## 3. The left sidebar (`components/shell/Sidebar.tsx`)

- **Job**: show every main place in one quiet list, where you are, your own shortcuts, and your
  account, in one of three widths you choose.
- **Today**:
  - There is no sidebar; navigation is the floating Dock (`Deck.tsx`, 493 lines) with coloured
    OKLCH hue tiles (`dockStore.ts` `hue`), magnification, hover-only labels and a "…" menu.
  - Places are scattered: Explore, Bookmarks, Submissions and Achievements live only in the Dock's
    "…" menu or the account menu; Search lives in the top bar; Admin lives in the account menu.
  - The current place is a small accent tick under an icon (weakest possible "you are here").
  - The unused shadcn sidebar (`components/sc/sidebar.tsx`, sidebar-07 shape) is already imported
    but not mounted; it keeps state in a cookie and binds ⌘B.
- **Target layout**:
  - **Expanded, 248px** (resizable 200–320; `--sidebar` token is the default):

    ```
    x=0                                                              248
    ┌────────────────────────────────────────────────────────────────┐
    │ 16 ◆ 20px mark  8  NexoraGuru (t-sm 600)          [⇤ 28px] 12  │ 48  header (aligned to top bar)
    │ 12 ┌ ⌕ Search…                               ⌘K ┐ 12          │ 32  search row, margin-bottom 8
    │    └────────────────────────────────────────────┘             │
    │ 8 ┌─ item 32 ─────────────────────────────────────┐ 8          │
    │   │ 8 [icon 16] 12 Home                           │            │
    │   └───────────────────────────────────────────────┘            │
    │ 16 Learn  (t-cap 12/16, --text-3)                              │ 24  group label, margin-top 16
    │    Courses · GATE · Practice                                   │ 32 each, gap 2
    │ 16 People                                                      │
    │    Community                                   3 (t-cap tnum)  │
    │    Live                                        •  (6px ink)    │
    │ 16 You                                                         │
    │    Progress · Saved                                            │
    │ 16 Shortcuts                                         ⌄         │ fold, remembered
    │    pinned rows 28 (max 7) · recent rows 28 (max 3, --text-2)   │
    │ flex spacer                                                    │
    │ ─────── hairline ───────                                       │
    │    Explore                                                     │ 32
    │    Staff                                             ⌄         │ (staff only)
    │ 8 ┌ (A) 28  Aarav Sharma (t-sm 500)                  ⌃⌄ ┐ 8    │ 48 account row
    │   │         Level 4 · Byte (t-cap, --text-3)            │      │
    │   └─────────────────────────────────────────────────────┘      │
    └────────────────────────────────────────────────────────────────┘
                                                              ▐ resize handle (4px, 8px hit)
    ```

    Colours: sidebar background `--surface-1` in dark (one step from `--bg`, "dimmer than the page"
    in light means `--bg` `#F9FAFB` behind white cards, so in light the sidebar is `--bg` with a 1px
    `--hair` right edge, as Linear does —
    https://linear.app/now/behind-the-latest-design-refresh). Item text `--text-2`, icon `--text-2`;
    hover fill `--surface-2`; current item fill `--surface-2`, text and icon `--text`, plus the
    **here line** (below). Group labels `--text-3`, `--t-cap` 12/16, weight 500, sentence case,
    no tracking (D18).
  - **The pen line** (polish, 2026-12-18; research note `polish/research/sidebar.md`; this
    replaces the first here line under the label): the current item takes its area's tint
    (`--area-tint`), its glyph tile rises onto a card, and a 3px stroke in the area's colour is
    drawn down the sidebar's left edge (240ms, top to bottom) ending in the `--stop` dot. Two
    pseudo-elements on `.sb-item[aria-current="page"]` (`styles/ink-shell.css`); no gradient
    (D14); still under reduced motion; under `@media (forced-colors: active)` the line uses
    `CanvasText` and the stop `Highlight`. Areas, Explore and the staff rows carry their glyph on
    a 24px tile in the area's colour (`.sb-tile`, `styles/ink-premium.css` §6).
  - **Round 3 (owner, 2026-12-20; research note `polish/research/sidebar.md`)**: an area's own
    pages (`AREA_PAGES` in `nav.ts`; GATE's equal the GATE bar's after Home, tested) fold open
    under it on a guide line (open on the area you are in; a hand fold is kept per device,
    `areasOpen`); the page you are on is the marked item and its area keeps the tint. In the rail
    they open in a flyout. The marker glides between rows (`SidebarGlide.tsx`; footer rows keep
    the still pen line). Explore and Staff close the list; the footer is only the account.
    **Customize sidebar** (`CustomizeSidebar.tsx`, opened from the header, the header menu,
    "More" and an item's "Hide from sidebar"): hide areas (Home always stays; hidden ones wait
    under "More"), news as a number or a dot, the study card and the level on or off; kept in
    `ui_shell` (`hiddenAreas`, `badges`, `showToday`; `src/ui-shell.js` checks the same).
  - **The study card** (`SidebarToday.tsx`, expanded only): the streak, the level and the XP to
    the next (hidden when "Show XP and levels" is off, D26) and **Continue**: the last learning
    page left (Courses, GATE, Practice or Engineering). No request of its own. The account row
    shows `@username`; the level lives in the card.
  - **Rail, 56px**: header shows only the mark (click = Home; the expand button appears on hover
    over the header). Search becomes a 40×32 icon button. Each item is a 40×32 button centred, icon
    16, tooltip to the right with the label and its `g` key (first tooltip after 400ms, neighbours
    instantly — Vercel guidelines https://vercel.com/design/guidelines). Current item: its area's tint
    and the pen line at the rail's edge. Group labels become an 8px gap with a
    16px `--hair` rule. Shortcuts: pinned items show as their area icon (or a 2-letter monogram on
    `--surface-2`, radius 4) up to 5; recents hidden. Staff: one shield icon opening a menu.
    Account: the 28px avatar opening the same menu to the right.
  - **Hidden, 0px**: nothing is drawn. A "Show sidebar" icon button (panel-left glyph, 32px) appears
    as the first control of the top bar. **Peek**: an invisible 8px strip at the left edge of the
    window; when the pointer rests in it for 120ms (fine pointers only, `(hover: hover)`), the
    sidebar slides out **over** the page as a floating panel (`--surface-3`, `--shadow-float`,
    radius 0 12 12 0, top 8 bottom 8, width = remembered width) and stays while the pointer is on
    it; it slides back 300ms after the pointer leaves, on Esc, or on clicking a link. This is the
    Arc/Linear peek pattern; Vercel's hideable sidebar is the reference for hide itself
    (https://vercel.com/changelog/new-dashboard-navigation-available).
  - **Tablet (768–1023)**: starts as the rail. Expanding (⌘\ or the button) shows the 248 sidebar
    **over** the page with the same floating style as peek, and a 40% scrim
    (`rgb(13 14 18 / .4)` dark, `rgb(21 25 34 / .2)` light) that closes it on tap.
  - **Phone (<768)**: no sidebar. Its content lives in the tab bar (§5) and the You sheet (§5).
    The same `SidebarNav` component renders inside the You sheet for "All places".
- **Parts** (kit components from phase 2):
  - Container: regenerated `components/sc/sidebar.tsx` (shadcn sidebar on Base UI,
    https://ui.shadcn.com/docs/components/base/sidebar, sidebar-07 shape
    https://ui.shadcn.com/blocks/sidebar). Change its constants: `SIDEBAR_WIDTH = "248px"`,
    `SIDEBAR_WIDTH_ICON = "56px"`, remove `SIDEBAR_KEYBOARD_SHORTCUT = "b"` (our keymap owns keys),
    remove the cookie (our store owns state). Use `collapsible="icon"` for the rail and our own
    hidden mode (shadcn's `offcanvas`).
  - Items: `SidebarMenuButton` with `render={<NavLink/>}` so they are real links (⌘-click and
    middle-click open new tabs), height 32, radius 8, padding-inline 8, gap 12.
  - Search row: a `<button>` styled like a field (`--surface-2`, radius 8, 32px, text `--text-3`
    "Search…", right `Kbd` "⌘K" / "Ctrl K"); opens the palette (`openCommandPalette` from
    `layout/palette.ts`, never import the palette itself — AGENTS.md rule).
  - Counts: `SidebarMenuBadge` restyled: `--t-cap` tabular, `--text-3`; never a coloured pill.
  - Unread dot: 6px circle in `--text` (ink, not the stop: the stop means only "here").
  - Shortcuts: `Collapsible` (Base UI) with a `SidebarGroupAction` chevron.
  - Account row: `DropdownMenu` (Base UI Menu) trigger; avatar via the kit `Avatar` with monogram
    fallback (D22).
  - Resize handle: `SidebarResize.tsx`, a `role="separator"` element, 4px wide visual, 8px hit area
    (`::before { inset: 0 -2px }`), `cursor: col-resize`, invisible until hover, then a 1px `--edge`
    line.
  - Tooltips: kit `Tooltip` (Base UI), `side="right"`, with the shortcut `Kbd`.
- **Features**:
  - **Three widths, toggled with `⌘\` (Ctrl+\\ off Mac) and `[`**: a toggle must be
    predictable, so `⌘\` and `[` switch between **expanded and the last narrow state you chose**
    (rail by default, or hidden). The header menu (right-click the sidebar header, or the
    `⋯` in the "Show sidebar" tooltip) has "Expanded / Icons only / Hidden" as a radio group. ⌘K
    has "Sidebar: expand", "Sidebar: icons only", "Sidebar: hide".
  - On reader routes `[` and `]` belong to the reader's panels (`components/reader/panels.ts`);
    there only `⌘\` reaches the sidebar (and it peeks, since reading pages hide it).
  - Reading pages keep the left screen edge for their own lesson list: there the 8px hover strip
    is off (`edgePeek` in `nav.ts`; lane P-A, `polish/research/reader-zoom.md`) and the sidebar
    opens from the top bar's "Show sidebar" button or `⌘\`. Solve keeps the strip.
  - **Remembered per device** (`nexora:shell` → `sidebar`, `sidebarWidth`): a laptop and a phone
    differ. First visit: expanded on desktop, rail on tablet.
  - **Resize**: drag the handle between 200 and 320px. Dragging below 160px snaps to the rail;
    dragging the rail wider than 120 snaps back to expanded at 248. Double-click the handle resets
    to 248. Keyboard on the focused handle: ←/→ by 8px, Shift by 32, Home = 200, End = 320,
    Enter = toggle rail. Live width shown to screen readers as `aria-valuenow`.
  - **Peek** when hidden (above). Never on touch, never on the exam console.
  - **Shortcuts section** (replaces the Dock's pins and recents; Stripe's "Shortcuts" model —
    https://support.stripe.com/questions/dashboard-update-may-2024):
    - Pinned: any page can be pinned with ⌘K "Pin this page", the page header's `⋯` → "Pin to
      sidebar", or right-click a sidebar recent → "Pin". Up to 7 pins. A pin stores the address
      **with its query** (e.g. `/gate/pyqs?subject=os`) and the page title at pin time.
    - Recent: up to 3 most recent addresses that are not one of the eight areas and not pinned,
      shown in `--text-2` with a quiet glyph of their area. "Clear recents" in the section's menu.
    - **Drag to reorder pins** with `@dnd-kit/react` (keyboard: focus a pin, Space to lift, ↑/↓ to
      move, Space to drop, Esc to cancel; announcements "Picked up Graph algorithms. Position 2 of
      5."). The keyboard and menu alternative: right-click or `⋯` → "Move up / Move down / Unpin"
      (Vercel: an alternative to every gesture).
    - Pins sync to the account (`ui_shell.pins`).
    - Hover on a pin reveals an "Unpin" 24px icon button at the right (replaces the count area).
  - **Unread dots and counts**:
    - Community: number of unread direct messages + message requests (from `useChatUnread`,
      `components/social/useChatUnread.ts`), `--text-3` tabular; "99+" cap.
    - Live: a 6px ink dot while a friend's room is live (from the live lobby socket event the lobby
      already listens to; see `client/src/live/`), tooltip "Asha's room is live".
    - GATE: a 6px dot when review cards are due today (`/api/gate/review` count, already used by
      GATE home) — **OWNER**: confirm this is wanted (it is a nudge, but a factual one).
    - Nothing else is badged (Slack never badges reactions —
      https://slack.com/intl/en-ie/help/articles/45573197224467).
  - **Context menu** on every item (Base UI Context Menu, no animation — Rauno
    https://rauno.me/craft/interaction-design): Open in new tab, Copy link, Pin/Unpin (for
    non-areas), and for areas "Go to … (g x)".
  - **Hover prefetch**: every item uses `prefetchIntent(to)` (§21): 200ms rest → chunk + first API
    call.
  - **Account row menu** (opens upward, 264px wide): name, @username and monogram at the top; then
    Profile, Settings (`g s`), Appearance → radio Light / Dark (D39; theme toggle leaves the top
    bar), Keyboard shortcuts (`?`), Start focus timer ›, Do not disturb (switch; silences message
    alerts, ring and sounds; shows "Do not disturb" text in the account row), Get the app (desktop
    only, links from `lib/desktopApp.ts`; hidden inside the app and on phones, as on sign-in),
    then for staff: Admin, View as member / Exit member preview (owner, as `UserMenu.tsx` today);
    then a separator and **Sign out** last. Remove "Avatar studio" (cartoon avatars retire, D22)
    and "Achievements" (now a tab of Progress).
  - **Level line**: "Level 4 · Byte" under the name, from `user.level` and the Rift tier name;
    hidden when the account setting "Show XP and levels" is off (D26). No XP number here.
  - **Staff group**: collapsible, remembered, only for staff (§1.4).
- **States**:
  - Loading: the eight areas are static and draw at once; counts and pins appear when ready with
    no layout shift (reserve 24px for the count column; pins render from the device cache first).
  - First use: Shortcuts shows one muted line "Pin pages here with ⌘K → Pin this page." and no
    recents.
  - Many pins: capped at 7; the 8th attempt shows an inline note in the palette "You can pin 7
    pages. Unpin one first."
  - Long labels: one line, `text-overflow: ellipsis`, full label in the tooltip.
  - A section switched off by Admin (`useSite().pathOn(to)` false): its item is **not shown**
    (Apple HIG: never show disabled tab items —
    https://developer.apple.com/design/human-interface-guidelines/tab-bars); a pinned page that is
    off shows struck through in `--text-3` with "Off for now" tooltip.
  - Offline: unchanged; counts keep their last value.
  - Member preview (owner): the Staff group hides and a 24px "Viewing as member · Exit" row sits
    above the account row.
  - Signed out: never drawn.
- **Motion**:
  - Expand ↔ rail: the sidebar's `width` is not animated. The sidebar is `position: fixed`; its
    inner content is clipped by `clip-path: inset(0 calc(100% - var(--sb-w)) 0 0)` animated over
    220ms `--ease-enter` (`cubic-bezier(0.23,1,0.32,1)`) on open, 160ms `--ease-in` on close
    (exits 25% shorter, D19); labels fade (opacity 0→1, 120ms, delay 60ms). The page's spacer
    column changes once, at the start, so the page reflows one time, not every frame.
  - Hide and peek: `transform: translateX(-100%) → 0`, 220ms `--ease-enter` in, 160ms out.
  - **Keyboard-triggered toggles (`⌘\`, `[`) do not animate** (Emil Kowalski —
    https://emilkowal.ski/ui/you-dont-need-animations).
  - Hover fill: 150ms `ease` background only. The pen line is drawn once per move, never follows the pointer.
  - Reduced motion: all of the above become instant; peek appears with a 120ms fade.
- **Accessibility**:
  - `<nav aria-label="Main">`; groups are `<ul>` with `aria-labelledby` their label.
  - Current item: `aria-current="page"` on the link; the pen line is decorative.
  - Rail: every icon button has an accessible name equal to its label (voice-names rule:
    `npm run voice:names`).
  - Collapse button: `aria-label="Collapse sidebar"` / "Expand sidebar", `aria-expanded`,
    `aria-controls="sidebar"`, `aria-keyshortcuts="Meta+Backslash"`.
  - Resize handle: `role="separator" aria-orientation="vertical" aria-valuemin=200 aria-valuemax=320
    aria-valuenow={w} aria-label="Resize sidebar"`.
  - Focus order: skip link → sidebar header → search → items top to bottom → Explore → Staff →
    account → top bar → main. The roving order is plain Tab (no roving tabindex; the list is short).
  - Announce on toggle (polite, `lib/announce.ts`): "Sidebar collapsed to icons", "Sidebar hidden.
    Press Command Backslash to show it."
  - Targets: items 32px tall × full width (≥ 24 AA); on tablet the overlay items are 44px.
  - Contrast: `--text-2` on `--surface-1` and `--bg` passes 4.5:1 in both modes (`00-decisions.md`
    §3.2 note); the here line `--text` ≥ 3:1; the stop is decorative beside an `aria-current`.
- **Data and API**:
  - `/api/settings` (GET/POST, exists) key `ui_shell` for pins and account preferences.
  - `/api/chat/unread` (exists, `src/routes/chat.js`) for the Community count.
  - No new server endpoint. Add a server test that `ui_shell` is accepted and size-limited (2 KB)
    in the settings tests (find the existing settings allow-list in `src/server.js` near line 2370
    and add `ui_shell`).
- **Build steps**:
  1. Regenerate the sidebar in phase 2's style: `npx shadcn@latest add sidebar` (Base UI flavour,
     via `client/scripts/ui/import-shadcn.mjs`), then edit the constants listed above.
  2. Write `nav.ts` (§1.4) and `shellStore.ts` (§1.5).
  3. Write `Sidebar.tsx` (container, three modes), `SidebarNav.tsx` (groups and items from
     `nav.ts`), `HereLine` CSS in `shell.css`, `SidebarShortcuts.tsx`, `SidebarAccount.tsx` (port
     the menu content from `components/layout/UserMenu.tsx`), `SidebarResize.tsx`, `SidebarPeek.tsx`.
  4. Install drag: `cd client && npm i @dnd-kit/react@<latest>` after reading its LICENSE file on
     GitHub (record the licence in the PR).
  5. Install keys: `npm i tinykeys@3` (MIT) — used by §7.
  6. Add `ui_shell` to the server's settings allow-list; test.
  7. Draw the eight area icons and Explore, Search, Staff from the Nexora Line set (phase 1,
     `client/src/icons/`); no Lucide fallback in the sidebar.
- **Done when**:
  - [ ] Expanded, rail, hidden and peek all work with mouse, keyboard and touch (tablet overlay).
  - [ ] Width and mode survive reload; pins survive sign-in on another device.
  - [ ] Pins reorder by drag and by keyboard; announcements read correctly in NVDA/VoiceOver.
  - [ ] `tests/shell-nav.test.js` passes (every route lights at most one area; keys unique).
  - [ ] axe 0 violations in all three modes, light and dark; screenshots at 1440, 1024, 768.
  - [ ] No coloured icon, tile, pill or glow; the stop appears only on the current item.

---

## 4. The top bar (`components/shell/TopBar.tsx`)

- **Job**: say where you are, and hold the four global controls (Ask, mic, Inbox, timer) plus the
  call when there is one, without ever competing with the page.
- **Today** (`components/layout/Topbar.tsx`, 348 lines; `d_hub.png`):
  - Logo + serif wordmark + "Play › Home" crumbs, a large search combobox in the middle with
    rotating placeholder text, then about eight icon buttons: XP chip (lightning "0"), AI sparkle,
    mic, timer, the theme popover, messages, bell, avatar.
  - The XP and streak chips are gamified chrome (D26). The theme toggle doesn't belong (D25). Two
    search entries (top-bar box and ⌘K) disagree on what they find.
  - Breadcrumb section names ("Play", "Grow", "Connect") are internal group names, not places.
- **Target layout**:

  Desktop (inside the content column, height 48 = `--topbar`):

  ```
  ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
  │ 24 [⇥]* Courses › DSA › Binary search     ┃   ● DSA doubts · 12:40  🎙̸   ┃   Ask ⌘J  🎙  🔔•  ⏱ 24:13 24│
  │    crumbs t-sm (13→14/20), last crumb --text 500, others --text-2   centre slot   right cluster gap 4 │
  └──────────────────────────────────────────────────────────────────────────────────────────────┘
     * "Show sidebar" only when the sidebar is hidden
  ```

  - Left: (optional Show-sidebar button 32px) + breadcrumb. Breadcrumb max width
    `min(60%, 640px)`; middle crumbs collapse to "…" (a menu listing them) when it does not fit.
  - Centre: the **call capsule** (§12), only during a call; absolutely centred on the bar.
  - Right, in this order, gap 4: **Ask** (ghost text button, 32px, "Ask" + `Kbd` ⌘J, radius 8),
    **mic** (32px icon button, §18), **Inbox** (32px bell icon button, §9), **timer capsule**
    (only while a focus block runs, §4 Features). Nothing else. No avatar (the account is in the
    sidebar), no theme toggle, no XP, no chat icon (D25).
  - Background `--bg`; a 1px `--hair` bottom edge appears only after the page scrolls more than 4px
    (today's `data-scrolled` logic, kept).

  Phone (48 + `env(safe-area-inset-top)`):

  ```
  ┌───────────────────────────── 360 ─────────────────────────────┐
  │ 16 ‹ Courses   Binary search (t-ui 600, ellipsis)   ⌕  Ask  🔔  (A) 8│
  └───────────────────────────────────────────────────────────────┘
  ```

  - Left: `BackButton` (no props, AGENTS.md) collapsed to "‹ Parent" on deep pages, else the area
    name as the title.
  - Right: Search (opens ⌘K as a full sheet; the mic lives in its input), Ask (icon `ask` glyph,
    labelled "Ask"), Inbox, avatar 28 (opens the You sheet, §5). Each target 44×44.
  - Timer capsule on phone: while a timer runs, the capsule (minutes only, "24m") sits at the
    left of the right cluster and the title truncates more. Nothing else moves.
  - **Compresses on scroll** (phone only, on pages whose header opts in with
    `<PageHeader large>`): the page's H1 sits under the bar at `--t-h1`; as it scrolls under the
    bar, the bar's centre title fades in (opacity 0→1 over the first 40px of scroll), the iOS
    large-title pattern. Done with a CSS scroll-driven animation (`animation-timeline: scroll()`;
    WebKit needs `animation-timeline` written **after** the `animation` shorthand —
    https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/), with an
    `IntersectionObserver` fallback where unsupported. Desktop shows the full title in the
    breadcrumb always, so the desktop bar does not change height; the **page header** compresses
    instead (§19).
- **Parts**:
  - Breadcrumb: regenerated `components/sc/breadcrumb.tsx` (shadcn on Base UI), separators "›" in
    `--text-3`, links `--text-2` with underline on hover, last crumb plain text `aria-current="page"`.
  - Buttons: kit `Button` variants `ghost` size `sm` (32px) and `icon`.
  - `Kbd`: kit `kbd.tsx`, `--t-cap`, `--surface-2`, radius 4, platform glyph (⌘ on Apple, "Ctrl"
    elsewhere — `IS_MAC` as in `Topbar.tsx`).
  - Timer: `TimerCapsule.tsx` (wraps today's `FocusTimer.tsx` popover content, restyled).
  - Inbox bell: §9. Mic: §18. Call capsule: §12.
- **Features**:
  - **Breadcrumb from `crumbs()`** (§1.4): the area is the first crumb ("Courses", not "Grow").
    Pages add levels with `useCrumbs`. Clicking a crumb navigates (real links). Right-click → Copy
    link. A long trail collapses middle crumbs into "…" (Base UI Menu listing them).
  - **Ask**: opens the Ask panel (§8). `⌘J` toggles it anywhere (exists in `AgentPanel.tsx`; move
    the handler into the keymap §7). Hidden when Admin turned the tutor off (`featureOn('ai_tutor')`).
    In a test (`examActive`), Ask is replaced by nothing (exam pages hide the bar anyway).
  - **Timer only while it runs** (D25): `lib/focusTimer.ts` `useFocus()`; when `phase !== 'idle'`
    a capsule shows "24:13" (Inter `tnum`, NumberFlow for the ticking minutes only, never seconds
    animating) and a 2px ink progress line along its bottom edge. Click opens today's timer
    popover (start/pause/skip/reset, block lengths, today's blocks), restyled. Starting a timer:
    ⌘K "Start focus timer ›" (25 / 50 / custom) or the account menu. Its end chime stays (it is
    sound 5's sibling; on by default today; keep the existing `nexora:focus-sound` switch).
  - **Search is not in the top bar on desktop** (D25): the sidebar's "Search… ⌘K" row and `/`.
  - **Mic** shortcut `Alt+M` (exists).
  - **Offline chip** sits left of Ask when offline (§16).
  - **Show sidebar** button when hidden (§3).
  - Hover prefetch on crumbs.
- **States**:
  - Signed out: never drawn.
  - No crumbs known for an address: shows the area, or "NexoraGuru".
  - Tutor off by Admin: Ask hidden; ⌘J shows a toast "Guru is switched off by the admins." (one of
    the few honest toasts: there is no place to show it inline).
  - Very narrow desktop (1024 with the sidebar expanded and a call running): crumbs collapse first,
    then the Ask label hides (icon + tooltip), never the controls.
  - Focus and exam routes: focus routes keep the bar; the exam console has its own bar (04 plan).
- **Motion**: none on the bar itself. The hairline appears without a tween. Capsules appear with a
  120ms fade (no slide). Reduced motion: the same.
- **Accessibility**:
  - `<header>` landmark (banner role only once per page).
  - Breadcrumb `<nav aria-label="Breadcrumb">` with an `<ol>`.
  - Buttons: "Ask Guru (⌘J)", "Voice command (Alt+M)", "Inbox, 3 new", "Focus timer, 24 minutes
    left". `aria-keyshortcuts` on each.
  - Tab order: Show sidebar → crumbs → call capsule → Ask → mic → Inbox → timer.
  - Targets 32px desktop (≥24 AA), 44px phone.
- **Data and API**: none new.
- **Build steps**:
  1. Create `TopBar.tsx`, `Crumbs.tsx`, `TimerCapsule.tsx`.
  2. Add `crumbs()` and `useCrumbs()` to `components/shell/nav.ts`; give the deep pages their crumb
     labels in their own phase (this PR covers areas and the routes in `navMeta` today's
     `OFF_MENU` list).
  3. Move the ⌘J handler from `AgentPanel.tsx` into `keys/keymap.ts` (§7) for the ink path.
  4. Port `FocusTimer.tsx` content into the popover, restyled; delete nothing yet.
- **Done when**:
  - [ ] Only Ask, mic, Inbox (and timer while running, call while in one) are in the bar.
  - [ ] Breadcrumb correct on every route in `App.tsx` (checked by `tests/shell-nav.test.js`).
  - [ ] Phone large-title compress works in Chrome and Safari; reduced motion snaps.
  - [ ] axe 0; screenshots light/dark/360.

---

## 5. The phone tab bar and the You sheet (`TabBar.tsx`, `YouSheet.tsx`)

- **Job**: on phones, put the five places students use most one tap away with words under the
  icons, and everything else one tap further in "You".
- **Today** (`components/layout/MobileTabBar.tsx`): its five tabs are the first five Dock pins, so
  they change when the Dock changes; it uses `glass-thick` (banned, D13); labels are 10px; the
  current tab is an accent tick that slides (`layoutId`), and the icon turns accent.
- **Target layout**:

  ```
  ┌──────────────────────────────── 360 ──────────────────────────────────┐ hairline top (--hair)
  │   ⌂          ▤           G           ⟨/⟩          ◎                  │
  │  Home     Courses       GATE      Practice    Community 3             │ 56 + safe area
  │ ─────•                                                                │ here line under the current label
  └───────────────────────────────────────────────────────────────────────┘
  ```

  - Fixed to the bottom, full width, not floating (Apple HIG tab bars —
    https://developer.apple.com/design/human-interface-guidelines/tab-bars; NN/g mobile navigation —
    https://www.nngroup.com/articles/mobile-navigation-patterns/). Background `--surface-1` (dark)
    / `--surface-1` white (light) with a 1px `--hair` top. Height 56 + `env(safe-area-inset-bottom)`.
  - Five equal columns (`grid-template-columns: repeat(5, minmax(0, 1fr))`), each a link with a 20px
    Nexora Line icon over a `--t-cap` 12/16 label, weight 500. Inactive `--text-2`; current `--text`
    with the here line under the label (same CSS as §3) and the filled variant of its icon (D21:
    a filled glyph only for the current item).
  - Fixed tabs: **Home · Courses · GATE · Practice · Community** (`research/02` §1.2). Not
    customisable (Apple: keep it to five; a fixed bar is learnable; pins live in the You sheet).
    **OWNER**: today members can change the phone tabs through the Dock; this removes that.
  - Community shows the unread DM count as a small `--t-cap` number to the right of the label
    (never a red bubble).
- **The You sheet** (opened by the avatar in the phone top bar, or `g y` on a keyboard tablet):

  ```
  ┌──────────────── sheet (Base UI Drawer, snap 92%) ────────────────┐
  │                         ── grabber ──                            │
  │ (A) 40  Aarav Sharma                                             │
  │         Level 4 · Byte                                           │
  │ ─────────────────────────────────────────────────────────────    │
  │ Progress                                                    ›    │ rows 48
  │ Saved                                                       ›    │
  │ Live                                     •                  ›    │
  │ Explore                                                     ›    │
  │ ─────                                                            │
  │ Shortcuts  (pins, then recents; same as the sidebar)             │
  │ ─────                                                            │
  │ Profile                                                     ›    │
  │ Settings                                                    ›    │
  │ Appearance             [ Light | Dark ]  (segmented, inline)     │
  │ Do not disturb                                   (switch)        │
  │ Admin (staff)                                               ›    │
  │ ─────                                                            │
  │ Sign out                                                         │
  └──────────────────────────────────────────────────────────────────┘
  ```

- **Parts**: `NavLink`s for tabs; Base UI **Drawer** (D35; https://base-ui.com/react/components/drawer)
  for the sheet, `--surface-3`, radius 12 12 0 0, grabber 36×4 `--hair` radius 4; rows from the kit
  `item.tsx`; segmented control from the kit `toggle-group.tsx`; switch from `switch.tsx`.
- **Features**:
  - Tap the current tab again: scroll that page to top (if already at the top, go to the area's own
    page — iOS behaviour).
  - Long-press a tab: nothing (no hidden gestures).
  - Prefetch on `touchstart` (§21).
  - Hidden on focus routes (reader, Solve, exam), inside open sheets, and when the on-screen
    keyboard is open (detect with `visualViewport` height shrinking by > 150px), so it never sits
    on the keyboard.
  - Minimises on scroll down? **No** (iOS 26 allows it, but labelled tabs that hide are harder for
    new users; the owner's "nothing needs hunting" rule wins).
  - The You sheet's Shortcuts rows support reorder by long-press drag (dnd-kit touch sensor) and
    "Move up/down/Unpin" in a row's `⋯`.
  - Deep link: `?sheet=you` opens it (used by push notifications that point to Settings).
- **States**: section turned off by Admin → the tab is removed and the bar shows four (never a
  disabled tab); first use → no badge; offline → unchanged; many unread → "99+".
- **Motion**: the tab bar does not move. The here line jumps (no slide). The sheet: translateY from
  100%, 400ms `--ease-sheet` (`cubic-bezier(0.32,0.72,0,1)`), follows the finger 1:1, dismiss on a
  flick above about 0.11 px/ms (Emil Kowalski standards, `research/06` §2.3). Reduced motion: a
  120ms fade.
- **Accessibility**: `<nav aria-label="Sections">`; each tab `aria-current="page"` when current;
  labels always visible (no icon-only); targets the full column × 56 (≥44). The sheet is a modal
  dialog with `aria-labelledby` the name, focus to its first row, Esc and swipe close, focus back
  to the avatar. Do not disturb switch announces its state.
- **Data and API**: `/api/settings` (`ui_shell.dnd`), `/api/chat/unread`.
- **Build steps**:
  1. Create `TabBar.tsx` and `YouSheet.tsx`; regenerate `components/sc/drawer.tsx` on Base UI
     Drawer (replacing the vaul version in phase 2).
  2. In `AppLayout.tsx` ink path, render `TabBar` below 768px; remove `MobileTabBar` from the ink
     path only.
- **Done when**:
  - [ ] Five labelled tabs at 360 and 430; the bar never covers the last row of any page
        (`main` gets `padding-bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + 16px)`).
  - [ ] You sheet opens, drags, closes; all rows work; focus returns.
  - [ ] axe 0; screenshots light/dark at 360 and 430 with and without a home indicator.

---

## 6. The ⌘K command palette (`components/shell/palette/Palette.tsx`)

- **Job**: one door to every place, lesson, problem, GATE question, person and action, by name,
  alias or voice, that teaches its own shortcuts.
- **Today** (`components/layout/CommandPalette.tsx`, 477 lines, custom list, not cmdk;
  `p_overlay_palette.png`):
  - Opens on a wall of about 12 "Actions" (Jump to GATE Daily, Open the Courses map, Jump to
    Profile, Surprise me, Switch to light mode, Change style or theme…, View my profile, Change my
    avatar, Keyboard shortcuts, Log out, Mirror Run, Ask NexoraGuru AI) before any real result.
  - Duplicates ("Jump to Profile" and "View my profile"); "Log out" among daily actions; category
    text repeated on the right ("Appearance", "Appearance"); a footer legend; the placeholder is
    cut off on phones; theme entries for retired themes (`THEMES`).
  - A frosted dimmed backdrop (blur is banned, D13).
- **Target layout**:

  Desktop: centred, top at 20vh, width 640, max height 60vh, `--surface-3`, radius 12,
  `--shadow-float` (dark: no shadow, inset top highlight), page scrim `rgb(13 14 18 / .4)` dark /
  `rgb(21 25 34 / .2)` light, **no blur**.

  ```
  ┌──────────────────────────────── 640 ─────────────────────────────────┐
  │ 16 ⌕  [Theme ›]  Search or type a command                     🎙  esc │ 48 input, t-ui 16
  ├──────────────────────────────────────────────────────────────────────┤ hairline
  │ Recent                                         (t-cap, --text-3, 24) │
  │  ▤  Binary search › Lower bound                Courses          ↵    │ 40 rows
  │  G  GATE 2024 · Q12                                                  │
  │  ⟨/⟩ Two Sum                                                         │
  │ On this page                                                         │
  │  ▶  Run code                                              ⌘ ↵        │
  │  ⤒  Submit                                              ⌘ ⇧ ↵        │
  │  ✎  Dry run                                                Alt D     │
  │ Go to                                                                │
  │  ◎  Community                                               G M      │
  │  ⏏  Review queue                                            G R      │
  │  … 9th row cut in half to show there is more (Superhuman)            │
  └──────────────────────────────────────────────────────────────────────┘
  ```

  Phone: a full-height sheet from the top (Base UI Dialog styled full screen), input autofocus,
  rows 48px, the mic inside the input on the right, "Cancel" text button instead of `esc`.

- **Parts**:
  - Engine: **cmdk 1.1.1** (MIT, https://github.com/pacocoursey/cmdk) via the regenerated
    `components/sc/command.tsx` (`CommandDialog`, `CommandInput`, `CommandList`, `CommandGroup`,
    `CommandItem`, `CommandShortcut`, `CommandEmpty`). Use `shouldFilter={false}` and rank
    ourselves (`palette/rank.ts`), because results come from several async sources.
  - Dialog: Base UI Dialog (inside the shadcn `CommandDialog`), no open/close animation.
  - Row: 16px icon `--text-2` · label `--t-sm` `--text`, matched characters in weight 600 (not
    colour) · right: hint `--text-3` only when needed (e.g. "Courses" for a lesson's subject) **or**
    the shortcut as `Kbd`s, never both and never a category word (the group header says it).
  - Breadcrumb chip in the input for nested pages: `--surface-2`, radius 4, `--t-cap`, "Theme ›".
  - Mic: the kit icon button with `MicPill` behaviour inline (§18).
- **Features** (Superhuman — https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/;
  Raycast action panel — https://manual.raycast.com/action-panel; Linear):
  - **Open**: ⌘K / Ctrl+K anywhere, `/` when not typing, the sidebar search row, the phone Search
    icon. **The same key closes it** and focus returns to where it was.
  - **Empty query** (changed by the owner's premium brief, 2026-12-18: nothing hidden; was "at
    most 8 rows"): Recent (≤3, from `lib/recentSearches.ts`), On this page (≤3, the page's own
    `useVoiceAction` actions, ranked first — context ranking), Go to (every area but the current
    one) and More places (≤6: Explore, Inbox, Settings, past GATE questions, review, Engineering,
    contests), each row's icon in its area colour. The list scrolls.
  - **Typing**: sources searched in parallel, each capped at 5, merged by score into **at most 8
    visible rows**; each group with more ends in a "More in Problems (23) ›" row that opens a
    nested page listing all of them (scrollable, virtualised with `@tanstack/react-virtual`,
    installed, MIT). Sources and their APIs:

    | Group | Source | API (exists) |
    |---|---|---|
    | Pages | `pages/explore/features.ts` + `nav.ts` areas, with aliases | client only |
    | Lessons, Subjects, Skills | `lib/lessonSearch.ts` (one index for lessons — AGENTS.md) | client index |
    | Problems | `lib/problemSearch.ts` | its current endpoint |
    | GATE questions | ids ("GATE 2019 Q23", "cs-2019-23") and text | `GET /api/gate/questions?q=` (`src/routes/gate.js`) |
    | People | usernames and names | `GET /api/social/search` (`src/routes/social.js`) |
    | Actions | the voice Action Graph registry (`voice/actions/useVoiceAction.ts` `useActionList`) | client only |
    | Ask Guru | always the last row: "Ask Guru: “…”" | opens §8 with the query |

  - **Aliases and Hinglish**: add an optional `keywords?: string[]` to `VoiceAction`
    (`voice/actions/types.ts`) and to `features.ts` entries. Matching uses label + keywords +
    the action's `say.en`/`say.hi` phrases (so "chalao" finds Run, "theme" finds Light/Dark).
    When an alias matched, show it after the label in `--text-3`: "Switch to light (theme)".
  - **Ranking** (`palette/rank.ts`, tested): score = text match (prefix > word start > fuzzy, via
    the existing matcher in `voice/actions/match.ts` where possible) × source weight (this page's
    actions 1.3, areas 1.2, recent 1.15, lessons 1.0, problems 0.95, GATE 0.95, people 0.9) +
    frecency (visits in the last 30 days, decayed). Typing an exact `g`-key label ("g r") returns
    that place first.
  - **Nested pages** (cmdk page stack; Backspace on an empty input pops; the chip shows where you
    are): "Go to GATE ›" (its ten sections), "Theme ›" (Light, Dark), "Sidebar ›" (Expanded, Icons
    only, Hidden), "Start focus timer ›" (25, 50, Custom…), "Language ›" (on Solve: the judge
    languages), "Ask Guru ›" (the input becomes a Guru prompt; the answer opens the Ask panel).
  - **Actions with shortcuts on every row**: the registry's `keys` render as `Kbd` with platform
    glyphs; this is how people learn shortcuts (Superhuman).
  - **Shell actions** registered by the shell (`components/shell/actions.ts`, via
    `useVoiceAction`): Pin this page / Unpin, Copy page link, Toggle sidebar (⌘\), Open Inbox (g i),
    Open Ask (⌘J), Start/stop focus timer, Switch to light/dark, Do not disturb on/off, Keyboard
    shortcuts (?), Reload to update (only when §17 is pending), Sign out (only when typed, with a
    confirm row "Sign out of NexoraGuru? ↵").
  - **Rare or dangerous actions only appear when typed** (Log out, Clear recents).
  - **Prefetch the highlighted row** (`prefetchIntent`, no 200ms wait inside the palette).
  - **Voice**: the mic in the input listens once (`voice/speech.ts` `listenOnce`), writes the
    transcript into the input, and if `voice/actions/match.ts` matches a command, puts it first as
    "Run: Next question" so Enter runs it. Questions go to the "Ask Guru" row.
  - **Exam mode** (a test is running, `examActive`): only actions whose new field
    `scope: 'exam'` is set are listed (go to question N, mark for review, clear response,
    calculator, question palette); no search, no Guru (`research/10` §1 note 4; D43).
  - **Speed**: opens in < 50ms after the chunk is loaded (it is idle-loaded as today, with the
    queue in `layout/palette.ts` so an early ⌘K is honoured).
- **States**:
  - Loading a source: the group shows one skeleton row (40px) after 150ms, kept ≥ 300ms
    (`Delayed`, §21); other groups show as they arrive without reordering rows above the
    highlighted one.
  - No results: "No results for “xyz”." then two rows: "Search all problems for “xyz”" and "Ask
    Guru: “xyz”", plus close matches from the lesson index when its fuzzy score is low but
    non-zero ("Did you mean Dijkstra?").
  - Error from one source: that group shows one muted row "Couldn't search problems · Retry"
    (Enter retries); the rest still work.
  - Offline: only client sources (pages, lessons, actions, recents) and a muted line "Offline:
    searching this device only."
  - Signed out: not mounted.
  - Section off by Admin: its pages and actions are filtered out (`pathOn`).
- **Motion**: **none** on open or close (Raycast and Kowalski: used hundreds of times a day). The
  highlighted row's background changes without transition. Nested page swap: instant.
- **Accessibility**: cmdk gives `role="combobox"` on the input with `aria-expanded`,
  `aria-controls` the listbox, `aria-activedescendant`; groups have `role="group"` with
  `aria-labelledby` the header; each option's accessible name includes its shortcut
  ("Run code, Command Enter"). A polite live region announces "8 results" after typing pauses
  400ms. Focus is trapped; Esc closes; focus returns to the trigger or the previously focused
  element. Rows 40px (48 on phone).
- **Data and API**: existing endpoints above. Server work: none. Tests: `tests/palette-rank.test.js`
  (ranking, aliases including Hinglish from `docs/voice/tests/commands.json`, exam scope filter,
  8-row cap).
- **Build steps**:
  1. `npx shadcn@latest add command` (Base UI flavour) via `client/scripts/ui/import-shadcn.mjs`.
  2. Write `palette/sources.ts` (one async function per source, all with `AbortController`),
     `palette/rank.ts`, `palette/Palette.tsx`, `palette/pages/{GateSections,Theme,Sidebar,Timer,
     Language,AskGuru,MoreResults}.tsx`.
  3. Extend `VoiceAction` with `keywords?: string[]` and `scope?: 'exam'`; add keywords to the
     global actions in `voice/actions/GlobalActions.tsx`.
  4. Keep `layout/palette.ts` (`openCommandPalette`, the queue) as the only way to open it; point
     its lazy import at the new palette under the switch.
  5. Remove the theme entries (`THEMES`) from the ink palette (D39: Light/Dark only).
- **Done when**:
  - [ ] Empty palette shows every area and the most-used places; typing shows ≤ 8 rows plus "More" rows.
  - [ ] Every registry action with keys shows them; Log out appears only when typed.
  - [ ] Hinglish alias test cases pass; exam mode lists only exam-safe actions.
  - [ ] Opens with no animation; focus returns; axe 0 in light and dark; phone sheet at 360.

---

## 7. Keyboard: the keymap and the shortcut sheet (`keys/keymap.ts`, `keys/ShortcutSheet.tsx`)

- **Job**: make the whole site usable from the keyboard with one source of truth, and show every
  key on `?`, with a setting to turn single-letter keys off.
- **Today**:
  - `components/layout/ShortcutsDialog.tsx` handles `?` and `g` + key (900ms window), with a typing
    guard (inputs, contenteditable, `.monaco-editor`). Its labels are a hand-written `LABELS` map
    that can drift from `GO_SHORTCUTS` in `config/nav.ts`.
  - Global keys are also bound in `AppLayout.tsx` (⌘K, `/`), `CommandPalette.tsx` (⌘K, `/`),
    `GlobalActions.tsx` and `AgentPanel.tsx` (⌘J), each with its own guard.
  - There is no way to turn off single-letter keys (WCAG 2.1.4 asks for one).
- **Target layout** (the `?` sheet): a dialog 720 wide (phone: a full sheet), `--surface-3`,
  radius 12.

  ```
  ┌──────────────────────────────── 720 ──────────────────────────────────┐
  │ Keyboard shortcuts                                     [ Search keys ] ✕│ 56
  ├──────────────────────────────────────────────────────────────────────┤
  │ This page · Solve                  │ Go to                            │ two columns, gap 32
  │  Run code                  ⌘ ↵     │  Home                     G  H   │ rows 32, hairlines
  │  Submit                  ⌘ ⇧ ↵     │  Courses                  G  C   │
  │  Dry run                   Alt D   │  GATE                     G  G   │
  │ General                            │  Practice                 G  P   │
  │  Search and commands       ⌘ K     │  Community / Messages     G  M   │
  │  Ask Guru                  ⌘ J     │  Live                     G  L   │
  │  Toggle sidebar            ⌘ \     │  Progress                 G  Y   │
  │  Voice command             Alt M   │  Saved                    G  B   │
  │  This sheet                ?       │  Inbox                    G  I   │
  │  Undo                      ⌘ Z     │  Review queue             G  R   │
  │ Lists                              │  Explore                  G  E   │
  │  Move / open      J K  ↵           │  Settings                 G  S   │
  ├──────────────────────────────────────────────────────────────────────┤
  │ Single-letter shortcuts  [on]   Turn off if they clash with your tools │ 48 footer
  └──────────────────────────────────────────────────────────────────────┘
  ```

- **Parts**: kit `dialog.tsx` (Base UI Dialog), `kbd.tsx`, `input.tsx` (search field, 32px),
  `switch.tsx`; sections are `<section>` with an `h3` (`--t-sm` 600) and a `<dl>` of rows.
- **Features**:
  - **One keymap** (`keys/keymap.ts`): `{ id, keys: string, scope: 'global' | 'page' | 'list' |
    'exam', single: boolean, run, label }`. It is filled from the voice Action Graph registry (each
    action's `keys`) plus the shell's own bindings, so the sheet, ⌘K rows and the real handlers can
    never disagree (`research/10` §3.2).
  - **Engine**: `tinykeys` 3 (MIT, about 1 KB; sequences like `"g i"` with a 1000ms timeout and
    `$mod` = ⌘ on Mac, Ctrl elsewhere —
    https://cdn.jsdelivr.net/gh/jamiebuilds/tinykeys@main/README.md). One `useKeys()` hook mounted
    in `InkShell`; pages register page-scope keys through `useVoiceAction` (they already do).
  - **Global keys**: `$mod+k` palette, `/` palette, `$mod+j` Ask, `$mod+\` sidebar, `[` sidebar
    (not on reader routes), `alt+m` mic, `?` this sheet, `$mod+z` undo (outside fields, §14),
    `g h|c|g|p|m|l|y|b|i|r|e|s|a` (the table in §1.4). Escape closes the top-most overlay.
  - **List keys** (any list built with the shared `Row` from phase 2): `j`/`k` move, `Enter` open,
    `x` select, `Shift+x` range, `e` done, `s` save (Linear — https://linear.app/docs/inbox).
  - **Typing guard**: no single key fires while focus is in an input, textarea, select,
    contenteditable, Monaco, CodeMirror or the board (copy `isTyping` from `ShortcutsDialog.tsx`
    and add `.cm-editor` and `[data-board]`).
  - **Never take browser keys** (⌘L, ⌘T, ⌘W, ⌘R, ⌘N); match `e.key`, not `e.code`, so other
    keyboard layouts work (Vercel — https://vercel.com/design/guidelines).
  - **Single-letter shortcuts setting** (GitHub's pattern —
    https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts): the switch in the
    sheet's footer and in Settings → Keyboard (`ui_shell.singleKeys`, default on). Off: every
    binding with `single: true` (`g` sequences, `?`, `/`, `[`, `j`, `k`, …) is ignored; modifier
    keys stay. The sheet then shows those rows in `--text-3` with "off".
  - **Opens on the current page's group first**; the search field filters rows by label and key.
  - **Exam scope**: during a test only `exam` bindings work, and `?` shows only them.
  - **Printable**: a "Print" text button in the sheet prints a one-page cheat sheet (print CSS:
    two columns, no chrome).
- **States**: no page keys → "This page" section hidden; single keys off → as above; search with no
  match → "No shortcut matches “xyz”."
- **Motion**: dialog fade + scale 0.97→1, 280ms `--ease-enter` in, 200ms out (D19); opened from
  `?` it appears **without** animation (keyboard-started). Reduced motion: 120ms fade.
- **Accessibility**: `role="dialog"` with `aria-labelledby`; focus to the search field; each row
  reads "Run code: Command Enter" (keys in `aria-label`, since `<kbd>` glyphs read poorly);
  `aria-keyshortcuts` on the real controls across the site come from the same keymap.
- **Data and API**: `/api/settings` `ui_shell.singleKeys`.
- **Build steps**:
  1. `cd client && npm i tinykeys@3`.
  2. Write `keys/keymap.ts`, `keys/useKeys.ts`, `keys/ShortcutSheet.tsx`.
  3. Under the switch, unmount `ShortcutsDialog.tsx` and remove the duplicate listeners from the
     ink path of `AppLayout.tsx` (keep `queuePalette` behaviour inside the keymap).
  4. Test `tests/keymap.test.js`: no two bindings share keys in one scope; with `singleKeys` off no
     single binding fires; `?` lists every registered key.
- **Done when**:
  - [ ] Every key in the sheet works, and every working key is in the sheet.
  - [ ] Single-letter keys can be turned off and the setting syncs to the account.
  - [ ] Keyboard-only pass on `/hub`, `/problems`, `/social`: every control reachable, focus visible.
  - [ ] axe 0; light, dark, 360.

---

## 8. The right panel and the Ask (Guru) panel shell (`panels/RightPanel.tsx`, `panels/AskPanel.tsx`)

The **content** of the Guru panel (messages, hint ladder, Leak Guard refusal, citations, composer)
is planned in `05` (phase 12c). This section builds the **container** that Ask, Inbox and quick
chat share, and the Ask header.

- **Job**: let Guru, the Inbox and a chat sit beside any page without covering it, and come back
  the way you left them.
- **Today**:
  - `components/layout/AgentPanel.tsx` (516 lines) is a floating box titled "NexoraGuru AI" with a
    sparkle tile, a mono "Viewing: Hub" chip, +, dock, minimise and close; and a floating round
    sparkle button (`.ai-fab`) bottom-right of every page that covers content
    (`p_social_tab_friends.png`: it covers "Search people").
  - Quick chat (`components/social/chat/QuickChat.tsx`, `quick.css`) is a different panel with its
    own sizes and its own breakpoint (`quickChatFits()` = 900px).
- **Target layout** (one container, three contents; `research/16` §1 shell C):

  | Width | Behaviour |
  |---|---|
  | ≥ 1280 | **Docked**: a grid column on the right (`--rp-w`, default 400, resizable 360–560); the page reflows; no scrim |
  | 1024–1279 | **Floating**: 400 × min(640, 100dvh − 64), fixed 16px from the right and 56px from the top, `--surface-3`, radius 12, `--shadow-float`; page not covered beyond its footprint; no scrim |
  | < 1024 | **Sheet**: Base UI Drawer from the bottom (phone) with snap points 50% and 92%, or from the right at 400 (tablet) |

  Docked, Ask:

  ```
  ┌──────────────────────────── 400 ─────────────────────────────┐
  │ 16 Guru                On: Binary search · Hint 2 of 6  ⋯  ✕ │ 48 header, hairline under
  ├──────────────────────────────────────────────────────────────┤
  │                                                              │
  │   content from 05 (messages, hints, composer)                │
  │                                                              │
  └──────────────────────────────────────────────────────────────┘
  ▐ 4px resize handle on the left edge
  ```

  Phone sheet: grabber, the same 48px header, content, composer pinned above the keyboard
  (`visualViewport`), no tab bar under it.
- **Parts**: `RightPanel` = an `<aside>` with `aria-labelledby` its title, a resize separator
  (same component as §3, mirrored), and a header slot; kit `drawer.tsx` (Base UI Drawer) below
  1024; kit `dropdown-menu.tsx` for `⋯`; kit `button.tsx` icon for close.
- **Features**:
  - **One panel at a time** in the right slot: opening Inbox while Ask is open swaps them; the
    store remembers each panel's last scroll and draft.
  - **Remembered**: open or closed, which panel, width, and (Ask) docked vs floating
    (`nexora:shell`). Opening on a new page keeps it open (Slack huddle docked toolbar —
    https://its.umich.edu/communication/collaboration/slack/update/u-m-slack-january-2026-new-feature-summary).
  - **Minimise** = close; there is no "minimised bubble" (no floating button that covers content,
    banned list).
  - **Ask header**: "Guru" (never "NexoraGuru AI", no sparkle tile), the context as plain
    `--t-cap` `--text-3` text ("On: Two Sum · Hint 2 of 6"), from today's `chipsFor` page context;
    `⋯` menu: New chat, Stop sharing this page with Guru (switch), Float / Dock, History, Report a
    problem; close ✕.
  - **Open**: top-bar Ask, `⌘J`, ⌘K "Ask Guru ›", the in-page "Stuck?" strip (05), a lesson's
    "Ask about this", voice ("Guru se poocho"). Opening with a seed (`openAssistantEvent(seed)`,
    `context/AgentContext.tsx`, exists) fills the composer.
  - **Deep link**: `?panel=ask` (and `?panel=inbox`, `?panel=chat&c=<id>`) opens the panel on load;
    the shell then removes the parameter with `replace` and keeps the state in the store, so URLs
    stay clean but shared links open the panel (`research/10` §4.10).
  - **Resize** 360–560 with keyboard support; double-click resets to 400.
  - **Exam lock**: in a test the panel shows only "Guru is off during the test." (today's
    `examActive` lock, restyled).
  - **Tutor switched off** by Admin: Ask button and panel absent.
- **States**: loading content → the panel frame draws at once, content uses `Delayed` skeletons;
  error → `ErrorRow` with Retry inside the panel; offline → content shows "Guru needs a
  connection." with the last conversation readable; rate-limited and "Guru is resting" states are
  content states owned by 05.
- **Motion**: docked open: the panel's clip reveals from the right edge 220ms `--ease-enter`
  (the page column changes width once, at the start); floating: fade + scale 0.97→1 from the top
  right, 220ms; sheet: 400ms `--ease-sheet`. Opened by ⌘J: no animation. Close 25% shorter.
  Reduced motion: 120ms fade.
- **Accessibility**: docked/floating it is a **complementary** `<aside>`, not modal: focus moves
  into its first field on open, and `F6` cycles focus between sidebar, main and panel (a
  desktop-app convention; add it to the keymap). As a sheet (< 1024) it is modal with focus trap.
  Close returns focus to the trigger. The resize handle is a labelled separator.
- **Data and API**: content uses the existing agent endpoints (`src/routes/agent.js`:
  `POST /api/agent/chat`, `/api/agent/conversations`); none new for the shell.
- **Build steps**:
  1. Write `RightPanel.tsx` (three behaviours by width) and `AskPanel.tsx` (header + the existing
     panel body from `AgentPanel.tsx` mounted inside, unchanged until phase 12c).
  2. Under the switch, do not render `.ai-fab` (§24 deletes it at the flip).
  3. Move `quickChatFits()` (`components/social/chat/quick.ts`) to read the shell's breakpoints so
     the chat and Ask agree.
- **Done when**:
  - [ ] Docked, floating and sheet behaviours at 1440, 1100, 768, 360.
  - [ ] No floating AI button anywhere with the switch on.
  - [ ] Panel state survives navigation and reload; `?panel=ask` works.
  - [ ] axe 0; F6 cycles regions; light, dark, 360.

---

## 9. The Inbox (bell + panel) (`inbox/*`, `src/routes/inbox.js`)

The full `/inbox` page (split view, settings per type) is planned in `05` (phase 11). The shell
builds the **bell, the panel, the row, the triage actions and the API**, which the page reuses.

- **Job**: one place for everything that needs you (replies, mentions, requests, missed calls, room
  invites, admin broadcasts), which you can clear, snooze or save with one key.
- **Today**: `components/layout/Notifications.tsx` is a bell popover mixing friend requests,
  unread DMs, admin broadcasts and social activity (`SocialActivity`), with no actions on a row;
  `/social?tab=notifications` is a separate two-tab feed (`d_social_tab_notifications.png`: a big
  "Nothing here yet" box). The unread total also goes to the tab title (`setFaviconBadge`).
- **Target layout**: the bell opens the Inbox in the **right panel** (§8) on desktop, a sheet on
  phones.

  ```
  ┌──────────────────────────── 400 ─────────────────────────────┐
  │ Inbox                               Mark all read   ⋯     ✕  │ 48
  │ [ Priority 3 ]  All                                          │ 40 tabs (underline, --link)
  ├──────────────────────────────────────────────────────────────┤
  │ Today                                                        │ 24 group label t-cap --text-3
  │• (A) Asha replied to your post “Why is heap sort…”     2m    │ 56 row (detailed)
  │      “You forgot the off-by-one at…”                         │
  │  (R) Rohan, Meera and 3 others liked your post        1h     │ aggregated, stacked avatars ×3
  │  ☎   Missed video call from Asha · Call back          3h     │
  │ Yesterday                                                    │
  │  ⓘ   Admins: Maintenance tonight 11 pm–12 am          1d     │
  └──────────────────────────────────────────────────────────────┘
  hover/focus on a row: the time is replaced by [Done E] [Snooze H] [Save S]
  ```

  - Row (`InboxRow.tsx`, the shared list row from phase 2): 6px ink unread dot at the left edge,
    avatar 32 or a 16px quiet glyph on `--surface-2` radius 8, one sentence with the **actor in
    600** and the object title in `--text`, an optional one-line quote in `--text-2`, time `--t-cap`
    tabular right. Unread rows are not bold beyond the actor (no weight change on read, Rauno).
  - Density switch in `⋯`: Detailed (56) / Dense (40) (Slack's switch —
    https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack).
- **Parts**: `RightPanel` (§8); kit `tabs.tsx` (underline variant, `--link` 2px for the selected tab
  per D3); kit `item.tsx` rows; kit `dropdown-menu.tsx` (Snooze menu); kit `avatar.tsx`; kit
  `context-menu.tsx`.
- **Features** (Linear Inbox — https://linear.app/docs/inbox,
  https://linear.app/changelog/2026-09-03-priority-inbox; GitHub —
  https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox):
  - **Tabs**: Priority (replies, mentions, friend and message requests, missed calls, room and
    lecture invites, "Let speak" from a teacher, admin broadcasts, review due, test reminders) and
    All (adds likes, follows, reposts). Priority count in the tab.
  - **Triage**: Done `e` (removes, kept 30 days in "Done" filter), Snooze `h` (1 hour, This evening
    8 pm, Tomorrow 9 am, Next week Monday 9 am, Pick a time… — times in the member's time zone),
    Save `s` (kept until unsaved), Mark read/unread `u`, Mute thread `⇧m`, Mark all read `⌥u`.
    Every action is **optimistic** with Undo (`z` or ⌘Z) via `lib/mutate.ts` and `lib/undo.ts`.
  - **Snooze rule** (Linear): a snoozed item comes back at its time, or earlier if new activity
    arrives on the same thing.
  - **Aggregation**: likes and follows on the same object in the same day collapse into one row
    ("Rohan, Meera and 3 others liked…"); messages from one chat collapse into one row with a count.
  - **Keyboard in the panel**: `j`/`k` move, `Enter` opens (and marks read), `x` selects,
    `Shift+x` range, then `e`/`h`/`s` on the selection (bulk bar at the panel bottom with the count
    and actions, Esc clears).
  - **Open a row**: navigates to the exact place (the post and comment, the chat, the room, the
    review queue); on ≥1280 the panel stays open beside it.
  - **Filters** in `⋯`: Unread first, Show snoozed, Show done, Saved.
  - **Bell**: a 32px icon button; a 6px ink dot when anything in Priority is unread; the Priority
    count only in its accessible name and the tab title (`(3) NexoraGuru — …`, existing
    `setFaviconBadge`). No red bubble.
  - **Live** over the socket: new rows insert at the top without moving the row you are on (a muted
    "2 new · Show" line appears above when you are scrolled down, `research/10` §2.4).
  - **Do not disturb** (account menu) stops the alert toasts and sounds, never the Inbox itself.
  - **Settings link** in `⋯` → Settings → Notifications (per-type controls, planned in 06).
- **States**:
  - Loading: 5 skeleton rows of the exact row height after 150ms (kept ≥ 300ms).
  - Empty Priority: one muted line "You're all caught up." and nothing else (no box, no mark).
  - Empty All on first use: "Replies, mentions and invites will show here."
  - Error: `ErrorRow` "Couldn't load your inbox · Retry".
  - Offline: last loaded rows stay readable (from the `useApi` cache), actions queue and show a
    "will sync" tick; header shows "Offline".
  - Many items: virtualised list (`@tanstack/react-virtual`), paged by cursor 50 at a time; at most
    2,000 open items kept (Linear's limit), older ones auto-done.
  - Section off (social off): only non-social kinds appear.
- **Motion**: a row removed by Done or Snooze fades out over 120ms and the list closes the gap
  instantly (never animate height: it is layout work; Vercel: deletions instant, with Undo). Keyboard-triggered triage: no animation.
  Reduced motion: no fade.
- **Accessibility**: the list is `role="listbox"` with `aria-multiselectable` when selecting, or a
  plain list of links otherwise; the row's accessible name is the full sentence plus "unread";
  actions are real buttons with names and `aria-keyshortcuts`; Undo toasts are `role="status"`;
  the bell's name is "Inbox, 3 new". Tab panel pattern for Priority/All.
- **Data and API** (new; the Inbox gathers what already exists):
  - Sources (all exist): `social_notifications` (`src/routes/social.js` `GET
    /api/social/notifications`), friend requests (`/api/friends/:username/requests`), chat unread
    (`GET /api/chat/unread`, `src/routes/chat.js`), admin broadcasts (`GET /api/site/status`
    `broadcasts`), missed calls and room invites (from `src/routes/live-rooms.js` ring events —
    store a row when a ring times out or is declined), review due (`src/gate/` review queue count).
  - New table in the **core** store (`docs/ops/DATA_SPLIT.md`: no statement may touch two stores),
    created in `src/db.js` migrations:

    ```sql
    CREATE TABLE IF NOT EXISTS inbox_state (
      username   TEXT NOT NULL,
      item_key   TEXT NOT NULL,          -- 'social:123', 'chat:45', 'friend:asha', 'broadcast:7', 'call:abc', 'review:2026-12-16'
      state      TEXT NOT NULL,          -- 'done' | 'snoozed' | 'saved' | 'read' | 'muted'
      until_at   INTEGER,                -- snooze end (ms)
      seen_at    INTEGER,                -- activity time when snoozed, for "new activity cancels snooze"
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (username, item_key)
    );
    ```

  - New router `src/routes/inbox.js` with `src/inbox.js` (pure functions for merge, aggregate and
    snooze rules):
    - `GET /api/inbox?tab=priority|all&filter=unread|snoozed|done|saved&cursor=` → `{ items,
      nextCursor, counts: { priority, all } }`.
    - `POST /api/inbox/items/:key/state` body `{ state, until? }` (idempotent; `Idempotency-Key`
      header honoured as in `lib/mutate.ts`).
    - `POST /api/inbox/read-all` body `{ tab }`.
    - Socket event `inbox:changed` to the member's room when a source writes (emit from the places
      that already emit `chat:message` and `friend-request-received`).
    - Auth: `requireAuthenticatedUser`; a member only ever reads their own rows.
  - Tests `tests/inbox.test.js` (start the server with `tests/helpers/free-port.js`): merge order;
    aggregation of likes; snooze returns at time; new activity cancels snooze; done hidden and
    listed under `filter=done`; read-all; another member's key refused; no code in previews (repo
    rule: push and alerts never show code).
- **Build steps**:
  1. Server: table, `src/inbox.js`, `src/routes/inbox.js`, mount in `src/server.js` next to the
     chat router; tests.
  2. Client: `inbox/useInbox.ts` (the `useApi` cache key `inbox:<tab>`, socket refetch),
     `InboxRow.tsx`, `InboxList.tsx`, `InboxPanel.tsx`; the bell in `TopBar.tsx`.
  3. Add the route `/inbox` rendering `InboxList` full-width inside the Ledger template (§20) until
     phase 11 builds the split view.
  4. Under the switch, stop mounting `components/layout/Notifications.tsx`.
- **Done when**:
  - [ ] Every row kind from today's bell appears, with the right link.
  - [ ] Done, Snooze, Save, Read, Mute, Read all work by mouse and keys, with Undo, optimistically.
  - [ ] `tests/inbox.test.js` passes; `npm test` green.
  - [ ] axe 0; light, dark, 360 (sheet); 1,000 fake items scroll smoothly (INP ≤ 200ms).

---

## 10. Quick chat panel shell (`panels/ChatPanel.tsx`)

- **Job**: keep one chat open beside any page, with "Send this page" one tap away.
- **Today**: `components/social/chat/QuickChat.tsx` + `quick.css` + `quick.ts` (open state, last
  chat, `quickChatFits()` at 900px); opened by the top-bar chat icon and by message alerts.
- **Target**: it becomes the third content of the shared right panel (§8): header 48 with a back
  chevron (to the list of the 8 most recent chats + search), the chat name, "Open in Messages"
  (icon button, goes to `/social?tab=messages&c=<id>`), close. The message list and composer are
  the **same components** as Messages (`Thread.tsx`, `Composer.tsx`, `MessageItem.tsx`; restyled in
  phase 11). "Send this page" becomes a removable chip inside the composer showing the current
  page title and path (Raycast composer chips — https://www.raycast.com/changelog/macos/0-56.md).
- **Features**: opened from a message alert's "Open", ⌘K "Open quick chat" and
  `?panel=chat&c=<id>` (no extra key: `g m` already opens Messages); remembers the last
  chat and the draft per chat; Enter sends, Shift+Enter new line; unsend within 10s via Undo
  (`research/10` §3.4; the server delete endpoint exists in `src/routes/chat.js`, confirm before
  wiring); never `scrollIntoView` inside the chat (AGENTS.md rule), scroll the list itself.
- **States**: no chats → "Start a chat" + "Find people" (opens ⌘K People page); loading/error/offline
  as §8; a blocked or deleted chat → the panel shows the reason and a "Close" button.
- **Motion, accessibility**: as §8. The message list is `role="log"` with `aria-live="polite"` for
  new messages in the open chat only.
- **Data and API**: existing `src/routes/chat.js` endpoints and socket events. Nothing new.
- **Build steps**: write `ChatPanel.tsx` hosting the existing `QuickChat` body; replace the top-bar
  chat icon (removed, D25) with these entry points; point `openChat()` in `quick.ts` at the shell
  store.
- **Done when**: [ ] chat stays open across pages at ≥1280; [ ] "Send this page" chip sends the
  current address; [ ] no page scroll when messages arrive; [ ] axe 0; light, dark, 360.

---

## 11. Message alert toasts (`alerts/MessageToast.tsx`)

- **Job**: show a new message wherever you are, let you reply in place, and stay quiet when you
  are busy.
- **Today**: `components/social/MessageAlerts.tsx` renders its own cards (picture, name, text,
  quick reply, a soft chime from `chime()`), listening to `chat:message`; muted chats and the open
  chat stay quiet (keep that logic exactly).
- **Target layout** (`research/16` §7): Sonner `toast.custom` in a **separate Toaster** with
  `id="alerts"`, top-right on desktop (16px from the top bar and the right edge), top-centre on
  phones; width 360; `--surface-3`, radius 12, `--shadow-float`.

  ```
  ┌──────────────────────────── 360 ─────────────────────────────┐
  │ (A)32  Asha Verma · DSA group          2m              ✕     │
  │        Did you try the two-pointer version first? It…        │ 2 lines max
  │        [ Reply…                                 ] [Open]     │ on hover / focus only
  └──────────────────────────────────────────────────────────────┘
  ```
- **Features**: stack at most 3, newest on top, older ones compress behind (Sonner's stack);
  messages from the same chat merge into one card with "3 new messages"; code is never shown
  ("Sent code (C++, 24 lines)"; repo rule); auto-dismiss after 6s, paused on hover or focus;
  inline reply sends through the existing chat API and turns the card into "Sent" for 1.5s;
  "Open" opens the quick chat (§10) on wide screens or Messages on phones; Do not disturb and quiet
  hours (22:00–07:00 by default, `research/10` §7) silence both card and chime, the Inbox still
  gets the row. The chime stays on by default (sound 3 in `research/10` §9.1).
- **States**: muted chat or chat open → nothing; offline → nothing (messages arrive on reconnect
  and go to the Inbox only); many at once → merged per chat, max 3 cards.
- **Motion**: Sonner's 400ms `ease` enter from the top, interruptible; swipe right (desktop drag)
  or up (phone) to dismiss. Reduced motion: fade only.
- **Accessibility**: each card is `role="status"` (polite), never steals focus; `F8` (Sonner's
  hotkey, keep it and list it in `?`) moves focus to the newest card; the reply field has a label
  "Reply to Asha"; ✕ has "Dismiss".
- **Data and API**: existing socket `chat:message`, chat send endpoint.
- **Build steps**: port the logic of `MessageAlerts.tsx` into a hook `useMessageAlerts()` that calls
  `toast.custom(<MessageToast/>, { toasterId: 'alerts', id: 'chat:'+id })`; mount the alerts
  `Toaster` in `InkShell`; under the switch stop rendering `MessageAlerts` from `App.tsx`.
- **Done when**: [ ] same-chat merging; [ ] reply in place; [ ] DND silences; [ ] never shows code;
  [ ] axe 0; light, dark, 360.

---

## 12. The ongoing-call capsule (`call/CallCapsule.tsx`)

- **Job**: while you are in a call and look at another page, show it in one glance and get you back
  in one click.
- **Today**: `components/live/OngoingCall.tsx` (+ `ongoing.css`) is a full-width slim bar on every
  page with the room, time, mute, "Back to call" and hang up; it also hosts the audio sinks
  (`Sinks`, `Sink`) that keep remote audio playing — **keep those sinks exactly**.
- **Target layout** (Apple Live Activities rules —
  https://developer.apple.com/design/human-interface-guidelines/live-activities; `research/16` §15):
  in the top bar's centre slot, 32px tall, radius 8 (not a pill, D15), `--surface-2`:

  ```
  [ ● DSA doubts · 12:40   🎙 ]          collapsed, max width 320
  ┌─────────────────────────── 320 ────────────────────────────┐  expanded on hover (300ms rest) / click on chevron / long-press
  │ DSA doubts                                    12:40         │
  │ (A)(R)(M)(+3)   Asha is speaking ▂▃▅                         │
  │ [Mute] [Camera] [Sharing: on]           [Return]  [Leave]    │  Leave in --err text with icon
  └─────────────────────────────────────────────────────────────┘
  ```

  - Dot: 6px `--ok` (in a call is a state; D3). Room name `--t-sm` 500, truncated at 20 characters.
    Elapsed time Inter `tnum`, NumberFlow for minutes. One control: mute (HIG: at most one).
  - Click anywhere else on the capsule: return to the room at the exact view
    (`/live/:code`, with the panel that was open).
  - "Sharing" label when you share your screen; never the shared window's title.
  - Phone: a 36px full-width row under the top bar with the same content; expanded = a bottom sheet.
- **Features**: `⌘D` mute works from any page while in a call (the live keymap, `research/10` §6);
  the capsule disappears the moment the call ends; Document Picture-in-Picture "Pop out" in the
  expanded card where supported (`'documentPictureInPicture' in window`, Chrome/Edge 116+ —
  https://developer.chrome.com/docs/web-platform/document-picture-in-picture), else hidden.
- **States**: reconnecting → the dot becomes a `--warn` ring and the text "Reconnecting…"; muted by
  host → mute shows "Muted by host"; lecture viewer (no mic) → the control is "Raise hand".
- **Motion**: appears with a 120ms fade; expanding is a popover (220ms fade + scale 0.97 from the
  capsule); time digits roll only for minutes. Reduced motion: instant.
- **Accessibility**: a `role="group"` named "Ongoing call: DSA doubts"; the main area is a link
  "Return to DSA doubts, 12 minutes"; mute is a toggle button with `aria-pressed`; the expanded
  card is a non-modal popover; Leave asks nothing (it is reversible by rejoining) but focuses
  "Return" first.
- **Data and API**: `live/activeCall.ts` (`useActiveCall`), the existing live session object.
- **Build steps**: write `CallCapsule.tsx` reusing `Sinks` from `OngoingCall.tsx` (move `Sinks` and
  `Sink` to `live/sinks.tsx` so both can import them); mount in the top bar's centre slot.
- **Done when**: [ ] remote audio keeps playing on every page; [ ] one-click return; [ ] mute
  from any page; [ ] capsule gone at call end; [ ] axe 0; light, dark, 360.

---

## 13. The incoming-call card (`call/RingCard.tsx`)

- **Job**: let a friend's call reach you on any page and answer it in one move.
- **Today**: `components/live/CallRinger.tsx` (+ `ringer.css`): a card with avatar, name, "Voice
  call / Video call", Accept/Decline, a ringtone and a 45s timeout, on the socket's `live:ring` and
  `live:ring-cancel`. Keep all of that logic.
- **Target layout** (top-right, above alerts, `--z-ring`; phone: full-width at the top):

  ```
  ┌──────────────────────────── 360 ─────────────────────────────┐
  │ (A)48  Asha Verma                                            │
  │        Video call                                            │
  │        [ Decline ]   [ Accept ]                   ⌄ more      │ 40px buttons, radius 8
  │ ───────────────────────────────────────── countdown 45s      │ 2px line, --text at 30%
  └──────────────────────────────────────────────────────────────┘
  ```

  **Deviation from `research/16` §14**: research proposed round red and green buttons. D15 bans
  full radius except avatars and the stop, and D5/D3 keep colour for the primary and state. So:
  **Accept** = the ink primary button with a phone (or video) glyph and the word "Accept";
  **Decline** = a secondary button with the word "Decline". The `⌄` menu holds "Accept with audio
  only" and "Decline with message…" (presets "Can't talk, text me" and "Calling back in 10
  minutes"), as FaceTime's banner does
  (https://support.apple.com/en-la/guide/facetime/fctm84b4b9d0/5.0/mac/12.0).
- **Features**: `Enter` accepts, `Esc` declines; ring sound respects device mute and Do not
  disturb (DND: no sound, the card still shows; **OWNER**: or should DND hide it and only log a
  missed call?); missed or declined → a Priority Inbox row "Missed video call from Asha · Call
  back" (§9); with the tab hidden the existing Web Push notification carries Accept/Decline
  (`public/sw.js`).
- **States**: two calls at once → the second card stacks under the first; caller cancels → the
  card closes and a missed-call row is written; already in a call → the card says "You're in a
  call" and offers "Leave and accept".
- **Motion**: slides down 8px + fade, 220ms `--ease-enter`; countdown line is linear (constant
  motion is the one place `linear` fits); reduced motion: no slide, static line with "45 s" text
  updating every 5s.
- **Accessibility**: `role="alertdialog"` (exists) with `aria-labelledby` the caller name and
  `aria-describedby` "Video call"; focus moves to Accept, returns on close; announced assertively
  once; buttons 40px (≥24) and 44px on touch.
- **Data and API**: socket `live:ring`, `live:ring-cancel` (exist); new: write the missed-call row
  through the Inbox (`call:<ringId>` item key) on the server side in `src/routes/live-rooms.js`
  when a ring expires — test it in `tests/inbox.test.js`.
- **Build steps**: port `CallRinger.tsx` logic into `useRing()`; render `RingCard.tsx` in
  `InkShell`; stop rendering `CallRinger` from `App.tsx` under the switch.
- **Done when**: [ ] ring on any page, accept and decline by keys; [ ] missed call in Inbox;
  [ ] axe 0; light, dark, 360.

---

## 14. Toasts and Undo (`feedback/toast.ts`, `feedback/Toaster.tsx`, `lib/undo.ts`, `lib/mutate.ts`)

- **Job**: confirm a destructive action with a way back, and announce background events that have
  no place on the page; nothing else (D36).
- **Today**: `components/ui/Toast.tsx` wraps Sonner with `useToast()` (`success`, `error`, `info`,
  …); **78 files** call `useToast`, mostly for "Saved" and errors, which D36 moves inline.
- **Target layout**: Sonner `Toaster` (default id) bottom-right on desktop (24px from the edges;
  above the tab bar on phones: top-centre), width 360, `--surface-3`, radius 12, `--shadow-float`,
  `--t-sm` text, one action button (ghost) on the right, ✕ on hover.

  ```
  ┌──────────────────────────────── 360 ──────────────────────────┐
  │ Deleted “Graph notes”                               [ Undo ]  │ 48
  └───────────────────────────────────────────────────────────────┘
  ```
- **Features**:
  - **New API** (`feedback/toast.ts`): `toast.undo(label, { undo, route? })`,
    `toast.event(label, { action? })` (upload done, background job finished), `toast.blocked(label)`
    (rare: a global action that cannot run, e.g. Guru switched off).
  - **Undo stack** (`lib/undo.ts`, Linear — https://linear.app/changelog/undo-actions): 20 entries
    `{ label, undo(): Promise<void>, route }`; ⌘Z outside fields undoes the last entry, navigating
    back to `route` first if you moved; ⇧⌘Z redo where the action supports it. Fields, Monaco,
    CodeMirror and the board keep their own undo.
  - **Deferred deletes** (`research/10` §3.4): delete hides the item at once and shows "Deleted ·
    Undo" for 6s; the server call goes when the toast ends (or as a soft delete restored by Undo,
    where the endpoint supports it). Typed confirmation stays only for the irreversible cases
    (admin "sign everyone out", account deletion, ending a lecture for everyone).
  - **`lib/mutate.ts`**: `mutate({ key, optimistic, request, undo?, label })` updates the `useApi`
    cache, sends with an `Idempotency-Key`, rolls back and shows "Couldn't save · Retry" **inline
    where the control is** (not a toast) on failure. **Server**: a small dedupe table
    `idem_keys(key TEXT PRIMARY KEY, username, response, created_at)` in the **cache** store,
    rows kept 24h, applied by a middleware on POST/PATCH/DELETE when the header is present; test
    `tests/idempotency.test.js`.
  - **Compatibility**: `useToast()` keeps working (78 files). Under the switch, `success` and
    `info` become no-ops in production with a dev-only console warning naming the caller, and
    `error` shows a toast **only** if the page did not render the error inline; each page phase
    removes its calls. A script `client/scripts/ui/toast-audit.mjs` lists the remaining call sites
    for the PR description.
  - Persistent while hovered or focused; `F8` jumps to the toast region.
- **States**: offline → an undo for an offline-queued change still works (it cancels the queued
  write); several undos → stack of 3, newest on top.
- **Motion**: Sonner's 400ms `ease` enter, interruptible; reduced motion: fade.
- **Accessibility**: region `aria-label="Notifications"`; each toast `role="status"`; the Undo
  button names its object ("Undo delete Graph notes"); toasts never hold the only copy of an error.
- **Data and API**: `idem_keys` + middleware (new, tested).
- **Build steps**: write `toast.ts`, `Toaster.tsx` (two Sonner toasters: default and `alerts`),
  `lib/undo.ts`, `lib/mutate.ts`, the server middleware and table, the audit script; regenerate
  `components/sc/sonner.tsx`.
- **Done when**: [ ] ⌘Z undoes a deleted bookmark and returns you to its page; [ ] mutate rolls back
  on a forced 500; [ ] `tests/idempotency.test.js` green; [ ] toasts axe 0; light, dark, 360.

---

## 15. Errors: the global boundary and the page error (`feedback/AppErrorBoundary.tsx`, `feedback/PageError.tsx`)

- **Job**: when something breaks, say so plainly, keep the rest of the site working, and give one
  way to recover and one reference to report.
- **Today**: `components/layout/PageErrorBoundary.tsx` catches page errors with a serif display
  headline ("Sorry, this page tripped over itself."), an `ed-label` eyebrow, a mono reference
  (`NG-…`), a clay Retry button that reloads the whole window, and "Back to Today". There is no
  boundary above the frame: a crash in the top bar or a provider blanks the screen. A failed
  lazy chunk after a deploy (an old tab asking for a deleted file) shows the same apology.
- **Target layout** (page error, inside the main column; the shell stays):

  ```
  ┌──────────── content column, max 560, left-aligned at the page margin ────────────┐
  │  ⚠ 20px (--text-2)                                                               │
  │  This page didn't load            (H2 token, Inter 600; never the display serif) │
  │  It isn't anything you did. Try again; if it keeps happening, send us the         │
  │  reference.                       (t-ui, --text-2, max 60ch)                     │
  │  Reference NG-M4X2Q7  [Copy]      (t-cap, Inter tnum — not mono, D8)             │
  │  [ Try again ]  Reload page   Go to Home                                         │
  └──────────────────────────────────────────────────────────────────────────────────┘
  ```

  The **app-level** boundary (everything failed, shell included) draws the same block centred on
  `--bg` with the still mark (20px) above it, and only "Reload page" + "Copy details".
- **Parts**: kit `button.tsx` (primary ink for "Try again"; link-styled for the others),
  `CopyButton` (the unified copy control from phase 2: icon morphs to a check for 1.5s, "Copied"
  in a polite live region), `<Icon name="alert-triangle">`.
- **Features**:
  - **Try again** first re-renders the boundary (reset its key and re-run the page's data) without
    a full reload; only "Reload page" reloads.
  - **Chunk load failure** (`vite:preloadError` event, or an error whose message matches
    "Failed to fetch dynamically imported module"): show "NexoraGuru was updated. Reload to get
    the new version." with "Reload" as the primary, and reload to the new version automatically
    at once, at most once in two minutes (`reloadForNewVersion`; guard key `nexora:chunk-reload`
    in sessionStorage holds the last time). A missing `/assets/*` file is a 404 (never the page),
    and each deploy keeps the previous builds' files for 14 days, so old tabs rarely get here.
  - **Report**: errors post (deduplicated per reference) to a new `POST /api/client-errors`
    modelled on `POST /api/engineering/errors` in `src/routes/engineering.js` (anonymous,
    rate-limited, small JSON: route, message, stack first 2 KB with the component stack, build id,
    user agent family; no personal data, no page content); stored in the **logs** store; listed in
    Admin → Server health → Device errors (`GET /api/admin/client-errors`, `?ref=NG-…` finds one). Test `tests/client-errors.test.js` (rate limit, size limit, no auth needed,
    no username stored).
  - Section-level boundaries: panels (§8), the palette and each right-panel content get their own
    small boundary so a Guru crash never takes the page down (shows `ErrorRow` in the panel).
- **States**: offline when it failed → the sentence becomes "You're offline. This page will load
  when you're back." and Try again waits for `online`.
- **Motion**: none. **Accessibility**: `role="alert"` on the block; focus moves to the heading
  (`tabIndex={-1}`); buttons named; the reference is selectable text.
- **Build steps**: write both components; wrap `<Routes>` in `App.tsx` with `AppErrorBoundary`
  (ink path); in `InkShell` wrap the outlet with `PageError`'s boundary keyed by `location.key`;
  add the server route and test.
- **Done when**: [ ] a thrown page error leaves the sidebar and top bar working; [ ] Try again
  recovers without reload; [ ] a forced chunk 404 shows the update message; [ ] server test green;
  [ ] axe 0; light, dark, 360.

---

## 16. Offline and the connection chip (`feedback/ConnectionChip.tsx`, `feedback/useOnline.ts`)

- **Job**: tell you quietly when you are offline or the live connection dropped, and that your
  changes are safe.
- **Today**: no global offline signal; Community shows a permanent "Connected — updates arrive
  live" box (noise while fine, `research/16` §1).
- **Target layout**: a capsule in the top bar, left of Ask, shown **only** when something is wrong:

  ```
  [ ⌁ Offline · changes will sync ]      or      [ ↻ Reconnecting… ]
  ```

  32px, radius 8, `--surface-2`, `--t-cap` `--text-2`, icon `--warn`. Phone: a 32px row under the
  top bar with the same text.
- **Features**:
  - `useOnline()`: `navigator.onLine` + `online`/`offline` events + the socket's state
    (`client/src/lib/socket.tsx`: connected, reconnecting). "Offline" wins over "Reconnecting".
  - Click opens a popover: "You're offline. Reading, the review queue and answers you give are
    saved on this device and sent when you're back." plus the count of queued changes and "Try now".
  - The offline write queue and app-shell precache are **Should** items (`research/10` §2.7,
    `vite-plugin-pwa` MIT in `injectManifest` mode keeping the push handlers in `public/sw.js`).
    This phase only builds the chip and the queue counter API (`lib/mutate.ts` exposes
    `pendingCount()`); the service-worker precache is its own pull request listed in §26 and
    must exclude `/api/*`, `/pad/*`, `/snap/*`, `/live/d/*`, `/explain/pad/*` from the navigation
    fallback.
  - When back online: the chip changes to "Back online · 3 changes synced" for 3s, then hides.
- **States**: flapping network → hide/show is debounced 2s so the chip does not flicker.
- **Motion**: 120ms fade. **Accessibility**: `role="status"`, polite; text not colour carries the
  meaning; the icon is decorative.
- **Build steps**: write `useOnline.ts`, `ConnectionChip.tsx`; remove the permanent "Connected"
  box from Community in phase 11 (note it there).
- **Done when**: [ ] DevTools offline shows the chip within 1s and hides it after reconnect;
  [ ] socket drop shows "Reconnecting…"; [ ] axe 0; light, dark, 360.

---

## 17. Update available (`feedback/UpdateBanner.tsx`, `feedback/useUpdate.ts`)

- **Job**: when a new version is deployed, let an open tab move to it at a good moment, never by
  surprise.
- **Today**: nothing; old tabs keep old code until a chunk fails (§15). `public/sw.js` calls
  `skipWaiting()` on install, which is fine for push only.
- **Target layout**: a small card bottom-left (above the account row on desktop; above the tab bar
  on phones), not a toast, so it does not stack with undo toasts:

  ```
  ┌──────────────────────────── 320 ─────────────────────────────┐
  │ A new version of NexoraGuru is ready.                        │
  │ [ Reload ]   Later                                           │
  └──────────────────────────────────────────────────────────────┘
  ```
- **Features**:
  - Build id: Vite `define: { __BUILD_ID__: JSON.stringify(<git short sha or timestamp>) }` in
    `client/vite.config.ts`, and the build writes `dist/version.json` `{ "build": "…" }` (a tiny
    Vite plugin in the same file).
  - `useUpdate()` fetches `/version.json` with `cache: 'no-store'` on window focus and every
    15 minutes while visible; if it differs from `__BUILD_ID__`, show the card.
  - **Later** hides it for 2 hours; it never shows during a test (`/gate/cbt`), a live call, or
    while a form has unsaved changes (a `useDirty()` registry pages can join).
  - **Reload** saves the scroll position and reloads; ⌘K gains "Reload to update".
  - Server: make sure `/version.json` is served with `Cache-Control: no-store` (the static
    middleware in `src/server.js`); test in `tests/static-headers.test.js` (create if missing).
- **States**: offline → never checks; check fails → silent.
- **Motion**: 220ms fade + 8px rise; reduced motion: fade. **Accessibility**: `role="status"`,
  polite, not focused automatically; buttons named.
- **Done when**: [ ] changing `version.json` locally shows the card on focus; [ ] hidden during a
  test and a call; [ ] axe 0; light, dark, 360.

---

## 18. The voice mic and its pill (`voice/MicPill.tsx`)

- **Job**: show, in one small place, that the site is listening, what it heard, and what it did.
- **Today**: `voice/VoiceButton.tsx` has 12 phases (`idle, listening, done, scene, code, thinking,
  guru, choose, confirm, check, miss, error`) shown in a "Pill" under the top bar with a dot and a
  label. Keep the phase machine; change only how it looks.
- **Target layout** (`research/16` §12; Gemini Live pill — https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/;
  Wispr Flow bar — https://docs.wisprflow.ai/faqs/curious-questions):
  - Idle: 32px ghost icon button (mic glyph, `--text-2`) in the top bar.
  - Listening: the button widens to 96×32 (radius 8): 5 level bars (2px wide, 3px gap, heights from
    the real input level at 30fps, `--text`) + a stop square 12px. Under the top bar, right-aligned
    to the mic, the **result card** opens: 360 wide, `--surface-3`, radius 12, `--shadow-float`,
    16px padding.

  ```
                                                 [ ▂▅▃▆▂  ■ ]   ← mic grown (96×32)
                              ┌────────────────────── 360 ──────────────────────┐
                              │ go to question twelve…   (live transcript, --text)│
                              └──────────────────────────────────────────────────┘
  ```

  | Phase | Mic button | Card |
  |---|---|---|
  | idle | 32px ghost mic | hidden |
  | listening | 96px with 5 bars + stop | live transcript; placeholder "Listening…" |
  | thinking / guru thinking | bars freeze to 2 slow bars (opacity only) | "You said: …" + "Working…" |
  | done / scene / code | back to mic | the result line ("Went to question 12", "Paused at swap, step 4") + **Undo** when reversible; hides after 3s |
  | guru | back to mic, 5 bars while it speaks | Guru's answer as text with its rung label ("Hint 2") |
  | choose / check | mic | 2–3 numbered rows; keys `1 2 3`; "Which one?" |
  | confirm | mic | "Submit your code?" + **Yes, submit** (ink) / Cancel; spoken "yes" works |
  | miss | mic | "Didn't catch a command." + "Ask Guru instead" |
  | error | mic with a slash | "Microphone is blocked. Allow it in the address bar." or "No speech heard." + "Try again" |
- **Features**: `Alt+M` anywhere (exists); click outside or Esc closes the card; the exam console
  uses the same pill with exam wording and no Guru phases (`VoiceButton layer="top"`); one soft
  "on" and "off" tick, off when Do not disturb is on (**OWNER**: today there is no tick; add it?);
  inside the Ask panel the composer itself becomes the listening field (05).
- **States**: browser without speech recognition → the mic still works through the server chain
  (Admin → Voice recognition); if none is available the button is hidden with no gap.
- **Motion**: the mic's width change 150ms `--ease-enter` (pointer) or none (Alt+M); bars move only
  from real input (they are information, not decoration); reduced motion: no bars, a static 6px
  `--text` dot and the word "Listening".
- **Accessibility**: the mic is a toggle button `aria-pressed`, name "Voice command (Alt+M)"; the
  card is `role="status"` polite for transcripts and results, `role="alertdialog"` for confirm;
  number keys listed; voice names rule (`npm run voice:names`) and the browser sweep
  (`scripts/voice/sweep/sweep.cjs`) must pass after the change (AGENTS.md).
- **Build steps**: restyle only — keep `VoiceButton.tsx` logic, replace its pill markup with
  `MicPill.tsx` under the switch; add the level bars (an `AnalyserNode` already exists for levels in
  `client/src/live/levels.ts`; reuse its math).
- **Done when**: [ ] every phase drawn as the table; [ ] voice sweep passes; [ ] reduced motion
  shows no bars; [ ] axe 0; light, dark, 360.

---

## 19. The page header (`components/page/PageHeader.tsx`)

- **Job**: give every page the same top: where you are, what it is, one fact, the one main action,
  the rest in a menu, and its views as tabs.
- **Today**: `components/ui/PageHeader.tsx` (used in 22 files) has an optional eyebrow, an icon in
  a coloured `IconBadge` tile (banned, D21), a subtitle sentence and actions, with a Motion
  entrance. Many pages build their own headers instead (Community's mono "Community" eyebrow,
  Home's greeting slab), so tops differ page to page.
- **Target layout** (desktop; Linear's "actions always in the same place" —
  https://linear.app/now/behind-the-latest-design-refresh):

  ```
  page margin
  ┌──────────────────────────────────────────────────────────────────────────────────────┐
  │ Binary search                                        [ ⋯ ]  [ Continue lesson ]       │ H1 --t-h1 (28→38/44) 600, -0.02em
  │ 9 lessons · 4 done                                                                     │ one fact, --t-sm --text-2, tnum
  │ (24)                                                                                   │
  │ Lessons   Questions   Skills   Plan   Leaderboard                                       │ tabs 40, selected: --text + 2px --link underline
  │ ───────────────────────────────────────────────────────────────────────────────────── │ hairline
  └──────────────────────────────────────────────────────────────────────────────────────┘
  48 below (section gap) before content
  ```

  - Spacing: 32 top (desktop; phone 16), title→fact 4, fact→tabs 24, tabs→content 32.
  - Right side: at most **one primary** (ink, D5) and the `⋯` menu (32px icon button). One
    secondary button is allowed only when it is used on most visits (e.g. "Filters"); everything
    else goes in `⋯`.
  - No eyebrow, no icon tile, no subtitle paragraph, no breadcrumb (the top bar has it).
  - **Compressed** (after the header scrolls out): a 44px sticky bar under the top bar (`top:
    var(--topbar)`, `--z-page-sticky`, `--bg` with a `--hair` bottom) holding the title at
    `--t-ui` 600, the primary button (size sm) and the tabs inline if they fit, else a tab select.
    Built with a scroll-driven animation (`animation-timeline: view()` on a sentinel), transform
    and opacity only; a fixed spacer keeps the layout from jumping (`research/10` §4.5).
  - Phone: title `--t-h1` 28/36; fact under it; primary becomes a full-width button **below** the
    fact only when it is the page's main job (e.g. "Start test"), else it moves into `⋯`; tabs
    scroll horizontally with `scroll-snap` and fade-free edges (no gradient, D14: show a partially
    cut last tab instead).
- **Parts**: `h1` with `tabIndex={-1}` (focus target after navigation, §21); kit `button.tsx`,
  `dropdown-menu.tsx`, `tabs.tsx` (Base UI Tabs rendered as **links** when they change the URL:
  `render={<NavLink/>}`); `NumberFlow` for a changing fact (e.g. "3 due").
- **Features**:
  - `⋯` always includes: Copy link, Pin to sidebar / Unpin, Share… (opens `ShareSheet`,
    `components/share/`), Print (when the page has print CSS), Keyboard shortcuts for this page.
    Pages add their own items above these.
  - Tabs always change the URL (`?view=` or a path) so they deep-link and Back walks them
    (`research/10` §4.10); segmented controls (in-place modes) never live here.
  - Title can be edited in place where the page allows (`editable` prop: Enter saves, Esc cancels,
    optimistic via `mutate`).
  - Hover cards on linked facts (e.g. "GATE CS 2024") via Base UI Preview Card, 500ms open.
  - **Back**: deep pages do **not** draw a Back button in the header on desktop (the breadcrumb is
    the way up); on phones the top bar's `BackButton` does it (AGENTS.md: `BackButton` with no
    props).
- **States**: loading → the title renders from route data or a 28px skeleton bar 240 wide (no
  flash under 150ms); long title → wraps to 2 lines with `text-wrap: balance`, then clamps with the
  full title in `title`; no fact → no empty line.
- **Motion**: none on enter (the page transition covers it). Compression is scroll-linked (no
  time). Reduced motion: the compact bar swaps in at a threshold with no tween.
- **Accessibility**: one `h1` per page; tabs `role="tablist"` only when they do not navigate;
  navigating tabs are a `<nav aria-label="Sections of Binary search">` of links with
  `aria-current="page"`; `⋯` named "More actions".
- **API compatibility**: the old `components/ui/PageHeader.tsx` renders the new one under the
  switch, mapping `subtitle` → `fact` (first sentence only), `actions` → primary + `⋯` (first
  button primary, others to the menu), ignoring `eyebrow`, `icon` and `glow`. The 22 callers keep
  compiling; each page phase moves to the new props.
- **Build steps**: write `components/page/PageHeader.tsx` with props `{ title, fact?, primary?,
  secondary?, menu?, tabs?, editable?, large? }`; add the compatibility branch to the old file;
  add the sentinel-based compression CSS to `shell.css`.
- **Done when**: [ ] every page in phase 3's crawl has exactly one `h1` and at most one primary;
  [ ] compression works in Chrome, Safari and Firefox (fallback); [ ] axe 0; light, dark, 360.

---

## 20. The seven page templates (`components/page/templates/*`)

Every page in plans 03–06 picks **one** template. Templates set the widths, margins and regions;
pages fill them. Values use the grid in `research/08` §2.1 (12/8/4 columns, gutters 24/20/16,
margins 48/32/16, 64 at ≥1440) and the space scale (D17).

| Template | For | Desktop layout (inside the main column) | Max width | Phone |
|---|---|---|---|---|
| **Index** | lists and catalogues: Problems, Courses index, GATE PYQs, Live lobby, Explore, Saved, Community feed (column variant) | header · optional filter row (40) · list of rows | 1120 (`narrow` variant 720 for Settings-like pages; `column` variant 640 for feeds) | one column, filters in a sheet |
| **Book** | a course or subject home: `/courses/:subject`, GATE Lessons, Languages | header with tabs · main 760 + right rail 280 (progress, next lesson, related) gap 48 | 1088 (760+48+280) | rail folds under the header as one "Next" row; rest below |
| **Reader** | a lesson or notes: the shared reader (`styles/reader.css`) | left rail 240 · column 680 · right rail 220 (≥1440: 264 · 680 · 220); figures break out to `--nr-wide` | full window, sidebar hidden (focus route) | column 100% − 32; rails become sheets (`[` and `]` stay) |
| **Stage** | full-bleed media: the Courses map, animation stage pop-out, Live room (outside the shell), board | header compact (44) over an edge-to-edge stage; stage `--stage` `#0B0C0F` in both modes where it shows media (D32); controls bar 56 | none | stage fills; controls at the bottom |
| **Workbench** | tools with panes: Solve, Workshop, Engineering studio, Admin's author page | top tool bar 44 · resizable panes (`react-resizable-panels` 4.x, MIT, remembered per device and breakpoint) | none (full window, sidebar hidden) | panes become tabs (Statement · Code · Result) |
| **Ledger** | tables and records: Submissions, Leaderboards, Inbox page, Analytics tables, Admin tables | header · toolbar (search, filters, view) 40 · sticky-head table (rows 40, dense 32) · pager | 1440 | table → stacked rows with the two key columns; horizontal scroll inside the table only, never the page |
| **Dashboard / Planner** | Home, GATE home, Report, Progress, Planner | header · 12-column grid of sections, each section a heading + content; at most **one** solid surface per section (no cards in cards) | 1280 | one column in priority order |

Rules for all templates:

- Page margin = `--page-margin` (16/32/48/64). The template centres its max width inside the main
  column (which already excludes the sidebar and a docked panel).
- Vertical rhythm: header top 32 (phone 16) · section gap 48 (phone 32) · inside a section 24 ·
  inside a row 12–16 (`research/02` §3).
- Every grid column is `minmax(0, 1fr)` (AGENTS.md).
- **One featured surface per page at most** (the old `FeatureFx` box becomes just a plain
  `--surface-1` box; D14 retires its effects).
- Each template exports its own **skeleton** (`Index.Skeleton`, `Ledger.Skeleton`, …) that mirrors
  its layout exactly, for §21.
- The reader keeps its own code (`components/reader/panels.ts`, `--nr-col`), restyled in phase 7;
  the `Reader` template here is a thin wrapper that hides the sidebar and sets the widths above.

ASCII, desktop, for the three that are new in shape:

```
Book (1088)                                         Ledger (1440)
┌ header + tabs ───────────────────────────────┐   ┌ header ──────────────────────────────────────────┐
│ main 760                      │ rail 280      │   │ [⌕ Search]  [Status ▾] [Language ▾]   Dense ☐ ⋯ │ 40 toolbar
│ chapter rows                  │ Next lesson   │   ├──────────────────────────────────────────────────┤
│ …                             │ Progress      │   │ Problem        Verdict   Lang   Time    When  ↕ │ sticky head
│                               │ Related       │   │ row 40 …                                          │
└───────────────────────────────┴───────────────┘   │ 1–50 of 312                   ‹ Prev   Next ›     │
                                                    └──────────────────────────────────────────────────┘
Dashboard (1280, 12 columns, gutter 24)
┌ header ─────────────────────────────────────────────────────────────┐
│ section A: span 8                       │ section B: span 4          │
│ section C: span 12                                                   │
└──────────────────────────────────────────────────────────────────────┘
```

- **Build steps**: write the seven templates with `children` slots (`header`, `toolbar`, `rail`,
  `left`, `right`, `stage`, `panes`) and their skeletons; a staff gallery page `/kit/templates`
  (inside phase 2's `/kit`) shows each with lorem rows in both modes and three widths.
- **Done when**: [ ] each template at 360, 768, 1024, 1440, 1920 has no sideways scroll;
  [ ] skeletons match the loaded layout (CLS ≤ 0.02 on the crawl); [ ] axe 0 in the gallery.

---

## 21. Page states and routing polish

### 21.1 Empty, loading and error parts (`components/page/{Empty,Delayed,Skeletons,ErrorRow,Spinner}.tsx`)

- **Job**: make every empty, slow or failed state look and behave the same on every page.
- **Today**: `components/ui/EmptyState.tsx` (42 callers) draws a big frosted box with the NG mark,
  often inside another box; loaders vary (`MarkLoader` for every page change, spinners, skeleton
  shimmers); errors use `ErrorState` and toasts.
- **Target**:
  - **Empty** (Primer blankslate — https://primer.style/product/ui-patterns/empty-states/; D23):
    no box; left-aligned in the content column; a 20px quiet glyph `--text-3` (optional); one
    heading-like line `--t-ui` 500 `--text` saying what lives here; one sentence `--t-sm`
    `--text-2` (≤ 70 characters); **one** action (secondary button) and an optional text link.
    Variants: `first-use`, `no-results` (shows the query, a "Clear filters" action and up to 3
    close matches), `cleared` ("You're all caught up." alone), `off` (a section switched off:
    "Off for now. The admins turned this off." — used by `SectionOff`).
  - **Delayed** (`<Delayed ms={200} min={400}>`; Vercel —
    https://vercel.com/design/guidelines): renders nothing for the first 200ms, then the fallback,
    and once shown keeps it at least 400ms so it never flashes. Warm data from the `useApi` cache
    renders immediately with no skeleton at all.
  - **Skeletons**: flat `--surface-2` blocks (radius 4 for text lines, 8 for boxes) with a 1.2s
    opacity pulse 0.6↔1 (**no shimmer gradient**, D14; static under reduced motion). Each template
    and the shared row ship one that mirrors the real layout exactly.
  - **Spinner**: 16px, 1.5px stroke, a 270° arc in `currentColor`, 700ms linear rotation; buttons
    keep their label and add it after 150ms (Vercel).
  - **Progress over 10s** (uploads, judge queues): a 2px `--text` bar with a stage line ("Running
    test 14 of 40") (NN/g — https://www.nngroup.com/articles/skeleton-screens/).
  - **ErrorRow**: inline, where the content would be: alert glyph `--err` 16, a specific sentence
    ("Couldn't load your submissions."), "Try again" button; never a toast; with `aria-live`.
  - **Page loader**: the full-page `MarkLoader` (the mark writing itself) is used **only** as the
    boot loader (D20). Route changes inside the app show the previous page until the next is ready
    (transitions), then the template skeleton if it takes > 200ms.
  - **Route progress**: `RouteProgress.tsx` stays as a 2px hairline but in `--text` (not accent),
    shown only when a navigation takes > 150ms.
- **Compatibility**: `components/ui/EmptyState.tsx` and `ErrorState` render the new parts under the
  switch with mapped props, so the 42 callers keep working.
- **Done when**: [ ] no page shows a skeleton for warm data; [ ] no spinner flashes under 200ms;
  [ ] all empty states pass the one-action rule in the crawl screenshots.

### 21.2 Page changes with `<ViewTransition>`

- **Today**: Motion `AnimatePresence` with a 6px rise and no fade (`AppLayout.tsx`, comment says
  the fade was avoided because of glass cards — glass is gone, D13).
- **Target** (D19; React — https://react.dev/reference/react/ViewTransition; React Router —
  https://reactrouter.com/how-to/view-transitions):
  - Wrap the outlet: `<ViewTransition default="page" ><Outlet/></ViewTransition>`, with React's
    `ViewTransition` from `react` 19.3 (stable). Do **not** also use React Router's legacy
    `viewTransition` prop.
  - Navigations must run inside a transition for React to animate them: in data-router mode React
    Router wraps its state updates in `startTransition` — confirm in the 7.18 docs and with a test
    in the PR; if not, wrap `navigate` in a small `useNav()` helper that calls `startTransition`.
  - CSS: only the main column moves: 160ms fade with a 6px rise on enter, 120ms fade on exit.

    ```css
    ::view-transition-old(page) { animation: 120ms var(--ease-in) both vt-fade-out; }
    ::view-transition-new(page) { animation: 160ms var(--ease-enter) both vt-rise-in; }
    @keyframes vt-rise-in { from { opacity: 0; transform: translateY(6px); } }
    @keyframes vt-fade-out { to { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 1ms; }
    }
    ```

  - The sidebar, top bar, tab bar and right panel get fixed `view-transition-name`s
    (`sidebar`, `topbar`, `tabbar`, `rpanel`) with `animation: none` so they never flicker.
  - **No transition**: keyboard-started navigation (`addTransitionType('kbd')` from the keymap →
    `:active-view-transition-type(kbd)` sets `animation: none`), the exam console, landing and
    sign-in (outside the shell anyway), Back/Forward (instant: the page comes back with its scroll).
  - **Shared elements** (only where the object really continues): a problem row title → the Solve
    title (`problem-<id>`), a lesson row → the reader heading (`lesson-<id>`), a GATE paper row →
    the paper header (`paper-<id>`). Names must be unique while mounted. Built in the page phases;
    this phase provides the helper `vtName(kind, id)`.
- **Done when**: [ ] page changes fade/rise 160ms; [ ] keyboard and Back are instant; [ ] reduced
  motion ≤ 1ms; [ ] no shell flicker (record a 60fps trace of 10 navigations).

### 21.3 Prefetch on intent (`lib/prefetchIntent.ts`)

- **Today**: `routes.ts` `prefetchHandlers(to)` prefetches the chunk at once on
  `mouseenter/focus/touchstart` (and a few datasets); `idlePrefetchCommonRoutes` warms common pages.
- **Target** (Chrome's "moderate" speculation threshold —
  https://developer.chrome.com/docs/web-platform/prerender-pages):
  - `prefetchIntent(to)` returns handlers: `onPointerEnter` starts a **200ms** timer,
    `onPointerLeave` cancels it; `onFocus` (keyboard) and `onTouchStart` start at once.
  - When it fires: the route chunk (`prefetchRoute`) **and** the page's first API call into the
    `useApi` cache. Pages declare that call once in `routes.ts` as `DATA_BY_SEGMENT` already does
    for the Nexus; extend it for `/hub`, `/problems`, `/gate`, `/courses/:id`, `/social`,
    `/analytics`, `/bookmarks`, `/inbox`.
  - Respect data saver: skip on `navigator.connection.saveData` or 2g (as `idlePrefetchCommonRoutes`
    does).
  - Used by: sidebar items and pins, the tab bar, crumbs, ⌘K highlighted row (immediately), and
    the shared row/link components (so every list gets it).
  - `prefetchHandlers` stays as an alias that calls `prefetchIntent` (no call site breaks).
- **Done when**: [ ] hovering a sidebar item for 200ms downloads its chunk and data once; leaving
  earlier downloads nothing (checked in the network panel).

### 21.4 Scroll restoration and focus after navigation

- **Today**: `App.tsx` uses `<BrowserRouter>` (declarative mode), and `AppLayout.tsx` scrolls to the
  top on every `pathname` change, so Back always lands at the top.
- **Target**:
  - **Move to the data router**: `createBrowserRouter(createRoutesFromElements(<Route element={<Root/>}>…today's routes…</Route>))` +
    `<RouterProvider>`. `Root` holds what wraps `<Routes>` today (`SiteGate`, the global hosts
    under the old look) and an `<Outlet/>`. The route JSX moves as is; `Moved`, `NexusMoved`,
    `LearnMoved`, `RequireAuth` keep working. This is a mechanical change in its own pull request
    (§26) with the full crawl as its test.
  - Add `<ScrollRestoration getKey={(loc) => loc.key} />` in `Root`: Back/Forward restore the
    exact scroll; new navigations start at the top; `#hash` links scroll to the anchor with
    `scroll-margin-top: calc(var(--topbar) + 16px)` on headings.
  - Delete the `window.scrollTo` effect (ink path first, both at the flip).
  - **Focus**: after a PUSH navigation, move focus to the page `h1` (`tabIndex={-1}`,
    `preventScroll: true`) and announce the new title politely (`lib/announce.ts`, one shared live
    region); after POP leave focus where the browser puts it. Set `document.title` to
    "<Page> — NexoraGuru" from `crumbs()`.
  - Inner scrollers (the chat list, the reader rails, tables) restore their own positions keyed by
    `location.key` in sessionStorage (`useScrollMemory(ref)`).
- **Done when**: [ ] Back from a problem to a long problem list lands on the same row; [ ] focus
  lands on the `h1` and screen readers announce the title; [ ] the crawl passes after the router
  change.

### 21.5 Back behaviour

- Keep `BackButton` (no props) and `lib/backNav.ts` (`useSmartBack`, the tab trail, `parentOf`)
  exactly; they already do the right thing (the page you came from in this tab, else one level up,
  labelled with the destination).
- Desktop: the breadcrumb is the way up; `BackButton` appears only inside full-window focus routes
  (Solve, reader, Workbench pages) at the left of their tool bar.
- Phone: the top bar's left slot is `BackButton` on any page that is not an area page.
- The browser's Back must walk every state that has a URL: tabs, filters, an open chat on phone,
  a Community section, a nested palette page is **not** a history step (it is transient).
- `Esc` never navigates; it only closes overlays.

### 21.6 Deep links to every shell state

| State | URL |
|---|---|
| Ask open (with a seed) | `?panel=ask&q=<text>` |
| Inbox open on a tab | `?panel=inbox&tab=priority` |
| Quick chat on a chat | `?panel=chat&c=<id>` |
| You sheet (phone) | `?sheet=you` |
| ⌘K open with a query | `?k=<query>` (used by the browser search integration: `opensearch.xml` → `/hub?k=%s`, **Could**) |
| Shortcut sheet | `?keys=1` |

The shell reads these once on load, opens the state, then removes the parameter with `replace`.
"Copy link" in any `⋯` menu adds the current panel parameter back, so a shared link reopens it.

---

## 22. Deleting the Dock and the floating AI button (migration)

- **Job**: remove the Dock and the AI button without losing anyone's places.
- **What exists** (all in `client/src/components/layout/`):
  - `Deck.tsx` (the Dock, magnification, auto-hide, "…" menu), `DockEditor.tsx` (pin editor),
    `DockBadge.tsx`, `DockSync.tsx` (account sync, settings key `ui_dock`), `dockIcons.ts`,
    `dockStore.ts` (`DOCK_ITEMS` with hues, `sanitizeDock` v2→v9 migrations, `isDockFocusRoute`,
    recents in `nexora:dock-recent`, local key `nexora:dock`).
  - Consumers outside: `components/look/MakeItYours.tsx` (Dock settings section on Appearance),
    `pages/SettingsPage.tsx` (opens `DockEditor`), `MobileTabBar.tsx` (tabs = first five pins),
    `AppLayout.tsx`.
  - Not related despite the name: `gate/GateFocusDeck.tsx`, `components/solve/TestcaseDeck.tsx`.
  - Test: `tests/dock-prefs.test.js` (v5–v9 migrations).
  - The floating AI button: `.ai-fab` in `components/layout/AgentPanel.tsx` (around line 323) and
    its CSS.
- **Migration** (`components/shell/migrateDock.ts`, pure, tested):
  1. On first ink load, if `ui_shell.pins` is empty and `ui_dock` (server) or `nexora:dock` (local)
     exists, run today's `sanitizeDock` (import it; it handles every old version), then map:
     - ids that are one of the eight areas (`hub`, `learn`, `gate`, `problems`, `social`, `live`,
       `analytics`, `bookmarks`) → dropped (they are always in the sidebar);
     - `nexus` → pin `/courses?view=ranks` titled "Ranks"; `contests` → `/contests`; `workshop` →
       `/workshop`; `achievements` → `/achievements`; `submissions` → `/submissions`; `profile` →
       `/profile`; `look` → dropped (Appearance is in the account menu); `settings` → dropped;
       `explore` → dropped (sidebar footer); retired ids (`search`, `messages`, `pyqs`) → dropped.
     - keep the Dock order; cap at 7.
  2. Dock recents (`nexora:dock-recent`) seed `nexora:shell-recent` with the same mapping.
  3. Write `ui_shell` once; never touch `ui_dock` (so switching the look off restores the Dock).
  4. Settings that no longer exist (magnify, position, size, labels, surface, iconStyle, autoHide)
     are ignored; nothing replaces them (D39).
- **Under the switch (phase 3)**: `AppLayout.tsx` ink path renders no `Deck`, no `MobileTabBar`, no
  `DockSync`; `AgentPanel` does not render `.ai-fab` when `useInk()`; Appearance and Settings hide
  their Dock sections when `useInk()`.
- **At the flip (phase 13)**: delete `Deck.tsx`, `DockEditor.tsx`, `DockBadge.tsx`, `DockSync.tsx`,
  `dockIcons.ts`, `MobileTabBar.tsx`, the Dock CSS, `.ai-fab` and its CSS, the Dock section of
  `MakeItYours.tsx` and `SettingsPage.tsx`; move `sanitizeDock` into `migrateDock.ts` (still needed
  to read old saved settings) and delete the rest of `dockStore.ts`; replace
  `tests/dock-prefs.test.js` with `tests/shell-migrate.test.js` covering the same old versions
  (v1–v9 inputs) **plus** the mapping above — the old test goes only because its module goes, and
  every case it checked is still checked (AGENTS.md: never delete a test to get CI green). Update
  AGENTS.md: remove the Dock paragraphs ("Dock settings v5…v9", "the Dock's '…' menu"), describe the
  sidebar, the tab bar and the Shortcuts section.
- **Done when**: [ ] an account with a customised Dock (pins `contests`, `nexus`, `profile`) opens
  the ink shell with those three as Shortcuts in order; [ ] switching the look off brings the
  Dock back unchanged; [ ] `tests/shell-migrate.test.js` green.

---

## 23. Explore in the sidebar footer

- **Job**: keep "every feature on one page" one click away without making it a main place.
- **Today**: `/explore` (`pages/explore/ExplorePage.tsx`, list in `features.ts`) is reached from
  the Dock's "…" menu header and the nav "Discover" section.
- **Target**: a 32px row in the sidebar footer above the account row: compass-like Nexora Line
  glyph, label "Explore", `g e`, tooltip "Every feature, with where it lives". In the rail: its icon.
  On phones: a row in the You sheet. ⌘K "Go to" includes it, and `features.ts` entries feed the
  palette's Pages source with their aliases (§6), so Explore and ⌘K never disagree.
- **Rule kept from AGENTS.md**: a new feature people should find is added to `features.ts` (true
  names and addresses only). The Explore page body is restyled in phase 6 (plan 03).
- **Done when**: [ ] reachable from sidebar, rail, You sheet, ⌘K and `g e`; [ ] `features.ts`
  entries appear in ⌘K.

---

## 24. What the flip deletes (shell only)

At phase 13, with the owner's yes, the shell's part of the flip deletes:

- `components/layout/`: `Deck.tsx`, `DockEditor.tsx`, `DockBadge.tsx`, `DockSync.tsx`,
  `dockIcons.ts`, `dockStore.ts` (keeping `sanitizeDock` in `migrateDock.ts`), `MobileTabBar.tsx`,
  `Topbar.tsx`, `UserMenu.tsx` (ported to `SidebarAccount.tsx`), `Notifications.tsx` (ported to
  `inbox/`), `ShortcutsDialog.tsx` (ported to `keys/`), `CommandPalette.tsx` (ported to
  `palette/`), `searchSources.ts` (merged into `palette/sources.ts`), `ClearRecents.tsx`,
  `PageErrorBoundary.tsx`, `focus-timer.css`, and the old body of `AppLayout.tsx` (which becomes
  `InkShell`).
- `components/look/LookPopover.tsx` (the top-bar theme popover).
- `config/nav.ts` `NAV_SECTIONS`, `GO_SHORTCUTS`, `navMeta` (replaced by `components/shell/nav.ts`);
  keep `ADMIN_ITEM`/`CREATE_SECTION` only if Admin still uses them.
- `components/live/OngoingCall.tsx`, `CallRinger.tsx` and their CSS (ported), `components/social/MessageAlerts.tsx` and `chat/alerts.css` (ported).
- The `.ai-fab` markup and CSS in `AgentPanel.tsx`.
- `vaul` from `client/package.json` once no import remains (D35).
- The old-look branches in `components/ui/PageHeader.tsx`, `EmptyState.tsx`, `Toast.tsx`.

Before deleting, `grep -rn` each export and confirm no import remains; `npx tsc -b` proves it.

---

## 25. Tests (all new unless noted)

| Test | Checks |
|---|---|
| `tests/shell-nav.test.js` | every route path in `App.tsx` maps to at most one area; areas' `g` keys unique; every Staff item is staff-only; `crumbs()` returns a non-empty label for every route |
| `tests/shell-migrate.test.js` | every old Dock version (v1–v9 cases from `dock-prefs.test.js`) migrates; the mapping table in §22; cap 7; idempotent |
| `tests/palette-rank.test.js` | ranking order, aliases (English and Hinglish), exam scope, ≤ 8 rows, "More in" rows |
| `tests/keymap.test.js` | no clashes per scope; single keys off; typing guard; exam scope |
| `tests/inbox.test.js` | §9 list (server, `free-port.js`) |
| `tests/idempotency.test.js` | same key → same response once; 24h expiry; per-user isolation |
| `tests/client-errors.test.js` | §15 list |
| `tests/static-headers.test.js` | `/version.json` is `no-store` |
| `tests/theme-contrast.test.js` (rewritten in phase 1) | add the shell pairs: `--text-2` on `--surface-1`/`--surface-2`/`--surface-3`, `--text-3` on the same, `--edge` on `--bg` ≥ 3:1, the here line `--text` on `--surface-2` ≥ 3:1 |
| Browser: `scripts/site/crawl.cjs` (exists) | every page in the shell: axe 0, no errors, no sideways scroll at 360, dark and light |
| Browser: new `scripts/redesign/shell-keys.cjs` | keyboard-only pass: Tab through the shell, ⌘K, `?`, `g` keys, ⌘\, F6, Esc order |
| Voice: `npm run voice:names`, `scripts/voice/sweep/sweep.cjs` (exist) | every control's accessible name contains its visible text; mic phases still work |

---

## 26. Build order inside phase 3 (one pull request per row)

| # | Pull request | Sections | Notes |
|---|---|---|---|
| 3.1 | Data router + scroll restoration + focus after navigation | §21.4 | mechanical; the crawl is the test; works for both looks |
| 3.2 | `lib/mutate.ts`, `lib/undo.ts`, `Delayed`, skeletons, `Empty`, `ErrorRow`, `Spinner`, toasts API, idempotency middleware | §14, §21.1 | foundations everything else uses |
| 3.3 | Nav model, shell store, `ShellSync`, Dock migration (no UI yet) | §1.4, §1.5, §22 | server allow-list `ui_shell`; tests |
| 3.4 | `InkShell` frame + sidebar (all modes, pins, resize, peek, account) + Explore footer | §2, §3, §23 | the biggest one; may split pins/drag into 3.4b |
| 3.5 | Top bar + timer capsule + crumbs + page header + templates (+ `/kit/templates`) | §4, §19, §20 | |
| 3.6 | Phone tab bar + You sheet + Base UI Drawer | §5 | |
| 3.7 | Keymap + shortcut sheet + single-key setting | §7 | |
| 3.8 | ⌘K on cmdk | §6 | |
| 3.9 | Right panel + Ask shell + quick chat shell; AI button hidden | §8, §10 | |
| 3.10 | Inbox server + bell + panel + `/inbox` route | §9 | server tests |
| 3.11 | Message alerts, call capsule, ring card | §11, §12, §13 | live sinks moved, voice sweep |
| 3.12 | Error boundaries, client-error API, connection chip, update banner | §15, §16, §17 | |
| 3.13 | Mic pill restyle | §18 | voice sweep |
| 3.14 | View transitions + prefetch on intent + deep links | §21.2, §21.3, §21.6 | performance trace in the PR |
| 3.15 (Should) | PWA shell precache + offline write queue | §16 | `vite-plugin-pwa` (MIT) `injectManifest`; test the query-string fallback issue |

Every row follows `07-build-order.md` §3 (tests, typecheck, lint, build, banned-list, contrast,
screenshots in dark/light/360, crawl, keyboard pass, reduced-motion pass, "Done when" ticked).
Pull request titles: `Nexora Ink 3.x: <what>`. Name the published source of each part in the PR
(shadcn sidebar/command/breadcrumb/drawer blocks, cmdk, Sonner, Base UI, tinykeys, dnd-kit) with
its licence (AGENTS.md "research first").

---

## 27. The shell's "done" for phase 3 as a whole

- [ ] With `ui_ink = staff`, staff see the new shell on every signed-in page; members see today's.
- [ ] Sidebar: expanded / rail / hidden / peek; resize; pins with drag and keys; account menu;
      Staff group; unread dots; here line + stop only on the current item.
- [ ] Top bar: breadcrumb, Ask, mic, Inbox, timer only while running, call capsule in the centre.
- [ ] Phone: 5 labelled tabs, You sheet, top bar with Back; no floating anything.
- [ ] ⌘K: ≤ 8 rows, nested pages, aliases, shortcuts on rows, voice, exam scope.
- [ ] `?` sheet from one keymap; single-letter keys can be turned off.
- [ ] Ask, Inbox and quick chat share one right panel that docks, floats or sheets.
- [ ] Inbox triage (done, snooze, save, read, mute) with undo, server-backed and tested.
- [ ] Toasts only for undo and background events; ⌘Z undo works.
- [ ] Errors, offline, update states all designed and tested.
- [ ] Page header + seven templates + shared empty/loading/error in use by the kit gallery.
- [ ] View transitions, prefetch on intent, scroll restoration, focus on `h1`, deep links.
- [ ] No Dock, no floating AI button under the switch; migration of pins tested.
- [ ] axe 0 on the crawl; light, dark and 360px screenshots in each PR; no sideways scroll;
      reduced motion respected; nothing from the banned list (`00-decisions.md` §4).

---

## 28. Open questions for the owner (**OWNER**)

1. **New `g` letters** (§1.4): `g c` becomes Courses (was Contests), `g l` Live (was Courses),
   `g m` Messages, `g y` Progress, `g i` Inbox. OK to change?
2. **Phone tabs are fixed** to Home · Courses · GATE · Practice · Community (§5). Today members can
   change them through the Dock. OK to make them fixed?
3. **GATE review dot** in the sidebar when cards are due (§3). Wanted, or too much of a nudge?
4. **Do not disturb and calls** (§13): with DND on, should a friend's call still show the card
   (silently), or only become a missed-call row?
5. **Mic ticks** (§18): add a soft "on/off" tick when the mic starts and stops?
6. **Staff group contents** (§1.4): Admin, Engineering studio, Engineering design, AI lab, Kit
   gallery (and Motion/Viz lab in development). Is Workshop staff-only (research 02 suggests so),
   or does it stay a Practice tab for everyone (this plan's default)?
7. **Incoming-call buttons** (§13): this plan uses ink "Accept" and plain "Decline" with words,
   not round green/red buttons (D5, D15). Confirm.
