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
