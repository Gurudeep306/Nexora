# 11 — Video calls, live lectures, tablet board, whiteboard, recorder and player (deep dive)

Builds on `05-social-live-admin.md` §2–§4 (read first). This file goes deeper: three passes,
~70 searches and primary-source reads (vendor docs, changelogs, licences, source code), dated
2026-12-16. Direction: **Ink** — warm near-black and paper, one line of ink ending in a full
stop, serif display, one rare accent, few icons, solid boxes (`--ui-solid`), no glows.

---

## 0. What is wrong today (screenshots in `<captures>/`)

Files read: `d_live.png`, `l_live.png`, `d_live_nax-aber-fis.png`, `l_live_yxv-humi-ygj.png`,
`d_lecture.png`, `d_lecture_teach.png`, `l_lecture_teach.png`, `d_tablet_board.png`,
`l_tablet_board.png`. (No phone captures of Live exist; the crawl should add `p_live*`,
`p_lecture*`, `p_tablet_board`.)

### /live lobby (d_live, l_live)
1. **Hero type is generic sans with an italic "live."** — not the Ink serif display; the
   italic word reads as a decoration, and the full-stop signature is lost.
2. **Primary button is a periwinkle accent bar 437 px wide** — on a marketing-like lobby the
   rule is one ink button; the pastel fill is the only colour on the page and looks washed out
   in dark. "Join" beside the code field is a ghost pill with no visual tie to the field.
3. **Four feature tiles with grey icon boxes** between two hairlines — this is landing-page copy
   inside the app; it repeats every visit and pushes "Live now" below the fold. Put it in an
   empty state or a "How it works" fold.
4. **"Live now" empty state is a bare sentence** floating with odd left inset (182 px vs
   180 px heading) — no structure, no action.
5. **Recent room cards**: glossy gradient-looking grey fills with a hard light edge; title
   in light weight; tiny type label + date; no "Rejoin" affordance, no participants, no duration.
   Four identical "Live lecture / Study room" titles — rooms need names or the date as title.
6. **Footnote "Rooms connect devices directly… up to 5 devices"** is internal plumbing shown to
   students.
7. The top bar still carries the full site frame (search problems, 7 icons, Dock) — fine for the
   lobby, but the AI sparkle FAB bottom-right collides visually with the Dock.

### Room / lecture (d_live_*, l_live_*, d_lecture*, l_lecture*)
1. **Stage background is the theme surface** (slate-blue `#2b3450`-ish in dark, light grey in
   light). Every reference (Meet, FaceTime, Zoom, Teams) uses a near-black stage in both themes so
   video colour reads true; in light mode the bright grey makes the stage look like a form.
2. **Huge empty bands above and below the tiles** (≈180 px each at 1440×900): the tile grid is
   vertically centred with 16:9 tiles, wasting ~40% of the stage. With one person + invite card,
   tiles should grow to fill (LiveKit `selectGridLayout` / Meet dynamic packing).
3. **Invite card is a dashed outline box** — breaks the "boxes are solid, never lines" rule; its
   inner layout (left-aligned text column + QR) floats in the middle with dead margins; QR is
   tinted with indigo finder eyes (scanners prefer pure black on white; brand colour in the eyes
   is fine only if contrast stays ≥ 4:1 — keep it ink-black).
4. **Two "invite" actions**: top-right "Invite" (monospace label!) and "Invite friends" in the
   card, plus "Copy the link". The monospace face on the top-bar button and the room code is
   against the rule "no mono except code".
5. **Self tile label "vowner (you) Host"** sits in a heavy dark pill with a bordered "Host" chip
   and a "•••" glyph whose meaning is unclear (it is the voice meter at rest). Three visual
   weights in one label.
6. **Control bar**: 9 labelled buttons + red Leave = 10 targets in a bordered tray; labels under
   icons ("Stop video", "Raise", "React") make the bar 70 px tall; the two device carets are
   small circles overlapping the icons; Leave is a **pink pastel block** in dark and a saturated
   crimson block in light — inconsistent, and the dark version looks disabled.
   Teams (2026) and Meet (2025) both moved to: mic/camera/share grouped, everything else in More,
   Leave separated.
7. **Bottom strip** "👤 1" at far left and "Small room" at far right — orphan labels; the
   people count duplicates the top bar's "1 person".
8. **Top bar**: logo tile + title + green dot + "Study room · 1 person · 0:03" with a monospace
   timer. The title repeats the subtitle ("Study room / Study room"). No recording/live state,
   no connection quality, no layout switch.
9. **Lecture with the side panel open**: panel tabs "Chat People Invite Tools Tablet Setti…"
   **truncate** ("Setti") — six text tabs do not fit 360 px; the close "×" is a circled button
   that competes with the tabs. The tablet QR is huge (300 px) inside a paper card with crop marks
   *plus* a 3-step list *plus* a URL field in mono — three ways to say one thing. The stage
   shrinks to a 640 px tile with the invite card stacked under it: the teacher's own preview should
   stay small, not be the hero.
10. **Lecture header says "0 watching"** while the host sees the meeting-style "Invite your study
    group" card — the lecture state is not reflected (no "Waiting for students", no "Go live"
    moment, no viewer list).

### Tablet board (d_tablet_board, l_tablet_board)
1. **Toolbar is five separate bordered pills** (tools, 6 colours, 3 sizes, undo/redo/clear,
   two `<select>`s) on one row, plus a second row (page nav, New page, Open PDF) — two rows of
   chrome ≈ 110 px on a tablet where every pixel is writing space.
2. **Six saturated colour dots** (black, blue, red, green, orange, purple) in full chroma — the
   loudest thing on the page; the Ink direction wants ink + 3–4 muted inks.
3. **Native `<select>` for "Grid" and "White board"** — unstyled OS menus on iPad.
4. **The canvas sits inside a card inside the page** with 36 px of frame each side and rounded
   corners — on an iPad the paper should run edge to edge (Goodnotes/Notability).
5. Selected tool = thin indigo outline; selected size = outline; inconsistent with the colour
   ring selection.
6. Header: "Board / Camera" segmented control with icons above labels, "Stop" in a pink outlined
   pill, "Leave" — three different button styles in 300 px.
7. Laser is the "pointer arrow" icon — reads as "select", not laser.
8. Page indicator "Page 1 of 1" between faint chevrons; no thumbnails/page strip.
9. Code: `Board.tsx` laser is a fixed-length tail that dies after 700 ms (the old tldraw
   behaviour that tldraw itself replaced because it erased marks while you were still drawing; see
   §2.3).

---

## 1. Video calls — what the best products do now (primary sources)

| Product | Pattern worth taking | Source |
|---|---|---|
| **Teams 2026 refresh** (rolled out Jul–Oct 2026) | Mic, camera, share **grouped in the centre**; less-used actions in a reorganised More; users pin/unpin/drag controls (saved per device); **Leave separated from the other controls** to stop accidental exits; share panel with live previews, tabs and **two-step share confirmation**. Reason given: the bar "became too cluttered… leads to accidental clicks". | [MC1317197](https://mc.merill.net/message/MC1317197), [RM560321](https://mc.merill.net/message/RM560321?from=3&to=4), [Teams help](https://support.microsoft.com/teams/meetings/use-meeting-controls-in-microsoft-teams) |
| **Zoom Workplace 6.7** (Dec 2025; 7.0 Mar 2026) | Toolbar shows only essentials; a tool you use temporarily pins itself; **audio/video settings and Host Tools open in a right-hand panel instead of pop-ups that covered content**; app navigation moved to the left. | [Zoom blog](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/), [Zoom news](https://news.zoom.com/zoom-workplace-simplicity-ui-updates/), [VCU](https://blogs.vcu.edu/zoom/2025/12/16/new-simplified-interface-with-zoom-version-6-7-0/) |
| **Google Meet** web (2024 M3) | Shape change shows state (circle ↔ rounded square when muted/active); "strictly a design update". | [Workspace Updates 2024-06](https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html) |
| **Meet mobile** (2025) | Overflow is a bottom sheet with large buttons; **emoji button replaces hand raise on phones** (tablets keep hand); host controls in a full-screen settings page; end call on the right. | [9to5Google](https://9to5google.com/2025/02/20/google-meet-controls-redesign), [Workspace Updates 2025-02](https://workspaceupdates.googleblog.com/2025/02/google-meet-call-control-updates.html) |
| **Meet dynamic layouts** (2025) | Packing that minimises wasted space; space given by content presented and pins; **portrait tiles crop background to keep faces**, with a per-user "Show my full video" opt-out (for sign-language interpreters); colour-sampled camera-off tiles; 6 pins. | [Workspace Updates 2025-03](https://workspaceupdates.googleblog.com/2025/03/dynamic-layouts-for-google-meet.html) |
| **Meet hand raise** | Queue in **order raised**, shown in People; **hand lowers automatically after the person speaks** (with Cancel to keep it). | [Meet help](https://support.google.com/meet/answer/10159750), [Workspace Updates 2021](https://workspaceupdates.googleblog.com/2021/06/improvements-to-hand-raise-in-google.html) |
| **Meet viewers** (webinar mode) | "Enable all participants as viewers": viewers can watch, raise hands, Q&A and polls, never send audio/video/screen; host moves viewer ↔ contributor. | [Meet help](https://support.google.com/meet/answer/13658394), [viewer mode](https://workspaceupdates.googleblog.com/2023/06/google-meet-viewer-mode.html) |
| **Meet captions** (Jun 2025) | Caption styling: font size, font family, colour, background; hover captions to open options; saved automatically. | [Workspace Updates 2025-06](https://workspaceupdates.googleblog.com/2025/06/customizable-caption-styling-for-google-meet.html), [help](https://support.google.com/meet/answer/15077804) |
| **Meet green room** | "Check your audio and video" before joining: preview, mic test by speaking, device/network checks; self-view can be minimised in-call without others losing your tile. | [Before a meeting](https://support.google.com/meet/answer/10409699), [Self-check 2021](https://workspaceupdates.googleblog.com/2021/02/check-video-and-peripheral-device-quality-with-google-meet-self-check.html) |
| **FaceTime iOS 26** | **Call buttons recede during the call** so they don't block video; Liquid Glass buttons; ⋯ holds screen share, SharePlay, Live Translation (live captions); home is cards with last-call date + type. | [9to5Mac](https://9to5mac.com/2025/08/21/facetime-in-ios-26-heres-everything-new/), [MacRumors](https://macrumors.com/guide/ios-26-facetime) |
| **Riverside new studio** | Larger lobby preview; mic+speaker merged; **reactions combined with raise hand**; guests follow host layout or choose their own; **Focus view auto-starts when recording** and hides chrome. | [Riverside support](https://support.riverside.com/hc/en-us/articles/36653757939485-What-s-changed-in-the-studio), [Focus view](https://riverside.com/university-videos/focus-view) |
| **Discord Stage** | Speakers on top, audience below; audience joins muted; hand button bottom-left of the action bar; moderators open "Requests to speak" and Allow/Deny; toasts on the right; "Move to audience". | [Stage FAQ](https://support.discord.com/hc/articles/1500005513722), [Discord blog](https://discord.com/blog/captivate-your-community-with-stage-channels) |
| **Whereby grid logic** | Three areas: **presentation grid** (screens + spotlights), **video grid** (≤ 12 video tiles default), **subgrid** (camera-off people + overflow). Empty areas collapse. Self first, then join order; a screen share is a separate tile from the sharer's camera. | [Whereby grid logic](https://docs.whereby.com/reference/react-hooks-reference/guides-and-concepts/grid-logic) |
| **LiveKit Components** (Apache-2.0) | `GRID_LAYOUTS`: 1×1; 1×2 portrait; 2×1 landscape; 2×2 ≥ 560 px; 3×3 ≥ 700; 4×4 ≥ 960; 5×5 ≥ 1100; pick the smallest layout that fits the count and orientation; if the container is narrower than `minWidth`, drop to a smaller layout and paginate. LiveKit Meet app is Apache-2.0 too. | [grid-layouts.ts](https://raw.githubusercontent.com/livekit/components-js/main/packages/core/src/helper/grid-layouts.ts), [LICENSE](https://raw.githubusercontent.com/livekit/components-js/main/LICENSE), [GridLayout](https://docs.livekit.io/reference/components/react/component/gridlayout), [usePagination](https://docs.livekit.io/reference/components/react/hook/usepagination.md), [livekit-examples/meet](https://github.com/livekit-examples/meet) |
| **Daily Prebuilt** | Desktop grid 4–24 tiles/page; **mobile shows ≤ 3 per page, swipe for more**, home page = active speaker + screen share; sidebar values: people, chat, network, breakout. | [Customizing Prebuilt](https://docs.daily.co/docs/prebuilt/customizing-daily-prebuilt), [changelog 2021-07](https://docs.daily.co/changelog/016-2021-07-07) |
| **Jitsi** | Vertical filmstrip beside the stage (vertical space is scarcer); tile view caps 5 wide; stage view triggers on screen share / threshold / pin; resizable filmstrip. | [Jitsi blog](https://jitsi.org/?p=1053), [PR #14504](https://www.github.com/jitsi/jitsi-meet/pull/14504), [JaaS 2022](https://developer.8x8.com/jaas/docs/24-march-2022-release) |
| **Tuple** | Redesign found >25 in-call states; the "End" button was unclear; prototyped in HTML with mock data per state. | [Tuple blog](https://tuple.app/blog/redesign) |
| **Around** (shut 31 Mar 2025) | Floating circular heads beside work; features folded into Miro. Lesson: the "call beside your work" mode is the ongoing-call bar + Document PiP, not a separate product. | [AlternativeTo](https://alternativeto.net/news/2025/1/the-video-call-app-around-is-shutting-down-just-over-a-year-after-its-acquisition-by-miro) |
| **Cal Video** | Daily-powered, minimal grid ↔ speaker. | [Cal blog](https://cal.com/blog/what-exactly-is-cal-video) |
| **Document Picture-in-Picture** | Any HTML in an always-on-top window (Chrome/Edge 116+, not Firefox/Safari). **Chrome 120+: auto-PiP when the user switches tab** if the page registered `mediaSession` `enterpictureinpicture` and is capturing camera/mic. Window opens unfocused and closes when the tab is visible. | [MDN](https://developer.mozilla.org/docs/Web/API/Document_Picture-in-Picture_API), [Chrome docs](https://developer.chrome.com/docs/web-platform/document-picture-in-picture), [auto PiP](https://developer.chrome.com/blog/automatic-picture-in-picture?hl=en), [Stream cookbook](https://getstream.io/video/docs/react/ui-cookbook/document-pip/) |

**Synthesis (all sources agree):** fewer visible controls, mic/cam/share as the core group,
Leave set apart, settings and host tools in a side panel (never a modal over the stage), controls
that recede when idle, content gets the space, faces cropped smartly, hands queue in order and
drop after speaking, viewers are a role not a different product.

---

## 2. Whiteboards and the tablet board

### 2.1 Licences
- **tldraw**: production use forbidden without a trial/commercial key; key enforcement and
  watermark measures may not be disabled ([LICENSE.md](https://raw.githubusercontent.com/tldraw/tldraw/main/LICENSE.md)). Do not adopt; reading its public blog for ideas is fine.
- **Excalidraw**: MIT ([LICENSE](https://raw.githubusercontent.com/excalidraw/excalidraw/master/LICENSE)); 0.18.1 is a security patch (Mermaid XSS CVE-2025-54881). `@excalidraw/laser-pointer` gives a tapered outline (size 2, streamline 0.42, simplify 0.1, `sizeMapping`) ([README](https://cdn.jsdelivr.net/npm/@excalidraw/laser-pointer@1.3.2/README.md)). Palette is based on Open Color, colour picker redesign #6216 with "top picks" ([Excalidraw year three](https://plus.excalidraw.com/blog/year-three)).
- **perfect-freehand** 1.2.x: MIT. Options: `size` 8, `thinning` 0.5, `smoothing` 0.5, `streamline` 0.5, `simulatePressure` true, `easing`, `start/end {cap, taper, easing}`, `last` ([repo](https://github.com/steveruizok/perfect-freehand)). Already installed and used by `pages/hand/ink`.

### 2.2 Toolbars, colour and hand placement
| Source | Finding |
|---|---|
| Apple HIG — Apple Pencil | **Mark the moment the pencil touches** (no mode first); controls must respond to the pencil too; **avoid placing controls where either hand covers them; let people move them**; hover preview shows the mark's size/colour at a mid value, never acts; double-tap = eraser toggle by default, never destructive; in compact width put undo/redo in a toolbar and support 3-finger undo; when drawing on a PDF/photo, **don't auto-adapt ink colours to dark mode** ([HIG](https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble.md)). |
| Goodnotes floating toolbar (Sep 2025) | Large user backlash: floating bar **covers the page**, sits in peripheral vision, only **six colours visible** → more taps; users asked to dock it and pin favourites ([feedback](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/50550846--sep-2025-launch-new-toolbar-suggestions), [revert request](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes/suggestions/50513622-switch-back-to-goodnotes-6)). Lesson: a **docked** thin bar on the edge, with a favourites row. |
| Concepts | Tool wheel: 8 tools + undo/redo, current colour in the centre; can dock to a corner or **snap to an edge as a classic bar** ([manual](https://concepts.app/manual/yourworkspace)). |
| FigJam / Figma UI3 | Bottom toolbar; users repeatedly asked to move/dock it ([forum](https://forum.figma.com/archive-21/what-are-your-thoughts-on-the-toolbar-being-moved-to-the-bottom-of-the-screen-2052)). Lesson: let the teacher put the bar left/right/top. |
| Notability laser | Tail / No tail modes, colour and size settings; Presentation Mode hides all toolbars from the audience ([Ginger Labs](https://support.gingerlabs.com/hc/en-us/articles/5871329959066-Laser-Pointer)). |
| Goodnotes laser | Trail vanishes shortly after (≈ 1 s); users ask for **longer-lasting trails** and other colours ([support](https://support.goodnotes.com/hc/en-us/articles/7353727934223), [feedback](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/45471235-presentation-mode-laser-trails-remove-all-erase)). |
| Microsoft Whiteboard | Ink toolbar holds pens, highlighters, arrows, laser; ink-to-shape stays erasable ink with haptic confirm ([Draw and ink](https://support.microsoft.com/en-US/whiteboard/draw-and-ink-in-whiteboard)). |
| Explain Everything | Record button bottom of canvas; per-slide recordings; timeline with audio/annotation tracks; zoom while recording without the recording zooming ([MIT Sloan guide](https://mitsloanedtech.mit.edu/support/how-to-use-explain-everything-for-digital-whiteboarding)). |
| Loom drawing | Annotations auto-disappear after 5 s ([Atlassian](https://community.atlassian.com/learning/lesson/create-more-engaging-videos-with-advanced-recording-features-in-loom)). |

### 2.3 Laser — the best published behaviour (tldraw's own write-up)
tldraw replaced the "constant-length tail" laser because it **erased marks while you were still
annotating**. New behaviour: strokes stay while you keep drawing; lifting the pen ends a stroke
but not the session; after **1.2 s idle** the whole session fades **together**, with a removal
rate set so every session takes the same time, on an **ease-in** curve; Escape or switching tool
clears at once ([tldraw blog](https://tldraw.dev/blog/redesigning-lasers); scribble default fade
500 ms, [docs](https://tldraw.dev/sdk-features/scribble)). We copy the *behaviour* (ideas are not
licensed), implemented in our own code. Our `Board.tsx` today does the old fixed 700 ms tail.

### 2.4 Pen feel on the web (iPad Safari, Android Chrome)
- Pointer Events, not touch events; read `pressure` (guard 0), `tiltX/tiltY`; twist and Pencil
  Pro hover are **not** exposed in Mobile Safari ([Apple forums 776468](https://developer.apple.com/forums/thread/776468), [760238](https://developer.apple.com/forums/thread/760238), [WebKit 296943](https://bugs.webkit.org/show_bug.cgi?id=296943)).
- **Scribble** can swallow pointer events on iPadOS; `touch-action: none` on the canvas, handle
  `pointercancel`, and tell the teacher to turn Scribble off if strokes drop
  ([Apple forums 662874](https://developer.apple.com/forums/thread/662874), [WebKit 217430](https://bugs.webkit.org/show_bug.cgi?id=217430), [DEV](https://dev.to/skyjinxx/ipados-scribble-interfering-with-apple-pencil-canvas-drawing-in-web-browsers-3ba7)).
- `getCoalescedEvents()` for full-rate points (already used), `getPredictedEvents()` to draw a
  few ms ahead, and a `desynchronized: true` 2D context (check `getContextAttributes()`; no DOM
  above an alpha canvas; >50 ms latency breaks hand-eye feel) ([Chrome desynchronized](https://developer.chrome.com/blog/desynchronized.md.txt), [Ink enhancement](https://wicg.github.io/ink-enhancement), [aligned input](https://developer.chrome.com/blog/aligning-input-events?hl=en)).
- Palm rejection: once a `pen` pointer is seen, ignore `touch` for drawing but allow two-finger
  pan/zoom (already the `penSeen` rule).
- PDF pages: iOS Safari caps one canvas at **16,777,216 px** and total canvas memory (~256 MB on
  older iOS); oversize renders blank. Render each PDF page at `min(dpr, cap)` and tile/free
  off-screen pages ([pqina](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/), [pqina total](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/), [pdf.js #9570](https://www.github.com/mozilla/pdf.js/issues/9570)).

---

## 3. Recorder and player

| Source | Finding |
|---|---|
| **Loom** | Camera bubble sizes (3 in extension, 5-step slider elsewhere), pause/resume (`⌥⇧P`), restart (`⌥⇧R`), draw (`⌘⇧D`, vanishes after 5 s), click highlights ([resize](https://support.atlassian.com/loom/docs/resize-your-camera-on-the-chrome-extension/), [pause](https://support.atlassian.com/loom/docs/pause-and-resume-while-recording/), [shortcuts](https://support.atlassian.com/loom/docs/use-looms-keyboard-shortcuts/), [modes](https://support.atlassian.com/loom/docs/use-looms-different-capture-modes/)). |
| **Screen Studio** | Auto zoom on actions, bigger smoothed cursor, background (wallpaper/solid), padding, roundness, inset, shadow ([screen.studio](https://screen.studio/), [changelog](https://screen.studio/changelog)). Presentation-only polish fits our "no re-encode" rule. |
| **Tella** | Layouts per clip type: Camera bubble, Side-by-side, TV presenter, Cut out; camera crop keeps the bubble shape; "apply to matching clips" ([layouts](https://www.tella.com/help/editing/use-layouts), [camera frame](https://www.tella.com/help/editing/adjust-your-camera-frame)). |
| **Descript** | Dock recorder: choose screen/camera/mic/system audio; camera preview movable while recording; Cancel deletes ([screen recorder](https://help.descript.com/record/screen-recorder), [editor recorder](https://help.descript.com/record/editor-recorder)). |
| **Cap** | AGPLv3 overall (MIT only for `cap-camera*`, `scap-*` crates) — **do not copy app code** ([repo](https://github.com/CapSoftware/Cap)). Instant vs Studio mode is a good mental model. |
| **Vidstack** | MIT but **security-only maintenance**; teams moved to **Video.js 10** ([vidstack/player](https://github.com/vidstack/player)). |
| **Video.js 10** | **Apache-2.0** ([LICENSE](https://raw.githubusercontent.com/videojs/v10/main/LICENSE)); `@videojs/react`; skins `VideoSkin` (frosted), `MinimalVideoSkin`; skins added as **editable files via the shadcn CLI**; React player 18 kB gz ([beta post](https://videojs.org/blog/videojs-v10-beta-hello-world-again), [Mux: five players one future](https://www.mux.com/blog/five-players-one-future-how-we-re-building-video-js-v10), [Plyr design](https://www.mux.com/blog/sweating-the-pixels-how-plyr-s-design-philosophy-is-shaping-video-js-v10)). Site shows 10.9.0 ([videojs.org](https://videojs.org/)). Chapters/thumbnail support not confirmed in v10 docs read — check before adopting. |
| **Media Chrome / Mux Player** | Media Chrome MIT, chapters (`addChapters`), storyboard thumbnails via VTT; **Mux Player for web in maintenance**, Mux recommends Video.js ([npm](https://npmjs.com/package/media-chrome), [Mux themes](https://www.mux.com/docs/guides/player-themes.md), [releases](https://www.mux.com/docs/guides/player-releases-web.md)). |
| **YouTube chapters** | ≥ 3 chapters, first at 0:00, each ≥ 10 s, ascending; bar split by gaps; hover shows chapter title + time; drag up shows thumbnail row ([help](https://support.google.com/youtube/answer/9884579), [seeking](https://support.google.com/youtube/answer/12825599)). |

**Recommendation:** keep the own player (`explain/Player.tsx`) but rebuild its chrome on
**Video.js 10 Minimal skin** (Apache-2.0, shadcn-style editable files) if chapters work there;
otherwise **media-chrome** (MIT) which has chapters + storyboard today. Drop vidstack from the
05 recommendation. Enforce YouTube's chapter rules in the studio (≥ 10 s, first at 0:00).

---

## 4. The premium spec (Ink direction)

### 4.0 Shared tokens for every Live surface
| Token | Dark | Light | Note |
|---|---|---|---|
| `--lv-stage` | `#0b0b0a` (warm black) | `#141413` | Stage is dark in **both** themes (Meet/FaceTime/Zoom/Teams). Only side panels follow the theme. |
| `--lv-tile` | `#1a1a18` | `#1f1f1d` | Camera-off tile fill, solid (`--ui-solid` on dark) |
| `--lv-scrim` | `rgb(0 0 0 / .45)` | same | Name pill and bottom fade (HIG dim) |
| `--lv-ink-on-stage` | `#f4f1ea` paper | same | All glyphs/labels on the stage |
| `--lv-speaking` | 2 px inset ring, paper at 90% | same | No colour glow |
| `--lv-leave` | `state-error` step 9 (ruby) | same | The only saturated fill on the stage |
| `--lv-live` | ruby dot 8 px | same | "Live"/recording state; text label always beside it |
| Radius | tiles 14 px, bar 20 px, buttons full/12 px | | |
| Gap | tiles 6 px; stage padding 12 px (phone 6 px) | | |
| Motion | 160 ms ease-out (state), 220 ms (panels), reactions 1.6 s; all opacity/transform; reduced motion = instant | | |
| Type | Title: serif display 20 px; labels: interface 13 px; numbers tabular (timer, counts) — **no mono** except room code? → No: room code in interface face with letter-spacing 0.04em and tabular digits | | |

Icons: lucide, 20 px, 1.75 stroke; only on stage controls and board tools. Text everywhere else.

### 4.1 /live lobby
**Desktop (≥ 1024):** 12-col, max 1120.
- Left (7 cols): eyebrow "Live" (13 px muted) → serif headline "Study together." (one line, the
  full stop in clay — the signature) → one sentence. Below: **two cards side by side** (solid):
  "Study room" (video/voice, up to N) and "Live lecture" (you teach, they watch) — each with one
  line and a `Start` ink button inside; the lecture card also notes "Opens your tablet board".
  This replaces "Start a room or lecture" + the dialog step.
- Right (5 cols): "Join with a code" field (ledger-line search style, 3-group code auto-formats
  `abc-defg-hij`, paste-detect, Enter joins) + "Scan to join from phone" link that opens a QR.
- **Live now**: list rows (not cards): host avatar, room name, kind, people count, started "12 min
  ago", `Join` text button. Empty state: one line + "Start one" link; no orphan sentence.
- **Recent**: rows with title (editable name, else "Study room · 16 Dec"), duration, people
  faces (max 3), `Rejoin` if still open. 5 rows, "Show all".
- Drop the four feature tiles to a single "How Live works" fold at the bottom; delete the
  "5 devices" footnote (show it only to the host inside the room as a capacity hint).
**Tablet:** same, cards stack 2-up. **Phone:** headline, two start cards stacked, join field,
lists. Dock stays.
States: loading (row skeletons), offline (banner "You're offline"), ongoing call (the
ongoing-call bar on top + "Return to room" card first).

### 4.2 Pre-join (green room)
Meet green room + Riverside lobby + LiveKit `PreJoin` blueprint (Apache-2.0).
- Desktop: preview 16:9 at 640 px on `--lv-stage`, mirrored, live mic meter as a thin 2 px bar
  under it; mic and camera toggles **on the preview** (round 44 px glass, bottom centre), device
  menus as carets beside them; "Check audio and video" opens a 10-second self-test (speak →
  playback) using `selftest.ts`. Right column: room title (serif), who is inside (faces +
  names), your name field, `Join now` ink primary, secondary "Join with voice only". Lecture
  viewers see **no device step**: "Watch the lecture" + name only.
- States: permission prompt (explain why, with a picture of the browser prompt), denied (how to
  re-enable per browser), no camera, camera in use by another app, waiting room ("Asking to
  join… the host will let you in" with a calm progress line, Cancel), room full, room ended,
  removed.
- Phone: preview full-width 3:4, controls under it, Join sticky at bottom.

### 4.3 Room stage
**Layout engine:** Whereby's three areas + LiveKit's grid table.
1. *Presentation area* (screens, board, pinned): largest; fits each share to its real aspect
   (already done), up to 2 side by side when two people share.
2. *People*: when anything is presented → filmstrip **right** on landscape (Jitsi vertical,
   160–220 px wide, scroll), **below** on portrait. Otherwise the grid fills the whole stage
   using `selectGridLayout` thresholds (1×1, 2×1, 2×2 ≥ 560, 3×3 ≥ 700, 4×4 ≥ 960, 5×5 ≥ 1100)
   and **tiles grow to fill height** (no centred band). Tiles keep 16:9 on landscape cells and
   crop to faces on portrait cells (Meet) with a "Show my full video" opt-out.
3. *Subgrid*: camera-off people collapse into a row of 56 px avatar chips with speaking rings
   once there are > 6 people ("Hide tiles without video", Meet).
- Alone in the room: your tile is **small (self-view corner, 240 px)** and the centre is the
  invite card (§4.7), not a 50/50 split.
- Self-view: floating 200 px tile, draggable to 4 corners (snap), mirrored, menu: Hide self
  view / Show my full video. Others still see you.
- Tile anatomy: video `object-fit: cover`; bottom-left name pill (13 px, `--lv-scrim`, 6 px
  radius): name · mic-off glyph (only when off) · hand with queue number; top-right on hover/focus
  only: Pin, Full screen, ⋯ (host: Mute, Let speak, Remove). Speaking = 2 px paper inset ring
  fading in 120 ms. Weak connection = a 3-bar glyph in the pill turning amber, tooltip text
  (LiveKit `ConnectionQualityIndicator` model). Camera-off tile: solid `--lv-tile` with 72 px
  avatar and a soft audio ring (opacity only). No "Host" chip in the pill — role shows in People.

### 4.4 Control bar
- Floating, centred, 56 px tall, 20 px radius, solid dark material over the stage
  (`--ui-elev-2`), **no labels under icons** (tooltip + accessible name carry the text; labels
  appear on hover ≥ 600 ms, and permanently via Appearance "Show button names" for those who
  want it).
- Order (Teams 2026 / Meet): `[Mic ▾] [Camera ▾] [Share]` · gap · `[React + hand]` `[Chat]`
  `[People]` `[⋯]` · 16 px gap · `[Leave]`. Leave is a ruby **rounded rectangle 64×44** with
  phone-down glyph — the only colour; Off-state of mic/cam = **inverted fill (paper bg, ink
  glyph, slash)** + shape change circle→rounded square (Meet M3).
- React + hand combined (Riverside): popover with 6 reactions (row) and "Raise hand" as a
  full-width button under them; keyboard `Ctrl+Alt+H` for hand.
- ⋯ opens the **right panel** on "Tools" (Zoom 6.7): Whiteboard, Code pad, Timer, Poll,
  Question, Tablet, Layout, Captions, Settings, Host controls. Never modal over the stage.
- Share: two-step (Teams): pick screen/window/tab or "Board" or "Tablet", preview, `Share`.
  While sharing, a pill top-centre: "You're presenting · Stop" (already exists, restyle).
- Auto-hide after 3 s idle while something is presented (FaceTime 26 recede; Riverside Focus);
  never hides on keyboard focus, under reduced motion, or on touch until tapped.
- Phone: bar = Mic, Camera, React, ⋯, Leave (Meet mobile); hand inside ⋯ (top, large), share
  in ⋯; ⋯ is a bottom sheet with large buttons.

### 4.5 Top bar (room)
48 px, theme surface: back (BackButton), serif room title (editable by host), then muted meta:
`● Live` (ruby dot + word, lectures only) · `12 watching` / `4 people` · timer (tabular
interface face). Right: connection glyph (only when weak), layout switch (Auto / Grid / Speaker),
`Invite` (single place), panel toggle. Remove the bottom-left count and "Small room" text.
Recording/transcribing (if ever added): ruby dot + "Recording" text, visible to everyone.

### 4.6 Right panel
- 360 px, theme surface, solid; header is a **segmented control of icons + tooltip** when > 4
  sections, or a select-style menu "Chat ▾" on narrow; never truncated text tabs. Sections:
  Chat, People, Tools (Whiteboard, Code pad, Timer, Poll, Question, Tablet, Captions), Settings.
  Invite is not a tab (it is the top-bar button sheet).
- **People**: "Hands (2)" first, in order raised with Allow/Lower (Meet order; Discord
  requests); then Speakers/Contributors, then Viewers (collapsed with count for lectures). Hand
  lowers automatically after the person speaks for 3 s, with "Keep hand up" toast (Meet).
- **Chat**: ledger input, Enter sends; code blocks in mono; links preview; new message chip when
  scrolled up.
- **Poll**: own column (rule kept); bars in ink with tabular %, your vote marked with a full
  stop. **Timer**: big tabular serif numerals; chip in top bar while running.
- Phone: panel is a full-height sheet with a drag handle; back returns to stage.

### 4.7 Invite (empty room + sheet)
Solid card (no dashed line), centred in the stage when alone: serif "Invite your study group",
the code in interface face (e.g. `nax-aber-fis`, 24 px, tabular, 0.04em) with a copy icon,
primary `Copy link` (ink), secondary `Ring friends` (opens the friend picker, `Invite.tsx`),
tertiary `Share…` (ShareSheet). QR 160 px **black on paper**, logo knock-out allowed, caption
"Scan to join from a phone". Same component in the top-bar Invite sheet.

### 4.8 Reactions, hands, captions
- Reactions rise from the bottom-right of the sender's tile (or stage corner) in one column,
  1.6 s, opacity + 40 px translate, max 5; reduced motion = fade only. Use the system emoji set
  (they are content, not icons).
- Hands: hand glyph + order number in the tile pill; toast to host "Riya raised a hand · Let
  speak"; lecture viewers' hands only in People + toast.
- Captions (browser speech, Settings toggle): bottom-centre over the stage, max 2 lines, 18 px
  interface face, `--lv-scrim` box; size/background options (Meet 2025).

### 4.9 Live lecture
Roles: host/co-host teach, viewers watch (server already enforces).
- **Teacher view:** before going live: "Waiting room for your class" — big board/tablet QR card
  on the left (§4.11), a short checklist right (Mic ✓, Tablet joined ✓, Board open ✓) and one
  ink `Go live` button. After: stage = board (or screen) full size; teacher's camera as a 200 px
  bubble bottom-left over the board (Loom/Tella "camera bubble"), people strip replaced by
  "Hands" queue panel; top bar `● Live · 34 watching · 12:04`.
- **Viewer view:** board full stage, teacher bubble, chat panel open by default on desktop
  (YouTube/Twitch pattern), bar = React+Hand (primary, ink), Chat, Captions, ⋯, Leave. "Let
  speak" moment: a sheet "The teacher invited you to speak — Turn on mic · Not now" (Discord
  invite needs accept) then the device check inline.
- Phone viewer: stage top (16:9), chat fills below (portrait), hand button floats on stage.

### 4.10 Incoming call and ongoing-call bar
- Incoming (full screen when the tab is focused): `--lv-stage`, caller avatar 120 px, serif
  name, "is calling you · Video" muted, two 64 px round buttons: Decline (ruby) left, Accept
  (jade) right, plus "Message instead" text link; ring sound respects mute; unfocused tab →
  Web Push + a compact toast (Sonner) with Accept/Decline.
- Ongoing-call bar (40 px top strip in the app frame): ruby/jade 6 px dot, room name, tabular
  timer, mic toggle, `Return`, `Leave`. Offer **Document PiP** on Chrome/Edge ("Pop out" in ⋯)
  and register `mediaSession` `enterpictureinpicture` so the call floats automatically when the
  user switches tabs (Chrome 120+); Safari/Firefox fall back to the bar.

### 4.11 Tablet board (iPad / Android, `/live/d/<token>`)
Principles: paper first, chrome thin and **docked**, everything moves out of the writing hand.
- **Paper**: edge to edge, no card frame. Light: paper `#fbfaf6`; dark: `#161614` with ink
  in paper colour — but PDF/photo pages keep their original colours (HIG).
- **Tool rail**: vertical, 56 px wide, docked to the **non-writing edge** (setting "I write
  with my right/left hand"; default right-handed → rail on the left), solid material, 44 px
  targets. Top to bottom: Pen, Highlighter, Eraser, Laser, (divider), Undo, Redo, (divider),
  Colour well (current colour ring) → popover. Selected tool = paper-inverted fill, not an
  outline. Laser glyph = a dot with short trail (custom 20 px glyph) not the pointer arrow.
- **Colours**: Ink (black/paper) + 4 muted inks from Radix step 10–11: indigo, ruby, jade,
  amber; shown as 4 favourites in the rail's popover with 3 sizes (2, 4, 8 px base) as
  dots-in-rings; highlighter at 35% with multiply (light) / screen (dark). No purple/orange
  rainbow.
- **Top strip** (44 px, collapsible to 0 with a chevron or two-finger tap): left "Page 3 of 7"
  button → opens the **page strip** (bottom sheet of thumbnails, drag to reorder, + New page,
  Open PDF or photo, background: blank / grid / lines / dots); right: `● Live` + viewers count,
  Board | Camera segmented, `Stop sharing` (ruby text), `Leave` (text).
- **Pen feel**: perfect-freehand `size` = base × device scale, `thinning 0.6`, `smoothing 0.5`,
  `streamline 0.45`, `simulatePressure: false` when `pointerType === 'pen'` (real pressure),
  `true` for finger/mouse; `start.taper 0`, `end.taper 12` for a gentle lift-off; draw live
  strokes on a `desynchronized` canvas and commit to the page bitmap on pointerup;
  `getCoalescedEvents` + `getPredictedEvents` (predicted points drawn but not committed).
- **Palm rejection**: keep `penSeen`; while a pen is down ignore all touch; two-finger pan/pinch
  zoom (0.5–4×) always allowed; three-finger tap = undo (HIG).
- **Eraser**: stroke eraser default (whole stroke), long-press for pixel eraser; double-tap on
  Pencil 2/Pro is unavailable on the web, so offer "Hold the eraser button" instead.
- **Laser (tldraw behaviour)**: strokes persist while drawing; 1.2 s idle → all fade together
  over 500 ms ease-in; Esc/tool switch clears; colour ruby at 90% with a 2 px paper halo for
  contrast on any page; tail option "Dot only".
- **PDF/photo**: pdf.js only when opened; render at `min(devicePixelRatio, 2)` and cap each page
  canvas below 16.7 MP; only the current ±1 pages kept as bitmaps.
- **States**: connecting ("Joining Live lecture…" with mark loader), joined (toast "Your board
  is live — students see it"), reconnecting (amber strip "Reconnecting… your writing is kept"),
  ended ("The class ended" + Close), token expired, Scribble warning (once, if pointer events
  drop: "Turn off Scribble in Settings › Apple Pencil for smoother writing").
- **Phone** (rare): rail becomes a bottom bar of 5 tools; page strip in ⋯.

### 4.12 Room whiteboard (desktop)
Same component as the board with the rail on the left of the presentation area, plus shapes
(line, arrow, rectangle, ellipse) and text later; if a full infinite canvas is wanted, embed
**Excalidraw 0.18.1 (MIT)** themed to tokens — never tldraw.

### 4.13 Video explanations — recorder
- Entry sheet (side sheet on the question/lesson): segmented source picker `Camera · Screen ·
  Screen + face · Board (+ face) · Upload · iPad` (icons + words), device selects, a **preview
  with the face bubble** (circle, S/M/L = 120/160/220 px, drag to any corner, Loom), `Record`
  ink button. Tella-style layout choice for screen+face: Bubble / Side by side.
- Countdown 3-2-1: serif numerals 96 px centred, fade per second; skippable with Space.
- Recording pill (bottom centre, dark solid, 44 px): ruby dot + "Recording" + tabular time ·
  Pause (`⌥⇧P`) · Restart (`⌥⇧R`, confirm) · Stop (ink) · Discard (text). Hides with Focus mode
  after 3 s; never hides the time.
- Review/trim: preview on top; filmstrip timeline (thumbnails every N s) with two ink handles,
  cut parts at 40% opacity; chapter ticks you add with `M` at the playhead, each a row in a list
  (title field + time); rules enforced (first at 0:00, ≥ 10 s, ≥ 3 to show on the bar —
  YouTube). Upload with resumable progress line + "You can leave this page".
- Presentation polish (numbers the player honours, no re-encode, Screen Studio idea): screen
  recordings play inset on the paper/ink background with 12 px radius and shadow.

### 4.14 Video explanations — player
- Frame on `--lv-stage`, 12 px radius; bottom scrim black 0→55%; controls appear on
  hover/focus, 2 px progress growing to 4 px, **chapter segments with 2 px gaps**, hover shows
  chapter title + time (+ storyboard thumbnail if made); left: play, ±10 s, time (tabular);
  right: speed (0.75–2×), captions, PiP, full screen. Keyboard: Space/K, J/L, ←/→ 5 s, M, F, C,
  0–9. Below the video: chapters list (click to seek), author, "Helpful" and "Report" quiet text
  buttons. Build on Video.js 10 Minimal skin (Apache-2.0) or media-chrome (MIT).

### 4.15 Every state checklist (Tuple found 25+ for a two-person call)
Joining, waiting room (both sides), admitted, denied, alone, 2, 3–6, 7–25, 25+ (paged),
screen shared by you / other / two people, board on, tablet joined, weak network (self /
others), reconnecting, mic/cam denied, device unplugged, speaking while muted ("You're muted"
toast, once), hand raised (queue n), let speak, lecture pre-live / live / ended, host left
(transfer), removed, room full, room ended, PiP open, ongoing-call bar, incoming call
(focused / background / push), offline. Each needs a screenshot in the crawl in light, dark and
360 px.

---

## 5. Code to use (licences checked)
| Need | Use | Licence |
|---|---|---|
| Grid maths, device menus, prejoin, connection quality | `@livekit/components-core`/`-react` as blueprint or direct (already have `livekit-client` 2.25) | Apache-2.0 |
| Ink | `perfect-freehand` 1.2.x (installed) | MIT |
| Full canvas board (optional) | `@excalidraw/excalidraw` 0.18.1 | MIT |
| Laser outline (optional) | `@excalidraw/laser-pointer` 1.3.x | check package licence before use (README omits it; repo is MIT) |
| Player | Video.js 10 (`@videojs/react`, shadcn-style skin files) or `media-chrome` 4.x | Apache-2.0 / MIT |
| PDF pages | `pdfjs-dist` 4.10 (installed) | Apache-2.0 |
| Floating call window | Document Picture-in-Picture (web platform) | — |
| Avoid | tldraw (commercial key + watermark), Cap app code (AGPLv3), vidstack (security-only) | — |

## 6. Sources (all read this pass)
Teams: [MC1317197](https://mc.merill.net/message/MC1317197) · [RM560321](https://mc.merill.net/message/RM560321?from=3&to=4) · [Teams adoption](https://adoption.microsoft.com/en-us/microsoft-teams/new-meeting-controls-experience/) — Zoom: [blog](https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/) · [news](https://news.zoom.com/zoom-workplace-simplicity-ui-updates/) · [VCU](https://blogs.vcu.edu/zoom/2025/12/16/new-simplified-interface-with-zoom-version-6-7-0/) — Meet: [controls 2024](https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html) · [mobile 2025](https://9to5google.com/2025/02/20/google-meet-controls-redesign) · [dynamic layouts](https://workspaceupdates.googleblog.com/2025/03/dynamic-layouts-for-google-meet.html) · [hand raise](https://support.google.com/meet/answer/10159750) · [viewers](https://support.google.com/meet/answer/13658394) · [captions](https://workspaceupdates.googleblog.com/2025/06/customizable-caption-styling-for-google-meet.html) · [green room](https://support.google.com/meet/answer/10409699) · [touch controllers 2025-12](https://workspaceupdates.googleblog.com/2025/12/refreshed-ui-google-meet-hardware-touch-controllers.html) — FaceTime: [9to5Mac](https://9to5mac.com/2025/08/21/facetime-in-ios-26-heres-everything-new/) · [MacRumors](https://macrumors.com/guide/ios-26-facetime) — Riverside: [studio](https://support.riverside.com/hc/en-us/articles/36653757939485-What-s-changed-in-the-studio) · [focus view](https://riverside.com/university-videos/focus-view) — Discord: [Stage FAQ](https://support.discord.com/hc/articles/1500005513722) — Whereby: [grid logic](https://docs.whereby.com/reference/react-hooks-reference/guides-and-concepts/grid-logic) — LiveKit: [grid-layouts.ts](https://raw.githubusercontent.com/livekit/components-js/main/packages/core/src/helper/grid-layouts.ts) · [LICENSE](https://raw.githubusercontent.com/livekit/components-js/main/LICENSE) · [meet](https://github.com/livekit-examples/meet) · [ConnectionQualityIndicator](https://docs.livekit.io/reference/components/react/component/connectionqualityindicator.md) — Daily: [customizing](https://docs.daily.co/docs/prebuilt/customizing-daily-prebuilt) · [mobile 2021](https://docs.daily.co/changelog/016-2021-07-07) — Jitsi: [filmstrip](https://jitsi.org/?p=1053) · [PR 14504](https://www.github.com/jitsi/jitsi-meet/pull/14504) — Tuple: [redesign](https://tuple.app/blog/redesign) — Around: [shutdown](https://alternativeto.net/news/2025/1/the-video-call-app-around-is-shutting-down-just-over-a-year-after-its-acquisition-by-miro) — Cal: [Cal Video](https://cal.com/blog/what-exactly-is-cal-video) — PiP: [MDN](https://developer.mozilla.org/docs/Web/API/Document_Picture-in-Picture_API) · [auto PiP](https://developer.chrome.com/blog/automatic-picture-in-picture?hl=en) · [Stream](https://getstream.io/video/docs/react/ui-cookbook/document-pip/).
Boards: [tldraw LICENSE](https://raw.githubusercontent.com/tldraw/tldraw/main/LICENSE.md) · [tldraw lasers](https://tldraw.dev/blog/redesigning-lasers) · [tldraw scribble](https://tldraw.dev/sdk-features/scribble) · [Excalidraw LICENSE](https://raw.githubusercontent.com/excalidraw/excalidraw/master/LICENSE) · [laser-pointer](https://cdn.jsdelivr.net/npm/@excalidraw/laser-pointer@1.3.2/README.md) · [perfect-freehand](https://github.com/steveruizok/perfect-freehand) · [Apple HIG Pencil](https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble.md) · [Goodnotes toolbar feedback](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/50550846--sep-2025-launch-new-toolbar-suggestions) · [Goodnotes laser](https://feedback.goodnotes.com/forums/191274-customer-suggestions-for-goodnotes-apple/suggestions/45471235-presentation-mode-laser-trails-remove-all-erase) · [Notability laser](https://support.gingerlabs.com/hc/en-us/articles/5871329959066-Laser-Pointer) · [Concepts](https://concepts.app/manual/yourworkspace) · [Figma forum](https://forum.figma.com/archive-21/what-are-your-thoughts-on-the-toolbar-being-moved-to-the-bottom-of-the-screen-2052) · [MS Whiteboard](https://support.microsoft.com/en-US/whiteboard/draw-and-ink-in-whiteboard) · [Explain Everything (MIT Sloan)](https://mitsloanedtech.mit.edu/support/how-to-use-explain-everything-for-digital-whiteboarding) · [desynchronized](https://developer.chrome.com/blog/desynchronized.md.txt) · [ink enhancement](https://wicg.github.io/ink-enhancement) · [Scribble bug](https://developer.apple.com/forums/thread/662874) · [Pencil Pro events](https://developer.apple.com/forums/thread/776468) · [canvas limit](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/) · [pdf.js 9570](https://www.github.com/mozilla/pdf.js/issues/9570).
Recorder/player: [Loom camera](https://support.atlassian.com/loom/docs/resize-your-camera-on-the-chrome-extension/) · [Loom shortcuts](https://support.atlassian.com/loom/docs/use-looms-keyboard-shortcuts/) · [Loom drawing](https://community.atlassian.com/learning/lesson/create-more-engaging-videos-with-advanced-recording-features-in-loom) · [Screen Studio](https://screen.studio/) · [Tella layouts](https://www.tella.com/help/editing/use-layouts) · [Descript recorder](https://help.descript.com/record/screen-recorder) · [Cap](https://github.com/CapSoftware/Cap) · [vidstack](https://github.com/vidstack/player) · [Video.js 10 beta](https://videojs.org/blog/videojs-v10-beta-hello-world-again) · [Video.js 10 LICENSE](https://raw.githubusercontent.com/videojs/v10/main/LICENSE) · [Mux five players](https://www.mux.com/blog/five-players-one-future-how-we-re-building-video-js-v10) · [media-chrome](https://npmjs.com/package/media-chrome) · [Mux releases](https://www.mux.com/docs/guides/player-releases-web.md) · [YouTube chapters](https://support.google.com/youtube/answer/9884579).

Unverified / to check before building: Video.js 10 chapter + thumbnail support; exact current
Goodnotes laser duration; `@excalidraw/laser-pointer` package licence field; Riverside and
UMich pages returned 403 to direct fetch (content taken from search summaries).
