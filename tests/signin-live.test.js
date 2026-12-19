// The sign-in page (owner, 2026-12-19): never static, one screen with no scrolling,
// the centred card alone over a dim, moving field of equations, providers full width.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../client/src/${p}`, import.meta.url), 'utf8')
const frame = read('components/auth/ink/AuthFrame.tsx')
const css = read('components/auth/ink/auth-ink.css')
const field = read('components/auth/ink/EquationField.tsx')
const auth = read('pages/auth/AuthInk.tsx')

test('the page is one screen tall and does not scroll', () => {
  const page = css.slice(css.indexOf(":root[data-ui='ink'] .ai-page {"), css.indexOf('}', css.indexOf(":root[data-ui='ink'] .ai-page {")))
  assert.match(page, /block-size: 100svh/)
  assert.match(page, /overflow: hidden/)
  assert.doesNotMatch(page, /min-height: 100dvh/)
})

test('no boxes beside the form: a dim field of equations behind it, with a pause', () => {
  assert.match(frame, /<EquationField /)
  assert.match(frame, /className="ai-pause"/)
  assert.doesNotMatch(frame, /LiveLesson|LessonCard|ArtSearch|ArtBfs|ai-decor/)
})

test('the field is varied, true, keeps clear of the form and stops when hidden', () => {
  const eqs = field.slice(field.indexOf('const EQS'), field.indexOf('const CODE')).match(/'[^']+'/g) || []
  assert.ok(eqs.length >= 30, `expected many equations, found ${eqs.length}`)
  for (const k of ['array', 'tree', 'graph', 'plot', 'matrix']) assert.match(field, new RegExp(`'${k}'`))
  assert.match(frame, /avoid="\.ai-col/)
  // The form can grow after pieces are placed (buttons load late): pieces it reaches fade out.
  assert.match(field, /lastCheck/)
  assert.match(field, /p\.life = Math\.min\(p\.life/)
  assert.match(field, /visibilitychange/)
  assert.match(field, /prefers-reduced-motion/)
})

test('Google and GitHub stay full width, one under the other', () => {
  assert.doesNotMatch(auth, /data-pair/)
  assert.doesNotMatch(css, /\[data-pair\]/)
})
