/*
  Theme quality gate.

  Every colour theme, in every mode it offers, and every accent override on
  every theme, must meet the WCAG contrast rules in client/src/theme/audit.ts.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const theme = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', f)).href);

test('eight tactile themes, each a whole design with its own palette in both modes', async () => {
  const { PALETTES, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES, STYLES, PATTERNS, DISPLAY_FACES } = await theme('styles.ts');
  const { UI_FONTS, CODE_FONTS } = await theme('fonts.ts');
  assert.equal(THEMES.length, 8, 'there are exactly eight themes');
  assert.equal(new Set(THEMES.map((t) => t.id)).size, 8, 'theme ids are unique');
  assert.equal(THEMES[0].id, 'aurora-silk', 'Aurora Silk, the default, comes first');
  assert.equal(new Set(PALETTES.map((p) => p.id)).size, PALETTES.length, 'palette ids are unique');
  const usedPalettes = new Set();
  for (const t of THEMES) {
    assert.match(t.id, /^[a-z0-9-]+$/, `${t.id} is not a safe attribute value`);
    assert.equal(t.kit, 'journal', `${t.id} dresses the page kit`);
    const p = PALETTE_BY_ID.get(t.bundle.theme);
    assert.ok(p, `${t.id}: palette ${t.bundle.theme} exists`);
    assert.ok(p.light && p.dark, `${t.id}: has a light and a dark mode`);
    assert.ok(!usedPalettes.has(p.id), `${t.id}: its palette is its own`);
    usedPalettes.add(p.id);
    assert.ok(PATTERNS.some((x) => x.id === t.bundle.pattern), `${t.id}: pattern ${t.bundle.pattern} exists`);
    assert.ok(UI_FONTS.some((f) => f.id === t.bundle.font), `${t.id}: font ${t.bundle.font} exists`);
    assert.ok(CODE_FONTS.some((f) => f.id === t.bundle.codeFont), `${t.id}: code font ${t.bundle.codeFont} exists`);
    for (const f of [t.displayFont, t.readFont].filter(Boolean)) {
      assert.ok(UI_FONTS.some((u) => u.id === f) || f in DISPLAY_FACES, `${t.id}: face ${f} exists`);
    }
    assert.ok(t.tagline && t.about && t.forWho, `${t.id}: has words for the theme card`);
  }
  const signature = THEMES.map((t) => `${t.displayFont}|${t.bundle.pattern}|${t.bundle.iconSet}/${t.bundle.iconStyle}`);
  assert.equal(new Set(signature).size, 8, 'every theme has its own type, material and icons');
  const studio = STYLES.find((s) => s.id === 'studio');
  assert.ok(studio && studio.hidden && !THEMES.includes(studio));
});

test('every theme meets the contrast rules in both of its modes', async () => {
  const { PALETTES } = await theme('palettes.ts');
  const { auditMode } = await theme('audit.ts');
  const failures = [];
  let checks = 0;
  for (const p of PALETTES) {
    for (const mode of ['dark', 'light']) {
      if (!p[mode]) continue;
      for (const r of auditMode(p[mode])) {
        checks++;
        if (!r.ok) failures.push(`${p.id}/${mode}: ${r.rule} = ${r.ratio} (needs ${r.min})`);
      }
    }
  }
  assert.ok(checks >= PALETTES.length * 2 * 30, `suspiciously few checks (${checks})`);
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every accent colour passes the accent rules on all eight themes, light and dark', async () => {
  const { ACCENTS, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES } = await theme('styles.ts');
  const { auditMode } = await theme('audit.ts');
  assert.ok(ACCENTS.length >= 10, 'a real choice of accents');
  assert.equal(new Set(ACCENTS.map((a) => a.id)).size, ACCENTS.length, 'accent ids are unique');
  const failures = [];
  for (const a of ACCENTS) {
    assert.match(a.id, /^[a-z0-9-]+$/);
    for (const t of THEMES) {
      const p = PALETTE_BY_ID.get(t.bundle.theme);
      for (const mode of ['dark', 'light']) {
        for (const r of auditMode(p[mode], a[mode])) if (!r.ok) failures.push(`${a.id} on ${t.id}/${mode}: ${r.rule} = ${r.ratio}`);
      }
    }
  }
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every text ink keeps 4.5:1 (muted text too) on all eight themes, light and dark', async () => {
  const { INKS, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES } = await theme('styles.ts');
  const { contrast, mixOklab, formatOklch } = await theme('color.ts');
  assert.ok(INKS.length >= 4);
  const failures = [];
  for (const ink of INKS) {
    for (const t of THEMES) {
      const p = PALETTE_BY_ID.get(t.bundle.theme);
      for (const mode of ['dark', 'light']) {
        const m = p[mode];
        const [fg0, fg1, fg2] = ink[mode];
        for (const bg of m.bg.slice(0, 4)) if (contrast(fg0, bg) < 4.5) failures.push(`${ink.id} on ${t.id}/${mode}: text ${contrast(fg0, bg).toFixed(2)}`);
        for (const bg of m.bg.slice(0, 3)) {
          if (contrast(fg1, bg) < 4.5) failures.push(`${ink.id} on ${t.id}/${mode}: secondary ${contrast(fg1, bg).toFixed(2)}`);
          if (contrast(fg2, bg) < 4.5) failures.push(`${ink.id} on ${t.id}/${mode}: muted ${contrast(fg2, bg).toFixed(2)}`);
        }
        const selection = formatOklch(mixOklab(m.accent, m.bg[1], 0.2));
        if (contrast(fg0, selection) < 4.5) failures.push(`${ink.id} on ${t.id}/${mode}: text on selection`);
      }
    }
  }
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('sanitizeLook v6: personal choices on top of a theme', async () => {
  const { sanitizeLook, DEFAULT_LOOK, lookAttributes } = await theme('look.ts');
  const own = { accent: 'theme', ink: 'theme', uiFont: 'theme', headingFont: 'theme', readFont: 'theme', corners: 'theme', drawings: 'theme', tabStyle: 'theme' };
  for (const [k, v] of Object.entries(own)) assert.equal(DEFAULT_LOOK[k], v, `${k} defaults to the theme's own`);
  const mine = sanitizeLook({ v: 6, style: 'cyber-velvet', accent: 'ocean', ink: 'warm', uiFont: 'lexend', headingFont: 'cormorant', readFont: 'literata', corners: 'sharp', drawings: 'off', tabStyle: 'pill' });
  assert.equal(mine.accent, 'ocean');
  assert.equal(mine.ink, 'warm');
  assert.equal(mine.uiFont, 'lexend');
  assert.equal(mine.font, 'lexend');
  assert.equal(mine.headingFont, 'cormorant');
  assert.equal(mine.readFont, 'literata');
  assert.equal(mine.corners, 'sharp');
  assert.equal(mine.tabStyle, 'pill');
  assert.equal(mine.pattern, 'none');
  assert.deepEqual(sanitizeLook(mine), mine, 'idempotent');
  const attrs = lookAttributes(mine, 'light');
  assert.equal(attrs['data-accent'], 'ocean');
  assert.equal(attrs['data-ink'], 'warm');
  assert.equal(attrs['data-heading-font'], 'cormorant');
  assert.equal(attrs['data-corners'], 'sharp');
  assert.equal(attrs['data-tab-style'], 'pill');
  const bad = sanitizeLook({ v: 6, style: 'cyber-velvet', accent: '<script>', ink: 'red', uiFont: 'comic', headingFont: 7, readFont: null, corners: 'blob', drawings: 'maybe', tabStyle: 'floating' });
  for (const [k, v] of Object.entries(own)) assert.equal(bad[k], v, `${k} rejects a bad value`);
  assert.equal(bad.font, 'jakarta');
  assert.equal(bad.pattern, 'dichroic');
  assert.equal(lookAttributes(bad, 'dark')['data-ink'], undefined);
});

test('colour maths: known WCAG ratios', async () => {
  const { contrast, hexToOklch, oklchToHex, formatOklch } = await theme('color.ts');
  assert.equal(Math.round(contrast('1 0 0', '0 0 0') * 10) / 10, 21);
  assert.equal(Math.round(contrast('1 0 0', '1 0 0') * 100) / 100, 1);
  const grey = formatOklch(hexToOklch('#767676'));
  assert.equal(Math.round(contrast(grey, '1 0 0') * 100) / 100, 4.54);
  assert.equal(oklchToHex(hexToOklch('#3a7bd5')), '#3a7bd5');
});

test('sanitizeLook: defaults, validation and legacy migration', async () => {
  const { sanitizeLook, DEFAULT_LOOK } = await theme('look.ts');
  const { THEMES } = await theme('styles.ts');
  assert.deepEqual(sanitizeLook(null), DEFAULT_LOOK);
  assert.deepEqual(sanitizeLook('nope'), DEFAULT_LOOK);
  assert.deepEqual(sanitizeLook({ v: 5, style: '<script>', textSize: 42, codeFont: 'no-such-font' }), DEFAULT_LOOK);
  assert.equal(DEFAULT_LOOK.style, 'aurora-silk');
  assert.equal(DEFAULT_LOOK.theme, 'aurora-silk');
  for (const t of THEMES) {
    const look = sanitizeLook({ v: 5, style: t.id, textSize: 'large', codeFont: 'fira', solutionFont: 'mali' });
    assert.equal(look.style, t.id);
    assert.equal(look.textSize, 'large');
    assert.equal(look.codeFont, 'fira');
    assert.equal(look.solutionFont, 'mali');
  }
  assert.equal(sanitizeLook({ v: 5, style: 'himalaya' }).style, 'aurora-silk');
  assert.equal(sanitizeLook({ v: 5, style: 'sakura' }).style, 'prism');
  assert.equal(sanitizeLook({ v: 4, style: 'studio', theme: 'dracula' }).style, 'cyber-velvet');
});

test('the validator survives serialisation into the first-paint script', async () => {
  const { sanitizeLookWith, LOOK_TABLES } = await theme('look.ts');
  const fn = new Function(`return (${sanitizeLookWith.toString()})`)();
  const T = JSON.parse(JSON.stringify(LOOK_TABLES));
  const samples = [
    {},
    { wallpaper: 'deep-space', accent: 'ice', fontStyle: 'cinzel' },
    { v: 4, style: 'studio', theme: 'dracula' },
    { v: 5, style: 'himalaya', textSize: 'large', codeFont: 'fira' },
    { v: 5, style: 'nope' },
    { solutionFont: 'comic-sans' },
  ];
  for (const s of samples) assert.deepEqual(fn(s, T), sanitizeLookWith(s, LOOK_TABLES));
});

test('the first-paint script sets data-solution-font, and the theme CSS defines every solution font', async () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  assert.match(html, /d\.setAttribute\('data-solution-font', look\.solutionFont\)/);
  const { buildThemeCss } = await theme('themeCss.ts');
  const { SOLUTION_FONTS } = await theme('fonts.ts');
  const css = buildThemeCss();
  for (const f of SOLUTION_FONTS) {
    assert.match(css, new RegExp(`\\[data-solution-font="${f.id}"\\]\\{--font-solution:`), `no CSS for ${f.id}`);
  }
  assert.match(css, /\[data-solution-font="off"\]\{--font-solution:var\(--font-body\)/);
});

test('Hive wears the person\'s own look, like the rest of the site', async () => {
  const { hiveLook, isHivePath, DEFAULT_LOOK, sanitizeLook } = await theme('look.ts');
  const { THEMES } = await theme('styles.ts');
  for (const t of THEMES) {
    const look = sanitizeLook({ v: 5, style: t.id, textSize: 'large' });
    assert.deepEqual(hiveLook(look), look);
  }
  assert.equal(hiveLook(DEFAULT_LOOK).style, DEFAULT_LOOK.style);
  assert.ok(isHivePath('/hive') && isHivePath('/hive/projects/1'));
  assert.ok(!isHivePath('/hiveminds') && !isHivePath('/hub'));
});
