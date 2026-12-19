/*
  Settings → Voice and Guru under Ink (pages/settings/VoicePage.tsx): built from
  the kit, never the old card, and sharing its state with that card through
  the hooks in voice/VoiceSettings.tsx so the two can't drift apart.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const src = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8');

test('Settings under Ink opens the kit page, not the old voice card', () => {
  const ink = src('pages/settings/SettingsInk.tsx');
  assert.match(ink, /lazy\(\(\) => import\('\.\/VoicePage'\)\)/);
  assert.ok(!/<VoiceSettings \/>/.test(ink), 'the old card is not drawn inside the new page');
});

test('the page uses the kit: switches, a segmented language choice, radio choices; no native inputs', () => {
  const page = src('pages/settings/VoicePage.tsx');
  for (const part of ['SwitchField', 'Segmented', 'RadioGroup', 'RadioChoice']) assert.ok(page.includes(part), part);
  assert.ok(!/<input\b/.test(page), 'no native checkbox or radio');
  assert.ok(!/from 'lucide-react'/.test(page), 'icons come through the one door');
  for (const id of ['voice', 'read-aloud', 'guru-here', 'speech-set']) assert.match(page, new RegExp(`id="${id}"`));
});

test('one source of state: both pages use the shared hooks', () => {
  const card = src('voice/VoiceSettings.tsx');
  const page = src('pages/settings/VoicePage.tsx');
  assert.match(card, /export function useVoiceEngines\(\)/);
  assert.match(card, /export function useOnDevice\(\)/);
  assert.match(card, /function VoicePicker\(\) \{\n  const \{[^}]+\} = useVoiceEngines\(\)/);
  assert.match(card, /= useOnDevice\(\)/);
  assert.match(page, /useVoiceEngines\(\)/);
  assert.match(page, /useOnDevice\(\)/);
});
