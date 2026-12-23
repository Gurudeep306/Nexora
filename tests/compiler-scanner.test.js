'use strict';
// Compiler Design, chapters 1 and 2: the figures' engines (scanner, C front end, symbol table, linker, longest match,
// FORTRAN, buffer) agree with the lessons' Python tools, and with JavaScript's own matcher, on fixed and random input.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', f)).href);

/** Runs Python with the chapter's tools; `body` turns `data` into `out`. */
function python(lib, body, data) {
  const code = `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cd")\nfrom ${lib} import *\ndata = json.load(sys.stdin)\n${body}\nprint(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', code], { cwd: root, input: JSON.stringify(data), encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
/** The same random numbers on every run. */
const dice = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const some = (rand, list, n) => Array.from({ length: n }, () => list[Math.floor(rand() * list.length)]);

test('both scanners cut every line alike, and stop at the same place', async () => {
  const { scan } = await load('lexer/scan.ts');
  const rand = dice(7);
  const bits = { c: ['a', 'if', 'x1', '7', '2.5', '.', '+', '-', '>', '<', '=', '&', '|', '*', '/', '"', "'", '\\', ' ', '(', ')', ';', '@', '!', '//', '/*', '*/', 'e', '0x'], pascal: ['a', 'begin', 'x1', '7', '2.5', '.', ':', '=', '<', '>', "'", '(', '*', ')', '{', '}', ' ', ',', ';', '&', '+'] };
  const lines = Object.entries(bits).flatMap(([lang, b]) => Array.from({ length: 1500 }, () => [lang, some(rand, b, 1 + Math.floor(rand() * 9)).join('')]));
  const want = python('_lib02', `
out = []
for lang, line in data:
    try:
        out.append([[t for _, t, _ in scan(line, lang)], [k for k, _, _ in scan(line, lang)], None])
    except LexicalError as e:
        out.append([[t for _, t, _ in e.tokens], [k for k, _, _ in e.tokens], e.at])`, lines);
  const kind = { keyword: 'keyword', name: 'name', number: 'number', string: 'string', character: 'character', operator: 'sign', mark: 'mark' };
  let stuck = 0;
  lines.forEach(([lang, line], i) => {
    const got = scan(line, lang);
    assert.deepEqual([got.tokens.map((t) => t.text), got.tokens.map((t) => kind[t.kind]), got.stuck?.at ?? null], want[i], `${lang}: ${line}`);
    stuck += !!got.stuck;
    for (const p of got.pieces) assert.equal(line.slice(p.at, p.at + p.text.length), p.text);
    if (!got.stuck) assert.equal(got.pieces.map((p) => p.text).join(''), line);
  });
  assert.ok(stuck > 200 && stuck < lines.length - 200);
});

test('“could it grow?” is right for every token: the claim names a longer token, and no claim means there is none', async () => {
  const [{ growsTo, isToken }, { signsOf }] = await Promise.all([load('lexer/grow.ts'), load('lexer/scan.ts')]);
  const list = ['c', 'pascal'].flatMap((lang) => [...signsOf(lang), 'x', 'begin', 'while', '10', '2.5', '(', ')', ',', ';', lang === 'c' ? '"ab"' : "'ab'"].map((p) => [p, lang]));
  const want = python('_lib02', 'out = [grows(p, l) for p, l in data]', list);
  list.forEach(([p, lang], i) => {
    const more = growsTo(p, lang);
    // A comment is no token, but the scanner has to look for it all the same.
    if (more && !['//', '(*'].includes(more)) assert.ok(more.startsWith(p) && more.length > p.length && isToken(more, lang), `${lang}: ${p} → ${more}`);
    if (more !== '//' && more !== '(*') assert.equal(!!more, want[i], `${lang}: ${p}`);
  });
});

test('both C front ends name the same phase for every line', async () => {
  const { checkC } = await load('pipeline/c.ts');
  const fixed = ['int 2x;', 'int = 5;', 'int x = "ab";', 'int a; a = b;', 'int x; x = 5 @ 3;', 'fro(1, 2);', 'whle (1) { }', 'int a; int a;', 'int a; a();', 'int x x = 5;', 'if (1 { }', 'char *s = "ab;', 'char *s = "ab;";', 'int *s = "ab";', 'Integer x;', 'int I, N; fro (I=0, I<N, I++);', 'int I, N; for (I=0; I<N; I++);', 'int I, N; for (I=0, I<N, I++);', 'int a[10]; a = 5', 'int a[10]; a = 5;', 'int x; { int x; x = 1; } x = 2;', 'break;', 'while (1) break;', 'float f; f % 2;', 'int *p; p = 0;', 'int *p; p = 1;', 'int x, *p; p = &x; *p = 3;', '5 = x;', 'int x; 5 = x;', 'int x; x++ + ++x;', 'printf("%d", 3);', 'abs();', 'int f; f(2);', 'if (1) ; else ;', 'else ;'];
  const rand = dice(11);
  const bits = ['int', 'x', 'y', '=', ';', ';', '5', '+', '*', '(', ')', ',', 'f', '"a"', '&', 'x', 'if', '{', '}', '[', ']', '@', 'x = 1 ;', 'int x ;', 'int y ;', 'char *s ;', 's', '0', 'g ( x ) ;', 'g ( )'];
  const lines = [...fixed, ...Array.from({ length: 4000 }, () => (rand() < 0.7 ? 'int x; ' : '') + some(rand, bits, 1 + Math.floor(rand() * 7)).join(' '))];
  const want = python('_lib01', 'out = [phase(l) for l in data]', lines);
  const name = { Scanner: 'scanner', Parser: 'parser', 'Type checker': 'types', Linker: 'linker' };
  const seen = {};
  lines.forEach((l, i) => {
    const v = checkC(l);
    assert.equal(v.stage ? name[v.stage] : null, want[i], l);
    if (v.stage) assert.ok(v.why, l);
    seen[v.stage] = (seen[v.stage] ?? 0) + 1;
  });
  for (const s of ['Scanner', 'Parser', 'Type checker', 'Linker', 'null']) assert.ok(seen[s] > 5, `${s}: ${seen[s]}`);
});

test('an assignment keeps its value through every phase', async () => {
  const { throughPhases } = await load('pipeline/assign.ts');
  const rand = dice(3);
  const expr = (d) => (d === 0 || rand() < 0.25 ? some(rand, ['a', 'b', 'c', '2', '3', '60', '1', '0', '1.5'], 1)[0] : `${rand() < 0.3 ? `(${expr(d - 1)})` : expr(d - 1)} ${some(rand, ['+', '-', '*'], 1)[0]} ${rand() < 0.5 ? `(${expr(d - 1)})` : expr(0)}`);
  const lines = ['position = initial + rate * 60', 'x = y + 2 * 3', 'a = b * 1', 'area = side * side', ...Array.from({ length: 300 }, () => `z = ${expr(2)}`)];
  const want = python('_lib01', 'out = [three_address(l) for l in data]', lines);
  const env = { a: 7, b: 11, c: 13, initial: 5, rate: 3, y: 17, side: 19 };
  const run = (code) => {
    const v = { ...env };
    const val = (t) => (t in v ? v[t] : Number(t));
    for (const l of code) {
      const [to, rhs] = l.split(' = ');
      const r = /^real\((.*)\)$/.exec(rhs), m = rhs.split(' ');
      v[to] = r ? val(r[1]) : m.length === 1 ? val(m[0]) : { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y }[m[1]](val(m[0]), val(m[2]));
    }
    return v;
  };
  const machine = (code) => {
    const v = { ...env }, r = {};
    const val = (t) => (t[0] === '#' ? Number(t.slice(1)) : t in r ? r[t] : v[t]);
    for (const l of code) {
      const [op, ...x] = l.replace(/,/g, '').split(' ');
      if (op.startsWith('LD')) r[x[0]] = val(x[1]);
      else if (op.startsWith('ST')) v[x[0]] = val(x[1]);
      else r[x[0]] = { ADDF: (p, q) => p + q, SUBF: (p, q) => p - q, MULF: (p, q) => p * q, DIVF: (p, q) => p / q }[op](val(x[1]), val(x[2]));
      for (const k of Object.values(r)) assert.ok(!Number.isNaN(k), `${l} in ${code}`);
    }
    return v;
  };
  let taken = 0;
  lines.forEach((line, i) => {
    let p;
    try {
      p = throughPhases(line);
    } catch (e) {
      return assert.match(e.message, /negative|division/, line);
    }
    taken++;
    const to = p.target;
    assert.deepEqual([p.tokens.map((t) => t.text), p.names, p.code], [want[i].tokens, want[i].names, want[i].code], line);
    const value = Function(...Object.keys(env), `return ${line.split(' = ')[1]}`)(...Object.values(env));
    for (const [form, got] of [['code', run(p.code)], ['better', run(p.better)], ['machine', machine(p.machine)]]) assert.ok(Math.abs(got[to] - value) < 1e-9, `${form} of ${line}: ${got[to]}, not ${value}`);
    assert.ok(p.better.length <= p.code.length);
  });
  assert.ok(taken > 200);
});

test('names mean the same declaration, offsets and addresses are the same in both tools', async () => {
  const [N, L] = await Promise.all([load('pipeline/names.ts'), load('pipeline/link.ts')]);
  const rand = dice(5);
  const programs = Array.from({ length: 400 }, () => {
    const out = [];
    let depth = 0;
    while (out.length < 11) {
      const r = rand(), n = some(rand, ['x', 'y', 'z'], 2);
      if (r < 0.2) out.push('{') && depth++;
      else if (r < 0.35 && depth) out.push('}') && depth--;
      else if (r < 0.6) out.push(`int ${n[0]};`);
      else if (r < 0.7) out.push(`int ${n[0]} = ${n[1]};`);
      else out.push(`${n[0]} = ${n[1]};`);
    }
    return out;
  });
  const types = Array.from({ length: 100 }, () => some(rand, ['char', 'int', 'double', 'float'], 5));
  const want = python('_lib01', 'out = [[meaning(p) for p in data[0]], [offsets(t) for t in data[1]]]', [programs, types]);
  programs.forEach((p, i) => assert.deepEqual(N.bindings(p).map((b) => [b.line, b.name, b.to, b.tables]), want[0][i], p.join(' ')));
  types.forEach((t, i) => assert.deepEqual(N.offsets(t), want[1][i], t.join()));

  const files = Array.from({ length: 200 }, () => ['f', 'g', 'h'].map((n, k) => ({ name: `${k}.o`, defines: { [n]: Math.floor(rand() * 3) }, code: Array.from({ length: 3 + Math.floor(rand() * 3) }, () => ({ op: 'CALL', ref: some(rand, ['f', 'g', 'h'], 1)[0] })) })));
  const at = python('_lib01', 'out = [{n: address([(len(f["code"]), f["defines"]) for f in fs], n, 500) for n in "fgh"} for fs in data]', files);
  files.forEach((fs, i) => {
    const j = L.link(fs);
    assert.equal(j.wrong, null);
    L.loaded(j, 500).forEach((c, k) => assert.equal(c.address, at[i][fs.flatMap((f) => f.code)[k].ref]));
  });
  assert.deepEqual(L.link([{ name: 'a', defines: {}, code: [{ op: 'CALL', ref: 'f' }] }]).wrong, { name: 'f', why: 'missing' });
  const asm = [['LOAD #3', 'loop: DEC', 'JZ end', 'JMP loop', 'end: HALT'], ['top: INC', 'JMP top']];
  const passes = python('_lib01', 'out = [[w, sorted(e)] for w, e in (two_passes(p, 100) for p in data)]', asm);
  asm.forEach((p, i) => {
    const a = L.assemble(p, 100);
    assert.deepEqual([a.labels, [...a.early].sort()], passes[i]);
  });
});

test('patterns and longest match agree with JavaScript’s matcher and with the Python tool', async () => {
  const P = await load('lexer/patterns.ts');
  const patterns = ['a?(b|c)*a', 'b?(a|c)*b', 'c?(b|a)*c', 'a*b', 'ab*', '(a|b)+c?', '((a|b)(a|c))*', 'a(b|)c', '[a-b]+c', 'a|bc|', '(ab?)+'];
  let words = [''], all = [];
  for (let n = 0; n < 6; n++) {
    all = all.concat(words);
    words = words.flatMap((w) => ['a', 'b', 'c'].map((x) => w + x));
  }
  for (const p of patterns) {
    const m = P.compile(p), rx = new RegExp(`^(?:${p})$`);
    for (const w of all) {
      let s = P.begin(m);
      for (const c of w) s = P.read(m, s, c);
      assert.equal(s.has(m.end), rx.test(w), `${p} on “${w}”`);
    }
  }
  const sets = [patterns.slice(0, 3), ['a*b', 'ab*', 'c(a|b)*'], ['ab', 'a*b', 'b(a|b)*c'], ['a', 'a*b']].map((s) => s.map((pattern, i) => ({ name: `T${i + 1}`, pattern })));
  const jobs = sets.flatMap((rules) => all.filter((w) => w.length > 2).filter((_, i) => i % 3 === 0).map((w) => [rules, w]));
  const want = python('_lib02', `
out = []
for rules, w in data:
    try:
        out.append(["".join(n for n, _ in lex([(r["name"], r["pattern"]) for r in rules], w)), None])
    except LexicalError as e:
        out.append(["".join(n for n, _ in e.tokens), e.at])`, jobs);
  jobs.forEach(([rules, w], i) => {
    const { cuts, stuck } = P.cutAll(rules, w);
    assert.deepEqual([cuts.map((c) => c.rule.name).join(''), stuck], want[i], `${rules.map((r) => r.pattern)} on ${w}`);
  });
  assert.equal(P.cutAll(sets[0], 'bbaacabc').cuts.map((c) => c.text).join(' '), 'bbaac abc');
});

test('FORTRAN statements and the buffer', async () => {
  const [{ readFortran }, { buffered }] = await Promise.all([load('lexer/fortran.ts'), load('lexer/buffer.ts')]);
  const lines = ['DO 10 I = 1.25', 'DO 10 I = 1,25', 'DO 5 K = 3', 'DO 5 K = 3, 9', 'IF = THEN + 1', 'END = 4.0', 'DO 7 J = A(1,2)', 'DO 7 J = A(1,2),9', 'DO 13 I = 1', 'A = DIM ***7', 'READ = 15.0', 'GO TO 3 = 10', 'X = A ** 2', 'X = 1, 2'];
  const want = python('_lib02', 'out = [fortran(l) for l in data]', lines);
  lines.forEach((l, i) => {
    const f = readFortran(l);
    assert.equal(!f.wrong, want[i] !== null, l);
    if (want[i]) assert.deepEqual(f.tokens.map((t) => t.text), want[i], l);
  });
  const sizes = [];
  for (let n = 1; n < 40; n++) for (const h of [2, 3, 4, 7]) for (const s of [false, true]) sizes.push([n, h, s]);
  const tests = python('_lib02', 'out = [buffer_tests(*d) for d in data]', sizes);
  sizes.forEach(([n, h, s], i) => assert.equal(buffered(n, h, s).at(-1).tests, tests[i], `${n} characters, halves of ${h}, ${s}`));
});
