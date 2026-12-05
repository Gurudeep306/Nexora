/*
  Theme quality gate — verifies Nexora Light & Dark (and all accents & inks)
  pass WCAG 2.x contrast rules and first-paint serialisation.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const theme = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', f)).href);

test('unified Nexora master theme with calibrated Light & Dark modes', async () => {
  const { PALETTES, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES, STYLES, PATTERNS, DISPLAY_FACES } = await theme('styles.ts');
  const { UI_FONTS, CODE_FONTS } = await theme('fonts.ts');
  assert.equal(THEMES.length, 1, 'one unified master theme');
  assert.equal(THEMES[0].id, 'nexora', 'Nexora is the default master theme');
  assert.equal(new Set(PALETTES.map((p) => p.id)).size, PALETTES.length, 'palette ids are unique');
  for (const t of THEMES) {
    assert.match(t.id, /^[a-z0-9-]+$/);
    assert.equal(t.kit, 'journal');
    const p = PALETTE_BY_ID.get(t.bundle.theme);
    assert.ok(p && p.light && p.dark, `${t.id}: has both light and dark modes`);
    assert.ok(PATTERNS.some((x) => x.id === t.bundle.pattern));
    assert.ok(UI_FONTS.some((f) => f.id === t.bundle.font));
    assert.ok(CODE_FONTS.some((f) => f.id === t.bundle.codeFont));
    for (const f of [t.displayFont, t.readFont].filter(Boolean)) {
      assert.ok(UI_FONTS.some((u) => u.id === f) || f in DISPLAY_FACES);
    }
  }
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
  assert.ok(checks >= PALETTES.length * 2 * 30);
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every tone (Graphite, Paper) meets the contrast rules with every accent', async () => {
  const { TONES, ACCENTS, PALETTE_BY_ID } = await theme('palettes.ts');
  const { auditMode } = await theme('audit.ts');
  assert.ok(TONES.length >= 2, 'at least one alternative tone per mode');
  for (const m of ['dark', 'light']) assert.ok(TONES.some((t) => t.mode === m), `a tone for ${m}`);
  const base = PALETTE_BY_ID.get('nexora');
  const failures = [];
  for (const t of TONES) {
    const tokens = { ...base[t.mode], bg: t.bg, fg: t.fg, border: t.border };
    for (const r of auditMode(tokens)) if (!r.ok) failures.push(`${t.id}: ${r.rule} = ${r.ratio} (needs ${r.min})`);
    for (const a of ACCENTS) for (const r of auditMode(tokens, a[t.mode])) if (!r.ok) failures.push(`${a.id} on ${t.id}: ${r.rule} = ${r.ratio}`);
  }
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every accent colour passes the accent rules on Nexora Light & Dark', async () => {
  const { ACCENTS, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES } = await theme('styles.ts');
  const { auditMode } = await theme('audit.ts');
  assert.ok(ACCENTS.length >= 10);
  const failures = [];
  for (const a of ACCENTS) {
    for (const t of THEMES) {
      const p = PALETTE_BY_ID.get(t.bundle.theme);
      for (const mode of ['dark', 'light']) {
        for (const r of auditMode(p[mode], a[mode])) if (!r.ok) failures.push(`${a.id} on ${t.id}/${mode}: ${r.rule} = ${r.ratio}`);
      }
    }
  }
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every text ink keeps 4.5:1 on Nexora Light & Dark', async () => {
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

test('sanitizeLook v6: defaults, overrides, and legacy migration', async () => {
  const { sanitizeLook, DEFAULT_LOOK, lookAttributes, sanitizeLookWith, LOOK_TABLES } = await theme('look.ts');
  assert.deepEqual(sanitizeLook(null), DEFAULT_LOOK);
  assert.equal(DEFAULT_LOOK.style, 'nexora');
  assert.equal(DEFAULT_LOOK.theme, 'nexora');
  assert.equal(sanitizeLook({ v: 5, style: 'himalaya' }).style, 'nexora');
  assert.equal(sanitizeLook({ v: 4, style: 'studio', theme: 'dracula' }).style, 'nexora');
  const mine = sanitizeLook({ v: 6, style: 'nexora', accent: 'ocean', ink: 'warm', uiFont: 'lexend', corners: 'sharp', tabStyle: 'pill' });
  assert.equal(mine.accent, 'ocean');
  assert.equal(mine.tabStyle, 'pill');
  const attrs = lookAttributes(mine, 'dark');
  assert.equal(attrs['data-accent'], 'ocean');
  assert.equal(attrs['data-tab-style'], 'pill');
  const fn = new Function(`return (${sanitizeLookWith.toString()})`)();
  const T = JSON.parse(JSON.stringify(LOOK_TABLES));
  assert.deepEqual(fn(mine, T), sanitizeLookWith(mine, LOOK_TABLES));
});

test('the first-paint script sets data-solution-font, and the theme CSS defines every solution font', async () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  assert.match(html, /d\.setAttribute\('data-solution-font', look\.solutionFont\)/);
  const { buildThemeCss } = await theme('themeCss.ts');
  const { SOLUTION_FONTS } = await theme('fonts.ts');
  const css = buildThemeCss();
  for (const f of SOLUTION_FONTS) {
    assert.match(css, new RegExp(`\\[data-solution-font="${f.id}"\\]\\{--font-solution:`));
  }
});
