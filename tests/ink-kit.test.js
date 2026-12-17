// Nexora Ink kit (docs/redesign/01 §9–§11): the pure rules behind the parts,
// and the scoping of the kit's stylesheet (nothing may apply while the
// ui_ink switch is off).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');

test('button: exactly six Ink variants and four sizes, every old name maps to one', async () => {
  const v = await load('components/sc/ink-variants.ts');
  assert.deepEqual([...v.INK_BUTTON_VARIANTS], ['primary', 'secondary', 'ghost', 'danger', 'danger-solid', 'link']);
  assert.equal(v.INK_BUTTON_SIZES.length + 1, 4, 'sm, md, lg and the icon family');
  assert.deepEqual([...v.INK_BUTTON_ICON_SIZES], ['icon-sm', 'icon', 'icon-lg']);
  for (const [old, ink] of Object.entries(v.BUTTON_VARIANT_TO_INK)) assert.ok(v.INK_BUTTON_VARIANTS.includes(ink), `${old} → ${ink}`);
  assert.equal(v.inkButtonVariant(undefined), 'primary');
  assert.equal(v.inkButtonVariant('outline'), 'secondary');
  assert.equal(v.inkButtonVariant('destructive'), 'danger');
  assert.equal(v.inkButtonSize('default'), 'md');
  assert.equal(v.inkButtonSize('icon-xs'), 'icon-sm');
  assert.equal(v.inkBadgeVariant('default'), 'neutral');
  assert.equal(v.inkBadgeVariant('count'), 'count');
});

test('button: the stylesheet draws every variant and size, and the part has no pill, gradient or raw shadow', () => {
  const css = read('styles/ink-kit.css');
  for (const name of ['primary', 'secondary', 'ghost', 'danger', 'danger-solid', 'link']) assert.match(css, new RegExp(`\\[data-slot='button'\\]\\[data-variant='${name}'\\]`), name);
  for (const size of ['sm', 'lg', 'icon-sm', 'icon', 'icon-lg']) assert.match(css, new RegExp(`\\[data-size='${size}'\\]`), size);
  const button = read('components/sc/button.tsx');
  for (const bad of ['rounded-full', 'gradient', 'shadow-[']) assert.ok(!button.includes(bad), `button.tsx has ${bad}`);
});

test('the kit stylesheet applies only under :root[data-ui=ink]', () => {
  const css = read('styles/ink-kit.css').replace(/\/\*[\s\S]*?\*\//g, '');
  // every selector list before a "{" that is not an at-rule or a keyframe step
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => s && !s.startsWith('@') && !/^(from|to|\d+%)(\s*,\s*(from|to|\d+%))*$/.test(s));
  assert.ok(selectors.length > 100);
  for (const sel of selectors) for (const part of sel.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, part.trim());
});

test('avatar: initials and the neutral step', async () => {
  const { initials, monogramTone } = await load('components/sc/monogram.ts');
  const cases = [
    ['Gurudeep Singh', 'GS'],
    ['asha', 'A'],
    ['Ravi Kumar Sharma', 'RS'],
    ['  meera   iyer ', 'MI'],
    ['आदित्य वर्मा', 'आव'],
    ['प्रिया', 'प्रि'],
    ['Meera 🌸 Iyer', 'MI'],
    ['🚀', '?'],
    ['', '?'],
    [null, '?'],
    ['o’brien-smith', 'OS'],
    ['user_42', 'U4'],
  ];
  for (const [name, want] of cases) assert.equal(initials(name), want, JSON.stringify(name));
  const tones = new Set();
  for (let i = 0; i < 60; i++) {
    const t = monogramTone(i);
    assert.ok(t === 1 || t === 2 || t === 3);
    assert.equal(monogramTone(i), t, 'stable');
    tones.add(t);
  }
  assert.equal(tones.size, 3, 'all three steps are used');
});

test('field counter: "n/max", then "k left" from 90%', async () => {
  const { counterText } = await load('components/sc/field-rules.ts');
  assert.deepEqual(counterText(0, 280), { text: '0/280', near: false });
  assert.deepEqual(counterText(251, 280), { text: '251/280', near: false });
  assert.deepEqual(counterText(252, 280), { text: '28 left', near: true });
  assert.deepEqual(counterText(279, 280), { text: '1 left', near: true });
  assert.deepEqual(counterText(300, 280), { text: '0 left', near: true });
});

test('keys: platform glyphs on a Mac, words elsewhere, spoken names for both', async () => {
  const { formatKey } = await load('lib/keys.ts');
  assert.deepEqual(formatKey('$mod+k', 'MacIntel'), { keys: ['⌘', 'K'], label: 'Command K' });
  assert.deepEqual(formatKey('$mod+k', 'Win32'), { keys: ['Ctrl', 'K'], label: 'Control K' });
  assert.deepEqual(formatKey('shift+enter', 'MacIntel'), { keys: ['⇧', '↵'], label: 'Shift Return' });
  assert.deepEqual(formatKey('shift+enter', 'Linux x86_64'), { keys: ['Shift', 'Enter'], label: 'Shift Enter' });
  assert.deepEqual(formatKey('$mod+\\', 'iPad'), { keys: ['⌘', '\\'], label: 'Command Backslash' });
  assert.deepEqual(formatKey('?', 'Win32'), { keys: ['?'], label: 'Question mark' });
});

test('progress rule: share, label and spoken text', async () => {
  const { progressShare, progressText } = await load('components/ink/progress.ts');
  assert.equal(progressShare(12, 40), 0.3);
  assert.equal(progressShare(-3, 40), 0);
  assert.equal(progressShare(50, 40), 1);
  assert.equal(progressShare(1, 0), 0);
  assert.equal(progressShare(NaN, 10), 0);
  assert.deepEqual(progressText(12, 40, 'lessons'), { label: '12 of 40', aria: '12 of 40 lessons', done: false });
  assert.deepEqual(progressText(40, 40, 'lessons'), { label: 'Done', aria: 'Done, 40 lessons', done: true });
  assert.deepEqual(progressText(0, 40), { label: '0 of 40', aria: '0 of 40', done: false });
  assert.equal(progressText(0, 0, undefined, true).label, 'Working…');
});

test('the stop and the pen are only imported where the plan allows', () => {
  const allowed = ['components/brand/Logo.tsx', 'components/ink/', 'components/shell/', 'components/reader/', 'pages/kit/'];
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
  for (const file of walk(SRC).filter((f) => /\.tsx?$/.test(f))) {
    const rel = path.relative(SRC, file).split(path.sep).join('/');
    if (allowed.some((a) => rel.startsWith(a))) continue;
    const src = fs.readFileSync(file, 'utf8');
    assert.ok(!/from\s+['"]@\/components\/ink\/(Stop|PenWrite)['"]/.test(src), `${rel} imports the stop or the pen`);
  }
});

test('the Nexora Ink patches match the kit (scripts/ui/import-shadcn.mjs re-applies them on a refresh)', () => {
  const { execFileSync } = require('node:child_process');
  const root = path.join(__dirname, '..');
  const dir = path.join(root, 'client', 'scripts', 'ui', 'ink-patches');
  const patches = fs.readdirSync(dir).filter((f) => f.endsWith('.patch'));
  assert.ok(patches.length >= 10);
  for (const p of patches) {
    // Undoing the patch must apply cleanly to today's file, so the patch is exactly the Ink layer on it.
    execFileSync('git', ['apply', '--reverse', '--check', path.join(dir, p)], { cwd: root, stdio: 'pipe' });
  }
});

test('overlays: widths, the typed confirmation, chords and stored sheet widths (01 §11.22–11.25)', async () => {
  const o = await load('components/sc/overlay-rules.ts');
  assert.deepEqual(o.DIALOG_WIDTHS, { sm: 440, md: 560, lg: 720 });
  assert.deepEqual(o.SHEET_WIDTHS, { sm: 400, md: 480, lg: 640 });
  assert.equal(o.clampSheetWidth(100), 320);
  assert.equal(o.clampSheetWidth(9999), 720);
  assert.equal(o.clampSheetWidth(500.4), 500);
  assert.equal(o.clampSheetWidth(700, 600), 552, 'never wider than the window less 48px');
  assert.equal(o.clampSheetWidth(NaN), 320);
  assert.equal(o.readSheetWidth(null), null);
  assert.equal(o.readSheetWidth(''), null);
  assert.equal(o.readSheetWidth('abc'), null);
  assert.equal(o.readSheetWidth('480'), 480);
  assert.equal(o.sheetWidthKey('ask'), 'nexora:sheet-w:ask');
  assert.equal(o.typedMatches(' DELETE ', 'DELETE'), true);
  assert.equal(o.typedMatches('delete', 'DELETE'), false, 'case counts');
  assert.equal(o.typedMatches('', ''), false);
  assert.deepEqual([o.TOAST_MS.undo, o.TOAST_MS.info, o.TOAST_MS.error], [6000, 4000, Infinity]);
  assert.deepEqual([...o.DRAWER_SNAPS], [0.5, 0.92]);
  const k = (key, mods = {}) => ({ key, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...mods });
  assert.equal(o.isSubmitChord(k('Enter', { metaKey: true })), true);
  assert.equal(o.isSubmitChord(k('Enter', { ctrlKey: true })), true);
  assert.equal(o.isSubmitChord(k('Enter')), false);
  assert.equal(o.isSubmitChord(k('Enter', { metaKey: true, shiftKey: true })), false);
  assert.equal(o.isUndoChord(k('z', { metaKey: true })), true);
  assert.equal(o.isUndoChord(k('Z', { ctrlKey: true, shiftKey: true })), false, 'redo is not undo');
  assert.equal(o.ownsUndo({ tagName: 'input' }), true);
  assert.equal(o.ownsUndo({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(o.ownsUndo({ tagName: 'DIV', closest: (s) => (s.includes('.cm-editor') ? {} : null) }), true);
  assert.equal(o.ownsUndo({ tagName: 'BUTTON', closest: () => null }), false);
  assert.equal(o.ownsUndo(null), false);
});

test('overlays: every popup uses the Ink motion classes, the stylesheet draws each part', () => {
  const uses = {
    'dropdown-menu.tsx': ['ink-pop', 'ink-positioner', 'ink-scrim'],
    'context-menu.tsx': ['ink-pop', 'ink-instant'],
    'popover.tsx': ['ink-pop'],
    'hover-card.tsx': ['ink-pop'],
    'tooltip.tsx': ['ink-pop'],
    'dialog.tsx': ['ink-dialog', 'ink-scrim'],
    'alert-dialog.tsx': ['ink-dialog', 'ink-scrim'],
    'sheet.tsx': ['ink-sheet-right', 'ink-scrim'],
    'command.tsx': ['ink-instant'],
  };
  for (const [file, classes] of Object.entries(uses)) {
    const src = read(`components/sc/${file}`);
    for (const c of classes) assert.ok(src.includes(c), `${file} uses ${c}`);
  }
  const css = read('styles/ink-kit.css');
  for (const slot of ['dropdown-menu-content', 'context-menu-content', 'popover-content', 'hover-card-content', 'tooltip-content', 'dialog-content', 'alert-dialog-content', 'sheet-content', 'drawer-popup', 'command-item']) {
    assert.ok(css.includes(`[data-slot='${slot}']`), slot);
  }
  for (const cls of ['.ink-toast', '.ink-toast-action', '.ink-toaster']) assert.ok(css.includes(cls), cls);
  // the scrim never blurs under Ink
  assert.match(css, /\[data-slot='dialog-overlay'\][^{]*\{[^}]*backdrop-filter: none/);
});

test('data and content rules: ranges, page windows, crumbs, prefs, folds, figures, deltas (01 §11.27–11.40)', async () => {
  const d = await load('components/sc/data-rules.ts');
  assert.equal(d.rangeText(0, 50, 1204), '1–50 of 1,204');
  assert.equal(d.rangeText(24, 50, 1204), '1,201–1,204 of 1,204');
  assert.equal(d.rangeText(0, 50, 0), '0 of 0');
  assert.deepEqual(d.pageWindow(1, 1), [1]);
  assert.deepEqual(d.pageWindow(1, 5), [1, 2, 'gap', 5]);
  assert.deepEqual(d.pageWindow(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(d.pageWindow(7, 20), [1, 'gap', 6, 7, 8, 'gap', 20]);
  assert.deepEqual(d.pageWindow(99, 20), [1, 'gap', 19, 20]);
  assert.deepEqual(d.pageWindow(1, 0), []);
  assert.deepEqual(d.collapseCrumbs([1, 2, 3, 4]), { head: [1, 2, 3, 4], hidden: [], tail: [] });
  assert.deepEqual(d.collapseCrumbs([1, 2, 3, 4, 5, 6]), { head: [1], hidden: [2, 3, 4], tail: [5, 6] });
  assert.equal(d.tablePrefsKey('members'), 'nexora:table:members');
  assert.deepEqual(d.readTablePrefs(null), { hidden: [], density: 'comfortable' });
  assert.deepEqual(d.readTablePrefs('{bad'), { hidden: [], density: 'comfortable' });
  assert.deepEqual(d.readTablePrefs('{"hidden":["note",3],"density":"compact"}'), { hidden: ['note'], density: 'compact' });
  assert.deepEqual(d.readTablePrefs('{"density":"huge"}'), { hidden: [], density: 'comfortable' });
  assert.equal(d.VIRTUAL_FROM, 100);
  assert.equal(d.PHONE_STEP, 50);
  assert.deepEqual(d.codeFold(20, false), { shown: 20, more: 0 });
  assert.deepEqual(d.codeFold(28, false), { shown: 28, more: 0 }, 'folding four lines saves nothing');
  assert.deepEqual(d.codeFold(40, false), { shown: 24, more: 16 });
  assert.deepEqual(d.codeFold(40, true), { shown: 40, more: 0 });
  assert.equal(d.figureLabel(2, 3), 'Fig. 3.2');
  assert.equal(d.figureLabel(4), 'Fig. 4');
  assert.deepEqual(d.deltaText(12), { text: 'Up 12', trend: 'up' });
  assert.deepEqual(d.deltaText(-1500, ' XP'), { text: 'Down 1,500 XP', trend: 'down' });
  assert.deepEqual(d.deltaText(0), { text: 'No change', trend: 'flat' });
});
