# Live: research note (2026-12-19)

Owner's ask: "improve the Live part". The room engine (video, voice, screens,
board, tablet QR, lectures) works and is unchanged; the lobby and the room's
chrome were still in the old look.

## Sources

- Google Meet's start page: "New meeting" sits beside a "code or nickname"
  field; an instant meeting starts in one click and skips extra steps; joining
  by code stays a second path.
  - https://workspaceupdates.googleblog.com/2021/01/join-meeting-with-new-options-on-google.html
  - https://9to5google.com/2021/01/08/new-google-meet-homepage/
- LiveKit's PreJoin (Apache-2.0, `@livekit/components-react`): a calm device
  check, plain labels, no decoration. Used as a pattern only (our pre-join
  already does this); no code copied.
  - https://docs.livekit.io/reference/components/react/component/prejoin

## What was built

| Part | Before | Now |
|---|---|---|
| Lobby | old `lv-*` look, pale blue button, plain empty line | Ink kit: `PageHeader` with the Live tile, `pm-card`s in the Live area colour (ruby) |
| Starting | always a long form | one tap: Study room, Voice room, Live lecture (Meet's instant meeting); "More options" opens the form (sc `Dialog`) |
| Joining | code field under the button | code field beside the start tiles |
| Live now (empty) | one grey line | the illustrated empty state (`Illustrated scene="live"`) with what to do |
| Room cards | old cards | `pm-card`: kind chip, people live, faces (`PersonAvatar`), Join or Open |
| Phone | four tall tiles | compact rows, so Live now stays in reach |
| Room and pre-join | mono for timer, counts, device names and the Invite button; corner ticks on the preview | the interface face with even-width digits; mono kept only for room codes people type; no ticks |
| Unnamed rooms | "Study room · Study room" | the kind is not repeated when the room is named after it |

## The room (second pass, 2026-12-19)

The owner's word: "go ahead with Live", then "improve the website as much as
possible". This is phase 12a's room chrome (plan 05 §13, §16–§19), built on the
room that already works; the media paths, the layouts' modes, hands, polls and
the board are unchanged. Sources are the plan's: Meet's 2024 controls
(https://workspaceupdates.googleblog.com/2024/06/updated-design-for-meeting-controls-google-meet.html),
Zoom 6.7 (https://www.zoom.com/en/blog/zoom-workplace-simplicity-ui-updates/),
Whereby's grid logic
(https://docs.whereby.com/reference/react-hooks-reference/guides-and-concepts/grid-logic)
and LiveKit's grid table (already ported in `live/layout.ts`, Apache-2.0).

| Part | Before | Now |
|---|---|---|
| Stage | follows the page colour; 16:9 tiles with empty bands above and below | near-black in both modes (§13); gallery tiles grow to fill the stage, kept between 3:4 and 2:1 |
| Alone | a 50/50 split with a dashed white invite box | the invite card in the middle, your camera floating small in the corner (240 px; 112 px on phones) |
| Tile label | paper tag, "Host" chip, an idle "•••" meter | a small dark scrim: name, mic-off when off, voice bars only while speaking |
| Speaking | accent outline | a light inset ring, never a glow |
| Control bar | 9 labelled 66×56 buttons in a grain tray; "2" and "Small room" stray at the sides | one floating dark bar of 44 px icon buttons (names in tooltips and for screen readers); mic or camera off = inverted light fill; device caret joined to the right; Leave the only colour, with its word (white on #CE2C31, 5.2:1) |
| Top bar | logo tile, mono "Invite" | a back arrow to Live (the call keeps going), the name in the interface face |
| Panel tabs | six text tabs that cut short ("Setti…"), Invite as a tab | icon tabs, the open one named; Invite opens from the top bar only |

Checked in a two-person room with fake cameras at 1440×900 (dark and light) and
390×844: axe 0 in the alone, two-people and chat states, no sideways scroll.
Guard: `tests/live-room-ink.test.js`.

**Before you join (§15)**, next pull request: a way back ("← Live"; before, the
page was a dead end without the browser's Back), the preview on the stage's
near-black with the room bar's dark 44 px buttons (off = inverted), a slim level
line, the room's name in the reading serif, a round Join button, and **Join with
voice only** (the camera is stopped, never handed to the room; Meet's green room,
https://support.google.com/meet/answer/10409699). axe 0 in light, dark and at
390 px.

Still to do from 12a: People groups and host menus (§19), the share sheet and phone
"More" sheet (§17), captions display, recording for everyone (§20).
