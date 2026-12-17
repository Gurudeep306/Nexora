# 05 — Community, Messages, Live, Video explanations, Handwriting, AI/Voice, Settings, Admin, and every control

Research for the final NexoraGuru redesign (two themes: black and white). Written 2026-12-16.
Scope: every surface in the brief that is not the shell, home, learn or GATE. All claims cite a URL.
Licences were checked against the repository LICENSE file (raw.githubusercontent.com) or the npm
registry `license` field on the date above. Versions are the npm `latest` on that date.

---

## 0. What the research says, in ten lines (read this first)

1. **Every premium product moved the same way in 2024–2026: less chrome, dimmer navigation, fewer
   and smaller icons, fewer separators, one accent.** Linear's 2026 refresh made the sidebar "a few
   notches dimmer", "reduced icon usage, scaled icons down, removed coloured team icon backgrounds",
   and used "fewer separators … softened contrast" ([Linear, behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh);
   [changelog 2026-03-12](https://linear.app/changelog/2026-03-12-ui-refresh)). Zoom's Dec 2025 redesign:
   "show less by default", a short pinnable toolbar, everything else under More ([Zoom blog](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/)).
   Slack 2023: dedicated views (Home, DMs, Activity, Later) + one "+" create button ([Slack blog](https://slack.com/blog/productivity/a-redesigned-slack-built-for-focus)).
2. **Black is not #000 and white is not #FFF for surfaces.** Superhuman uses no pure black or white
   in dark themes, five greys for depth (nearer = lighter), white text at ~90% opacity to cut
   halation ([Superhuman](https://blog.superhuman.com/how-to-design-delightful-dark-themes/)).
   Linear moved its default from "cool, blue-ish" to "warmer, less saturated gray"
   ([Linear](https://linear.app/now/behind-the-latest-design-refresh)). Discord ships both "Dark"
   and a true-black "Onyx" for OLED ([Discord](https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing)).
3. **Theme from three inputs, generated in a perceptual colour space.** Linear went from 98
   hand-set variables per theme to three (base, accent, contrast) generated in LCH
   ([Linear, how we redesigned](https://linear.app/now/how-we-redesigned-the-linear-ui)).
4. **A 10-step scale with fixed meanings** (Vercel Geist: 100 bg, 200 hover bg, 300 active bg,
   400 border, 500 hover border, 600 active border, 700 high-contrast bg, 800 its hover, 900
   secondary text, 1000 primary text) ([Geist colours](https://vercel.com/geist/colors.md)). Radix
   Colors (already in the repo) has the same 12-step contract.
5. **Two radius families only:** 6 px for small/flat things, 12 px for raised/floating things,
   16 px for full-screen (Geist materials: base/small 6, medium/large 12, tooltip 6, menu 12,
   modal 12, fullscreen 16) ([Geist materials](https://vercel.com/geist/materials)).
6. **Voice is no longer a separate orb screen.** ChatGPT moved voice into the chat itself
   (Nov 2025): answers stream as text while you talk, you scroll back, images appear inline;
   the orb screen became an opt-in "Separate mode" ([TechCrunch](https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/)).
   Gemini Live condensed its waveform into "a tiny pill" ([Android Central](https://www.androidcentral.com/apps-software/ai/i-barely-use-chatbot-after-trying-new-gemini-live)).
7. **Avatars: realistic-looking but imperfectly animated faces trigger the uncanny valley**; trust
   comes from behaviour quality more than visual realism ([Frontiers meta-analysis, PMC12709275](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12709275/)).
   A voice-only tutor showed no definitive learning disadvantage vs embodied agents
   ([arXiv 2310.17300](https://arxiv.org/pdf/2310.17300.pdf)).
8. **Glass only on the control layer over media**, never on content (Apple HIG Materials). Over
   bright video add a 35% dark dimming layer ([Apple HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md)).
9. **Motion: under 300 ms, transform/opacity only, never animate keyboard-triggered actions,
   interruptible CSS transitions** ([Emil Kowalski](https://emilkowal.ski/ui/great-animations);
   [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines); Base UI recommends
   transitions with `data-starting-style`/`data-ending-style` because they reverse mid-way
   ([Base UI animation](https://base-ui.com/react/handbook/animation))).
10. **One icon family.** The client today imports five icon packages (lucide-react in 251 files,
    @tabler 5, @heroicons 1, @remixicon 1, iconoir 1) and ~45 font packages (measured in
    `client/package.json` and `client/src`). Mixed stroke weights and shapes are one of the most
    visible causes of the "childish/assembled" feel. Pick one set, one stroke, two sizes (§7).

### Where this research disagrees with current rules in AGENTS.md (owner must decide)

- AGENTS.md asks for **box "materials"** (frost, sand, marble, linen, blueprint dots… SVG
  turbulence textures) on every box, and **FeatureFx** (sprinkles, meteors, border trail) on one
  box per page, a **shine border** while typing, `ui-neon` status boxes. None of the 2024–2026
  premium references above use textures or particles inside product UI; their direction is the
  opposite (fewer effects, flatter, dimmer chrome). Recommendation: for the "final" redesign keep
  **one** flat surface material per mode (optionally a very faint noise ≤2% for the black theme
  only), and retire meteors/sprinkles/particles/neon/shine/border-beam from app surfaces
  (`client/src/components/sc/{meteors,particles,shine-border,border-beam,border-trail}.tsx`).
  Keep them only if the owner explicitly wants them after seeing a side-by-side.
- AGENTS.md's dark default is **"Indigo night" (slate blended toward indigo)**. The brief now asks
  for black/white. Recommendation: dark = neutral near-black (Radix `gray`/`mauve`-like, hue
  shift ≤ 2–3 LCH chroma), light = neutral near-white; colour lives only in the one accent and
  state colours.
- AGENTS.md lists **coss ui** as a source; its code is **MIT** at github.com/cosscom/ui
  (LICENSE "Copyright (c) 2025 coss.com and Origin UI", checked raw). Note the separate
  `cosscom/coss` monorepo was reported by mirrors as AGPLv3 outside `apps/origin`/`apps/ui`
  ([DeepWiki summary via search](https://deepwiki.com/cosscom/coss)); copy from **cosscom/ui only**.
- **vaul is unmaintained** ("This repo is unmaintained", [README](https://github.com/emilkowalski/vaul)).
  Base UI 1.9 now ships a **Drawer** with swipe-to-dismiss, snap points and nested drawers
  ([Base UI Drawer](https://base-ui.com/react/components/drawer)). Migrate `vaul` → Base UI Drawer.

---

## 1. Community and Messages

### 1.1 What the references do

| Reference | Pattern worth taking | Source |
|---|---|---|
| Slack 2023 redesign | Separate views: Home, **DMs**, **Activity** (mentions, threads, reactions in one place), **Later** (saved with reminder), More; one "+" create button; search result opens in context | [Slack blog](https://slack.com/blog/productivity/a-redesigned-slack-built-for-focus), [Slack help](https://slack.com/intl/en-au/help/articles/16764236868755-An-overview-of-Slacks-new-design), [TechCrunch](https://techcrunch.com/2023/08/09/slack-gets-interface-makeover-with-a-more-unified-approach-including-dedicated-dms/amp/) |
| Discord 2025 | **"People are circles, things are squircles"** (avatars round; servers, apps, rooms rounded-square). Chat bar decluttered: Threads/Apps moved into "+" menu, long-press "+" for any action. Four bases incl. true black Onyx; contrast & saturation sliders in Accessibility | [Discord blog](https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing) |
| Discord user backlash | Smaller elements, oversized call profile cards, "density not granular enough" — warns: keep tap targets, offer compact/comfortable | [Discord community](https://support.discord.com/hc/da/community/posts/30927125237655-March-2025-Visual-Update) |
| Linear comments | Flat (no bubbles), threaded replies (Shift+R), reactions, Enter vs ⌘Enter send preference, AI summary of long threads | [threaded comments](https://linear.app/changelog/2023-02-09-threaded-comments), [UI refresh](https://linear.app/changelog/2026-03-12-ui-refresh), [summaries](https://linear.app/changelog/2025-10-02-issue-discussion-summaries) |
| Telegram / iMessage-style bubbles | Tail only on the **last** bubble of a run; group by sender within a time window (5 min common); time + status tucked inside the bubble's bottom corner | [iOS-style tails](https://dev.to/nickparsons/android-chat-bubbles-building-ios-style-chat-in-android-4dd6), [MUI X Chat appearance](https://mui.com/x/react-chat/display/message-appearance/), [Telegram iOS walkthrough](https://openaphid.github.io/2020-06-22-source-code-walkthrough-of-telegram-ios-part-6/) |
| Superhuman | Keyboard-first, ⌘K, 50 ms target (vs Gmail's 100 ms) | [Superhuman dark themes](https://blog.superhuman.com/how-to-design-delightful-dark-themes/), [Intercom on ⌘K pattern](https://www.intercom.com/blog/design-pattern-new-disruption) |
| Are.na | Restraint as the brand: no trending, no engagement counts; a typeface chosen to "fade into the background" | [Pratt critique](https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/), [Areal typeface](https://www.are.na/editorial/introducing-areal-are-nas-new-typeface) |
| Threads web 2026 | Moved from multi-column to a **single feed + navigation sidebar** with DMs; floating composer that follows scroll | [Engadget](https://engadget.com/social-media/meta-is-giving-threads-on-web-a-redesign-that-finally-adds-direct-messages-192903284.html), [Social Media Today](https://www.socialmediatoday.com/news/threads-updates-reply-format-and-web-ui/817775/), [TNW](https://thenextweb.com/news/threads-website-redesign-direct-messages-desktop) |
| Bluesky | Open-source app (MIT, with the Central icon set excluded); design system "ALF" = atomic tokens/themes | [social-app](https://github.com/bluesky-social/social-app), [ALF docs](https://tangled.org/danielweinmann.com/alf/raw/docs/README.md) |

### 1.2 Recommendations for NexoraGuru

**Community feed (posts)** — Threads/Bluesky structure, Linear restraint:
- Single centred column, max ~600 px text measure; left nav rail (already exists) dimmed one step
  below content (Linear). Remove section badges' colour; counts in `text-muted`, tabular numerals.
- Post = flat row, not a card: 36 px round avatar, name (label-14 strong) · handle · time (label-13
  muted, relative "3h", absolute in tooltip). Body copy-14/15. Actions row (reply, like, repost,
  save, share) as 16 px icons in muted ink, 32 px hit areas, counts right of icon; only the
  "liked" state takes the accent. Separators between posts = 1 px hairline at the 400 step,
  inset to the text column (rows are separated by lines — consistent with the AGENTS rule that
  lines only separate rows).
- Composer: collapsed "Write something…" row at the top; full composer opens as a dialog
  (desktop) / drawer (phone). One primary "Post" button.
- No engagement leaderboard visuals inside the feed (Are.na restraint).

**Messages (chat list + chat view)**:
- Layout: Slack/Discord split — list 320 px, chat fills, optional details sheet on the right.
  Phone: list → full-screen chat (already so; keep).
- List row: 40 px avatar (circle), name, last message one line truncated, time right-aligned
  (label-12 tabular). Unread = **bold name + small solid dot in ink colour**, not a coloured pill.
  Presence = 8 px dot with a 2 px ring in the surface colour at avatar bottom-right; only "online"
  uses `state-success`.
- **Bubbles for 1:1 and small DMs, flat rows for groups/rooms** (iMessage vs Slack/Linear
  convention). Bubbles: radius 18 px, 6 px on the corner nearest the sender for grouped middles;
  no tail graphic (cleaner than Telegram's SVG tail). Mine = solid ink (white on black theme,
  black on white theme) with inverted text; theirs = surface-2 fill. Group consecutive messages
  ≤5 min from one sender; show avatar and time only once per group; time on hover/long-press for
  the rest. Day separators as centred label-12 muted text, no lines.
- Reactions: compact pills under the bubble (count + glyph), tap to toggle; reaction picker in a
  popover. Use the system emoji font only for **user-chosen** reactions (that is content, not UI
  iconography — the "no emoji icons" rule is about our chrome).
- Composer (Discord 2025 decluttering): textarea that grows to 6 lines; left "+" menu (attach,
  image, send page, code, poll); right: emoji, mic, send. Send button appears filled only when
  there is text. Enter sends / Shift+Enter newline, with a setting for ⌘Enter (Linear 2026).
- Replies/threads: quoted reply chip above the composer; jump-to-original on click.
- Scroll: `use-stick-to-bottom` (MIT, already installed) + a "New messages ↓" pill.
- Read receipts: two small text states ("Sent", "Seen 4:12") under the last own bubble only.

**Quick chat side panel**: 380 px floating panel with `--elev-2`, 12 px radius, header with
avatar + name + "Send this page" as a secondary button; same components as the full chat.

**Message pop-up alerts** (top-right on desktop, top on phone): use **Sonner** custom toast
(`toast.custom`) — avatar, name, one-line text, inline quick-reply input; stack collapses to 3
visible, expands on hover ([Sonner](https://sonner.emilkowal.ski/), MIT). Swipe to dismiss
follows position. Soft chime stays opt-out.

**Push notifications**: title = sender name, body = text (no code), icon = monochrome mark;
badge = one-colour silhouette PNG (Android status bar renders it as white only).

**Profiles**: Read.cv-like — big name (heading-24), one-line bio, a quiet row of facts (Rift
level, streak, solved) in label-13 with tabular numbers, then tabs (Posts, Solutions,
Explanations). No banner art; optional plain cover colour picked from the 6 accents.

**Friends**: Table-like list with "Message", "Call" as icon buttons; requests as a small segmented
tab ("Friends · Requests 3").

---

## 2. Live (study rooms, lectures, calls)

### 2.1 What the references do

| Reference | Pattern | Source |
|---|---|---|
| Google Meet M3 (2024) | Control bar: refreshed colours, **shape change shows state** (circle ↔ rounded rectangle when muted/active); end-call the only saturated colour | [Workspace Updates](https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html), [9to5Google](https://9to5google.com/2024/06/11/google-meet-material-3) |
| Meet mobile 2025 | Floating toolbar; reactions as one emoji button in the bar; host controls moved to a full-screen settings page; end call on the right | [9to5Google](https://9to5google.com/2025/02/20/google-meet-controls-redesign) |
| Meet dynamic layouts 2025 | Tile placement minimises empty space; **portrait tiles crop background to keep faces**; camera-off tiles themed from a sampled colour; 6 pins; space given to content first | [Workspace Updates](https://workspaceupdates.googleblog.com/2025/03/dynamic-layouts-for-google-meet.html) |
| Meet layouts | Auto (default, ≤9 tiles), Tiled (16 default, up to 49), Spotlight, Sidebar; "Hide tiles without video" | [Meet help](https://support.google.com/meet/answer/9292748?hl=en), [hide tiles](https://workspaceupdates.googleblog.com/2024/05/hide-tiles-without-video-google-meet.html) |
| Zoom Workplace 6.7 (Dec 2025) | Short default toolbar, pin/reorder, More; Leave inside the toolbar; all settings and host controls in **one right-hand panel** so nothing covers content | [Zoom blog](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/), [VCU](https://blogs.vcu.edu/zoom/2025/12/16/new-simplified-interface-with-zoom-version-6-7-0/) |
| Riverside new studio | Bigger lobby preview with device controls in reach; mic+speaker grouped; **reactions and raise-hand combined in one panel**; **Focus view** auto-hides controls while recording | [Riverside support](https://support.riverside.com/hc/en-us/articles/36653757939485-What-s-changed-in-the-studio) |
| Around | Floating circular heads, AI face framing, noise filtering — calls that sit beside work | [TechCrunch](https://techcrunch.com/2020/03/18/around-video-calling/), [CSS-Tricks](https://css-tricks.com/see-you-around/) |
| Tuple | "No persistent UI chrome disrupting flow"; mute in the menu bar | [tuple.app](https://tuple.app/DOT), [tuple.app/love](https://tuple.app/love) |
| Cal Video (Daily) | Minimal grid ↔ active speaker, pin a caller | [Cal Video](https://cal.com/blog/what-exactly-is-cal-video) |
| Apple HIG | Controls over video use the clear glass variant + 35% dark dim if the video is bright | [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md) |

### 2.2 Recommendations

**Stage (tiles)**
- Stage background = pure dark `#0A0A0A`-ish in **both** themes (video reads best on dark; Meet,
  FaceTime, Zoom all do this). The rest of the page (side panels) follows the theme.
- Tiles: 12 px radius, 4–6 px gap, object-fit cover with face-priority crop on portrait tiles
  (Meet). Name label bottom-left: label-12 on a 35% black scrim pill (HIG dim). Muted mic icon
  in the same pill. **Active speaker = 2 px inner ring in ink (white)**, not a coloured glow.
- Camera-off tile: surface-2 fill, centred 64 px avatar or initials, a soft audio-level ring
  driven by volume (opacity only). Meet's colour-sampled tile theming → in monochrome, use
  6% tint of the person's chosen accent at most.
- Layouts: Auto / Grid / Speaker / Sidebar + "Hide tiles without video" + pins (Meet). Screen
  share always takes the largest area; people go to a strip (right on wide, below on tall).
- Self-view: small floating tile, draggable to corners, mirrored, hideable.

**Control bar**
- Floating pill centred at the bottom, 56 px tall, `--elev-2`, glass (regular variant, blur 20,
  surface at 72% opacity) over the stage. Buttons 44 px circles. **State by shape and fill**
  (Meet): on = neutral fill, off = inverted (white fill, black glyph) with a slash glyph; Leave
  = the only red, rounded-rectangle, on the far right.
- Default set (Zoom "show less"): Mic, Camera, Share, Reactions+Hand (one combined button →
  popover, Riverside), Chat, People, More, Leave. Each mic/camera button has a caret for device
  selection (Zoom caret pattern; LiveKit `MediaDeviceSelect`).
- Everything else (whiteboard, timer, poll, code pad, layouts, host controls, settings) in a
  **right panel** with tabs (Zoom 6.7) — never a modal over the stage.
- Auto-hide bar after 3 s of no pointer movement while someone presents (Riverside Focus view);
  always visible under reduced motion and on keyboard focus.

**Reactions**: float up from the bottom-right in a single column, 1.2 s, opacity+translate only,
max 5 on screen; raised hand = persistent small hand glyph in the tile pill + queue order in
the People tab.

**Polls / timer / code pad**: right panel tabs. Timer also shows as a small tabular-numeral chip
in the top bar (NumberFlow, MIT, already installed). Poll results as horizontal bars in the ink
colour with tabular percentages.

**Waiting room / pre-join** (Riverside lobby): big preview (16:9, 12 px radius), device selects
under it, name field, one primary "Join" button. Host sees waiting people as a toast with
"Admit"/"Deny" and in the People tab.

**Incoming call screen**: full-screen dark stage with blurred caller avatar large (FaceTime
pattern), name heading-32, "NexoraGuru call…" label, two 64 px circular buttons: Decline (red),
Accept (success green). Sonner-style mini version when the tab is not focused.

**Ongoing-call bar**: 40 px strip pinned to the top of the app: green dot, room name, timer
(tabular), mute toggle, "Return", "Leave" (Tuple/Around minimal).

**Lecture mode**: viewers get a "Watch" layout = teacher stage + chat; "Raise hand" primary
action; the viewer count in the top bar as label-13.

**Code to use**
- `@livekit/components-react` 2.9.26 — **Apache-2.0** — prefabs `VideoConference`, `ControlBar`,
  `PreJoin`, `GridLayout`, `FocusLayout`, `CarouselLayout`, `ParticipantTile`, `TrackToggle`,
  `MediaDeviceSelect`, `Chat` as blueprints; theme via `@livekit/components-styles`, `data-lk-theme`,
  CSS vars `--lk-accent-bg`, `--lk-danger`, state attributes `data-lk-*`
  ([components](https://docs.livekit.io/reference/components/react/), [styling](https://docs.livekit.io/reference/components/react/concepts/style-components/)).
  The client already has `livekit-client` 2.25. Use the prefabs as **reference/blueprint** for the
  mesh and Cloudflare paths too (layout math, device menus), restyled with our tokens.
- Boards: keep the own Board + `perfect-freehand` 1.2.3 (MIT, already installed) for ink.
  **Excalidraw** 0.18.1 is MIT if a full board is ever wanted. **tldraw is not free for
  production** — its licence forbids production use without a trial/commercial licence key and
  enforces a watermark ([tldraw LICENSE.md](https://raw.githubusercontent.com/tldraw/tldraw/main/LICENSE.md)). Do not adopt.
- Board chrome: vertical tool rail (pen, highlighter, eraser, laser, shapes, text), 40 px buttons,
  selected = inverted fill; colour swatches limited to ink + 4 (red, blue, green, amber at
  Radix step 9). Page strip at the bottom with thumbnails.

---

## 3. Video explanations (recorder + player)

**Recorder** (Loom / Screen Studio / Riverside):
- Source picker as a segmented control: Camera · Screen · Screen + face · Whiteboard (+ face).
- Face bubble: circular, 120/160/200 px sizes, draggable to corners (Loom/Around).
- Countdown 3-2-1 as big tabular numerals, then a minimal floating recording pill (red dot,
  elapsed time, pause, stop, discard) — Riverside Focus view idea.
- Polish options inspired by Screen Studio (presentation-only, no re-encode, matching the
  AGENTS rule that trim/chapters are numbers): background colour behind the recording, inset +
  12 px radius + soft shadow when playing back screen recordings, cursor click ripple
  ([Screen Studio](https://screen.studio/)).
- Trim: a filmstrip timeline with two handles (ink colour), the cut-off parts dimmed 60%;
  chapters as small ticks on the timeline with labels in a list beside it.

**Player**:
- `@vidstack/react` 1.15.7 (**MIT**) or `media-chrome` 4.19.5 (**MIT**) — both have chapters,
  thumbnails, keyboard shortcuts, captions, accessible controls; theme with our tokens
  ([vidstack](https://github.com/vidstack/player), [media-chrome](https://github.com/muxinc/media-chrome)).
- Control bar on a bottom gradient scrim (black 0 → 60%), white glyphs, 2 px progress line
  that grows to 4 px on hover, chapter segments with 2 px gaps (YouTube convention). Speed menu
  0.75–2×. Helpful / Report as quiet text buttons below the video, not over it.

---

## 4. Handwritten solutions pad and iPad flow

- Pad page (`/pad/<token>`) is a full-screen tool: toolbar on the top edge of the screen in a
  56 px glass pill (pen, highlighter, eraser, undo, redo, page +, done); canvas = paper white in
  light, `#111` in dark with ink in ivory; strokes by `perfect-freehand` (pressure, thinning).
- QR hand-off dialog: QR at 200 px in a white square (QR must stay black-on-white in both themes
  for scanners), one line "Scan with your tablet", link copy button, live status ("Waiting… /
  Connected ✓" as text + state dot).
- Snap page (`/snap/<token>`): camera full-bleed, one round shutter, a crop step with 4 corner
  handles, then Send.
- iPad Notes flow: a 3-step vertical stepper (numbers in 24 px circles, completed = check glyph),
  no illustrations.

---

## 5. AI assistant (Guru), voice mic, voice teacher

### 5.1 References

- **ChatGPT voice is now inline** (Nov 2025): talk inside the conversation, see the text stream,
  scroll back, images/maps appear; End button returns to text; orb screen only as "Separate
  mode" ([TechCrunch](https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/),
  [Engadget](https://www.engadget.com/ai/now-you-can-use-chatgpt-voice-without-leaving-your-chat-195000538.html)).
- **Gemini Live**: waveform condensed into a tiny pill; Google is testing a circular button with
  animated dots ([Android Central](https://www.androidcentral.com/apps-software/ai/i-barely-use-chatbot-after-trying-new-gemini-live),
  [Android Authority](https://androidauthority.com/gemini-live-neural-expressive-audio-visualizer-redesign-3728666)).
- **Raycast**: "Quick AI" for one answer vs "AI Chat" for back-and-forth; long responses render
  smoothly while streaming ([Raycast for Windows](https://raycast.com/blog/raycast-for-windows),
  [Windows 2.9 changelog](https://www.raycast.com/changelog/windows/2-9.md)).
- **Zoom**: AI panel moved from global nav into each product surface "for more focused
  responses"; "AI assistive, not intrusive" ([Zoom blog](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/)).

### 5.2 Component libraries (all copy-in, shadcn registry)

| Library | Licence (checked) | What to take | Install |
|---|---|---|---|
| **prompt-kit** (ibelick) | **MIT** (`package.json` "license": "MIT") | prompt-input, message, markdown, code-block (shiki), chat-container (use-stick-to-bottom), scroll-button, reasoning, chain-of-thought, thinking-bar, text-shimmer, tool, source, steps, system-message, feedback-bar, file-upload, prompt-suggestion, loader | `npx shadcn@latest add "https://prompt-kit.com/c/<name>.json"` ([registry](https://www.prompt-kit.com/c/registry.json), [site](https://www.prompt-kit.com/)). Already partly imported (`components/sc/prompt-input.tsx`, `reasoning.tsx`, `chain-of-thought.tsx`, `steps.tsx`, `loader.tsx`, `chat-container.tsx`). |
| **Vercel AI Elements** | **Apache-2.0** (repo LICENSE "Copyright 2023 Vercel, Inc."); README says it is **moving into shadcn/ui and will be deprecated end of Nov 2026** | conversation, message, code-block, reasoning, sources, inline citation, task, tool | `npx shadcn@latest add https://elements.ai-sdk.dev/api/registry/<name>.json` ([README](https://raw.githubusercontent.com/vercel/ai-elements/main/README.md), [blog](https://vercel.com/blog/introducing-ai-elements)). Prefer prompt-kit to avoid a deprecated source. |
| **assistant-ui** | **MIT** (LICENSE "Copyright (c) 2026 AgentbaseAI Inc.") | Thread/composer primitives with branching, edit, regenerate, attachments; optional paid cloud is separate | [README](https://raw.githubusercontent.com/assistant-ui/assistant-ui/main/README.md), [npm](https://www.npmjs.com/package/@assistant-ui/react). Heavier runtime; use only if Guru needs branching. |
| **ElevenLabs UI** | **MIT** (README "Licensed under the MIT license") | orb (three.js, audio-reactive, states idle/listening/talking), bar visualizer, waveform/live waveform, voice button, mic selector, conversation, transcript viewer, shimmering text | `npx shadcn@latest add https://ui.elevenlabs.io/r/orb.json` ([README](https://raw.githubusercontent.com/elevenlabs/ui/main/README.md), [blog](https://elevenlabs.io/blog/elevenlabs-ui)). Orb needs `three`, `@react-three/fiber`, `@react-three/drei` (all already installed). |
| **streamdown** | Apache-2.0 | Markdown renderer made for streaming tokens (no flicker of half-parsed markdown) | npm `streamdown` 2.8.3 |
| LiveKit `BarVisualizer`, `VoiceAssistantControlBar` | Apache-2.0 | Minimal agent-state audio bars | [LiveKit components](https://docs.livekit.io/reference/components/react/) |

### 5.3 Recommendations

**Guru panel** (claude.ai / Raycast-style):
- Right sheet 420 px (desktop), full-screen drawer (phone). Header: "Guru" + context chip
  ("On: Binary search · Q12") + new chat + close. No mascot.
- Messages: **user = right-aligned surface-2 bubble, radius 18; assistant = no bubble, full-width
  prose** (claude.ai/ChatGPT convention; prose reads better without a box). Assistant actions
  (copy, retry, helpful, not helpful) appear on hover under the message, 14 px icons.
- Thinking: prompt-kit `thinking-bar`/`text-shimmer` ("Thinking…" shimmer in muted ink) +
  collapsible `reasoning`. Hint ladder (1–6) shown as a 6-segment meter under the answer with
  "Hint 3 of 6", so students see where they are.
- Composer: prompt-kit `prompt-input`, 16 px text (iOS no-zoom), attach, mic, send (inverted ink
  circle). Suggestions as quiet chips above the composer only on empty state.
- Streaming text: streamdown; code via shiki with our two themes; maths via KaTeX.

**Voice mic** (top bar, Alt+M):
- Idle: 32 px ghost icon button (mic glyph). Listening: the button becomes a **pill** 32 × 96 px
  with a live 5-bar visualizer in ink colour + a stop square (Gemini pill). Transcript streams
  as ghost text into the field / a small popover under the top bar. Errors as text, not colour
  flashes.
- Under reduced motion: no bars, a static "Listening" label with a dot.

**Voice teacher (avatar)** — the premium answer from the evidence:
1. **Default = no face**: an inline, chat-embedded voice mode like ChatGPT 2025 — the lesson
   stays on screen, captions highlight word by word (already `wordTrack.ts`), a small presence
   indicator (monochrome orb or 5-bar visualizer, 40–64 px) sits in the corner. Research: voice-
   only tutoring shows no definitive learning disadvantage ([arXiv 2310.17300](https://arxiv.org/pdf/2310.17300.pdf)).
2. **Orb option**: ElevenLabs UI `orb` restyled **monochrome** (two greys + white specular in
   dark; two greys + black in light), states idle/listening/talking only. No rainbow gradients
   (the default orb uses two colour props — set both to neutrals).
3. **Face option (existing TalkingHead, MIT)**: keep it but present it like a video call tile
   (12 px radius, dark stage, name label), with neutral lighting, no cartoon outlines, and
   only when lip-sync is exact (HeadTTS visemes). The meta-analysis warns that high realism with
   imperfect motion triggers the uncanny valley and hurts trust
   ([PMC12709275](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12709275/)); stylised agents rate
   higher on some measures ([NSF PAR](https://par.nsf.gov/servlets/purl/10152231)). So: realistic
   only with exact visemes, otherwise the orb.

---

## 6. Settings, Appearance, Notifications, Bookmarks, Explore

### 6.1 References
- Linear settings: left list of sections, each a single scrolling page of rows; labels left,
  control right; aligned icons/labels; native-app feel ([Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- Vercel Geist type roles: `label-14` the most common UI label, `copy-14` the most common body,
  `label-13` with tabular numbers for secondary values, `button-14` default button
  ([Geist typography](https://vercel.com/geist/typography.md)).
- Discord Appearance: light/dark choices, contrast and saturation sliders in Accessibility,
  "Same as device" toggle ([Discord](https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing)).

### 6.2 Recommendations
- **Settings layout**: 240 px section list (Profile, Account, Appearance, Notifications, Voice,
  Privacy, Devices, Keys); content column max 720 px. Each group = one solid box with rows
  separated by hairlines; row = title (label-14) + description (copy-13 muted) left, control right.
  Save per row instantly with a small "Saved" text that fades (no global Save bar), except
  dangerous forms.
- **Appearance**: two big swatch cards — Black and White — each a live mini-preview of a real
  page (not an illustration). Under it: accent (6 round swatches max), text size (segmented S/M/L),
  density (Comfortable/Compact — Discord users asked for granularity), reduce motion toggle,
  contrast slider (Linear "contrast" input; Discord contrast). Remove the material/texture grid
  if the owner agrees (§0).
- **Notifications page**: Slack "Activity" model — filter tabs (All, Mentions, Replies, Friends,
  System) as a segmented control; rows: 32 px avatar, one sentence with bold actor, time right;
  unread = small ink dot at the left edge; "Mark all read" as a ghost button. Group by Today /
  Earlier.
- **Bookmarks**: Slack "Later" model — list with kind filter (Questions, Lessons, Posts,
  Messages), each row with "Remind me" and remove.
- **Explore**: a search field at top (⌘K hint), groups as sections with a heading-16 and a
  2–3 column grid of compact rows (16 px monochrome icon + title + one line + arrow on hover).
  No coloured tiles per feature.

---

## 7. Icons (every icon)

- **Choose one family.** Recommendation: **Lucide** (ISC, 1.93.0) — already used in 251 files, so
  the cost is removing the other four packages (`@tabler/icons-react`, `@heroicons/react`,
  `@remixicon/react`, `iconoir-react`) and normalising. Alternative premium sets:
  **Phosphor** (MIT, six weights incl. thin/light — the "light" weight looks very premium on
  black) ([phosphor](https://github.com/phosphor-icons/homepage)); **Hugeicons free** (MIT,
  `@hugeicons/core-free-icons` 4.5.0). Avoid Central Icons (paid licence; it is what Bluesky
  uses and excludes from MIT) and Animate UI / React Bits (**MIT + Commons Clause**).
- **One stroke, two sizes**: 16 px at stroke 1.5 for inline/controls, 20 px at stroke 1.5 for nav
  and toolbars (Lucide `absoluteStrokeWidth` so stroke does not thicken when scaled). Never
  filled + outline mixes except the "active" state of nav (filled variant = current page).
- **Colour**: icons inherit `currentColor` = secondary text (step 900); hover → primary (1000);
  active nav → primary + filled; only state icons use state colours. Linear removed coloured
  icon backgrounds; do the same (retire coloured icon tiles).
- **Animated icons** (optional, sparing): `pqoqubbw/icons` "lucide-animated" (**MIT**) — Lucide
  glyphs with Motion hover animations; use only on 3–5 key buttons (send, copy → check, mic).
- **Brand/product glyphs** (judges, languages): monochrome SVG only (Simple Icons is CC0); never
  the coloured logos in UI chrome.

---

## 8. Admin console

### 8.1 References
- **shadcn-admin** (satnaing) — **MIT**; Vite + TanStack Router + shadcn; sidebar, ⌘K, light/
  dark, RTL, 10+ pages ([repo](https://github.com/satnaing/shadcn-admin)). Already the base.
- **Primer data table**: right-align numbers with tabular numerals; very short headers;
  table-level actions in the header; empty cells blank (no "-"/"x"); skeletons that match final
  layout and keep row height; 20 rows per page default; sortable headers are buttons
  ([Primer](https://primer.style/product/components/data-table/guidelines)).
- **Supabase**: Table vs Data Table (TanStack) vs Data Grid (virtualised); `aria-sort`; label
  "Select all"/"Select row"; show "3 of 120 selected"; disable Prev/Next at ends; action menu in a
  narrow last column; hide non-essential columns on small screens
  ([Supabase design system](https://supabase.com/design-system/docs/ui-patterns/tables)).
- **Stripe DataTable**: column pinning, cell formatting, row actions, batch selection,
  pagination, column reordering ([Stripe Apps DataTable](https://docs.stripe.com/stripe-apps/components/datatable)).
- **Linear**: context menus that teach shortcuts; safe-triangle submenus (~40 lines, clip-path)
  ([Linear invisible details](https://linear.app/now/invisible-details)).

### 8.2 Recommendations
- Sidebar: 240 px → 56 px icon rail (`[`), dimmer than content (Linear), groups with label-12 muted
  headings (sentence case).
- **Stat cards**: label-13 muted title, value heading-32 tabular with NumberFlow (MIT) for live
  changes, delta as "+4.2% vs last week" in label-13 (green/red text only, no arrows in colour
  boxes), 40 px sparkline in ink at 60% opacity. Four per row, 1 on phones (`minmax(0,1fr)`).
- **Charts**: shadcn `chart.tsx` on Recharts 3.11 (MIT) with a **monochrome series palette**
  (ink 100%, 60%, 35%, 20%) + accent only for the highlighted series; 1 px grid lines at the 400
  step, no chart borders, tooltip = floating material (12 px radius). Follow the repo's
  `dataviz` skill for palette validation.
- **Users table**: TanStack Table 9.3 (MIT) per shadcn's Data Table guide; sticky header,
  checkbox column, **bulk action bar slides up from the bottom** when ≥1 row is selected
  ("3 selected · Suspend · Reset link · Export CSV · ✕"), Linear-style right-click row menu,
  column visibility menu, density toggle (36/44 px rows), URL-synced filters (`nuqs`, MIT).
  Virtualise with `@tanstack/react-virtual` (already installed) beyond 200 rows.
- **AI models settings**: provider list as rows with status dot (Connected / Error / Rate-limited
  in text), key shown as `••••a1b2` (last four — already the rule), drag handle for order,
  per-feature slot selects in a 2-column form.
- **Server health**: a quiet status list (service · state text · latency tabular · last check),
  a 24 h uptime strip of 1 px-gap bars (ink = ok, amber, red), and the "sign everyone out" in a
  separate Danger zone box with typed confirmation (GitHub settings pattern).

---

## 9. Forms, inputs, buttons, menus, dialogs, toasts, tooltips

### 9.1 Libraries (current, licences checked)

| Need | Use | Licence / version | Notes |
|---|---|---|---|
| Primitives | **Base UI** `@base-ui/react` | MIT 1.9.0 (installed) | 37 components incl. Drawer, OTP Field, Number Field, Toast, Toolbar, Menubar ([quick start](https://base-ui.com/react/overview/quick-start)); Base UI is now shadcn's default base (July 2026, [changelog](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)) |
| Styled parts | **shadcn/ui** registry on Base UI | MIT | Pick one **style**: shadcn now ships Vega, Nova (compact), Maia (soft, rounded), Lyra (boxy, sharp), Mira (dense), Luma (macOS Tahoe-like soft elevation, no glass), Rhea (compact Luma), Sera (editorial: serif headings, square corners, underlined controls) ([create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create), [Luma](https://ui.shadcn.com/docs/changelog/2026-03-luma), [Sera](https://ui.shadcn.com/docs/changelog/2026-04-sera), [Rhea](https://ui.shadcn.com/docs/changelog/2026-05-rhea)). **Recommendation: Rhea** for the app (calm, soft, compact for a dense product) or **Luma** for roomier pages; regenerate all `components/sc` once with the chosen style so every part shares geometry. |
| More parts | **coss ui** (Cal.com) | MIT (github.com/cosscom/ui LICENSE) | Base UI based; has Composer, Segmented Control, Number/OTP fields, Meter, Frame, Toolbar ([coss ui](https://coss.com/ui)) |
| Interactions | React Aria hooks | Apache-2.0 1.23 | `data-pressed` (clears when dragged off), `data-hovered` (never on touch → no sticky hover), `data-focus-visible` (not on mouse click) ([React Aria quality](https://react-aria.adobe.com/quality)). Base UI exposes similar data attributes; use React Aria `usePress` only for custom pressables |
| Toasts | **Sonner** | MIT 2.0.8 (installed) | types incl. promise/action; 6 positions; expand; headless mode ([Sonner](https://sonner.emilkowal.ski/)) |
| Drawers | **Base UI Drawer** (replace vaul) | MIT | snap points, nested, swipe ignore per axis ([Drawer](https://base-ui.com/react/components/drawer)) |
| Command palette | **cmdk** | MIT 1.1.1 (installed) | keep |
| Forms | react-hook-form 7.93 or @tanstack/react-form 1.33 + zod 4.6 | MIT | errors next to fields, focus first error |
| Date | react-day-picker 10 | MIT | |
| OTP | Base UI OTP Field / input-otp | MIT | |
| Fonts | Geist / Geist Mono (OFL-1.1, installed) or Inter / Inter Display | OFL | **Cut the ~45 font packages to 2–3** (one sans, one mono, optional one serif for headings if Sera-like editorial is chosen) |

### 9.2 Specs (apply everywhere)

- **Heights**: 32 px default control (desktop), 28 px compact (tables/toolbars), 40 px large;
  44 px minimum hit area on touch (expand with pseudo-element) ([Vercel guidelines](https://vercel.com/design/guidelines)).
- **Radius**: 6 px controls (inputs, buttons, menu items, tooltips), 12 px boxes/menus/dialogs,
  16 px full-screen sheets; nested radii concentric (child ≤ parent − padding) (Geist; Vercel).
- **Buttons**: primary = solid ink (white on black, black on white) — matches the marketing rule
  and gives a true black/white identity; accent reserved for selected/current state. Secondary
  = surface-2 fill; ghost = transparent with hover fill (step 200). Pressed = step 300 + scale
  0.98 for 100 ms (transform only). Loading keeps label + spinner; spinner appears after
  150–300 ms and stays ≥300–500 ms (Vercel). Destructive = red text on surface, solid red only
  inside the confirm dialog.
- **Inputs**: filled surface-2 field (no outline box, consistent with "boxes are solid"), 1 px
  inset hairline at step 400 at rest only if contrast < 3:1 needs it; focus = 2 px ring in ink at
  40% opacity + 1 px offset, via `:focus-visible` only; invalid = red ring + message below
  (copy-13) + `aria-invalid`; disabled = 50% opacity + `not-allowed`, never removed from layout.
  16 px font on mobile. Don't disable Submit before first try; allow any typing and validate
  (Vercel).
- **Menus/popovers**: floating material (12 px radius, two-layer shadow ambient + direct, 1 px
  translucent edge — Vercel "combine borders and shadows, semi-transparent borders"); items 32 px,
  6 px radius highlight; shortcut hints right-aligned in label-12 muted; safe-triangle submenus
  (Linear). Open with scale 0.96→1 + opacity in 150 ms ease-out from the trigger origin
  (`transform-origin` from Base UI `--transform-origin`); close 100 ms.
- **Dialogs**: 12 px radius, max 480/640 px, overlay black 40% (dark) / 20% (light), no blur on
  low-end; title heading-16, body copy-14, footer right-aligned (secondary, primary).
  `overscroll-behavior: contain`.
- **Tooltips**: 6 px radius, inverted (ink background, surface text), label-12, delay 500 ms for
  the first, 0 for the next within 300 ms (Vercel rule 17), include shortcut `Kbd`.
- **Toasts**: bottom-right desktop / top-centre phone; surface-3 fill with elev-2; icon 16 px
  state-coloured only for success/error; `aria-live="polite"`; undo action for destructive ops.
- **Motion tokens**: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (commonly used strong
  ease-out), durations 100 (press), 150 (hover/menus), 200 (dialogs), 300 (drawers) ms; never
  `transition: all`; no animation for keyboard-initiated actions; reduced motion = opacity only
  (Emil Kowalski, Vercel, Base UI).
- **Shadows**: two layers. Light: `0 1px 2px rgb(0 0 0 / .06), 0 4px 12px rgb(0 0 0 / .06)`;
  floating: `0 8px 24px rgb(0 0 0 / .12), 0 2px 6px rgb(0 0 0 / .08)`. Dark: shadows barely read,
  so elevation = lighter surface (Superhuman "nearer surfaces lighter") + 1 px top highlight
  `inset 0 1px 0 rgb(255 255 255 / .06)`.
- **Contrast**: check with APCA as well as WCAG (Vercel rule 73); hover/focus/active must be
  more contrasted than rest.

### 9.3 Proposed black / white token sketch (to validate with the theme agent)

| Token | Black theme | White theme | Basis |
|---|---|---|---|
| page bg | `#0B0B0C` | `#FAFAFA` | not pure black/white (Superhuman), neutral (Linear 2026) |
| surface-1 (boxes) | `#121214` | `#FFFFFF` | dark cards one step above page (AGENTS) |
| surface-2 (fields, hover) | `#18181B` | `#F4F4F5` | Geist 100/200 roles |
| surface-3 (floating) | `#1E1E22` | `#FFFFFF` + shadow | nearer = lighter |
| hairline | `rgb(255 255 255 / .08)` | `rgb(0 0 0 / .08)` | Geist 400 role |
| text primary | `rgb(255 255 255 / .92)` | `#0A0A0A` | 90% white cuts halation (Superhuman) |
| text secondary | `rgb(255 255 255 / .62)` | `rgb(0 0 0 / .60)` | Superhuman 65%/60% |
| text muted | `rgb(255 255 255 / .42)` | `rgb(0 0 0 / .42)` | check ≥ 4.5:1 for body, APCA Lc ≥ 60 |
| primary button | `#FAFAFA` on text `#0B0B0C` | `#0A0A0A` on `#FAFAFA` | ink button rule |
| accent (current item, focus) | one of Radix indigo/blue step 9–11 | same | colour means something |
| stage (video) | `#000`-ish `#050505` both themes | same | media convention |
| OLED option | `#000000` "Onyx" toggle | — | Discord Onyx |

---

## 10. Build order for the third agent (suggested)

1. Pick shadcn style (Rhea or Luma) on Base UI; regenerate `components/sc`; replace vaul with
   Base UI Drawer; one icon family (Lucide, 1.5 stroke) with a codemod removing the other four.
2. Tokens (§9.3) + motion + shadow + radius variables; retire particle/meteor/shine parts from
   app surfaces pending owner approval.
3. Forms/menus/dialogs/toasts/tooltips specs (§9.2) — affects every page at once.
4. Messages + quick chat + alerts (§1), then Community feed/profiles/friends.
5. Live stage, control bar, right panel, pre-join, incoming call, ongoing bar (§2), using LiveKit
   prefabs as blueprint.
6. Guru panel on prompt-kit + streamdown; mic pill; voice teacher modes (§5).
7. Video explanations recorder/player on vidstack or media-chrome (§3); pad/snap (§4).
8. Settings/Appearance/Notifications/Bookmarks/Explore (§6); Admin (§8).
9. Run the site crawl in both modes at 360 px; axe 0 violations.

---

## Sources (all consulted 2026-12-16)

Design writing: [Linear — how we redesigned the UI](https://linear.app/now/how-we-redesigned-the-linear-ui) ·
[Linear — behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh) ·
[Linear changelog UI refresh 2026-03-12](https://linear.app/changelog/2026-03-12-ui-refresh) ·
[Linear — invisible details](https://linear.app/now/invisible-details) ·
[Linear threaded comments](https://linear.app/changelog/2023-02-09-threaded-comments) ·
[Linear discussion summaries](https://linear.app/changelog/2025-10-02-issue-discussion-summaries) ·
[Slack — a redesigned Slack](https://slack.com/blog/productivity/a-redesigned-slack-built-for-focus) ·
[Slack help — new design](https://slack.com/intl/en-au/help/articles/16764236868755-An-overview-of-Slacks-new-design) ·
[TechCrunch on Slack](https://techcrunch.com/2023/08/09/slack-gets-interface-makeover-with-a-more-unified-approach-including-dedicated-dms/amp/) ·
[Discord — squircles, styles and spacing](https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing) ·
[Discord community feedback](https://support.discord.com/hc/da/community/posts/30927125237655-March-2025-Visual-Update) ·
[Superhuman — dark themes](https://blog.superhuman.com/how-to-design-delightful-dark-themes/) ·
[Intercom — ⌘K pattern](https://www.intercom.com/blog/design-pattern-new-disruption) ·
[Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) ·
[Geist intro](https://vercel.com/geist/introduction) · [Geist colours](https://vercel.com/geist/colors.md) ·
[Geist typography](https://vercel.com/geist/typography.md) · [Geist materials](https://vercel.com/geist/materials) ·
[Emil Kowalski — great animations](https://emilkowal.ski/ui/great-animations) ·
[Apple HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md) ·
[Primer data table](https://primer.style/product/components/data-table/guidelines) ·
[Supabase tables](https://supabase.com/design-system/docs/ui-patterns/tables) ·
[Stripe Apps DataTable](https://docs.stripe.com/stripe-apps/components/datatable) ·
[Are.na critique](https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/) ·
[Are.na Areal](https://www.are.na/editorial/introducing-areal-are-nas-new-typeface) ·
[Threads web (Engadget)](https://engadget.com/social-media/meta-is-giving-threads-on-web-a-redesign-that-finally-adds-direct-messages-192903284.html) ·
[Threads (Social Media Today)](https://www.socialmediatoday.com/news/threads-updates-reply-format-and-web-ui/817775/) ·
[Threads (TNW)](https://thenextweb.com/news/threads-website-redesign-direct-messages-desktop) ·
[Bluesky social-app](https://github.com/bluesky-social/social-app) · [ALF](https://tangled.org/danielweinmann.com/alf/raw/docs/README.md) ·
[iOS-style bubble tails](https://dev.to/nickparsons/android-chat-bubbles-building-ios-style-chat-in-android-4dd6) ·
[MUI X Chat appearance](https://mui.com/x/react-chat/display/message-appearance/) ·
[Telegram iOS walkthrough](https://openaphid.github.io/2020-06-22-source-code-walkthrough-of-telegram-ios-part-6/)

Video/live: [Meet controls 2024](https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html) ·
[9to5 Meet M3](https://9to5google.com/2024/06/11/google-meet-material-3) ·
[9to5 Meet controls 2025](https://9to5google.com/2025/02/20/google-meet-controls-redesign) ·
[9to5 Meet M3 Expressive](https://9to5google.com/2025/06/21/google-meet-material-3-expressive/) ·
[Meet dynamic layouts](https://workspaceupdates.googleblog.com/2025/03/dynamic-layouts-for-google-meet.html) ·
[Meet layouts help](https://support.google.com/meet/answer/9292748?hl=en) ·
[Meet hide tiles](https://workspaceupdates.googleblog.com/2024/05/hide-tiles-without-video-google-meet.html) ·
[Zoom Workplace reimagined](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/) ·
[VCU Zoom 6.7](https://blogs.vcu.edu/zoom/2025/12/16/new-simplified-interface-with-zoom-version-6-7-0/) ·
[Riverside studio changes](https://support.riverside.com/hc/en-us/articles/36653757939485-What-s-changed-in-the-studio) ·
[Around (TechCrunch)](https://techcrunch.com/2020/03/18/around-video-calling/) · [Around (CSS-Tricks)](https://css-tricks.com/see-you-around/) ·
[Tuple](https://tuple.app/DOT) · [Tuple love](https://tuple.app/love) ·
[Cal Video](https://cal.com/blog/what-exactly-is-cal-video) · [Screen Studio](https://screen.studio/) ·
[LiveKit React components](https://docs.livekit.io/reference/components/react/) ·
[LiveKit styling](https://docs.livekit.io/reference/components/react/concepts/style-components/) ·
[tldraw licence](https://raw.githubusercontent.com/tldraw/tldraw/main/LICENSE.md)

AI/voice: [ChatGPT voice inline (TechCrunch)](https://techcrunch.com/2025/11/25/chatgpts-voice-mode-is-no-longer-a-separate-interface/) ·
[Engadget](https://www.engadget.com/ai/now-you-can-use-chatgpt-voice-without-leaving-your-chat-195000538.html) ·
[Gemini Live (Android Central)](https://www.androidcentral.com/apps-software/ai/i-barely-use-chatbot-after-trying-new-gemini-live) ·
[Gemini Live visualizer (Android Authority)](https://androidauthority.com/gemini-live-neural-expressive-audio-visualizer-redesign-3728666) ·
[Raycast for Windows](https://raycast.com/blog/raycast-for-windows) · [Raycast 2.9](https://www.raycast.com/changelog/windows/2-9.md) ·
[prompt-kit](https://www.prompt-kit.com/) · [prompt-kit registry](https://www.prompt-kit.com/c/registry.json) ·
[AI Elements README](https://raw.githubusercontent.com/vercel/ai-elements/main/README.md) · [AI Elements blog](https://vercel.com/blog/introducing-ai-elements) ·
[assistant-ui README](https://raw.githubusercontent.com/assistant-ui/assistant-ui/main/README.md) ·
[ElevenLabs UI README](https://raw.githubusercontent.com/elevenlabs/ui/main/README.md) · [ElevenLabs UI blog](https://elevenlabs.io/blog/elevenlabs-ui) ·
[Avatar realism meta-analysis](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12709275/) ·
[Pedagogical agents vs voice-only](https://arxiv.org/pdf/2310.17300.pdf) · [VTutor](https://arxiv.org/html/2505.06676v1) ·
[Stylised agent study (NSF PAR)](https://par.nsf.gov/servlets/purl/10152231)

Components/licences: [shadcn create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) ·
[shadcn Luma](https://ui.shadcn.com/docs/changelog/2026-03-luma) · [Sera](https://ui.shadcn.com/docs/changelog/2026-04-sera) ·
[Rhea](https://ui.shadcn.com/docs/changelog/2026-05-rhea) · [React Aria in shadcn](https://ui.shadcn.com/docs/changelog/2026-07-react-aria) ·
[Base UI quick start](https://base-ui.com/react/overview/quick-start) · [Base UI animation](https://base-ui.com/react/handbook/animation) ·
[Base UI Drawer](https://base-ui.com/react/components/drawer) · [React Aria quality](https://react-aria.adobe.com/quality) ·
[coss ui](https://coss.com/ui) · [coss ui docs](https://coss.com/ui/docs) (repo github.com/cosscom/ui, MIT) ·
[Sonner](https://sonner.emilkowal.ski/) · [vaul (unmaintained)](https://github.com/emilkowalski/vaul) ·
[shadcn-admin](https://github.com/satnaing/shadcn-admin) · [Magic UI LICENSE](https://raw.githubusercontent.com/magicuidesign/magicui/main/LICENSE.md) ·
npm registry `latest` metadata for every package version/licence quoted (registry.npmjs.org/<pkg>/latest), and raw LICENSE files for:
shadcn-ui/ui, radix-ui/primitives, mui/base-ui, emilkowalski/sonner, pacocoursey/cmdk, TanStack/table, recharts/recharts,
excalidraw/excalidraw, livekit/components-js, adobe/react-spectrum, lucide-icons/lucide, phosphor-icons/core, elevenlabs/ui,
assistant-ui/assistant-ui, vercel/ai-elements, satnaing/shadcn-admin, cosscom/ui, origin-space/originui, imskyleen/animate-ui,
DavidHDev/react-bits, pqoqubbw/icons, vidstack/player, muxinc/media-chrome, steveruizok/perfect-freehand, met4citizen/TalkingHead,
pmndrs/react-three-fiber, hugeicons/hugeicons-react.
