/*
  Look v6 → v7 (docs/redesign/06 E6, D39): every saved look a member can have
  today becomes a valid Nexora Ink look, and the account keeps both looks side
  by side until the flip. Real saved looks: a v5 look as #119 wrote it, the
  v6 default, and one v6 look per old option (every text size, every reading
  face) read from the option tables themselves, so a new option can't slip by.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const theme = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', f)).href);
const D7 = { v: 7, textSize: 'md', readFont: 'book', reduceMotion: 'system', underlineLinks: false };

// A v5 look exactly as the Field Journal era saved it (client/src/theme/look.ts at 396829b2).
const V5 = {
  v: 5, style: 'journal', pattern: 'none', theme: 'parchment', accent: 'clay', font: 'geist', codeFont: 'jetbrains',
  solutionFont: 'caveat', textSize: 'large', cardStyle: 'flat', radius: 'rounded', iconSet: 'phosphor',
  iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle', appearance: 'light',
};

test('every old text size maps to Small, Default or Large', async () => {
  const { sanitizeLookV7, DEFAULT_LOOK } = await theme('look.ts');
  const { TEXT_SIZES } = await theme('fonts.ts');
  const want = { small: 'sm', default: 'md', large: 'lg', xl: 'lg' };
  for (const s of TEXT_SIZES) {
    assert.ok(s.id in want, `text size "${s.id}" has no v7 mapping: add it to sanitizeLookV7 and this test`);
    assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, textSize: s.id }).textSize, want[s.id], s.id);
  }
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, textSize: 'gigantic' }).textSize, 'md', 'unknown size → Default');
});

test('every old reading face maps by its kind: sans → Plain, serif → Book', async () => {
  const { sanitizeLookV7, DEFAULT_LOOK } = await theme('look.ts');
  const { READ_FACES } = await theme('fonts.ts');
  for (const f of READ_FACES) {
    const want = f.kind === 'sans' ? 'plain' : 'book';
    assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, readFont: f.id }).readFont, want, `${f.id} (${f.kind})`);
  }
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, readFont: 'theme' }).readFont, 'book', "the theme's face → Book");
});

test('a v5 and the v6 default look migrate; every retired option is dropped', async () => {
  const { sanitizeLookV7, sanitizeLook, DEFAULT_LOOK } = await theme('look.ts');
  assert.deepEqual(sanitizeLookV7(V5), { ...D7, textSize: 'lg' });
  // the same v5 look after the old look's own migration to v6
  assert.deepEqual(sanitizeLookV7(sanitizeLook(V5)), { ...D7, textSize: 'lg' });
  assert.deepEqual(sanitizeLookV7(DEFAULT_LOOK), D7);
  const out = sanitizeLookV7({ ...DEFAULT_LOOK, accent: 'jade', ink: 'soft', corners: 'round', tabStyle: 'pill', drawings: 'on' });
  assert.deepEqual(Object.keys(out).sort(), Object.keys(D7).sort(), 'only v7 fields remain');
});

test('the account keeps both looks; its Ink look wins, then this device, then migration', async () => {
  const { lookAccountValue, inkLookFromAccount, sanitizeLook, DEFAULT_LOOK } = await theme('look.ts');
  const ink = { v: 7, textSize: 'sm', readFont: 'plain', reduceMotion: 'on', underlineLinks: true };
  const value = JSON.parse(lookAccountValue(DEFAULT_LOOK, 'light', ink));
  // the old look reads its own fields back untouched
  assert.deepEqual(sanitizeLook(value), sanitizeLook(DEFAULT_LOOK));
  assert.equal(value.appearance, 'light');
  // Ink reads its own field, whatever this device holds
  assert.deepEqual(inkLookFromAccount(value, JSON.stringify(D7)), ink);
  // an account saved before Ink: this device's Ink look is newer, so it is kept…
  const before = { ...V5 };
  assert.deepEqual(inkLookFromAccount(before, JSON.stringify(ink)), ink);
  // …and with none on this device (or an unreadable one) the account's old look is migrated
  assert.deepEqual(inkLookFromAccount(before, null), { ...D7, textSize: 'lg' });
  assert.deepEqual(inkLookFromAccount(before, '{not json'), { ...D7, textSize: 'lg' });
  // a broken ink field never throws
  assert.deepEqual(inkLookFromAccount({ ink: { v: 7, textSize: 'huge' } }, null), D7);
});
