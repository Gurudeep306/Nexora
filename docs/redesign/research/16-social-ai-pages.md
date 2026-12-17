# 16 — Community, Messages, alerts, calls bars, Guru/AI, voice, teacher, AI lab, bookmarks, ⌘K, share sheet

Round 3 page-by-page deep dive. Written 2026-12-16. Builds on `05-social-live-admin.md` and does not
repeat it: file 05 already set the bubble/flat-row split, Sonner alerts, the 380 px quick chat, the
Guru panel on prompt-kit, the mic pill, the three teacher modes and the library licences. This file
goes one level down: **every page and overlay, every state, with the exact anatomy**, plus what
changed at the references in 2025–2026 that file 05 did not cover.

Method: three passes. Pass 1 broad (messaging, social, inbox, AI tutor, voice, avatar, palette,
share, call references). Pass 2 the best 8 in depth from their own docs/changelogs: **Linear Inbox,
Slack Activity + huddles, Apple Messages (macOS 26) + Live Activities HIG, WhatsApp/Telegram 2026,
Perplexity citations (+ Shape of AI), Khanmigo / Study mode / Guided Learning, Gemini Live + ChatGPT
voice + Wispr Flow, Superhuman/Linear ⌘K.** Pass 3 gaps (refusal UX, avatar licences, Duolingo
Lily, Bluesky/Are.na restraint, Mastodon 5.0, Siri iOS 27). About 40 searches and 40 page reads.
The shared web-search budget ran out near the end of pass 3; the last gap reads were done by
direct page fetches only. A few primary pages (ui.elevenlabs.io component docs, read.cv) refused
automated reads (HTTP 429 / 402); claims about them come from secondary pages and are marked so.

Screenshots read: `d_social*`, `l_social*`, `p_social_tab_*`, `*_overlay_ai`, `*_overlay_palette`,
`*_teacher`, `*_ai-lab`, `*_bookmarks`. **Note for the build agent:** the `l_` (light) captures of
`bookmarks` and `teacher` are byte-identical to the dark ones, and `l_social`/`l_overlay_ai` are
visually dark too. The light captures did not switch theme; light mode for these pages has not
actually been seen. Re-capture before judging light.

---

## 0. Ten findings that change the plan (new in this round)

1. **Triage beats feeds for notifications.** Linear's Inbox now opens on a **Priority** tab (what
   needs you) with everything else under **Other**, and is fully keyboard-driven: `J/K` move, `U`
   read/unread, `H` snooze, `Backspace` delete, `⌥U` all read, `⇧⌫` delete all read; snoozed items
   come back, and new activity cancels a snooze ([Linear Inbox docs](https://linear.app/docs/inbox);
   [Priority inbox changelog, 2026-09-03](https://linear.app/changelog/2026-09-03-priority-inbox);
   [snooze, 2021](https://linear.app/changelog/2021-06-17-inbox-snooze-and-easier-issue-merge)).
   Slack's new Activity view (rolling out Jan 2026) has saved views as **tabs**, a
   **Detailed / Dense** layout switch, "Clear" that keeps a Cleared filter, `C` clear and `R` read
   ([Slack: new Activity view](https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack);
   [Slack Activity tabs](https://slack.com/help/articles/19693583638803-Triage-notifications-in-the-Activity-tab)).
   GitHub keeps **Saved** forever and **Done** for months
   ([GitHub inbox](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox)).
   → NexoraGuru's Notifications page today is a two-tab feed with nothing to do on a row. Make it
   an inbox.
2. **Chat lists moved to "few visible filters + the rest in a menu".** WhatsApp 2026 keeps the
   most-used lists in the top row and moves the rest behind a Filter menu, and adds a **Drafts** list
   ([9to5Mac, WhatsApp chat lists](https://9to5mac.com/2026/06/03/whatsapps-revamped-chat-lists-interface-rolling-out-on-ios/));
   macOS WhatsApp has Unread / Favourites / Groups
   ([Dataconomy](https://dataconomy.com/2025/08/28/whatsapp-25-22-79-launches-chat-filtering-on-macos)).
   Apple Messages (macOS 26) adds **group typing indicators**, live **polls**, a redesigned
   **details panel** for shared photos/links, and **Unknown senders** / **Spam** filters
   ([9to5Mac, Messages in Tahoe](https://9to5mac.com/2025/07/13/macos-tahoe-26-all-the-new-features-in-messages/);
   [MacStories review](https://www.macstories.net/stories/macos-26-tahoe-the-macstories-review/4)).
   → Our list already has All · Unread · Groups · Requests: keep exactly that, add Drafts only if
   drafts exist, and add a details panel.
3. **Bubbles are getting rounder and media loses its frame.** WhatsApp 2026 bubbles are "rounder
   … softer", and shared media shows "without the original borders"
   ([MacRumors](https://www.macrumors.com/2026/07/28/whatsapp-redesigned-message-bubbles-ios/)).
   → Attachments and shared cards inside a chat sit edge-to-edge in the bubble, no inner frame.
4. **Glass on chat chrome is divisive.** Telegram went "all in" on Liquid Glass on Android and the
   top Reddit reaction was negative; Telegram added a Power Saving switch to turn the effects down
   ([9to5Google](https://9to5google.com/2026/02/07/telegram-for-android-redesign-goes-all-in-on-liquid-glass-rolling-out-now/);
   [Telegram blog](https://telegram.org/blog/new-design-ai-summaries)). → No glass in Messages;
   solid surfaces only (owner's rule already).
5. **A tutor that only refuses gets ignored; one that appears at the right moment gets used.** When
   Khanmigo withheld answers, "most students declined it most of the time"; Khan Academy's fix was
   to build it **into** the exercise, give only a brief hint **before** an attempt, and **appear by
   itself after a wrong answer** ([KQED MindShift](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either);
   [Khan Academy, how we built it](https://blog.khanacademy.org/how-we-built-ai-tutoring-tools)).
   ChatGPT Study mode (Jul 2025), Claude learning mode and Gemini Guided Learning all ship the same
   Socratic idea ([OpenAI](https://openai.com/index/chatgpt-study-mode/);
   [Tom's Guide on Claude](https://www.tomsguide.com/ai/claudes-new-learning-modes-take-on-chatgpts-study-mode-heres-what-they-do);
   [Google](https://blog.google/outreach-initiatives/education/guided-learning/)).
   → Guru's hint ladder must be **visible as a ladder in the problem**, not hidden in a floating
   chat, and must offer itself after a wrong submit.
6. **Refusals need a reason and a next step.** Unexplained refusals are an anti-pattern; give the
   reason, an allowed alternative, and (when streaming) replace the partial answer with the refusal
   ([AntiPattern: no refusal state](https://antipattern.vercel.app/patterns/no-refusal-state);
   [LogRocket, designing AI rejections](https://blog.logrocket.com/ux-design/designing-ai-rejections/);
   [arXiv 2506.00195 — redirection beats bare refusal](https://arxiv.org/html/2506.00195v1)).
   → The Leak Guard's refusal becomes a designed state ("I can't give the option letter. Here's
   hint 3 instead") with one button: "Next hint".
7. **Citations are a three-layer system: inline chip → hover card → list/panel.** Perplexity: domain
   chip with "+N", popover with "1/N" stepping, a favicon-stack "10 sources" row that opens a right
   panel without leaving the answer ([teardown](https://ai-design-patterns.pages.dev/teardowns/perplexity/citations)).
   Shape of AI: match specificity to the claim, allow hover preview *and* click-through, **make
   missing citations explicit** ([Shape of AI, citations](https://shapeof.ai/patterns/citations)).
   → Guru cites **our own lessons** (section + heading), never the open web.
8. **Voice is a pill inside the composer, not a screen.** Gemini Live (Dec 2026) lives in the same
   pill container as the prompt box; tapping "Ask Gemini" expands it into a typing box with the
   **waveform as the background**, and you can interrupt spoken answers by voice
   ([9to5Google](https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/)). ChatGPT voice
   runs in the chat with a live transcript; the orb is an opt-in "Separate mode"
   ([TechCrunch](https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/);
   [MacRumors](https://www.macrumors.com/2025/11/26/chatgpt-voice-mode-update-seamless-chat/)).
   Wispr Flow's bar: resting / recording / processing, white level bars, "pasted text is the success
   state", remembers where you docked it ([Wispr docs](https://docs.wisprflow.ai/faqs/curious-questions);
   [move and dock](https://docs.wisprflow.ai/articles/1790396454-move-and-dock-the-flow-bar-on-desktop);
   [Wispr design post](https://wisprflow.ai/post/designing-a-natural-and-useful-voice-interface)).
   Apple is moving Siri into the Dynamic Island as a pill plus a translucent result card that opens
   into a chat ([MacRumors, iOS 27 Siri](https://www.macrumors.com/2026/05/12/ios-27-siri-redesign)).
9. **A persistent "live thing" bar has strict rules.** Apple's Live Activities HIG: only the
   glance-critical facts, medium-or-heavier text, **at most one control**, tap opens the exact
   screen, numeric transitions for changing numbers, animations ≤ 2 s, end immediately when the
   event ends ([Apple HIG Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities.md)).
   Slack huddles now open **in a window** and, when closed, leave a **docked toolbar wherever you
   navigate** ([U-M Slack Jan 2026](https://its.umich.edu/communication/collaboration/slack/update/u-m-slack-january-2026-new-feature-summary)).
   → The ongoing-call bar and the incoming-call card follow these rules exactly (§13, §14).
10. **Avatars: behaviour beats realism, and our assets must be licence-clean.** Duolingo kept Lily
    2-D and made her feel alive with a Rive state machine: 64 idle variations, lean-in while
    listening, and a head-tilt "ponder" to **make latency feel intentional**
    ([Rive case study](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)).
    VTutor chose stylised faces to avoid the uncanny valley ([arXiv 2505.06676](https://arxiv.org/html/2505.06676v1)).
    TalkingHead is MIT, but several of its **sample avatars are non-commercial (CC BY-NC)**; only
    the CC0/MIT ones are usable ([TalkingHead README](https://github.com/met4citizen/TalkingHead)).
    Ours are Microsoft RocketBox under MIT (`client/public/teachers/LICENSE-rocketbox.md`) — fine.
    The teacher is currently switched off (`TEACHER_LIVE = false`; `/teacher` redirects to
    `/settings`, which is why `d_teacher.png` shows Settings).

---

## 1. The uniform template for every social / AI surface

Every page in this file is one of **four shells**. Using only these four is what makes the area feel
"one product" instead of eight screens.

| Shell | Used by | Desktop (≥1024) | Phone (<640) |
|---|---|---|---|
| **A. Column page** | Feed, post detail, tag, notifications, friends, leaderboard, rooms, bookmarks, AI lab | Community side menu 240 px (dimmed one step) · content column max 640 px (feed) or 880 px (tables) · optional right rail 300 px only on Feed | Section chips → **one sticky segmented row**; side rail content folds into the column |
| **B. Split view** | Messages, notifications (wide), bookmarks (wide) | List 340 px · detail fills · optional details panel 320 px | List → full-screen detail (history step) |
| **C. Side panel** | Quick chat, Guru panel, share-as-panel | 400 px panel docked right, page reflows (not over it) on ≥1280; floating card 400×640 on 1024–1279 | Bottom drawer (Base UI Drawer), snap points 50% / 92% |
| **D. Floating chrome** | Message alert, incoming call, ongoing-call bar, mic pill, ⌘K, share sheet | Top-right stack (alerts, ringer) · top-centre (⌘K at 20vh) · top-bar slot (mic, call bar) | Top-centre stack; ⌘K full-height sheet |

**Header block (shell A/B), identical everywhere** — replaces today's "Community / Feed / subtitle /
hairline" stack, which wastes ~110 px and repeats the breadcrumb:
- One line: page title (heading-24, sentence case) + one-line count/fact in muted label-13
  ("3 unread", "12 friends · 4 online"). No eyebrow ("Community" in mono — today it is mono, which
  breaks the "no mono except code" rule), no subtitle sentence, no rule below.
- Right side: at most **one** primary action (ink) + one overflow `⋯`. Today Messages shows a
  speaker button plus a "Notifications blocked" pill in the header; move both into `⋯` and a quiet
  inline notice (§5 states).

**Row anatomy (one row component for lists everywhere):** 40 px avatar or 32 px quiet icon tile ·
title label-14 (semibold when unread) · one-line secondary copy-13 muted, truncated · right: time
label-12 tabular + one state mark (unread dot 6 px ink, mute glyph, pin glyph). Height 56 (detailed)
/ 40 (dense) — the Slack Detailed/Dense switch ([Slack](https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack)).
Hover reveals 2–3 icon actions on the right (they replace the time). Right-click opens the same
actions with their shortcuts (Linear teaches shortcuts in context menus,
[Linear invisible details](https://linear.app/now/invisible-details)).

**Empty states (one component):** today every empty state is a big frosted box with the NG mark,
a heading and a sentence, *inside* another box — five times on these screens. Replace with: no box,
left-aligned in the column, 16 px line icon in muted ink, one sentence of what goes here, one
secondary action. The NG mark is the brand; using it as an empty-state illustration cheapens it.
Are.na is the model: "the first thing the user notices … is what isn't there"
([Pratt critique](https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/)).

**Loading:** skeleton rows of the exact row height (no spinners in lists). **Error:** inline text
row with "Try again". **Offline:** the existing "Connected — updates arrive live" pill (left rail,
always visible) becomes silent when connected and appears only when **not** connected, as one muted
line "Reconnecting…" under the header. A status that is always "fine" is noise.

**Counts:** tabular numerals, muted, never in coloured pills. Badge on a nav item = a 6 px ink dot
(unread) or a number only for direct things (DMs, mentions) — Slack never badges reactions
([Slack legacy Activity](https://slack.com/intl/en-ie/help/articles/45573197224467-Triage-notifications-from-the-Activity-tab--legacy-)).

---

## 2. Community shell (side menu, profile card, phone chips)

**Now (d_social, p_social_tab_friends):** a profile *card* (frosted box with an illustrated
cartoon avatar) above the menu; menu items Feed, Notifications, Messages, Friends, Solve rooms,
Leaderboard, Live rooms; a lavender "New post" button; a "Connected — updates arrive live" box. On
phone, the menu becomes a horizontally scrolling row of *boxed* chips that is cut off at the right
("Frien…"), plus a duplicate bottom tab bar and the floating AI button overlapping content.

**Target:**
- Rail: no profile card. The rail starts with the menu; your avatar + name live in the top bar
  already. Group the seven items into two quiet groups with no headings:
  `Feed · Notifications · Messages` / `Friends · Rooms · Leaderboard`. "Live rooms" leaves the rail
  (it is Live's own page and is in the nav; a link in Rooms covers it). Mastodon 5.0's collapsible
  sidebar with feeds pinned is the precedent ([TechCrunch](https://techcrunch.com/2026/12/02/mastodon-redesigns-its-app-putting-custom-feeds-in-the-spotlight/)).
- "New post" becomes the page's one ink primary button **at the bottom of the rail** on desktop and
  a compose button in the Feed header on phone. Threads moved the composer to a floating "+"
  that opens a composer that stays visible while scrolling ([Meta newsroom](https://about.fb.com/news/2025/04/new-features-threads-web-experience/));
  Mastodon made it a minimisable pop-out ([TechCrunch](https://techcrunch.com/2026/12/02/mastodon-redesigns-its-app-putting-custom-feeds-in-the-spotlight/)).
- Phone: chips become **one** segmented control of four (Feed · Inbox · Messages · People) where
  Inbox = notifications, People = friends + leaderboard + rooms as sub-tabs. Four fit at 360 px
  without scrolling; scroll-cut chips are a hunting cost (owner: "nothing should need hunting").
- Icons: Lucide 16 px 1.5 stroke, muted; active = primary ink + filled variant, no lavender fill
  pill (today's active item is a bordered blue box — an outline box, which the owner's rules forbid).

---

## 3. Feed (Following / Explore / Saved), composer, post, tags, trending

**Now:** three-way tab in a frosted box; a "Share what you learned today…" box; an empty "Your feed
is waiting" box with the NG mark; a right rail with a pill search and a "Trending" box that says
"No tags yet". Boxes in boxes, three different radii, and a trending card that is empty most of
the time.

**Target layout (desktop):** column 600 px, right rail 300 px.
- Header: "Feed" + segmented `Following · Explore` (Saved moves to **Bookmarks → Posts**, §18; one
  place for everything saved — GitHub and Slack both keep "Saved/Later" as one place,
  [GitHub](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox)).
- Composer row (collapsed): avatar 32 + "Share what you learned…" in muted text, **no box**, a
  hairline below. Click → expands in place (desktop) / full-screen sheet (phone). Expanded composer:
  textarea grows to 12 lines; toolbar row: attach image, attach code (opens a language select +
  monospaced editor), link a problem / lesson / GATE question (search picker — the site's real
  objects are the content here), tag; right: character count (only past 80%) + ink "Post".
  Drafts autosave (Substack added Notes drafts and scheduling in 2025,
  [Substack](https://on.substack.com/p/new-on-substack-draft-notes-hide)).
- Post row (flat, hairline-separated, from file 05) — additions this round:
  - Linked object card (problem / lesson / GATE question / solution): a solid inset tile, title +
    one fact ("Codeforces 1520 · 1400" / "GATE 2024 · Q12"); for a GATE question, the **answer is
    never shown in the feed** before the viewer has tried it — mirror the rule chat already has for
    hidden code (`MessageItem.tsx` "hidden because you haven't solved this problem yet").
  - Code: syntax-highlighted block, language label top-left, copy top-right, max 12 lines with
    "Show all" (Telegram added a language header + copy-all to code blocks,
    [Telegram beta info](https://t.me/s/betainfoen/1477)).
  - Actions: reply, like, repost, save, share — counts only for replies and likes, and **only
    shown to the author for likes** if the owner wants calm (X made likers private in 2024 with no
    measurable behaviour change, [arXiv 2601.11140](https://arxiv.org/html/2601.11140v1); Are.na has
    no likes at all, [Artforum interview](https://www.artforum.com/columns/the-founders-of-are-na-talk-about-the-history-of-their-online-platform-239620/)).
    Recommendation: show reply counts; show like counts as plain muted numbers; no repost counts.
  - Overflow: copy link, mute author, report. "Show less like this" on Explore only (Substack made
    this control more visible in 2025, [Substack](https://on.substack.com/p/new-on-substack-draft-notes-hide);
    Bluesky added "Show more/fewer like this", [Gigazine](https://www.gigazine.net/gsc_news/en/20250904-bluesky-posting-simpler)).
- Right rail: search field (ledger-line style, §search rule) + "Topics" = the site's own **subjects
  and tags in use this week**, as a plain list with counts (Bluesky's Explore labels trends "New /
  Hot / started 2 h ago", [TechCrunch](https://techcrunch.com/2025/04/10/blueskys-latest-update-adds-chat-reactions-and-an-explore-page-similar-to-x)).
  **Hide the rail block when it has nothing** — never show "No tags yet". Below: "People to follow"
  (3 rows, grouped by shared subject, like Bluesky's category suggestions) only on Explore.
- Phone: no rail; search lives behind a search icon in the header; topics become a horizontal row
  of plain text chips above Explore.

**Post detail (`/social/post/:id`):** the post at full width, then replies as a flat thread with
a 1 px vertical thread line from the avatar (only connecting a run), sorted "Top" by default with a
"Newest" switch (Bluesky moved popular replies to the top and made it a setting,
[heise](https://heise.de/-10184254)). Reply composer sticky at the bottom of the column. BackButton
with no props (site rule).

**Tag page (`/social/tag/:tag`):** header "#tag" + "N posts · M people this week" + Follow tag
(secondary). Same list. If the tag matches a subject or lesson, one inline link "Open the lesson".

**States:** loading (3 skeleton posts), empty Following ("Follow people or topics to fill this. See
Explore." + secondary button), empty Explore (rare; same pattern), new posts arrived while
scrolled ("3 new posts ↑" pill top-centre, ink, the only floating thing), post failed ("Not posted.
Retry" inline under the draft — never lose the text), deleted post in a thread ("This post was
deleted", muted), reported/hidden.

---

## 4. Notifications inbox

**Now (d_social_tab_notifications):** two tabs (All · Mentions & Replies) in a frosted box and a
big "Nothing here yet" box. Rows (when present) have no triage actions.

**Target (shell B on ≥1280, shell A below):**
- Tabs (saved views, Slack): **Priority** (replies, mentions, friend requests, call missed, room
  invites, your post's solution was marked helpful) · **All**. A view menu (`⋯`): Detailed/Dense,
  "Unread first", "Show snoozed" — exactly Linear's display options
  ([Linear Inbox](https://linear.app/docs/inbox)).
- Grouping by day: Today / Yesterday / This week / Earlier (label-12 muted). **Aggregate likes and
  follows**: "Asha, Rohan and 3 others liked your post" (one row, stacked 20 px avatars ×3), never
  one row per like.
- Row: avatar or quiet icon · one sentence with **bold actor** + object title in primary ink · a
  one-line quote of the reply (muted) · time. Unread = 6 px ink dot at left edge + semibold.
- Actions on hover / swipe (phone: swipe left = clear, like Slack mobile): **Mark read (U)**,
  **Snooze (H)** → 1 h / tonight 9 pm / tomorrow / pick, **Clear (⌫)**. Header: "Mark all read"
  ghost button (⌥U). Cleared items are reachable in a "Cleared" filter for 30 days (Slack keeps a
  Cleared filter; GitHub keeps Done for 3 months).
- Split view on wide screens: selecting a row opens the post / chat / room in the right pane, `J/K`
  moves (Linear's inbox view).
- Settings link at the top right → per-type, per-source controls: Replies, Mentions, Likes, Follows,
  Friend requests, Messages, Calls, Rooms; each **Everyone / People I follow / Off**, push toggle
  per type — Bluesky's July 2025 model ([Bluesky blog](https://bsky.social/about/blog/07-02-2025-more-notification-control)).
- Empty: "You're all caught up." (single line, muted) + nothing else. Never an illustration.

---

## 5. Messages (list, chat, group, attachments, code, reactions, typing, receipts, search, mute)

**Now (d_social_tab_messages):** header with page title + subtitle + speaker button + "Notifications
blocked" pill; then a box containing the list column (bookmark icon, filter icon, lavender "New"
button, a search line, All/Unread/Groups/Requests) and an empty right pane with "Your messages" and
a second lavender "New message" button. Two primary buttons for the same action, an outlined outer
box, and ~180 px of header above a chat that should fill the window (AGENTS says it fits the window
with `useFitHeight`; the header eats that space).

**Target layout:**
- **No page header in Messages.** The view is the app (Slack DMs, iMessage). Community rail on the
  left stays; Messages takes the rest of the height exactly.
- **List column 340 px:** top row = "Messages" (label-16 semibold) + compose icon button (`⌘N`) +
  `⋯` (sound on/off, notification permission, starred messages). Search field under it. Filters as
  text tabs: **All · Unread · Groups · Requests** (+ **Drafts** only when any exist — WhatsApp 2026,
  [9to5Mac](https://9to5mac.com/2026/06/03/whatsapps-revamped-chat-lists-interface-rolling-out-on-ios/)).
  Pinned chats first with a thin "Pinned" label. Row: avatar 40 with presence dot, name, one-line
  last message ("You: …" prefix for own; "Draft: …" in muted italic for drafts; "typing…" replaces
  the preview live), time, unread count (number only for DMs/mentions), mute glyph.
- **Chat pane:** header 56 px: avatar + name + status line ("online" / "last seen 2 h ago" /
  group: "5 members · Asha typing…"), right: voice call, video call, search in chat, details
  toggle. **Details panel 320 px** (Apple redesigned it in Tahoe for shared photos/links,
  [Apple newsroom](https://www.apple.com/ph/newsroom/2025/06/macos-tahoe-26-makes-the-mac-more-capable-productive-and-intelligent-than-ever)):
  members (group), **Shared**: Media · Files · Links · Code · Problems (tabs), pinned messages, mute
  (1 h / 8 h / 1 week / always), block/report, leave group.
- **Message list:** bubbles for DMs and small groups, flat rows for big groups (file 05). New this
  round:
  - **Shared cards and media edge-to-edge** in the bubble, no inner border (WhatsApp 2026).
  - **Code snippet:** bubble widens to max 640 px, header row (language · line count · copy ·
    "Open in Solve"), shiki highlight in both themes, 16 lines then "Show all". Hidden-code rule
    stays (reveal only after solving).
  - **Poll:** question + options as rows with a thin result bar in ink; your vote = filled radio;
    live results (Apple polls update live, [9to5Mac](https://9to5mac.com/2025/07/13/macos-tahoe-26-all-the-new-features-in-messages/)).
  - **Reactions:** quick row of 5 on hover (Bluesky's DM set: heart, thumbs up, eyes, sad, laugh,
    then "more", [TechCrunch](https://techcrunch.com/2025/04/10/blueskys-latest-update-adds-chat-reactions-and-an-explore-page-similar-to-x)),
    pills under the bubble; your reaction pill = ink outline-free filled surface-3.
  - **Reply quote**, **forwarded** label, **edited** label, **pinned** glyph — all already exist
    in `MessageItem.tsx`; style them as one muted label-12 line, no icons except pin.
  - **Typing:** in DMs, a ghost bubble with three dots (opacity pulse, 1.2 s, no bounce); in
    groups, text in the header line "Asha and Rohan are typing…" (Apple added group typing
    indicators in macOS 26). Reduced motion: static "typing…".
  - **Receipts:** only under your **last** message: "Sent" → "Delivered" → "Seen 4:12" (text, not
    ticks; ticks are WhatsApp's identity). Groups: "Seen by 3" → hover lists names (WhatsApp's
    Message info shows delivered/read per member, [WhatsApp FAQ](https://faq.whatsapp.com/665923838265756)).
    Failed: red "Not sent · Retry" (the only red in chat).
  - **Day separators** centred label-12 muted; **"New messages" divider**: a single hairline with
    "New" label on the right where unread begins.
  - Jump-to-bottom pill with unread count when scrolled up (prompt-kit scroll-button,
    [registry](https://www.prompt-kit.com/c/registry.json)).
- **Composer:** file 05 spec. Plus: `↑` edits your last message; `/` opens quick objects (problem,
  lesson, GATE Q, code, poll); paste of code auto-detects and offers "Send as code".
- **Search:** field in the list searches people + messages; results grouped "People", "Messages"
  (with the hit highlighted and the chat name); clicking a message opens the chat **scrolled to
  that message** with a 1.5 s background highlight (Slack opens results in context). In-chat search
  (`⌘F`) shows "3 of 12" with up/down — scroll the list itself, never `scrollIntoView` (repo rule).
- **Requests** (non-friends): Apple's Unknown Senders pattern — the chat opens read-only with
  "Accept · Delete · Block" at the bottom; no read receipt is sent until accepted
  ([9to5Mac](https://9to5mac.com/2025/07/13/macos-tahoe-26-all-the-new-features-in-messages/)).
- **States:** empty list ("No chats yet. Start one." + compose button — one button, not two), no
  chat selected (right pane: nothing but a muted line "Select a chat" — not a second CTA),
  notifications blocked (one dismissible inline row at the top of the list: "Alerts are off in this
  browser. Turn on" — replaces the header pill), loading older messages (skeleton bubbles at top),
  offline (composer stays usable; messages queue with a clock glyph), blocked user (composer
  replaced by a one-line notice), left group.
- **Phone:** list full screen; open chat full screen with back; details as a full sheet; composer
  sticky above the keyboard (`interactive-widget=resizes-content`); swipe a bubble right to reply.

---

## 6. Quick chat side panel

**Now:** a separate panel (`QuickChat.tsx`, `quick.css`) with "Send this page".

**Target (shell C):** identical message and composer components as §5 (one implementation, two
containers). Header 48 px: back-to-list chevron · name · "Open in Messages" (icon) · close. List
mode shows the 8 most recent chats + search. **"Send this page"** becomes a chip **inside the
composer** (a preview card of the current page: title + path) that the user can remove before
sending — Raycast's composer treats attachments as chips in the composer
([Raycast 0.56](https://www.raycast.com/changelog/macos/0-56.md)). Panel docks (page reflows) on
≥1280, floats on 1024–1279, becomes a drawer on phone. Remembers open/closed and last chat.
Slack's docked huddle toolbar "wherever you navigate" is the persistence model
([U-M Slack](https://its.umich.edu/communication/collaboration/slack/update/u-m-slack-january-2026-new-feature-summary)).

---

## 7. Message pop-up alerts

**Now:** `MessageAlerts.tsx` cards with picture, name, text, quick reply, dismiss, soft chime.

**Target (shell D):** Sonner `toast.custom` (file 05) with this anatomy, 360 px: avatar 32 · name
(semibold) + "· group" muted · time · text 2 lines max · on hover/focus: inline reply field + "Open".
Rules from Live Activities / notification practice: stack max 3, newer on top, older compress;
**the same chat collapses into one card with a count** ("3 new messages") instead of three cards;
never show code in an alert (repo rule) — show "Sent code (C++, 24 lines)"; muted chats and the
open chat stay silent (already); auto-dismiss 6 s, paused on hover. Phone: top-centre, swipe up to
dismiss. Reduced motion: fade only. Sound: one soft tick, off by default after 10 pm local unless
the user chose otherwise (a "quiet hours" row in notification settings).

---

## 8. Friends

**Now (d_social_tab_friends):** four boxes (Friends, Incoming, Sent requests, Find people), two of
them empty boxes with the NG mark. On phone, "Find people" sits under a big empty box.

**Target (shell A, 880 px):** one list, not four boxes.
- Header: "Friends" + "12 · 4 online" + one ink button "Find people" (opens a dialog with search,
  suggestions "From your rooms / Same subjects" and QR "Add by code").
- Text tabs: **Friends · Requests (3) · Sent**. Requests show Accept (secondary) / Decline (ghost)
  on the row.
- Friend row: avatar with presence · name · one fact (current subject or "Solving: Two pointers")
  muted · right: Message, Call (icon buttons), `⋯` (unfriend, block). Online first, then
  alphabetical.
- Empty: "No friends yet. Find people you study with." + the Find people button (only once on the
  page).

---

## 9. Solve rooms

**Now (d_social_tab_rooms):** "Open solve rooms · member counts are live (in-memory)" — an
implementation detail shown to users; "New Room" (title case) and "Create the first room" — two
primary buttons.

**Target:** header "Rooms" + "3 open" + ink "New room". Rows: room name · problem linked (title +
platform glyph monochrome) · members as stacked 20 px avatars + count · "Started 12 min ago" ·
Join (secondary). Filters: All · Friends' rooms · My subjects. Empty: "No open rooms. Start one and
invite friends." Remove "(in-memory)". Below, a one-line link "Live study rooms with video → Live".

---

## 10. Community leaderboard

**Now (d_social_tab_leaderboard):** a yellow-bordered podium card with a crown emoji-style glyph,
a yellow "#1" and "0 XP" in yellow; a table where the crown appears again; tabs XP / Solved /
Streak with a flame icon. This is the most "game" screen in the area and breaks: no glows, no
colour-per-item, no emoji icons, colour only for state.

**Target:** a plain ranked table, Strava/Garmin-style restraint.
- Header: "Leaderboard" + "This week" period select (This week · This month · All time) + scope
  segmented (Everyone · Friends · My college if available).
- Metric tabs: Solved · Lessons done · Streak — XP only if the owner keeps XP (the context file
  calls for "progress shown as facts, not rewards").
- Table: rank (tabular, muted; top 3 in primary ink, no gold/silver/bronze), person (avatar 28 +
  name + handle muted), metric (right-aligned tabular), change vs last week ("+2" muted text, ▲▼
  glyphs only in muted ink). **Your row pinned** at the bottom when you are off-screen, with
  surface-2 fill.
- No podium card, no crown, no yellow border. Empty/one-person state: "Only you so far this week."

---

## 11. AI panel (Guru), tutor behaviour, hint ladder, Leak Guard, citations

**Now (d/l/p_overlay_ai):** floating box titled "NexoraGuru AI" with a sparkle tile, a mono
"Viewing: Hub" chip, +, dock, minimise, close; centred sparkle tile + "How can I help?"; three
boxed suggestion rows with chat icons; a framed textarea with a blue glow ring; a separate send
tile; a footer of keyboard hints ("↵ send · ⌘ J toggles · Esc minimises · AI can be wrong"). On
phone it is a sheet with the same parts. A second floating sparkle button sits at the bottom-right
of every page and overlaps content (p_social_tab_friends shows it covering "Search people").

**Target — two surfaces, one engine:**

**11.1 Guru in the page (primary, for problems, GATE questions, lessons).** Following Khanmigo's
fix (built into the exercise, appears after a wrong answer) and Gemini Guided Learning:
- Under the question / editor: a **"Stuck?" strip**: `Hint 1 of 6` with a 6-segment meter
  (segments filled in ink as hints are used), a "Next hint" button, and "Ask Guru" (opens 11.2 with
  the question attached). Hints appear **inline under the strip** as plain prose blocks with the
  rung label ("Hint 3 · Pick the data structure").
- **After a wrong submit / wrong answer**, the strip opens itself once with "Want to find the
  mistake together?" (Khanmigo appears automatically after a wrong answer,
  [KQED](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either)).
- In the exam console: the strip is **absent** (Guru gives no hints in a test); the AI panel
  shows a locked state "Guru is off during the test" (already `examActive` with Lock icon).

**11.2 Guru panel (side panel, shell C):**
- Header 48 px: "Guru" (no "NexoraGuru AI", no sparkle tile) · context chip as plain text
  "On: Two Sum · Hint 2 of 6" (sentence case, interface face, not mono) with a toggle to stop
  sharing the page · new chat · close. Drop "dock"/"float" toggle into `⋯`.
- Empty state: one line "Ask about this page, or anything you're learning." + 3 suggestions as
  **plain text rows** (no boxes, no icons) chosen from the page context (already `chipsFor`).
- Messages: user = right-aligned surface-2 bubble; Guru = full-width prose. Thinking: shimmer text
  "Thinking…" (prompt-kit `text-shimmer`/`loader`) → collapsible "Reasoning" only if shown.
- **Hint replies** carry a rung label at the top ("Hint 3 of 6") and end with two quiet buttons:
  "Next hint" · "I've got it".
- **Leak Guard refusal (designed state):** a normal Guru message, no red, no warning icon:
  "I won't give the option letter while it's unsolved. Here's the next step instead:" + hint text
  + "Next hint". If the guard fired mid-stream, the partial text is **replaced**, not appended
  (PatternFly's guardrail guidance as summarised by the search; [AntiPattern](https://antipattern.vercel.app/patterns/no-refusal-state);
  [LogRocket](https://blog.logrocket.com/ux-design/designing-ai-rejections/)). Off-topic and
  live-exam rules get the same shape with one alternative action.
- **Citations to lessons (three layers, Perplexity/Shape of AI):**
  1. Inline: a small chip after the sentence with the **lesson name** ("Binary search · Invariants"),
     not a domain; `+1` when two lessons back it.
  2. Hover/tap card: lesson title, the section heading, a 2-line quote of the passage, "Open at this
     section" (deep link to `/courses/<id>/<lesson>#heading` via `subjectHref`).
  3. Footer row under the answer: "From 3 lessons" with stacked subject glyphs → opens a list in the
     panel.
  If Guru answered **without** a lesson source, say so: a muted line "Not from a NexoraGuru lesson"
  ("make broken or missing citations explicit", [Shape of AI](https://shapeof.ai/patterns/citations)).
  Answers from the verified solution are labelled "From the verified solution" (repo rule: Guru
  answers from the solution when models fail).
- Message actions under Guru replies on hover: copy, retry, helpful/not helpful (prompt-kit
  `feedback-bar`); not-helpful opens chips "Wrong", "Too long", "Gave away the answer", "Didn't
  help" (Perplexity's feedback chips, [teardown](https://ai-design-patterns.pages.dev/teardowns/perplexity/citations)).
- Composer: one rounded field, attach (image/code), mic, send (ink circle). Footer hint row
  removed; shortcuts live in the tooltip and ⌘K. "AI can be wrong" → one muted line **only in the
  empty state**.
- **Remove the floating sparkle button** on desktop (the top bar already has the AI icon and ⌘J);
  on phone, Guru is reached from the top bar and from the in-page strip. Zoom moved AI from global
  nav into each surface "for more focused responses" (file 05) — same direction.
- States: unavailable (all free providers down: "Guru is resting. Try again in a few minutes." +
  the solution-based fallback where it exists), rate-limited (daily share used: "You've used
  today's Guru time. It resets at midnight."), on-device mode (a muted "On this device" label in
  the header when `voice/brain` runs locally), page not shared, exam lock.

---

## 12. Voice mic and listening states (top bar, Alt+M)

**Now:** `VoiceButton.tsx` has 12 phases (idle, listening, done, scene, code, thinking, guru,
choose, confirm, check, miss, error) shown in a "Pill" under the top bar with a dot and label.

**Target — one pill, four visual states, the rest are content of the same pill:**

| Phase | Mic button | Pill under the top bar (360 px, solid surface-3, elev-2) |
|---|---|---|
| idle | 32 px ghost mic | hidden |
| listening | button morphs into a 96 px pill: 5 level bars in ink + stop square | live transcript in primary ink, last word fading in; "Listening…" placeholder |
| thinking / guru thinking | bars freeze to a slow 2-bar shimmer (opacity) | "You said: …" + "Working…" shimmer (latency made intentional, like Lily's ponder, [Rive](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)) |
| done / scene / code | back to mic | result line ("Went to question 12", "Swapped at step 4") + Undo when reversible; auto-hide 3 s — **the result is the success state** (Wispr: pasted text is success) |
| guru | back to mic | Guru's spoken answer as text with "Hint 2" label; speaking shows 5 bars on the pill's left |
| choose / check | back to mic | 2–3 options as rows with number keys `1 2 3`; "Which one?" |
| confirm | back to mic | "Submit your code?" + "Yes, submit" (ink) / "Cancel" — spoken "yes" works |
| miss | back to mic | "Didn't catch a command." + "Ask Guru instead" |
| error | mic with a small slash | plain text: "Microphone is blocked. Allow it in the address bar." / "No speech heard." + "Try again" |

- Gemini's 2026 pattern — voice inside the same container as typing, waveform as background,
  interrupt by voice — applies to the **Guru panel**: when the mic is used inside the panel, the
  composer itself becomes the listening pill ([9to5Google](https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/)).
- Level bars: 5 bars, 2 px wide, 3 px gap, heights from the real input level, 30 fps, ink colour;
  no rainbow, no glow (Siri's edge glow is Apple's own identity and is a rainbow — don't copy,
  [9to5Mac](https://9to5mac.com/2024/11/03/new-apple-intelligence-siri-looks-different-works-the-same/)).
  ElevenLabs UI's Bar Visualizer / Voice Button / Live Waveform are the closest MIT code
  (docs index via search: [ui.elevenlabs.io/docs/components](https://ui.elevenlabs.io/docs/components);
  the component pages rate-limited direct reads, so props were not verified).
- Sounds: one soft "on" tick and one "off" tick (Wispr uses a start sound per a secondary reference,
  [Wispr UX ref](https://cdn.jsdelivr.net/npm/@agent-native/core@0.124.6/corpus/templates/clips/desktop/design-refs/wispr-ux.md)); off when the device is muted.
- Reduced motion: no bars, a static dot + "Listening".
- Exam console mic (`layer="top"`): same pill, but the result line uses the exam's answer language
  ("Option B selected", "Answer set to −2.5") and never shows Guru phases.

---

## 13. Voice teacher (avatar) and Teacher studio (`/teacher`)

**Now:** the teacher is off (`TEACHER_LIVE = false`); `/teacher` redirects to Settings. Seven
RocketBox GLB teachers ship (`client/public/teachers/*.glb`, MIT).

**Target, when it returns:**
- **Default presence = no face** (file 05) — the voice pill + word-by-word captions on the lesson.
- **Face mode = a call tile, not a mascot:** 240×300 tile (phone 120×150), dark stage both themes,
  12 px radius, name label "Priya · Teacher" on a 35% scrim, neutral studio lighting, waist-up
  framing, camera at eye height. Docked bottom-right above the composer; draggable to the four
  corners; minimise to a 48 px circle with the speaking bars.
- **Behaviour carries realism** (Lily): listening = slight lean-in + eyes on camera; thinking =
  head tilt/look-away for ≥400 ms (hides latency); speaking = visemes from HeadTTS (exact, repo
  rule); idle = randomised micro-motion (blinks 2–6 s, breathing, 8+ variations so no loop is
  visible); never gestures that point at UI that isn't there.
- **Never shown while the visemes are approximate** — fall back to the pill. The meta-analysis in
  file 05 plus VTutor's stylisation argument ([arXiv 2505.06676](https://arxiv.org/html/2505.06676v1))
  and HeyGen reviews noting lip-sync drops in non-English ([DEV comparison](https://dev.to/techfind777/heygen-vs-synthesia-ai-video-maker-comparison-2026-32l4))
  matter here because our users speak Hindi/Hinglish.
- HeyGen LiveAvatar / Synthesia are **paid** and send audio out; not an option under the free rule
  ([HeyGen LiveAvatar](https://www.heygen.com/blog/liveavatar-by-heygen)).
- **Teacher studio (`/teacher`, staff/teacher-settings page):** shell A, 880 px, three sections as
  one scrolling settings page: *Teacher* (7 portrait tiles 120×150 in a grid, selected = 2 px ink
  ring; name + voice sample "Play"), *Voice* (voice select, speed slider 0.8–1.3×, language
  English / Hindi / Hinglish segmented, "Test: say a sentence"), *Behaviour* (talkativeness
  segmented Quiet · Normal · Chatty, "Show my face" toggle, captions toggle). A live preview tile on
  the right (sticky) where the chosen teacher speaks the test sentence with captions. Licences
  footer: "Characters: Microsoft RocketBox (MIT)".

---

## 14. Incoming-call card

**Now:** `CallRinger.tsx` — a card with avatar, name, "Voice call/Video call", Accept/Decline,
ringtone, 45 s timeout.

**Target (shell D, top-right, 360 px):** avatar 48 · name heading-16 · "Video call" / "Invites you
to *Room*" muted · two buttons: **Decline** (round 40 px, red fill, phone-down glyph) and **Accept**
(round 40 px, success green, phone glyph; video glyph for video); a third quiet option under `⌄`:
"Accept with audio only" and "Decline with message…" (preset replies "Can't talk, text me",
"Calling back in 10 min") — the two options Apple's FaceTime banner offers next to Accept/Decline
([Apple FaceTime guide](https://support.apple.com/en-la/guide/facetime/fctm84b4b9d0/5.0/mac/12.0)).
A thin 45 s countdown line along the bottom edge (ink at 30%, linear; static under reduced
motion). `role="alertdialog"` (already), focus moves to Accept, `Enter` accepts, `Esc` declines.
Ring sound respects the device mute and a "Do not disturb" toggle in the account menu. When the tab
is hidden, the Web Push notification carries the same two actions. Missed → a Priority inbox row
"Missed video call from Asha · Call back". Phone: full-width card at the top; whole-screen ring
only inside the installed app.

## 15. Ongoing-call bar

**Now:** `OngoingCall.tsx` — a slim bar on every page with room, time, mute, "Back to call", hang up.

**Target (Live Activities rules):** a **pill in the top bar's centre slot** (not a full-width strip
that pushes the page), 32 px tall: green 6 px dot (only colour) · room name (medium weight,
truncate 20 ch) · elapsed time tabular with numeric transition · mute toggle (the **one** control,
HIG: "prefer limiting it to a single element") · click anywhere else = return to the call at the
exact view. Hang-up lives in the expanded state: hover/long-press expands the pill into a 320 px
card (people avatars ×4, who is speaking with level bars, mute, camera, "Return", red "Leave").
The pill disappears **immediately** when the call ends ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities.md)).
A screen-share in progress adds a "Sharing" label in the pill (privacy: Live Activities HIG
"avoid displaying sensitive information" → never show the shared window's title). Phone: the pill
sits under the top bar, full-width 36 px; the expanded card is a bottom sheet. Slack's docked huddle
toolbar shows this is the expected model ([U-M Slack](https://its.umich.edu/communication/collaboration/slack/update/u-m-slack-january-2026-new-feature-summary)).

---

## 16. ⌘K command palette

**Now (d/p_overlay_palette):** solid-looking but heavy: a frosted dimmed page behind; a long flat
list of "Actions" (Jump to GATE Daily, Open the Courses map, Jump to Profile, Surprise me, Switch to
light mode, Change style or theme…, View my profile, Change my avatar, Keyboard shortcuts, Log out,
Ask NexoraGuru AI) — ~12 items before the first real search; "Jump to Profile" and "View my
profile" duplicate; "Log out" sits among daily actions; right-side category labels repeat
("Appearance", "Appearance"); a keyboard legend footer. Phone shows the same list squeezed with a
truncated placeholder.

**Target (Superhuman rules + Linear teaching shortcuts):**
- Centre at 20vh, 640 px, max height 60vh, solid surface-3, elev-2, page overlay 40%/20% with
  **no blur**. Placeholder: "Search or type a command" (short — today's is truncated on phone).
- **Empty state = Recent + Suggested for this page, max 8 rows**, then a cut-off 9th row to signal
  more (Superhuman: "show about five results and cut off the last one",
  [Superhuman](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)). Groups:
  *Recent* (last 3 places/actions) · *On this page* (the page's `useVoiceAction` actions, e.g.
  "Run code", "Next question") · *Go to* (4 most used). Everything else only on typing.
- While typing: groups **Pages, Lessons, Problems, GATE questions, People, Actions** (≤ 5 each,
  "Show all 23" row per group); fuzzy + **aliases** shown as "Switch to light mode (theme)" when an
  alias matched (Superhuman); group order by score.
- Row: 16 px muted icon · verb-first label ("Open Courses map", "Start a solve room") · right:
  shortcut `Kbd` (teaches it, Linear) — remove the category text on the right; the group header
  says it.
- **Nested pages** with breadcrumb chip in the input: "Theme ›" → Light / Dark / tones;
  "Ask Guru ›" turns the input into a Guru prompt and answers in the palette (Raycast Quick AI got
  a real composer with attachments in 2026, [Raycast 0.56](https://www.raycast.com/changelog/macos/0-56.md)).
  Backspace on empty input pops a level.
- Dangerous/rare actions (Log out, delete) only appear when typed, with a confirm row.
- Footer: removed; `?` opens the shortcut sheet; hint text lives in the placeholder tooltip.
- Phone: full-height sheet from the top, input autofocus, results as 48 px rows, voice mic in the
  input (the palette already reads the voice registry).
- Speed: open in < 50 ms (Superhuman's target in file 05), no enter animation from keyboard
  (Emil's rule in file 05).

## 17. Share sheet

**Now:** `ShareSheet.tsx` — WhatsApp first, Telegram, email, native share, copy, QR.

**Target:** keep the order (it is the right order for India), restyle:
- On phones with `navigator.share`, the **first tap opens the OS sheet directly** (one button;
  Google saw ~20% more shares with Web Share, [web.dev](https://web.dev/articles/web-apps/share)).
  Our own sheet is the desktop / fallback.
- Desktop popover 340 px: top = link preview row (title, domain path, 40 px thumbnail of the
  object) · **"Copy link"** as the primary row with the URL in a read-only field and a Copy button
  that turns into "Copied" for 1.5 s · a row of 4 round 40 px targets with monochrome glyphs and
  labels under: WhatsApp, Telegram, Email, QR (brand glyphs in ink, never brand colours, file 05
  rule) · for rooms/calls: "Invite friends" opens the friend picker (rings online friends —
  `Invite.tsx`). QR: 200 px black-on-white square in both themes with the title under it and
  "Download".
- Message text editable before sharing (one-line field prefilled).

---

## 18. Bookmarks (`/bookmarks`) — becomes "Saved"

**Now (d_bookmarks):** problems only; a frosted filter bar with a search line and three big
dropdowns; a big empty box with NG mark and "Browse problems". Saved posts are elsewhere (Feed →
Saved); saved GATE questions live in GATE (PYQs "saved" shortcut, Notebook). Three places for one
idea.

**Target:** one **Saved** page (Slack "Later", GitHub "Saved"):
- Header "Saved" + count. Text tabs: **All · Problems · GATE questions · Lessons · Posts ·
  Messages** (tabs with 0 items hidden). Search field + one "Sort" menu (Recently saved · Oldest ·
  Not solved first); platform and status become **filter chips inside the Problems tab only**,
  not three always-visible dropdowns.
- Row: kind icon (quiet) · title · one fact ("Codeforces · 1400 · Unsolved" / "GATE 2024 · Q12 ·
  Wrong last time" / "Lesson · 12 min left") · right on hover: "Remind me" (snooze-style picker,
  returns it to the Priority inbox at that time, Linear reminders) and Remove.
- Empty (per tab): "Nothing saved yet. Use the bookmark on any problem, question or lesson." No
  button, or one secondary link to the most likely place.
- GATE's own saved views stay as **filters onto the same data** (no second storage).

---

## 19. AI lab (`/ai-lab`, staff, engine preview)

**Now (d_ai-lab):** a back button tile, eyebrow "AI courses · engine preview", "3D lab" title, a
paragraph, then **a wall of 11 inline text links** wrapping over two lines (a table of contents),
a hairline, then long-form sections with a 3-D stage card whose matrix labels are small boxed
chips in mono. The floating Dock and AI button cover the stage.

**Target (shell A, reading layout — this is a gallery of lessons-in-progress):**
- Header: "AI lab" + "Staff preview" muted label (not an eyebrow); BackButton (no props) only in
  the top bar breadcrumb, not as a separate tile.
- Contents: left **sticky "On this page" list** (the reader's right panel pattern, `reader.css`)
  instead of the wrapped link wall; on phone it is a "Contents" select at the top.
- Each scene section: heading-20, one paragraph max 640 px, then the stage **breaking out to
  `--nr-wide`** (reader rule), dark stage in both themes is acceptable for 3-D (media convention,
  file 05), controls under the stage in one toolbar row (play/step/reset, speed, "drag to turn"
  hint text once). Labels on the stage use the interface face, sentence case, no boxed chips —
  matrix names as plain text above the cells.
- Dock and floating AI hidden on this page (reading pages already hide the Dock, `isReaderRoute`;
  add `/ai-lab`).

---

## 20. What stays, what goes (checklist for the build agent)

Goes: profile card in the Community rail · mono eyebrows ("Community") · per-page subtitle
sentences · empty-state boxes with the NG mark · lavender primary buttons inside Community (ink
for the one primary; accent only for current item) · "Connected — updates arrive live" box ·
"(in-memory)" copy · podium card, crown, yellow borders, flame icons · floating AI button ·
duplicate CTAs (New / New message; New Room / Create the first room) · "Notifications blocked"
header pill · ⌘K action wall and its footer legend · three-dropdown filter bar on Bookmarks · the
AI panel's sparkle tiles, glow focus ring and keyboard-legend footer · "NexoraGuru AI" name (it is
"Guru").

Stays (and gets the new skin): every chat feature in `MessageItem.tsx` (reply, edit, react, pin,
forward, hidden code, polls, cards) · quick chat with "Send this page" · message alerts with quick
reply · ShareSheet order · CallRinger 45 s · OngoingCall · the voice phase machine · Guru's ladder
and Leak Guard · the palette's voice-registry source · RocketBox teachers.

New: inbox triage (read / snooze / clear, Priority tab, grouping, per-type settings) · details
panel in chats · Drafts list · Requests read-only gate · in-page "Stuck?" hint strip · lesson
citations (three layers) · designed refusal state · ⌘K Recent/On-this-page/nested pages · one
Saved page · Detailed/Dense density switch.

---

## Sources (all read 2026-12-16)

Inbox and notifications: [Linear Inbox docs](https://linear.app/docs/inbox) ·
[Linear Priority inbox](https://linear.app/changelog/2026-09-03-priority-inbox) ·
[Linear snooze](https://linear.app/changelog/2021-06-17-inbox-snooze-and-easier-issue-merge) ·
[Linear invisible details](https://linear.app/now/invisible-details) ·
[Slack new Activity view](https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack) ·
[Slack Activity](https://slack.com/help/articles/19693583638803-Triage-notifications-in-the-Activity-tab) ·
[Slack Activity legacy](https://slack.com/intl/en-ie/help/articles/45573197224467-Triage-notifications-from-the-Activity-tab--legacy-) ·
[GitHub inbox](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox) ·
[GitHub ships log](https://maintainermonth.github.com/ships) ·
[Superhuman split inbox](https://blog.superhuman.com/how-to-split-your-inbox-in-superhuman/) ·
[Bluesky notification controls](https://bsky.social/about/blog/07-02-2025-more-notification-control)

Messaging: [9to5Mac Messages in Tahoe](https://9to5mac.com/2025/07/13/macos-tahoe-26-all-the-new-features-in-messages/) ·
[MacStories Tahoe review](https://www.macstories.net/stories/macos-26-tahoe-the-macstories-review/4) ·
[Apple newsroom Tahoe](https://www.apple.com/ph/newsroom/2025/06/macos-tahoe-26-makes-the-mac-more-capable-productive-and-intelligent-than-ever) ·
[9to5Mac iOS 26 group chat features](https://9to5mac.com/2025/12/01/ios-26s-messages-app-adds-five-great-new-group-chat-features/) ·
[WhatsApp chat lists 2026](https://9to5mac.com/2026/06/03/whatsapps-revamped-chat-lists-interface-rolling-out-on-ios/) ·
[WhatsApp macOS filters](https://dataconomy.com/2025/08/28/whatsapp-25-22-79-launches-chat-filtering-on-macos) ·
[WhatsApp custom lists](https://blog.whatsapp.com/focus-on-what-matters-with-custom-lists) ·
[WhatsApp bubbles 2026](https://www.macrumors.com/2026/07/28/whatsapp-redesigned-message-bubbles-ios/) ·
[WhatsApp check marks FAQ](https://faq.whatsapp.com/665923838265756) ·
[Telegram new design + AI summaries](https://telegram.org/blog/new-design-ai-summaries) ·
[Telegram Liquid Glass iOS](https://9to5mac.com/2025/10/13/telegram-adopts-a-liquid-glass-like-design-no-ios-26-required/) ·
[Telegram Android redesign](https://9to5google.com/2026/02/07/telegram-for-android-redesign-goes-all-in-on-liquid-glass-rolling-out-now/) ·
[Telegram code highlighting beta](https://t.me/s/betainfoen/1477) ·
[Bluesky DM reactions + Explore](https://techcrunch.com/2025/04/10/blueskys-latest-update-adds-chat-reactions-and-an-explore-page-similar-to-x)

Calls: [Slack huddles help](https://slack.com/help/articles/4402059015315-Use-huddles-in-Slack) ·
[Slack huddles video design](https://engineering.salesforce.com/iterating-towards-perfection-designing-slack-huddles-new-video-experience/) ·
[U-M Slack Jan 2026](https://its.umich.edu/communication/collaboration/slack/update/u-m-slack-january-2026-new-feature-summary) ·
[Discord Q1 2025 release](https://discord.com/blog/player-release-q12025) ·
[Apple FaceTime guide](https://support.apple.com/en-la/guide/facetime/fctm84b4b9d0/5.0/mac/12.0) ·
[Apple HIG Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities.md)

Social feed: [Threads web 2025](https://about.fb.com/news/2025/04/new-features-threads-web-experience/) ·
[Threads web 2026 (TNW)](https://thenextweb.com/news/threads-website-redesign-direct-messages-desktop) ·
[Mastodon 5.0](https://techcrunch.com/2026/12/02/mastodon-redesigns-its-app-putting-custom-feeds-in-the-spotlight/) ·
[Bluesky top replies](https://heise.de/-10184254) · [Bluesky show more/less](https://www.gigazine.net/gsc_news/en/20250904-bluesky-posting-simpler) ·
[Substack Notes drafts](https://on.substack.com/p/new-on-substack-draft-notes-hide) ·
[X private likes study](https://arxiv.org/html/2601.11140v1) ·
[Are.na founders](https://www.artforum.com/columns/the-founders-of-are-na-talk-about-the-history-of-their-online-platform-239620/) ·
[Are.na critique](https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/) ·
[Read.cv overview (Hack Design)](https://www.hackdesign.org/toolkit/read-cv/)

AI tutor and citations: [Khan Academy, building tutoring tools](https://blog.khanacademy.org/how-we-built-ai-tutoring-tools) ·
[KQED on Khanmigo usage](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either) ·
[Hechinger on Khanmigo](https://hechingerreport.org/proof-points-khanmigo-math-ai-tutor/) ·
[ChatGPT Study mode](https://openai.com/index/chatgpt-study-mode/) ·
[Edutopia review](https://www.edutopia.org/article/putting-chatgpts-study-mode-through-its-paces/) ·
[Claude learning modes](https://www.tomsguide.com/ai/claudes-new-learning-modes-take-on-chatgpts-study-mode-heres-what-they-do) ·
[Gemini Guided Learning](https://blog.google/outreach-initiatives/education/guided-learning/) ·
[Perplexity citations teardown](https://ai-design-patterns.pages.dev/teardowns/perplexity/citations) ·
[Shape of AI citations](https://shapeof.ai/patterns/citations) ·
[AntiPattern no-refusal-state](https://antipattern.vercel.app/patterns/no-refusal-state) ·
[LogRocket AI rejections](https://blog.logrocket.com/ux-design/designing-ai-rejections/) ·
[arXiv 2506.00195 refusal styles](https://arxiv.org/html/2506.00195v1) ·
[prompt-kit registry](https://www.prompt-kit.com/c/registry.json) ·
[claude.ai new look](https://support.claude.com/en/articles/18694317-get-started-with-the-new-look-in-claude) ·
[Raycast 0.56 Quick AI](https://www.raycast.com/changelog/macos/0-56.md)

Voice and avatar: [Gemini Live type+talk](https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/) ·
[Gemini Live floating](https://9to5google.com/2026/02/28/gemini-live-floating-redesign/) ·
[ChatGPT voice inline](https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/) ·
[MacRumors ChatGPT voice](https://www.macrumors.com/2025/11/26/chatgpt-voice-mode-update-seamless-chat/) ·
[GPT-Live](https://openai.com/index/introducing-gpt-live) ·
[Siri edge glow](https://9to5mac.com/2024/11/03/new-apple-intelligence-siri-looks-different-works-the-same/) ·
[Siri iOS 27](https://www.macrumors.com/2026/05/12/ios-27-siri-redesign) ·
[Wispr Flow bar](https://docs.wisprflow.ai/faqs/curious-questions) ·
[Wispr dock](https://docs.wisprflow.ai/articles/1790396454-move-and-dock-the-flow-bar-on-desktop) ·
[Wispr design post](https://wisprflow.ai/post/designing-a-natural-and-useful-voice-interface) ·
[Wispr UX reference (secondary)](https://cdn.jsdelivr.net/npm/@agent-native/core@0.124.6/corpus/templates/clips/desktop/design-refs/wispr-ux.md) ·
[ElevenLabs UI blog](https://elevenlabs.io/blog/elevenlabs-ui) · [ElevenLabs UI components index](https://ui.elevenlabs.io/docs/components) ·
[Duolingo Lily on Rive](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life) ·
[Duolingo video call](https://blog.duolingo.com/video-call) · [Duolingo AI behind calls](https://blog.duolingo.com/ai-and-video-call) ·
[VTutor](https://arxiv.org/html/2505.06676v1) · [TalkingHead](https://github.com/met4citizen/TalkingHead) ·
[HeyGen LiveAvatar](https://www.heygen.com/blog/liveavatar-by-heygen) ·
[HeyGen vs Synthesia (DEV)](https://dev.to/techfind777/heygen-vs-synthesia-ai-video-maker-comparison-2026-32l4) ·
[G2 hands-on](https://learn.g2.com/synthesia-vs-heygen)

Palette and share: [Superhuman command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/) ·
[Mobbin glossary](https://mobbin.com/glossary/command-palette.md) ·
[web.dev Web Share pattern](https://web.dev/articles/web-apps/share) ·
[webcare-webshare](https://github.com/zachleat/webcare-webshare)
