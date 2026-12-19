// The Live room in Nexora Ink (plan 05 §13, §16–§19; client/src/live/live-ink.css):
// a back arrow instead of the logo tile, one floating bar of icon buttons with Leave
// the only colour, gallery tiles that fill the stage, the alone state as an invite
// card with a floating self view, and icon tabs in the panel.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../client/src/${p}`, import.meta.url), 'utf8')
const room = read('live/ui/Room.tsx')
const stage = read('live/ui/Stage.tsx')
const css = read('live/live-ink.css')
const page = read('pages/live/LiveRoomPage.tsx')

test('the room page loads the Ink layer after the old styles', () => {
  assert.ok(page.indexOf("'@/live/live-ink.css'") > page.indexOf("'@/live/live.css'"))
})

test('top bar: a back arrow, no logo tile; controls are one named toolbar', () => {
  assert.doesNotMatch(room, /LogoMark/)
  assert.match(room, /aria-label="Back to Live \(the call keeps going\)"/)
  assert.match(room, /role="toolbar" aria-label="Call controls"/)
  assert.match(room, /aria-label="Leave call"/)
  assert.doesNotMatch(room, /lv-ctrl-left|lv-ctrl-right|Small room/)
})

test('panel tabs are icons with names, and Invite is not a standing tab', () => {
  assert.match(room, /\['chat', 'Chat', s\.unread, MessageSquare\]/)
  assert.match(room, /panel === 'invite' \? \(\[\['invite'/)
  assert.match(room, /title=\{label\}/)
})

test('gallery tiles fill the stage between 3:4 and 2:1', () => {
  assert.match(stage, /if \(mode === 'gallery' && !alone && main\.length > 0\)/)
  assert.match(stage, /tw \* th > best\.tw \* best\.th/)
  assert.match(stage, /if \(tw \/ th > 2\) tw = th \* 2/)
  assert.match(stage, /if \(tw \/ th < 0\.75\) th = tw \/ 0\.75/)
})

test('alone: the invite fills the middle and your camera floats in the corner', () => {
  assert.match(stage, /className="lv-stage lv-alone"/)
  assert.match(stage, /className="lv-selfview"/)
  assert.match(css, /\.lv-selfview \{[^}]*position: absolute/)
})

test('tile labels carry no Host chip and no idle meter', () => {
  assert.doesNotMatch(stage, /lv-role/)
  assert.match(stage, /p\.mic && speaking &&/)
})

test('Leave is readable: white on its red is at least 4.5:1', () => {
  const lum = (h) => {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const block = css.slice(css.indexOf('.lv-island .lv-ctrl.is-leave {'))
  const bg = block.match(/background: (#[0-9a-f]{6})/i)[1]
  assert.ok(1.05 / (lum(bg) + 0.05) >= 4.5, `white on ${bg}`)
})

test('before you join: a way back to Live, the preview named, and "Join with voice only"', () => {
  const pre = read('live/ui/PreJoin.tsx')
  assert.match(pre, /<Link to="\/live" className="lv-pre-back" aria-label="Back to Live">/)
  assert.match(pre, /aria-label="Your camera preview"/)
  assert.match(pre, /onClick=\{\(\) => join\(true\)\}/)
  // Voice only stops the camera and never hands it to the room.
  assert.match(pre, /if \(voiceOnly\) tracks\.current\.cam\?\.stop\(\)/)
  assert.match(pre, /const withCam = cam && !voice && !voiceOnly/)
})
