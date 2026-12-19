// The sign-in page (owner, 2026-12-19): never static, one screen with no scrolling,
// the centred card with live lesson cards beside it, providers full width.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../client/src/${p}`, import.meta.url), 'utf8')
const frame = read('components/auth/ink/AuthFrame.tsx')
const css = read('components/auth/ink/auth-ink.css')
const live = read('components/auth/ink/LiveLesson.tsx')
const auth = read('pages/auth/AuthInk.tsx')

test('the page is one screen tall and does not scroll', () => {
  const page = css.slice(css.indexOf(":root[data-ui='ink'] .ai-page {"), css.indexOf('}', css.indexOf(":root[data-ui='ink'] .ai-page {")))
  assert.match(page, /block-size: 100svh/)
  assert.match(page, /overflow: hidden/)
  assert.doesNotMatch(page, /min-height: 100dvh/)
})

test('two live lesson cards play beside the form, with one pause', () => {
  assert.equal((frame.match(/<LiveLesson /g) || []).length, 2)
  assert.match(frame, /<LessonStrip /)
  assert.match(frame, /<LessonsPause /)
  assert.doesNotMatch(frame, /LessonCard|ArtSearch|ArtBfs/)
})

test('every lesson writes a line of working on each step', () => {
  const frames = live.match(/\{ say: '[^']+', eq: </g) || []
  assert.ok(frames.length >= 18, `expected the lessons' frames, found ${frames.length}`)
  assert.match(live, /visibilitychange/)
  assert.match(live, /IntersectionObserver/)
})

test('Google and GitHub stay full width, one under the other', () => {
  assert.doesNotMatch(auth, /data-pair/)
  assert.doesNotMatch(css, /\[data-pair\]/)
})
