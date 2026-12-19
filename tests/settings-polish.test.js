// Settings polish (research note docs/redesign/polish/research/settings.md): an icon per
// page, phone rows with the page's line and an arrow, the real picture in Profile with
// "Choose a picture", and the old one-page Settings gone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../client/src/${p}`, import.meta.url), 'utf8')
const ink = read('pages/settings/SettingsInk.tsx')
const registry = read('pages/settings/registry.ts')
const profile = read('pages/settings/ProfilePage.tsx')
const app = read('App.tsx')

test('every settings page has an icon', () => {
  const ids = [...registry.matchAll(/\{ id: '([a-z]+)', title:/g)].map((m) => m[1])
  assert.ok(ids.length >= 10)
  const block = ink.slice(ink.indexOf('const PAGE_ICON'), ink.indexOf('}', ink.indexOf('const PAGE_ICON')))
  for (const id of ids) assert.match(block, new RegExp(`\\b${id}: [A-Z]`), `icon for ${id}`)
})

test('the list shows each page line (phones) and the name never wraps (wide screens)', () => {
  assert.match(ink, /className="st-nav-line">\{p\.line\}/)
  const css = read('pages/settings/settings-ink.css')
  assert.match(css, /\.st-nav-name \{[^}]*white-space: nowrap/)
})

test('Profile shows the picture people see, and the set can be chosen there', () => {
  assert.match(profile, /src=\{personPicture\(user\)\}/)
  assert.match(profile, /<AvatarPicker/)
  assert.match(profile, /avatar: formatAvatar\(id\), avatar_url: ''/)
  assert.match(profile, /toast\.undo\('Picture changed'/)
})

test('the old one-page Settings is gone', () => {
  assert.equal(existsSync(new URL('../client/src/pages/SettingsPage.tsx', import.meta.url)), false)
  assert.doesNotMatch(app, /<SettingsPage \/>/)
  for (const f of ['ProfileForm', 'PictureCard', 'PasswordForm', 'HandlesForm', 'LinkedAccounts', 'PreferencesForm', 'DangerZone']) {
    assert.equal(existsSync(new URL(`../client/src/components/account/${f}.tsx`, import.meta.url)), false, f)
  }
})
