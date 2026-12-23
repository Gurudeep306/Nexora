'use strict';
// The figures of SLR, LALR and CLR take the reader's own grammar and expression: whatever is typed gives a
// true picture or a plain sentence, never a crash.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/compiler', f)).href);
const dir = path.join(root, 'content/gate-notes/cd/machines');
const specs = () => fs.readdirSync(dir).filter((f) => f.startsWith('cd-06-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);

/** The same small grammars on every run. */
function some(count) {
  let seed = 6;
  const pick = (n) => Math.floor((seed = (seed * 1103515245 + 12345) % 2147483648) / 65536) % n;
  return Array.from({ length: count }, () => ['S', 'A', 'B'].map((v) => `${v} → ${Array.from({ length: 1 + pick(3) }, () => Array.from({ length: pick(4) }, () => 'SABabc'[pick(6)]).join('') || 'ε').join(' | ')}`));
}

test("every figure that takes a grammar takes the reader's own, or says plainly why not", async () => {
  const [S, V] = await Promise.all([load('spec.ts'), load('view.ts')]);
  const mine = [...some(60), ['S → a'], ['S → ε'], ['S → S | a'], ['S → SS | a'], ['S → A', 'A → a'], ['S → '], ['nonsense'], ['']];
  const seen = new Map();
  for (const [f, spec] of specs()) {
    const view = S.viewOf(spec.view);
    const controls = view.controls?.(spec.data) ?? [];
    if (!view.make || !controls.some((c) => c.kind === 'lines')) continue;
    if ((seen.get(spec.view) ?? 0) >= 2) continue;
    seen.set(spec.view, (seen.get(spec.view) ?? 0) + 1);
    let drawn = 0;
    for (const lines of mine) {
      try {
        const { frames } = view.make(spec.data, { ...V.firstInput(controls), rules: lines.join('\n') });
        assert.ok(frames.length, `${f}: ${lines}`);
        drawn++;
      } catch (e) {
        assert.ok(e.constructor === Error && /^[A-Z].*\. ?/s.test(e.message), `${f} with ${lines.join('; ')}: ${e.stack}`);
      }
    }
    assert.ok(drawn > 20, `${f} drew only ${drawn}`);
  }
  assert.ok(seen.size >= 3, [...seen.keys()].join());
});

test('Yacc settles each clash as the lesson says', async () => {
  const { yaccRun } = await load('lr/power.ts');
  const digits = [3, 2, 1, 4];
  for (let n = 1; n <= 3; n++)
    for (let k = 0; k < 2 ** n; k++) {
      const ops = Array.from({ length: n }, (_, i) => ((k >> i) & 1 ? '+' : '×'));
      const text = digits.slice(0, n + 1).map((d, i) => d + (ops[i] ?? '')).join('');
      let right = digits[n];
      for (let i = n - 1; i >= 0; i--) right = ops[i] === '+' ? digits[i] + right : digits[i] * right;
      assert.equal(yaccRun(text, 'shift').value, right, text);
      assert.equal(yaccRun(text, 'right').value, right, text);
      const usual = text.split('+').reduce((s, p) => s + p.split('×').reduce((a, b) => a * b, 1), 0);
      assert.equal(yaccRun(text, 'times').value, usual, text);
      const other = text.split('×').reduce((s, p) => s * p.split('+').reduce((a, b) => a + Number(b), 0), 1);
      assert.equal(yaccRun(text, 'plus').value, other, text);
    }
});

test('each task accepts its own answer and shows the way after a wrong one', async () => {
  const S = await load('spec.ts');
  let tasks = 0;
  for (const [f, spec] of specs()) {
    const view = S.viewOf(spec.view);
    if (!view.task) continue;
    tasks++;
    const t = view.task(spec.data);
    assert.equal(t.check(t.answer).ok, true, f);
    for (const g of t.gaps) {
      const wrong = g.options ? g.options.find((o) => o !== t.answer[g.key]) : '7 x';
      const said = t.check({ ...t.answer, [g.key]: wrong });
      assert.equal(said.ok, false, `${f}: ${g.key} = ${wrong}`);
      assert.ok(said.say.length > 20);
    }
  }
  assert.ok(tasks >= 4);
});
