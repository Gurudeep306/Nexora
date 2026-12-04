/*
  Theme quality gate.

  Every colour theme, in every mode it offers, and every accent override on
  every theme, must meet the WCAG contrast rules in client/src/theme/audit.ts
  (body and secondary text ≥ 4.5, muted text ≥ 3, accent text and button
  labels ≥ 4.5, status colours ≥ 4.5, syntax colours ≥ 4.5 / comments ≥ 3,
  borders ≥ 1.5 and strong borders ≥ 2.2).

  Also covers the look model: validation, v1 → v2 migration, and that the
  validator can be serialised into the first-paint script and still behave
  identically.

  The theme modules are TypeScript; Node ≥ 22.18 strips the types natively.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const theme = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', f)).href);

test('Paper and the art themes, each a whole design with its own palette in both modes', async () => {
  const { PALETTES, PALETTE_BY_ID } = await theme('palettes.ts');
  const { THEMES, STYLES, PATTERNS, DISPLAY_FACES } = await theme('styles.ts');
  const { PACKS } = await theme('packs.ts');
  const { UI_FONTS, CODE_FONTS } = await theme('fonts.ts');
  assert.deepEqual(THEMES.map((t) => t.id), ['paper', ...PACKS.map((p) => p.id)], 'Paper (the default) first, then every art theme');
  assert.ok(PACKS.length >= 10, 'at least ten art themes (owner, 2026-12)');
  assert.equal(new Set(THEMES.map((t) => t.id)).size, THEMES.length, 'theme ids are unique');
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
    assert.ok(t.shape, `${t.id}: names its boxes, tabs, buttons and headings`);
  }
  // They look different: no two share an interface font and a heading face.
  const signature = THEMES.map((t) => `${t.bundle.font}|${t.displayFont}`);
  assert.equal(new Set(signature).size, THEMES.length, 'every theme has its own type');
  // No drawn scenes: the art is real paintings and prints (packs.ts), not the old patterns.
  for (const t of THEMES) assert.equal(t.bundle.pattern, 'none', `${t.id} uses no drawn pattern`);
  // Every art theme credits its picture.
  for (const t of THEMES.slice(1)) assert.ok(PALETTE_BY_ID.get(t.bundle.theme).credit, `${t.id} credits its art`);
  // Hive's own look stays available but is never offered.
  const studio = STYLES.find((s) => s.id === 'studio');
  assert.ok(studio && studio.hidden && !THEMES.includes(studio));
});

test('every art theme is complete: pictures on disk, credits, known shapes and fonts', async () => {
  const fs = require('node:fs');
  const { PACKS, BOXES, TAB_STYLES, BUTTON_STYLES, HEADING_STYLES, ART_BASE, small, packArtVars } = await theme('packs.ts');
  const { DISPLAY_FACES } = await theme('styles.ts');
  const { UI_FONTS } = await theme('fonts.ts');
  const pub = path.join(__dirname, '..', 'client', 'public');
  const ids = (list) => list.map((x) => x.id);
  for (const p of PACKS) {
    const files = [p.art.hero, small(p.art.hero), p.art.pattern, p.art.thumb];
    if (p.art.heroDark) files.push(p.art.heroDark, small(p.art.heroDark));
    for (const f of files.filter(Boolean)) {
      assert.match(f, /^[a-z0-9-]+\/[a-z0-9-]+\.webp$/, `${p.id}: ${f} is a plain path`);
      const file = path.join(pub, ART_BASE, f);
      assert.ok(fs.existsSync(file), `${p.id}: ${f} is on disk`);
      assert.ok(fs.statSync(file).size < 700_000, `${p.id}: ${f} is small enough for the web`);
    }
    assert.ok(p.art.credits.length > 0, `${p.id}: credits its art`);
    for (const c of p.art.credits) {
      assert.ok(c.title && c.artist && c.licence, `${p.id}: a credit names title, artist and licence`);
      assert.match(c.source, /^https:\/\/(www\.metmuseum\.org|commons\.wikimedia\.org)\//, `${p.id}: credit links its source`);
    }
    assert.ok(ids(BOXES).includes(p.shape.box), `${p.id}: box ${p.shape.box}`);
    assert.ok(ids(TAB_STYLES).includes(p.shape.tabs), `${p.id}: tabs ${p.shape.tabs}`);
    assert.ok(ids(BUTTON_STYLES).includes(p.shape.buttons), `${p.id}: buttons ${p.shape.buttons}`);
    assert.ok(ids(HEADING_STYLES).includes(p.shape.heading), `${p.id}: heading ${p.shape.heading}`);
    for (const f of [p.type.display, p.type.read].filter(Boolean)) {
      assert.ok(UI_FONTS.some((u) => u.id === f) || f in DISPLAY_FACES, `${p.id}: face ${f} exists`);
    }
    assert.doesNotMatch(packArtVars(p), /[;{}]\s*$|undefined/, `${p.id}: art variables are well formed`);
  }
  // Every shape the catalogues offer is drawn by the shared stylesheet.
  const css = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'theme', 'packs.css'), 'utf8');
  for (const b of ids(BOXES).filter((x) => x !== 'plain')) assert.ok(css.includes(`[data-box='${b}']`), `packs.css draws box ${b}`);
  for (const t of ids(TAB_STYLES).filter((x) => x !== 'underline')) assert.ok(css.includes(`[data-tabs='${t}']`), `packs.css draws tabs ${t}`);
  for (const b of ids(BUTTON_STYLES).filter((x) => x !== 'cut')) assert.ok(css.includes(`[data-buttons='${b}']`), `packs.css draws buttons ${b}`);
  for (const h of ids(HEADING_STYLES).filter((x) => x !== 'plain')) assert.ok(css.includes(`[data-heading='${h}']`), `packs.css draws heading ${h}`);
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
  // About 33 rules per mode; every theme has two modes.
  assert.ok(checks >= PALETTES.length * 2 * 30, `suspiciously few checks (${checks})`);
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
});

test('every accent colour passes the accent rules on every theme, light and dark', async () => {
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

test('every text ink keeps 4.5:1 (muted text too) on every theme, light and dark', async () => {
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
        // Text on every surface it sits on, including the hover surface.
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
  const own = { accent: 'theme', ink: 'theme', uiFont: 'theme', headingFont: 'theme', readFont: 'theme', corners: 'theme', drawings: 'theme' };
  for (const [k, v] of Object.entries(own)) assert.equal(DEFAULT_LOOK[k], v, `${k} defaults to the theme's own`);
  const mine = sanitizeLook({ v: 6, style: 'sekka', accent: 'ocean', ink: 'warm', uiFont: 'lexend', headingFont: 'cormorant', readFont: 'literata', corners: 'sharp', drawings: 'off' });
  assert.equal(mine.accent, 'ocean');
  assert.equal(mine.ink, 'warm');
  assert.equal(mine.uiFont, 'lexend');
  assert.equal(mine.font, 'lexend', 'the interface font replaces the theme\'s');
  assert.equal(mine.headingFont, 'cormorant');
  assert.equal(mine.readFont, 'literata');
  assert.equal(mine.corners, 'sharp');
  assert.equal(mine.pattern, 'none', 'drawings off hides the theme\'s pattern');
  assert.deepEqual(sanitizeLook(mine), mine, 'idempotent');
  const attrs = lookAttributes(mine, 'light');
  assert.equal(attrs['data-accent'], 'ocean');
  assert.equal(attrs['data-ink'], 'warm');
  assert.equal(attrs['data-heading-font'], 'cormorant');
  assert.equal(attrs['data-corners'], 'sharp');
  // Unknown or hostile values fall back to the theme's own.
  const bad = sanitizeLook({ v: 6, style: 'sekka', accent: '<script>', ink: 'red', uiFont: 'comic', headingFont: 7, readFont: null, corners: 'blob', drawings: 'maybe' });
  for (const [k, v] of Object.entries(own)) assert.equal(bad[k], v, `${k} rejects a bad value`);
  assert.equal(bad.font, 'figtree');
  assert.equal(bad.pattern, 'none');
  assert.equal(lookAttributes(bad, 'dark')['data-ink'], undefined, 'no attribute when it is the theme\'s own');
  // Accents saved by the old style pack (before v5) reset.
  assert.equal(sanitizeLook({ v: 4, style: 'studio', theme: 'midnight', accent: 'violet' }).accent, 'theme');
});

test('colour maths: known WCAG ratios', async () => {
  const { contrast, hexToOklch, oklchToHex, formatOklch } = await theme('color.ts');
  assert.equal(Math.round(contrast('1 0 0', '0 0 0') * 10) / 10, 21);
  assert.equal(Math.round(contrast('1 0 0', '1 0 0') * 100) / 100, 1);
  // #767676 on white is the classic 4.54:1.
  const grey = formatOklch(hexToOklch('#767676'));
  assert.equal(Math.round(contrast(grey, '1 0 0') * 100) / 100, 4.54);
  assert.equal(oklchToHex(hexToOklch('#3a7bd5')), '#3a7bd5');
});

test('sanitizeLook: defaults, validation and a v5 round-trip', async () => {
  const { sanitizeLook, DEFAULT_LOOK, LOOK_TABLES } = await theme('look.ts');
  const { THEMES } = await theme('styles.ts');
  assert.deepEqual(sanitizeLook(null), DEFAULT_LOOK);
  assert.deepEqual(sanitizeLook('nope'), DEFAULT_LOOK);
  assert.deepEqual(sanitizeLook({ v: 5, style: '<script>', textSize: 42, codeFont: 'no-such-font' }), DEFAULT_LOOK);
  assert.equal(DEFAULT_LOOK.style, 'paper');
  assert.equal(DEFAULT_LOOK.theme, 'parchment');
  for (const t of THEMES) {
    const look = sanitizeLook({ v: 5, style: t.id, textSize: 'large', codeFont: 'fira', solutionFont: 'mali' });
    assert.equal(look.style, t.id);
    for (const [k, v] of Object.entries(t.bundle)) {
      if (k === 'codeFont') continue;
      assert.equal(look[k], v, `${t.id}: ${k} comes from the theme`);
    }
    assert.equal(look.textSize, 'large', 'text size is a personal choice');
    assert.equal(look.codeFont, 'fira', 'the code font is a personal choice');
    assert.equal(look.solutionFont, 'mali', 'the solution handwriting is a personal choice');
    assert.equal(look.accent, 'theme');
    assert.deepEqual(sanitizeLook(look), look, `${t.id}: idempotent`);
    assert.deepEqual(sanitizeLook({ v: 5, style: t.id }).codeFont, t.bundle.codeFont, `${t.id}: default code font`);
  }
  // A theme can't be bent: stored palette, fonts or shapes are ignored.
  const bent = sanitizeLook({ v: 5, style: 'lilies', theme: 'parchment', font: 'geist', radius: 'sharp', pattern: 'pixels', iconSet: 'remix' });
  assert.equal(bent.theme, 'lilies');
  assert.equal(bent.font, 'nunito');
  assert.equal(bent.radius, 'round');
  assert.equal(bent.pattern, 'none');
  assert.equal(bent.iconSet, 'phosphor');
  // Solution fonts: every offered one round-trips; unknown ones are the default.
  const { SOLUTION_FONTS } = await theme('fonts.ts');
  assert.deepEqual(SOLUTION_FONTS.map((f) => f.id), ['shantell', 'patrick', 'architects', 'mali', 'off']);
  for (const f of SOLUTION_FONTS) assert.equal(sanitizeLook({ v: 5, solutionFont: f.id }).solutionFont, f.id);
  for (const bad of ['caveat', 'Shantell', '', 7, null, '<script>']) assert.equal(sanitizeLook({ v: 5, solutionFont: bad }).solutionFont, 'off');
  assert.ok(!LOOK_TABLES.styles.includes('studio'), 'Hive\'s internal look is never stored');
});

test('look migration: old styles and retired themes fold into the art themes', async () => {
  const { sanitizeLook } = await theme('look.ts');
  const style = (raw) => sanitizeLook(raw).style;
  // The untouched old default, the retired house style and the 2026-11 default land on Paper.
  assert.equal(style({ v: 3, style: 'studio', theme: 'midnight' }), 'paper');
  assert.equal(style({ v: 4, style: 'journal', theme: 'parchment' }), 'paper');
  assert.equal(style({ v: 6, style: 'journal' }), 'paper');
  assert.equal(style({ v: 6, style: 'himalaya' }), 'paper');
  assert.equal(style({ v: 2 }), 'paper');
  // The illustrated themes and the editor palettes (both retired 2026-12) move
  // to the art theme nearest in mood, keeping every personal choice.
  const retired = {
    himalaya: 'paper', aurora: 'lilies', sakura: 'sekka', thar: 'coromandel', warli: 'katagami', reef: 'iznik',
    bauhaus: 'marigold', arcade: 'klimt', blueprint: 'marigold', kerala: 'willow', cosmos: 'hiroshige', ghats: 'willow',
    primer: 'marigold', solarized: 'hiroshige', nord: 'lilies', gruvbox: 'coromandel', 'rose-pine': 'sekka', catppuccin: 'iznik',
    observatory: 'iznik', kintsugi: 'klimt', monsoon: 'hiroshige', greenhouse: 'hiroshige', blockprint: 'kalamkari', sketchbook: 'katagami', clear: 'marigold',
  };
  for (const [from, to] of Object.entries(retired)) {
    const moved = sanitizeLook({ v: 6, style: from, textSize: 'large', accent: 'ocean', drawings: 'theme' });
    assert.equal(moved.style, to, `${from} → ${to}`);
    assert.equal(moved.textSize, 'large');
    assert.equal(moved.accent, 'ocean');
    assert.equal(moved.pattern, 'none');
  }
  // Older styles too.
  const older = { editorial: 'paper', manuscript: 'paper', glass: 'sekka', washi: 'sekka', luxe: 'klimt', nordic: 'lilies', swiss: 'marigold', canvas: 'coromandel', atelier: 'mughal' };
  for (const [from, to] of Object.entries(older)) assert.equal(style({ v: 4, style: from, theme: 'midnight' }), to, `${from} → ${to}`);
  // A palette picked on the old default style finds its nearest art theme.
  assert.equal(style({ v: 4, style: 'studio', theme: 'rose-pine' }), 'sekka');
  assert.equal(style({ v: 4, style: 'studio', theme: 'catppuccin-mocha' }), 'iznik');
  assert.equal(style({ v: 4, style: 'studio', theme: 'kanagawa' }), 'kanagawa');
  assert.equal(style({ v: 4, style: 'studio', theme: 'gruvbox' }), 'coromandel');
  assert.equal(style({ v: 4, style: 'studio', theme: 'dracula' }), 'mughal');
  // Old accessibility palettes land on Marigold, the firmest, plainest page.
  for (const p of ['contrast-dark', 'contrast-light', 'colour-safe', 'tritan-safe', 'e-ink']) {
    assert.equal(style({ v: 4, style: 'washi', theme: p }), 'marigold', `${p} → marigold`);
  }
  // Personal settings survive; the old style's code font gives way to the theme's.
  const moved = sanitizeLook({ v: 4, style: 'washi', theme: 'washi', textSize: 'xl', solutionFont: 'patrick', codeFont: 'plex-mono' });
  assert.equal(moved.v, 6);
  assert.equal(moved.textSize, 'xl');
  assert.equal(moved.solutionFont, 'patrick');
  assert.equal(moved.codeFont, 'jetbrains', 'Sekka\'s own code font');
  assert.deepEqual(sanitizeLook(moved), moved, 'idempotent');
});

test('sanitizeLook: migrates a v1 (wallpaper era) look', async () => {
  const { sanitizeLook } = await theme('look.ts');
  const out = sanitizeLook({ wallpaper: 'synthwave-grid', accent: 'purple', glass: 'frosted', cardStyle: 'neon', iconPack: 'clay', fontStyle: 'handwriting-caveat', fontSize: 'huge', solutionFont: 'shantell' });
  assert.equal(out.v, 6);
  assert.equal(out.style, 'paper');
  assert.equal(out.textSize, 'xl', 'the v1 text size is kept');
  assert.equal(out.solutionFont, 'off', 'the old handwriting default moves to plain text');
  for (const gone of ['wallpaper', 'glass', 'iconPack', 'fontStyle', 'fontSize', 'fontColor']) assert.ok(!(gone in out), `${gone} should not survive migration`);
});

test('the validator survives serialisation into the first-paint script', async () => {
  const { sanitizeLookWith, LOOK_TABLES } = await theme('look.ts');
  // index.html receives `(${fn.toString()})` plus JSON tables — emulate that.
  const fn = new Function(`return (${sanitizeLookWith.toString()})`)();
  const T = JSON.parse(JSON.stringify(LOOK_TABLES));
  const samples = [
    {},
    { wallpaper: 'deep-space', accent: 'ice', fontStyle: 'cinzel' },
    { v: 4, style: 'studio', theme: 'dracula' },
    { v: 4, style: 'washi', theme: 'contrast-light' },
    { v: 5, style: 'observatory', textSize: 'large', codeFont: 'fira' },
    { v: 5, style: 'nope' },
    { solutionFont: 'comic-sans' },
  ];
  for (const s of samples) assert.deepEqual(fn(s, T), sanitizeLookWith(s, LOOK_TABLES));
  assert.equal(fn({ v: 5, style: 'arcade' }, T).style, 'klimt');
});

test('the first-paint script sets data-solution-font, and the theme CSS defines every solution font', async () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  assert.match(html, /d\.setAttribute\('data-solution-font', look\.solutionFont\)/);
  const { lookAttributes, DEFAULT_LOOK } = await theme('look.ts');
  assert.equal(lookAttributes(DEFAULT_LOOK, 'dark')['data-solution-font'], 'off');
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
    assert.deepEqual(hiveLook(look), look, `${t.id} stays ${t.id} in Hive`);
  }
  // Personal colours, faces and corners reach Hive too.
  const mine = sanitizeLook({ v: 6, style: 'rose-pine', accent: 'ocean', ink: 'warm', uiFont: 'lexend', headingFont: 'cormorant', readFont: 'literata', corners: 'sharp', drawings: 'off' });
  for (const k of ['accent', 'ink', 'uiFont', 'headingFont', 'readFont', 'corners', 'drawings']) assert.equal(hiveLook(mine)[k], mine[k], `Hive keeps the personal ${k}`);
  assert.equal(hiveLook(DEFAULT_LOOK).style, DEFAULT_LOOK.style, 'the house style (Field Journal) by default');
  assert.ok(isHivePath('/hive') && isHivePath('/hive/projects/1'));
  assert.ok(!isHivePath('/hiveminds') && !isHivePath('/hub'));
});
