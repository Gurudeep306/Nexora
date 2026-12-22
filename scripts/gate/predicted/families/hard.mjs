/* Hard families for Programming and Data Structures, Algorithms and Operating
   Systems: multi-step questions for students who aim at 90+ out of 100.
   Programs carry `run` (compiled and compared); concurrent programs are
   explored state by state; the rest have an independent `chk`. */
import { F, pool, k, code, tbl, range, sum, C, fx, lg, graphFig, circlePts, treeFig, treeScene } from '../lib.mjs'

const indent = (b, n = 4) => b.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n')
const prog = (pre, body) => `#include <stdio.h>\n${pre ? `${pre}\n` : ''}int main() {\n${indent(body)}\n    return 0;\n}`
const ASK = 'The output of the program is ______.'
const inf = (x) => (x === Infinity ? '∞' : x)
/** Tries gen until it gives a question. */
const until = (f, n = 4000) => { for (let i = 0; i < n; i++) { const x = f(); if (x) return x } throw new Error('no variant found') }

/* ════════ Programming and Data Structures ════════ */
let s = 'pds'

F({
  id: 'pds-ptr-to-ptr', s, tp: 'c', m: 2, lv: 3, w: 1.2, tpl: 'pds.cptr', tags: ['pointers', 'pointer-arithmetic', 'arrays'], basis: ['cse-2025-2-cs-52', 'cse-2024-2-cs-26', 'cse-2022-cs-11'],
  gen: (r) => until(() => {
    const n = 6
    const a0 = range(1, n).map(() => r.int(2, 25))
    const p0 = r.sample(range(0, n - 2), 3)
    const [a, p] = [[...a0], [...p0]]
    let [q, x] = [0, 0]
    const c = r.int(2, 6)
    const at = (i) => `a[${i}]`
    const O = [
      ['x += **q;', () => true, () => { x += a[p[q]]; return `q points to p[${q}], which points to ${at(p[q])}: adds ${a[p[q]]}` }, 'x'],
      ['*q = *q + 1;', () => p[q] < n - 1, () => { p[q]++; return `changes the pointer p[${q}], which now points to ${at(p[q])}; no array element changes` }],
      [`**q = **q + ${c};`, () => true, () => { a[p[q]] += c; return `changes the integer: ${at(p[q])} becomes ${a[p[q]]}` }],
      ['q++;', () => q < 2, () => { q++; return `q now points to p[${q}]` }],
      ['x += *++*q;', () => p[q] < n - 1, () => { p[q]++; x += a[p[q]]; return `p[${q}] is first moved to ${at(p[q])}, then ${a[p[q]]} is added` }, 'x'],
      ['x += **++q;', () => q < 2, () => { q++; x += a[p[q]]; return `q is first moved to p[${q}], then ${at(p[q])} = ${a[p[q]]} is added` }, 'x'],
      ['x += *(*q + 1);', () => p[q] < n - 1, () => { x += a[p[q] + 1]; return `adds the element after ${at(p[q])}: ${at(p[q] + 1)} = ${a[p[q] + 1]}. Nothing moves` }, 'x'],
      ['x += *q[1];', () => q < 2, () => { x += a[p[q + 1]]; return `q[1] is p[${q + 1}], so ${at(p[q + 1])} = ${a[p[q + 1]]} is added` }, 'x'],
      ['(**q)++;', () => true, () => { a[p[q]]++; return `${at(p[q])} becomes ${a[p[q]]}` }],
    ]
    const used = []
    const log = []
    while (used.length < 6) {
      const o = r.pick(O.filter((z) => !used.includes(z)))
      if (!o[1]()) return null
      used.push(o)
      const why = o[2]()
      log.push([k(o[0]), why, x])
    }
    if (used.filter((o) => o[3]).length < 2 || !used.some((o) => o[0].includes('++q') || o[0] === 'q++;') || !used.some((o) => o[0] === '*q = *q + 1;' || o[0].includes('++*q'))) return null
    const out = x + a[p[q]]
    const src = prog('', `int a[] = {${a0.join(', ')}};\nint *p[] = {${p0.map((i) => (i ? `a + ${i}` : 'a')).join(', ')}};\nint **q = p, x = 0;\n${used.map((o) => o[0]).join('\n')}\nprintf("%d", x + **q);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: out, run: { src, out: String(out) },
      ap: 'Keep three levels apart: q selects one of the pointers p[0], p[1], p[2]; that pointer selects an array element; only a change through two stars changes an integer.',
      con: ['Pointer to pointer', 'Array of pointers'],
      st: [['Starting state', `${p0.map((i, j) => `p[${j}] points to a[${i}] = ${a0[i]}`).join(', ')}. q points to p[0] and x = 0.`], ['Execute the statements', tbl(['Statement', 'Effect', 'x after'], log)], ['Print', `q points to p[${q}], which points to a[${p[q]}] = ${a[p[q]]}. The output is $${x} + ${a[p[q]]} = ${out}$.`]],
      pit: [`${k('*++*q')} moves the pointer stored in the array p, but ${k('**++q')} moves q itself.`],
    }
  }),
})

F({
  id: 'pds-fn-pointer', s, tp: 'c', m: 2, w: 0.9, tpl: 'pds.cparam', tags: ['functions', 'pointers', 'c-programming'], basis: ['cse-2025-1-cs-24', 'cse-2018-cs-29', 'cse-2019-cs-18'],
  gen: (r) => until(() => {
    const c = r.int(2, 5)
    const B = r.sample([
      [`return a + ${c} * b;`, (a, b) => a + c * b], ['return a * b;', (a, b) => a * b], ['return a > b ? a - b : b - a;', (a, b) => Math.abs(a - b)],
      ['return a / 2 + b;', (a, b) => (a >> 1) + b], ['return 2 * a - b;', (a, b) => 2 * a - b], [`return a % ${c + 4} + b * b;`, (a, b) => (a % (c + 4)) + b * b],
    ], 3)
    const N = ['add', 'mix', 'cut']
    const ord = r.shuffle([0, 1, 2])
    const cb = r.bool(0.4)
    const x0 = r.int(3, 20)
    const n = r.int(4, 5)
    let x = x0
    const rows = []
    const hit = new Set()
    for (let i = 1; i <= n; i++) { const j = x % 3; const f = ord[j]; hit.add(f); const y = cb ? B[f][1](B[f][1](x, i), i) : B[f][1](x, i); if (y < 0 || y > 3000) return null; rows.push([i, x, j, N[f], ...(cb ? [B[f][1](x, i)] : []), y]); if (cb && B[f][1](x, i) < 0) return null; x = y }
    if (hit.size < 3) return null
    const src = prog(`${B.map((b, i) => `int ${N[i]}(int a, int b) { ${b[0]} }`).join('\n')}${cb ? '\nint twice(int (*g)(int, int), int a, int b) { return g(g(a, b), b); }' : ''}`, `int (*f[3])(int, int) = {${ord.map((i) => N[i]).join(', ')}};\nint i, x = ${x0};\nfor (i = 1; i <= ${n}; i++)\n    x = ${cb ? 'twice(f[x % 3], x, i)' : 'f[x % 3](x, i)'};\nprintf("%d", x);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: x, run: { src, out: String(x) },
      ap: `f is an array of function pointers. In every pass the old value of x chooses the function, and the same old value is its first argument.${cb ? ' twice applies the chosen function two times.' : ''}`,
      con: ['Function pointers', 'Loop tracing'],
      st: [['Read the table of functions', ord.map((i, j) => `f[${j}] is ${N[i]}`).join(', ') + '.'], ['Trace the passes', tbl(['i', 'x before', 'x % 3', 'function', ...(cb ? ['after the first application'] : []), 'x after'], rows)], ['Output', `The program prints **${x}**.`]],
      pit: ['The order of the functions in the array f is not the order in which they are defined.', ...(cb ? ['The function is chosen once in a pass; it is not chosen again for the second application.'] : [])],
    }
  }),
})

F({
  id: 'pds-array-types', s, tp: 'arrays', m: 2, lv: 3, w: 0.9, tpl: 'pds.cptr', tags: ['2d-array', 'pointer-arithmetic', 'address-calculation'], basis: ['cse-2015-2-cs-32', 'cse-2025-2-cs-9', 'cse-2024-2-cs-26'],
  gen: (r) => until(() => {
    const [M, N] = [r.int(3, 6), r.int(4, 8)]
    const B = r.pick([1000, 2000, 3000, 4000])
    const i = r.int(1, M - 2)
    const j = r.int(1, N - 2)
    const W = 4 * N
    // [expression, right offset, wrong offset, type, unit]
    const E = [
      [`a + ${i}`, i * W, 4 * i, `a is converted to a pointer to its first row, of type int (*)[${N}], so adding ${i} moves ${i} rows of ${W} bytes`],
      [`*a + ${j}`, 4 * j, j * W, `*a is the first row, which is converted to int *, so adding ${j} moves ${j} integers of 4 bytes`],
      ['&a + 1', M * W, W, `&a points to the whole array of ${M} × ${N} integers, so adding 1 moves ${M * W} bytes`],
      [`*(a + ${i}) + ${j}`, i * W + 4 * j, (i + j) * W, `a + ${i} moves ${i} rows; after one star the pointer has type int *, so adding ${j} moves ${j} integers`],
      [`&a[${i}] + 1`, (i + 1) * W, i * W + 4, `&a[${i}] points to a row, so adding 1 moves to the start of the next row`],
      [`a[${i}] + ${j}`, i * W + 4 * j, (i + j) * W, `a[${i}] is a row and is converted to int *, so adding ${j} moves ${j} integers`],
      [`&a[${i}][${j}] + 1`, i * W + 4 * j + 4, i * W + 4 * j + W, `&a[${i}][${j}] has type int *, so adding 1 moves one integer`],
      [`*(&a[${i}] - 1) + ${j}`, (i - 1) * W + 4 * j, i * W + 4 * j - 4, `&a[${i}] - 1 is one row back; after the star the unit is one integer`],
    ]
    const four = r.sample(E, 4)
    const pick = four.map((e) => (e[1] === e[2] ? null : [e, r.bool()]))
    if (pick.includes(null) || !pick.some((x) => x[1])) return null
    const src = prog('', `int a[${M}][${N}];\nprintf("${four.map(() => '%d').join(' ')}", ${four.map((e) => `(int)((char *)(${e[0]}) - (char *)a)`).join(',\n       ')});`)
    return {
      t: `Consider the declaration ${k(`int a[${M}][${N}];`)} in C. An ${k('int')} takes 4 bytes, memory is byte addressable, and the array starts at address ${B}. Which of the following statements is/are TRUE?`,
      msq: pick.map(([e, ok]) => [`The value of ${k(e[0])} is the address ${B + (ok ? e[1] : e[2])}.`, ok, `${e[3][0].toUpperCase()}${e[3].slice(1)}: ${B} + ${e[1]} = ${B + e[1]}.`]),
      run: { src, out: four.map((e) => e[1]).join(' ') },
      ap: 'Find the type of the pointer first. Adding 1 to a pointer moves it by the size of the object it points to: an integer, a row or the whole array.',
      con: ['Pointer types', 'Two-dimensional arrays'],
      st: [['Sizes', `One integer: 4 bytes. One row: $${N} \\times 4 = ${W}$ bytes. The whole array: $${M} \\times ${W} = ${M * W}$ bytes.`], ['Work out each expression', four.map((e) => `- ${k(e[0])}: ${e[3]}. Address $${B} + ${e[1]} = ${B + e[1]}$.`).join('\n')], ['Compare with the statements', `${pick.filter((x) => x[1]).length} of the four statements give the right address.`]],
      pit: [`${k('a')}, ${k('*a')} and ${k('&a')} have the same address value but different types, so adding 1 gives three different results.`],
    }
  }),
})

F({
  id: 'pds-mutual-rec', s, tp: 'recursion', m: 2, lv: 3, w: 1.2, tpl: 'pds.recval', tags: ['recursion', 'static-variable', 'c-programming'], basis: ['cse-2026-1-cs-51', 'cse-2025-1-cs-51', 'cse-2019-cs-27'],
  gen: (r) => until(() => {
    const c = r.int(1, 4)
    const st = r.bool(0.65)
    const s0 = r.int(0, 3)
    const fb = r.pick([['int r = g(n - 1);\nreturn r + n;', 1, (x, n) => x + n], [`int r = g(n - 1);\nreturn 2 * r - ${c};`, 1, (x) => 2 * x - c], ['int r = g(n - 2);\nreturn n % 2 ? r + n : r - 1;', 2, (x, n) => (n % 2 ? x + n : x - 1)]])
    const gb = st ? r.pick([['s = s + n;\nint r = f(n - 1);\nreturn r + s;', 1, (x, n, S) => x + S], ['s = s + 2;\nint r = f(n - 2);\nreturn r + s * n;', 2, (x, n, S) => x + S * n]]) : r.pick([['int r = f(n - 1);\nreturn n % 2 ? r + 3 : 2 * r;', 1, (x, n) => (n % 2 ? x + 3 : 2 * x)], ['int r = f(n - 2);\nreturn r * 2 + n;', 2, (x, n) => x * 2 + n]])
    const [bf, bg] = [r.int(1, 3), r.int(0, 2)]
    const n0 = r.int(8, 13)
    let S = s0
    const calls = []
    const rets = []
    const go = (w, n) => {
      calls.push(`${w}(${n})`)
      let v
      if (n <= 1) v = w === 'f' ? bf : bg
      else if (w === 'f') v = fb[2](go('g', n - fb[1]), n)
      else { if (st) S += gb[0].startsWith('s = s + n') ? n : 2; const x = go('f', n - gb[1]); v = gb[2](x, n, S) }
      rets.push([k(`${w}(${n})`), v])
      return v
    }
    const out = go('f', n0)
    if (calls.length < 5 || calls.length > 12 || Math.abs(out) > 5000) return null
    const src = prog(`int g(int n);\nint f(int n) {\n    if (n <= 1) return ${bf};\n${indent(fb[0])}\n}\nint g(int n) {\n${st ? `    static int s = ${s0};\n` : ''}    if (n <= 1) return ${bg};\n${indent(gb[0])}\n}`, `printf("%d", f(${n0}));`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: out, run: { src, out: String(out) },
      ap: `f and g call each other in one chain. Follow the chain down to the base case${st ? ', updating the static variable s on the way,' : ''} and then work out the returned values from the last call back to the first.`,
      con: ['Mutual recursion', ...(st ? ['Static variable'] : ['Tracing calls'])],
      st: [['Chain of calls', `${calls.map(k).join(', then ')}. The last one returns at once.${st ? ` On the way down s grows from ${s0} to ${S}.` : ''}`], ['Returned values, last call first', `${st ? `Every ${k('return')} in g that uses s runs after the whole chain below it has finished, so it uses the final value s = ${S}.\n\n` : ''}${tbl(['Call', 'Returned value'], rets)}`], ['Output', `The program prints **${out}**.`]],
      ...(st ? { pit: ['There is one copy of s for all the calls of g. Using the value that s had when each call started gives a wrong answer.'] } : { pit: ['Use the body of the right function at each step; f and g have different bodies and base values.'] }),
    }
  }),
})

F({
  id: 'pds-struct-ptr', s, tp: 'c', m: 2, lv: 3, w: 1, tpl: 'pds.cparam', tags: ['struct', 'pointers', 'parameter-passing'], basis: ['cse-2018-cs-29', 'cse-2026-2-cs-50', 'cse-2021-1-cs-39'],
  gen: (r) => until(() => {
    const [x0, y0, va, vb, c, d] = [r.int(2, 12), r.int(13, 25), r.int(1, 6), r.int(1, 9), r.int(1, 5), r.int(2, 4)]
    const m = { x: x0, y: y0 }
    const S = { a: { v: va, p: 'x' }, b: { v: vb, p: 'y' } }
    const show = () => `a = (${S.a.v}, &${S.a.p}), b = (${S.b.v}, &${S.b.p}), x = ${m.x}, y = ${m.y}`
    const f = (n) => () => { const v = S[n].v + c; m[S[n].p] += v; return `the copy has v = ${v}, so ${S[n].p} grows by ${v}; ${n}.v itself stays ${S[n].v}` }
    const g = (n) => () => { S[n].v += m[S[n].p]; m[S[n].p] = d; return `${n}.v becomes ${S[n].v} and ${S[n].p} becomes ${d}` }
    const O = [
      ['f(a);', f('a')], ['f(b);', f('b')], ['g(&a);', g('a')], ['g(&b);', g('b')],
      ['b = a;', () => { S.b = { ...S.a }; return `both members are copied, so b.p also points to ${S.a.p}` }],
      ['a.p = b.p;', () => { S.a.p = S.b.p; return `a.p now points to ${S.b.p}` }],
      ['a.v++;', () => { S.a.v++; return `a.v becomes ${S.a.v}` }],
      ['*b.p += a.v;', () => { m[S.b.p] += S.a.v; return `${S.b.p} grows by a.v = ${S.a.v}` }],
    ]
    const use = r.sample(O, 5)
    const nm = use.map((o) => o[0])
    if (!nm.some((z) => z[0] === 'f') || !nm.some((z) => z[0] === 'g') || !(nm.includes('b = a;') || nm.includes('a.p = b.p;'))) return null
    const log = use.map((o) => { const w = o[1](); return [k(o[0]), w, show()] })
    const out = S.a.v + m[S.a.p] + S.b.v + m[S.b.p]
    const src = prog(`struct item { int v; int *p; };\nvoid f(struct item s) {\n    s.v = s.v + ${c};\n    *s.p = *s.p + s.v;\n}\nvoid g(struct item *s) {\n    s->v = s->v + *s->p;\n    *s->p = ${d};\n}`, `int x = ${x0}, y = ${y0};\nstruct item a = {${va}, &x}, b = {${vb}, &y};\n${nm.join('\n')}\nprintf("%d", a.v + *a.p + b.v + *b.p);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: out, run: { src, out: String(out) },
      ap: 'A structure passed by value is copied, but a pointer inside the copy still points to the same integer. So f can change x or y, but never a.v or b.v.',
      con: ['Structures by value', 'Pointer members'],
      st: [['Starting state', `a = (${va}, &x), b = (${vb}, &y), x = ${x0}, y = ${y0}`], ['Execute the statements', tbl(['Statement', 'Effect', 'State after'], log)], ['Add the four values', `$${S.a.v} + ${m[S.a.p]} + ${S.b.v} + ${m[S.b.p]} = ${out}$`]],
      pit: ['Assigning one structure to another copies the pointer, not the integer it points to.', ...(S.a.p === S.b.p ? [`At the end a.p and b.p both point to ${S.a.p}, so its value is added twice.`] : [])],
    }
  }),
})

F({
  id: 'pds-string-walk', s, tp: 'arrays', m: 2, w: 1, tpl: 'pds.cptr', tags: ['strings', 'pointers', 'c-programming'], basis: ['cse-2024-2-cs-23', 'cse-2025-2-cs-9', 'cse-2017-1-cs-55'],
  gen: (r) => until(() => {
    const V = r.pick(['squeeze', 'pal', 'pairs', 'lead', 'last'])
    const al = r.sample([...'abcdeghkmnprst'], 4)
    const rnd = (n, run) => { let o = ''; while (o.length < n) o += r.pick(al).repeat(run ? r.int(1, 3) : 1); return o.slice(0, n) }
    const mk = (fn, call, str) => `#include <stdio.h>\n#include <string.h>\n${fn}\nint main() {\n    char s[] = "${str}";\n    ${call}\n    return 0;\n}`
    const str_ = (fn, z, out, w, steps, ap, pit) => {
      if (w.filter((x) => x[0] !== out && x[0]).length < 3 || out.length < 3) return null
      const src = mk(fn, 'f(s);\n    printf("%s", s);', z)
      return { t: `What is the output of the following C program?\n\n${code(src)}`, mcq: { c: [k(out), 'It is what the pointer code leaves in the array before the null character.'], w: w.filter((x) => x[0] !== out && x[0]).map((x) => [k(x[0]), x[1]]) }, run: { src, out }, ap, con: ['String pointers', 'In-place update'], st: steps, pit: [pit] }
    }
    if (V === 'squeeze') {
      const z = rnd(r.int(9, 11), true)
      const kp = r.bool()
      const keep = (i) => (kp ? z[i] !== z[i + 1] : z[i] === z[i + 1])
      const out = [...z].filter((_, i) => keep(i)).join('')
      return str_(`void f(char *s) {\n    char *d = s;\n    while (*s) {\n        if (*s ${kp ? '!=' : '=='} *(s + 1)) *d++ = *s;\n        s++;\n    }\n    *d = '\\0';\n}`, z, out, [[[...z].filter((_, i) => !keep(i)).join(''), 'This uses the opposite condition.'], [[...z].filter((c, i) => z.indexOf(c) === i).join(''), 'This keeps the first occurrence of each letter, but the code compares neighbours only.'], [z, 'The string changes, because some characters are not copied.'], [out + out.at(-1), 'One character too many: the null character is stored right after the last copied one.'], [out.slice(1), 'The first kept character is missing.'], [out.slice(0, -1), 'The last kept character is missing.']],
        [['What is copied', `A character is copied to d only if it ${kp ? 'differs from' : 'equals'} the next one. The last character is compared with the null character, so it is ${kp ? 'always' : 'never'} copied.`], ['Mark the kept characters', [...z].map((c, i) => (keep(i) ? `**${c}**` : c)).join(' ')], ['Result', `The kept characters are ${k(out)}.`]], 'd never moves ahead of s, so copying inside the same array is safe. Mark the characters that are copied.', 'Compare neighbours in the original string; d writes only to places that s has already passed.')
    }
    if (V === 'pairs') {
      const z = r.sample([...'abcdefghijklmnop'], r.pick([7, 8, 9])).join('')
      const st = r.pick([2, 1])
      const A = [...z]
      const rows = []
      for (let i = 0; i + 1 < A.length; i += st) { [A[i], A[i + 1]] = [A[i + 1], A[i]]; rows.push([i, k(A.join(''))]) }
      const out = A.join('')
      const alt = [...z]; for (let i = 0; i + 1 < alt.length; i += 3 - st) [alt[i], alt[i + 1]] = [alt[i + 1], alt[i]]
      return str_(`void f(char *s) {\n    char t;\n    while (*s && *(s + 1)) {\n        t = *s;\n        *s = *(s + 1);\n        *(s + 1) = t;\n        s += ${st};\n    }\n}`, z, out, [[alt.join(''), `This is the result when s moves by ${3 - st} instead of ${st}.`], [[...z].reverse().join(''), 'Only neighbours are exchanged, and each pair of places once, so the string is not reversed.'], [z, 'The exchanges do not cancel each other.'], [z.at(-1) + z.slice(0, -1), 'This moves the last character to the front.']],
        [['One pass', `The characters at s and s + 1 are exchanged, and s moves by ${st}.`], ['Trace', tbl(['s points to index', 'String after the exchange'], rows)], ['Result', st === 1 ? `The first character is carried to the end: ${k(out)}.` : `Neighbours are exchanged in separate pairs${z.length % 2 ? ', and the last character stays' : ''}: ${k(out)}.`]], 'Look at one pass: two neighbours are exchanged. Then see how far s moves before the next exchange.', 'With a step of 1 the same character is exchanged again and again; with a step of 2 every character moves at most once.')
    }
    if (V === 'pal') {
      const z = rnd(r.int(9, 12), false)
      const n = z.length
      const bad = range(0, (n >> 1) - 1).filter((i) => z[i] !== z[n - 1 - i])
      if (bad.length < 2 || bad.length === n >> 1) return null
      const v = sum(bad.map((i) => i + 1))
      const src = mk('int f(char *s) {\n    char *p = s, *q = s + strlen(s) - 1;\n    int c = 0;\n    while (p < q)\n        if (*p++ != *q--) c += p - s;\n    return c;\n}', 'printf("%d", f(s));', z)
      return { t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`, nat: v, run: { src, out: String(v) }, ap: 'p walks from the left and q from the right. The comparison uses the old positions, but when c is updated p has already moved one place.', con: ['Two pointers on a string', 'Postfix increment'], st: [['Compare the pairs', tbl(['p at', 'q at', 'Characters', 'p - s after the comparison', 'Added to c'], range(0, (n >> 1) - 1).map((i) => [i, n - 1 - i, `${z[i]}, ${z[n - 1 - i]}`, i + 1, bad.includes(i) ? i + 1 : 0]))], ['Add', `$${bad.map((i) => i + 1).join(' + ')} = ${v}$`]], pit: [`${k('p - s')} is evaluated after ${k('p++')}, so it is one more than the index that was compared.`] }
    }
    if (V === 'lead') {
      const z = range(1, r.int(8, 10)).map(() => r.pick([...'bcdfghjkmnpqtw'])).join('')
      let i = 0
      const rows = []
      let c = 0
      for (let j = 1; j < z.length; j++) if (z[j] > z[i]) { c += j - i; rows.push([`${z[j]} (index ${j})`, `${z[i]} (index ${i})`, j - i]); i = j }
      if (rows.length < 2) return null
      const v = c * 10 + rows.length
      const src = mk('int f(char *s) {\n    char *p = s;\n    int c = 0, n = 0;\n    while (*++p)\n        if (*p > *s) {\n            c += p - s;\n            s = p;\n            n++;\n        }\n    return 10 * c + n;\n}', 'printf("%d", f(s));', z)
      return { t: `Consider the following C program. Assume ASCII encoding.\n\n${code(src)}\n\n${ASK}`, nat: v, run: { src, out: String(v) }, ap: 's always points to the largest character seen so far. Each time a larger one is found, c grows by the distance between the two and s jumps there.', con: ['Pointer difference', 'Running maximum'], st: [['Find the new maxima', tbl(['New maximum', 'Previous maximum', 'p - s'], rows)], ['Totals', `c = ${c} and n = ${rows.length}.`], ['Output', `$10 \\times ${c} + ${rows.length} = ${v}$`]], sc: 'The distances add up to the index of the last new maximum.' }
    }
    const z = rnd(r.int(9, 11), false)
    const ch = r.pick(al)
    const idx = [...z].map((c, i) => (c === ch ? i : -1)).filter((i) => i >= 0)
    if (idx.length < 2 || idx.at(-1) > z.length - 4) return null
    const out = z.slice(idx.at(-1) + 1)
    const src = `#include <stdio.h>\nchar *f(char *s, char c) {\n    char *p = s;\n    while (*p)\n        if (*p++ == c) s = p;\n    return s;\n}\nint main() {\n    char s[] = "${z}";\n    printf("%s", f(s, '${ch}'));\n    return 0;\n}`
    const w = [[z.slice(idx.at(-1)), `s is set after p has moved, so it does not point to ${ch} itself.`], [z.slice(idx[0] + 1), 'The loop does not stop at the first match; later matches move s again.'], [z.slice(idx[0]), 'The loop goes on after the first match.'], [[...z].filter((c) => c !== ch).join(''), 'No character is removed; only a pointer is moved.']]
    return { t: `What is the output of the following C program?\n\n${code(src)}`, mcq: { c: [k(out), `It is the part of the string after the last ${ch}.`], w: w.map((x) => [k(x[0]), x[1]]) }, run: { src, out }, ap: `Every time ${ch} is found, s is set to the character after it. The last match decides the result.`, con: ['Pointer into a string', 'Postfix increment'], st: [['Where s is changed', `${ch} occurs at indices ${idx.join(', ')}. The comparison uses the old p, and p has already moved when s = p is executed.`], ['Final value', `s points to index ${idx.at(-1) + 1}.`], ['Output', `Printing from there gives ${k(out)}.`]] }
  }),
})

F({
  id: 'pds-graph-mem', s, tp: 'graphs-ds', m: 1, w: 0.6, tpl: 'pds.llcost', tags: ['adjacency-matrix', 'linked-lists', 'data-structures'], basis: ['cse-2023-cs-3', 'cse-2020-cs-16'],
  gen(r) {
    const n = 8 * r.int(5, 40)
    const [h, nd] = r.pick([[8, 16], [4, 8], [8, 12]])
    const un = r.bool()
    const bit = r.bool()
    const mt = bit ? (n * n) / 8 : n * n
    const per = un ? 2 * nd : nd
    const e = Math.ceil((mt - h * n) / per) - 1
    if (e < 10 || e > (un ? (n * (n - 1)) / 2 : n * (n - 1))) return this.gen(r)
    const ask = r.bool(0.6)
    const m = r.int(n, 3 * n)
    const T = `${un ? 'An undirected' : 'A directed'} graph without self-loops has ${n} vertices. It can be stored as an adjacency list: an array of ${n} head pointers of ${h} bytes each, and a list node of ${nd} bytes for every entry of a list. ${un ? 'Every edge appears in the lists of both of its ends.' : 'Every edge appears once, in the list of its start vertex.'}`
    if (!ask) return { t: `${T} The graph has ${m} edges. The number of pointers with the value NULL in the whole structure is ______. (Every list is a singly linked list that ends with NULL, and the head pointer of an empty list is NULL.)`, nat: n, ap: 'Each list, empty or not, ends in exactly one NULL pointer.', con: ['Adjacency list'], st: [['One list', 'An empty list has a NULL head. A list with entries has a NULL only in its last node. Either way there is exactly one NULL.'], ['All lists', `There are ${n} lists, so **${n}** NULL pointers. The number of edges does not matter.`]] }
    return {
      t: `${T} It can also be stored as an adjacency matrix with ${bit ? 'one bit' : 'one byte'} per entry. The largest number of edges for which the adjacency list takes less memory than the matrix is ______.`,
      nat: e, ap: 'Write both sizes in bytes. The matrix has a fixed size; the list grows with the number of edges.', con: ['Adjacency list', 'Adjacency matrix'],
      st: [['Matrix', `$${n} \\times ${n}$ ${bit ? 'bits' : 'bytes'} $= ${mt}$ bytes`], ['Adjacency list', `$${n} \\times ${h} + ${per}E = ${h * n} + ${per}E$ bytes${un ? ', with two nodes for each edge' : ''}`], ['Compare', `$${h * n} + ${per}E < ${mt}$ gives $E < ${fx((mt - h * n) / per, 3)}$, so the largest value is $E = ${e}$.`]],
      pit: [un ? 'Each undirected edge needs two list nodes.' : 'Each directed edge needs only one list node.'],
      chk: () => { let x = 0; while (h * n + per * (x + 1) < mt) x++; return x },
    }
  },
})

F({
  id: 'pds-graph-code', s, tp: 'graphs-ds', m: 2, lv: 3, w: 0.9, tpl: 'pds.creason', tags: ['adjacency-matrix', 'c-programming', 'counting'], basis: ['cse-2016-1-cs-34', 'cse-2017-2-cs-37', 'cse-2024-2-cs-32'],
  gen: (r) => until(() => {
    const n = 6
    const V = range(0, 5).map(String)
    const all = range(0, 5).flatMap((i) => range(i + 1, 5).map((j) => [i, j]))
    const E = r.sample(all, r.int(8, 10)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const A = range(0, 5).map((i) => range(0, 5).map((j) => (E.some((e) => (e[0] === i && e[1] === j) || (e[1] === i && e[0] === j)) ? 1 : 0)))
    const tri = []
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let l = j + 1; l < n; l++) if (A[i][j] && A[j][l] && A[i][l]) tri.push([i, j, l])
    const deg = A.map(sum)
    const d2 = all.filter(([i, j]) => !A[i][j] && range(0, 5).some((l) => A[i][l] && A[l][j]))
    const P = r.pick([
      () => ({ b: 'for (i = 0; i < 6; i++)\n    for (j = 0; j < 6; j++)\n        for (k = 0; k < 6; k++)\n            if (A[i][j] && A[j][k] && A[k][i]) c++;', v: 6 * tri.length, st: [['Meaning of the condition', 'The condition holds when i, j and k are three different vertices with all three edges present, because A[i][i] is 0. So it finds triangles.'], ['Triangles of the graph', `${tri.map((t) => `{${t.join(', ')}}`).join(', ')}: ${tri.length} in all.`], ['How often each is counted', `Each triangle is found once for each order of its three vertices: $3! = 6$ times. $6 \\times ${tri.length} = ${6 * tri.length}$.`]], pit: 'The program counts ordered triples, not triangles.', ok: tri.length > 1 }),
      () => ({ b: 'for (i = 0; i < 6; i++)\n    for (j = i + 1; j < 6; j++)\n        if (!A[i][j])\n            for (k = 0; k < 6; k++)\n                if (A[i][k] && A[k][j]) { c++; break; }', v: d2.length, st: [['Meaning of the condition', 'The pair i < j is not joined by an edge, but some vertex k is a neighbour of both. So the distance between i and j is exactly 2. The break makes each pair count once.'], ['Pairs without an edge', all.filter(([i, j]) => !A[i][j]).map(([i, j]) => { const x = range(0, 5).filter((l) => A[i][l] && A[l][j]); return `- {${i}, ${j}}: ${x.length ? `common neighbour ${x[0]}, counted` : 'no common neighbour'}` }).join('\n')], ['Count', `**${d2.length}** pairs are at distance 2.`]], pit: 'Without the break the program would count every common neighbour separately.', ok: d2.length > 1 }),
      () => ({ b: 'for (i = 0; i < 6; i++)\n    for (j = 0; j < 6; j++)\n        for (k = j + 1; k < 6; k++)\n            if (A[i][j] && A[i][k]) c++;', v: sum(deg.map((d) => (d * (d - 1)) / 2)), st: [['Meaning of the condition', 'For each vertex i the inner loops choose two different neighbours j < k. So c counts paths of two edges by their middle vertex i.'], ['Count by degree', `A vertex of degree d has $d(d-1)/2$ pairs of neighbours.\n\n${tbl(['i', ...V], [['degree', ...deg], ['pairs', ...deg.map((d) => (d * (d - 1)) / 2)]])}`], ['Add', `$${deg.map((d) => (d * (d - 1)) / 2).join(' + ')} = ${sum(deg.map((d) => (d * (d - 1)) / 2))}$`]], pit: 'The pair j, k need not be joined by an edge, so this is not the number of triangles.', ok: true }),
      () => { const q = all.filter(([i, j]) => A[i][j] && !range(0, 5).some((l) => A[i][l] && A[l][j])); return { b: 'for (i = 0; i < 6; i++)\n    for (j = i + 1; j < 6; j++)\n        if (A[i][j]) {\n            for (k = 0; k < 6; k++)\n                if (A[i][k] && A[k][j]) break;\n            if (k == 6) c++;\n        }', v: q.length, st: [['Meaning of the condition', 'For every edge {i, j} the loop looks for a common neighbour k. k reaches 6 only if there is none, so c counts the edges that lie in no triangle.'], ['Check the edges', E.map(([i, j]) => { const x = range(0, 5).filter((l) => A[i][l] && A[l][j]); return `- {${i}, ${j}}: ${x.length ? `common neighbour ${x[0]}` : 'no common neighbour, counted'}` }).join('\n')], ['Count', `**${q.length}** edges.`]], pit: 'k keeps its value after the break, so k == 6 tells that the loop ended normally.', ok: q.length > 0 } },
    ])()
    if (!P.ok || deg.includes(0)) return null
    const mk = (init) => `int i, j, k, c = 0;\n${init}${P.b}\nprintf("%d", c);`
    return {
      t: `The 6 × 6 integer array A is the adjacency matrix (1 for an edge, 0 otherwise) of the undirected graph shown in the figure, whose vertices are numbered 0 to 5. The following C code is executed.\n\n${code(mk(''))}\n\nThe value printed is ______.`,
      fig: graphFig(circlePts(V), E.map((e) => e.map(String)), { title: `Undirected graph with edges ${E.map((e) => e.join('–')).join(', ')}` }),
      nat: P.v, run: { src: prog('', `int A[6][6] = {${A.map((x) => `{${x.join(',')}}`).join(', ')}};\n${mk('')}`), out: String(P.v) },
      ap: 'Do not trace the loops. Say in words which vertices satisfy the condition, count them on the figure, and then see how often each one is counted.',
      con: ['Adjacency matrix', 'Meaning of a loop'], st: P.st, pit: [P.pit],
    }
  }),
})

F({
  id: 'pds-odd-precedence', s, tp: 'stacks-queues', m: 2, lv: 3, w: 0.9, tpl: 'pds.sqtrace', tags: ['expression-evaluation', 'operator-precedence', 'infix-to-postfix'], basis: ['cse-2015-3-cs-12', 'cse-2024-2-cs-38'],
  gen: (r) => until(() => {
    const ops = r.shuffle(['+', '-', '*'])
    const pr = Object.fromEntries(ops.map((o, i) => [o, 3 - i]))
    const as = Object.fromEntries(ops.map((o) => [o, r.pick(['left', 'right'])]))
    const n = r.int(6, 7)
    const v = range(1, n).map(() => r.int(1, 9))
    const o = range(1, n - 1).map(() => r.pick(ops))
    if (new Set(o).size < 3 || !o.some((x, i) => i && o[i - 1] === x && x === '-')) return null
    const ap = (x, a, b) => (x === '+' ? a + b : x === '-' ? a - b : a * b)
    // Shunting-yard; the parenthesised form is built on the side.
    const out = []
    const st = []
    const red = []
    const pop = () => { const x = st.pop(); out.push(x); const b = red.pop(); const a = red.pop(); red.push([ap(x, a[0], b[0]), `(${a[1]} ${x} ${b[1]})`]) }
    v.forEach((x, i) => { out.push(x); red.push([x, String(x)]); if (i < o.length) { const y = o[i]; while (st.length && (pr[st.at(-1)] > pr[y] || (pr[st.at(-1)] === pr[y] && as[y] === 'left'))) pop(); st.push(y) } })
    while (st.length) pop()
    const val = red[0][0]
    const ex = v.map((x, i) => (i ? `${o[i - 1]} ${x}` : x)).join(' ')
    if (val === Function(`return ${ex}`)() || Math.abs(val) > 2000) return null
    const post = r.bool(0.35)
    const nm = { '+': '+', '-': '-', '*': '*' }
    const split = (lo, hi) => { if (lo === hi) return v[lo]; let b = -1; for (let i = lo; i < hi; i++) if (b < 0 || pr[o[i]] < pr[o[b]] || (pr[o[i]] === pr[o[b]] && as[o[i]] === 'left')) b = i; return ap(o[b], split(lo, b), split(b + 1, hi)) }
    const posOf = (seq) => { const E = []; for (const x of seq) { if (typeof x === 'number') E.push(x); else { const b = E.pop(); const a = E.pop(); E.push(ap(x, a, b)) } } return E[0] }
    let depth = 0; let mx = 0
    for (const x of out) { depth += typeof x === 'number' ? 1 : -1; mx = Math.max(mx, depth) }
    return {
      t: `In a programming language the binary operators have the following precedence and associativity.\n\n${tbl(['Operator', 'Precedence', 'Associativity'], ops.map((x, i) => [k(nm[x]), ['highest', 'middle', 'lowest'][i], as[x]]))}\n\nThe expression ${k(ex)} is converted to postfix and evaluated with a stack${post ? ', reading the postfix form from left to right. The maximum number of operands on the evaluation stack at any time is ______.' : '. The value of the expression is ______.'}`,
      nat: post ? mx : val,
      ap: 'Put in the brackets that the table demands: first group the operators of highest precedence, and group equal operators from the left or from the right as stated.',
      con: ['Operator precedence', 'Infix to postfix'],
      st: [['Add brackets', k(red[0][1])], ['Postfix form', k(out.join(' '))], post ? ['Follow the size of the stack', `An operand adds 1 and an operator removes 1. The sizes are ${(() => { let d = 0; return out.map((x) => (d += typeof x === 'number' ? 1 : -1)).join(', ') })()}, so the maximum is **${mx}**.`] : ['Evaluate', `The bracketed expression has the value **${val}**.`]],
      pit: [`${k('*')} does not have the highest precedence here just because it has it in C.`, 'Right associative means that a - b - c is a - (b - c).'].slice(ops[0] === '*' ? 1 : 0),
      chk: () => { if (posOf(out) !== split(0, n - 1)) return NaN; if (!post) return split(0, n - 1); const need = (lo, hi) => { if (lo === hi) return 1; let b = -1; for (let i = lo; i < hi; i++) if (b < 0 || pr[o[i]] < pr[o[b]] || (pr[o[i]] === pr[o[b]] && as[o[i]] === 'left')) b = i; return Math.max(need(lo, b), 1 + need(b + 1, hi)) }; return need(0, n - 1) },
    }
  }),
})

F({
  id: 'pds-min-stack', s, tp: 'stacks-queues', m: 2, lv: 3, w: 0.8, tpl: 'pds.sqimpl', tags: ['stack', 'push-pop', 'data-structures'], basis: ['cse-2014-2-cs-41', 'cse-2025-2-cs-35', 'cse-2022-cs-52'],
  gen: (r) => until(() => {
    const strict = r.bool(0.3)
    const S = []
    const M = []
    const ops = []
    const rows = []
    let [pu, ms] = [0, 0]
    const L = r.int(11, 13)
    while (ops.length < L) {
      const z = r.next()
      if (z < 0.55 || S.length < 2) { const x = S.length && r.bool(0.3) ? M.at(-1)?.[0] ?? r.int(2, 9) : r.int(2, 9); S.push(x); if (!M.length || x < M.at(-1)[0] || (!strict && x === M.at(-1)[0])) { M.push([x, 1]); pu++ } else if (strict && x === M.at(-1)[0]) M.at(-1)[1]++; ops.push(`push(${x})`) }
      else if (z < 0.85) { const y = S.pop(); if (y === M.at(-1)[0]) { if (--M.at(-1)[1] === 0) M.pop() } ops.push('pop()') }
      else { if (ops.at(-1) === 'min()') continue; ms += M.at(-1)[0]; ops.push('min()') }
      rows.push([k(ops.at(-1)), S.join(' ') || 'empty', M.map((x) => (strict ? `(${x[0]}, ${x[1]})` : x[0])).join(' ') || 'empty'])
    }
    if (ops.filter((x) => x === 'pop()').length < 3 || ops.filter((x) => x === 'min()').length < 2 || pu < 4 || S.length < 2) return null
    const ask = r.pick(['pushes', 'sum'])
    const v = ask === 'pushes' ? pu : ms
    return {
      t: `A stack that also supports ${k('min()')} is built from two ordinary stacks S and M, both empty at the start.\n\n- ${k('push(x)')} pushes x on S. ${strict ? 'If M is empty or x is smaller than the value at the top of M, the pair (x, 1) is pushed on M. If x equals the value at the top of M, the count in that pair is increased by 1.' : 'If M is empty or x is smaller than or equal to the top of M, x is also pushed on M.'}\n- ${k('pop()')} pops a value y from S. If y equals the ${strict ? 'value at the' : ''} top of M, ${strict ? 'the count in that pair is decreased by 1, and the pair is popped when its count becomes 0' : 'M is popped too'}.\n- ${k('min()')} returns the ${strict ? 'value at the ' : ''}top of M without changing the stacks.\n\nThe following operations are performed:\n\n${ops.map(k).join(', ')}\n\n${ask === 'pushes' ? 'The number of push operations performed on M is ______.' : `The sum of the values returned by all the ${k('min()')} calls is ______.`}`.replace('the  top', 'the top').replace('equals the top', 'equals the top'),
      nat: v, ap: `M holds the minimum of every prefix of S from the bottom. ${strict ? 'Equal minima share one pair with a count.' : 'Equal minima are stored again, so that a pop of one copy does not lose the other.'}`,
      con: ['Stack with minimum', 'Auxiliary stack'],
      st: [['Trace both stacks (top on the right)', tbl(['Operation', 'S', 'M'], rows)], ['Answer', ask === 'pushes' ? `M received **${pu}** pushes.` : `The calls of min() return ${rows.filter((x) => x[0] === k('min()')).map((x) => x[2].split(strict ? ') (' : ' ').at(-1).replace(/[()]/g, '').split(',')[0]).join(', ')}, and the sum is **${ms}**.`]],
      pit: [strict ? 'A push of a value equal to the minimum changes a count; it is not a push on M.' : 'A value equal to the current minimum is pushed on M as well.'],
      chk: () => { const Q = []; let [a, b] = [0, 0]; for (const o of ops) { const x = o.match(/\d+/); if (x) { const mn = Math.min(Infinity, ...Q); if (+x[0] < mn || (!strict && +x[0] === mn)) a++; Q.push(+x[0]) } else if (o === 'pop()') Q.pop(); else b += Math.min(...Q) } return ask === 'pushes' ? a : b },
    }
  }),
})

F({
  id: 'pds-kway-heap', s, tp: 'heaps', m: 2, lv: 3, w: 0.9, tpl: 'pds.heapops', tags: ['min-heap', 'priority-queue', 'heap'], basis: ['cse-2024-1-cs-31', 'cse-2023-cs-36', 'cse-2025-2-cs-28'],
  gen: (r) => until(() => {
    const K = 4
    const all = r.sample(range(1, 60), 18)
    const cut = [0, r.int(3, 6), 0, 0, 18]
    cut[2] = cut[1] + r.int(3, 6); cut[3] = cut[2] + r.int(3, 5)
    if (cut[3] > 15) return null
    const L = range(0, K - 1).map((i) => all.slice(cut[i], cut[i + 1]).sort((a, b) => a - b))
    const pos = Array(K).fill(0)
    const out = []
    const rows = []
    let first = null
    while (out.length < 18) {
      const c = range(0, K - 1).filter((i) => pos[i] < L[i].length)
      const m = c.reduce((a, b) => (L[a][pos[a]] < L[b][pos[b]] ? a : b))
      out.push(L[m][pos[m]++])
      const h = range(0, K - 1).filter((i) => pos[i] < L[i].length).map((i) => L[i][pos[i]])
      rows.push([out.length, out.at(-1), `L${m + 1}`, h.join(', ')])
      if (first === null && pos[m] === L[m].length) first = [out.length, m]
    }
    const t = r.int(7, 11)
    const ask = r.pick(['sum', 'sum', 'end'])
    if (ask === 'sum' && first[0] > t && r.bool(0.6)) return null
    const h = rows[t - 1][3].split(', ').map(Number)
    const show = rows.slice(0, ask === 'sum' ? t : first[0])
    return {
      t: `Four sorted lists are merged into one sorted list with a min-heap that holds at most one element from each list.\n\n${L.map((x, i) => `- L${i + 1}: ${x.join(', ')}`).join('\n')}\n\nAt the start the first element of every list is put into the heap. In each step the smallest element is removed from the heap and written to the output, and the next element of its list, if there is one, is inserted. ${ask === 'sum' ? `After ${t} elements have been written to the output (and the insertion that follows is finished), the sum of the elements in the heap is ______.` : 'The number of elements that have been written to the output at the moment when, for the first time, the last element of one of the lists is written is ______.'}`,
      nat: ask === 'sum' ? sum(h) : first[0],
      ap: ask === 'sum' ? 'At any time the heap holds exactly the smallest element of each list that has not been written yet. So it is enough to know the smallest elements overall.' : 'A list is finished when its largest element is written. Elements are written in sorted order, so compare the last elements of the lists.',
      con: ['k-way merge', 'Min-heap'],
      st: [['Steps of the merge', tbl(['Step', 'Written', 'From', 'Heap contents (as a set)'], show)], ['Answer', ask === 'sum' ? `$${h.join(' + ')} = ${sum(h)}$` : `L${first[1] + 1} ends with ${L[first[1]].at(-1)}, which is the smallest of the last elements ${L.map((x) => x.at(-1)).join(', ')}. It is written as element number **${first[0]}**.`]],
      sc: ask === 'sum' ? `Mark the ${t} smallest elements of all the lists. The next unmarked element of each list is in the heap.` : 'Count how many of the 18 elements are not larger than the smallest of the four last elements.',
      chk: () => { const so = [...all].sort((a, b) => a - b); if (ask !== 'sum') { const m = Math.min(...L.map((x) => x.at(-1))); return so.filter((x) => x <= m).length } const w = new Set(so.slice(0, t)); return sum(L.map((x) => x.find((y) => !w.has(y)) ?? 0)) },
    }
  }),
})

/* AVL insertion that reports each rebalancing. */
const hgt = (t) => (t ? t.h : -1)
const fixH = (t) => { t.h = 1 + Math.max(hgt(t.l), hgt(t.r)); return t }
const rotR = (t) => { const x = t.l; t.l = x.r; x.r = fixH(t); return fixH(x) }
const rotL = (t) => { const x = t.r; t.r = x.l; x.l = fixH(t); return fixH(x) }
function avlIns(t, v, log) {
  if (!t) return { v, h: 0 }
  if (v < t.v) t.l = avlIns(t.l, v, log); else t.r = avlIns(t.r, v, log)
  const b = hgt(t.l) - hgt(t.r)
  if (b > 1) { const c = v < t.l.v ? 'LL' : 'LR'; log.push([t.v, c]); if (c === 'LR') t.l = rotL(t.l); return rotR(t) }
  if (b < -1) { const c = v > t.r.v ? 'RR' : 'RL'; log.push([t.v, c]); if (c === 'RL') t.r = rotR(t.r); return rotL(t) }
  return fixH(t)
}
const inorder = (t) => (t ? [...inorder(t.l), t.v, ...inorder(t.r)] : [])
const preorder = (t) => (t ? [t.v, ...preorder(t.l), ...preorder(t.r)] : [])
const postorder = (t) => (t ? [...postorder(t.l), ...postorder(t.r), t.v] : [])
F({
  id: 'pds-avl-insert', s, tp: 'bst', m: 2, lv: 3, w: 1.1, tpl: 'pds.bstfacts', tags: ['avl', 'bst-insertion', 'balanced-bst'], basis: ['cse-2025-1-cs-16', 'cse-2024-2-cs-29', 'cse-2022-cs-18'],
  gen: (r) => until(() => {
    const keys = r.sample(range(5, 95), r.int(8, 9))
    let t = null
    const rows = []
    for (const x of keys) { const l = []; t = avlIns(t, x, l); rows.push([x, l.length ? l[0][0] : '–', l.length ? { LL: 'left-left: single rotation', RR: 'right-right: single rotation', LR: 'left-right: double rotation', RL: 'right-left: double rotation' }[l[0][1]] : 'balanced', t.v]) }
    const rb = rows.filter((x) => x[1] !== '–')
    if (rb.length < 2 || !rb.some((x) => x[2].includes('double')) || rb.length > 4) return null
    const n1 = (q) => (q ? (!q.l !== !q.r ? 1 : 0) + n1(q.l) + n1(q.r) : 0)
    const sz = (q) => (q ? 1 + sz(q.l) + sz(q.r) : 0)
    const ask = r.pick([
      ['The number of insertions that make a rebalancing necessary is ______. (A double rotation is one rebalancing.)', rb.length, `Rebalancing follows the insertion of ${rb.map((x) => x[0]).join(', ')}: **${rb.length}** times.`],
      ['The key at the root of the final tree is ______.', t.v, `The root of the final tree is **${t.v}**.`],
      ['The sum of the keys in the left subtree of the root of the final tree is ______.', sum(inorder(t.l)), `The left subtree of the root ${t.v} holds ${inorder(t.l).join(', ')}, and the sum is **${sum(inorder(t.l))}**.`],
      ['Let D be the number of double rotations and S the number of single rotations made in all (a double rotation is not counted as two single ones). The value of $10D + S$ is ______.', 10 * rb.filter((x) => x[2].includes('double')).length + rb.filter((x) => !x[2].includes('double')).length, `D = ${rb.filter((x) => x[2].includes('double')).length} and S = ${rb.filter((x) => !x[2].includes('double')).length}.`],
    ])
    return {
      t: `The keys ${keys.join(', ')} are inserted, in this order, into an initially empty AVL tree. ${ask[0]}`,
      nat: ask[1],
      ap: 'Insert as in a BST, then walk up from the new leaf to the first node whose subtrees differ in height by 2. The path from that node to the new key tells the kind of rotation.',
      con: ['AVL insertion', 'Rotations'],
      an: { kind: 'tree', root: treeScene(t), title: 'Final AVL tree' },
      st: [['Insert the keys one by one', tbl(['Key', 'First unbalanced node', 'Case', 'Root after'], rows)], ['Final tree', `Preorder: ${preorder(t).join(', ')}. Every node has balance −1, 0 or 1.`], ['Answer', ask[2]]],
      pit: ['For the left-right and right-left cases the middle key of the three goes to the top, not the child of the unbalanced node.'],
      ver: `The inorder traversal ${inorder(t).join(', ')} is sorted. ${sz(t)} keys, ${n1(t)} nodes with one child.`,
      chk: () => { const ok = (q) => !q || (Math.abs(ht(q.l) - ht(q.r)) <= 1 && ok(q.l) && ok(q.r)); const ht = (q) => (q ? 1 + Math.max(ht(q.l), ht(q.r)) : -1); return ok(t) && inorder(t).every((x, i, a) => !i || a[i - 1] < x) ? ask[1] : NaN },
    }
  }),
})

F({
  id: 'pds-prepost-count', s, tp: 'trees', m: 2, lv: 3, w: 1, tpl: 'pds.treetrav', tags: ['tree-traversals', 'counting-binary-trees', 'tree-reconstruction'], basis: ['cse-2016-2-cs-36', 'cse-2018-cs-20', 'cse-2026-2-cs-2'],
  gen: (r) => until(() => {
    const n = r.int(8, 10)
    const L = r.shuffle([...'ABCDEFGHIJ'.slice(0, n)])
    let z = 0
    const mk = (m) => { if (!m) return null; const a = r.int(0, m - 1); const v = L[z++]; const l = mk(a); return { v, l, r: mk(m - 1 - a) } }
    const t = mk(n)
    const one = []
    const go = (q) => { if (!q) return; if (!q.l !== !q.r) one.push([q.v, (q.l ?? q.r).v]); go(q.l); go(q.r) }
    go(t)
    if (one.length < 2 || one.length > 6) return null
    const [P, Q] = [preorder(t), postorder(t)]
    const ask = r.pick(['trees', 'leaves', 'inorder'])
    // n = leaves + (leaves − 1) + one
    const lv = (n + 1 - one.length) / 2
    const v = ask === 'leaves' ? lv : 2 ** one.length
    return {
      t: `The preorder traversal of a binary tree with ${n} nodes is ${P.join(' ')} and its postorder traversal is ${Q.join(' ')}. ${{ trees: 'The number of different binary trees that have these two traversals is ______.', leaves: 'The number of leaves of the tree is ______.', inorder: 'The number of different sequences that can be the inorder traversal of the tree is ______.' }[ask]}`,
      nat: v,
      ap: 'Preorder and postorder together fix the parent of every node. The only freedom is whether an only child is a left or a right child.',
      con: ['Preorder and postorder', 'Nodes with one child'],
      st: [['Find the nodes with one child', `If X has exactly one child Y, then Y comes just after X in preorder and just before X in postorder. If X has two children, the root of the left subtree follows X in preorder, but the root of the right subtree precedes X in postorder. So look for pairs XY in preorder that appear as YX in postorder.`], ['List them', `${one.map((x) => `${x[0]} (child ${x[1]})`).join(', ')}: ${one.length} nodes.`], ask === 'leaves' ? ['Count the leaves', `Let L be the number of leaves. Nodes with two children number L − 1, so $L + (L - 1) + ${one.length} = ${n}$ and $L = ${lv}$.`] : ['Count the choices', `Each only child can be on the left or on the right, independently: $2^{${one.length}} = ${v}$.${ask === 'inorder' ? ' Different trees with the same preorder have different inorder traversals, so this is also the number of inorder sequences.' : ''}`]],
      pit: ['The inorder traversal is not given, so the tree is not unique, but its parent-child pairs are.'],
      chk: () => {
        const res = []
        const cnt = (a, b, c, d) => { if (a > b) return [null]; if (P[a] !== Q[d]) return []; const o = []; for (let m = 0; m <= b - a; m++) for (const l of cnt(a + 1, a + m, c, c + m - 1)) for (const x of cnt(a + m + 1, b, c + m, d - 1)) o.push({ v: P[a], l, r: x }); return o }
        res.push(...cnt(0, n - 1, 0, n - 1))
        const lf = (q) => (q ? (q.l || q.r ? lf(q.l) + lf(q.r) : 1) : 0)
        return { trees: res.length, leaves: lf(res[0]), inorder: new Set(res.map((q) => inorder(q).join(''))).size }[ask]
      },
    }
  }),
})

F({
  id: 'pds-cycle-meet', s, tp: 'linked-lists', m: 2, lv: 3, w: 1, tpl: 'pds.llcode', tags: ['linked-list', 'pointers', 'c-programming'], basis: ['cse-2025-1-cs-52', 'cse-2026-1-cs-29', 'cse-2021-2-cs-35'],
  gen: (r) => until(() => {
    const t = r.int(2, 14)
    const c = r.int(3, 12)
    const n = t + c
    const fs = r.pick([2, 2, 3])
    const nx = (x) => (x === n ? t + 1 : x + 1)
    let [a, b, kk] = [1, 1, 0]
    do { a = nx(a); for (let i = 0; i < fs; i++) b = nx(b); kk++ } while (a !== b && kk < 500)
    if (kk >= 500) return null
    const ask = r.pick(['node', 'steps', 'phase'])
    if (ask === 'phase' && fs !== 2) return null
    let [p, q, m] = [1, b, 0]
    while (p !== q && m < 200) { p = nx(p); q = nx(q); m++ }
    const pr = { node: 's->data', steps: 'k', phase: '100 * k + m' }[ask]
    const v = { node: a, steps: kk, phase: 100 * kk + m }[ask]
    const f = `struct node *s = h, *f = h;\nint k = 0${ask === 'phase' ? ', m = 0' : ''};\ndo {\n    s = s->next;\n    f = ${'f' + '->next'.repeat(fs)};\n    k++;\n} while (s != f);\n${ask === 'phase' ? 's = h;\nwhile (s != f) {\n    s = s->next;\n    f = f->next;\n    m++;\n}\n' : ''}printf("%d", ${pr});`
    return {
      t: `A singly linked list has ${n} nodes, whose data values are 1, 2, …, ${n} from the first node to the last. The ${k('next')} pointer of the last node points to the node with data ${t + 1}, so the list ends in a cycle. ${k('h')} points to the first node. The following C code is executed.\n\n${code(f)}\n\nThe value printed is ______.`,
      nat: v, run: { src: prog('struct node { int data; struct node *next; };', `struct node b[${n + 1}], *h = &b[1];\nint i;\nfor (i = 1; i <= ${n}; i++) { b[i].data = i; b[i].next = i < ${n} ? &b[i + 1] : &b[${t + 1}]; }\n${f}`), out: String(v) },
      ap: `After k passes s has moved k steps and f has moved ${fs}k steps. They are at the same node when both are inside the cycle and the difference, ${fs - 1 === 1 ? 'k' : `${fs - 1}k`}, is a multiple of the cycle length.`,
      con: ['Cycle detection', 'Slow and fast pointers'],
      st: [['Shape of the list', `${t} nodes come before the cycle (1 to ${t}), and the cycle has ${n} − ${t} = ${c} nodes.`], ['When they meet', `s is inside the cycle when $k \\ge ${t}$. The smallest $k \\ge ${t}$, $k \\ge 1$, for which ${fs - 1 === 1 ? '$k$' : `$${fs - 1}k$`} is a multiple of ${c} is $k = ${kk}$.`], ['Where they meet', `After ${kk} steps from node 1, s has gone ${kk - t} steps past node ${t + 1}. Going round the cycle of ${c} nodes gives node ${a}.`], ...(ask === 'phase' ? [['Second loop', `f is ${kk} steps from the start, and ${kk} is a multiple of ${c}. After ${t} more steps s and f are both at node ${t + 1}, the start of the cycle. So m = ${m} and the output is $100 \\times ${kk} + ${m} = ${v}$.`]] : [['Output', `The program prints **${v}**.`]])],
      pit: ['They need not meet in the first round, and the meeting node is usually not the start of the cycle.'],
      chk: () => { const step = (x) => (x <= t ? 1 + x : t + 1 + ((x - t) % c)); let q2 = 1; while (q2 < t || ((fs - 1) * q2) % c) q2++; return { node: step(q2), steps: q2, phase: 100 * q2 + t }[ask] },
    }
  }),
})

F({
  id: 'pds-deque-window', s, tp: 'stacks-queues', m: 2, lv: 3, w: 0.8, tpl: 'pds.sqtrace', tags: ['queue', 'loops', 'c-programming'], basis: ['cse-2022-cs-52', 'cse-2023-cs-49'],
  gen: (r) => until(() => {
    const n = r.int(8, 10)
    const w = r.int(3, 4)
    const a = range(1, n).map(() => r.int(1, 20))
    const mx = r.bool()
    const q = []
    let [rear, front, tot] = [0, 0, 0]
    const rows = []
    for (let i = 0; i < n; i++) {
      const rm = []
      while (q.length && (mx ? a[q.at(-1)] <= a[i] : a[q.at(-1)] >= a[i])) { rm.push(a[q.pop()]); rear++ }
      q.push(i)
      let fr = '–'
      if (q[0] <= i - w) { fr = a[q[0]]; q.shift(); front++ }
      if (i >= w - 1) tot += a[q[0]]
      rows.push([i, a[i], rm.join(', ') || '–', fr, q.map((x) => a[x]).join(', '), i >= w - 1 ? a[q[0]] : '–'])
    }
    if (rear < 3 || front < 1) return null
    const ask = r.pick(['tot', 'tot', 'rear'])
    const v = ask === 'tot' ? tot : 10 * rear + front
    const src = prog('', `int a[] = {${a.join(', ')}};\nint q[${n}], f = 0, r = -1, i, t = 0, x = 0, y = 0;\nfor (i = 0; i < ${n}; i++) {\n    while (r >= f && a[q[r]] ${mx ? '<=' : '>='} a[i]) { r--; x++; }\n    q[++r] = i;\n    if (q[f] <= i - ${w}) { f++; y++; }\n    if (i >= ${w - 1}) t += a[q[f]];\n}\nprintf("%d", ${ask === 'tot' ? 't' : '10 * x + y'});`)
    return {
      t: `Consider the following C program, in which the array q is used as a double-ended queue of indices.\n\n${code(src)}\n\n${ASK}`,
      nat: v, run: { src, out: String(v) },
      ap: `Before index i enters at the rear, all elements that are not ${mx ? 'larger' : 'smaller'} than a[i] leave. So the queue is always in strictly ${mx ? 'decreasing' : 'increasing'} order and its front is the ${mx ? 'maximum' : 'minimum'} of the last ${w} elements.`,
      con: ['Double-ended queue', 'Sliding window'],
      st: [['What the loop keeps true', `The front of q holds the index of the ${mx ? 'largest' : 'smallest'} of the last ${w} elements. An index leaves at the front when it is older than the window.`], ['Trace (array values instead of indices)', tbl(['i', 'a[i]', 'removed at the rear', 'removed at the front', 'queue', 'added to t'], rows)], ['Output', ask === 'tot' ? `t is the sum of the ${n - w + 1} window ${mx ? 'maxima' : 'minima'}: **${tot}**.` : `x = ${rear} and y = ${front}, so the output is $10 \\times ${rear} + ${front} = ${v}$.`]],
      ...(ask === 'tot' ? { sc: `Do not trace the queue: add the ${mx ? 'maximum' : 'minimum'} of each group of ${w} neighbouring elements.`, chk: () => sum(range(0, n - w).map((i) => (mx ? Math.max : Math.min)(...a.slice(i, i + w)))) } : {}),
      pit: ['q stores indices, not values.'],
    }
  }),
})

F({
  id: 'pds-iter-traversal', s, tp: 'trees', m: 2, lv: 3, w: 1, tpl: 'pds.treefun', tags: ['tree-traversal', 'stack', 'c-programming'], basis: ['cse-2023-cs-37', 'cse-2014-3-cs-41', 'cse-2014-2-cs-39'],
  gen: (r) => until(() => {
    const L = r.sample(range(10, 60), r.int(8, 10))
    let z = 0
    const mk = (m) => { if (!m) return null; const a = r.int(0, m - 1); const v = L[z++]; const l = mk(a); return { v, l, r: mk(m - 1 - a) } }
    const t = mk(L.length)
    const H = (q) => (q ? 1 + Math.max(H(q.l), H(q.r)) : -1)
    if (H(t) < 3 || H(t) > 5) return null
    const V = r.pick(['ino', 'prel', 'prer', 'que'])
    const S = []
    const o = []
    let mx = 0
    const rows = []
    const ps = (x) => { S.push(x); mx = Math.max(mx, S.length) }
    if (V === 'ino') { let p = t; while (p || S.length) { while (p) { ps(p); p = p.l } p = S.pop(); o.push(p.v); rows.push([p.v, S.map((x) => x.v).join(' ') || 'empty']); p = p.r } } else { ps(t); while (S.length) { const p = V === 'que' ? S.shift() : S.pop(); o.push(p.v); const [a, b] = V === 'prel' ? [p.l, p.r] : [p.r, p.l]; if (a) ps(a); if (b) ps(b); rows.push([p.v, S.map((x) => x.v).join(' ') || 'empty']) } }
    const ask = r.bool()
    const i = r.int(4, L.length - 2)
    const v = ask ? mx : o[i - 1]
    const body = { ino: 'while (p != NULL || top >= 0) {\n    while (p != NULL) { st[++top] = p; p = p->left; }\n    p = st[top--];\n    visit(p);\n    p = p->right;\n}', prel: 'st[++top] = p;\nwhile (top >= 0) {\n    p = st[top--];\n    visit(p);\n    if (p->left != NULL) st[++top] = p->left;\n    if (p->right != NULL) st[++top] = p->right;\n}', prer: 'st[++top] = p;\nwhile (top >= 0) {\n    p = st[top--];\n    visit(p);\n    if (p->right != NULL) st[++top] = p->right;\n    if (p->left != NULL) st[++top] = p->left;\n}', que: 'q[rear++] = p;\nwhile (front < rear) {\n    p = q[front++];\n    visit(p);\n    if (p->right != NULL) q[rear++] = p->right;\n    if (p->left != NULL) q[rear++] = p->left;\n}' }[V]
    const why = { ino: 'It is an inorder traversal: the stack holds the ancestors whose left subtree is being visited.', prel: 'The right child is pushed last and comes out first, so the order is node, right subtree, left subtree.', prer: 'The left child is pushed last and comes out first, so this is the preorder traversal.', que: 'A queue is used, so nodes come out level by level, and within a level from right to left.' }[V]
    let id = 0
    const decl = []
    const mkc = (q) => { if (!q) return 'NULL'; const l = mkc(q.l); const rr = mkc(q.r); const nm = `n${id++}`; decl.push(`struct node ${nm} = {${q.v}, ${l}, ${rr}};`); return `&${nm}` }
    const root = mkc(t)
    const meas = V === 'que' ? 'if (rear - front > mx) mx = rear - front;' : 'if (top + 1 > mx) mx = top + 1;'
    const inst = body.replace(/(st\[\+\+top\] = [^;]+;|q\[rear\+\+\] = [^;]+;)/g, `{ $1 ${meas} }`)
    return {
      t: `The following C code visits the nodes of the binary tree shown in the figure. At the start ${k('p')} points to the root, ${V === 'que' ? `${k('q')} is an array used as a queue, and front = rear = 0` : `${k('st')} is an array used as a stack, and top = −1`}.\n\n${code(body)}\n\n${ask ? `The maximum number of nodes in the ${V === 'que' ? 'queue' : 'stack'} at any time is ______.` : `The value stored in the node that is visited as number ${i} (the first visited node is number 1) is ______.`}`,
      nat: v, fig: treeFig(t, `Binary tree with root ${t.v}; preorder ${preorder(t).join(', ')}; inorder ${inorder(t).join(', ')}`),
      run: { src: `#include <stdio.h>\nstruct node { int val; struct node *left, *right; };\nint order[20], cnt = 0;\nvoid visit(struct node *p) { order[cnt++] = p->val; }\nint main() {\n    ${decl.join('\n    ')}\n    struct node *p = ${root}, *st[20], *q[20];\n    int top = -1, front = 0, rear = 0, mx = 0;\n${indent(inst)}\n    printf("%d", ${ask ? 'mx' : `order[${i - 1}]`});\n    return 0;\n}`, out: String(v) },
      ap: `Work out the visiting order from the order of the pushes. ${why}`,
      con: ['Iterative tree traversal', V === 'que' ? 'Queue' : 'Stack'],
      an: { kind: 'tree', root: treeScene(t) },
      st: [['Which traversal is it', why], ['Trace', tbl(['Visited', V === 'que' ? 'Queue after the pass (front on the left)' : `Stack after ${V === 'ino' ? 'the pop' : 'the pass'} (top on the right)`], rows)], ['Answer', ask ? `The ${V === 'que' ? 'queue' : 'stack'} is largest with **${mx}** nodes${V === 'ino' ? ' (counted just before a pop)' : ''}.` : `The visiting order is ${o.join(', ')}. Number ${i} is **${v}**.`]],
      pit: [V === 'ino' ? 'A node leaves the stack before its right subtree is visited.' : V === 'que' ? 'The right child enters the queue first, so each level is visited from right to left.' : 'On a stack the child that is pushed last is visited first.'],
    }
  }),
})
