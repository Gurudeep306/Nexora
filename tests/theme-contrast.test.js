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

/* ─────────────── Nexora Ink (docs/redesign/01 §14.1) ─────────────── */

const inkModule = () => theme('ink.ts');
const colorModule = () => theme('color.ts');

test('Nexora Ink: tokens match the tables in docs/redesign/00-decisions.md §3', async () => {
  const { INK } = await inkModule();
  const fs = require('node:fs');
  const doc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'redesign', '00-decisions.md'), 'utf8');
  const section = (title) => doc.slice(doc.indexOf(title), doc.indexOf('###', doc.indexOf(title) + title.length));
  const KEY = { '--bg': 'bg', '--surface-1': 'surface1', '--surface-2': 'surface2', '--surface-3': 'surface3', '--hair': 'hair', '--edge': 'edge', '--text': 'text', '--text-2': 'text2', '--text-3': 'text3', '--link': 'link', '--stop': 'stop', '--ok': 'ok', '--warn': 'warn', '--err': 'err', '--selection': 'selection', '--stage': 'stage' };
  for (const [mode, title] of [['dark', '### 3.1'], ['light', '### 3.2']]) {
    const rows = section(title).split('\n').filter((l) => l.startsWith('| `--'));
    assert.ok(rows.length >= 17, `${mode}: table read`);
    for (const row of rows) {
      const name = row.match(/`(--[a-z0-9-]+)`/)[1];
      const hexes = row.match(/#[0-9A-Fa-f]{6}/g);
      if (name === '--primary') {
        assert.equal(INK[mode].primary.toUpperCase(), hexes[0].toUpperCase(), `${mode} --primary`);
        assert.equal(INK[mode].onPrimary.toUpperCase(), hexes[1].toUpperCase(), `${mode} --on-primary`);
        continue;
      }
      assert.ok(KEY[name], `${mode}: ${name} has a token`);
      assert.equal(INK[mode][KEY[name]].toUpperCase(), hexes[0].toUpperCase(), `${mode} ${name}`);
    }
  }
});

test('Nexora Ink: every text token passes 4.5:1 on every surface and on selection, both modes', async () => {
  const { INK } = await inkModule();
  const { contrast, hexToOklch } = await colorModule();
  const c = (a, b) => contrast(hexToOklch(a), hexToOklch(b));
  for (const mode of ['dark', 'light']) {
    const t = INK[mode];
    for (const fg of ['text', 'text2', 'text3', 'link', 'ok', 'warn', 'err']) {
      for (const bg of ['bg', 'surface1', 'surface2', 'surface3']) {
        assert.ok(c(t[fg], t[bg]) >= 4.5, `${mode} ${fg} on ${bg}: ${c(t[fg], t[bg]).toFixed(2)}`);
      }
    }
    for (const fg of ['text', 'text2', 'text3', 'link']) {
      assert.ok(c(t[fg], t.selection) >= 4.5, `${mode} ${fg} on selection: ${c(t[fg], t.selection).toFixed(2)}`);
    }
  }
});

test('Nexora Ink: control edges, focus ring and the stop pass 3:1; filled buttons and the stage pass', async () => {
  const { INK } = await inkModule();
  const { contrast, hexToOklch } = await colorModule();
  const c = (a, b) => contrast(hexToOklch(a), hexToOklch(b));
  for (const mode of ['dark', 'light']) {
    const t = INK[mode];
    for (const bg of ['bg', 'surface1', 'surface2']) assert.ok(c(t.edge, t[bg]) >= 3, `${mode} edge on ${bg}: ${c(t.edge, t[bg]).toFixed(2)}`);
    for (const bg of ['bg', 'surface1', 'surface3']) assert.ok(c(t.link, t[bg]) >= 3, `${mode} focus ring on ${bg}`);
    for (const bg of ['bg', 'surface1', 'surface2', 'surface3']) assert.ok(c(t.stop, t[bg]) >= 3, `${mode} stop on ${bg}: ${c(t.stop, t[bg]).toFixed(2)}`);
    assert.ok(c(t.onPrimary, t.primary) >= 7, `${mode} primary button`);
    assert.ok(c(t.onLink, t.link) >= 4.5, `${mode} text on link fill`);
    assert.ok(c(t.onErr, t.err) >= 4.5, `${mode} text on error fill: ${c(t.onErr, t.err).toFixed(2)}`);
    for (const a of ['avatar1', 'avatar2', 'avatar3']) assert.ok(c(t.text2, t[a]) >= 4.5, `${mode} monogram on ${a}`);
  }
  // The stage is dark in both modes (D32), so its text uses the dark values.
  assert.ok(c(INK.dark.text, INK.dark.stage) >= 7, 'stage text');
  assert.ok(c(INK.dark.text2, INK.dark.stage) >= 4.5, 'stage secondary text');
  assert.equal(INK.dark.stage, INK.light.stage, 'one stage colour in both modes');
});

test('Nexora Ink: the generated CSS defines every token in both modes, only under data-ui="ink"', async () => {
  const { buildThemeCss } = await theme('themeCss.ts');
  const { INK_VAR, INK_DERIVED } = await inkModule();
  const css = buildThemeCss();
  for (const mode of ['dark', 'light']) {
    const block = css.match(new RegExp(`:root\\[data-ui='ink'\\]\\[data-mode='${mode}'\\]\\{([^}]*)\\}`));
    assert.ok(block, `${mode} block present`);
    for (const v of [...Object.values(INK_VAR), ...Object.keys(INK_DERIVED[mode])]) assert.match(block[1], new RegExp(`${v}:`), `${mode} defines ${v}`);
    assert.match(block[1], new RegExp(`color-scheme:${mode}`));
  }
  // Exact: the OKLCH written for each token is the approved hex.
  const { INK, inkOklch } = await inkModule();
  const { oklchToHex } = await colorModule();
  for (const mode of ['dark', 'light']) {
    for (const [k, hex] of Object.entries(INK[mode])) {
      const back = oklchToHex(inkOklch(hex).slice(6, -1)).toUpperCase();
      assert.equal(back, hex.toUpperCase(), `${mode} ${k} round-trips`);
    }
  }
});

test('Nexora Ink: sanitizeLookV7 migrates every saved look (01 §4.2, 06 E6)', async () => {
  const { sanitizeLookV7, lookAttributesV7, DEFAULT_LOOK, DEFAULT_LOOK_V7 } = await theme('look.ts');
  const D = { v: 7, textSize: 'md', readFont: 'book', reduceMotion: 'system', underlineLinks: false };
  assert.deepEqual(DEFAULT_LOOK_V7, D);
  // garbage never throws
  for (const g of [null, undefined, [], 'x', 42, { v: 'seven' }]) assert.deepEqual(sanitizeLookV7(g), D, JSON.stringify(g));
  // today's v6 default
  assert.deepEqual(sanitizeLookV7(DEFAULT_LOOK), D);
  // a v6 look with every retired key set: only size and reading font carry over
  const v6 = { ...DEFAULT_LOOK, textSize: 'xl', readFont: 'lexend', accent: 'jade', ink: 'soft', uiFont: 'sora', headingFont: 'fraunces', corners: 'round', tabStyle: 'pill', iconSet: 'phosphor', codeFont: 'fira', solutionFont: 'kalam', drawings: 'on' };
  assert.deepEqual(sanitizeLookV7(v6), { ...D, textSize: 'lg', readFont: 'plain' });
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, textSize: 'small' }).textSize, 'sm');
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, textSize: 'large' }).textSize, 'lg');
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, readFont: 'newsreader' }).readFont, 'book');
  assert.equal(sanitizeLookV7({ ...DEFAULT_LOOK, readFont: 'theme' }).readFont, 'book');
  // a v3 look with the old fontSize names
  assert.equal(sanitizeLookV7({ v: 3, fontSize: 'huge', theme: 'midnight' }).textSize, 'lg');
  assert.equal(sanitizeLookV7({ v: 3, fontSize: 'normal' }).textSize, 'md');
  // a v7 look keeps its choices; bad values fall back
  const own = { v: 7, textSize: 'sm', readFont: 'plain', reduceMotion: 'on', underlineLinks: true };
  assert.deepEqual(sanitizeLookV7(own), own);
  assert.deepEqual(sanitizeLookV7({ v: 7, textSize: 'huge', readFont: 'comic', reduceMotion: 'yes', underlineLinks: 'true' }), D);
  // attributes: only what differs from the default is written
  assert.deepEqual(lookAttributesV7(D), { 'data-ink-size': undefined, 'data-reading-font': undefined, 'data-reduce-motion': undefined, 'data-underline-links': undefined });
  assert.deepEqual(lookAttributesV7(own), { 'data-ink-size': 'sm', 'data-reading-font': 'plain', 'data-reduce-motion': 'on', 'data-underline-links': 'on' });
  // the first-paint script runs the function's own source: it must not reach outside itself
  const src = sanitizeLookV7.toString();
  const fn = new Function(`return (${src})`)();
  assert.deepEqual(fn(v6), sanitizeLookV7(v6));
});

test('Nexora Ink code theme: every token colour passes 4.5:1, at most four colours plus error (01 §12)', async () => {
  const { INK, INK_CODE } = await inkModule();
  const { contrast, hexToOklch } = await colorModule();
  const c = (a, b) => contrast(hexToOklch(a), hexToOklch(b));
  const { buildAll } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'scripts', 'theme', 'build-code-themes.mjs')).href);
  const built = await buildAll();
  const fs = await import('node:fs');
  const failures = [];
  for (const mode of ['dark', 'light']) {
    const k = INK[mode];
    const code = INK_CODE[mode];
    for (const role of ['text', 'keyword', 'quiet', 'constant', 'invalid']) {
      for (const [name, bg] of [['bg', k.bg], ['surface-1', k.surface1], ['surface-2', k.surface2], ['current line', code.currentLine]]) {
        const r = c(code[role], bg);
        if (r < 4.5) failures.push(`${mode} ${role} on ${name}: ${r.toFixed(2)}`);
      }
    }
    const file = path.join(__dirname, '..', 'client', 'src', 'theme', 'code', `nexora-ink-${mode}.json`);
    assert.equal(fs.readFileSync(file, 'utf8'), built[mode], `${mode} JSON is stale: run node client/scripts/theme/build-code-themes.mjs`);
    const json = JSON.parse(built[mode]);
    const hues = new Set(json.tokenColors.map((t) => t.settings.foreground.toUpperCase()));
    hues.delete(code.invalid.toUpperCase());
    assert.ok(hues.size <= 4, `${mode}: ${hues.size} token colours (${[...hues].join(', ')}), at most 4 plus error`);
  }
  assert.deepEqual(failures, []);
});

/* ─────────────── Nexora Ink figure grammar (docs/redesign/03 §G1) ─────────────── */

test('Nexora Ink figures: --fig-line passes 3:1 on the page (WCAG 1.4.11); figure text uses --fig-index at 4.5:1', async () => {
  const { INK } = await inkModule();
  const { contrast, hexToOklch, mixOklab } = await colorModule();
  const fs = require('node:fs');
  const css = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'motion', 'motion.css'), 'utf8');
  // The ramp as written in motion.css: color-mix(in oklab, var(--text) N%, var(--bg)).
  const pct = (name) => Number(css.match(new RegExp(`${name}:\\s*color-mix\\(in oklab, var\\(--text\\) (\\d+)%, var\\(--bg\\)\\)`))[1]);
  const ramp = { ink: pct('--fig-ink'), line: pct('--fig-line'), quiet: pct('--fig-quiet'), faint: pct('--fig-faint'), wash: pct('--fig-wash') };
  assert.deepEqual(ramp, { ink: 92, line: 70, quiet: 45, faint: 20, wash: 7 }, 'the five strengths of 03 §G1');
  assert.match(css, /--fig-index:\s*var\(--text-3\)/);
  for (const mode of ['dark', 'light']) {
    const t = INK[mode];
    // color-mix(in oklab, text p%, bg): mixOklab takes the share of its first colour.
    const mix = (p) => mixOklab(hexToOklch(t.text), hexToOklch(t.bg), p / 100);
    const bg = hexToOklch(t.bg);
    assert.ok(contrast(mix(ramp.line), bg) >= 3, `${mode} --fig-line on --bg: ${contrast(mix(ramp.line), bg).toFixed(2)}`);
    assert.ok(contrast(mix(ramp.ink), bg) >= 4.5, `${mode} --fig-ink on --bg`);
    // Text on a current (ink-filled) cell is the paper colour.
    assert.ok(contrast(bg, mix(ramp.ink)) >= 4.5, `${mode} paper text on --fig-ink`);
    assert.ok(contrast(hexToOklch(t.text3), bg) >= 4.5, `${mode} --fig-index (text-3) on --bg`);
    assert.ok(contrast(hexToOklch(t.text3), mix(ramp.wash)) >= 4.5, `${mode} --fig-index on --fig-wash`);
    assert.ok(contrast(hexToOklch(t.link), bg) >= 3, `${mode} --fig-accent on --bg`);
  }
  // Quiet and faint are for strokes and fills only, never text: no figure text rule may use them as fill.
  const inkPart = css.slice(css.indexOf('Nexora Ink: the figure grammar'));
  for (const m of inkPart.matchAll(/\{[^}]*\}/g)) {
    if (/font:/.test(m[0])) assert.doesNotMatch(m[0], /fill:\s*var\(--fig-(?:quiet|faint)\)/, `text drawn in quiet or faint: ${m[0]}`);
  }
});
