// The Nexora Ink banned list (scripts/redesign/banned.mjs, docs/redesign/01 §14.2):
// the old code may only lose findings, Ink-only files have none, and each rule
// catches what it is for.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const script = path.join(ROOT, 'scripts', 'redesign', 'banned.mjs');
const mod = () => import(pathToFileURL(script).href);

test('the site passes its banned-list baseline', () => {
  execFileSync(process.execPath, [script], { stdio: 'pipe' });
});

test('each rule catches what it is for, and Ink-only files are held to zero', async () => {
  const { scan, counts, compare } = await mod();
  const dir = fs.mkdtempSync(path.join(ROOT, 'client', 'src', '.banned-test-'));
  try {
    const bad = path.join(dir, 'BadInk.tsx');
    fs.writeFileSync(bad, [
      `import { X } from 'lucide-react'`,
      `const a = <div className="bg-linear-to-r rounded-full backdrop-blur uppercase transition-all border-dashed shadow-[0_0_12px] text-[#D97757]" />`,
      `const ok = <div className="rounded-full" /> // ink-allow radius: a test of the opt-out`,
      `import { Specks } from '@/components/effects/Specks'`,
    ].join('\n'));
    const css = path.join(dir, 'x.css');
    fs.writeFileSync(css, `.surface .surface { background: radial-gradient(red, blue); }\n[data-ui] { color: red }\n@import '@fontsource-variable/geist';\n@import '@fontsource-variable/inter/opsz.css';\n`);
    const f = scan([bad, css]);
    const rules = new Set(f.filter((x) => !x.allowed).map((x) => x.rule));
    for (const r of ['icons', 'gradient', 'radius', 'blur', 'caps', 'motion', 'dashed', 'glow', 'colours', 'effects', 'nesting', 'ink-scope', 'fonts', 'raw-colour']) assert.ok(rules.has(r), `rule ${r} fires`);
    assert.ok(f.some((x) => x.allowed && x.rule === 'radius'), 'a same-line opt-out is honoured');
    assert.equal(f.filter((x) => x.rule === 'fonts').length, 1, 'the Ink faces are allowed, other @fontsource packages are not');
    const relBad = path.relative(ROOT, bad).split(path.sep).join('/');
    const problems = compare(counts(f), { [relBad]: { icons: 5, radius: 5 } });
    assert.ok(problems.some((p) => p.file === relBad && p.reason.startsWith('Ink-only')), 'an *Ink.tsx file may not lean on the baseline');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
