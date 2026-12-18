# 02 — App shell, navigation, home and page anatomy (research for the redesign)

Researched 2026-12-16. More than 40 searches and page reads, mostly primary sources: product changelogs, design-system docs, licence files. Every claim below has its URL. Where I could not confirm something from a primary source, I say so.

---

## 0. The verdict in one paragraph

Every premium product studied has moved the same way in 2024–2026: **one quiet left sidebar, a dimmer frame, fewer and smaller icons, no colour on navigation, a ⌘K palette for everything else, and a content area that does the talking.** Linear dimmed its sidebar "a few notches" and removed coloured icon backgrounds. Vercel swapped its tabs for a sidebar you can hide. Notion and Stripe added "Home / Shortcuts / Recents" in place of icon clutter. On phones, the pattern is a labelled bottom tab bar with at most 5 places, and search sits on its own. NexoraGuru's current shell breaks this in three ways:
- the floating Mac Dock has coloured hue tiles (`dockStore.ts` gives every item its own OKLCH `hue`);
- the top bar has about 8 icon buttons;
- a second floating AI button competes with the Dock.

The home page also breaks it with gamey chips (XP, "Bit level 1 of 11", quests, star specks). **Recommendation: drop the Dock and the floating AI button for a collapsible sidebar (shadcn `sidebar`, already in `client/src/components/sc/sidebar.tsx`). Cut the top bar to search + 3 controls. Make Home a calm "continue / today / your week" page with one progress view in the style of a GitHub contribution graph.**

---

## 1. App shell and navigation

### 1.1 What the best products do (primary sources)

| Product | What they did | Source |
|---|---|---|
| **Linear (Mar 2026 refresh)** | Sidebar "a few notches dimmer" so content leads. Tabs compact, not full width, with smaller icons and text. Header actions (share, copy link) in fixed, predictable places. "Removes unnecessary visual treatments like coloured team icon backgrounds." Fewer separators, softer contrast. Moved from cool blue-leaning greys to warmer, less saturated greys. | https://linear.app/now/behind-the-latest-design-refresh |
| **Linear (2024 redesign)** | Themes generated in LCH from 3 values (base, accent, contrast) instead of 98 variables. Limited chrome blue "for a more neutral, timeless appearance". Text and neutral icons darker in light mode, lighter in dark. Inter Display for headings, Inter for body. Sidebar labels and icons aligned on both axes. | https://linear.app/now/how-we-redesigned-the-linear-ui |
| **Linear (Dec 2024)** | Personalised sidebar: reorder, hide items you rarely use, unread shown as a count *or a dot*. | https://linear.app/changelog/2024-12-18-personalized-sidebar |
| **Linear mobile** | Custom tab bar material. Refraction left out on purpose because it hurts legibility in dense professional UIs; blur, masking and lighting instead. Five items as the sensible limit, customisable per role. | https://linear.app/now/linear-liquid-glass |
| **Vercel (Jan 2026)** | Horizontal tabs replaced by a **resizable sidebar that can be hidden**, with the same links at team and project level. Projects work as filters. On mobile, a **floating bottom bar for one-handed use**. Later made the default. | https://vercel.com/changelog/new-dashboard-navigation-available , https://vercel.com/changelog/dashboard-navigation-redesign-rollout |
| **Vercel Geist** | Monochrome system. "Materials" are presets: surface base/small 6px radius, medium/large 12px; floating tooltip 6px, menu and modal 12px, fullscreen 16px, each step "further lift". | https://vercel.com/geist/introduction , https://vercel.com/geist/materials |
| **Stripe (May 2024)** | Sidebar gained **Shortcuts**: pinned plus recently visited pages, which appear once viewed; you pin the ones you use. Primary sidebar section holds the core objects. `?` shows keyboard shortcuts. | https://support.stripe.com/questions/dashboard-update-may-2024 , https://docs.stripe.com/dashboard/basics |
| **Notion (2024)** | Sidebar called the "most-used surface" and cleaned up. Filter and sort became icons to cut clutter. **Home** added as a personal landing page (recents, calendar, tasks). A 2026 opt-in sidebar puts Home / Search / Inbox as tabs at its top (third-party report). | https://www.notion.com/releases/2024-06-11 , https://www.notion.com/help/sidebar , https://matthiasfrank.de/en/notion-updates/ui-update-the-new-opt-in-sidebar/ |
| **Supabase (2025)** | Navigation centred on one active organisation. Org picker in the header. A saved preference for the sidebar's expand behaviour. Settings moved *into* the product area they belong to, with old paths kept as shortcuts. | https://supabase.com/changelog/33670-upcoming-breaking-change-to-dashboard-navigation , https://supabase.com/changelog/35169-dashboard-updates-070425-210425 , https://supabase.com/changelog/37655-dashboard-navigation-updates-project-settings |
| **GitHub** | Global menu (left drawer) for top repos, teams and workflows. Profile menu shows options tied to what you do. Repository switcher in global nav (GA June 2026). | https://github.blog/changelog/2023-10-17-redesigned-navigation-now-available-to-all-users/ , https://github.blog/changelog/2025-09-04-profile-menu-enhancements-in-global-navigation/ , https://github.blog/changelog/2026-06-18-repository-switcher-generally-available-in-global-navigation |
| **ChatGPT (2026)** | A cautionary tale: moving Projects and Library out of the sidebar and hiding history drew loud complaints ("Please add a Classic UI option"). Lesson: don't hide the places people use daily behind toggles. | https://techradar.com/ai-platforms-assistants/christ-almighty-this-is-so-bad-chatgpts-big-app-update-brings-huge-changes-to-your-workflows-and-users-seem-to-hate-it , https://community.openai.com/t/please-add-a-classic-ui-option-for-the-sidebar-and-settings/1400740 |
| **Raycast** | Root search is the "home screen". Every item has an Action Panel (⌘K) that lists contextual actions *with their shortcut on the right*, so people learn shortcuts by using it. Their redesign un-hid it because it was "hidden behind a small button". | https://manual.raycast.com/action-panel , https://manual.raycast.com/search-bar , https://www.raycast.com/blog/a-fresh-look-and-feel |
| **cmdk** (palette engine, MIT) | Groups, separators, keyword aliases, custom filter, `Command.Dialog`; nested pages by a page stack (Backspace pops). Vercel used it for its command menu. Already a dependency (`cmdk 1.1.1`). | https://github.com/pacocoursey/cmdk |

**Phone navigation rules (primary):**
- **Apple HIG, Tab bars:**
  - "Use a tab bar to support navigation, not to provide actions."
  - Keep it visible.
  - "Avoid overflow tabs" (a More tab hides things).
  - Never disable or hide tab items.
  - "Include tab labels… single words whenever possible."
  - Badges only for critical information.
  - If content is colourful, prefer a monochrome tab bar.
  - If people can customise it, keep the default list to five or fewer.
  - In iOS 26, search can be a separate tab at the trailing end, and the bar can minimise on scroll.
  - https://developer.apple.com/design/human-interface-guidelines/tab-bars
- **NN/g:** tab bars are persistent and discoverable, and beyond about 5 items touch targets suffer. The hamburger is "least discoverable". Label your icons. https://www.nngroup.com/articles/mobile-navigation-patterns/

**What this says about a floating Mac dock:** a dock is a *launcher*, not navigation. It has no labels by default (NexoraGuru's `labels: 'hover'`), magnification and colour tiles. It shows the current place weakly, and on a phone it duplicates the bottom tab bar. None of the reference products use one. Vercel's "floating bottom bar" is a **labelled tab bar that floats**, not a dock.

### 1.2 Proposed NexoraGuru structure

**Areas (about 10), in 4 groups.** The order follows how a student's day goes, not the order features were built.

| Group | Item | Route | Notes |
|---|---|---|---|
| — | **Home** | `/hub` | Calm dashboard (section 2) |
| **Learn** | **Courses** | `/courses` | Map + lessons (DSA, notes, languages, Engineering inside) |
| | **GATE** | `/gate` | PYQs, tests, review, report: its own second-level bar stays |
| | **Practice** | `/problems` | Problems, problem sets, contests, submissions as tabs |
| **People** | **Community** | `/social` | Feed + Messages (badge = unread count) |
| | **Live** | `/live` | Rooms and lectures (dot when a friend's room is live) |
| **You** | **Progress** | `/analytics` | Analytics + Achievements + Ranks merged ("Ranks" is a tab) |
| | **Library** | `/bookmarks` | Bookmarks, highlights, notebook, saved explanations |
| footer | **Explore** | `/explore` | "All features": stays, but as a quiet footer link |
| footer | Profile / Settings / Appearance | avatar menu | Never in the main list |
| staff | **Admin**, Workshop | | Shown only to staff, in a separate "Staff" group at the bottom |

That is **8 primary items** where the Dock catalogue has 18 (`DOCK_ITEMS`). Achievements, Ranks and Submissions become tabs inside their parent area, like Supabase moving settings into the area they belong to.

**Desktop (≥ 1024 px):**
- **Left sidebar**, 240 px, collapses to a 52 px icon rail (`collapsible="icon"`, shadcn block **sidebar-07**, "A sidebar that collapses to icons": https://ui.shadcn.com/blocks/sidebar). Tooltips on every rail icon. The `[` key toggles it (the reader already uses `[`/`]`, which is consistent). The state is remembered.
- Sidebar surface is **one step dimmer than the page** (Linear). Items are monochrome lucide glyphs at 16 px with 13–14 px sentence-case labels.
- The **current item** is a filled neutral pill (not a coloured tile) plus full-strength text. Inactive items use muted text. The accent colour never appears in the nav.
- Top of the sidebar: the logo mark (One line) + "NexoraGuru" wordmark. Under it, a **search row** that looks like an input ("Search… ⌘K"), the Notion/Linear pattern, which removes the big top-bar search.
- Bottom of the sidebar:
  - "Shortcuts": up to 5 pinned or recent pages (Stripe pattern; this replaces the Dock's pins and recents, `dockStore.ts` `pinned` + `recents` migrate there).
  - Then Explore.
  - Then the **account row**: avatar, name, level as plain text "Level 4 · Byte", menu holding Profile, Settings, Appearance (Light/Dark), Sign out.
- **Top bar (slim, 48 px), inside the content column**:
  - Left: breadcrumb (current area › page), using `BackButton` logic only on deep pages.
  - Right: at most **4 controls**:
    1. **Ask** (AI): one text button "Ask" with the ⌘J hint; opens the AI panel as a right sheet. *This replaces both the sparkle icon and the floating AI button.*
    2. **Mic**: icon button, Alt+M as today.
    3. **Inbox** (bell): notifications + message alerts in one popover; count badge only when something is unread.
    4. **Timer**: shows *only while a focus timer is running* as a small "24:13" capsule; started from ⌘K or the account menu.
  - The XP chip goes (XP lives on Progress and in the account row). The theme toggle goes to the account menu and ⌘K. The chat icon is replaced by Inbox → Messages; quick chat still opens from a message alert or ⌘K "Open quick chat".
- **⌘K palette** (cmdk, already present) is the universal door, in groups:
  - Recent
  - Go to (all ~40 places from `explore/features.ts`)
  - Lessons and subjects (`lib/lessonSearch.ts`)
  - GATE questions
  - Actions (from the voice Action Graph registry: "Start focus timer", "Switch to dark", "New post", "Start a live room")
  - Ask AI: "Ask NexoraGuru about '…'" as the last row
  
  Each action shows its shortcut on the right (Raycast pattern). Nested pages for "Go to GATE ›" (cmdk page stack).
- **Reading routes** (`isReaderRoute`) keep the full-window reader. The sidebar hides automatically, like Vercel's hideable sidebar.

**Phone (< 768 px):**
- **Bottom tab bar, 5 labelled items, fixed and full width** (not floating; a solid surface with a hairline top, safe-area padding):
  - **Home · Courses · GATE · Practice · Community**
- Search is a **top-bar icon** that opens the ⌘K palette as a full-screen sheet. This matches Apple's "search as a separate trailing element" and keeps tabs for places only.
- **Top bar on phone** is 44 px:
  - left: page title (large title that shrinks on scroll);
  - right: Search, Inbox, avatar.
  - Avatar opens a **sheet with "You"**: Progress, Library, Live, Explore, Profile, Settings, Appearance, Sign out. Live is reachable from Community too.
- AI on phone: "Ask" sits in the search sheet as a first row ("Ask NexoraGuru…"), plus inside lessons and questions where it's contextual. No floating action button.
- The tab bar hides only under a modal or the reader, and minimises on scroll down if wanted (iOS 26 behaviour). No magnification, no colour tiles, no "More" tab.

**Tablet (768–1023 px):** icon rail sidebar by default (expand on demand), the same top bar.

**What to delete:**
- The Dock: `Deck.tsx`, `DockEditor.tsx`, `DockBadge.tsx`, `dockIcons.ts`, and `dockStore` hue/magnify/surface. Migrate pins to Shortcuts.
- The floating AI button.
- The XP chip.
- The top-bar theme toggle.

This conflicts with AGENTS.md (the Dock and its settings versions are documented there), so the owner must approve it and AGENTS.md must be updated in the same PR.

---

## 2. A premium home without gamification clutter

### 2.1 Evidence

- **Streak research:**
  - Mobbin's study of 859 streak designs: streaks count *days*, not learning, so people optimise the count.
  - Lower bars keep more people (one lesson instead of the full goal gave +40% 7-day streaks).
  - Freezes help.
  - One missed day "did not materially affect the habit formation process" (Lally, UCL).
  - Loss framing triggers the "what the hell" effect.
  - Source: https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs
- **Smashing (Feb 2026):**
  - grace windows; decay instead of reset;
  - celebrate how far you've come, not what you'll lose;
  - show history *as a grid, like GitHub's contribution graph*;
  - "test whether the product depends on anxiety it created".
  - Source: https://smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/
- **Duolingo as the counter-example:** a peer-reviewed case study of 9 years of forum posts found "gamification misuse": fixation on rewards over learning, "dark nudges", compulsion. https://arxiv.org/abs/2203.16175 . The Decision Lab, "Streak creep", argues streaks become the goal itself: https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification
- **Boot.dev (XP, gems, chests, potions):** reviewers say some learners find XP and quests "distracting" or "silly", and seniors find levels "patronising". Recommendation: make it optional. https://blog.boot.dev/wiki/the-game , https://dev.to/arthur_pandev/developer-gamification-levels-badges-and-xp-does-it-work-or-annoy-7k9
- **Readwise Daily Review:** a plain calendar of days done or missed, and a missed day in the last 7 can be "recovered". A calm, honest streak. https://readwise.io/changelog/stats
- **Khan Academy "reimagined":** dropped course-mastery percentages for **unit missions**: progress is counted as "skills at Proficient or higher" per unit. Smaller, concrete goals instead of one big number. https://support.khanacademy.org/hc/en-us/articles/47216131257997-Why-don-t-I-see-Course-Mastery-in-the-reimagined-Khan-Academy-experience , https://support.khanacademy.org/hc/en-us/articles/48487691680653-Update-See-your-course-progress-at-a-glance-in-Khan-Academy-Reimagined
- **Strava:** progress is a *chart of totals* over 1W/1M/3M/6M plus weekly goals. Note that users found the "Weekly Snapshot" on Home discouraging (road.cc), so don't put judgemental trend copy on Home. https://support.strava.com/hc/en-us/articles/28437860016141-Progress-Summary-Chart , https://road.cc/node/284113
- **Apple Activity rings:** Apple's HIG says *never* replicate rings or use ring-like elements for other data, so **don't make Fitness-style rings**. Their lesson is one daily goal shown visually, not as numbers. https://developer.apple.com/design/human-interface-guidelines/activity-rings
- **Notion Home / Stripe Shortcuts:** home is "jump back into what you were doing" first. https://www.notion.com/releases/2024-06-11
- **Brilliant:** the streak count sits on the home page; the 2023 redesign used Rive for streak moments (a vendor post). https://brilliant.org/help/features/what-is-a-streak , https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations
- **GitHub-style heatmap component:** `react-activity-calendar` (MIT, v3; themes, light/dark, tooltips, any number of levels). https://github.com/grubersjoe/react-activity-calendar

### 2.2 Rules for showing progress the adult way

1. **Facts, not rewards.** Show "12 lessons · 48 questions · 6 h 10 m this week". Never "+800 XP!", chests, quests or confetti.
2. **Streak = a quiet number + a calendar.** "Studied 9 days in a row" in plain text, plus a 12-week contribution grid (one neutral hue, 4 steps). Grace built in: one missed day per week doesn't break it (Readwise / Smashing). No flame emoji, no countdown, no "at risk".
3. **Level as a title, not a game bar.**
   - The 11 Rift tiers stay (they're the brand), shown as *"Byte · level 4 of 11"* in the account row and on Progress.
   - On Progress, show a single 2 px hairline meter "1,240 / 2,000 to Word".
   - Never on Home in a big card.
4. **A weekly goal, not a daily quest list.** "This week: 5 of 7 study days · 3 of 5 GATE sets". Missed days just stay empty, with no red crosses (Strava weekly goals, Khan unit missions).
5. **One next action.** Home leads with "Continue: Binary search › Lower bound (step 4 of 9)". That is the one accent button on the page.
6. **Make the game layer optional** (Settings → "Show XP and levels": on by default for new users, easy to turn off), per Boot.dev's reviews.

### 2.3 Concrete home layout (desktop; one column on phone)

Max content width 1120 px, a 12-column grid, 32 px gutters. **No boxes inside boxes.** Sections are separated by space and one hairline, and only three things are solid surfaces.

```
┌ page header ─────────────────────────────────────────────────┐
│ Good evening, Aarav                      Tue 16 Dec · GATE in 47 days │  ← h1 28/34 + muted line; no chips
└──────────────────────────────────────────────────────────────┘

[ CONTINUE ]  (the page's one featured solid surface, full width)
  Binary search › Lower bound                       Step 4 of 9
  "Find the first index where a[i] ≥ x"
  ──── 44% hairline meter                              [ Continue ▸ ]  ← only accent button
  small row: Also in progress: OS › Paging (2/6) · GATE 2019 mock (paused, 41 min left)

TODAY  (plain section, list rows with hairlines, not cards)
  ○ Review queue · 14 cards due                      ~ 9 min   ›
  ○ Daily question · Computer networks · 2 marks      ~ 4 min   ›
  ○ Next lesson in your plan · Deadlock avoidance     ~ 18 min  ›
  (each row: 16px quiet glyph, title, muted meta, time on the right; done = check + muted text)

YOUR WEEK  (two columns, 7/5)
  left:  12-week activity grid (react-activity-calendar, mono scale)
         "9-day run · 31 study days this term"
  right: three plain stat lines, tabular numbers:
         Lessons 12   Questions 48 (71% right)   Time 6 h 10 m
         Weekly goal  5 of 7 days ▪▪▪▪▪▫▫

PICK UP  (horizontal list of 3–4 recent items: lessons, GATE subjects, problems; Notion/Stripe "recents")

FROM PEOPLE  (only if there's something: friend's live room, unread replies; 3 rows max, else hidden)
```

- **Remove from Home:** star specks, frosted slabs, "today's quests", day boxes, XP and level card, quick-launch tiles (the sidebar does that job), the animation carousel. If the owner wants an animation, use one small "Idea of the day" figure in Pick up, drawn by Nexora Motion, that plays only on click.
- **Phone:** header → Continue → Today → Week (grid scrolls to the last 8 weeks) → Pick up. The tab bar handles launch.
- **Empty home (new user):** one Continue card that says "Start with: How to read the course map (3 min)" plus a Today list with 3 starter items. No illustration (Primer: illustrations only for first-run, and even then restrained).

---

## 3. Page anatomy

**Page header** (every page, one component):
- Optional breadcrumb, 13 px muted.
- H1: 24–28 px, semibold, tight tracking; display face only for marketing.
- One muted line of description (max ~70 characters).
- Actions on the right: at most one primary (accent) and up to two secondary (ghost or outline). Extra actions go in a "⋯" menu.
- Linear's 2026 lesson: actions always in the same place on every page.

**Tabs vs segmented controls:**
- **Tabs (underline):** switch *views of a page that change the URL* (Subject: Lessons / Questions / Skills / Plan; Practice: Problems / Sets / Contests / Submissions). Compact, left-aligned, never full width (Linear 2026).
- **Segmented control:** switch *a mode or filter in place* (List / Map, Light / Dark, Week / Month, language picker). Primer: 2–5 text segments or up to 6 icon-only segments with tooltips; on narrow screens, icons only or a menu. https://primer.style/product/components/segmented-control/guidelines/
- **GATE's own section bar** stays as underline tabs under the page header (it already shows every section in one row; on phone it scrolls horizontally with a fade, the exception Apple allows for secondary nav).

**Breadcrumbs:** only 2+ levels deep (Courses › DSA › Binary search). The last crumb is plain text. On phone, collapse to "‹ Parent", which `BackButton` already does.

**Empty states** (Primer Blankslate, https://primer.style/product/ui-patterns/empty-states/):
- 24 px quiet glyph (no illustration);
- a heading that says what lives here;
- one short sentence;
- *one* action, plus an optional text link.
- Error states get the alert glyph and a specific message, no playfulness. Border invisible unless the page has other content.

**Loading** (NN/g, https://www.nngroup.com/articles/skeleton-screens/):
- nothing under 1 s;
- for 1–10 s, a **skeleton that mirrors the real layout** for full pages, a spinner for a single module;
- over 10 s, a progress bar with an estimate (uploads, judge runs).
- No "frame-only" skeletons. Shimmer optional; static under reduced motion.

**Toasts:** GitHub's Primer says toasts "pose significant accessibility concerns and are not recommended" (WCAG timing 2.2.1, sequence 1.3.2, status 4.1.3; missed on big screens, cover content). https://primer.style/accessibility/toasts/ . NexoraGuru rule:
- show the result in place (the new post appears, the button says "Saved");
- banners at the top of the section for errors and long tasks;
- dialogs only to interrupt.
- Keep Sonner only for *undo* after destructive actions ("Deleted · Undo"), persistent until dismissed, `role=status`.

**Dialogs vs sheets vs drawers:**
- Dialog: confirmations and short forms (≤ 5 fields).
- Right **sheet**: inspect or edit without leaving (AI Ask panel, filters, video explanation, quick chat).
- Phone **bottom sheet**: menus and pickers.
- Note: `vaul` (shadcn drawer) README says "This repo is unmaintained" (https://github.com/emilkowalski/vaul). Prefer Base UI's Drawer/Dialog primitives for new work and keep vaul only where it's already used.

**Cards vs sections (fixing boxes inside boxes):**
- A page has **at most one level of solid surface**. Inside it, group with space, a 12–13 px muted label and hairline row separators, never another card.
- Lists of things (lessons, questions, rooms, notifications) are **rows**, not card grids.
- Card grids only for things chosen *by picture* (subjects on the Courses map, live rooms with video thumbnails).
- Each page has one featured surface at most; the current `FeatureFx` sprinkles and meteors should go (they read as decoration, which the owner now calls childish).
- Stat tiles become one row of plain stat lines.

**Spacing scale:**
- Use Radix's 4-based scale, already the token source: 4, 8, 12, 16, 24, 32, 40, 48, 64 (https://www.radix-ui.com/themes/docs/theme/spacing).
- Rules:
  - 8 inside controls;
  - 12–16 inside a row or card;
  - 24 between related blocks;
  - 48 between page sections;
  - 64 above a page's first section on desktop.
  - Phone: halve section gaps (24–32), keep a 16 px gutter.

**Radii and elevation** (Geist materials as the model, https://vercel.com/geist/materials):
- 6 px for controls, chips and tooltips; 12 px for cards, menus and dialogs; 16 px for full-screen sheets.
- Three elevation steps only: surface, menu, modal.

**Max widths:**
- Reading column ~68 ch (`--nr-col` already).
- Forms and settings 640 px.
- Dashboards and lists 1120 px.
- Data tables and admin up to 1440 px.
- Maps and canvases full width.

**Type:**
- One interface family in 3 weights.
- Sizes 12 / 13 / 14 (body) / 16 / 20 / 24 / 32.
- Tabular numbers for every stat.
- Linear's split is a good model: a Display cut for H1 and H2 only.
- Geist Sans and Mono are OFL-1.1, monochrome-native and npm `geist` (https://github.com/vercel/geist-font). Geist Serif exists too, if the "ledger line" search keeps its italic serif hint.

**Colour in the frame:**
- The nav, the headers and icons are neutral.
- Accent only for the one primary button, the focus ring, the selected tab underline and links in text.
- State colours only for state.
- Icons in nav at 16 px, stroke 1.5. Remove coloured icon tiles everywhere (Linear removed exactly this).

---

## 4. Component sources: licences and fit for a calm monochrome system

| Source | Licence | What to take | Fit |
|---|---|---|---|
| **shadcn/ui** (blocks: sidebar-01…16, dashboard-01) https://ui.shadcn.com/blocks , https://ui.shadcn.com/blocks/sidebar , https://ui.shadcn.com/docs/components/base/sidebar | MIT | **sidebar-07** (collapses to icons) as the shell; sidebar-08 (inset) as an alternative; dashboard-01 for Progress and Admin layout; `command`, `breadcrumb`, `tabs`, `empty`, `skeleton`, `sheet`, `item` (rows). Already imported via `scripts/ui/import-shadcn.mjs` on Base UI. | **Best fit.** Neutral by default. |
| **Base UI** https://base-ui.com/react/overview/releases | MIT | Primitives under `components/sc` (v1.0 stable 11 Dec 2025; latest 1.9.0, which the repo pins). Drawer and Dialog for sheets in place of vaul. | Foundation. |
| **Radix Themes / Colors** https://www.radix-ui.com/themes/docs/theme/spacing | MIT | Spacing scale, gray scales (already the palette source), card and floating shadows (already used). | Fit. |
| **cmdk** https://github.com/pacocoursey/cmdk | MIT | ⌘K palette with groups and pages (already installed). | Fit. |
| **Tailark** https://github.com/tailark/blocks | MIT | Marketing only (landing and sign-in are already from Dusk and Veil). No app or dashboard blocks were confirmed in the README. | Marketing only. |
| **coss ui** (successor of Origin UI, Base UI + Tailwind) https://coss.com/ui , https://coss.com/ui/docs | **Check before copying code.** The site says "free and open source" but names no licence. Third-party summaries (DeepWiki, bestofjs) say the legacy `apps/origin` stays **MIT** while the rest of the repo (incl. `apps/ui`) is **AGPL-3.0**. I could not open the repo's LICENSE to confirm (the URL returned 404 from here). | Taste is excellent and calm. Copy *values and ideas* only (as now with the dark top-edge highlight) until the licence is confirmed MIT for the files used. AGPL code in a closed site carries network-use obligations. |
| **Untitled UI React** https://www.untitledui.com/react/docs/introduction , https://github.com/untitleduico/react | MIT for the open-source repo (PRO separately licensed) | React Aria + Tailwind v4. Good sidebar navigation, page headers, empty states, file upload and tables; very "premium SaaS". A different primitive layer (React Aria), so port the *markup and styles* onto `components/sc` rather than mixing libraries. | Good reference, partial use. |
| **React Aria (Adobe)** https://github.com/adobe/react-spectrum | Apache-2.0 | Only if a hard accessibility case needs it (date pickers, grid list). Don't introduce a second primitive system site-wide. | Niche. |
| **Catalyst (Tailwind Plus)** https://catalyst.tailwindui.com/docs | **Paid** (downloaded from a Tailwind Plus account; Headless UI) | Its sidebar and stacked layouts are the gold standard of quiet application UI, but it costs money and uses Headless UI. Per AGENTS.md "free first": **don't buy.** shadcn sidebar-07/08 gives the same structure free. | Skip (paid). |
| **Magic UI** https://github.com/magicuidesign/magicui | MIT | Use *at most* the number ticker (stats once) or blur-fade (page enter). Its dock, meteors, particles, retro grid and border beams are the "effects" look the owner now calls childish. | Mostly skip. |
| **Aceternity UI** https://ui.aceternity.com/licence | Own licence: commercial end products allowed; can't redistribute source or templates on marketplaces | Spotlights, glowing cards, 3D tilts and background beams are flashy marketing effects, the opposite of calm premium. | Skip. |
| **Geist (Vercel)** https://vercel.com/geist/introduction , https://github.com/vercel/geist-font | Fonts OFL-1.1; component package licence not stated on the page | The *model* for a black/white system (gray scale, materials table). The font is free to use. | Use as reference + font option. |
| **react-activity-calendar** https://github.com/grubersjoe/react-activity-calendar | MIT | The 12-week study grid on Home and Progress. | Fit. |

**Libraries to retire with this redesign** (these are the "childish" signals): `meteors.tsx`, `particles.tsx`, `border-beam.tsx`, `shine-border.tsx` (keep only for typing state if the owner insists), the Specks canvas on Home, `FeatureFx` sprinkles and tilt, and the Dock's magnification and colour tiles.

---

## 5. Decisions the owner must make

These reverse earlier rules in AGENTS.md.

1. **Replace the Dock with a sidebar** (desktop) and a 5-tab bar (phone). Dock settings v9 migrate to sidebar Shortcuts.
2. **Remove decorative effects:** FeatureFx sprinkles and meteors, Specks, border trails. "One featured box" becomes simply the one solid surface on the page.
3. **XP and levels move off Home**, behind an on-by-default "Show XP and levels" setting.
4. **Toasts are cut to undo-only.**
5. Optionally, **box materials** (frost, sand, marble…) become *off by default* for the black/white themes. Premium monochrome systems (Linear, Vercel Geist) use flat surfaces with one shadow step, no texture. That decision belongs to the theme research agent, but the shell recommendations assume flat or very faint surfaces.
