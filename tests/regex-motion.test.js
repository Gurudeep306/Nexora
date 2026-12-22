// Regular expression figures (client/src/motion/regex): the rules against
// brute force, every value a reader can set, and every picture's layout.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "client/src/motion", f)).href);
const DIR = path.join(ROOT, "content/gate-notes/toc/regex");
const specs = fs.readdirSync(DIR).map((f) => [f, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"))]);
const WIDTHS = [292, 640];

/** Small expressions written in every shape a student may try. */
const EXPRESSIONS = ["a", "ε", "∅", "ab", "a+b", "a*", "(a+b)*", "(ab)*a", "a(ba)*", "a*b*", "(a+ε)b", "(a+b)(a+b)", "(a*b*)*", "a⁺b", "((a+b)b)*", "a*b*a*b*", "(ab+ba)*", "(a+ba)*(ε+b)", "a(a+b)*b+b(a+b)*a", "(b+ab*a)*", "((a+b)(a+b))*"];
/** The language by JavaScript's own engine: a second opinion that shares no code with ours. */
const native = (e) => (e === "∅" ? /[]/ : new RegExp(`^(?:${e.replace(/\+/g, "|").replace(/⁺/g, "+").replace(/ε/g, "")})$`));

test("an expression, its machine, Thompson's NFA and the match agree with a second engine", async () => {
  const R = await load("regex/regex.ts");
  const { thompson } = await load("regex/thompson.ts");
  const { accepts } = await load("automata/machine.ts");
  for (const e of EXPRESSIONS) {
    const re = R.parse(e);
    assert.equal(R.print(re), e);
    const [dfa, nfa, want] = [R.dfaOf(re, ["a", "b"]), thompson(re, ["a", "b"]).machine, native(e)];
    for (const w of R.words(["a", "b"], 6)) {
      const ok = want.test(w);
      assert.equal(R.matches(re, w), ok, `${e} on "${w}"`);
      assert.equal(accepts(dfa, w), ok, `DFA of ${e} on "${w}"`);
      assert.equal(accepts(nfa, w), ok, `NFA of ${e} on "${w}"`);
      const made = R.derive(re, w);
      assert.equal(!!made, ok, `pieces of ${e} on "${w}"`);
      if (made) assert.equal(made.w, w);
    }
  }
});

test("what cannot be read is refused with a sentence", async () => {
  const { readExpression } = await load("regex/spec.ts");
  for (const bad of ["", "(a", "a)", "*a", "a+", "a&b", "abcd", "aaaaaaaaaaaa", "()"]) assert.throws(() => readExpression(bad), (e) => e.message.length > 12 && /\.$/.test(e.message), bad);
});

test("every order of removing states, and the equations, give the machine's own language", async () => {
  const { eliminate, solve } = await load("regex/eliminate.ts");
  const { dfaOf, determinise, renumber } = await load("regex/regex.ts");
  const { difference } = await load("automata/machine.ts");
  const orders = (l) => (l.length < 2 ? [l] : l.flatMap((x) => orders(l.filter((y) => y !== x)).map((r) => [x, ...r])));
  for (const [file, s] of specs)
    for (const c of s.cases ?? []) {
      const whole = determinise(c.machine);
      for (const o of orders(c.order)) {
        const { result } = s.kind === "remove" ? eliminate(c.machine, o) : solve(c.machine, o);
        assert.equal(difference(dfaOf(renumber(result), c.machine.alphabet), whole), null, `${file} ${c.name} ${o}`);
      }
    }
});

test("the condition family is right for every value it can take", async () => {
  const { cutOf, holds, CONDITION_MAX } = await load("regex/conditions.ts");
  const { cutFrames } = await load("regex/frames.ts");
  const R = await load("regex/regex.ts");
  const all = [{ kind: "no-pair" }];
  for (let n = 1; n <= CONDITION_MAX; n++) {
    for (const kind of ["exactly", "at-least", "at-most"]) all.push({ kind, n });
    if (n > 1) for (let r = 0; r < n; r++) all.push({ kind: "mod", n, r });
  }
  for (const c of all) {
    const cut = cutOf(c);
    const re = R.parse(cut.expr);
    for (const w of R.words(["0", "1"], 9)) assert.equal(R.matches(re, w), holds(c, w), `${cut.words}: "${w}"`);
    const example = cut.blocks.map((b) => b.w).join("");
    assert.ok(holds(c, example), `${cut.words}: the string that is cut, "${example}", is in the language`);
    for (const b of cut.blocks) assert.ok(R.matches(R.parse(b.piece), b.w), `${cut.words}: ${b.piece} makes "${b.w}"`);
    assert.equal(cut.steps.at(-1).built, cut.expr);
    for (const f of cutFrames(c)) assert.ok(f.title.length <= 60 && f.text.length <= 260, f.title);
  }
});

test("comparing, counting and searching for a gap", async () => {
  const F = await load("regex/frames.ts");
  const R = await load("regex/regex.ts");
  const ab = ["a", "b"];
  const last = (fs) => fs.at(-1).result;
  assert.match(last(F.compareFrames(R.parse("(a+b)*"), R.parse("(a*b*)*"), ab)), /=/);
  assert.match(last(F.compareFrames(R.parse("a*"), R.parse("(a+b)*"), ab)), /^a\* is a proper subset/);
  assert.match(last(F.compareFrames(R.parse("a*"), R.parse("b*"), ab)), /neither/);
  for (const [parts, n] of [[["a*b*", "b*a*"], 4], [["a*"], 3], [["(a+b)*"], 2], [["ab", "a*", "b"], 3]])
    for (const goal of ["in", "out"]) {
      const res = parts.map(native);
      const want = [...R.words(ab, n)].filter((w) => res.some((x) => x.test(w)) === (goal === "in")).length;
      assert.match(last(F.countFrames(parts.map((p) => R.parse(p)), ab, n, goal)), new RegExp(`^${want} string`), `${parts} ${goal}`);
    }
  assert.match(last(F.missFrames(R.parse("a*b*a*b*"), ab)), /: baba, length 4/);
  assert.match(last(F.missFrames(R.parse("(a+b)*"), ab)), /every string/);
  assert.equal(F.countUpTo(R.dfaOf(R.parse("ab+a"), ab)), 2);
  assert.equal(F.countUpTo(R.dfaOf(R.parse("ab*"), ab)), null);
});

test("a grammar, its machine and its derivations agree; the ring is the smallest DFA", async () => {
  const G = await load("regex/grammar.ts");
  const R = await load("regex/regex.ts");
  const { accepts, difference, minimalSize } = await load("automata/machine.ts");
  const { lettersOf } = await load("regex/spec.ts");
  const texts = specs.flatMap(([, s]) => (s.kind === "grammar" ? s.grammars.map((g) => g.rules) : s.answer === "grammar" ? [s.target] : []));
  for (const text of texts) {
    const g = G.readGrammar(text);
    // Every string the rules can make, by rewriting alone.
    const made = new Set();
    const seen = new Set([g.start]);
    for (const form of seen) {
      const v = /[A-Z]/.exec(form)?.[0];
      if (!v) made.add(form);
      else for (const r of g.rules) if (r.from === v) { const next = form.replace(v, r.to); if (next.length <= 7) seen.add(next); }
    }
    const { machine } = G.grammarMachine(g, lettersOf(text));
    for (const w of R.words(["a", "b"], 5)) {
      assert.equal(accepts(machine, w), made.has(w), `${text} on "${w}"`);
      if (g.side === "right") assert.equal(G.derivation(g, w).whole, made.has(w), `${text} derives "${w}"`);
    }
  }
  const [right, left] = specs.find(([f]) => f.includes("grammar-machine"))[1].grammars.map((g) => R.determinise(G.grammarMachine(G.readGrammar(g.rules), ["a", "b"]).machine));
  assert.equal(difference(right, left), null, "the two grammars make the same strings");
  for (let k = 1; k <= 5; k++)
    for (let r = 0; r <= 5; r++) {
      const m = G.ringMachine(k, r);
      for (let n = 0; n < 20; n++) assert.equal(accepts(m, "a".repeat(n)), n >= r && (n - r) % k === 0);
      assert.equal(minimalSize(m), G.ringSize(k, r));
    }
  for (const bad of ["", "S", "S -> AB", "S -> aSb", "S -> aS\nS -> Sb", "S -> aT"]) assert.throws(() => G.readGrammar(bad), /\w/);
});

test("the 'owed' rules are named rightly and every authored figure is sound", async () => {
  const { regexSpecProblems, storiesOf } = await load("regex/spec.ts");
  for (const [file, s] of specs) {
    assert.deepEqual(regexSpecProblems(s), [], file);
    for (const story of storiesOf(s)) assert.ok(story.length >= 3 && story.length <= 9, `${file}: ${story.length} steps`);
    if (s.kind === "options") assert.match(storiesOf(s)[0].at(-1).result, /^Only \w is left/, file);
    for (const p of s.pairs ?? []) for (const side of p.sides ?? []) assert.equal(side.regular, side.right === "", `${file}: ${side.rule}`);
  }
  assert.ok(regexSpecProblems({ kind: "nope" }).length);
});

test("every picture is clean on a phone and on a wide screen", async () => {
  const { layoutMachine, layoutProblems } = await load("automata/layout.ts");
  const S = await load("regex/stories.ts");
  const F = await load("regex/frames.ts");
  const R = await load("regex/regex.ts");
  const G = await load("regex/grammar.ts");
  const { thompson } = await load("regex/thompson.ts");
  const { lettersOf } = await load("regex/spec.ts");
  const bad = [];
  const look = (name, m, widths = WIDTHS) => widths.forEach((w) => bad.push(...layoutProblems(layoutMachine(m, w), w).map((p) => `${name} at ${w}: ${p}`)));
  for (const [file, s] of specs) {
    for (const c of s.cases ?? []) {
      if (s.kind !== "remove") look(`${file} ${c.name}`, c.machine);
      else for (const q of c.order) {
        const frames = F.eliminateFrames(c.machine, [q, ...c.order.filter((x) => x !== q)]);
        look(`${file} ${c.name}, ${q} first`, S.wholeStory(c.machine, frames).machine);
      }
    }
    for (const o of s.options ?? []) look(`${file} ${o.name}`, o.machine, [292, 300]);
    if (s.machine) look(file, s.machine);
    for (const g of s.grammars ?? (s.answer === "grammar" ? [{ rules: s.target }] : [])) look(`${file} ${g.rules}`, G.grammarMachine(G.readGrammar(g.rules), lettersOf(g.rules), S.placeGrammar(g.rules)).machine);
  }
  for (const e of ["(a+b)*a", "a*b*", "(ab+a)*", "a(a+b)*b", "(a*+b)*", "a*+b*", "ab+ba", "(a+b)(a+b)"]) look(`Thompson ${e}`, thompson(R.parse(e), ["a", "b"]).machine);
  for (let k = 1; k <= 5; k++) for (let r = 0; r <= 5; r++) look(`ring ${k} ${r}`, S.ringFrames(k, r).machine);
  assert.deepEqual(bad, []);
});
